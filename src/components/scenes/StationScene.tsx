import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { IMAGES, STATION_MODULES } from '@/src/data/asterionData';
import { buildEarth } from '@/src/lib/models/buildEarth';
import { buildStarfield } from '@/src/lib/models/buildStarfield';
import { buildStation } from '@/src/lib/models/buildStation';
import { buildMoon, buildOrbitalDust, buildSunCorona } from '@/src/lib/models/buildCosmos';
import { createOptionalBloom } from '@/src/lib/postfx';
import {
  acquireSharedRenderer,
  attachStudioEnvironment,
  createSoftwareFrameScheduler,
  disposeObject3D,
  isWebGLAvailable,
  releaseSharedRenderer,
} from '@/src/lib/webgl';
import { ImageWithFallback } from '../ImageWithFallback';

interface StationSceneProps {
  selectedModuleId: string | null;
  onSelectModule: (id: string) => void;
  resetSignal: number;
  solarTracking: boolean;
  autoOrbit: boolean;
  zoomEnabled: boolean;
}

const INTRO_START_POS = new THREE.Vector3(16.8, 9.6, 22.4);
const DEFAULT_POS = new THREE.Vector3(10.8, 5.8, 14.2);
const DEFAULT_TARGET = new THREE.Vector3(0, 0, -0.4);

export function StationScene({
  selectedModuleId,
  onSelectModule,
  resetSignal,
  solarTracking,
  autoOrbit,
  zoomEnabled,
}: StationSceneProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [fallback, setFallback] = useState(false);
  const [visible, setVisible] = useState(false);

  const selectedRef = useRef<string | null>(selectedModuleId);
  const solarTrackRef = useRef<boolean>(solarTracking);
  const autoOrbitRef = useRef<boolean>(autoOrbit);
  const zoomEnabledRef = useRef<boolean>(zoomEnabled);
  const onSelectRef = useRef(onSelectModule);
  const goalPosRef = useRef<THREE.Vector3 | null>(DEFAULT_POS.clone());
  const goalTargetRef = useRef<THREE.Vector3 | null>(DEFAULT_TARGET.clone());
  const hasMountedModuleRef = useRef(false);

  useEffect(() => {
    onSelectRef.current = onSelectModule;
  }, [onSelectModule]);

  useEffect(() => {
    solarTrackRef.current = solarTracking;
  }, [solarTracking]);

  useEffect(() => {
    autoOrbitRef.current = autoOrbit;
  }, [autoOrbit]);

  useEffect(() => {
    zoomEnabledRef.current = zoomEnabled;
  }, [zoomEnabled]);

  useEffect(() => {
    selectedRef.current = selectedModuleId;
    if (!hasMountedModuleRef.current) {
      hasMountedModuleRef.current = true;
      return;
    }
    const isPortrait =
      typeof window !== 'undefined' &&
      window.innerWidth / Math.max(window.innerHeight, 1) < 1;
    if (!selectedModuleId) {
      goalPosRef.current = DEFAULT_POS.clone().multiplyScalar(isPortrait ? 1.44 : 1);
      goalTargetRef.current = new THREE.Vector3(
        DEFAULT_TARGET.x,
        isPortrait ? -0.85 : DEFAULT_TARGET.y,
        DEFAULT_TARGET.z,
      );
      return;
    }
    const mod = STATION_MODULES.find((m) => m.id === selectedModuleId);
    if (mod) {
      const target = new THREE.Vector3(...mod.cameraTarget);
      const pos = new THREE.Vector3(...mod.cameraPos);
      if (isPortrait) {
        const offset = pos.clone().sub(target).multiplyScalar(1.48);
        pos.copy(target).add(offset);
        target.y -= 1.05;
      } else {
        const dir = target.clone().sub(pos).normalize();
        const right = new THREE.Vector3().crossVectors(dir, new THREE.Vector3(0, 1, 0)).normalize();
        target.addScaledVector(right, 0.85);
      }
      goalPosRef.current = pos;
      goalTargetRef.current = target;
    }
  }, [selectedModuleId]);

  useEffect(() => {
    if (resetSignal > 0) {
      const isPortrait =
        typeof window !== 'undefined' &&
        window.innerWidth / Math.max(window.innerHeight, 1) < 1;
      goalPosRef.current = DEFAULT_POS.clone().multiplyScalar(isPortrait ? 1.44 : 1);
      goalTargetRef.current = new THREE.Vector3(
        DEFAULT_TARGET.x,
        isPortrait ? -0.85 : DEFAULT_TARGET.y,
        DEFAULT_TARGET.z,
      );
    }
  }, [resetSignal]);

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

    const getStationFov = (aspect: number) => {
      if (aspect >= 1) return 42;
      const hHalfTan = Math.tan(THREE.MathUtils.degToRad(44) / 2);
      const vFov = THREE.MathUtils.radToDeg(2 * Math.atan(hHalfTan / Math.max(aspect, 0.42)));
      return THREE.MathUtils.clamp(vFov, 56, 72);
    };
    const initW = container.clientWidth || window.innerWidth;
    const initH = container.clientHeight || window.innerHeight;
    const initAspect = initW / Math.max(initH, 1);
    const mobilePull = initAspect < 1 ? 1.44 : 1.0;

    const camera = new THREE.PerspectiveCamera(
      getStationFov(initAspect),
      initAspect,
      0.1,
      500,
    );
    camera.position.copy(INTRO_START_POS).multiplyScalar(mobilePull);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(
      DEFAULT_TARGET.x,
      initAspect < 1 ? -0.85 : DEFAULT_TARGET.y,
      DEFAULT_TARGET.z,
    );
    if (initAspect < 1 && goalPosRef.current) {
      goalPosRef.current = DEFAULT_POS.clone().multiplyScalar(mobilePull);
      goalTargetRef.current = controls.target.clone();
    }
    controls.enableDamping = !isSoftwareGl;
    controls.enableZoom = zoomEnabledRef.current;
    controls.dampingFactor = 0.06;
    controls.minDistance = 4.2;
    controls.maxDistance = 46;
    controls.autoRotate = !isSoftwareGl;
    controls.autoRotateSpeed = 0.42;
    controls.update();

    // Never fight manual user camera drags or wheel zoom
    controls.addEventListener('start', () => {
      goalPosRef.current = null;
      goalTargetRef.current = null;
    });

    const keyLight = new THREE.DirectionalLight(0xf5f8ff, 2.2);
    keyLight.position.set(16, 12, 14);
    scene.add(keyLight);

    scene.add(new THREE.HemisphereLight(0x7ca7d6, 0x0a1220, 0.38));

    const rimLight = new THREE.DirectionalLight(0x4a84c4, 0.56);
    rimLight.position.set(-14, -6, -12);
    scene.add(rimLight);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const starfield = buildStarfield(isSoftwareGl ? 1000 : 2100);
    scene.add(starfield.group);

    // Sun corona + floating zero-G orbital dust + distant Moon + Earth curve beneath station
    const sun = buildSunCorona(120);
    sun.setDirection(new THREE.Vector3(0.8, 0.35, -0.45));
    scene.add(sun.group);

    const moon = buildMoon(2.1);
    moon.mesh.position.set(-24, 14, -52);
    scene.add(moon.mesh);

    const dust = buildOrbitalDust(isSoftwareGl ? 140 : 420, 34);
    scene.add(dust.points);

    const earth = buildEarth({
      radius: 14.5,
      sunDirection: new THREE.Vector3(0.85, 0.35, -0.3),
      textureWidth: 512,
      textureHeight: 256,
      maxAnisotropy: maxAniso,
    });
    earth.group.position.set(0, -19.2, -11);
    scene.add(earth.group);

    const station = buildStation(maxAniso);
    scene.add(station.group);

    // Distant automated cargo freighter drifting on a slow rendezvous approach
    const cargoGroup = new THREE.Group();
    const cargoBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.34, 0.92, 16),
      new THREE.MeshStandardMaterial({ color: 0xd8dee6, metalness: 0.45, roughness: 0.38 }),
    );
    cargoBody.rotation.x = Math.PI / 2;
    cargoGroup.add(cargoBody);
    const cargoNose = new THREE.Mesh(
      new THREE.ConeGeometry(0.28, 0.38, 16),
      new THREE.MeshStandardMaterial({ color: 0x262f3b, metalness: 0.85, roughness: 0.3 }),
    );
    cargoNose.rotation.x = -Math.PI / 2;
    cargoNose.position.z = -0.65;
    cargoGroup.add(cargoNose);
    for (const sx of [-1, 1]) {
      const wing = new THREE.Mesh(
        new THREE.BoxGeometry(0.86, 0.02, 0.26),
        new THREE.MeshStandardMaterial({ color: 0x2d5e94, metalness: 0.72, roughness: 0.25 }),
      );
      wing.position.set(sx * 0.72, 0, 0.14);
      cargoGroup.add(wing);
    }
    const cargoBeacon = new THREE.Mesh(
      new THREE.SphereGeometry(0.05, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xbde4ff }),
    );
    cargoBeacon.position.set(0, 0.34, -0.3);
    cargoGroup.add(cargoBeacon);
    cargoGroup.position.set(5.4, -3.2, 8.2);
    scene.add(cargoGroup);

    // Subtle orbital trajectory arc curving over Earth horizon
    const arcPts: THREE.Vector3[] = [];
    for (let i = 0; i <= 64; i++) {
      const a = -0.8 + (i / 64) * 1.6;
      arcPts.push(new THREE.Vector3(Math.sin(a) * 15.8, -19.2 + Math.cos(a) * 15.8, -11));
    }
    const orbitArc = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(arcPts),
      new THREE.LineBasicMaterial({ color: 0x5b9bd5, transparent: true, opacity: 0.28 }),
    );
    scene.add(orbitArc);

    const postfx = createOptionalBloom(renderer, scene, camera, isSoftwareGl);

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let hoveredId: string | null = null;
    let lastMove = 0;
    let downX = 0;
    let downY = 0;

    const updatePointer = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };

    const onPointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastMove < 45) return;
      lastMove = now;
      updatePointer(e.clientX, e.clientY);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(station.raycastTargets, false);
      const nextHover = hits.length > 0 ? (hits[0].object.userData.moduleId as string) : null;
      if (nextHover !== hoveredId) {
        hoveredId = nextHover;
        renderer.domElement.style.cursor = hoveredId ? 'pointer' : 'grab';
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - downX, e.clientY - downY);
      if (dist > 6) return; // Ignore orbit drags
      updatePointer(e.clientX, e.clientY);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(station.raycastTargets, false);
      if (hits.length > 0) {
        const id = hits[0].object.userData.moduleId as string;
        if (id) onSelectRef.current(id);
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    const onResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      const aspect = w / Math.max(h, 1);
      camera.fov = getStationFov(aspect);
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      postfx.resize(w, h);
    };
    window.addEventListener('resize', onResize);

    const scheduler = createSoftwareFrameScheduler(renderer);
    const clock = new THREE.Clock();

    let lastHighlightKey = '';
    let shown = false;
    const tick = () => {
      if (scheduler.isDisposed()) return;
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      if (goalPosRef.current && goalTargetRef.current) {
        controls.autoRotate = false;
        camera.position.x = THREE.MathUtils.damp(camera.position.x, goalPosRef.current.x, 3.0, delta);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, goalPosRef.current.y, 3.0, delta);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, goalPosRef.current.z, 3.0, delta);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, goalTargetRef.current.x, 3.2, delta);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, goalTargetRef.current.y, 3.2, delta);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, goalTargetRef.current.z, 3.2, delta);

        if (
          camera.position.distanceTo(goalPosRef.current) < 0.08 &&
          controls.target.distanceTo(goalTargetRef.current) < 0.08
        ) {
          goalPosRef.current = null;
          goalTargetRef.current = null;
        }
      } else {
        controls.autoRotate = !isSoftwareGl && autoOrbitRef.current && !selectedRef.current;
      }

      const key = `${hoveredId ?? ''}|${selectedRef.current ?? ''}`;
      if (key !== lastHighlightKey) {
        lastHighlightKey = key;
        station.setHighlightedModule(hoveredId, selectedRef.current);
      }

      controls.enableZoom = zoomEnabledRef.current;
      controls.update();
      sun.update(elapsed);
      dust.update(elapsed);
      earth.update(delta, elapsed, true);
      starfield.update(elapsed);
      station.update(delta, elapsed, solarTrackRef.current);

      // Gentle station-keeping drift on approaching cargo vehicle
      cargoGroup.position.x = 5.4 + Math.sin(elapsed * 0.12) * 1.1;
      cargoGroup.position.y = -3.1 + Math.cos(elapsed * 0.18) * 0.38;
      cargoGroup.position.z = 8.4 + Math.sin(elapsed * 0.09) * 0.85;
      cargoGroup.lookAt(0, 0, 2.8);
      cargoBeacon.scale.setScalar(0.65 + Math.pow(Math.max(0, Math.sin(elapsed * 3.0)), 10) * 1.1);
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
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      postfx.dispose();
      moon.dispose();
      earth.dispose();
      controls.dispose();
      station.dispose();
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
      <ImageWithFallback
        src={IMAGES.orbitHero}
        alt="ASTERION modular space station exterior"
        fallbackTitle="Interactive 3D Station"
        className="w-full h-full object-cover"
      />
    );
  }

  return (
    <div
      ref={mountRef}
      className={`w-full h-full transition-opacity duration-200 ${visible ? 'opacity-100' : 'opacity-0'}`}
    />
  );
}
