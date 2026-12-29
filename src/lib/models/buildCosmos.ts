import * as THREE from 'three';
import { markPersistentTexture } from '../webgl';

let cachedSunHaloTex: THREE.CanvasTexture | null = null;
let cachedMoonTextures: { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } | null = null;

function hash2(x: number, y: number, seed: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453123;
  return n - Math.floor(n);
}

/**
 * Generates a restrained photorealistic Sun disc with tight neutral-white corona.
 */
export function buildSunCorona(distance = 145): {
  group: THREE.Group;
  setDirection: (dir: THREE.Vector3) => void;
  update: (elapsed: number) => void;
} {
  const group = new THREE.Group();
  group.name = 'solar_corona';

  const core = new THREE.Mesh(
    new THREE.SphereGeometry(2.6, 24, 24),
    new THREE.MeshBasicMaterial({ color: 0xf8fbff }),
  );
  group.add(core);

  if (!cachedSunHaloTex) {
    const haloCanvas = document.createElement('canvas');
    haloCanvas.width = 512;
    haloCanvas.height = 512;
    const ctx = haloCanvas.getContext('2d')!;
    const grad = ctx.createRadialGradient(256, 256, 0, 256, 256, 256);
    grad.addColorStop(0.0, 'rgba(255, 255, 255, 0.92)');
    grad.addColorStop(0.06, 'rgba(225, 238, 255, 0.55)');
    grad.addColorStop(0.18, 'rgba(130, 175, 225, 0.14)');
    grad.addColorStop(0.42, 'rgba(30, 55, 90, 0.04)');
    grad.addColorStop(1.0, 'rgba(0, 0, 0, 0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    const haloTex = markPersistentTexture(new THREE.CanvasTexture(haloCanvas));
    haloTex.colorSpace = THREE.SRGBColorSpace;
    cachedSunHaloTex = haloTex;
  }
  const haloMat = new THREE.SpriteMaterial({
    map: cachedSunHaloTex,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    transparent: true,
    opacity: 0.62,
  });
  const halo = new THREE.Sprite(haloMat);
  halo.scale.set(28, 28, 1);
  group.add(halo);

  const setDirection = (dir: THREE.Vector3) => {
    group.position.copy(dir).normalize().multiplyScalar(distance);
  };
  setDirection(new THREE.Vector3(0.9, 0.25, -0.35));

  return {
    group,
    setDirection,
    update: (elapsed: number) => {
      const pulse = 27.5 + Math.sin(elapsed * 0.7) * 0.9;
      halo.scale.set(pulse, pulse, 1);
    },
  };
}

/**
 * Generates a realistic cratered Moon sphere with procedural maria basins & impact craters.
 */
function getMoonTextures(): { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } {
  if (cachedMoonTextures) return cachedMoonTextures;

  const w = 512;
  const h = 256;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;

  const b = document.createElement('canvas');
  b.width = w;
  b.height = h;
  const bctx = b.getContext('2d')!;

  ctx.fillStyle = '#9aa0a6';
  ctx.fillRect(0, 0, w, h);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, w, h);

  for (let i = 0; i < 18; i++) {
    const x = hash2(i, 1, 7) * w;
    const y = (0.2 + hash2(i, 2, 13) * 0.6) * h;
    const r = 18 + hash2(i, 3, 29) * 44;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, 'rgba(58,62,68,0.58)');
    g.addColorStop(1, 'rgba(58,62,68,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  for (let i = 0; i < 150; i++) {
    const x = hash2(i, 4, 31) * w;
    const y = hash2(i, 5, 47) * h;
    const r = 2 + Math.pow(hash2(i, 6, 53), 2.5) * 18;

    ctx.strokeStyle = 'rgba(215,222,230,0.22)';
    ctx.lineWidth = Math.max(0.8, r * 0.14);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = 'rgba(52,56,62,0.36)';
    ctx.beginPath();
    ctx.arc(x, y, r * 0.85, 0, Math.PI * 2);
    ctx.fill();

    bctx.strokeStyle = 'rgba(240,240,240,0.45)';
    bctx.lineWidth = Math.max(1, r * 0.16);
    bctx.beginPath();
    bctx.arc(x, y, r, 0, Math.PI * 2);
    bctx.stroke();

    bctx.fillStyle = 'rgba(40,40,40,0.48)';
    bctx.beginPath();
    bctx.arc(x, y, r * 0.82, 0, Math.PI * 2);
    bctx.fill();
  }

  const map = markPersistentTexture(new THREE.CanvasTexture(c));
  map.colorSpace = THREE.SRGBColorSpace;
  const bumpMap = markPersistentTexture(new THREE.CanvasTexture(b));
  cachedMoonTextures = { map, bumpMap };
  return cachedMoonTextures;
}

export function buildMoon(radius = 2.6): {
  mesh: THREE.Mesh;
  dispose: () => void;
} {
  const { map, bumpMap } = getMoonTextures();

  const mesh = new THREE.Mesh(
    new THREE.SphereGeometry(radius, 40, 40),
    new THREE.MeshStandardMaterial({
      map,
      bumpMap,
      bumpScale: 0.08,
      roughness: 0.94,
      metalness: 0.02,
    }),
  );
  mesh.name = 'crescent_moon';

  return {
    mesh,
    dispose: () => {},
  };
}

/**
 * Generates subtle cool-silver sunlit orbital dust particles for 3D depth parallax.
 */
export function buildOrbitalDust(count = 360, spread = 34): {
  points: THREE.Points;
  update: (elapsed: number) => void;
} {
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    positions[i * 3] = (hash2(i, 1, 91) - 0.5) * spread;
    positions[i * 3 + 1] = (hash2(i, 2, 92) - 0.5) * spread * 0.65;
    positions[i * 3 + 2] = (hash2(i, 3, 93) - 0.5) * spread;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uColor: { value: new THREE.Color('#B8D4F0') },
    },
    vertexShader: `
      uniform float uTime;
      varying float vAlpha;
      void main() {
        vec3 p = position;
        p.x += sin(uTime * 0.18 + position.y * 0.5) * 0.4;
        p.y += cos(uTime * 0.14 + position.z * 0.5) * 0.3;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        float dist = max(2.0, -mv.z);
        vAlpha = smoothstep(34.0, 6.0, dist) * 0.28;
        gl_PointSize = clamp(20.0 / dist, 1.0, 3.2);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      varying float vAlpha;
      void main() {
        float d = length(gl_PointCoord - vec2(0.5));
        if (d > 0.5) discard;
        gl_FragColor = vec4(uColor, pow(1.0 - d * 2.0, 2.0) * vAlpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;

  return {
    points,
    update: (elapsed: number) => {
      mat.uniforms.uTime.value = elapsed;
    },
  };
}
