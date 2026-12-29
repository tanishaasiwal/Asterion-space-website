import * as THREE from 'three';
import { createCopperFoilTexture, createSolarPanelTexture } from '../proceduralTextures';

export type TechModelId = 'thruster' | 'solar' | 'robotics' | 'spacecraft';

export interface TechModelHandle {
  group: THREE.Group;
  setExplode: (amount: number) => void;
  update: (delta: number, elapsed: number) => void;
  dispose: () => void;
}

function tagExplode(obj: THREE.Object3D, offset: [number, number, number]) {
  obj.userData.basePos = obj.position.clone();
  obj.userData.explodeOffset = new THREE.Vector3(offset[0], offset[1], offset[2]);
}

function createGoldFoilMaterial(copperTex: { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture }) {
  return new THREE.MeshStandardMaterial({
    color: 0xd9a75a,
    map: copperTex.map,
    bumpMap: copperTex.bumpMap,
    bumpScale: 0.055,
    metalness: 0.9,
    roughness: 0.28,
  });
}

function createCapsuleWindowTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 256, 128);
  grad.addColorStop(0, '#071324');
  grad.addColorStop(0.5, '#193b66');
  grad.addColorStop(1, '#081526');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 128);
  ctx.fillStyle = 'rgba(180,220,255,0.22)';
  ctx.beginPath();
  ctx.moveTo(20, 128);
  ctx.lineTo(105, 0);
  ctx.lineTo(145, 0);
  ctx.lineTo(60, 128);
  ctx.closePath();
  ctx.fill();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildTechModel(id: TechModelId, maxAnisotropy = 4): TechModelHandle {
  const group = new THREE.Group();
  group.name = `tech_${id}`;

  const copperTex = createCopperFoilTexture(maxAnisotropy);
  const solarTex = createSolarPanelTexture(maxAnisotropy);
  const windowTex = createCapsuleWindowTexture();
  const disposables: THREE.Texture[] = [windowTex];

  // Bright, readable studio-aerospace PBR materials (clear silhouettes & metallic reflections)
  const brushedAluminum = new THREE.MeshStandardMaterial({
    color: 0xbac7d5,
    metalness: 0.86,
    roughness: 0.26,
  });
  const titanium = new THREE.MeshStandardMaterial({
    color: 0x708196,
    metalness: 0.88,
    roughness: 0.28,
  });
  const darkAnodized = new THREE.MeshStandardMaterial({
    color: 0x2a3545,
    metalness: 0.78,
    roughness: 0.36,
  });
  const matteCeramic = new THREE.MeshStandardMaterial({
    color: 0xeef3f8,
    metalness: 0.08,
    roughness: 0.52,
  });
  const copperCoilMat = new THREE.MeshStandardMaterial({
    color: 0xc87f52,
    metalness: 0.92,
    roughness: 0.24,
  });
  const goldFoilMat = createGoldFoilMaterial(copperTex);
  const solarMat = new THREE.MeshStandardMaterial({
    color: 0x2f69ad,
    map: solarTex,
    metalness: 0.75,
    roughness: 0.18,
    side: THREE.DoubleSide,
  });
  const plasmaRingMat = new THREE.MeshStandardMaterial({
    color: 0xdff2ff,
    emissive: new THREE.Color('#66b8ff'),
    emissiveIntensity: 2.0,
    roughness: 0.12,
  });
  const beaconMat = new THREE.MeshBasicMaterial({ color: 0x7ec8ff });

  const explodables: THREE.Object3D[] = [];
  const register = (obj: THREE.Object3D, offset: [number, number, number]) => {
    tagExplode(obj, offset);
    explodables.push(obj);
    group.add(obj);
  };

  // Subtle CAD alignment guide line visible while exploded
  const guideMat = new THREE.LineBasicMaterial({
    color: 0x6baee8,
    transparent: true,
    opacity: 0,
  });

  let spinTarget: THREE.Object3D | null = null;
  let plumeInner: THREE.Mesh | null = null;
  let plumeOuter: THREE.Mesh | null = null;

  if (id === 'thruster') {
    // 1. Helios-X Hall-Effect Ion Thruster — high-contrast engineering cutaway
    const guide = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(0, 0, -2.6),
        new THREE.Vector3(0, 0, 3.6),
      ]),
      guideMat,
    );
    group.add(guide);

    // Aft mounting bulkhead + cylindrical xenon propellant tank assembly
    const rearFlange = new THREE.Group();
    const backDisc = new THREE.Mesh(new THREE.CylinderGeometry(1.62, 1.62, 0.22, 40), titanium);
    backDisc.rotation.x = Math.PI / 2;
    backDisc.position.z = -1.0;
    rearFlange.add(backDisc);
    const boltGeo = new THREE.CylinderGeometry(0.045, 0.045, 0.1, 6);
    boltGeo.rotateX(Math.PI / 2);
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const b = new THREE.Mesh(boltGeo, brushedAluminum);
      b.position.set(Math.cos(a) * 1.46, Math.sin(a) * 1.46, -0.87);
      rearFlange.add(b);
    }
    const tankGeo = new THREE.SphereGeometry(0.56, 22, 22);
    for (const tx of [-0.62, 0.62]) {
      const tank = new THREE.Mesh(tankGeo, goldFoilMat);
      tank.scale.set(0.95, 0.95, 1.35);
      tank.position.set(tx, 0, -1.85);
      rearFlange.add(tank);
      const collar = new THREE.Mesh(new THREE.TorusGeometry(0.53, 0.035, 8, 24), brushedAluminum);
      collar.position.set(tx, 0, -1.85);
      rearFlange.add(collar);
    }
    const spineTank = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 1.35, 16), brushedAluminum);
    spineTank.rotation.x = Math.PI / 2;
    spineTank.position.set(0, 0, -1.75);
    rearFlange.add(spineTank);
    register(rearFlange, [0, 0, -1.65]);

    // Outer ribbed titanium shroud + 12 radial radiator cooling fins
    const shroudGroup = new THREE.Group();
    const housing = new THREE.Mesh(
      new THREE.CylinderGeometry(1.52, 1.62, 1.18, 40, 1, true),
      darkAnodized,
    );
    housing.material = darkAnodized.clone();
    (housing.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide;
    housing.rotation.x = Math.PI / 2;
    housing.position.z = -0.35;
    shroudGroup.add(housing);

    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.28, 1.05), brushedAluminum);
      fin.position.set(Math.cos(a) * 1.64, Math.sin(a) * 1.64, -0.35);
      fin.rotation.z = a + Math.PI / 2;
      shroudGroup.add(fin);
    }
    register(shroudGroup, [0, 0, -0.65]);

    // Concentric copper electromagnetic solenoid coils
    const coilGroup = new THREE.Group();
    for (let i = 0; i < 4; i++) {
      const r = 1.02 + (i % 2) * 0.24;
      const z = -0.18 + Math.floor(i / 2) * 0.34;
      const coil = new THREE.Mesh(new THREE.TorusGeometry(r, 0.095, 14, 42), copperCoilMat);
      coil.position.z = z;
      coilGroup.add(coil);
    }
    register(coilGroup, [0, 0, 0.45]);

    // White ceramic boron-nitride discharge channel
    const ceramicChannel = new THREE.Group();
    const outerCeramic = new THREE.Mesh(
      new THREE.TorusGeometry(0.86, 0.14, 16, 40),
      matteCeramic,
    );
    outerCeramic.position.z = 0.28;
    ceramicChannel.add(outerCeramic);
    const coreHub = new THREE.Mesh(
      new THREE.CylinderGeometry(0.56, 0.64, 0.85, 32),
      matteCeramic,
    );
    coreHub.rotation.x = Math.PI / 2;
    coreHub.position.z = 0.0;
    ceramicChannel.add(coreHub);
    register(ceramicChannel, [0, 0, 1.25]);

    // Front brushed-titanium magnetic keeper ring + glowing plasma discharge ring
    const emitterGroup = new THREE.Group();
    const plasmaRing = new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.058, 12, 48), plasmaRingMat);
    plasmaRing.position.z = 0.48;
    emitterGroup.add(plasmaRing);

    const outerRim = new THREE.Mesh(new THREE.TorusGeometry(1.48, 0.11, 14, 48), brushedAluminum);
    outerRim.position.z = 0.34;
    emitterGroup.add(outerRim);

    // 8 machined magnetic yoke spokes
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.56, 0.14), titanium);
      spoke.position.set(Math.cos(a) * 1.18, Math.sin(a) * 1.18, 0.32);
      spoke.rotation.z = a + Math.PI / 2;
      emitterGroup.add(spoke);
    }
    register(emitterGroup, [0, 0, 2.15]);
    spinTarget = emitterGroup;

    // External hollow-cathode neutralizer assembly mounted at top-right
    const cathode = new THREE.Group();
    const catArm = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.62, 0.22), brushedAluminum);
    catArm.position.set(1.22, 1.22, 0.36);
    catArm.rotation.z = -Math.PI / 4;
    cathode.add(catArm);
    const catTip = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 0.34, 14), copperCoilMat);
    catTip.rotation.x = Math.PI / 2;
    catTip.rotation.y = -0.35;
    catTip.position.set(1.02, 1.02, 0.62);
    cathode.add(catTip);
    const catSpark = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 12), beaconMat);
    catSpark.position.set(0.95, 0.95, 0.8);
    cathode.add(catSpark);
    register(cathode, [0.9, 0.9, 2.55]);

    // Dual-layer Hall-effect xenon plasma plume + fast ion stream particles
    const innerGeo = new THREE.ConeGeometry(0.42, 2.6, 28, 1, true);
    innerGeo.rotateX(-Math.PI / 2);
    innerGeo.translate(0, 0, 1.85);
    plumeInner = new THREE.Mesh(
      innerGeo,
      new THREE.MeshBasicMaterial({
        color: 0xcbeeff,
        transparent: true,
        opacity: 0.26,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    group.add(plumeInner);

    const outerGeo = new THREE.ConeGeometry(0.96, 3.2, 32, 1, true);
    outerGeo.rotateX(-Math.PI / 2);
    outerGeo.translate(0, 0, 2.15);
    plumeOuter = new THREE.Mesh(
      outerGeo,
      new THREE.MeshBasicMaterial({
        color: 0x4ca2f2,
        transparent: true,
        opacity: 0.14,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    group.add(plumeOuter);

    const pCount = 260;
    const pArr = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      const ang = (i * 2.39996) % (Math.PI * 2);
      const rad = 0.2 + Math.sqrt((i % 37) / 37) * 0.62;
      const z = 0.6 + ((i * 0.14) % 3.6);
      pArr[i * 3] = Math.cos(ang) * rad;
      pArr[i * 3 + 1] = Math.sin(ang) * rad;
      pArr[i * 3 + 2] = z;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pArr, 3));
    const ions = new THREE.Points(
      pGeo,
      new THREE.PointsMaterial({
        color: 0xd0f0ff,
        size: 0.055,
        transparent: true,
        opacity: 0.72,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    ions.userData.isIonStream = true;
    group.add(ions);
  } else if (id === 'solar') {
    // 2. Aurum Roll-Out Dual Solar Wing Array (perfectly centered!)
    const guide = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(-3.6, 0, 0),
        new THREE.Vector3(3.6, 0, 0),
      ]),
      guideMat,
    );
    group.add(guide);

    // Central rotary beta-gimbal drive wrapped in gold MLI blanket
    const gimbalHub = new THREE.Group();
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.56, 1.05, 28), goldFoilMat);
    drum.rotation.z = Math.PI / 2;
    gimbalHub.add(drum);
    const flangeL = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.055, 12, 32), brushedAluminum);
    flangeL.rotation.y = Math.PI / 2;
    flangeL.position.x = -0.45;
    gimbalHub.add(flangeL);
    const flangeR = flangeL.clone();
    flangeR.position.x = 0.45;
    gimbalHub.add(flangeR);
    register(gimbalHub, [0, 0, 0]);
    spinTarget = gimbalHub;

    // Symmetrical left & right triangulated truss masts + multi-panel hinged wings
    for (const dir of [-1, 1]) {
      const mastGroup = new THREE.Group();
      const railGeo = new THREE.CylinderGeometry(0.032, 0.032, 3.2, 8);
      railGeo.rotateZ(Math.PI / 2);
      for (const ry of [-0.14, 0.14]) {
        const rail = new THREE.Mesh(railGeo, brushedAluminum);
        rail.position.set(dir * 2.05, ry, 0);
        mastGroup.add(rail);
      }
      // Diagonal cross-bracing struts
      const braceGeo = new THREE.BoxGeometry(0.025, 0.36, 0.025);
      for (let i = 0; i < 8; i++) {
        const brace = new THREE.Mesh(braceGeo, titanium);
        brace.position.set(dir * (0.75 + i * 0.37), 0, 0);
        brace.rotation.z = (i % 2 === 0 ? 1 : -1) * 0.65;
        mastGroup.add(brace);
      }
      register(mastGroup, [dir * 0.45, 0, 0]);

      // Upper & lower framed photovoltaic blanket wings with hinge knuckles
      for (const vy of [-1, 1]) {
        const wingGroup = new THREE.Group();
        const wingPanel = new THREE.Mesh(new THREE.BoxGeometry(2.85, 1.32, 0.035), solarMat);
        wingPanel.position.set(dir * 2.05, vy * 0.92, 0);
        wingGroup.add(wingPanel);

        // Anodized perimeter frame rails
        const topRail = new THREE.Mesh(new THREE.BoxGeometry(2.92, 0.06, 0.07), brushedAluminum);
        topRail.position.set(dir * 2.05, vy * 1.58, 0);
        wingGroup.add(topRail);
        const endCap = new THREE.Mesh(new THREE.BoxGeometry(0.11, 1.38, 0.08), darkAnodized);
        endCap.position.set(dir * 3.48, vy * 0.92, 0);
        wingGroup.add(endCap);

        // Gold hinge spreader bars across wing segments
        for (const seg of [-0.7, 0.0, 0.7]) {
          const bar = new THREE.Mesh(new THREE.BoxGeometry(0.055, 1.36, 0.055), copperCoilMat);
          bar.position.set(dir * (2.05 + seg), vy * 0.92, 0);
          wingGroup.add(bar);
        }
        register(wingGroup, [dir * 0.9, vy * 0.8, 0]);
      }
    }
  } else if (id === 'robotics') {
    // 3. Sentinel 7-DOF Manipulator Arm — detailed joints, cables, LED capture head
    const baseGroup = new THREE.Group();
    const basePlate = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.94, 0.34, 8), darkAnodized);
    basePlate.position.set(-1.75, -1.25, 0);
    baseGroup.add(basePlate);
    const grappleCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.68, 0.24, 24), matteCeramic);
    grappleCollar.position.set(-1.75, -0.96, 0);
    baseGroup.add(grappleCollar);
    register(baseGroup, [-0.6, -0.65, 0]);

    const shoulder = new THREE.Group();
    const sJoint = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.64, 24), brushedAluminum);
    sJoint.position.set(-1.75, -0.58, 0);
    shoulder.add(sJoint);
    const sBand = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.04, 10, 24), goldFoilMat);
    sBand.rotation.x = Math.PI / 2;
    sBand.position.set(-1.75, -0.42, 0);
    shoulder.add(sBand);
    register(shoulder, [-0.35, -0.2, 0]);

    const upperBoom = new THREE.Group();
    const boom1 = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.19, 2.35, 22), matteCeramic);
    boom1.position.set(-0.85, 0.16, 0);
    boom1.rotation.z = -0.74;
    upperBoom.add(boom1);
    const cable1 = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 2.25, 8), darkAnodized);
    cable1.position.set(-0.73, 0.06, 0.16);
    cable1.rotation.z = -0.74;
    upperBoom.add(cable1);
    for (const t of [-0.65, 0, 0.65]) {
      const clamp = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.03, 8, 20), titanium);
      clamp.position.set(-0.85 + Math.sin(0.74) * t, 0.16 + Math.cos(0.74) * t, 0);
      clamp.rotation.x = Math.PI / 2;
      clamp.rotation.y = 0.74;
      upperBoom.add(clamp);
    }
    register(upperBoom, [0, 0.48, 0]);

    const elbow = new THREE.Group();
    const eSphere = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.48, 24), brushedAluminum);
    eSphere.rotation.x = Math.PI / 2;
    eSphere.position.set(0.02, 0.94, 0);
    elbow.add(eSphere);
    const eRing = new THREE.Mesh(new THREE.TorusGeometry(0.29, 0.04, 10, 24), copperCoilMat);
    eRing.position.set(0.02, 0.94, 0.18);
    elbow.add(eRing);
    register(elbow, [0.22, 1.0, 0]);

    const forearm = new THREE.Group();
    const boom2 = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 2.25, 22), matteCeramic);
    boom2.position.set(1.02, 0.42, 0);
    boom2.rotation.z = 1.12;
    forearm.add(boom2);
    const cable2 = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 2.15, 8), goldFoilMat);
    cable2.position.set(1.0, 0.3, 0.15);
    cable2.rotation.z = 1.12;
    forearm.add(cable2);
    register(forearm, [0.85, 0.48, 0]);

    // Detailed Latching End Effector (LEE) with optical camera & twin LED headlights
    const effector = new THREE.Group();
    effector.position.set(2.05, -0.08, 0);
    const wrist = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.46, 22), titanium);
    wrist.rotation.z = Math.PI / 2;
    effector.add(wrist);
    const snareRing = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.042, 10, 24), brushedAluminum);
    snareRing.rotation.y = Math.PI / 2;
    snareRing.position.x = 0.26;
    effector.add(snareRing);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      const finger = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.045, 0.055), copperCoilMat);
      finger.position.set(0.32, Math.cos(a) * 0.2, Math.sin(a) * 0.2);
      effector.add(finger);
    }
    const camBox = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.11, 0.14), darkAnodized);
    camBox.position.set(0.1, 0.32, 0);
    effector.add(camBox);
    const camLed = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 10), beaconMat);
    camLed.position.set(0.2, 0.32, 0);
    effector.add(camLed);
    register(effector, [1.5, -0.25, 0]);
  } else {
    // 4. Vesta Crew Capsule & Service Module — Orion/Dragon-inspired spacecraft
    const guide = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(0, -2.9, 0),
        new THREE.Vector3(0, 3.2, 0),
      ]),
      guideMat,
    );
    group.add(guide);

    // International Docking System (IDS) nose ring & 3 alignment petals
    const docking = new THREE.Group();
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.08, 14, 32), brushedAluminum);
    collar.position.y = 2.02;
    collar.rotation.x = Math.PI / 2;
    docking.add(collar);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      const petal = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.18, 0.05), darkAnodized);
      petal.position.set(Math.cos(a) * 0.44, 2.13, Math.sin(a) * 0.44);
      petal.rotation.y = -a + Math.PI / 2;
      petal.rotation.x = -0.3;
      docking.add(petal);
    }
    register(docking, [0, 1.55, 0]);

    // Crew Pressure Capsule with recessed cockpit windows & RCS thruster pods
    const capsule = new THREE.Group();
    const crewCone = new THREE.Mesh(
      new THREE.CylinderGeometry(0.48, 1.32, 1.55, 36),
      matteCeramic,
    );
    crewCone.position.y = 1.18;
    capsule.add(crewCone);

    // Dual cockpit windows
    const winMat = new THREE.MeshStandardMaterial({
      map: windowTex,
      metalness: 0.9,
      roughness: 0.12,
    });
    for (const wx of [-0.34, 0.34]) {
      const win = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.24, 0.08), winMat);
      win.position.set(wx, 1.36, 0.9);
      win.rotation.x = -0.46;
      win.rotation.y = wx > 0 ? 0.32 : -0.32;
      capsule.add(win);
    }

    // Dark accent abort thruster blisters around base rim
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      const pod = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.34, 0.18), titanium);
      pod.position.set(Math.cos(a) * 1.14, 0.65, Math.sin(a) * 1.14);
      pod.rotation.y = -a + Math.PI / 2;
      capsule.add(pod);
    }
    register(capsule, [0, 0.78, 0]);

    // Ablative heatshield dish
    const heatshield = new THREE.Mesh(
      new THREE.CylinderGeometry(1.36, 1.3, 0.22, 36),
      darkAnodized,
    );
    heatshield.position.y = 0.32;
    register(heatshield, [0, 0.16, 0]);

    // Internal Helium/Propellant spheres revealed when exploded!
    const tanks = new THREE.Group();
    const tankGeo = new THREE.SphereGeometry(0.38, 22, 22);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2;
      const tank = new THREE.Mesh(tankGeo, i % 2 === 0 ? brushedAluminum : copperCoilMat);
      tank.position.set(Math.cos(a) * 0.56, -0.58, Math.sin(a) * 0.56);
      tanks.add(tank);
    }
    register(tanks, [0, -0.35, 0]);

    // Service Module outer drum with MLI gold thermal band & white radiator ribs
    const serviceMod = new THREE.Group();
    const smBody = new THREE.Mesh(
      new THREE.CylinderGeometry(1.24, 1.18, 1.48, 36, 1, true),
      brushedAluminum,
    );
    (smBody.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide;
    smBody.position.y = -0.58;
    serviceMod.add(smBody);
    const goldBand = new THREE.Mesh(
      new THREE.CylinderGeometry(1.255, 1.24, 0.42, 36, 1, true),
      goldFoilMat,
    );
    goldBand.position.y = -0.18;
    serviceMod.add(goldBand);
    register(serviceMod, [0, -0.78, 0]);

    // Main regenerative engine nozzle bell
    const nozzleGroup = new THREE.Group();
    const nozzle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.62, 0.86, 28, 1, true),
      titanium,
    );
    (nozzle.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide;
    nozzle.position.y = -1.72;
    nozzleGroup.add(nozzle);
    for (const ry of [-1.48, -1.72, -1.96]) {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.36 + Math.abs(ry + 1.38) * 0.36, 0.025, 10, 28),
        copperCoilMat,
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.y = ry;
      nozzleGroup.add(ring);
    }
    register(nozzleGroup, [0, -1.65, 0]);

    // 4 Deployed X-Wing Solar Arrays
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      const wing = new THREE.Group();
      const panel = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.56, 0.035), solarMat);
      panel.position.set(Math.cos(a) * 2.15, -0.62, Math.sin(a) * 2.15);
      panel.rotation.y = -a;
      panel.rotation.x = 0.25;
      wing.add(panel);
      const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.55, 8), brushedAluminum);
      strut.rotation.z = Math.PI / 2;
      strut.rotation.y = -a;
      strut.position.set(Math.cos(a) * 1.38, -0.62, Math.sin(a) * 1.38);
      wing.add(strut);
      register(wing, [Math.cos(a) * 1.15, -0.78, Math.sin(a) * 1.15]);
    }
  }

  let currentExplode = 0;
  let targetExplode = 0;
  const _target = new THREE.Vector3();

  return {
    group,
    setExplode: (amount: number) => {
      targetExplode = THREE.MathUtils.clamp(amount, 0, 1);
    },
    update: (delta: number, elapsed: number) => {
      currentExplode = THREE.MathUtils.damp(currentExplode, targetExplode, 6.5, delta);
      guideMat.opacity = currentExplode * 0.42;

      for (let i = 0; i < explodables.length; i++) {
        const obj = explodables[i];
        const base = obj.userData.basePos as THREE.Vector3;
        const off = obj.userData.explodeOffset as THREE.Vector3;
        _target.copy(base).addScaledVector(off, currentExplode);
        obj.position.copy(_target);
      }
      if (spinTarget && id === 'thruster') {
        spinTarget.rotation.z = elapsed * 0.35;
      }
      if (spinTarget && id === 'solar') {
        spinTarget.rotation.x = Math.sin(elapsed * 0.3) * 0.14;
      }
      if (plumeInner) {
        (plumeInner.material as THREE.MeshBasicMaterial).opacity =
          0.25 + Math.sin(elapsed * 7.5) * 0.06;
      }
      if (plumeOuter) {
        (plumeOuter.material as THREE.MeshBasicMaterial).opacity =
          0.14 + Math.sin(elapsed * 5.2 + 1.1) * 0.04;
      }
      group.children.forEach((child) => {
        if (child.userData.isIonStream) {
          const pts = child as THREE.Points;
          const attr = pts.geometry.getAttribute('position') as THREE.BufferAttribute;
          const arr = attr.array as Float32Array;
          for (let i = 0; i < arr.length; i += 3) {
            arr[i + 2] += delta * 3.1;
            if (arr[i + 2] > 4.2) arr[i + 2] = 0.6;
          }
          attr.needsUpdate = true;
        }
      });
    },
    dispose: () => {
      disposables.forEach((t) => t.dispose());
    },
  };
}
