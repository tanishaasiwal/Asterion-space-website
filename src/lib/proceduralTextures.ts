import * as THREE from 'three';
import { markPersistentTexture } from './webgl';

function hash2(x: number, y: number, seed: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453123;
  return n - Math.floor(n);
}

function hash3(x: number, y: number, z: number, seed: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7 + z * 191.999 + seed * 74.7) * 43758.5453123;
  return n - Math.floor(n);
}

function smooth(t: number): number {
  return t * t * (3 - 2 * t);
}

function noise3(x: number, y: number, z: number, seed: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const iz = Math.floor(z);
  const fx = smooth(x - ix);
  const fy = smooth(y - iy);
  const fz = smooth(z - iz);

  const n000 = hash3(ix, iy, iz, seed);
  const n100 = hash3(ix + 1, iy, iz, seed);
  const n010 = hash3(ix, iy + 1, iz, seed);
  const n110 = hash3(ix + 1, iy + 1, iz, seed);
  const n001 = hash3(ix, iy, iz + 1, seed);
  const n101 = hash3(ix + 1, iy, iz + 1, seed);
  const n011 = hash3(ix, iy + 1, iz + 1, seed);
  const n111 = hash3(ix + 1, iy + 1, iz + 1, seed);

  const nx00 = n000 + (n100 - n000) * fx;
  const nx10 = n010 + (n110 - n010) * fx;
  const nx01 = n001 + (n101 - n001) * fx;
  const nx11 = n011 + (n111 - n011) * fx;

  const nxy0 = nx00 + (nx10 - nx00) * fy;
  const nxy1 = nx01 + (nx11 - nx01) * fy;

  return nxy0 + (nxy1 - nxy0) * fz;
}

function fbm3(x: number, y: number, z: number, seed: number, octaves = 5): number {
  let value = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < octaves; i++) {
    value += amp * noise3(x * freq, y * freq, z * freq, seed + i * 17);
    freq *= 2.04;
    amp *= 0.5;
  }
  return value;
}

export interface EarthTextureSet {
  dayMap: THREE.CanvasTexture;
  nightMap: THREE.CanvasTexture;
  cloudMap: THREE.CanvasTexture;
  specMap: THREE.CanvasTexture;
  dispose: () => void;
}

// Continent approximations in (lat, lon, rx, ry, weight) to give recognizable planetary geography
const CONTINENT_BLOBS: [number, number, number, number, number][] = [
  // North America
  [48, -104, 34, 24, 0.44],
  [36, -98, 28, 16, 0.36],
  [24, -102, 14, 10, 0.25],
  [64, -142, 22, 12, 0.32],
  // Greenland
  [73, -42, 18, 11, 0.36],
  // South America
  [-8, -60, 22, 16, 0.44],
  [-24, -60, 16, 15, 0.34],
  [-42, -68, 9, 12, 0.26],
  // Europe
  [50, 14, 22, 12, 0.36],
  [62, 18, 16, 9, 0.28],
  // Africa
  [18, 12, 28, 18, 0.48],
  [-2, 24, 18, 16, 0.42],
  [-20, 24, 14, 14, 0.36],
  [4, 42, 10, 8, 0.22],
  // Asia
  [56, 78, 48, 20, 0.48],
  [38, 96, 36, 18, 0.46],
  [24, 78, 18, 14, 0.34],
  [28, 46, 18, 12, 0.32],
  [62, 132, 30, 16, 0.34],
  [35, 138, 10, 8, 0.24],
  [14, 106, 14, 10, 0.26],
  // Australia
  [-25, 134, 22, 13, 0.42],
  // Antarctica
  [-82, 0, 180, 14, 0.56],
];

function continentPotential(lat: number, lon: number): number {
  let sum = 0;
  for (let i = 0; i < CONTINENT_BLOBS.length; i++) {
    const [clat, clon, rx, ry, w] = CONTINENT_BLOBS[i];
    let dlon = Math.abs(lon - clon);
    if (dlon > 180) dlon = 360 - dlon;
    const dlat = lat - clat;
    const dist = (dlon * dlon) / (rx * rx) + (dlat * dlat) / (ry * ry);
    if (dist < 2.2) {
      sum += w * Math.exp(-dist * 1.45);
    }
  }
  return sum;
}

let cachedEarthTextureSet: EarthTextureSet | null = null;
let cachedSolarCanvas: HTMLCanvasElement | null = null;
const cachedSolarTextures = new Map<string, THREE.CanvasTexture>();
let cachedHullCanvases: { map: HTMLCanvasElement; bump: HTMLCanvasElement } | null = null;
const cachedHullTextures = new Map<string, { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture }>();
let cachedCopperCanvases: { map: HTMLCanvasElement; bump: HTMLCanvasElement } | null = null;
const cachedCopperTextures = new Map<string, { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture }>();
let cachedConsoleTexture: THREE.CanvasTexture | null = null;
let cachedGlowTexture: THREE.CanvasTexture | null = null;

function wrapEarthCanvases(
  dayCanvas: HTMLCanvasElement,
  nightCanvas: HTMLCanvasElement,
  cloudCanvas: HTMLCanvasElement,
  specCanvas: HTMLCanvasElement,
  maxAnisotropy: number,
): EarthTextureSet {
  const dayMap = markPersistentTexture(new THREE.CanvasTexture(dayCanvas));
  dayMap.colorSpace = THREE.SRGBColorSpace;
  dayMap.wrapS = THREE.RepeatWrapping;
  dayMap.anisotropy = maxAnisotropy;

  const nightMap = markPersistentTexture(new THREE.CanvasTexture(nightCanvas));
  nightMap.colorSpace = THREE.SRGBColorSpace;
  nightMap.wrapS = THREE.RepeatWrapping;
  nightMap.anisotropy = maxAnisotropy;

  const cloudMap = markPersistentTexture(new THREE.CanvasTexture(cloudCanvas));
  cloudMap.colorSpace = THREE.SRGBColorSpace;
  cloudMap.wrapS = THREE.RepeatWrapping;
  cloudMap.anisotropy = maxAnisotropy;

  const specMap = markPersistentTexture(new THREE.CanvasTexture(specCanvas));
  specMap.wrapS = THREE.RepeatWrapping;

  return {
    dayMap,
    nightMap,
    cloudMap,
    specMap,
    // Persistent across route switches — kept hot in GPU VRAM
    dispose: () => {},
  };
}

export function createEarthTextures(width = 256, height = 128, maxAnisotropy = 4): EarthTextureSet {
  // Reuse persistent GPU-uploaded textures across page switches for zero CPU/GPU lag
  if (cachedEarthTextureSet) {
    return cachedEarthTextureSet;
  }
  const genW = Math.min(width, 256);
  const genH = Math.min(height, 128);

  const dayCanvas = document.createElement('canvas');
  dayCanvas.width = genW;
  dayCanvas.height = genH;
  const dayCtx = dayCanvas.getContext('2d')!;
  const dayImg = dayCtx.createImageData(genW, genH);

  const nightCanvas = document.createElement('canvas');
  nightCanvas.width = genW;
  nightCanvas.height = genH;
  const nightCtx = nightCanvas.getContext('2d')!;
  const nightImg = nightCtx.createImageData(genW, genH);

  const cloudCanvas = document.createElement('canvas');
  cloudCanvas.width = genW;
  cloudCanvas.height = genH;
  const cloudCtx = cloudCanvas.getContext('2d')!;
  const cloudImg = cloudCtx.createImageData(genW, genH);

  const specCanvas = document.createElement('canvas');
  specCanvas.width = genW;
  specCanvas.height = genH;
  const specCtx = specCanvas.getContext('2d')!;
  const specImg = specCtx.createImageData(genW, genH);

  for (let y = 0; y < genH; y++) {
    const v = y / (genH - 1);
    const lat = 90 - v * 180;
    const phi = v * Math.PI;
    const sinPhi = Math.sin(phi);
    const cosPhi = Math.cos(phi);
    const absLat = Math.abs(lat);

    for (let x = 0; x < genW; x++) {
      const u = x / (genW - 1);
      const lon = u * 360 - 180;
      const theta = u * Math.PI * 2;
      const sx = sinPhi * Math.cos(theta);
      const sy = cosPhi;
      const sz = sinPhi * Math.sin(theta);

      const nBase = fbm3(sx * 2.1, sy * 2.1, sz * 2.1, 11, 4);
      const nDetail = fbm3(sx * 6.5, sy * 6.5, sz * 6.5, 43, 3);
      const landVal = continentPotential(lat, lon) * 0.85 + nBase * 0.58 + (nDetail - 0.5) * 0.22;
      const threshold = 0.48;
      const idx = (y * genW + x) * 4;

      if (landVal > threshold) {
        // Land
        const elev = Math.min(1, (landVal - threshold) * 2.6);
        const polar = Math.max(0, Math.min(1, (absLat - 64 + nDetail * 14) / 14));
        const arid = Math.max(0, 1 - Math.abs(absLat - 24) / 17) * Math.max(0, nBase - 0.32) * 1.45;
        const desertMix = Math.min(1, arid);

        // Deep muted slate-olive forests -> warm ochre deserts -> champagne peaks
        let r = 34 + elev * 46;
        let g = 48 + elev * 38;
        let b = 38 + elev * 24;

        // Desert blend (warm solar sandstone)
        r = r + (142 - r) * desertMix;
        g = g + (108 - g) * desertMix;
        b = b + (74 - b) * desertMix;

        // Mountain relief
        if (elev > 0.52) {
          const m = (elev - 0.52) / 0.48;
          r += (138 - r) * m * 0.5;
          g += (122 - g) * m * 0.5;
          b += (108 - b) * m * 0.5;
        }

        // Polar ice blend
        r = r + (222 - r) * polar;
        g = g + (218 - g) * polar;
        b = b + (214 - b) * polar;

        dayImg.data[idx] = Math.min(255, r);
        dayImg.data[idx + 1] = Math.min(255, g);
        dayImg.data[idx + 2] = Math.min(255, b);
        dayImg.data[idx + 3] = 255;

        // Specular off on land
        specImg.data[idx] = 22;
        specImg.data[idx + 1] = 22;
        specImg.data[idx + 2] = 22;
        specImg.data[idx + 3] = 255;

        // Night city lights clustered near coasts & temperate latitudes
        const coastal = Math.max(0, 1 - Math.abs(landVal - threshold) * 8.5);
        const temperate = Math.max(0, 1 - Math.abs(absLat - 34) / 34) * (absLat < 64 ? 1 : 0);
        const cityCluster = fbm3(sx * 16.0, sy * 16.0, sz * 16.0, 91, 3);
        const spark = hash2(x, y, 17);
        const cityDensity = Math.max(0, (coastal * 0.55 + temperate * 0.55) * (cityCluster - 0.46) * 4.0);
        if (cityDensity > 0.14 && spark > 0.35) {
          const intensity = Math.min(1, cityDensity * (0.65 + spark * 0.65));
          nightImg.data[idx] = Math.floor(245 * intensity);
          nightImg.data[idx + 1] = Math.floor(172 * intensity);
          nightImg.data[idx + 2] = Math.floor(96 * intensity);
        } else {
          nightImg.data[idx] = 0;
          nightImg.data[idx + 1] = 0;
          nightImg.data[idx + 2] = 0;
        }
        nightImg.data[idx + 3] = 255;
      } else {
        // Rich ISS-grade ocean bathymetry with bright turquoise shallow coastal shelves
        const depth = Math.min(1, (threshold - landVal) * 4.2);
        const shelf = Math.max(0, 1 - (threshold - landVal) * 14.0);
        const iceShelf = Math.max(0, Math.min(1, (absLat - 76 + nDetail * 8) / 8));
        let r = 10 - depth * 6 + shelf * 24;
        let g = 46 - depth * 26 + shelf * 68;
        let b = 98 - depth * 36 + shelf * 52;

        r = r + (216 - r) * iceShelf;
        g = g + (224 - g) * iceShelf;
        b = b + (232 - b) * iceShelf;

        dayImg.data[idx] = Math.max(0, Math.min(255, r));
        dayImg.data[idx + 1] = Math.max(0, Math.min(255, g));
        dayImg.data[idx + 2] = Math.max(0, Math.min(255, b));
        dayImg.data[idx + 3] = 255;

        const oceanSpec = Math.floor((1 - iceShelf) * 235);
        specImg.data[idx] = oceanSpec;
        specImg.data[idx + 1] = oceanSpec;
        specImg.data[idx + 2] = oceanSpec;
        specImg.data[idx + 3] = 255;

        nightImg.data[idx] = 0;
        nightImg.data[idx + 1] = 0;
        nightImg.data[idx + 2] = 0;
        nightImg.data[idx + 3] = 255;
      }

      // Bright crisp atmospheric cloud decks with delicate swirl
      const swirl = Math.sin(lat * 0.085 + nBase * 4.2) * 0.38;
      const cloudN = fbm3(sx * 3.4 + swirl, sy * 4.5, sz * 3.4 - swirl, 77, 5);
      const cloudAlpha = Math.max(0, Math.min(1, (cloudN - 0.5) * 3.3));
      cloudImg.data[idx] = 242;
      cloudImg.data[idx + 1] = 246;
      cloudImg.data[idx + 2] = 252;
      cloudImg.data[idx + 3] = Math.floor(cloudAlpha * 230);
    }
  }

  dayCtx.putImageData(dayImg, 0, 0);
  nightCtx.putImageData(nightImg, 0, 0);
  cloudCtx.putImageData(cloudImg, 0, 0);
  specCtx.putImageData(specImg, 0, 0);

  cachedEarthTextureSet = wrapEarthCanvases(dayCanvas, nightCanvas, cloudCanvas, specCanvas, maxAnisotropy);
  return cachedEarthTextureSet;
}

export function createSolarPanelTexture(maxAnisotropy = 4, repeatX = 1, repeatY = 1): THREE.CanvasTexture {
  const key = `${repeatX}x${repeatY}`;
  const existing = cachedSolarTextures.get(key);
  if (existing) return existing;

  if (cachedSolarCanvas) {
    const tex = markPersistentTexture(new THREE.CanvasTexture(cachedSolarCanvas));
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
    tex.anisotropy = maxAnisotropy;
    cachedSolarTextures.set(key, tex);
    return tex;
  }
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Authentic deep sapphire-charcoal ISS silicon photovoltaic cells
  const grad = ctx.createLinearGradient(0, 0, 512, 512);
  grad.addColorStop(0, '#0a1220');
  grad.addColorStop(0.5, '#12223a');
  grad.addColorStop(1, '#080e18');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  const cols = 8;
  const rows = 16;
  const cw = 512 / cols;
  const ch = 512 / rows;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const shade = 0.8 + hash2(c, r, 3) * 0.35;
      ctx.fillStyle = `rgba(${Math.floor(28 * shade)}, ${Math.floor(62 * shade)}, ${Math.floor(118 * shade)}, 0.48)`;
      ctx.fillRect(c * cw + 2, r * ch + 2, cw - 4, ch - 4);

      ctx.strokeStyle = 'rgba(184, 212, 240, 0.24)';
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.moveTo(c * cw + cw * 0.33, r * ch + 2);
      ctx.lineTo(c * cw + cw * 0.33, (r + 1) * ch - 2);
      ctx.moveTo(c * cw + cw * 0.66, r * ch + 2);
      ctx.lineTo(c * cw + cw * 0.66, (r + 1) * ch - 2);
      ctx.stroke();
    }
  }

  ctx.strokeStyle = '#06080c';
  ctx.lineWidth = 3;
  for (let i = 0; i <= 4; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 128, 0);
    ctx.lineTo(i * 128, 512);
    ctx.stroke();
  }

  cachedSolarCanvas = canvas;
  const tex = markPersistentTexture(new THREE.CanvasTexture(canvas));
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = maxAnisotropy;
  cachedSolarTextures.set(key, tex);
  return tex;
}

export function createHullPanelTexture(
  maxAnisotropy = 4,
  repeatX = 1,
  repeatY = 1,
): { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } {
  const key = `${repeatX}x${repeatY}`;
  const existing = cachedHullTextures.get(key);
  if (existing) return existing;

  if (cachedHullCanvases) {
    const map = markPersistentTexture(new THREE.CanvasTexture(cachedHullCanvases.map));
    map.colorSpace = THREE.SRGBColorSpace;
    map.wrapS = THREE.RepeatWrapping;
    map.wrapT = THREE.RepeatWrapping;
    map.repeat.set(repeatX, repeatY);
    map.anisotropy = maxAnisotropy;
    const bumpMap = markPersistentTexture(new THREE.CanvasTexture(cachedHullCanvases.bump));
    bumpMap.wrapS = THREE.RepeatWrapping;
    bumpMap.wrapT = THREE.RepeatWrapping;
    bumpMap.repeat.set(repeatX, repeatY);
    const pair = { map, bumpMap };
    cachedHullTextures.set(key, pair);
    return pair;
  }
  const size = 512;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;

  const b = document.createElement('canvas');
  b.width = size;
  b.height = size;
  const bctx = b.getContext('2d')!;

  ctx.fillStyle = '#d4dae2';
  ctx.fillRect(0, 0, size, size);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, size, size);

  const tiles = 4;
  const step = size / tiles;
  for (let y = 0; y < tiles; y++) {
    for (let x = 0; x < tiles; x++) {
      const tone = 192 + Math.floor(hash2(x, y, 12) * 28);
      ctx.fillStyle = `rgb(${tone - 4}, ${tone}, ${tone + 6})`;
      ctx.fillRect(x * step + 3, y * step + 3, step - 6, step - 6);

      // Subtle slate-blue orbital markings on alternating panels
      if ((x + y) % 3 === 0) {
        ctx.fillStyle = 'rgba(74, 126, 178, 0.28)';
        ctx.fillRect(x * step + 10, y * step + step - 16, step - 20, 4);
      }

      bctx.fillStyle = `rgb(${115 + Math.floor(hash2(x, y, 5) * 30)}, 128, 128)`;
      bctx.fillRect(x * step + 4, y * step + 4, step - 8, step - 8);

      // Rivets
      bctx.fillStyle = '#ffffff';
      for (const ox of [10, step - 10]) {
        for (const oy of [10, step - 10]) {
          bctx.beginPath();
          bctx.arc(x * step + ox, y * step + oy, 2.2, 0, Math.PI * 2);
          bctx.fill();
        }
      }
    }
  }

  // Brushed directional grain
  ctx.strokeStyle = 'rgba(0,0,0,0.035)';
  for (let i = 0; i < 420; i++) {
    const yy = hash2(i, 1, 21) * size;
    ctx.beginPath();
    ctx.moveTo(0, yy);
    ctx.lineTo(size, yy);
    ctx.stroke();
  }

  cachedHullCanvases = { map: c, bump: b };
  const map = markPersistentTexture(new THREE.CanvasTexture(c));
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(repeatX, repeatY);
  map.anisotropy = maxAnisotropy;

  const bumpMap = markPersistentTexture(new THREE.CanvasTexture(b));
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(repeatX, repeatY);

  const pair = { map, bumpMap };
  cachedHullTextures.set(key, pair);
  return pair;
}

export function createCopperFoilTexture(
  maxAnisotropy = 4,
  repeatX = 1,
  repeatY = 1,
): { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } {
  const key = `${repeatX}x${repeatY}`;
  const existing = cachedCopperTextures.get(key);
  if (existing) return existing;

  if (cachedCopperCanvases) {
    const map = markPersistentTexture(new THREE.CanvasTexture(cachedCopperCanvases.map));
    map.colorSpace = THREE.SRGBColorSpace;
    map.wrapS = THREE.RepeatWrapping;
    map.wrapT = THREE.RepeatWrapping;
    map.repeat.set(repeatX, repeatY);
    map.anisotropy = maxAnisotropy;
    const bumpMap = markPersistentTexture(new THREE.CanvasTexture(cachedCopperCanvases.bump));
    bumpMap.wrapS = THREE.RepeatWrapping;
    bumpMap.wrapT = THREE.RepeatWrapping;
    bumpMap.repeat.set(repeatX, repeatY);
    const pair = { map, bumpMap };
    cachedCopperTextures.set(key, pair);
    return pair;
  }
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;

  const b = document.createElement('canvas');
  b.width = size;
  b.height = size;
  const bctx = b.getContext('2d')!;

  const img = ctx.createImageData(size, size);
  const bimg = bctx.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const n = noise3(x * 0.09, y * 0.09, 0.5, 55);
      const n2 = noise3(x * 0.24, y * 0.24, 1.3, 66);
      const crinkle = Math.abs(n - 0.5) * 2.0 * 0.65 + n2 * 0.35;
      const idx = (y * size + x) * 4;
      img.data[idx] = Math.floor(156 + crinkle * 68);
      img.data[idx + 1] = Math.floor(168 + crinkle * 66);
      img.data[idx + 2] = Math.floor(182 + crinkle * 62);
      img.data[idx + 3] = 255;

      const bv = Math.floor(crinkle * 255);
      bimg.data[idx] = bv;
      bimg.data[idx + 1] = bv;
      bimg.data[idx + 2] = bv;
      bimg.data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  bctx.putImageData(bimg, 0, 0);

  cachedCopperCanvases = { map: c, bump: b };
  const map = markPersistentTexture(new THREE.CanvasTexture(c));
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(repeatX, repeatY);
  map.anisotropy = maxAnisotropy;

  const bumpMap = markPersistentTexture(new THREE.CanvasTexture(b));
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(repeatX, repeatY);

  const pair = { map, bumpMap };
  cachedCopperTextures.set(key, pair);
  return pair;
}

export function createConsoleScreenTexture(): THREE.CanvasTexture {
  if (cachedConsoleTexture) return cachedConsoleTexture;
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#060c14';
  ctx.fillRect(0, 0, 512, 256);

  ctx.strokeStyle = 'rgba(91,155,213,0.48)';
  ctx.lineWidth = 2;
  ctx.strokeRect(10, 10, 492, 236);

  // Orbital trajectory diagram
  ctx.strokeStyle = 'rgba(187,212,236,0.28)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(170, 128, 62, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = '#5B9BD5';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(170, 128, 108, 48, -0.35, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#BBD4EC';
  ctx.beginPath();
  ctx.arc(258, 92, 5, 0, Math.PI * 2);
  ctx.fill();

  // Horizontal telemetry bars
  ctx.fillStyle = 'rgba(238,243,248,0.82)';
  ctx.font = 'bold 16px monospace';
  ctx.fillText('ORBIT 420.4 KM', 310, 52);
  ctx.font = '13px monospace';
  ctx.fillStyle = 'rgba(187,212,236,0.88)';
  ctx.fillText('INCL  51.6 DEG', 310, 82);
  ctx.fillText('VEL   7.66 KM/S', 310, 106);

  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = 'rgba(187,212,236,0.16)';
    ctx.fillRect(310, 134 + i * 24, 165, 8);
    ctx.fillStyle = '#5B9BD5';
    ctx.fillRect(310, 134 + i * 24, 90 + (i % 3) * 28, 8);
  }

  const tex = markPersistentTexture(new THREE.CanvasTexture(c));
  tex.colorSpace = THREE.SRGBColorSpace;
  cachedConsoleTexture = tex;
  return tex;
}

export function createGlowSpriteTexture(): THREE.CanvasTexture {
  if (cachedGlowTexture) return cachedGlowTexture;
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, 'rgba(240,248,255,1)');
  grad.addColorStop(0.28, 'rgba(148,194,240,0.6)');
  grad.addColorStop(0.6, 'rgba(72,128,196,0.14)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  const tex = markPersistentTexture(new THREE.CanvasTexture(c));
  tex.colorSpace = THREE.SRGBColorSpace;
  cachedGlowTexture = tex;
  return tex;
}
