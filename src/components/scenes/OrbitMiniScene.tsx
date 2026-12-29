import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { buildEarth } from '@/src/lib/models/buildEarth';
import {
  acquireSharedRenderer,
  attachStudioEnvironment,
  createSoftwareFrameScheduler,
  disposeObject3D,
  isWebGLAvailable,
  releaseSharedRenderer,
} from '@/src/lib/webgl';

interface OrbitMiniSceneProps {
  inclinationDeg: number;
  altitudeKm: number;
}

export function OrbitMiniScene({ inclinationDeg, altitudeKm }: OrbitMiniSceneProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [fallback, setFallback] = useState(false);
  const [visible, setVisible] = useState(false);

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
      scene.background = new THREE.Color('#060b12');
      attachStudioEnvironment(renderer, scene);

    const camera = new THREE.PerspectiveCamera(
      38,
      (container.clientWidth || 400) / (container.clientHeight || 300),
      0.1,
      100,
    );
    camera.position.set(0, 3.2, 8.8);
    camera.lookAt(0, 0, 0);

    scene.add(new THREE.HemisphereLight(0x7ca7d6, 0x0a1220, 0.42));
    const earth = buildEarth({
      radius: 2.35,
      textureWidth: 512,
      textureHeight: 256,
      maxAnisotropy: 2,
      sunDirection: new THREE.Vector3(1, 0.35, 0.6),
    });
    scene.add(earth.group);

    // Inclined orbital trajectory ring + moving craft marker
    const orbitRadius = 2.85 + Math.min(0.45, (altitudeKm - 400) * 0.004);
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 96; i++) {
      const a = (i / 96) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a) * orbitRadius, 0, Math.sin(a) * orbitRadius));
    }
    const orbitGroup = new THREE.Group();
    orbitGroup.rotation.z = THREE.MathUtils.degToRad(inclinationDeg);
    const line = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(pts),
      new THREE.LineBasicMaterial({ color: 0xbbd4ec, transparent: true, opacity: 0.72 }),
    );
    orbitGroup.add(line);

    const craft = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.11, 0),
      new THREE.MeshBasicMaterial({ color: 0x5b9bd5 }),
    );
    orbitGroup.add(craft);
    scene.add(orbitGroup);

    const onResize = () => {
      const w = container.clientWidth || 400;
      const h = container.clientHeight || 300;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    window.addEventListener('resize', onResize);

    const scheduler = createSoftwareFrameScheduler(renderer);
    const clock = new THREE.Clock();

    let shown = false;
    const tick = () => {
      if (scheduler.isDisposed()) return;
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      earth.update(delta, elapsed, true);
      const angle = elapsed * 0.55;
      craft.position.set(Math.cos(angle) * orbitRadius, 0, Math.sin(angle) * orbitRadius);
      craft.rotation.y = elapsed * 1.4;

      renderer.render(scene, camera);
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
  }, [inclinationDeg, altitudeKm]);

  if (fallback) {
    return (
      <div className="w-full h-full bg-[#080D15] flex items-center justify-center font-mono text-xs text-[#BBD4EC]">
        Orbit {altitudeKm} km · {inclinationDeg}°
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      className={`w-full h-full transition-opacity duration-200 ${visible ? 'opacity-100' : 'opacity-0'}`}
    />
  );
}
