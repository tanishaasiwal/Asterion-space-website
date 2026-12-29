import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { MISSIONS, Mission } from '@/src/data/asterionData';
import { buildEarth } from '@/src/lib/models/buildEarth';
import { buildMoon, buildOrbitalDust } from '@/src/lib/models/buildCosmos';
import { buildStarfield } from '@/src/lib/models/buildStarfield';
import { createOptionalBloom } from '@/src/lib/postfx';
import {
  acquireSharedRenderer,
  attachStudioEnvironment,
  createSoftwareFrameScheduler,
  disposeObject3D,
  isWebGLAvailable,
  prefersReducedMotion,
  releaseSharedRenderer,
} from '@/src/lib/webgl';

interface MissionsSceneProps {
  selectedSlug: string;
  onSelectMission?: (slug: string) => void;
}

interface MissionTrackEntry {
  mission: Mission;
  orbitGroup: THREE.Group;
  curve: THREE.Curve<THREE.Vector3>;
  lineMat: THREE.LineBasicMaterial;
  tubeMat: THREE.MeshBasicMaterial;
  craft: THREE.Group;
  trailLine: THREE.Line;
  trailMat: THREE.LineBasicMaterial;
  speed: number;
  phaseOffset: number;
  isTransfer: boolean;
}

function buildMiniCraft(phase: Mission['phase'], isTug: boolean): THREE.Group {
  const g = new THREE.Group();
  const hullColor = phase === 'Active' ? 0xeef3f8 : phase === 'Scheduled' ? 0xbbd4ec : 0x6f8299;
  const accentColor = phase === 'Active' ? 0x5b9bd5 : phase === 'Scheduled' ? 0x8cc2f2 : 0x52657a;

  const hullMat = new THREE.MeshStandardMaterial({
    color: hullColor,
    metalness: 0.72,
    roughness: 0.3,
  });
  const panelMat = new THREE.MeshStandardMaterial({
    color: 0x102845,
    emissive: new THREE.Color(accentColor),
    emissiveIntensity: phase === 'Active' ? 0.45 : 0.18,
    metalness: 0.85,
    roughness: 0.22,
  });

  // Capsule / tug body
  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(isTug ? 0.08 : 0.055, isTug ? 0.11 : 0.085, isTug ? 0.34 : 0.24, 12),
    hullMat,
  );
  body.rotation.x = Math.PI / 2;
  g.add(body);

  // Dual solar array wings
  const wingGeo = new THREE.BoxGeometry(isTug ? 0.46 : 0.34, 0.012, isTug ? 0.11 : 0.09);
  for (const sx of [-1, 1]) {
    const wing = new THREE.Mesh(wingGeo, panelMat);
    wing.position.set(sx * (isTug ? 0.28 : 0.22), 0, 0);
    g.add(wing);
  }

  // Forward beacon / ion plume dot
  const beacon = new THREE.Mesh(
    new THREE.SphereGeometry(phase === 'Active' ? 0.06 : 0.042, 10, 10),
    new THREE.MeshBasicMaterial({ color: accentColor }),
  );
  beacon.position.set(0, 0, isTug ? -0.2 : -0.15);
  g.add(beacon);

  return g;
}

function buildPolarGridRing(innerR: number, outerR: number): THREE.Group {
  const grid = new THREE.Group();
  const ringMat = new THREE.LineBasicMaterial({
    color: 0x5b9bd5,
    transparent: true,
    opacity: 0.16,
  });

  for (const r of [innerR, innerR + 1.5, innerR + 3.0, outerR]) {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 128; i++) {
      const a = (i / 128) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r));
    }
    grid.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), ringMat));
  }

  // Radial degree ticks every 30°
  const tickPts: THREE.Vector3[] = [];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    tickPts.push(new THREE.Vector3(Math.cos(a) * innerR, 0, Math.sin(a) * innerR));
    tickPts.push(new THREE.Vector3(Math.cos(a) * outerR, 0, Math.sin(a) * outerR));
  }
  const ticks = new THREE.LineSegments(
    new THREE.BufferGeometry().setFromPoints(tickPts),
    new THREE.LineBasicMaterial({ color: 0xbbd4ec, transparent: true, opacity: 0.085 }),
  );
  grid.add(ticks);

  return grid;
}

export function MissionsScene({ selectedSlug, onSelectMission }: MissionsSceneProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const selectedRef = useRef(selectedSlug);
  const onSelectRef = useRef(onSelectMission);
  const [fallback, setFallback] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    selectedRef.current = selectedSlug;
  }, [selectedSlug]);

  useEffect(() => {
    onSelectRef.current = onSelectMission;
  }, [onSelectMission]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    if (!isWebGLAvailable()) {
      setFallback(true);
      return;
    }

    let cancelled = false;
    let cleanup: (() => void) | null = null;
    const initRaf = window.requestAnimationFrame(() => {
      if (cancelled) return;

      const { renderer, isSoftwareGl } = acquireSharedRenderer(container);
      const scene = new THREE.Scene();
      scene.background = new THREE.Color('#060b14');
      attachStudioEnvironment(renderer, scene);

    const getMissionsFov = (aspect: number) => {
      if (aspect >= 1) return 40;
      const hHalfTan = Math.tan(THREE.MathUtils.degToRad(44) / 2);
      const vFov = THREE.MathUtils.radToDeg(2 * Math.atan(hHalfTan / Math.max(aspect, 0.42)));
      return THREE.MathUtils.clamp(vFov, 56, 72);
    };
    const initW = container.clientWidth || window.innerWidth;
    const initH = container.clientHeight || window.innerHeight;
    const initAspect = initW / Math.max(initH, 1);
    const pull = initAspect < 1 ? 1.48 : 1.0;

    const camera = new THREE.PerspectiveCamera(
      getMissionsFov(initAspect),
      initAspect,
      0.1,
      300,
    );
    camera.position.set(6.8 * pull, 5.4 * pull, 12.6 * pull);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.055;
    controls.enableZoom = false; // Allow natural page scroll; use Ctrl+wheel or drag
    controls.enablePan = false;
    controls.minDistance = 6.2;
    controls.maxDistance = 34;
    controls.autoRotate = !prefersReducedMotion();
    controls.autoRotateSpeed = 0.35;

    // Clean orbital JPL mission-control lighting
    const keyLight = new THREE.DirectionalLight(0xf4f8ff, 2.1);
    keyLight.position.set(16, 10, 12);
    scene.add(keyLight);
    scene.add(new THREE.HemisphereLight(0x88b4e6, 0x0b1320, 0.42));
    const rimLight = new THREE.DirectionalLight(0x4b87c7, 0.72);
    rimLight.position.set(-14, -4, -10);
    scene.add(rimLight);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const starfield = buildStarfield(isSoftwareGl ? 1000 : 2000);
    scene.add(starfield.group);

    const dust = buildOrbitalDust(isSoftwareGl ? 120 : 260, 28);
    scene.add(dust.points);

    // Central Earth hub (real NASA Blue Marble textures)
    const earth = buildEarth({
      radius: 2.35,
      sunDirection: new THREE.Vector3(0.82, 0.42, 0.38),
      textureWidth: isSoftwareGl ? 512 : 1024,
      textureHeight: isSoftwareGl ? 256 : 512,
      maxAnisotropy: maxAniso,
      showOrbitRing: false,
    });
    scene.add(earth.group);

    // Holographic JPL equatorial astrodynamics range grid
    const polarGrid = buildPolarGridRing(3.05, 8.2);
    polarGrid.position.y = -0.02;
    scene.add(polarGrid);

    // Distant Moon for Cislunar Staging trajectory (Selene IV)
    const moon = buildMoon(0.72);
    const moonBaseAngle = 0.58;
    const moonOrbitR = 8.4;
    moon.mesh.position.set(
      Math.cos(moonBaseAngle) * moonOrbitR,
      1.35,
      Math.sin(moonBaseAngle) * moonOrbitR,
    );
    scene.add(moon.mesh);

    // Subtle Moon beacon ring
    const moonHalo = new THREE.Mesh(
      new THREE.RingGeometry(0.92, 0.96, 48),
      new THREE.MeshBasicMaterial({
        color: 0xbbd4ec,
        transparent: true,
        opacity: 0.34,
        side: THREE.DoubleSide,
      }),
    );
    moonHalo.rotation.x = Math.PI / 2;
    moon.mesh.add(moonHalo);

    // Build distinct 3D orbital trajectories & spacecraft for EVERY mission
    const entries: MissionTrackEntry[] = [];
    const clickableCrafts: THREE.Object3D[] = [];

    MISSIONS.forEach((mission, idx) => {
      const isTransfer = mission.slug === 'selene-iv';
      const orbitGroup = new THREE.Group();

      // Give each mission its own visually separable orbital plane & radius
      const baseR = 3.15 + idx * 0.42 + (mission.altitudeKm - 416) * 0.015;
      const tiltZ = isTransfer ? 0.14 : THREE.MathUtils.degToRad(mission.inclinationDeg * 0.62 - idx * 8);
      const rotY = idx * 0.68;

      let curve: THREE.Curve<THREE.Vector3>;
      if (isTransfer) {
        // Dramatic sweeping figure-8 style cislunar transfer arc reaching out toward the Moon!
        const targetPos = moon.mesh.position.clone();
        const midOut = new THREE.Vector3(targetPos.x * 0.58 - 1.2, 2.2, targetPos.z * 0.58 + 2.4);
        const moonLoop1 = targetPos.clone().add(new THREE.Vector3(1.15, 0.25, -0.55));
        const moonLoop2 = targetPos.clone().add(new THREE.Vector3(-0.35, -0.55, 1.15));
        const returnMid = new THREE.Vector3(targetPos.x * 0.45 + 1.8, -0.8, targetPos.z * 0.45 - 2.4);
        curve = new THREE.CatmullRomCurve3(
          [
            new THREE.Vector3(0, 0.2, 3.25),
            midOut,
            moonLoop1,
            moonLoop2,
            returnMid,
            new THREE.Vector3(-2.6, 0.5, 2.0),
          ],
          true,
          'centripetal',
        );
      } else {
        const ecc = mission.slug === 'ion-vi' ? 1.26 : mission.phase === 'Scheduled' ? 1.1 : 1.02;
        const pts: THREE.Vector3[] = [];
        for (let i = 0; i <= 96; i++) {
          const a = (i / 96) * Math.PI * 2;
          pts.push(new THREE.Vector3(Math.cos(a) * baseR * ecc, 0, Math.sin(a) * baseR));
        }
        curve = new THREE.CatmullRomCurve3(pts, true);
        orbitGroup.rotation.z = tiltZ;
        orbitGroup.rotation.y = rotY;
      }

      const curvePts = curve.getPoints(120);
      const lineMat = new THREE.LineBasicMaterial({
        color: mission.phase === 'Active' ? 0x74b8ff : 0xbbd4ec,
        transparent: true,
        opacity: 0.42,
      });
      const orbitLine = new THREE.Line(new THREE.BufferGeometry().setFromPoints(curvePts), lineMat);
      orbitGroup.add(orbitLine);

      // Luminous tube overlay highlighted when mission is selected
      const tubeMat = new THREE.MeshBasicMaterial({
        color: mission.phase === 'Active' ? 0x5b9bd5 : 0xbbd4ec,
        transparent: true,
        opacity: 0.0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 96, 0.036, 8, true), tubeMat);
      orbitGroup.add(tube);

      // Glowing trailing wake behind each moving craft
      const trailPositions = new Float32Array(24 * 3);
      const trailGeo = new THREE.BufferGeometry();
      trailGeo.setAttribute('position', new THREE.BufferAttribute(trailPositions, 3));
      const trailMat = new THREE.LineBasicMaterial({
        color: 0x7ec0ff,
        transparent: true,
        opacity: 0.8,
      });
      const trailLine = new THREE.Line(trailGeo, trailMat);
      orbitGroup.add(trailLine);

      // Multi-part miniature spacecraft vehicle
      const craft = buildMiniCraft(mission.phase, mission.vehicle.includes('Tug') || isTransfer);
      craft.userData.missionSlug = mission.slug;
      orbitGroup.add(craft);
      clickableCrafts.push(craft);

      scene.add(orbitGroup);

      entries.push({
        mission,
        orbitGroup,
        curve,
        lineMat,
        tubeMat,
        craft,
        trailLine,
        trailMat,
        speed: isTransfer ? 0.032 : 0.055 + (MISSIONS.length - idx) * 0.008,
        phaseOffset: idx * 0.17,
        isTransfer,
      });
    });

    const postfx = createOptionalBloom(renderer, scene, camera, isSoftwareGl);

    // Clicking a 3D spacecraft selects that mission
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downX = 0;
    let downY = 0;

    const onPointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };
    const onPointerUp = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickableCrafts, true);
      if (hits.length > 0) {
        let obj: THREE.Object3D | null = hits[0].object;
        while (obj && !obj.userData.missionSlug) obj = obj.parent;
        if (obj?.userData.missionSlug) onSelectRef.current?.(obj.userData.missionSlug as string);
      }
    };

    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      const offset = camera.position.clone().sub(controls.target);
      const dist = THREE.MathUtils.clamp(offset.length() * (e.deltaY > 0 ? 1.08 : 0.92), 6.2, 34);
      offset.setLength(dist);
      camera.position.copy(controls.target).add(offset);
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('wheel', onWheel, { passive: false });

    let isPortrait = initAspect < 1;
    const onResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      const aspect = w / Math.max(h, 1);
      isPortrait = aspect < 1;
      camera.fov = getMissionsFov(aspect);
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      postfx.resize(w, h);
    };
    window.addEventListener('resize', onResize);

    const scheduler = createSoftwareFrameScheduler(renderer);
    const clock = new THREE.Clock();
    const curTarget = new THREE.Vector3(0, isPortrait ? -1.45 : 0, 0);
    const desiredTarget = new THREE.Vector3(0, isPortrait ? -1.45 : 0, 0);
    const posTmp = new THREE.Vector3();
    const lookTmp = new THREE.Vector3();

    let shown = false;
    const tick = () => {
      if (scheduler.isDisposed()) return;
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();
      const activeSlug = selectedRef.current;
      const mobileYOffset = isPortrait ? -1.45 : 0;

      const isTransferSelected = activeSlug === 'selene-iv';
      if (isTransferSelected) {
        desiredTarget.copy(moon.mesh.position).multiplyScalar(0.32);
        desiredTarget.y += mobileYOffset * 0.7;
      } else {
        desiredTarget.set(0, mobileYOffset, 0);
      }

      curTarget.lerp(desiredTarget, 1 - Math.exp(-3.2 * delta));
      controls.target.copy(curTarget);
      controls.update();

      earth.update(delta, elapsed, !prefersReducedMotion());
      moon.mesh.rotation.y = elapsed * 0.03;
      dust.update(elapsed);
      starfield.update(elapsed);
      polarGrid.rotation.y = elapsed * 0.012;

      for (const e of entries) {
        const isSelected = e.mission.slug === activeSlug;
        e.lineMat.opacity = THREE.MathUtils.damp(
          e.lineMat.opacity,
          isSelected ? 0.95 : 0.2,
          5.0,
          delta,
        );
        e.tubeMat.opacity = THREE.MathUtils.damp(
          e.tubeMat.opacity,
          isSelected ? 0.52 : 0.0,
          5.0,
          delta,
        );
        e.trailMat.opacity = THREE.MathUtils.damp(
          e.trailMat.opacity,
          isSelected ? 0.92 : 0.28,
          5.0,
          delta,
        );
        e.craft.scale.setScalar(THREE.MathUtils.damp(e.craft.scale.x, isSelected ? 1.55 : 0.95, 5.0, delta));

        const u = (e.phaseOffset + elapsed * e.speed) % 1;
        e.curve.getPointAt(u, posTmp);
        e.curve.getPointAt((u + 0.01) % 1, lookTmp);
        e.craft.position.copy(posTmp);
        e.craft.lookAt(lookTmp);

        // Update trailing orbital wake
        const attr = e.trailLine.geometry.getAttribute('position') as THREE.BufferAttribute;
        for (let i = 0; i < 24; i++) {
          const tu = (u - i * 0.0045 + 1) % 1;
          e.curve.getPointAt(tu, posTmp);
          attr.setXYZ(i, posTmp.x, posTmp.y, posTmp.z);
        }
        attr.needsUpdate = true;
      }

      postfx.render();
      if (!shown) {
        shown = true;
        setVisible(true);
      }
      if (isSoftwareGl) scheduler.afterDraw(tick);
      else scheduler.setFrameId(window.requestAnimationFrame(tick));
    };

    tick();

    cleanup = () => {
      scheduler.cancel();
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('wheel', onWheel);
      controls.dispose();
      postfx.dispose();
      moon.dispose();
      earth.dispose();
      disposeObject3D(scene);
      releaseSharedRenderer(container);
    };
    });

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(initRaf);
      cleanup?.();
    };
  }, []);

  if (fallback) {
    return (
      <div className="w-full h-full bg-[#060b12] flex items-center justify-center font-mono text-xs text-[#BBD4EC]">
        Interactive 3D Mission Trajectory View
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      className={`w-full h-full cursor-grab active:cursor-grabbing transition-opacity duration-200 ${visible ? 'opacity-100' : 'opacity-0'}`}
      style={{ touchAction: 'pan-y' }}
      aria-label="Interactive 3D orbital mission trajectories"
    />
  );
}
