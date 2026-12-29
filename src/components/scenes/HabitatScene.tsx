import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { HABITAT_ZONES, IMAGES } from '@/src/data/asterionData';
import { buildHabitat } from '@/src/lib/models/buildHabitat';
import { buildStarfield } from '@/src/lib/models/buildStarfield';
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

interface HabitatSceneProps {
  activeZoneId: string;
  onSelectZone: (id: string) => void;
}

export function HabitatScene({ activeZoneId, onSelectZone }: HabitatSceneProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [fallback, setFallback] = useState(false);
  const [visible, setVisible] = useState(false);

  const activeZoneRef = useRef(activeZoneId);
  const onSelectRef = useRef(onSelectZone);
  const yawOffsetRef = useRef(0);
  const pitchOffsetRef = useRef(0);

  useEffect(() => {
    activeZoneRef.current = activeZoneId;
    yawOffsetRef.current = 0;
    pitchOffsetRef.current = 0;
  }, [activeZoneId]);

  useEffect(() => {
    onSelectRef.current = onSelectZone;
  }, [onSelectZone]);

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
      scene.fog = new THREE.Fog('#08101c', 16, 46);
      attachStudioEnvironment(renderer, scene);

    const getHabitatFov = (aspect: number) => {
      if (aspect >= 1) return 58;
      const hHalfTan = Math.tan(THREE.MathUtils.degToRad(58) / 2);
      const vFov = THREE.MathUtils.radToDeg(2 * Math.atan(hHalfTan / Math.max(aspect, 0.44)));
      return THREE.MathUtils.clamp(vFov, 70, 86);
    };
    const initW = container.clientWidth || window.innerWidth;
    const initH = container.clientHeight || window.innerHeight;
    const initAspect = initW / Math.max(initH, 1);

    const camera = new THREE.PerspectiveCamera(
      getHabitatFov(initAspect),
      initAspect,
      0.1,
      200,
    );

    const startZone = HABITAT_ZONES[0];
    camera.position.set(...startZone.cameraPos);

    scene.add(new THREE.HemisphereLight(0x9cbbe0, 0x0b121c, 0.56));

    // Cool sapphire Earthshine streaming inward through the Meridian Cupola
    const cupolaEarthshine = new THREE.PointLight(0x7cb8f0, 12.5, 16);
    cupolaEarthshine.position.set(0, -0.1, -5.2);
    scene.add(cupolaEarthshine);

    const corridorLight1 = new THREE.PointLight(0xdcebff, 7.2, 14);
    corridorLight1.position.set(0, 1.55, 2.2);
    scene.add(corridorLight1);

    // Warm crew-berth accent creating cinematic cool-vs-warm interior depth
    const berthWarmLight = new THREE.PointLight(0xf0c99a, 3.6, 8);
    berthWarmLight.position.set(-1.75, 0.65, 0.7);
    scene.add(berthWarmLight);

    // Crisp botanical grow-chamber glow on the right wall
    const labLight = new THREE.PointLight(0xc2f2dc, 6.2, 9);
    labLight.position.set(1.65, 0.35, 0.75);
    scene.add(labLight);

    const starfield = buildStarfield(isSoftwareGl ? 600 : 1200);
    scene.add(starfield.group);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const habitat = buildHabitat(maxAniso);
    scene.add(habitat.group);

    const postfx = createOptionalBloom(renderer, scene, camera, isSoftwareGl);

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let downX = 0;
    let downY = 0;

    const onPointerDown = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      downX = e.clientX;
      downY = e.clientY;
      renderer.domElement.style.cursor = 'grabbing';
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      if (dragging) {
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        lastX = e.clientX;
        lastY = e.clientY;
        yawOffsetRef.current = THREE.MathUtils.clamp(yawOffsetRef.current - dx * 0.0045, -1.1, 1.1);
        pitchOffsetRef.current = THREE.MathUtils.clamp(pitchOffsetRef.current - dy * 0.003, -0.55, 0.55);
      } else {
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(habitat.hotspotMeshes, false);
        renderer.domElement.style.cursor = hits.length > 0 ? 'pointer' : 'grab';
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      dragging = false;
      renderer.domElement.style.cursor = 'grab';
      const moved = Math.hypot(e.clientX - downX, e.clientY - downY);
      if (moved > 6) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(habitat.hotspotMeshes, false);
      if (hits.length > 0) {
        const id = hits[0].object.userData.zoneId as string;
        if (id) onSelectRef.current(id);
      }
    };

    renderer.domElement.style.cursor = 'grab';
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    let isPortrait = initAspect < 1;
    const onResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      const aspect = w / Math.max(h, 1);
      isPortrait = aspect < 1;
      camera.fov = getHabitatFov(aspect);
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      postfx.resize(w, h);
    };
    window.addEventListener('resize', onResize);

    const scheduler = createSoftwareFrameScheduler(renderer);
    const clock = new THREE.Clock();
    const curTarget = new THREE.Vector3(
      startZone.cameraTarget[0],
      startZone.cameraTarget[1] - (isPortrait ? 0.35 : 0),
      startZone.cameraTarget[2],
    );
    const desiredTarget = new THREE.Vector3();
    const desiredPos = new THREE.Vector3();
    const lookDir = new THREE.Vector3();

    let shown = false;
    const tick = () => {
      if (scheduler.isDisposed()) return;
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      const zone = HABITAT_ZONES.find((z) => z.id === activeZoneRef.current) ?? HABITAT_ZONES[0];
      desiredPos.set(...zone.cameraPos);
      desiredTarget.set(...zone.cameraTarget);
      if (isPortrait) {
        desiredTarget.y -= 0.35;
      }

      camera.position.x = THREE.MathUtils.damp(camera.position.x, desiredPos.x, 3.8, delta);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, desiredPos.y, 3.8, delta);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, desiredPos.z, 3.8, delta);

      curTarget.x = THREE.MathUtils.damp(curTarget.x, desiredTarget.x, 3.8, delta);
      curTarget.y = THREE.MathUtils.damp(curTarget.y, desiredTarget.y, 3.8, delta);
      curTarget.z = THREE.MathUtils.damp(curTarget.z, desiredTarget.z, 3.8, delta);

      lookDir.subVectors(curTarget, camera.position);
      const yawQ = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yawOffsetRef.current + Math.sin(elapsed * 0.22) * 0.012);
      const right = new THREE.Vector3().crossVectors(lookDir, new THREE.Vector3(0, 1, 0)).normalize();
      const pitchQ = new THREE.Quaternion().setFromAxisAngle(right, pitchOffsetRef.current + Math.cos(elapsed * 0.18) * 0.008);
      lookDir.applyQuaternion(yawQ).applyQuaternion(pitchQ);
      camera.lookAt(camera.position.x + lookDir.x, camera.position.y + lookDir.y, camera.position.z + lookDir.z);

      habitat.setActiveHotspot(activeZoneRef.current);
      habitat.update(delta, elapsed);
      starfield.update(elapsed);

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
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      postfx.dispose();
      habitat.dispose();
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
        alt="ASTERION interior observation cupola"
        fallbackTitle="Habitat Interior View"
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
