import { MutableRefObject, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { IMAGES } from '@/src/data/asterionData';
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
  prefersReducedMotion,
  releaseSharedRenderer,
} from '@/src/lib/webgl';
import { ImageWithFallback } from '../ImageWithFallback';

interface HomeSceneProps {
  scrollProgressRef: MutableRefObject<number>;
  onReady?: () => void;
}

const _camTarget = new THREE.Vector3();
const _camGoal = new THREE.Vector3();
const _lookGoal = new THREE.Vector3();
const _sunDir = new THREE.Vector3();
const _forward = new THREE.Vector3();
const _right = new THREE.Vector3();
const _worldUp = new THREE.Vector3(0, 1, 0);

export function HomeScene({ scrollProgressRef, onReady }: HomeSceneProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [fallback, setFallback] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    if (!isWebGLAvailable()) {
      setFallback(true);
      onReady?.();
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

    const getPortraitFov = (aspect: number) => {
      if (aspect >= 1) return 44;
      const hHalfTan = Math.tan(THREE.MathUtils.degToRad(44) / 2);
      const vFov = THREE.MathUtils.radToDeg(2 * Math.atan(hHalfTan / Math.max(aspect, 0.42)));
      return THREE.MathUtils.clamp(vFov, 54, 72);
    };
    const initW = container.clientWidth || window.innerWidth;
    const initH = container.clientHeight || window.innerHeight;
    const initAspect = initW / Math.max(initH, 1);
    const initPull = initAspect < 0.9
      ? THREE.MathUtils.clamp(1.26 + (0.9 - initAspect) * 0.48, 1.26, 1.52)
      : 1.0;

    const camera = new THREE.PerspectiveCamera(
      getPortraitFov(initAspect),
      initAspect,
      0.1,
      650,
    );
    camera.position.set(8.4 * initPull, 3.2 * initPull, 13.8 * initPull);

    // Crisp orbital sunlight + deep shadow hemisphere + subtle sapphire earthshine rim
    const keyLight = new THREE.DirectionalLight(0xf5f8ff, 2.25);
    keyLight.position.set(24, 9, 14);
    scene.add(keyLight);

    const hemiLight = new THREE.HemisphereLight(0x7ca7d6, 0x0a1220, 0.34);
    scene.add(hemiLight);

    const rimLight = new THREE.DirectionalLight(0x4a84c4, 0.58);
    rimLight.position.set(-18, -5, -14);
    scene.add(rimLight);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const starfield = buildStarfield(isSoftwareGl ? 1500 : 2800);
    scene.add(starfield.group);

    // Blazing Sun & anamorphic corona
    const sun = buildSunCorona(140);
    sun.setDirection(new THREE.Vector3(0.88, 0.25, -0.4));
    scene.add(sun.group);

    // Distant cratered crescent Moon
    const moon = buildMoon(2.4);
    moon.mesh.position.set(-28, 12, -58);
    scene.add(moon.mesh);

    // Floating sunlit zero-G micro-dust for rich 3D depth parallax
    const orbitalDust = buildOrbitalDust(isSoftwareGl ? 160 : 480, 34);
    scene.add(orbitalDust.points);

    // Balanced Earth curve beneath the station for crisp horizon presence
    const earth = buildEarth({
      radius: 12.0,
      sunDirection: new THREE.Vector3(0.95, 0.28, -0.15),
      textureWidth: isSoftwareGl ? 512 : 1024,
      textureHeight: isSoftwareGl ? 256 : 512,
      maxAnisotropy: maxAniso,
      showOrbitRing: false,
    });
    earth.group.position.set(2.8, -12.2, -7.8);
    earth.earthMesh.rotation.y = 1.65;
    scene.add(earth.group);

    const station = buildStation(maxAniso);
    station.group.position.set(0.25, 0.6, 0);
    station.group.scale.setScalar(1.04);
    scene.add(station.group);

    const postfx = createOptionalBloom(renderer, scene, camera, isSoftwareGl);

    const scheduler = createSoftwareFrameScheduler(renderer);
    const clock = new THREE.Clock();
    const reduceMotion = prefersReducedMotion();

    let contextLost = false;
    const onLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
    };
    const onRestored = () => {
      contextLost = false;
    };
    renderer.domElement.addEventListener('webglcontextlost', onLost);
    renderer.domElement.addEventListener('webglcontextrestored', onRestored);

    const onResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      const aspect = w / Math.max(h, 1);
      camera.fov = getPortraitFov(aspect);
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      postfx.resize(w, h);
    };
    window.addEventListener('resize', onResize);

    // Stronger immersive pointer parallax so mouse movement feels like floating in a visor
    let pointerX = 0;
    let pointerY = 0;
    const onPointerMove = (e: PointerEvent) => {
      if (reduceMotion) return;
      pointerX = (e.clientX / window.innerWidth - 0.5) * 1.9;
      pointerY = (e.clientY / window.innerHeight - 0.5) * 1.15;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    let smoothP = 0;
    let signalledReady = false;

    const tick = () => {
      if (scheduler.isDisposed()) return;
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      if (!contextLost) {
        const targetP = THREE.MathUtils.clamp(scrollProgressRef.current, 0, 1);
        smoothP = THREE.MathUtils.damp(smoothP, targetP, 3.6, delta);

        // Balanced 6-chapter orbital choreography synced to alternating rails
        let sideOffset = 0; // negative => station shifts RIGHT; positive => station shifts LEFT
        let liftOffset = 0; // negative => station lifts UP above bottom-edge text

        if (smoothP < 0.2) {
          // 01 Hero -> 02 Left-rail Orbit stats
          const t = smoothP / 0.2;
          const eased = t * t * (3 - 2 * t);
          _camGoal.set(
            THREE.MathUtils.lerp(8.4, 5.6, eased),
            THREE.MathUtils.lerp(3.2, 2.2, eased),
            THREE.MathUtils.lerp(13.8, 11.4, eased),
          );
          _lookGoal.set(0.25, 0.35, 0.0);
          sideOffset = THREE.MathUtils.lerp(-2.35, -2.0, eased);
          liftOffset = THREE.MathUtils.lerp(-0.15, 0.0, eased);
        } else if (smoothP < 0.42) {
          // 02 Left-rail -> 03 Right-rail Core Modules
          const t = (smoothP - 0.2) / 0.22;
          const eased = t * t * (3 - 2 * t);
          _camGoal.set(
            THREE.MathUtils.lerp(5.6, -5.6, eased),
            THREE.MathUtils.lerp(2.2, 1.65, eased),
            THREE.MathUtils.lerp(11.4, 10.8, eased),
          );
          _lookGoal.set(0.2, 0.35, 0.0);
          sideOffset = THREE.MathUtils.lerp(-2.0, 2.0, eased);
          liftOffset = 0.0;
        } else if (smoothP < 0.64) {
          // 03 Right-rail -> 04 Left-rail Life in Orbit
          const t = (smoothP - 0.42) / 0.22;
          const eased = t * t * (3 - 2 * t);
          _camGoal.set(
            THREE.MathUtils.lerp(-5.6, -6.2, eased),
            THREE.MathUtils.lerp(1.65, -0.35, eased),
            THREE.MathUtils.lerp(10.8, 11.2, eased),
          );
          _lookGoal.set(0.2, 0.15, -0.5);
          sideOffset = THREE.MathUtils.lerp(2.0, -1.9, eased);
          liftOffset = THREE.MathUtils.lerp(0.0, -0.15, eased);
        } else if (smoothP < 0.82) {
          // 04 -> 05 Bottom Missions strip: elevate station & Earth cleanly above text
          const t = (smoothP - 0.64) / 0.18;
          const eased = t * t * (3 - 2 * t);
          _camGoal.set(
            THREE.MathUtils.lerp(-6.2, -1.6, eased),
            THREE.MathUtils.lerp(-0.35, 1.1, eased),
            THREE.MathUtils.lerp(11.2, 12.2, eased),
          );
          _lookGoal.set(0.25, 0.05, -0.8);
          sideOffset = THREE.MathUtils.lerp(-1.9, 0.0, eased);
          liftOffset = THREE.MathUtils.lerp(-0.15, -1.1, eased);
        } else {
          // 05 -> 06 Closing orbital pullback
          const t = (smoothP - 0.82) / 0.18;
          const eased = t * t * (3 - 2 * t);
          _camGoal.set(
            THREE.MathUtils.lerp(-1.6, 4.4, eased),
            THREE.MathUtils.lerp(1.1, 2.8, eased),
            THREE.MathUtils.lerp(12.2, 14.0, eased),
          );
          _lookGoal.set(0.25, -0.2, -1.4);
          sideOffset = 0.0;
          liftOffset = THREE.MathUtils.lerp(-1.1, -0.85, eased);
        }

        // Apply camera-relative framing offsets on desktop; fit full wingspan cleanly on portrait mobile
        const curW = container.clientWidth || window.innerWidth;
        const curH = container.clientHeight || window.innerHeight;
        const curAspect = curW / Math.max(curH, 1);
        const isWide = curW >= 1024;
        const isPortrait = curAspect < 0.9;
        if (isWide) {
          _forward.subVectors(_lookGoal, _camGoal).normalize();
          _right.crossVectors(_forward, _worldUp).normalize();
          _lookGoal.addScaledVector(_right, sideOffset);
          _lookGoal.y += liftOffset;
        } else if (isPortrait) {
          const distScale = THREE.MathUtils.clamp(1.26 + (0.9 - curAspect) * 0.48, 1.26, 1.52);
          _camGoal.multiplyScalar(distScale);
          // On Hero (smoothP < 0.12), keep station centered in middle clearance below headline; lift higher on lower chapters
          const heroBlend = THREE.MathUtils.clamp(smoothP / 0.14, 0, 1);
          _lookGoal.y += THREE.MathUtils.lerp(0.15, -1.05, heroBlend);
        } else {
          _lookGoal.y += liftOffset * 0.45;
        }

        if (!signalledReady) {
          camera.position.set(_camGoal.x, _camGoal.y, _camGoal.z);
          _camTarget.copy(_lookGoal);
        } else {
          camera.position.x = THREE.MathUtils.damp(camera.position.x, _camGoal.x + pointerX * 0.72, 4.0, delta);
          camera.position.y = THREE.MathUtils.damp(camera.position.y, _camGoal.y - pointerY * 0.45, 4.0, delta);
          camera.position.z = THREE.MathUtils.damp(camera.position.z, _camGoal.z, 4.0, delta);
          _camTarget.lerp(_lookGoal, 1 - Math.exp(-4.2 * delta));
        }
        camera.lookAt(_camTarget);

        const drift = reduceMotion ? 0 : elapsed * 0.08;
        station.group.rotation.y = -0.34 + smoothP * 1.45 + Math.sin(drift) * 0.08;
        station.group.rotation.x = 0.12 - smoothP * 0.18 + Math.cos(drift * 0.7) * 0.03;

        _sunDir.set(Math.cos(-0.28 + smoothP * 1.1), 0.24, Math.sin(-0.28 + smoothP * 1.1)).normalize();
        earth.setSunDirection(_sunDir);
        sun.setDirection(_sunDir);
        keyLight.position.copy(_sunDir).multiplyScalar(28);

        sun.update(elapsed);
        moon.mesh.rotation.y = elapsed * 0.01;
        orbitalDust.update(elapsed);
        starfield.update(reduceMotion ? 0 : elapsed);
        earth.update(reduceMotion ? 0 : delta, elapsed, !reduceMotion);
        station.update(delta, elapsed, !reduceMotion);

        postfx.render();

        if (!signalledReady) {
          signalledReady = true;
          setVisible(true);
          onReady?.();
        }
      }

      if (isSoftwareGl) {
        scheduler.afterDraw(tick);
      } else {
        scheduler.setFrameId(window.requestAnimationFrame(tick));
      }
    };

    tick();

    cleanup = () => {
      scheduler.cancel();
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('webglcontextlost', onLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onRestored);
      postfx.dispose();
      moon.dispose();
      earth.dispose();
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
  }, [scrollProgressRef, onReady]);

  if (fallback) {
    return (
      <ImageWithFallback
        src={IMAGES.orbitHero}
        alt="ASTERION orbital space station above Earth's curved horizon"
        fallbackTitle="ASTERION Orbital View"
        className="w-full h-full object-cover"
      />
    );
  }

  return (
    <div
      ref={mountRef}
      className={`w-full h-full transition-opacity duration-200 ${visible ? 'opacity-100' : 'opacity-0'}`}
      aria-hidden="true"
    />
  );
}
