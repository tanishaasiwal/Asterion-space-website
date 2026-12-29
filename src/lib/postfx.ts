import * as THREE from 'three';

export interface PostFxPipeline {
  render: () => void;
  resize: (width: number, height: number) => void;
  dispose: () => void;
}

/**
 * Direct ACES-tonemapped render pipeline for instant route switching and smooth 60fps
 * without allocating multi-pass HDR bloom render targets on every page mount.
 */
export function createOptionalBloom(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
  camera: THREE.PerspectiveCamera,
  _isSoftwareGl: boolean,
  _options?: { strength?: number; radius?: number; threshold?: number },
): PostFxPipeline {
  return {
    render: () => renderer.render(scene, camera),
    resize: () => {},
    dispose: () => {},
  };
}
