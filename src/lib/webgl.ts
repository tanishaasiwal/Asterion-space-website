import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

let cachedSoftwareGl: boolean | null = null;
let cachedWebglSupported: boolean | null = null;
let sharedRenderer: THREE.WebGLRenderer | null = null;
let sharedEnvTexture: THREE.Texture | null = null;
let sharedEnvTarget: THREE.WebGLRenderTarget | null = null;

export function markPersistentTexture<T extends THREE.Texture>(tex: T): T {
  tex.userData.__persistent = true;
  return tex;
}

export function isWebGLAvailable(): boolean {
  if (cachedWebglSupported !== null) return cachedWebglSupported;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    cachedWebglSupported = Boolean(gl);
    if (gl) {
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    }
    return cachedWebglSupported;
  } catch {
    cachedWebglSupported = false;
    return false;
  }
}

export function detectSoftwareGl(): boolean {
  if (cachedSoftwareGl !== null) return cachedSoftwareGl;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) {
      cachedSoftwareGl = true;
      return true;
    }
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    cachedSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    return cachedSoftwareGl;
  } catch {
    cachedSoftwareGl = true;
    return true;
  }
}

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function ensureSharedRenderer(): { renderer: THREE.WebGLRenderer; isSoftwareGl: boolean } {
  const isSoftwareGl = detectSoftwareGl();
  if (sharedRenderer) {
    return { renderer: sharedRenderer, isSoftwareGl };
  }

  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    powerPreference: 'high-performance',
    alpha: false,
  });

  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;
  renderer.shadowMap.enabled = false;
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';

  sharedRenderer = renderer;
  return { renderer, isSoftwareGl };
}

export function acquireSharedRenderer(container: HTMLElement): {
  renderer: THREE.WebGLRenderer;
  isSoftwareGl: boolean;
} {
  const { renderer, isSoftwareGl } = ensureSharedRenderer();
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
  const maxDpr = isSoftwareGl ? 1 : isMobile ? 1.25 : 1.5;
  const w = Math.max(container.clientWidth || window.innerWidth, 1);
  const h = Math.max(container.clientHeight || window.innerHeight, 1);

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
  renderer.setSize(w, h, false);
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.style.cursor = 'auto';
  renderer.domElement.style.touchAction = 'pan-y';

  if (renderer.domElement.parentElement !== container) {
    container.appendChild(renderer.domElement);
  }
  return { renderer, isSoftwareGl };
}

export function releaseSharedRenderer(container: HTMLElement): void {
  if (!sharedRenderer) return;
  const dom = sharedRenderer.domElement;
  dom.style.cursor = 'auto';
  dom.style.touchAction = 'auto';
  if (dom.parentElement === container) {
    container.removeChild(dom);
  }
}

export function createAsterionRenderer(container: HTMLElement, _options?: { alpha?: boolean }): {
  renderer: THREE.WebGLRenderer;
  isSoftwareGl: boolean;
} {
  return acquireSharedRenderer(container);
}

export function attachStudioEnvironment(renderer: THREE.WebGLRenderer, scene: THREE.Scene): THREE.Texture {
  if (!sharedEnvTexture) {
    // Generate bright studio-aerospace PMREM reflections ONCE for the whole app lifetime
    // so every scene looks luminous and crisp with zero cost on subsequent route switches.
    const pmrem = new THREE.PMREMGenerator(renderer);
    pmrem.compileEquirectangularShader();
    const room = new RoomEnvironment();
    sharedEnvTarget = pmrem.fromScene(room, 0.04);
    room.dispose();
    sharedEnvTexture = markPersistentTexture(sharedEnvTarget.texture);
    pmrem.dispose();
  }
  scene.environment = sharedEnvTexture;
  return sharedEnvTexture;
}

export function createSoftwareFrameScheduler(renderer: THREE.WebGLRenderer) {
  let frameId = 0;
  let disposed = false;

  const afterDraw = (cb: () => void) => {
    if (disposed) return;
    const gl = renderer.getContext() as WebGL2RenderingContext;
    if (gl && typeof gl.fenceSync === 'function') {
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 24);
        }
      };
      frameId = window.setTimeout(poll, 4);
    } else {
      frameId = window.setTimeout(cb, 24);
    }
  };

  const cancel = () => {
    disposed = true;
    window.cancelAnimationFrame(frameId);
    window.clearTimeout(frameId);
  };

  const setFrameId = (id: number) => {
    frameId = id;
  };

  return { afterDraw, cancel, setFrameId, isDisposed: () => disposed };
}

export function disposeObject3D(root: THREE.Object3D): void {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  const textures = new Set<THREE.Texture>();

  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) geometries.add(mesh.geometry);
    if (mesh.material) {
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const m of mats) {
        materials.add(m);
        for (const value of Object.values(m)) {
          if (value instanceof THREE.Texture && !value.userData?.__persistent) {
            textures.add(value);
          }
        }
        const shaderMat = m as THREE.ShaderMaterial;
        if (shaderMat.uniforms) {
          for (const u of Object.values(shaderMat.uniforms)) {
            if (u && u.value instanceof THREE.Texture && !u.value.userData?.__persistent) {
              textures.add(u.value);
            }
          }
        }
      }
    }
  });

  geometries.forEach((g) => g.dispose());
  materials.forEach((m) => m.dispose());
  textures.forEach((t) => t.dispose());
}

export function latLonToVector3(latDeg: number, lonDeg: number, radius: number, out = new THREE.Vector3()): THREE.Vector3 {
  const phi = THREE.MathUtils.degToRad(90 - latDeg);
  const theta = THREE.MathUtils.degToRad(lonDeg + 180);
  out.set(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta),
  );
  return out;
}
