import * as THREE from 'three';

function rand(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

export function buildStarfield(count = 3200): {
  group: THREE.Group;
  update: (elapsed: number) => void;
} {
  const group = new THREE.Group();
  group.name = 'starfield_group';

  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const sizes = new Float32Array(count);

  const starPalette = [
    new THREE.Color('#F2F6FC'), // crisp pure white
    new THREE.Color('#CFE0F5'), // cool blue-white
    new THREE.Color('#DCE7F2'), // pale silver
    new THREE.Color('#EFE9DE'), // faint warm star
    new THREE.Color('#9EC0E6'), // distant sapphire giant
  ];

  for (let i = 0; i < count; i++) {
    const r = 115 + rand(i * 1.13 + 1) * 195;
    const u = rand(i * 2.17 + 7) * 2 - 1;
    const theta = rand(i * 3.19 + 19) * Math.PI * 2;
    const sqrtOneMinusU2 = Math.sqrt(Math.max(0, 1 - u * u));

    positions[i * 3] = r * sqrtOneMinusU2 * Math.cos(theta);
    positions[i * 3 + 1] = r * u;
    positions[i * 3 + 2] = r * sqrtOneMinusU2 * Math.sin(theta);

    const col = starPalette[Math.floor(rand(i * 5.3 + 3) * starPalette.length)];
    const brightness = 0.45 + Math.pow(rand(i * 7.7 + 11), 1.4) * 0.55;
    colors[i * 3] = col.r * brightness;
    colors[i * 3 + 1] = col.g * brightness;
    colors[i * 3 + 2] = col.b * brightness;

    sizes[i] = 0.8 + Math.pow(rand(i * 9.1 + 5), 3.6) * 2.8;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));

  const mat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 } },
    vertexShader: `
      attribute float aSize;
      varying vec3 vColor;
      varying float vTwinkle;
      uniform float uTime;

      void main() {
        vColor = color;
        vTwinkle = 0.82 + 0.18 * sin(uTime * 1.4 + position.x * 0.19 + position.y * 0.27);
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = aSize * (250.0 / max(90.0, -mvPosition.z));
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      varying vec3 vColor;
      varying float vTwinkle;

      void main() {
        float d = length(gl_PointCoord - vec2(0.5));
        if (d > 0.5) discard;
        float alpha = pow(1.0 - d * 2.0, 2.2) * vTwinkle;
        gl_FragColor = vec4(vColor, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    vertexColors: true,
  });

  const stars = new THREE.Points(geo, mat);
  stars.frustumCulled = false;
  group.add(stars);

  // Subtle deep-space Milky Way dust band (true obsidian-navy, zero muddy orange glow)
  const nebulaGeo = new THREE.SphereGeometry(285, 32, 24);
  const nebulaMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    transparent: true,
    uniforms: {
      uColorA: { value: new THREE.Color('#060b14') },
      uColorB: { value: new THREE.Color('#0e1f38') },
      uColorC: { value: new THREE.Color('#1f3b5f') },
    },
    vertexShader: `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec3 vDir;
      uniform vec3 uColorA;
      uniform vec3 uColorB;
      uniform vec3 uColorC;

      float hash(vec3 p) {
        p = fract(p * 0.3183099 + vec3(0.1, 0.2, 0.3));
        p *= 17.0;
        return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
      }

      float noise(vec3 x) {
        vec3 i = floor(x);
        vec3 f = fract(x);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(mix(hash(i + vec3(0,0,0)), hash(i + vec3(1,0,0)), f.x),
              mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
          mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
              mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y),
          f.z
        );
      }

      void main() {
        float band = exp(-pow(vDir.y * 2.8 + vDir.x * 0.72, 2.0));
        float n1 = noise(vDir * 3.8);
        float n2 = noise(vDir * 8.4 + vec3(2.4));
        float cloud = smoothstep(0.36, 0.88, n1 * 0.68 + n2 * 0.32) * band;
        vec3 col = mix(uColorA, uColorB, cloud * 0.52);
        col = mix(col, uColorC, smoothstep(0.58, 0.96, cloud) * 0.32);
        gl_FragColor = vec4(col, 0.9);
      }
    `,
  });
  const nebula = new THREE.Mesh(nebulaGeo, nebulaMat);
  group.add(nebula);

  // Subtle periodic shooting meteors streaking quietly across deep space
  const meteorCount = 3;
  const meteors: { line: THREE.Line; speed: number; offset: number; dir: THREE.Vector3; start: THREE.Vector3 }[] = [];
  for (let i = 0; i < meteorCount; i++) {
    const start = new THREE.Vector3(
      (rand(i * 11 + 1) - 0.5) * 90,
      18 + rand(i * 17 + 2) * 32,
      -65 - rand(i * 23 + 3) * 40,
    );
    const dir = new THREE.Vector3(-0.85, -0.35, 0.15).normalize();
    const mGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, 0, 0),
      dir.clone().multiplyScalar(-9.5),
    ]);
    const mMat = new THREE.LineBasicMaterial({
      color: 0xdbeaff,
      transparent: true,
      opacity: 0,
    });
    const line = new THREE.Line(mGeo, mMat);
    group.add(line);
    meteors.push({ line, speed: 34 + i * 8, offset: i * 4.7, dir, start });
  }

  return {
    group,
    update: (elapsed: number) => {
      mat.uniforms.uTime.value = elapsed;
      for (const m of meteors) {
        const cycle = (elapsed + m.offset) % 11.0;
        const mMat = m.line.material as THREE.LineBasicMaterial;
        if (cycle < 1.8) {
          const p = cycle / 1.8;
          m.line.position.copy(m.start).addScaledVector(m.dir, cycle * m.speed);
          mMat.opacity = Math.sin(p * Math.PI) * 0.52;
        } else {
          mMat.opacity = 0;
        }
      }
    },
  };
}
