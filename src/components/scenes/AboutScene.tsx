import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { buildEarth } from '@/src/lib/models/buildEarth';
import { buildOrbitalDust, buildSunCorona } from '@/src/lib/models/buildCosmos';
import { buildStarfield } from '@/src/lib/models/buildStarfield';
import {
  acquireSharedRenderer,
  attachStudioEnvironment,
  createSoftwareFrameScheduler,
  disposeObject3D,
  isWebGLAvailable,
  prefersReducedMotion,
  releaseSharedRenderer,
} from '@/src/lib/webgl';

export function AboutScene() {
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
      scene.background = new THREE.Color('#060b14');
      attachStudioEnvironment(renderer, scene);

      const getFov = (aspect: number) => {
        if (aspect >= 1) return 44;
        const hHalfTan = Math.tan(THREE.MathUtils.degToRad(44) / 2);
        const vFov = THREE.MathUtils.radToDeg(2 * Math.atan(hHalfTan / Math.max(aspect, 0.44)));
        return THREE.MathUtils.clamp(vFov, 54, 72);
      };

      const initW = container.clientWidth || window.innerWidth;
      const initH = container.clientHeight || window.innerHeight;
      const initAspect = initW / Math.max(initH, 1);

      const camera = new THREE.PerspectiveCamera(getFov(initAspect), initAspect, 0.1, 500);
      camera.position.set(0, 1.8, initAspect < 1 ? 16.5 : 13.0);
      camera.lookAt(0, -0.4, 0);

      const keyLight = new THREE.DirectionalLight(0xf5f8ff, 2.15);
      keyLight.position.set(16, 8, 12);
      scene.add(keyLight);
      scene.add(new THREE.HemisphereLight(0x88b4e6, 0x0a1220, 0.42));
      const rimLight = new THREE.DirectionalLight(0x5b9bd5, 0.8);
      rimLight.position.set(-14, -4, -10);
      scene.add(rimLight);

      const maxAniso = renderer.capabilities.getMaxAnisotropy();
      const starfield = buildStarfield(isSoftwareGl ? 1000 : 2200);
      scene.add(starfield.group);

      const dust = buildOrbitalDust(isSoftwareGl ? 120 : 320, 30);
      scene.add(dust.points);

      const sun = buildSunCorona(120);
      sun.setDirection(new THREE.Vector3(0.86, 0.32, -0.38));
      scene.add(sun.group);

      // Luminous curved Earth horizon seated cleanly in the lower-right / lower-center backdrop
      const earth = buildEarth({
        radius: 5.8,
        sunDirection: new THREE.Vector3(0.84, 0.32, 0.34),
        textureWidth: isSoftwareGl ? 512 : 1024,
        textureHeight: isSoftwareGl ? 256 : 512,
        maxAnisotropy: maxAniso,
        showOrbitRing: false,
      });
      earth.group.position.set(initAspect < 1 ? 0 : 2.6, initAspect < 1 ? -4.2 : -3.4, -2.5);
      earth.earthMesh.rotation.y = 1.9;
      scene.add(earth.group);

      // Astrometric observatory rings + dual orbiting relay satellites around Earth
      const observatory = new THREE.Group();
      observatory.position.copy(earth.group.position);
      scene.add(observatory);

      const ringConfigs = [
        { r: 7.1, tiltX: 0.32, tiltZ: -0.26, opacity: 0.36, color: 0x74b8ff },
        { r: 7.9, tiltX: -0.22, tiltZ: 0.44, opacity: 0.22, color: 0xbbd4ec },
        { r: 8.7, tiltX: 0.52, tiltZ: 0.14, opacity: 0.14, color: 0x5b9bd5 },
      ];

      const craftEntries: { mesh: THREE.Group; radius: number; speed: number; phase: number; parent: THREE.Group }[] = [];

      ringConfigs.forEach((cfg, idx) => {
        const ringGroup = new THREE.Group();
        ringGroup.rotation.x = cfg.tiltX;
        ringGroup.rotation.z = cfg.tiltZ;

        const pts: THREE.Vector3[] = [];
        for (let i = 0; i <= 128; i++) {
          const a = (i / 128) * Math.PI * 2;
          pts.push(new THREE.Vector3(Math.cos(a) * cfg.r, 0, Math.sin(a) * cfg.r));
        }
        ringGroup.add(
          new THREE.Line(
            new THREE.BufferGeometry().setFromPoints(pts),
            new THREE.LineBasicMaterial({ color: cfg.color, transparent: true, opacity: cfg.opacity }),
          ),
        );

        if (idx < 2) {
          const craft = new THREE.Group();
          const body = new THREE.Mesh(
            new THREE.CylinderGeometry(0.08, 0.08, 0.36, 10),
            new THREE.MeshStandardMaterial({ color: 0xeef3f8, metalness: 0.75, roughness: 0.28 }),
          );
          body.rotation.z = Math.PI / 2;
          craft.add(body);
          const wing = new THREE.Mesh(
            new THREE.BoxGeometry(0.14, 0.02, 0.68),
            new THREE.MeshStandardMaterial({
              color: 0x17385f,
              emissive: new THREE.Color(0x5b9bd5),
              emissiveIntensity: 0.45,
              metalness: 0.85,
              roughness: 0.22,
            }),
          );
          craft.add(wing);
          const beacon = new THREE.Mesh(
            new THREE.SphereGeometry(0.06, 8, 8),
            new THREE.MeshBasicMaterial({ color: 0x8cc9ff }),
          );
          beacon.position.y = 0.12;
          craft.add(beacon);
          ringGroup.add(craft);
          craftEntries.push({
            mesh: craft,
            radius: cfg.r,
            speed: idx === 0 ? 0.24 : -0.17,
            phase: idx * 2.1,
            parent: ringGroup,
          });
        }

        observatory.add(ringGroup);
      });

      const scheduler = createSoftwareFrameScheduler(renderer);
      const clock = new THREE.Clock();
      const reduceMotion = prefersReducedMotion();

      let scrollRatio = 0;
      const updateScroll = () => {
        const maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
        scrollRatio = THREE.MathUtils.clamp(window.scrollY / maxScroll, 0, 1);
      };
      updateScroll();
      window.addEventListener('scroll', updateScroll, { passive: true });

      let pointerX = 0;
      let pointerY = 0;
      const onPointerMove = (e: PointerEvent) => {
        if (reduceMotion) return;
        pointerX = (e.clientX / window.innerWidth - 0.5) * 1.4;
        pointerY = (e.clientY / window.innerHeight - 0.5) * 0.9;
      };
      window.addEventListener('pointermove', onPointerMove, { passive: true });

      const onResize = () => {
        const w = container.clientWidth || window.innerWidth;
        const h = container.clientHeight || window.innerHeight;
        const aspect = w / Math.max(h, 1);
        camera.fov = getFov(aspect);
        camera.aspect = aspect;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
        const isMobile = aspect < 1;
        earth.group.position.set(isMobile ? 0 : 2.6, isMobile ? -4.2 : -3.4, -2.5);
        observatory.position.copy(earth.group.position);
      };
      window.addEventListener('resize', onResize);

      let smoothScroll = 0;
      let shown = false;

      const tick = () => {
        if (scheduler.isDisposed()) return;
        const delta = Math.min(clock.getDelta(), 0.05);
        const elapsed = clock.getElapsedTime();

        smoothScroll = THREE.MathUtils.damp(smoothScroll, scrollRatio, 4.0, delta);

        const curAspect = (container.clientWidth || window.innerWidth) / Math.max(container.clientHeight || window.innerHeight, 1);
        const baseZ = curAspect < 1 ? 16.5 : 13.0;
        const targetCamX = pointerX * 0.75 + Math.sin(smoothScroll * 1.4) * 1.6;
        const targetCamY = 1.8 - smoothScroll * 2.2 - pointerY * 0.45;
        const targetCamZ = baseZ - smoothScroll * 1.4;

        camera.position.x = THREE.MathUtils.damp(camera.position.x, targetCamX, 3.6, delta);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, targetCamY, 3.6, delta);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, targetCamZ, 3.6, delta);
        camera.lookAt(curAspect < 1 ? 0 : 0.8, -1.2 - smoothScroll * 1.4, -1.2);

        observatory.rotation.y = (reduceMotion ? 0 : elapsed * 0.04) + smoothScroll * 0.6;
        craftEntries.forEach((c) => {
          const a = c.phase + (reduceMotion ? 0 : elapsed * c.speed);
          c.mesh.position.set(Math.cos(a) * c.radius, 0, Math.sin(a) * c.radius);
          c.mesh.rotation.y = -a;
        });

        earth.update(reduceMotion ? 0 : delta, elapsed, !reduceMotion);
        sun.update(elapsed);
        dust.update(elapsed);
        starfield.update(reduceMotion ? 0 : elapsed);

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
        window.removeEventListener('scroll', updateScroll);
        window.removeEventListener('pointermove', onPointerMove);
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
  }, []);

  if (fallback) {
    return <div className="w-full h-full bg-[#060b14]" aria-hidden="true" />;
  }

  return (
    <div
      ref={mountRef}
      className={`w-full h-full transition-opacity duration-300 ${visible ? 'opacity-100' : 'opacity-0'}`}
      aria-hidden="true"
    />
  );
}
