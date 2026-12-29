import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { IMAGES } from '@/src/data/asterionData';
import { buildEarth } from '@/src/lib/models/buildEarth';
import { buildOrbitalDust } from '@/src/lib/models/buildCosmos';
import { buildStarfield } from '@/src/lib/models/buildStarfield';
import { createOptionalBloom } from '@/src/lib/postfx';
import { buildTechModel, TechModelHandle, TechModelId } from '@/src/lib/models/buildTechModels';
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

interface TechSceneProps {
  modelId: TechModelId;
  explodeAmount: number;
  zoomStepSignal?: { dir: 'in' | 'out'; seq: number } | null;
}

const MODEL_CAMERA_DIST: Record<TechModelId, number> = {
  spacecraft: 7.4,
  thruster: 6.4,
  solar: 8.8,
  robotics: 6.8,
};

export function TechScene({ modelId, explodeAmount, zoomStepSignal }: TechSceneProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [fallback, setFallback] = useState(false);
  const [visible, setVisible] = useState(false);

  const handleRef = useRef<TechModelHandle | null>(null);
  const swapRef = useRef<((id: TechModelId) => void) | null>(null);
  const zoomFnRef = useRef<((dir: 'in' | 'out') => void) | null>(null);
  const explodeRef = useRef(explodeAmount);

  useEffect(() => {
    explodeRef.current = explodeAmount;
    handleRef.current?.setExplode(explodeAmount);
  }, [explodeAmount]);

  useEffect(() => {
    swapRef.current?.(modelId);
  }, [modelId]);

  useEffect(() => {
    if (!zoomStepSignal) return;
    zoomFnRef.current?.(zoomStepSignal.dir);
  }, [zoomStepSignal]);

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
      scene.background = new THREE.Color('#060c17');
      attachStudioEnvironment(renderer, scene);

    const getTechFov = (aspect: number) => {
      if (aspect >= 1) return 40;
      const hHalfTan = Math.tan(THREE.MathUtils.degToRad(40) / 2);
      const vFov = THREE.MathUtils.radToDeg(2 * Math.atan(hHalfTan / Math.max(aspect, 0.44)));
      return THREE.MathUtils.clamp(vFov, 54, 70);
    };
    const getDistScale = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      return w / Math.max(h, 1) < 1 ? 1.32 : 1.0;
    };
    const initW = container.clientWidth || window.innerWidth;
    const initH = container.clientHeight || window.innerHeight;
    const initAspect = initW / Math.max(initH, 1);

    const camera = new THREE.PerspectiveCamera(
      getTechFov(initAspect),
      initAspect,
      0.1,
      300,
    );
    camera.position.set(5.2, 2.2, 5.4);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enableZoom = false; // Allow natural page scroll; use Ctrl+wheel or +/- buttons
    controls.enablePan = false;
    controls.minDistance = 3.2;
    controls.maxDistance = 22;
    controls.autoRotate = !prefersReducedMotion() && !isSoftwareGl;
    controls.autoRotateSpeed = 0.5;
    controls.target.set(0, initAspect < 1 ? -0.65 : 0.05, 0);

    // Authentic dramatic orbital lighting: crisp solar key + sapphire earthshine + razor rim
    const keyLight = new THREE.DirectionalLight(0xf8fbff, 2.65);
    keyLight.position.set(14, 9, 10);
    scene.add(keyLight);

    const earthBounce = new THREE.DirectionalLight(0x5da0e6, 1.15);
    earthBounce.position.set(-2, -12, -4);
    scene.add(earthBounce);

    const rimLight = new THREE.DirectionalLight(0x9bc8ff, 1.25);
    rimLight.position.set(-10, 4, -10);
    scene.add(rimLight);

    scene.add(new THREE.HemisphereLight(0x98bee6, 0x08101c, 0.28));

    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    // Rich deep-space starfield & drifting zero-G dust
    const starfield = buildStarfield(isSoftwareGl ? 900 : 2000);
    scene.add(starfield.group);

    const dust = buildOrbitalDust(isSoftwareGl ? 100 : 280, 26);
    scene.add(dust.points);

    // Dramatic distant curved Earth horizon glowing far below the hardware
    const earth = buildEarth({
      radius: 12.2,
      sunDirection: new THREE.Vector3(0.85, 0.38, 0.25),
      textureWidth: isSoftwareGl ? 512 : 1024,
      textureHeight: isSoftwareGl ? 256 : 512,
      maxAnisotropy: maxAniso,
      showOrbitRing: false,
    });
    earth.group.position.set(0.5, -14.8, -11.5);
    earth.earthMesh.rotation.y = 2.1;
    scene.add(earth.group);

    const stageRoot = new THREE.Group();
    scene.add(stageRoot);

    let desiredDist = MODEL_CAMERA_DIST[modelId] * getDistScale();

    const mountModel = (id: TechModelId) => {
      if (handleRef.current) {
        stageRoot.remove(handleRef.current.group);
        handleRef.current.dispose();
        disposeObject3D(handleRef.current.group);
      }
      const next = buildTechModel(id, maxAniso);
      next.setExplode(explodeRef.current);
      stageRoot.add(next.group);
      handleRef.current = next;
      desiredDist = MODEL_CAMERA_DIST[id] * getDistScale();
    };

    swapRef.current = mountModel;
    mountModel(modelId);

    const zoomBy = (factor: number) => {
      desiredDist = THREE.MathUtils.clamp(desiredDist * factor, 3.2, 22);
      const offset = camera.position.clone().sub(controls.target).setLength(desiredDist);
      camera.position.copy(controls.target).add(offset);
    };
    zoomFnRef.current = (dir) => zoomBy(dir === 'in' ? 0.8 : 1.24);

    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      zoomBy(e.deltaY > 0 ? 1.1 : 0.9);
    };
    renderer.domElement.addEventListener('wheel', onWheel, { passive: false });

    const postfx = createOptionalBloom(renderer, scene, camera, isSoftwareGl, {
      strength: 0.16,
      radius: 0.36,
      threshold: 0.9,
    });

    const onResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      const aspect = w / Math.max(h, 1);
      camera.fov = getTechFov(aspect);
      camera.aspect = aspect;
      controls.target.y = aspect < 1 ? -0.65 : 0.05;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      postfx.resize(w, h);
    };
    window.addEventListener('resize', onResize);

    const scheduler = createSoftwareFrameScheduler(renderer);
    const clock = new THREE.Clock();
    const camOffset = new THREE.Vector3();

    let shown = false;
    const tick = () => {
      if (scheduler.isDisposed()) return;
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      handleRef.current?.update(delta, elapsed);
      earth.update(prefersReducedMotion() ? 0 : delta, elapsed, !prefersReducedMotion());
      dust.update(elapsed);
      starfield.update(prefersReducedMotion() ? 0 : elapsed);

      // Gentle float weightlessness
      stageRoot.position.y = Math.sin(elapsed * 0.65) * 0.09;

      // Smooth camera zoom distance adjust on tab swap
      camOffset.copy(camera.position).sub(controls.target);
      const curD = camOffset.length();
      if (Math.abs(curD - desiredDist) > 0.02) {
        camOffset.setLength(THREE.MathUtils.damp(curD, desiredDist, 3.5, delta));
        camera.position.copy(controls.target).add(camOffset);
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
      swapRef.current = null;
      zoomFnRef.current = null;
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('wheel', onWheel);
      postfx.dispose();
      controls.dispose();
      handleRef.current?.dispose();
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (fallback) {
    return (
      <ImageWithFallback
        src={IMAGES.lunarTransit}
        alt="ASTERION orbital spacecraft hardware"
        fallbackTitle="3D Technology Showcase"
        className="w-full h-full object-cover"
      />
    );
  }

  return (
    <div
      ref={mountRef}
      className={`w-full h-full cursor-grab active:cursor-grabbing transition-opacity duration-200 ${visible ? 'opacity-100' : 'opacity-0'}`}
      style={{ touchAction: 'pan-y' }}
      aria-label="Interactive 3D aerospace hardware in orbit"
    />
  );
}
