import * as THREE from 'three';
import type { EarthMarker } from '@/src/data/asterionData';
import { createEarthTextures, type EarthTextureSet } from '../proceduralTextures';
import { latLonToVector3, markPersistentTexture } from '../webgl';

export interface EarthAssembly {
  group: THREE.Group;
  earthMesh: THREE.Mesh;
  cloudsMesh: THREE.Mesh;
  atmosphereMesh: THREE.Mesh;
  markerMeshes: THREE.Mesh[];
  setSunDirection: (dir: THREE.Vector3) => void;
  setActiveMarker: (id: string | null) => void;
  setSearchPin: (coords: { lat: number; lon: number } | null) => void;
  update: (delta: number, elapsed: number, autoSpin?: boolean) => void;
  dispose: () => void;
}

const NASA_DAY_URL = 'https://cdn.jsdelivr.net/npm/three-globe/example/img/earth-blue-marble.jpg';
const NASA_NIGHT_URL = 'https://cdn.jsdelivr.net/npm/three-globe/example/img/earth-night.jpg';
const NASA_WATER_URL = 'https://cdn.jsdelivr.net/npm/three-globe/example/img/earth-water.png';

const nasaTextureCache = new Map<string, THREE.Texture>();
const nasaInFlight = new Map<string, Promise<THREE.Texture | null>>();

function getCachedNasaTexture(url: string, isColor: boolean, maxAniso: number): Promise<THREE.Texture | null> {
  const existing = nasaTextureCache.get(url);
  if (existing) return Promise.resolve(existing);
  const pending = nasaInFlight.get(url);
  if (pending) return pending;

  const p = new Promise<THREE.Texture | null>((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const tex = markPersistentTexture(new THREE.Texture(img));
      if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = maxAniso;
      tex.needsUpdate = true;
      nasaTextureCache.set(url, tex);
      nasaInFlight.delete(url);
      resolve(tex);
    };
    img.onerror = () => {
      nasaInFlight.delete(url);
      resolve(null);
    };
    img.src = url;
  });
  nasaInFlight.set(url, p);
  return p;
}

export function buildEarth(options: {
  radius?: number;
  sunDirection?: THREE.Vector3;
  textureWidth?: number;
  textureHeight?: number;
  maxAnisotropy?: number;
  markers?: EarthMarker[];
  showOrbitRing?: boolean;
}): EarthAssembly {
  const radius = options.radius ?? 5;
  const sunDir = (options.sunDirection ?? new THREE.Vector3(1, 0.25, 0.7)).clone().normalize();
  const group = new THREE.Group();
  group.name = 'earth_assembly';

  const textures: EarthTextureSet = createEarthTextures(
    Math.min(options.textureWidth ?? 384, 384),
    Math.min(options.textureHeight ?? 192, 192),
    options.maxAnisotropy ?? 4,
  );

  // Surface shader with realistic day/night terminator, ocean specular glint, night city lights, and copper twilight airglow
  const earthGeo = new THREE.SphereGeometry(radius, 64, 64);
  const earthMat = new THREE.ShaderMaterial({
    uniforms: {
      uDayMap: { value: textures.dayMap },
      uNightMap: { value: textures.nightMap },
      uSpecMap: { value: textures.specMap },
      uSunDir: { value: sunDir.clone() },
      uTwilightColor: { value: new THREE.Color('#3b7ec2') },
      uAtmoColor: { value: new THREE.Color('#70b6f5') },
      uTime: { value: 0 },
    },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vWorldNormal;
      varying vec3 vWorldPos;

      void main() {
        vUv = uv;
        vec4 worldPosition = modelMatrix * vec4(position, 1.0);
        vWorldPos = worldPosition.xyz;
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * worldPosition;
      }
    `,
    fragmentShader: `
      uniform sampler2D uDayMap;
      uniform sampler2D uNightMap;
      uniform sampler2D uSpecMap;
      uniform vec3 uSunDir;
      uniform vec3 uTwilightColor;
      uniform vec3 uAtmoColor;
      uniform float uTime;

      varying vec2 vUv;
      varying vec3 vWorldNormal;
      varying vec3 vWorldPos;

      void main() {
        vec3 N = normalize(vWorldNormal);
        vec3 L = normalize(uSunDir);
        vec3 V = normalize(cameraPosition - vWorldPos);

        float ndl = dot(N, L);
        float dayFactor = smoothstep(-0.16, 0.24, ndl);
        float twilight = exp(-pow((ndl + 0.01) * 6.5, 2.0));

        vec3 dayCol = texture2D(uDayMap, vUv).rgb * (0.04 + 1.28 * max(0.0, ndl));

        // Crisp neutral sun specular glint strictly across real oceans
        float specMask = texture2D(uSpecMap, vUv).r;
        vec3 H = normalize(L + V);
        float spec = pow(max(dot(N, H), 0.0), 56.0) * specMask * max(0.0, ndl);
        dayCol += vec3(0.86, 0.94, 1.0) * spec * 0.52;

        // Crisp real golden night-side cities + tiny intermittent storm lightning sparks
        vec3 nightLights = texture2D(uNightMap, vUv).rgb * 1.25;
        float stormFlash = pow(max(0.0, sin(vUv.x * 92.0 + uTime * 3.1) * cos(vUv.y * 64.0 - uTime * 2.4)), 48.0);
        vec3 nightCol = texture2D(uDayMap, vUv).rgb * 0.03
          + (nightLights + vec3(0.55, 0.78, 1.0) * stormFlash * 0.35) * (1.0 - smoothstep(-0.1, 0.1, ndl));

        vec3 color = mix(nightCol, dayCol, dayFactor);

        // Delicate sapphire atmospheric terminator band (ISS photography accuracy)
        color += uTwilightColor * twilight * 0.16;

        // Crisp Rayleigh atmospheric blue limb without washing out continents
        float fresnel = pow(1.0 - max(0.0, dot(N, V)), 4.2);
        color += uAtmoColor * fresnel * (0.1 + 0.58 * dayFactor);

        gl_FragColor = vec4(color, 1.0);
      }
    `,
  });

  const earthMesh = new THREE.Mesh(earthGeo, earthMat);
  earthMesh.name = 'earth_surface';
  group.add(earthMesh);

  // Progressively upgrade surface maps to authentic NASA Blue Marble imagery (persistent GPU textures!)
  let isDisposed = false;
  const maxAniso = options.maxAnisotropy ?? 4;

  const loadRealMap = (url: string, isColor: boolean, onLoad: (tex: THREE.Texture) => void) => {
    const cached = nasaTextureCache.get(url);
    if (cached) {
      onLoad(cached);
      return;
    }

    getCachedNasaTexture(url, isColor, maxAniso).then((tex) => {
      if (tex && !isDisposed) onLoad(tex);
    });
  };

  loadRealMap(NASA_DAY_URL, true, (tex) => {
    earthMat.uniforms.uDayMap.value = tex;
  });
  loadRealMap(NASA_NIGHT_URL, true, (tex) => {
    earthMat.uniforms.uNightMap.value = tex;
  });
  loadRealMap(NASA_WATER_URL, false, (tex) => {
    earthMat.uniforms.uSpecMap.value = tex;
  });

  // Rotating cloud sphere — softer opacity so real continents stay clearly visible
  const cloudsGeo = new THREE.SphereGeometry(radius * 1.014, 48, 48);
  const cloudsMat = new THREE.MeshStandardMaterial({
    map: textures.cloudMap,
    transparent: true,
    opacity: 0.38,
    depthWrite: false,
    roughness: 0.94,
    metalness: 0,
  });
  const cloudsMesh = new THREE.Mesh(cloudsGeo, cloudsMat);
  cloudsMesh.name = 'earth_clouds';
  group.add(cloudsMesh);

  // Crisp sapphire Rayleigh outer atmosphere halo (BackSide)
  const atmoGeo = new THREE.SphereGeometry(radius * 1.1, 48, 48);
  const atmoMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    uniforms: {
      uSunDir: { value: sunDir.clone() },
      uDayColor: { value: new THREE.Color('#5da9f0') },
      uSunsetColor: { value: new THREE.Color('#2d5a9e') },
    },
    vertexShader: `
      varying vec3 vWorldNormal;
      varying vec3 vWorldPos;
      void main() {
        vec4 worldPosition = modelMatrix * vec4(position, 1.0);
        vWorldPos = worldPosition.xyz;
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * worldPosition;
      }
    `,
    fragmentShader: `
      uniform vec3 uSunDir;
      uniform vec3 uDayColor;
      uniform vec3 uSunsetColor;
      varying vec3 vWorldNormal;
      varying vec3 vWorldPos;
      void main() {
        vec3 N = normalize(vWorldNormal);
        vec3 V = normalize(cameraPosition - vWorldPos);
        float intensity = pow(max(0.0, 0.56 - dot(N, V)), 3.8);
        float sunSide = smoothstep(-0.35, 0.55, dot(-N, normalize(uSunDir)));
        vec3 col = mix(uSunsetColor, uDayColor, sunSide);
        gl_FragColor = vec4(col, intensity * (0.1 + 0.62 * sunSide));
      }
    `,
  });
  const atmosphereMesh = new THREE.Mesh(atmoGeo, atmoMat);
  atmosphereMesh.name = 'earth_atmosphere';
  group.add(atmosphereMesh);

  // Subtle inclined orbital ground track ring + orbiting satellite constellation points
  const satellites: { mesh: THREE.Mesh; radius: number; speed: number; phase: number; tilt: number }[] = [];
  if (options.showOrbitRing) {
    const orbitPts: THREE.Vector3[] = [];
    const segs = 128;
    const oR = radius * 1.18;
    for (let i = 0; i <= segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      orbitPts.push(new THREE.Vector3(Math.cos(a) * oR, Math.sin(a) * oR * 0.42, Math.sin(a) * oR * 0.91));
    }
    const orbitGeo = new THREE.BufferGeometry().setFromPoints(orbitPts);
    const orbitMat = new THREE.LineBasicMaterial({
      color: 0x8ab8e6,
      transparent: true,
      opacity: 0.28,
    });
    const orbitLine = new THREE.Line(orbitGeo, orbitMat);
    orbitLine.rotation.y = 0.6;
    earthMesh.add(orbitLine);

    // 4 subtle moving satellites on inclined planes
    for (let s = 0; s < 4; s++) {
      const sat = new THREE.Mesh(
        new THREE.OctahedronGeometry(radius * 0.011, 0),
        new THREE.MeshBasicMaterial({ color: 0xdbeaff }),
      );
      group.add(sat);
      satellites.push({
        mesh: sat,
        radius: radius * (1.16 + s * 0.045),
        speed: 0.22 + s * 0.07,
        phase: s * 1.65,
        tilt: -0.45 + s * 0.34,
      });
    }
  }

  // Optional raycasted location markers attached directly to rotating Earth mesh
  const markerMeshes: THREE.Mesh[] = [];
  if (options.markers && options.markers.length > 0) {
    const pinGeo = new THREE.SphereGeometry(radius * 0.02, 16, 16);
    const ringGeo = new THREE.RingGeometry(radius * 0.028, radius * 0.042, 24);
    const hitGeo = new THREE.SphereGeometry(radius * 0.075, 10, 10);

    for (const marker of options.markers) {
      const pos = latLonToVector3(marker.lat, marker.lon, radius * 1.008);
      const normal = pos.clone().normalize();

      const pinMat = new THREE.MeshBasicMaterial({ color: 0xbbd4ec });
      const pin = new THREE.Mesh(pinGeo, pinMat);
      pin.position.copy(pos);
      pin.userData.markerId = marker.id;

      const ringMat = new THREE.MeshBasicMaterial({
        color: 0x5b9bd5,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.85,
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.position.set(0, 0, 0);
      ring.lookAt(normal.clone().multiplyScalar(2));
      pin.add(ring);

      const hitMat = new THREE.MeshBasicMaterial({ visible: false });
      const hitProxy = new THREE.Mesh(hitGeo, hitMat);
      hitProxy.position.copy(pos);
      hitProxy.userData.markerId = marker.id;
      hitProxy.userData.pinMesh = pin;
      hitProxy.userData.ringMesh = ring;
      earthMesh.add(pin);
      earthMesh.add(hitProxy);
      markerMeshes.push(hitProxy);
    }
  }

  // Subtle emerald-cyan polar aurora ribbons
  const auroraMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: {
      uTime: { value: 0 },
      uSunDir: { value: sunDir.clone() },
      uColorA: { value: new THREE.Color('#38d9a9') },
      uColorB: { value: new THREE.Color('#5b9bd5') },
    },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vWorldNormal;
      void main() {
        vUv = uv;
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uSunDir;
      uniform vec3 uColorA;
      uniform vec3 uColorB;
      varying vec2 vUv;
      varying vec3 vWorldNormal;
      void main() {
        float nightMask = smoothstep(0.14, -0.25, dot(normalize(vWorldNormal), normalize(uSunDir)));
        float wave = sin(vUv.x * 28.0 + uTime * 1.1) * 0.5 + 0.5;
        float wave2 = sin(vUv.x * 46.0 - uTime * 0.75) * 0.5 + 0.5;
        float curtain = smoothstep(0.0, 0.25, vUv.y) * smoothstep(1.0, 0.15, vUv.y);
        float alpha = curtain * (0.25 + 0.75 * wave * wave2) * nightMask * 0.52;
        vec3 col = mix(uColorA, uColorB, vUv.y * 0.55);
        gl_FragColor = vec4(col, alpha);
      }
    `,
  });
  const auroraGeo = new THREE.CylinderGeometry(radius * 0.44, radius * 0.56, radius * 0.2, 64, 1, true);
  const northAurora = new THREE.Mesh(auroraGeo, auroraMat);
  northAurora.position.y = radius * 0.93;
  northAurora.rotation.x = 0.08;
  earthMesh.add(northAurora);

  const southAurora = new THREE.Mesh(auroraGeo, auroraMat);
  southAurora.position.y = -radius * 0.93;
  southAurora.rotation.x = -0.08;
  earthMesh.add(southAurora);

  // Dynamic country search beacon pin attached to rotating Earth mesh
  const searchPinGroup = new THREE.Group();
  searchPinGroup.visible = false;
  const sBeacon = new THREE.Mesh(
    new THREE.SphereGeometry(radius * 0.024, 16, 16),
    new THREE.MeshBasicMaterial({ color: 0xffffff }),
  );
  searchPinGroup.add(sBeacon);
  const sRing = new THREE.Mesh(
    new THREE.RingGeometry(radius * 0.036, radius * 0.056, 32),
    new THREE.MeshBasicMaterial({
      color: 0x5b9bd5,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.95,
    }),
  );
  searchPinGroup.add(sRing);
  const sStem = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.005, radius * 0.005, radius * 0.14, 8),
    new THREE.MeshBasicMaterial({ color: 0xbde4ff, transparent: true, opacity: 0.85 }),
  );
  sStem.rotation.x = Math.PI / 2;
  sStem.position.z = radius * 0.07;
  searchPinGroup.add(sStem);
  earthMesh.add(searchPinGroup);

  return {
    group,
    earthMesh,
    cloudsMesh,
    atmosphereMesh,
    markerMeshes,
    setSunDirection: (dir: THREE.Vector3) => {
      const norm = dir.clone().normalize();
      earthMat.uniforms.uSunDir.value.copy(norm);
      atmoMat.uniforms.uSunDir.value.copy(norm);
      auroraMat.uniforms.uSunDir.value.copy(norm);
    },
    setActiveMarker: (id: string | null) => {
      for (const hit of markerMeshes) {
        const pin = hit.userData.pinMesh as THREE.Mesh;
        const ring = hit.userData.ringMesh as THREE.Mesh;
        const isSelected = hit.userData.markerId === id;
        const mat = pin.material as THREE.MeshBasicMaterial;
        const ringMat = ring.material as THREE.MeshBasicMaterial;
        mat.color.setHex(isSelected ? 0xffffff : 0xbbd4ec);
        ringMat.color.setHex(isSelected ? 0xffffff : 0x5b9bd5);
        ringMat.opacity = isSelected ? 1.0 : 0.72;
        pin.scale.setScalar(isSelected ? 1.55 : 1.0);
      }
    },
    setSearchPin: (coords: { lat: number; lon: number } | null) => {
      if (!coords) {
        searchPinGroup.visible = false;
        return;
      }
      const pos = latLonToVector3(coords.lat, coords.lon, radius * 1.012);
      searchPinGroup.position.copy(pos);
      searchPinGroup.lookAt(pos.clone().multiplyScalar(2));
      searchPinGroup.visible = true;
    },
    update: (delta: number, elapsed: number, autoSpin = true) => {
      earthMat.uniforms.uTime.value = elapsed;
      auroraMat.uniforms.uTime.value = elapsed;
      if (searchPinGroup.visible) {
        const pulse = 1 + Math.sin(elapsed * 4.2) * 0.25;
        sRing.scale.setScalar(pulse);
      }
      if (autoSpin) {
        earthMesh.rotation.y += delta * 0.036;
        cloudsMesh.rotation.y += delta * 0.052;
      } else {
        cloudsMesh.rotation.y += delta * 0.014;
      }
      for (const s of satellites) {
        const a = elapsed * s.speed + s.phase;
        s.mesh.position.set(
          Math.cos(a) * s.radius,
          Math.sin(a) * s.radius * Math.sin(s.tilt),
          Math.sin(a) * s.radius * Math.cos(s.tilt),
        );
      }
    },
    dispose: () => {
      isDisposed = true;
    },
  };
}
