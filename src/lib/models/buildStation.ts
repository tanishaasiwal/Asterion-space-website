import * as THREE from 'three';
import {
  createCopperFoilTexture,
  createHullPanelTexture,
  createSolarPanelTexture,
} from '../proceduralTextures';

export interface StationAssembly {
  group: THREE.Group;
  raycastTargets: THREE.Object3D[];
  setHighlightedModule: (moduleId: string | null, selectedId: string | null) => void;
  update: (delta: number, elapsed: number, solarTrack?: boolean) => void;
  dispose: () => void;
}

export function buildStation(maxAnisotropy = 4): StationAssembly {
  const group = new THREE.Group();
  group.name = 'asterion_station';

  const hullTex = createHullPanelTexture(maxAnisotropy, 3, 2);
  const copperTex = createCopperFoilTexture(maxAnisotropy, 2, 2);
  const solarTex = createSolarPanelTexture(maxAnisotropy, 1, 3);

  // Authentic ISS/Gateway aerospace material palette
  const hullMat = new THREE.MeshStandardMaterial({
    color: 0xe6eaf0,
    map: hullTex.map,
    bumpMap: hullTex.bumpMap,
    bumpScale: 0.045,
    metalness: 0.28,
    roughness: 0.44,
  });

  const darkTitaniumMat = new THREE.MeshStandardMaterial({
    color: 0x262c34,
    metalness: 0.88,
    roughness: 0.3,
  });

  const copperFoilMat = new THREE.MeshStandardMaterial({
    color: 0xbac4cf,
    map: copperTex.map,
    bumpMap: copperTex.bumpMap,
    bumpScale: 0.04,
    metalness: 0.9,
    roughness: 0.24,
  });

  const radiatorMat = new THREE.MeshStandardMaterial({
    color: 0xf1f4f8,
    metalness: 0.12,
    roughness: 0.72,
    side: THREE.DoubleSide,
  });

  const solarMat = new THREE.MeshStandardMaterial({
    color: 0x3b689c,
    map: solarTex,
    metalness: 0.72,
    roughness: 0.22,
    emissive: new THREE.Color('#071222'),
    emissiveIntensity: 0.25,
    side: THREE.DoubleSide,
  });

  const windowGlowMat = new THREE.MeshStandardMaterial({
    color: 0xeaf4ff,
    emissive: new THREE.Color('#8ab8e6'),
    emissiveIntensity: 1.05,
    roughness: 0.12,
    metalness: 0.1,
  });

  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x0f1a28,
    metalness: 0.25,
    roughness: 0.06,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
  });

  const trussMat = new THREE.MeshStandardMaterial({
    color: 0x6f7a87,
    metalness: 0.86,
    roughness: 0.32,
  });

  const highlightMats = new Map<string, THREE.MeshStandardMaterial[]>();
  const registerHighlightable = (moduleId: string, obj: THREE.Object3D) => {
    const list: THREE.MeshStandardMaterial[] = [];
    obj.traverse((child) => {
      const m = child as THREE.Mesh;
      if (m.isMesh && m.material instanceof THREE.MeshStandardMaterial) {
        if (m.material === windowGlowMat || m.material === glassMat) return;
        const cloned = m.material.clone();
        cloned.userData.origEmissive = cloned.emissive.getHex();
        cloned.userData.origEmissiveIntensity = cloned.emissiveIntensity;
        m.material = cloned;
        list.push(cloned);
      }
      child.userData.moduleId = moduleId;
    });
    highlightMats.set(moduleId, list);
  };

  const raycastTargets: THREE.Object3D[] = [];
  const addProxyBox = (moduleId: string, size: [number, number, number], pos: [number, number, number], parent: THREE.Object3D) => {
    const proxy = new THREE.Mesh(
      new THREE.BoxGeometry(size[0], size[1], size[2]),
      new THREE.MeshBasicMaterial({ visible: false }),
    );
    proxy.position.set(pos[0], pos[1], pos[2]);
    proxy.userData.moduleId = moduleId;
    parent.add(proxy);
    raycastTargets.push(proxy);
  };

  // Helper to build a detailed pressurized cylinder module with rings & end cones
  const buildCylinderModule = (radius: number, length: number, axis: 'x' | 'z' = 'z', accentCopper = false): THREE.Group => {
    const mod = new THREE.Group();
    const cylGeo = new THREE.CylinderGeometry(radius, radius, length, 32);
    const body = new THREE.Mesh(cylGeo, accentCopper ? copperFoilMat : hullMat);
    if (axis === 'z') body.rotation.x = Math.PI / 2;
    else body.rotation.z = Math.PI / 2;
    body.castShadow = true;
    body.receiveShadow = true;
    mod.add(body);

    // Tapered end cones
    const coneGeo = new THREE.CylinderGeometry(radius * 0.56, radius, radius * 0.55, 24);
    for (const s of [-1, 1]) {
      const cone = new THREE.Mesh(coneGeo, darkTitaniumMat);
      if (axis === 'z') {
        cone.rotation.x = s > 0 ? Math.PI / 2 : -Math.PI / 2;
        cone.position.z = s * (length / 2 + radius * 0.27);
      } else {
        cone.rotation.z = s > 0 ? -Math.PI / 2 : Math.PI / 2;
        cone.position.x = s * (length / 2 + radius * 0.27);
      }
      mod.add(cone);
    }

    // Structural reinforcement rings & copper thermal bands
    const ringCount = Math.max(2, Math.floor(length / 1.4));
    const ringGeo = new THREE.TorusGeometry(radius + 0.03, 0.055, 10, 32);
    for (let i = 0; i < ringCount; i++) {
      const t = ringCount === 1 ? 0 : (i / (ringCount - 1) - 0.5) * (length * 0.82);
      const ring = new THREE.Mesh(ringGeo, i % 2 === 0 ? darkTitaniumMat : copperFoilMat);
      if (axis === 'z') ring.position.z = t;
      else {
        ring.rotation.y = Math.PI / 2;
        ring.position.x = t;
      }
      mod.add(ring);
    }

    // Subtle warm viewport strips
    const winGeo = new THREE.BoxGeometry(0.18, 0.09, 0.06);
    for (const side of [-1, 1]) {
      for (const offset of [-length * 0.22, length * 0.22]) {
        const win = new THREE.Mesh(winGeo, windowGlowMat);
        if (axis === 'z') {
          win.position.set(side * (radius + 0.01), 0.12, offset);
          win.rotation.y = Math.PI / 2;
        } else {
          win.position.set(offset, 0.15, side * (radius + 0.01));
        }
        mod.add(win);
      }
    }

    return mod;
  };

  // 1. Core Habitat Cylinder (AST-01)
  const coreGroup = new THREE.Group();
  coreGroup.name = 'core_habitat';
  const mainHab = buildCylinderModule(0.92, 4.4, 'z', false);
  coreGroup.add(mainHab);
  // Central Harmony spherical node
  const nodeGeo = new THREE.CylinderGeometry(1.06, 1.06, 1.5, 24);
  const harmonyNode = new THREE.Mesh(nodeGeo, darkTitaniumMat);
  harmonyNode.rotation.x = Math.PI / 2;
  harmonyNode.position.z = 0.0;
  coreGroup.add(harmonyNode);
  const thermalSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.96, 0.96, 1.15, 28), copperFoilMat);
  thermalSleeve.rotation.x = Math.PI / 2;
  thermalSleeve.position.z = -1.65;
  coreGroup.add(thermalSleeve);
  // Aft small docking adapter
  const aftAdapter = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.56, 0.85, 20), darkTitaniumMat);
  aftAdapter.rotation.x = Math.PI / 2;
  aftAdapter.position.z = -2.95;
  coreGroup.add(aftAdapter);
  registerHighlightable('core-habitat', coreGroup);
  addProxyBox('core-habitat', [2.2, 2.2, 5.2], [0, 0, -0.3], coreGroup);
  group.add(coreGroup);

  // 2. Port Science Laboratory (AST-02)
  const scienceGroup = new THREE.Group();
  scienceGroup.position.set(-2.95, 0, 0);
  const sciCyl = buildCylinderModule(0.76, 3.3, 'x', false);
  scienceGroup.add(sciCyl);
  // Exterior payload blister rack
  const payloadBox = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.55, 0.65), darkTitaniumMat);
  payloadBox.position.set(-0.5, 0.86, 0);
  scienceGroup.add(payloadBox);
  const payloadCap = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.14, 0.52), copperFoilMat);
  payloadCap.position.set(-0.5, 1.16, 0);
  scienceGroup.add(payloadCap);
  registerHighlightable('science-lab', scienceGroup);
  addProxyBox('science-lab', [4.1, 2.1, 2.0], [0, 0.1, 0], scienceGroup);
  group.add(scienceGroup);

  // 3. Starboard Botanical Biosystem Bay (AST-03)
  const bioGroup = new THREE.Group();
  bioGroup.position.set(2.95, 0, 0);
  const bioCyl = buildCylinderModule(0.76, 3.2, 'x', true);
  bioGroup.add(bioCyl);
  // Illuminated skylight strip along top
  const skylight = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.12, 0.34), windowGlowMat);
  skylight.position.set(0, 0.77, 0);
  bioGroup.add(skylight);
  registerHighlightable('botanical-bay', bioGroup);
  addProxyBox('botanical-bay', [4.0, 2.0, 2.0], [0, 0, 0], bioGroup);
  group.add(bioGroup);

  // 4. Meridian Observation Cupola (AST-04) — nadir side
  const cupolaGroup = new THREE.Group();
  cupolaGroup.position.set(0, -1.32, 0);
  const cupolaBase = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.56, 0.52, 8), darkTitaniumMat);
  cupolaGroup.add(cupolaBase);
  const cupolaDome = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.38, 0.32, 7), glassMat);
  cupolaDome.position.y = -0.32;
  cupolaGroup.add(cupolaDome);
  const cupolaRing = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.045, 8, 7), copperFoilMat);
  cupolaRing.rotation.x = Math.PI / 2;
  cupolaRing.position.y = -0.48;
  cupolaGroup.add(cupolaRing);
  const nadirGlow = new THREE.Mesh(new THREE.CircleGeometry(0.32, 16), windowGlowMat);
  nadirGlow.rotation.x = Math.PI / 2;
  nadirGlow.position.y = -0.46;
  cupolaGroup.add(nadirGlow);
  registerHighlightable('cupola', cupolaGroup);
  addProxyBox('cupola', [1.7, 1.3, 1.7], [0, -0.15, 0], cupolaGroup);
  group.add(cupolaGroup);

  // 5. Forward Docking Port Alpha (AST-05)
  const dockGroup = new THREE.Group();
  dockGroup.position.set(0, 0, 2.95);
  const dockTunnel = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.62, 0.9, 24), darkTitaniumMat);
  dockTunnel.rotation.x = Math.PI / 2;
  dockGroup.add(dockTunnel);
  const dockCollar = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.075, 12, 24), copperFoilMat);
  dockCollar.position.z = 0.45;
  dockGroup.add(dockCollar);
  // Three capture petals
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const petal = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.24, 0.12), hullMat);
    petal.position.set(Math.cos(a) * 0.52, Math.sin(a) * 0.52, 0.54);
    petal.rotation.z = a;
    dockGroup.add(petal);
  }
  const beaconMat = new THREE.MeshBasicMaterial({ color: 0xdcebff });
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 12), beaconMat);
  beacon.position.set(0, 0.68, 0.42);
  dockGroup.add(beacon);
  registerHighlightable('docking-node', dockGroup);
  addProxyBox('docking-node', [1.6, 1.6, 1.4], [0, 0, 0.2], dockGroup);
  group.add(dockGroup);

  // Backbone Integrated Truss spanning port-to-starboard behind core
  const trussZ = -1.45;
  const trussY = 1.05;
  const trussSpan = 16.4;
  const trussGroup = new THREE.Group();
  trussGroup.position.set(0, trussY, trussZ);

  // 4 longitudinal chord rails
  const railGeo = new THREE.CylinderGeometry(0.048, 0.048, trussSpan, 8);
  railGeo.rotateZ(Math.PI / 2);
  for (const dy of [-0.32, 0.32]) {
    for (const dz of [-0.32, 0.32]) {
      const rail = new THREE.Mesh(railGeo, trussMat);
      rail.position.set(0, dy, dz);
      trussGroup.add(rail);
    }
  }

  // Instanced diagonal & vertical cross-bracing struts
  const strutGeo = new THREE.BoxGeometry(0.04, 0.68, 0.04);
  const segCount = 24;
  const instCount = segCount * 2;
  const struts = new THREE.InstancedMesh(strutGeo, trussMat, instCount);
  const dummy = new THREE.Object3D();
  let sIdx = 0;
  for (let i = 0; i < segCount; i++) {
    const x = -trussSpan / 2 + (i / (segCount - 1)) * trussSpan;
    dummy.position.set(x, 0, 0.32);
    dummy.rotation.set(0, 0, i % 2 === 0 ? 0.45 : -0.45);
    dummy.updateMatrix();
    struts.setMatrixAt(sIdx++, dummy.matrix);

    dummy.position.set(x, 0, -0.32);
    dummy.rotation.set(0, 0, i % 2 === 0 ? -0.45 : 0.45);
    dummy.updateMatrix();
    struts.setMatrixAt(sIdx++, dummy.matrix);
  }
  struts.computeBoundingSphere();
  trussGroup.add(struts);

  // Vertical pylons connecting truss to Core Habitat
  for (const x of [-0.65, 0.65]) {
    const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.15, 0.24), darkTitaniumMat);
    pylon.position.set(x, -0.58, 0.3);
    trussGroup.add(pylon);
  }
  group.add(trussGroup);

  // Thermal Radiator Wings (matte white panels extending aft from truss)
  for (const side of [-1, 1]) {
    const radGroup = new THREE.Group();
    radGroup.position.set(side * 2.8, trussY, trussZ - 0.55);
    for (let j = 0; j < 2; j++) {
      const panel = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.045, 2.8), radiatorMat);
      panel.position.set(side * j * 1.32, 0, -1.65);
      radGroup.add(panel);
      // Spine bar
      const spine = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.09, 2.9), darkTitaniumMat);
      spine.position.set(side * j * 1.32, 0, -1.65);
      radGroup.add(spine);
    }
    group.add(radGroup);
  }

  // Helper for massive dual-wing solar arrays on alpha rotary joints
  const solarPivots: THREE.Group[] = [];
  const buildSolarArray = (side: -1 | 1, moduleId: string) => {
    const root = new THREE.Group();
    root.position.set(side * 7.6, trussY, trussZ);

    // Alpha rotary joint drum
    const gimbal = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.72, 20), copperFoilMat);
    gimbal.rotation.z = Math.PI / 2;
    root.add(gimbal);

    const pivot = new THREE.Group();
    pivot.rotation.x = 0.32;
    solarPivots.push(pivot);

    // Twin wings extending +Y and -Y
    for (const wy of [-1, 1]) {
      // Mast spar
      const mast = new THREE.Mesh(new THREE.BoxGeometry(0.14, 5.1, 0.14), trussMat);
      mast.position.set(side * 0.45, wy * 2.95, 0);
      pivot.add(mast);

      // Pair of wide solar blankets flanking each mast
      for (const bx of [-1.05, 1.05]) {
        const wing = new THREE.Mesh(new THREE.BoxGeometry(1.85, 4.7, 0.035), solarMat);
        wing.position.set(side * 0.45 + bx, wy * 2.95, 0);
        pivot.add(wing);

        // Edge frame bar
        const tipBar = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.1, 0.09), darkTitaniumMat);
        tipBar.position.set(side * 0.45 + bx, wy * 5.32, 0);
        pivot.add(tipBar);
      }
    }

    root.add(pivot);
    registerHighlightable(moduleId, root);
    addProxyBox(moduleId, [4.6, 11.2, 1.8], [side * 0.45, 0, 0], root);
    group.add(root);
  };

  buildSolarArray(-1, 'solar-port'); // AST-06
  buildSolarArray(1, 'solar-starboard'); // AST-07

  // 8. Dorsal Telemetry & Optical Comms Mast (AST-08)
  const commsGroup = new THREE.Group();
  commsGroup.position.set(0, trussY + 0.38, trussZ);
  const mastPole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.16, 1.8, 16), darkTitaniumMat);
  mastPole.position.y = 0.9;
  commsGroup.add(mastPole);

  // Parabolic Ka-band dish via LatheGeometry
  const dishPoints: THREE.Vector2[] = [];
  for (let i = 0; i <= 10; i++) {
    const t = i / 10;
    dishPoints.push(new THREE.Vector2(t * 0.72, t * t * 0.24));
  }
  const dishGeo = new THREE.LatheGeometry(dishPoints, 28);
  const dishMat = new THREE.MeshStandardMaterial({
    color: 0xcdd7e3,
    metalness: 0.82,
    roughness: 0.22,
    side: THREE.DoubleSide,
  });
  const dish = new THREE.Mesh(dishGeo, dishMat);
  dish.position.set(0.32, 1.68, 0.22);
  dish.rotation.x = Math.PI * 0.32;
  dish.rotation.z = -0.3;
  commsGroup.add(dish);

  // Feedhorn inside dish
  const feed = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, 0.42, 10), darkTitaniumMat);
  feed.position.set(0.38, 1.82, 0.38);
  feed.rotation.x = Math.PI * 0.32;
  commsGroup.add(feed);

  // Optical laser relay pod
  const laserPod = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.34, 0.56), copperFoilMat);
  laserPod.position.set(-0.28, 1.52, -0.05);
  commsGroup.add(laserPod);

  registerHighlightable('comms-array', commsGroup);
  addProxyBox('comms-array', [2.1, 2.4, 1.8], [0.1, 1.2, 0.1], commsGroup);
  group.add(commsGroup);

  // 9. Docked Vesta Crew Capsule hovering/berthed at Forward Docking Port Alpha
  const capsuleGroup = new THREE.Group();
  capsuleGroup.position.set(0, 0, 4.45);
  const capNose = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.76, 0.92, 24), radiatorMat);
  capNose.rotation.x = -Math.PI / 2;
  capsuleGroup.add(capNose);
  const capHeat = new THREE.Mesh(new THREE.CylinderGeometry(0.79, 0.79, 0.14, 24), darkTitaniumMat);
  capHeat.rotation.x = Math.PI / 2;
  capHeat.position.z = 0.5;
  capsuleGroup.add(capHeat);
  const capService = new THREE.Mesh(new THREE.CylinderGeometry(0.74, 0.7, 0.95, 24), copperFoilMat);
  capService.rotation.x = Math.PI / 2;
  capService.position.z = 1.05;
  capsuleGroup.add(capService);
  const capThrusterGlow = new THREE.Mesh(
    new THREE.CircleGeometry(0.22, 16),
    new THREE.MeshBasicMaterial({ color: 0x7cc4ff, transparent: true, opacity: 0.55 }),
  );
  capThrusterGlow.position.z = 1.54;
  capsuleGroup.add(capThrusterGlow);
  for (const side of [-1, 1]) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.03, 0.42), solarMat);
    fin.position.set(side * 1.26, 0, 1.05);
    capsuleGroup.add(fin);
  }
  // RCS micro-thruster vapor cones pulsing gently for station-keeping realism
  const rcsCones: THREE.Mesh[] = [];
  const rcsGeo = new THREE.ConeGeometry(0.09, 0.52, 10, 1, true);
  for (const side of [-1, 1]) {
    const rcsMat = new THREE.MeshBasicMaterial({
      color: 0xdceeff,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const cone = new THREE.Mesh(rcsGeo, rcsMat);
    cone.position.set(side * 0.96, 0.14, 0.98);
    cone.rotation.z = side > 0 ? -Math.PI / 2 : Math.PI / 2;
    capsuleGroup.add(cone);
    rcsCones.push(cone);
  }
  const capWin = new THREE.Mesh(new THREE.CircleGeometry(0.11, 12), windowGlowMat);
  capWin.position.set(0, 0.58, 0.05);
  capWin.rotation.x = -Math.PI * 0.35;
  capsuleGroup.add(capWin);
  group.add(capsuleGroup);

  // 10. Slowly Rotating Centrifuge Microgravity Habitat Ring around aft spine
  const centrifugeGroup = new THREE.Group();
  centrifugeGroup.name = 'centrifuge_ring';
  centrifugeGroup.position.set(0, 0, -2.05);
  const ringRadius = 2.65;
  const ringTube = new THREE.Mesh(
    new THREE.TorusGeometry(ringRadius, 0.24, 18, 64),
    hullMat,
  );
  ringTube.castShadow = true;
  ringTube.receiveShadow = true;
  centrifugeGroup.add(ringTube);

  // Outer titanium reinforcement band & recessed ring viewports
  const outerBand = new THREE.Mesh(
    new THREE.TorusGeometry(ringRadius + 0.23, 0.04, 10, 64),
    darkTitaniumMat,
  );
  centrifugeGroup.add(outerBand);
  const innerBand = new THREE.Mesh(
    new THREE.TorusGeometry(ringRadius - 0.23, 0.035, 10, 64),
    copperFoilMat,
  );
  centrifugeGroup.add(innerBand);

  const spokeGeo = new THREE.CylinderGeometry(0.11, 0.13, ringRadius - 0.85, 12);
  const podWinGeo = new THREE.BoxGeometry(0.16, 0.06, 0.05);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const spoke = new THREE.Mesh(spokeGeo, darkTitaniumMat);
    const midR = 0.85 + (ringRadius - 0.85) * 0.5;
    spoke.position.set(Math.cos(a) * midR, Math.sin(a) * midR, 0);
    spoke.rotation.z = a - Math.PI / 2;
    centrifugeGroup.add(spoke);
  }
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const win = new THREE.Mesh(podWinGeo, windowGlowMat);
    win.position.set(Math.cos(a) * ringRadius, Math.sin(a) * ringRadius, 0.25);
    win.rotation.z = a + Math.PI / 2;
    centrifugeGroup.add(win);
  }
  group.add(centrifugeGroup);

  // 11. External High-Pressure Oxygen/Nitrogen Spheres flanking Core Habitat
  const tankGeo = new THREE.SphereGeometry(0.32, 18, 18);
  for (const tx of [-1.05, 1.05]) {
    for (const tz of [-1.15, -1.95]) {
      const tank = new THREE.Mesh(tankGeo, tx < 0 ? radiatorMat : darkTitaniumMat);
      tank.position.set(tx, -0.58, tz);
      group.add(tank);
    }
  }

  // 12. Articulated Sentinel Robotic Arm mounted along Starboard Truss
  const armBase = new THREE.Group();
  armBase.position.set(4.1, trussY + 0.34, trussZ + 0.38);
  const armJoint = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.34, 14), copperFoilMat);
  armBase.add(armJoint);
  const armPivot = new THREE.Group();
  armPivot.position.y = 0.2;
  const boom1 = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 2.2, 10), radiatorMat);
  boom1.position.set(0.75, 0.72, 0.1);
  boom1.rotation.z = -0.82;
  armPivot.add(boom1);
  const elbowBall = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 12), copperFoilMat);
  elbowBall.position.set(1.52, 1.44, 0.1);
  armPivot.add(elbowBall);
  const boom2 = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 1.9, 10), radiatorMat);
  boom2.position.set(2.15, 0.85, 0.3);
  boom2.rotation.z = 0.65;
  armPivot.add(boom2);
  armBase.add(armPivot);
  group.add(armBase);

  // Physical hull navigation strobes (crisp cool white / ice-blue anti-collision beacons)
  const strobeMat = new THREE.MeshBasicMaterial({ color: 0xe6f2ff });
  const strobePositions: [number, number, number][] = [
    [-9.4, trussY + 0.35, trussZ],
    [9.4, trussY + 0.35, trussZ],
    [0, -1.9, 0],
    [0, trussY + 2.2, trussZ],
  ];
  const strobes: THREE.Mesh[] = strobePositions.map(([x, y, z]) => {
    const s = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 10), strobeMat.clone());
    s.position.set(x, y, z);
    group.add(s);
    return s;
  });

  const highlightColor = new THREE.Color('#5B9BD5');
  const selectedColor = new THREE.Color('#BBD4EC');

  const setHighlightedModule = (hoveredId: string | null, selectedId: string | null) => {
    highlightMats.forEach((mats, moduleId) => {
      const isSelected = moduleId === selectedId;
      const isHovered = moduleId === hoveredId;
      for (const m of mats) {
        if (isSelected) {
          m.emissive.copy(selectedColor);
          m.emissiveIntensity = 0.24;
        } else if (isHovered) {
          m.emissive.copy(highlightColor);
          m.emissiveIntensity = 0.2;
        } else {
          m.emissive.setHex(m.userData.origEmissive as number);
          m.emissiveIntensity = m.userData.origEmissiveIntensity as number;
        }
      }
    });
  };

  return {
    group,
    raycastTargets,
    setHighlightedModule,
    update: (_delta: number, elapsed: number, solarTrack = true) => {
      if (solarTrack) {
        const angle = 0.32 + Math.sin(elapsed * 0.16) * 0.2;
        for (const p of solarPivots) {
          p.rotation.x = angle;
        }
      }
      // Smooth continuous centrifuge gravity ring rotation
      centrifugeGroup.rotation.z = elapsed * 0.22;
      dish.rotation.y = Math.sin(elapsed * 0.25) * 0.18;
      armPivot.rotation.y = Math.sin(elapsed * 0.2) * 0.28;
      // Subtle micro-docking drift + RCS puffs
      capsuleGroup.position.y = Math.sin(elapsed * 0.45) * 0.032;
      capsuleGroup.position.z = 4.48 + Math.sin(elapsed * 0.28) * 0.04;
      rcsCones.forEach((cone, idx) => {
        const cycle = (elapsed * 0.35 + idx * 0.5) % 1;
        const puff = cycle < 0.08 ? Math.sin((cycle / 0.08) * Math.PI) : 0;
        (cone.material as THREE.MeshBasicMaterial).opacity = puff * 0.42;
        cone.scale.setScalar(0.6 + puff * 0.65);
      });
      strobes.forEach((s, i) => {
        const pulse = Math.pow(Math.max(0, Math.sin(elapsed * 2.1 + i * 1.45)), 16);
        s.scale.setScalar(0.6 + pulse * 1.05);
      });
    },
    dispose: () => {},
  };
}
