import * as THREE from 'three';
import { HABITAT_ZONES } from '@/src/data/asterionData';
import { createConsoleScreenTexture } from '../proceduralTextures';
import { markPersistentTexture } from '../webgl';
import { buildEarth } from './buildEarth';

export interface HabitatAssembly {
  group: THREE.Group;
  hotspotMeshes: THREE.Mesh[];
  setActiveHotspot: (id: string | null) => void;
  update: (delta: number, elapsed: number) => void;
  dispose: () => void;
}

let cachedHabitatHullTex: { colorMap: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } | null = null;
let cachedHabitatDeckTex: { colorMap: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } | null = null;

function createHullPanelTextures() {
  if (cachedHabitatHullTex) return cachedHabitatHullTex;
  const w = 512;
  const h = 512;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = w;
  colorCanvas.height = h;
  const ctx = colorCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = w;
  bumpCanvas.height = h;
  const bCtx = bumpCanvas.getContext('2d')!;

  // Base brushed aerospace titanium-slate finish
  ctx.fillStyle = '#1b2330';
  ctx.fillRect(0, 0, w, h);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, w, h);

  // Subtle vertical brushed streaks
  for (let i = 0; i < 600; i++) {
    const x = (i * 47) % w;
    const alpha = 0.015 + ((i * 19) % 10) * 0.004;
    ctx.fillStyle = i % 2 === 0 ? `rgba(205,225,248,${alpha})` : `rgba(8,12,20,${alpha})`;
    ctx.fillRect(x, 0, 1 + (i % 2), h);
  }

  // Modular bulkhead panel grid seams
  const cols = 4;
  const rows = 4;
  const cw = w / cols;
  const ch = h / rows;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const px = c * cw;
      const py = r * ch;
      const shade = ((r + c) % 2 === 0) ? '#212c3c' : '#19222e';
      ctx.fillStyle = shade;
      ctx.fillRect(px + 3, py + 3, cw - 6, ch - 6);

      // Quilted acoustic padding diagonals on alternating panels
      if ((r + c) % 3 === 0) {
        ctx.strokeStyle = 'rgba(130,162,196,0.09)';
        ctx.lineWidth = 1;
        bCtx.strokeStyle = '#606060';
        bCtx.lineWidth = 2;
        for (let d = -ch; d < cw + ch; d += 22) {
          ctx.beginPath();
          ctx.moveTo(px + d, py + 6);
          ctx.lineTo(px + d - ch, py + ch - 6);
          ctx.stroke();
        }
      }

      // Crisp panel bevel seam
      ctx.strokeStyle = '#090e16';
      ctx.lineWidth = 3;
      ctx.strokeRect(px + 1.5, py + 1.5, cw - 3, ch - 3);
      ctx.strokeStyle = 'rgba(165,195,225,0.14)';
      ctx.lineWidth = 1;
      ctx.strokeRect(px + 4, py + 4, cw - 8, ch - 8);

      bCtx.strokeStyle = '#222222';
      bCtx.lineWidth = 4;
      bCtx.strokeRect(px + 1.5, py + 1.5, cw - 3, ch - 3);

      // Corner rivets
      const inset = 11;
      const rivets = [
        [px + inset, py + inset],
        [px + cw - inset, py + inset],
        [px + inset, py + ch - inset],
        [px + cw - inset, py + ch - inset],
      ];
      for (const [rx, ry] of rivets) {
        ctx.fillStyle = 'rgba(190,215,240,0.28)';
        ctx.beginPath();
        ctx.arc(rx, ry, 2, 0, Math.PI * 2);
        ctx.fill();
        bCtx.fillStyle = '#d4d4d4';
        bCtx.beginPath();
        bCtx.arc(rx, ry, 2.2, 0, Math.PI * 2);
        bCtx.fill();
      }
    }
  }

  // Subtle horizontal blue aerospace accent stripe
  ctx.fillStyle = 'rgba(91,155,213,0.18)';
  ctx.fillRect(0, h * 0.49, w, 4);

  const colorMap = markPersistentTexture(new THREE.CanvasTexture(colorCanvas));
  colorMap.colorSpace = THREE.SRGBColorSpace;
  colorMap.wrapS = colorMap.wrapT = THREE.RepeatWrapping;
  colorMap.repeat.set(3, 2);

  const bumpMap = markPersistentTexture(new THREE.CanvasTexture(bumpCanvas));
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(3, 2);

  cachedHabitatHullTex = { colorMap, bumpMap };
  return cachedHabitatHullTex;
}

function createDeckGratingTextures() {
  if (cachedHabitatDeckTex) return cachedHabitatDeckTex;
  const w = 512;
  const h = 512;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = w;
  colorCanvas.height = h;
  const ctx = colorCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = w;
  bumpCanvas.height = h;
  const bCtx = bumpCanvas.getContext('2d')!;

  ctx.fillStyle = '#101722';
  ctx.fillRect(0, 0, w, h);
  bCtx.fillStyle = '#707070';
  bCtx.fillRect(0, 0, w, h);

  // Deck module plates
  const plateW = 256;
  const plateH = 128;
  for (let y = 0; y < h; y += plateH) {
    for (let x = 0; x < w; x += plateW) {
      ctx.fillStyle = ((x / plateW + y / plateH) % 2 === 0) ? '#17202e' : '#131b27';
      ctx.fillRect(x + 3, y + 3, plateW - 6, plateH - 6);

      // Non-slip slotted grating rows
      for (let gx = x + 18; gx < x + plateW - 18; gx += 16) {
        for (let gy = y + 20; gy < y + plateH - 20; gy += 24) {
          ctx.fillStyle = '#090d14';
          ctx.fillRect(gx, gy, 9, 5);
          bCtx.fillStyle = '#181818';
          bCtx.fillRect(gx, gy, 9, 5);
        }
      }

      // Plate seam & corner bolts
      ctx.strokeStyle = '#06090e';
      ctx.lineWidth = 3;
      ctx.strokeRect(x + 1.5, y + 1.5, plateW - 3, plateH - 3);
      ctx.strokeStyle = 'rgba(187,212,236,0.12)';
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 4, y + 4, plateW - 8, plateH - 8);
    }
  }

  // Subtle center walkway guide strips
  ctx.fillStyle = 'rgba(91,155,213,0.34)';
  ctx.fillRect(w * 0.24, 0, 3, h);
  ctx.fillRect(w * 0.76 - 3, 0, 3, h);

  const colorMap = markPersistentTexture(new THREE.CanvasTexture(colorCanvas));
  colorMap.colorSpace = THREE.SRGBColorSpace;
  colorMap.wrapS = colorMap.wrapT = THREE.RepeatWrapping;
  colorMap.repeat.set(1, 3);

  const bumpMap = markPersistentTexture(new THREE.CanvasTexture(bumpCanvas));
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(1, 3);

  cachedHabitatDeckTex = { colorMap, bumpMap };
  return cachedHabitatDeckTex;
}

function createBerthDoorTexture(code: string) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 320;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#182434';
  ctx.fillRect(0, 0, 256, 320);

  // Subtle horizontal quilted padding bands
  for (let y = 16; y < 304; y += 36) {
    ctx.fillStyle = 'rgba(200,220,245,0.035)';
    ctx.fillRect(18, y, 220, 28);
    ctx.strokeStyle = 'rgba(6,10,16,0.55)';
    ctx.lineWidth = 2;
    ctx.strokeRect(18, y, 220, 28);
  }

  // Center acoustic seal seam
  ctx.strokeStyle = '#090e16';
  ctx.lineWidth = 3;
  ctx.strokeRect(12, 12, 232, 296);

  // Air ventilation louver grille near top
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = '#090d14';
    ctx.fillRect(46, 34 + i * 8, 164, 4);
  }

  // Crisp bay stencil code
  ctx.fillStyle = 'rgba(187,212,236,0.78)';
  ctx.font = 'bold 28px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(code, 128, 124);

  ctx.fillStyle = 'rgba(91,155,213,0.7)';
  ctx.font = '12px monospace';
  ctx.fillText('CREW QUARTERS', 128, 146);

  // Outer Velcro/restraint border bar
  ctx.fillStyle = 'rgba(91,155,213,0.22)';
  ctx.fillRect(16, 276, 224, 6);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createRadarConsoleTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 192;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#060c14';
  ctx.fillRect(0, 0, 256, 192);

  // Grid lines
  ctx.strokeStyle = 'rgba(91,155,213,0.2)';
  ctx.lineWidth = 1;
  for (let x = 0; x < 256; x += 24) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 192); ctx.stroke();
  }
  for (let y = 0; y < 192; y += 24) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(256, y); ctx.stroke();
  }

  // Attitude horizon ring
  ctx.strokeStyle = '#5b9bd5';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(128, 92, 54, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(187,212,236,0.55)';
  ctx.beginPath(); ctx.moveTo(64, 92); ctx.lineTo(192, 92); ctx.stroke();

  // Sinusoidal orbital ground track
  ctx.strokeStyle = '#7cd4b8';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let x = 16; x < 240; x += 4) {
    const y = 92 + Math.sin(x * 0.045) * 32;
    if (x === 16) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();

  ctx.fillStyle = '#bbd4ec';
  ctx.font = '11px monospace';
  ctx.fillText('ATTITUDE LOCK · NOMINAL', 14, 22);
  ctx.fillStyle = '#5b9bd5';
  ctx.fillText('ALT 420.4 KM   INC 51.6°', 14, 174);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildHabitat(maxAnisotropy = 4): HabitatAssembly {
  const group = new THREE.Group();
  group.name = 'asterion_habitat_interior';

  const hullTex = createHullPanelTextures();
  const deckTex = createDeckGratingTextures();
  const consoleTex = createConsoleScreenTexture();
  const radarTex = createRadarConsoleTexture();
  const berthTextures = ['B-01', 'B-02', 'B-03'].map(createBerthDoorTexture);

  // Physically based aerospace interior materials
  const wallMat = new THREE.MeshStandardMaterial({
    map: hullTex.colorMap,
    bumpMap: hullTex.bumpMap,
    bumpScale: 0.035,
    metalness: 0.45,
    roughness: 0.56,
    side: THREE.BackSide,
  });

  const panelMat = new THREE.MeshStandardMaterial({
    color: 0x1c2635,
    bumpMap: hullTex.bumpMap,
    bumpScale: 0.015,
    metalness: 0.52,
    roughness: 0.48,
  });

  const accentBlueMat = new THREE.MeshStandardMaterial({
    color: 0x4e8bc4,
    metalness: 0.78,
    roughness: 0.3,
  });

  const copperPipeMat = new THREE.MeshStandardMaterial({
    color: 0x8f745c,
    metalness: 0.85,
    roughness: 0.28,
  });

  const brushedSteelMat = new THREE.MeshStandardMaterial({
    color: 0x9aaec2,
    metalness: 0.88,
    roughness: 0.26,
  });

  const darkMetalMat = new THREE.MeshStandardMaterial({
    color: 0x0d131c,
    metalness: 0.72,
    roughness: 0.42,
  });

  const stripLightMat = new THREE.MeshStandardMaterial({
    color: 0xe3f0ff,
    emissive: new THREE.Color('#86b8ea'),
    emissiveIntensity: 1.05,
    roughness: 0.18,
  });

  const warmSconceMat = new THREE.MeshStandardMaterial({
    color: 0xffe8cc,
    emissive: new THREE.Color('#e6b984'),
    emissiveIntensity: 0.85,
    roughness: 0.2,
  });

  const plantLeafMat = new THREE.MeshStandardMaterial({
    color: 0x3b8a57,
    roughness: 0.58,
    metalness: 0.04,
    side: THREE.DoubleSide,
  });

  const plantLeafDarkMat = new THREE.MeshStandardMaterial({
    color: 0x265e3a,
    roughness: 0.65,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });

  const plantLightMat = new THREE.MeshStandardMaterial({
    color: 0xeefaf4,
    emissive: new THREE.Color('#9ce6c8'),
    emissiveIntensity: 1.05,
  });

  // Outer pressurized hull cylinder
  const hullRadius = 2.95;
  const hullLength = 12.6;
  const hullGeo = new THREE.CylinderGeometry(hullRadius, hullRadius, hullLength, 44, 1, true);
  hullGeo.rotateX(Math.PI / 2);
  const hull = new THREE.Mesh(hullGeo, wallMat);
  hull.position.z = 1.2;
  group.add(hull);

  // Structural machined arch ribs with bolted flanges
  const ribGeo = new THREE.TorusGeometry(hullRadius - 0.13, 0.11, 12, 44);
  const ribFlangeGeo = new THREE.TorusGeometry(hullRadius - 0.23, 0.028, 8, 44);
  for (let i = 0; i < 8; i++) {
    const z = -4.2 + i * 1.48;
    const rib = new THREE.Mesh(ribGeo, i % 2 === 0 ? brushedSteelMat : panelMat);
    rib.position.z = z;
    group.add(rib);

    const flange = new THREE.Mesh(ribFlangeGeo, accentBlueMat);
    flange.position.z = z;
    group.add(flange);
  }

  // Perforated brushed deck floor
  const deckGeo = new THREE.BoxGeometry(3.26, 0.18, hullLength);
  const deckMat = new THREE.MeshStandardMaterial({
    map: deckTex.colorMap,
    bumpMap: deckTex.bumpMap,
    bumpScale: 0.04,
    metalness: 0.68,
    roughness: 0.36,
  });
  const deck = new THREE.Mesh(deckGeo, deckMat);
  deck.position.set(0, -1.65, 1.2);
  group.add(deck);

  // Zero-G crew foot restraint toe-bars mounted down the center aisle
  const toeBarGeo = new THREE.CylinderGeometry(0.018, 0.018, 0.56, 10);
  toeBarGeo.rotateZ(Math.PI / 2);
  const standoffGeo = new THREE.BoxGeometry(0.04, 0.09, 0.04);
  for (let i = 0; i < 4; i++) {
    const z = -2.4 + i * 2.1;
    const bar = new THREE.Mesh(toeBarGeo, accentBlueMat);
    bar.position.set(0, -1.49, z);
    group.add(bar);
    for (const sx of [-0.24, 0.24]) {
      const post = new THREE.Mesh(standoffGeo, brushedSteelMat);
      post.position.set(sx, -1.535, z);
      group.add(post);
    }
  }

  // Overhead spine channel + exposed aerospace conduits & cooling pipes
  const ceiling = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.16, hullLength), panelMat);
  ceiling.position.set(0, 1.98, 1.2);
  group.add(ceiling);

  const conduitGeo = new THREE.CylinderGeometry(0.042, 0.042, 10.8, 12);
  conduitGeo.rotateX(Math.PI / 2);
  const smallConduitGeo = new THREE.CylinderGeometry(0.024, 0.024, 10.8, 10);
  smallConduitGeo.rotateX(Math.PI / 2);
  const collarGeo = new THREE.TorusGeometry(0.052, 0.012, 8, 16);

  for (const px of [-0.46, 0.46]) {
    const mainPipe = new THREE.Mesh(conduitGeo, brushedSteelMat);
    mainPipe.position.set(px, 1.82, 0.9);
    group.add(mainPipe);

    const auxPipe = new THREE.Mesh(smallConduitGeo, copperPipeMat);
    auxPipe.position.set(px + (px < 0 ? -0.14 : 0.14), 1.84, 0.9);
    group.add(auxPipe);

    for (let z = -3.4; z <= 4.6; z += 1.48) {
      const collar = new THREE.Mesh(collarGeo, accentBlueMat);
      collar.position.set(px, 1.82, z);
      group.add(collar);
    }
  }

  // Recessed cool-white ceiling & lower cove LED strips
  const stripGeo = new THREE.BoxGeometry(0.08, 0.036, 10.4);
  for (const sx of [-1.05, 1.05]) {
    const cStrip = new THREE.Mesh(stripGeo, stripLightMat);
    cStrip.position.set(sx, 1.87, 0.9);
    group.add(cStrip);

    const fStrip = new THREE.Mesh(stripGeo, stripLightMat);
    fStrip.position.set(sx * 1.18, -1.53, 0.9);
    group.add(fStrip);
  }

  // ISS-style blue translation handrails mounted on standoffs along both walls
  const railGeo = new THREE.CylinderGeometry(0.03, 0.03, 9.6, 12);
  railGeo.rotateX(Math.PI / 2);
  const bracketGeo = new THREE.BoxGeometry(0.14, 0.04, 0.04);
  for (const rx of [-1.52, 1.52]) {
    const rail = new THREE.Mesh(railGeo, accentBlueMat);
    rail.position.set(rx, -0.58, 0.8);
    group.add(rail);

    for (let z = -3.4; z <= 4.6; z += 1.6) {
      const br = new THREE.Mesh(bracketGeo, brushedSteelMat);
      br.position.set(rx + (rx < 0 ? -0.07 : 0.07), -0.58, z);
      group.add(br);
    }
  }

  // Forward Bulkhead with thick beveled Meridian Observation Cupola viewport
  const bulkheadShape = new THREE.Shape();
  bulkheadShape.absarc(0, 0, hullRadius + 0.08, 0, Math.PI * 2, false);
  const winHole = new THREE.Path();
  winHole.absarc(0, 0.12, 1.56, 0, Math.PI * 2, true);
  bulkheadShape.holes.push(winHole);

  const bulkheadGeo = new THREE.ExtrudeGeometry(bulkheadShape, {
    depth: 0.36,
    bevelEnabled: true,
    bevelThickness: 0.07,
    bevelSize: 0.05,
    bevelSegments: 3,
  });
  const bulkhead = new THREE.Mesh(bulkheadGeo, panelMat);
  bulkhead.position.z = -4.68;
  group.add(bulkhead);

  // Outer armored viewport bezel ring + 18 machined hex bolts
  const outerRim = new THREE.Mesh(new THREE.TorusGeometry(1.58, 0.11, 14, 48), brushedSteelMat);
  outerRim.position.set(0, 0.12, -4.38);
  group.add(outerRim);

  const innerAccentRim = new THREE.Mesh(new THREE.TorusGeometry(1.48, 0.032, 10, 48), accentBlueMat);
  innerAccentRim.position.set(0, 0.12, -4.46);
  group.add(innerAccentRim);

  const boltGeo = new THREE.CylinderGeometry(0.032, 0.032, 0.06, 6);
  boltGeo.rotateX(Math.PI / 2);
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    const bolt = new THREE.Mesh(boltGeo, darkMetalMat);
    bolt.position.set(Math.cos(a) * 1.69, 0.12 + Math.sin(a) * 1.69, -4.31);
    group.add(bolt);
  }

  // Iconic ISS-style cupola inner ring + 6 radial tapered steel mullions
  const cupolaCenterHub = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.042, 10, 32), brushedSteelMat);
  cupolaCenterHub.position.set(0, 0.12, -4.56);
  group.add(cupolaCenterHub);

  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2;
    const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.065, 1.0, 0.14), darkMetalMat);
    mullion.position.set(Math.cos(angle) * 1.04, 0.12 + Math.sin(angle) * 1.04, -4.52);
    mullion.rotation.z = angle + Math.PI / 2;
    group.add(mullion);
  }

  // Anti-reflective recessed cupola glass pane catching faint cabin glint
  const glassPane = new THREE.Mesh(
    new THREE.CircleGeometry(1.52, 40),
    new THREE.MeshPhysicalMaterial({
      color: 0xcbe4ff,
      transparent: true,
      opacity: 0.075,
      roughness: 0.06,
      metalness: 0.1,
      clearcoat: 1.0,
      depthWrite: false,
    }),
  );
  glassPane.position.set(0, 0.12, -4.62);
  group.add(glassPane);

  // REAL 3D Earth (NASA Blue Marble + clouds + atmosphere + city lights) sweeping outside the Cupola!
  const realEarth = buildEarth({
    radius: 9.2,
    sunDirection: new THREE.Vector3(0.75, 0.36, 0.55),
    textureWidth: 1024,
    textureHeight: 512,
    maxAnisotropy,
    showOrbitRing: false,
  });
  realEarth.group.position.set(0.35, -7.15, -15.8);
  realEarth.earthMesh.rotation.y = 1.95;
  realEarth.earthMesh.rotation.x = 0.25;
  group.add(realEarth.group);

  // Aft bulkhead with detailed circular pressurized airlock docking hatch
  const aftWall = new THREE.Mesh(
    new THREE.CircleGeometry(hullRadius + 0.1, 40),
    new THREE.MeshStandardMaterial({ color: 0x0e151f, roughness: 0.62, metalness: 0.55 }),
  );
  aftWall.position.z = 7.2;
  aftWall.rotation.y = Math.PI;
  group.add(aftWall);

  const hatchRing = new THREE.Mesh(new THREE.TorusGeometry(0.96, 0.08, 12, 32), brushedSteelMat);
  hatchRing.position.set(0, -0.05, 7.12);
  group.add(hatchRing);
  const hatchDoor = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.92, 0.12, 28), panelMat);
  hatchDoor.rotation.x = Math.PI / 2;
  hatchDoor.position.set(0, -0.05, 7.1);
  group.add(hatchDoor);
  const hatchWheel = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.025, 8, 24), accentBlueMat);
  hatchWheel.position.set(0, -0.05, 7.0);
  group.add(hatchWheel);

  // Left Wall: 3 Detailed Acoustic Crew Sleeping Quarters Pods (B-01, B-02, B-03)
  const ledOnMat = new THREE.MeshBasicMaterial({ color: 0x5b9bd5 });
  const ledWarmMat = new THREE.MeshBasicMaterial({ color: 0xe7b98a });
  for (let i = 0; i < 3; i++) {
    const z = -1.1 + i * 1.85;
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.64, 1.8, 1.52), panelMat);
    frame.position.set(-2.35, -0.05, z);
    group.add(frame);

    const doorMat = new THREE.MeshStandardMaterial({
      map: berthTextures[i],
      roughness: 0.68,
      metalness: 0.18,
    });
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.5, 1.26), doorMat);
    door.position.set(-2.01, -0.05, z);
    group.add(door);

    // Machined vertical grab bar handle on standoffs
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.56, 10), brushedSteelMat);
    handle.position.set(-1.91, -0.08, z + 0.46);
    group.add(handle);

    // Warm reading sconce + tiny status LED indicator
    const sconce = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.06, 0.44), warmSconceMat);
    sconce.position.set(-1.97, 0.76, z);
    group.add(sconce);

    const led = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 10), i === 1 ? ledWarmMat : ledOnMat);
    led.position.set(-1.96, 0.58, z + 0.54);
    group.add(led);

    // Under-berth bungee stowage cord
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 1.18, 6), accentBlueMat);
    cord.rotation.x = Math.PI / 2;
    cord.position.set(-1.98, -0.78, z);
    group.add(cord);
  }

  // Right Wall: Detailed Hydroponic Botanical Lab Racks with Multi-Leaf Rosettes & Glass Doors
  const rackGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0xd9f0e4,
    transparent: true,
    opacity: 0.2,
    roughness: 0.06,
    metalness: 0.05,
    clearcoat: 0.9,
    depthWrite: false,
  });

  // Sculpted single botanical leaf blade geometry
  const leafShape = new THREE.Shape();
  leafShape.moveTo(0, 0);
  leafShape.quadraticCurveTo(0.065, 0.09, 0, 0.21);
  leafShape.quadraticCurveTo(-0.065, 0.09, 0, 0);
  const leafBladeGeo = new THREE.ShapeGeometry(leafShape, 5);
  const podGeo = new THREE.CylinderGeometry(0.055, 0.042, 0.07, 10);

  for (let i = 0; i < 3; i++) {
    const z = -1.1 + i * 1.85;
    const rack = new THREE.Mesh(new THREE.BoxGeometry(0.68, 1.84, 1.48), panelMat);
    rack.position.set(2.38, -0.05, z);
    group.add(rack);

    // Dual-spectrum LED grow lamps
    const glowBarTop = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.045, 1.18), plantLightMat);
    glowBarTop.position.set(2.16, 0.66, z);
    group.add(glowBarTop);

    const glowBarMid = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.038, 1.18), plantLightMat);
    glowBarMid.position.set(2.16, 0.06, z);
    group.add(glowBarMid);

    // Botanical hydroponic trays + clustered leaf rosettes
    for (const shelfY of [-0.46, 0.16]) {
      const tray = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.065, 1.22), brushedSteelMat);
      tray.position.set(2.14, shelfY, z);
      group.add(tray);

      for (let p = 0; p < 4; p++) {
        const pz = z - 0.43 + p * 0.29;
        const pod = new THREE.Mesh(podGeo, darkMetalMat);
        pod.position.set(2.12, shelfY + 0.06, pz);
        group.add(pod);

        const cluster = new THREE.Group();
        cluster.position.set(2.12, shelfY + 0.085, pz);
        for (let l = 0; l < 6; l++) {
          const leaf = new THREE.Mesh(leafBladeGeo, l % 2 === 0 ? plantLeafMat : plantLeafDarkMat);
          leaf.rotation.y = (l / 6) * Math.PI * 2 + p * 0.4;
          leaf.rotation.x = 0.65 + (l % 2) * 0.28;
          leaf.scale.setScalar(0.8 + ((p + l) % 3) * 0.16);
          cluster.add(leaf);
        }
        group.add(cluster);
      }
    }

    // Framed glass chamber door & stainless stiles
    const glass = new THREE.Mesh(new THREE.BoxGeometry(0.025, 1.44, 1.24), rackGlassMat);
    glass.position.set(1.93, 0.04, z);
    group.add(glass);

    for (const sz of [-0.64, 0.64]) {
      const stile = new THREE.Mesh(new THREE.BoxGeometry(0.055, 1.54, 0.055), brushedSteelMat);
      stile.position.set(1.95, 0.04, z + sz);
      group.add(stile);
    }
    const latch = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.22, 0.04), accentBlueMat);
    latch.position.set(1.91, 0.04, z - 0.52);
    group.add(latch);
  }

  // Forward-Left Flight Workstation with Dual Displays & Control Joysticks
  const consoleGroup = new THREE.Group();
  consoleGroup.position.set(-1.12, -1.02, -3.12);
  consoleGroup.rotation.y = 0.46;

  const desk = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.84, 0.58), panelMat);
  consoleGroup.add(desk);

  const mainScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.76, 0.42),
    new THREE.MeshBasicMaterial({ map: consoleTex }),
  );
  mainScreen.position.set(-0.2, 0.3, 0.3);
  mainScreen.rotation.x = -0.34;
  consoleGroup.add(mainScreen);

  const auxScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.42, 0.34),
    new THREE.MeshBasicMaterial({ map: radarTex }),
  );
  auxScreen.position.set(0.4, 0.3, 0.26);
  auxScreen.rotation.x = -0.34;
  auxScreen.rotation.y = -0.24;
  consoleGroup.add(auxScreen);

  // Dual physical 6-DOF hand controller joysticks & wrist rail
  for (const jx of [-0.34, 0.34]) {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.075, 0.05, 12), darkMetalMat);
    base.position.set(jx, 0.04, 0.34);
    consoleGroup.add(base);
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.024, 0.14, 10), brushedSteelMat);
    stick.position.set(jx, 0.11, 0.34);
    stick.rotation.x = 0.16;
    consoleGroup.add(stick);
  }
  const wristBar = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 1.18, 10), accentBlueMat);
  wristBar.rotation.z = Math.PI / 2;
  wristBar.position.set(0, -0.02, 0.44);
  consoleGroup.add(wristBar);
  group.add(consoleGroup);

  // Floating Zero-G Objects drifting smoothly inside the cabin
  const waterOrb = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 28, 28),
    new THREE.MeshPhysicalMaterial({
      color: 0xe3f2ff,
      metalness: 0.04,
      roughness: 0.02,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.62,
      ior: 1.33,
    }),
  );
  waterOrb.position.set(-0.56, 0.28, 0.55);
  group.add(waterOrb);

  // Floating Zero-G Orbital Camera gently tumbling
  const camFloat = new THREE.Group();
  camFloat.position.set(0.72, 0.42, -0.85);
  const camBody = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.11), darkMetalMat);
  camFloat.add(camBody);
  const camLens = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.052, 0.14, 18), brushedSteelMat);
  camLens.rotation.x = Math.PI / 2;
  camLens.position.z = -0.1;
  camFloat.add(camLens);
  const lensGlass = new THREE.Mesh(
    new THREE.CircleGeometry(0.04, 18),
    new THREE.MeshPhysicalMaterial({ color: 0x5b9bd5, metalness: 0.9, roughness: 0.08 }),
  );
  lensGlass.position.z = -0.172;
  lensGlass.rotation.y = Math.PI;
  camFloat.add(lensGlass);
  group.add(camFloat);

  // Floating sunlit cabin dust motes illuminated by Cupola Earthshine
  const moteCount = 190;
  const motePos = new Float32Array(moteCount * 3);
  for (let i = 0; i < moteCount; i++) {
    motePos[i * 3] = Math.sin(i * 19.3) * 2.2;
    motePos[i * 3 + 1] = Math.cos(i * 13.7) * 1.55;
    motePos[i * 3 + 2] = -3.9 + ((i * 0.73) % 8.6);
  }
  const moteGeo = new THREE.BufferGeometry();
  moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
  const moteMat = new THREE.PointsMaterial({
    color: 0xd0e6ff,
    size: 0.025,
    transparent: true,
    opacity: 0.48,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const motes = new THREE.Points(moteGeo, moteMat);
  group.add(motes);

  // Soft cool volumetric Earthshine cone streaming through the Meridian Cupola
  const beamGeo = new THREE.ConeGeometry(2.35, 6.2, 32, 1, true);
  beamGeo.rotateX(Math.PI * 0.44);
  const beamMat = new THREE.MeshBasicMaterial({
    color: 0x7cb4ee,
    transparent: true,
    opacity: 0.042,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const earthBeam = new THREE.Mesh(beamGeo, beamMat);
  earthBeam.position.set(0, -0.32, -1.75);
  group.add(earthBeam);

  // Interactive floating 3D Hotspot markers mapped to HABITAT_ZONES
  const hotspotMeshes: THREE.Mesh[] = [];
  const coreGeo = new THREE.OctahedronGeometry(0.088, 0);
  const haloGeo = new THREE.RingGeometry(0.135, 0.172, 24);
  const hitGeo = new THREE.SphereGeometry(0.32, 10, 10);

  for (const zone of HABITAT_ZONES) {
    const coreMat = new THREE.MeshBasicMaterial({ color: 0xbbd4ec });
    const core = new THREE.Mesh(coreGeo, coreMat);
    core.position.set(zone.hotspotPos[0], zone.hotspotPos[1], zone.hotspotPos[2]);

    const haloMat = new THREE.MeshBasicMaterial({
      color: 0x5b9bd5,
      transparent: true,
      opacity: 0.78,
      side: THREE.DoubleSide,
    });
    const halo = new THREE.Mesh(haloGeo, haloMat);
    core.add(halo);

    const hit = new THREE.Mesh(hitGeo, new THREE.MeshBasicMaterial({ visible: false }));
    hit.position.copy(core.position);
    hit.userData.zoneId = zone.id;
    hit.userData.coreMesh = core;
    hit.userData.haloMesh = halo;
    group.add(core);
    group.add(hit);
    hotspotMeshes.push(hit);
  }

  return {
    group,
    hotspotMeshes,
    setActiveHotspot: (id: string | null) => {
      for (const hit of hotspotMeshes) {
        const core = hit.userData.coreMesh as THREE.Mesh;
        const halo = hit.userData.haloMesh as THREE.Mesh;
        const active = hit.userData.zoneId === id;
        (core.material as THREE.MeshBasicMaterial).color.setHex(active ? 0xeef3f8 : 0xbbd4ec);
        (halo.material as THREE.MeshBasicMaterial).color.setHex(active ? 0xeef3f8 : 0x5b9bd5);
        core.scale.setScalar(active ? 1.32 : 1.0);
      }
    },
    update: (delta: number, elapsed: number) => {
      realEarth.update(delta, elapsed, true);
      waterOrb.position.y = 0.28 + Math.sin(elapsed * 0.85) * 0.14;
      waterOrb.position.x = -0.56 + Math.cos(elapsed * 0.62) * 0.08;
      camFloat.rotation.y = elapsed * 0.24;
      camFloat.rotation.x = Math.sin(elapsed * 0.45) * 0.22;
      camFloat.position.y = 0.42 + Math.sin(elapsed * 0.72 + 1.4) * 0.11;
      motes.rotation.z = Math.sin(elapsed * 0.08) * 0.032;
      motes.position.y = Math.sin(elapsed * 0.24) * 0.1;
      for (let i = 0; i < hotspotMeshes.length; i++) {
        const core = hotspotMeshes[i].userData.coreMesh as THREE.Mesh;
        core.rotation.y = elapsed * 0.9 + i;
      }
    },
    dispose: () => {
      radarTex.dispose();
      berthTextures.forEach((t) => t.dispose());
      realEarth.dispose();
    },
  };
}
