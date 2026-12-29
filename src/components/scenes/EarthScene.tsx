import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EARTH_MARKERS, IMAGES } from '@/src/data/asterionData';
import { buildEarth } from '@/src/lib/models/buildEarth';
import { buildStarfield } from '@/src/lib/models/buildStarfield';
import { buildMoon, buildOrbitalDust, buildSunCorona } from '@/src/lib/models/buildCosmos';
import { createOptionalBloom } from '@/src/lib/postfx';
import {
  acquireSharedRenderer,
  attachStudioEnvironment,
  createSoftwareFrameScheduler,
  disposeObject3D,
  isWebGLAvailable,
  latLonToVector3,
  releaseSharedRenderer,
} from '@/src/lib/webgl';
import { ImageWithFallback } from '../ImageWithFallback';

interface CountryTarget {
  name: string;
  lat: number;
  lon: number;
}

interface EarthSceneProps {
  selectedMarkerId: string | null;
  onSelectMarker: (id: string) => void;
  selectedCountry: CountryTarget | null;
  sunAngleDeg: number;
  autoRotate: boolean;
  zoomEnabled: boolean;
  zoomDeltaSignal: { id: number; dir: -1 | 1 };
}

export function EarthScene({
  selectedMarkerId,
  onSelectMarker,
  selectedCountry,
  sunAngleDeg,
  autoRotate,
  zoomEnabled,
  zoomDeltaSignal,
}: EarthSceneProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [fallback, setFallback] = useState(false);
  const [visible, setVisible] = useState(false);

  const selectedRef = useRef<string | null>(selectedMarkerId);
  const countryRef = useRef<CountryTarget | null>(selectedCountry);
  const sunAngleRef = useRef(sunAngleDeg);
  const autoRotateRef = useRef(autoRotate);
  const zoomEnabledRef = useRef(zoomEnabled);
  const zoomDeltaRef = useRef<{ id: number; dir: -1 | 1 }>(zoomDeltaSignal);
  const onSelectRef = useRef(onSelectMarker);
  const camGoalRef = useRef<THREE.Vector3 | null>(null);

  useEffect(() => {
    onSelectRef.current = onSelectMarker;
  }, [onSelectMarker]);

  useEffect(() => {
    sunAngleRef.current = sunAngleDeg;
  }, [sunAngleDeg]);

  useEffect(() => {
    autoRotateRef.current = autoRotate;
  }, [autoRotate]);

  useEffect(() => {
    zoomEnabledRef.current = zoomEnabled;
  }, [zoomEnabled]);

  useEffect(() => {
    zoomDeltaRef.current = zoomDeltaSignal;
  }, [zoomDeltaSignal]);

  useEffect(() => {
    selectedRef.current = selectedMarkerId;
  }, [selectedMarkerId]);

  useEffect(() => {
    countryRef.current = selectedCountry;
  }, [selectedCountry]);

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

    const getEarthFov = (aspect: number) => {
      if (aspect >= 1) return 42;
      const hHalfTan = Math.tan(THREE.MathUtils.degToRad(42) / 2);
      const vFov = THREE.MathUtils.radToDeg(2 * Math.atan(hHalfTan / Math.max(aspect, 0.44)));
      return THREE.MathUtils.clamp(vFov, 56, 72);
    };
    const initW = container.clientWidth || window.innerWidth;
    const initH = container.clientHeight || window.innerHeight;
    const initAspect = initW / Math.max(initH, 1);

    const camera = new THREE.PerspectiveCamera(
      getEarthFov(initAspect),
      initAspect,
      0.1,
      480,
    );
    camera.position.set(0, 3.6, initAspect < 1 ? 19.6 : 14.8);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, initAspect < 1 ? -1.15 : 0, 0);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.05;
    controls.enablePan = false;
    controls.enableZoom = false; // Handled manually below so scrolling never glitches
    controls.minDistance = 6.9;
    controls.maxDistance = 30;
    renderer.domElement.style.touchAction = 'pan-y';
    controls.addEventListener('start', () => {
      camGoalRef.current = null;
    });

    // Cleanly zoom globe ONLY when Zoom 3D is active or Ctrl/Meta is held; otherwise let native page scroll pass smoothly
    const onWheel = (e: WheelEvent) => {
      const wantsZoom = zoomEnabledRef.current || e.ctrlKey || e.metaKey;
      if (!wantsZoom) return;
      e.preventDefault();
      e.stopPropagation();
      camGoalRef.current = null;
      const dist = camera.position.length();
      const nextDist = THREE.MathUtils.clamp(dist + e.deltaY * 0.0085, 6.9, 26);
      camera.position.setLength(nextDist);
    };
    renderer.domElement.addEventListener('wheel', onWheel, { passive: false });

    scene.add(new THREE.HemisphereLight(0x7ca7d6, 0x0a1220, 0.28));
    const keyLight = new THREE.DirectionalLight(0xf5f8ff, 2.0);
    scene.add(keyLight);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const starfield = buildStarfield(isSoftwareGl ? 1200 : 2500);
    scene.add(starfield.group);

    const sun = buildSunCorona(120);
    scene.add(sun.group);

    const moon = buildMoon(1.45);
    moon.mesh.position.set(-18, 6.5, -24);
    scene.add(moon.mesh);

    const dust = buildOrbitalDust(isSoftwareGl ? 120 : 320, 28);
    scene.add(dust.points);

    const earth = buildEarth({
      radius: 5.4,
      textureWidth: isSoftwareGl ? 512 : 1024,
      textureHeight: isSoftwareGl ? 256 : 512,
      maxAnisotropy: maxAniso,
      markers: EARTH_MARKERS,
      showOrbitRing: true,
    });
    scene.add(earth.group);

    // Miniature multi-part orbital station traveling along the inclined track around Earth
    const orbiter = new THREE.Group();
    const oCore = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.05, 0.34, 8),
      new THREE.MeshBasicMaterial({ color: 0xeef3f8 }),
    );
    oCore.rotation.z = Math.PI / 2;
    orbiter.add(oCore);
    const oSolar = new THREE.Mesh(
      new THREE.BoxGeometry(0.62, 0.015, 0.14),
      new THREE.MeshBasicMaterial({ color: 0x5b9bd5 }),
    );
    orbiter.add(oSolar);
    const oBeacon = new THREE.Mesh(
      new THREE.SphereGeometry(0.045, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xdcebff }),
    );
    oBeacon.position.y = 0.08;
    orbiter.add(oBeacon);
    earth.earthMesh.add(orbiter);

    // Secondary polar relay satellite ring & moving spacecraft
    const polarR = 5.4 * 1.24;
    const polarPts: THREE.Vector3[] = [];
    for (let i = 0; i <= 96; i++) {
      const a = (i / 96) * Math.PI * 2;
      polarPts.push(new THREE.Vector3(0, Math.sin(a) * polarR, Math.cos(a) * polarR));
    }
    const polarTrack = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(polarPts),
      new THREE.LineBasicMaterial({ color: 0xbbd4ec, transparent: true, opacity: 0.16 }),
    );
    polarTrack.rotation.y = 0.72;
    earth.earthMesh.add(polarTrack);

    const polarSat = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.065, 0),
      new THREE.MeshBasicMaterial({ color: 0xbbd4ec }),
    );
    polarTrack.add(polarSat);

    // Subtle optical laser downlink beam linking orbiter to selected ground node
    const beamPts = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
    const laserGeo = new THREE.BufferGeometry().setFromPoints(beamPts);
    const laserMat = new THREE.LineBasicMaterial({
      color: 0x7cb8f0,
      transparent: true,
      opacity: 0.55,
    });
    const laserLine = new THREE.Line(laserGeo, laserMat);
    earth.earthMesh.add(laserLine);

    const postfx = createOptionalBloom(renderer, scene, camera, isSoftwareGl);

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downX = 0;
    let downY = 0;
    let focusedMarker: string | null = null;
    let focusedCountryKey = '';

    const focusOnLatLon = (lat: number, lon: number, dist = 12.2) => {
      const curW = container.clientWidth || window.innerWidth;
      const curH = container.clientHeight || window.innerHeight;
      const scale = curW / Math.max(curH, 1) < 1 ? 1.24 : 1.0;
      const localDir = latLonToVector3(lat, lon, 1).normalize();
      localDir.applyQuaternion(earth.earthMesh.quaternion);
      camGoalRef.current = localDir.multiplyScalar(dist * scale);
    };

    const focusOnMarker = (markerId: string) => {
      const m = EARTH_MARKERS.find((x) => x.id === markerId);
      if (!m) return;
      focusOnLatLon(m.lat, m.lon, 13.5);
    };

    const onPointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(earth.markerMeshes, false);
      renderer.domElement.style.cursor = hits.length > 0 ? 'pointer' : 'grab';
    };

    const onPointerUp = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(earth.markerMeshes, false);
      if (hits.length > 0) {
        const id = hits[0].object.userData.markerId as string;
        if (id) {
          onSelectRef.current(id);
          focusedMarker = id;
          focusOnMarker(id);
        }
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    const onResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      const aspect = w / Math.max(h, 1);
      camera.fov = getEarthFov(aspect);
      camera.aspect = aspect;
      controls.target.y = aspect < 1 ? -1.15 : 0;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      postfx.resize(w, h);
    };
    window.addEventListener('resize', onResize);

    const scheduler = createSoftwareFrameScheduler(renderer);
    const clock = new THREE.Clock();
    const _sunVec = new THREE.Vector3();

    let lastZoomId = 0;
    let shown = false;

    const tick = () => {
      if (scheduler.isDisposed()) return;
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      if (zoomDeltaRef.current.id !== lastZoomId) {
        lastZoomId = zoomDeltaRef.current.id;
        camGoalRef.current = null;
        const dist = camera.position.length();
        const nextDist = THREE.MathUtils.clamp(dist + zoomDeltaRef.current.dir * 2.2, 6.9, 26);
        camera.position.setLength(nextDist);
      }

      renderer.domElement.style.touchAction = zoomEnabledRef.current ? 'none' : 'pan-y';

      const country = countryRef.current;
      const cKey = country ? `${country.name}|${country.lat}|${country.lon}` : '';
      if (cKey !== focusedCountryKey) {
        focusedCountryKey = cKey;
        if (country) {
          earth.setSearchPin({ lat: country.lat, lon: country.lon });
          focusOnLatLon(country.lat, country.lon, 11.4);
          // Turn sunlight smoothly toward searched country so it's brightly illuminated
        } else {
          earth.setSearchPin(null);
        }
      }

      if (!country && selectedRef.current && selectedRef.current !== focusedMarker) {
        focusedMarker = selectedRef.current;
        focusOnMarker(focusedMarker);
      }

      const rad = THREE.MathUtils.degToRad(sunAngleRef.current);
      if (country) {
        // Gently bias sunlight from camera front-right so searched country is always sunlit & readable
        const countryDir = latLonToVector3(country.lat, country.lon, 1).applyQuaternion(earth.earthMesh.quaternion).normalize();
        const rightBias = new THREE.Vector3(-countryDir.z, 0.25, countryDir.x).normalize();
        _sunVec.copy(countryDir).addScaledVector(rightBias, 0.42).normalize();
      } else {
        _sunVec.set(Math.cos(rad), 0.24, Math.sin(rad)).normalize();
      }
      earth.setSunDirection(_sunVec);
      sun.setDirection(_sunVec);
      keyLight.position.copy(_sunVec).multiplyScalar(22);

      // Update orbiting station along the inclined track
      const oA = elapsed * 0.24;
      const oR = 5.4 * 1.18;
      orbiter.position.set(
        Math.cos(oA) * oR * Math.cos(0.6) - Math.sin(oA) * oR * 0.91 * Math.sin(0.6),
        Math.sin(oA) * oR * 0.42,
        Math.cos(oA) * oR * Math.sin(0.6) + Math.sin(oA) * oR * 0.91 * Math.cos(0.6),
      );
      orbiter.rotation.y = -oA;
      oBeacon.scale.setScalar(0.65 + Math.pow(Math.max(0, Math.sin(elapsed * 2.8)), 10) * 0.9);

      // Update secondary polar relay satellite
      const pA = elapsed * 0.16 + 1.4;
      polarSat.position.set(0, Math.sin(pA) * polarR, Math.cos(pA) * polarR);

      // Update optical laser downlink line from orbiter toward selected country or ground marker
      let groundPos: THREE.Vector3;
      if (country) {
        groundPos = latLonToVector3(country.lat, country.lon, 5.44);
      } else {
        const activeMarkerData = EARTH_MARKERS.find((x) => x.id === (selectedRef.current ?? EARTH_MARKERS[0].id)) ?? EARTH_MARKERS[0];
        groundPos = latLonToVector3(activeMarkerData.lat, activeMarkerData.lon, 5.43);
      }
      const midPos = groundPos.clone().add(orbiter.position).multiplyScalar(0.5);
      const lineAttr = laserGeo.getAttribute('position') as THREE.BufferAttribute;
      lineAttr.setXYZ(0, orbiter.position.x, orbiter.position.y, orbiter.position.z);
      lineAttr.setXYZ(1, midPos.x, midPos.y, midPos.z);
      lineAttr.setXYZ(2, groundPos.x, groundPos.y, groundPos.z);
      lineAttr.needsUpdate = true;
      laserMat.opacity = groundPos.dot(orbiter.position) > 0 ? 0.58 : 0.08;

      sun.update(elapsed);
      moon.mesh.rotation.y = elapsed * 0.015;
      dust.update(elapsed);
      earth.setActiveMarker(country ? null : selectedRef.current);
      earth.update(delta, elapsed, autoRotateRef.current && !country);
      starfield.update(elapsed);

      if (camGoalRef.current) {
        camera.position.x = THREE.MathUtils.damp(camera.position.x, camGoalRef.current.x, 3.8, delta);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, camGoalRef.current.y, 3.8, delta);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, camGoalRef.current.z, 3.8, delta);
        if (camera.position.distanceTo(camGoalRef.current) < 0.1) {
          camGoalRef.current = null;
        }
      }

      controls.update();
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
      renderer.domElement.removeEventListener('wheel', onWheel);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      postfx.dispose();
      moon.dispose();
      controls.dispose();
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
      <ImageWithFallback
        src={IMAGES.cupolaInterior}
        alt="Earth horizon from ASTERION orbit"
        fallbackTitle="Explore Earth Globe"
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
