import * as THREE from 'three';
import type { BottleStyleKey } from '../data/bottleImages';

export interface BottleMaterials {
  goldMat: THREE.MeshPhysicalMaterial;
  brushedGoldMat: THREE.MeshPhysicalMaterial;
  pearlFinialMat: THREE.MeshPhysicalMaterial;
  obsidianCapMat: THREE.MeshPhysicalMaterial;
  smokedGlassMat: THREE.MeshPhysicalMaterial;
  crystalStopperMat: THREE.MeshPhysicalMaterial;
  glassMat: THREE.MeshPhysicalMaterial;
  puntMat: THREE.MeshPhysicalMaterial;
  liquidMat: THREE.MeshPhysicalMaterial;
  labelTexture: THREE.CanvasTexture;
  stripTex: THREE.CanvasTexture;
  labelSheenTex: THREE.CanvasTexture;
}

export interface BuiltBottleRig {
  style: BottleStyleKey;
  labelTheme: 'obsidian' | 'ivory';
  bodyGroup: THREE.Group;
  collarGroup: THREE.Group;
  atomizerGroup: THREE.Group;
  capGroup: THREE.Group;
  collarBaseY: number;
  atomizerBaseY: number;
  capBaseY: number;
  labelSheenMesh: THREE.Mesh;
  labelSheenMat: THREE.MeshBasicMaterial;
  leftSpecMesh: THREE.Mesh;
  leftSpecMat: THREE.MeshBasicMaterial;
  rightSpecMesh: THREE.Mesh;
  rightSpecMat: THREE.MeshBasicMaterial;
  disposables: Array<{ dispose: () => void }>;
}

/**
 * Remaps ShapeGeometry or ExtrudeGeometry UVs cleanly into [0, 1] x [0, 1]
 * so the CanvasTexture logo renders centered and crisp on any shaped plaque.
 */
function normalizeUVs(geo: THREE.BufferGeometry): THREE.BufferGeometry {
  geo.computeBoundingBox();
  const box = geo.boundingBox;
  if (!box) return geo;
  const sizeX = Math.max(box.max.x - box.min.x, 1e-5);
  const sizeY = Math.max(box.max.y - box.min.y, 1e-5);
  const pos = geo.attributes.position;
  const uv = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    uv[i * 2] = (pos.getX(i) - box.min.x) / sizeX;
    uv[i * 2 + 1] = (pos.getY(i) - box.min.y) / sizeY;
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return geo;
}

function centerExtrudeZ(geo: THREE.ExtrudeGeometry, zDepth?: number): THREE.ExtrudeGeometry {
  geo.computeBoundingBox();
  if (geo.boundingBox) {
    const cz = (geo.boundingBox.min.z + geo.boundingBox.max.z) * 0.5;
    geo.translate(0, 0, -cz);
  }
  void zDepth;
  return geo;
}

function addDipTube(
  group: THREE.Group,
  disposables: Array<{ dispose: () => void }>,
  topY: number,
  bottomY: number,
  curveX = 0.08
) {
  const midY = (topY + bottomY) * 0.5;
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, topY, 0),
    new THREE.Vector3(curveX * 0.15, midY + (topY - bottomY) * 0.18, 0.01),
    new THREE.Vector3(curveX * 0.65, midY - (topY - bottomY) * 0.2, 0.03),
    new THREE.Vector3(curveX, bottomY, 0.04),
  ]);
  const tubeGeo = new THREE.TubeGeometry(curve, 22, 0.013, 10, false);
  const tubeMat = new THREE.MeshPhysicalMaterial({
    color: 0xfaf0d7,
    roughness: 0.25,
    metalness: 0.45,
    transparent: true,
    opacity: 0.55,
  });
  const tubeMesh = new THREE.Mesh(tubeGeo, tubeMat);
  tubeMesh.renderOrder = 2;
  group.add(tubeMesh);
  disposables.push(tubeGeo, tubeMat);
}

function addAtomizer(
  mats: BottleMaterials,
  disposables: Array<{ dispose: () => void }>,
  scale = 1.0
): THREE.Group {
  const g = new THREE.Group();
  const atomGeo = new THREE.CylinderGeometry(0.155 * scale, 0.17 * scale, 0.22 * scale, 32);
  const atomMesh = new THREE.Mesh(atomGeo, mats.brushedGoldMat);
  atomMesh.position.y = 0.11 * scale;
  g.add(atomMesh);

  const nozzleRimGeo = new THREE.CylinderGeometry(0.035 * scale, 0.035 * scale, 0.02 * scale, 18);
  const nozzleRim = new THREE.Mesh(nozzleRimGeo, mats.goldMat);
  nozzleRim.rotation.x = Math.PI / 2;
  nozzleRim.position.set(0, 0.14 * scale, 0.155 * scale);
  g.add(nozzleRim);

  const nozzleDotGeo = new THREE.CylinderGeometry(0.015 * scale, 0.015 * scale, 0.024 * scale, 14);
  const nozzleDotMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.72 });
  const nozzleDot = new THREE.Mesh(nozzleDotGeo, nozzleDotMat);
  nozzleDot.rotation.x = Math.PI / 2;
  nozzleDot.position.set(0, 0.14 * scale, 0.158 * scale);
  g.add(nozzleDot);

  disposables.push(atomGeo, nozzleRimGeo, nozzleDotGeo, nozzleDotMat);
  return g;
}

function createSpecStrips(
  bodyGroup: THREE.Group,
  mats: BottleMaterials,
  disposables: Array<{ dispose: () => void }>,
  leftPos: [number, number, number],
  rightPos: [number, number, number],
  width: number,
  height: number,
  leftRotZ = 0,
  rightRotZ = 0
) {
  const specGeo = new THREE.PlaneGeometry(width, height);
  const leftSpecMat = new THREE.MeshBasicMaterial({
    map: mats.stripTex,
    color: 0xfff6dd,
    transparent: true,
    opacity: 0.3,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const leftSpecMesh = new THREE.Mesh(specGeo, leftSpecMat);
  leftSpecMesh.position.set(...leftPos);
  leftSpecMesh.rotation.z = leftRotZ;
  leftSpecMesh.renderOrder = 7;
  bodyGroup.add(leftSpecMesh);

  const rightSpecMat = new THREE.MeshBasicMaterial({
    map: mats.stripTex,
    color: 0xffebb8,
    transparent: true,
    opacity: 0.2,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const rightSpecMesh = new THREE.Mesh(specGeo, rightSpecMat);
  rightSpecMesh.scale.x = 0.7;
  rightSpecMesh.position.set(...rightPos);
  rightSpecMesh.rotation.z = rightRotZ;
  rightSpecMesh.renderOrder = 7;
  bodyGroup.add(rightSpecMesh);

  disposables.push(specGeo, leftSpecMat, rightSpecMat);
  return { leftSpecMesh, leftSpecMat, rightSpecMesh, rightSpecMat };
}

function createLabelMaterials(
  mats: BottleMaterials,
  disposables: Array<{ dispose: () => void }>
) {
  const labelBackingMat = new THREE.MeshPhysicalMaterial({
    color: 0xd4b36d,
    metalness: 0.96,
    roughness: 0.14,
    clearcoat: 0.65,
    clearcoatRoughness: 0.14,
    specularColor: new THREE.Color(0xfff2c2),
    specularIntensity: 1.0,
    envMapIntensity: 1.85,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const labelMat = new THREE.MeshStandardMaterial({
    map: mats.labelTexture,
    roughness: 0.48,
    metalness: 0.12,
    envMapIntensity: 1.25,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  const labelSheenMat = new THREE.MeshBasicMaterial({
    map: mats.labelSheenTex,
    transparent: true,
    opacity: 0.34,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -3,
    polygonOffsetUnits: -3,
  });
  disposables.push(labelBackingMat, labelMat, labelSheenMat);
  return { labelBackingMat, labelMat, labelSheenMat };
}

function makeArchedShape(w: number, h: number): THREE.Shape {
  const s = new THREE.Shape();
  const hw = w * 0.5;
  const hh = h * 0.5;
  const archBaseY = hh * 0.08;
  s.moveTo(-hw, -hh);
  s.lineTo(hw, -hh);
  s.lineTo(hw, archBaseY);
  s.absarc(0, archBaseY, hw, 0, Math.PI, false);
  s.closePath();
  return s;
}

function makeOctagonShape(w: number, h: number, cut: number): THREE.Shape {
  const s = new THREE.Shape();
  const hw = w * 0.5;
  const hh = h * 0.5;
  s.moveTo(-hw + cut, -hh);
  s.lineTo(hw - cut, -hh);
  s.lineTo(hw, -hh + cut);
  s.lineTo(hw, hh - cut);
  s.lineTo(hw - cut, hh);
  s.lineTo(-hw + cut, hh);
  s.lineTo(-hw, hh - cut);
  s.lineTo(-hw, -hh + cut);
  s.closePath();
  return s;
}

function makeTrapezoidShape(bottomW: number, topW: number, h: number): THREE.Shape {
  const s = new THREE.Shape();
  const bw = bottomW * 0.5;
  const tw = topW * 0.5;
  const hh = h * 0.5;
  s.moveTo(-bw, -hh);
  s.lineTo(bw, -hh);
  s.lineTo(tw, hh);
  s.lineTo(-tw, hh);
  s.closePath();
  return s;
}

// -----------------------------------------------------------------------------
// 1. REGAL — Baroque Curved Teardrop Amphora + Royal Crown Dome Cap
// -----------------------------------------------------------------------------
function buildRegalBottle(mats: BottleMaterials): BuiltBottleRig {
  const d: Array<{ dispose: () => void }> = [];
  const bodyGroup = new THREE.Group();

  // Stepped antique-gold pedestal foot
  const pedProfile = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.56, 0),
    new THREE.Vector2(0.54, 0.05),
    new THREE.Vector2(0.46, 0.1),
    new THREE.Vector2(0.39, 0.19),
    new THREE.Vector2(0.44, 0.25),
    new THREE.Vector2(0, 0.25),
  ];
  const pedGeo = new THREE.LatheGeometry(pedProfile, 48);
  const pedMesh = new THREE.Mesh(pedGeo, mats.brushedGoldMat);
  pedMesh.castShadow = true;
  bodyGroup.add(pedMesh);
  d.push(pedGeo);

  // Curved baroque amphora shield silhouette
  const makeAmphoraShape = (scale = 1.0) => {
    const s = new THREE.Shape();
    s.moveTo(-0.36 * scale, 0);
    s.bezierCurveTo(-0.74 * scale, 0.14 * scale, -0.84 * scale, 0.72 * scale, -0.78 * scale, 1.32 * scale);
    s.bezierCurveTo(-0.75 * scale, 1.48 * scale, -0.45 * scale, 1.56 * scale, -0.25 * scale, 1.72 * scale);
    s.lineTo(0.25 * scale, 1.72 * scale);
    s.bezierCurveTo(0.45 * scale, 1.56 * scale, 0.75 * scale, 1.48 * scale, 0.78 * scale, 1.32 * scale);
    s.bezierCurveTo(0.84 * scale, 0.72 * scale, 0.74 * scale, 0.14 * scale, 0.36 * scale, 0);
    s.closePath();
    return s;
  };

  const glassGeo = centerExtrudeZ(
    new THREE.ExtrudeGeometry(makeAmphoraShape(1), {
      depth: 0.62,
      bevelEnabled: true,
      bevelThickness: 0.16,
      bevelSize: 0.08,
      bevelSegments: 5,
      curveSegments: 24,
    })
  );
  const glassMesh = new THREE.Mesh(glassGeo, mats.glassMat);
  glassMesh.position.y = 0.23;
  glassMesh.renderOrder = 4;
  glassMesh.castShadow = true;
  bodyGroup.add(glassMesh);
  d.push(glassGeo);

  const liquidGeo = centerExtrudeZ(
    new THREE.ExtrudeGeometry(makeAmphoraShape(0.84), {
      depth: 0.44,
      bevelEnabled: true,
      bevelThickness: 0.1,
      bevelSize: 0.05,
      bevelSegments: 4,
      curveSegments: 20,
    })
  );
  const liquidMesh = new THREE.Mesh(liquidGeo, mats.liquidMat);
  liquidMesh.position.y = 0.32;
  liquidMesh.renderOrder = 1;
  bodyGroup.add(liquidMesh);
  d.push(liquidGeo);

  addDipTube(bodyGroup, d, 1.98, 0.36, 0.1);

  // Arched obsidian & gold crest label
  const { labelBackingMat, labelMat, labelSheenMat } = createLabelMaterials(mats, d);
  const backingGeo = new THREE.ShapeGeometry(makeArchedShape(0.98, 1.06), 28);
  const backingMesh = new THREE.Mesh(backingGeo, labelBackingMat);
  backingMesh.position.set(0, 1.04, 0.474);
  backingMesh.renderOrder = 5;
  bodyGroup.add(backingMesh);

  const faceGeo = normalizeUVs(new THREE.ShapeGeometry(makeArchedShape(0.92, 1.0), 28));
  const labelMesh = new THREE.Mesh(faceGeo, labelMat);
  labelMesh.position.set(0, 1.04, 0.478);
  labelMesh.renderOrder = 6;
  bodyGroup.add(labelMesh);

  const sheenGeo = normalizeUVs(new THREE.ShapeGeometry(makeArchedShape(0.92, 1.0), 28));
  const labelSheenMesh = new THREE.Mesh(sheenGeo, labelSheenMat);
  labelSheenMesh.position.set(0, 1.04, 0.482);
  labelSheenMesh.renderOrder = 8;
  bodyGroup.add(labelSheenMesh);
  d.push(backingGeo, faceGeo, sheenGeo);

  const specs = createSpecStrips(
    bodyGroup,
    mats,
    d,
    [-0.64, 1.06, 0.455],
    [0.64, 1.06, 0.455],
    0.1,
    1.22,
    0.08,
    -0.08
  );

  // Collar
  const collarBaseY = 1.96;
  const collarGroup = new THREE.Group();
  const collarProfile = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.32, 0),
    new THREE.Vector2(0.34, 0.04),
    new THREE.Vector2(0.28, 0.09),
    new THREE.Vector2(0.29, 0.2),
    new THREE.Vector2(0.32, 0.23),
    new THREE.Vector2(0, 0.23),
  ];
  const collarGeo = new THREE.LatheGeometry(collarProfile, 40);
  const collarMesh = new THREE.Mesh(collarGeo, mats.brushedGoldMat);
  collarMesh.castShadow = true;
  collarGroup.add(collarMesh);
  collarGroup.position.y = collarBaseY;
  bodyGroup.add(collarGroup);
  d.push(collarGeo);

  const atomizerBaseY = 2.16;
  const atomizerGroup = addAtomizer(mats, d, 0.96);
  atomizerGroup.position.y = atomizerBaseY;
  bodyGroup.add(atomizerGroup);

  // Ornate Sculpted Royal Crown Dome Cap + 12 Embossed Ribs + Pearl Lotus Finial
  const capBaseY = 2.17;
  const capGroup = new THREE.Group();
  const crownProfile = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.29, 0),
    new THREE.Vector2(0.31, 0.05),
    new THREE.Vector2(0.27, 0.1),
    new THREE.Vector2(0.42, 0.24),
    new THREE.Vector2(0.45, 0.36),
    new THREE.Vector2(0.39, 0.5),
    new THREE.Vector2(0.24, 0.6),
    new THREE.Vector2(0.09, 0.64),
    new THREE.Vector2(0, 0.64),
  ];
  const crownGeo = new THREE.LatheGeometry(crownProfile, 48);
  const crownMesh = new THREE.Mesh(crownGeo, mats.goldMat);
  crownMesh.castShadow = true;
  capGroup.add(crownMesh);

  // 12 sculpted vertical crown ribs (InstancedMesh)
  const ribGeo = new THREE.TorusGeometry(0.33, 0.026, 10, 28, Math.PI * 0.72);
  const ribs = new THREE.InstancedMesh(ribGeo, mats.brushedGoldMat, 12);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < 12; i++) {
    dummy.position.set(0, 0.34, 0);
    dummy.rotation.set(0, (i / 12) * Math.PI * 2, -Math.PI * 0.36);
    dummy.updateMatrix();
    ribs.setMatrixAt(i, dummy.matrix);
  }
  ribs.instanceMatrix.needsUpdate = true;
  ribs.computeBoundingSphere();
  capGroup.add(ribs);

  // Pearl lotus finial
  const lotusBaseGeo = new THREE.ConeGeometry(0.11, 0.1, 8);
  const lotusBase = new THREE.Mesh(lotusBaseGeo, mats.goldMat);
  lotusBase.rotation.x = Math.PI;
  lotusBase.position.y = 0.68;
  capGroup.add(lotusBase);

  const pearlGeo = new THREE.SphereGeometry(0.082, 24, 24);
  const pearl = new THREE.Mesh(pearlGeo, mats.pearlFinialMat);
  pearl.position.y = 0.76;
  capGroup.add(pearl);

  const collarBeltGeo = new THREE.TorusGeometry(0.295, 0.02, 12, 36);
  const collarBelt = new THREE.Mesh(collarBeltGeo, mats.goldMat);
  collarBelt.rotation.x = Math.PI / 2;
  collarBelt.position.y = 0.08;
  capGroup.add(collarBelt);

  capGroup.position.y = capBaseY;
  bodyGroup.add(capGroup);
  d.push(crownGeo, ribGeo, lotusBaseGeo, pearlGeo, collarBeltGeo);

  return {
    style: 'regal',
    labelTheme: 'obsidian',
    bodyGroup,
    collarGroup,
    atomizerGroup,
    capGroup,
    collarBaseY,
    atomizerBaseY,
    capBaseY,
    labelSheenMesh,
    labelSheenMat,
    ...specs,
    disposables: d,
  };
}

// -----------------------------------------------------------------------------
// 2. BLUSH — Couture Sunburst Fluted Medallion Orb + Faceted Diamond Crystal Ball
// -----------------------------------------------------------------------------
function buildBlushBottle(mats: BottleMaterials): BuiltBottleRig {
  const d: Array<{ dispose: () => void }> = [];
  const bodyGroup = new THREE.Group();

  // Low clear crystal foot resting flush on plinth
  const footGeo = new THREE.CylinderGeometry(0.56, 0.52, 0.18, 40);
  const footMesh = new THREE.Mesh(footGeo, mats.puntMat);
  footMesh.position.y = 0.09;
  footMesh.renderOrder = 2;
  footMesh.castShadow = true;
  bodyGroup.add(footMesh);
  d.push(footGeo);

  // Round flattened crystal orb flacon
  const orbCenterY = 1.02;
  const orbGeo = new THREE.CylinderGeometry(0.95, 0.95, 0.56, 56);
  orbGeo.rotateX(Math.PI / 2);
  const orbMesh = new THREE.Mesh(orbGeo, mats.glassMat);
  orbMesh.position.y = orbCenterY;
  orbMesh.renderOrder = 4;
  orbMesh.castShadow = true;
  bodyGroup.add(orbMesh);
  d.push(orbGeo);

  // Radiating sunburst fluted crystal ribs circling the rounded edge (1 InstancedMesh)
  const fluteGeo = new THREE.BoxGeometry(0.036, 0.24, 0.58);
  const flutes = new THREE.InstancedMesh(fluteGeo, mats.puntMat, 36);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * Math.PI * 2;
    dummy.position.set(Math.cos(a) * 0.87, orbCenterY + Math.sin(a) * 0.87, 0);
    dummy.rotation.set(0, 0, a + Math.PI / 2);
    dummy.updateMatrix();
    flutes.setMatrixAt(i, dummy.matrix);
  }
  flutes.instanceMatrix.needsUpdate = true;
  flutes.computeBoundingSphere();
  flutes.renderOrder = 3;
  bodyGroup.add(flutes);
  d.push(fluteGeo);

  // Outer crystal rim torus softening the orb
  const rimTorusGeo = new THREE.TorusGeometry(0.95, 0.06, 16, 56);
  const rimTorus = new THREE.Mesh(rimTorusGeo, mats.glassMat);
  rimTorus.position.set(0, orbCenterY, 0.25);
  rimTorus.renderOrder = 4;
  bodyGroup.add(rimTorus);
  const rimBack = new THREE.Mesh(rimTorusGeo, mats.glassMat);
  rimBack.position.set(0, orbCenterY, -0.25);
  rimBack.renderOrder = 4;
  bodyGroup.add(rimBack);
  d.push(rimTorusGeo);

  // Luminous blush liquid cylinder inside
  const liquidGeo = new THREE.CylinderGeometry(0.84, 0.84, 0.44, 48);
  liquidGeo.rotateX(Math.PI / 2);
  const liquidMesh = new THREE.Mesh(liquidGeo, mats.liquidMat);
  liquidMesh.position.y = orbCenterY;
  liquidMesh.renderOrder = 1;
  bodyGroup.add(liquidMesh);
  d.push(liquidGeo);

  addDipTube(bodyGroup, d, 1.98, 0.24, 0.07);

  // Circular ivory medallion label with thin gold ring
  const { labelBackingMat, labelMat, labelSheenMat } = createLabelMaterials(mats, d);
  const backingGeo = new THREE.CircleGeometry(0.59, 48);
  const backingMesh = new THREE.Mesh(backingGeo, labelBackingMat);
  backingMesh.position.set(0, orbCenterY, 0.312);
  backingMesh.renderOrder = 5;
  bodyGroup.add(backingMesh);

  const faceGeo = new THREE.CircleGeometry(0.565, 48);
  const labelMesh = new THREE.Mesh(faceGeo, labelMat);
  labelMesh.position.set(0, orbCenterY, 0.316);
  labelMesh.renderOrder = 6;
  bodyGroup.add(labelMesh);

  const sheenGeo = new THREE.CircleGeometry(0.565, 48);
  const labelSheenMesh = new THREE.Mesh(sheenGeo, labelSheenMat);
  labelSheenMesh.position.set(0, orbCenterY, 0.32);
  labelSheenMesh.renderOrder = 8;
  bodyGroup.add(labelSheenMesh);
  d.push(backingGeo, faceGeo, sheenGeo);

  const specs = createSpecStrips(
    bodyGroup,
    mats,
    d,
    [-0.72, orbCenterY, 0.318],
    [0.72, orbCenterY, 0.318],
    0.09,
    0.92,
    0.18,
    -0.18
  );

  // Ribbed champagne-gold neck collar
  const collarBaseY = 1.94;
  const collarGroup = new THREE.Group();
  const neckGeo = new THREE.CylinderGeometry(0.24, 0.255, 0.28, 36);
  collarGroup.add(new THREE.Mesh(neckGeo, mats.brushedGoldMat));
  collarGroup.children[0].position.y = 0.14;
  for (let i = 0; i < 4; i++) {
    const ringGeo = new THREE.TorusGeometry(0.252, 0.014, 10, 36);
    const ring = new THREE.Mesh(ringGeo, mats.goldMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.05 + i * 0.062;
    collarGroup.add(ring);
    d.push(ringGeo);
  }
  collarGroup.position.y = collarBaseY;
  bodyGroup.add(collarGroup);
  d.push(neckGeo);

  const atomizerBaseY = 2.18;
  const atomizerGroup = addAtomizer(mats, d, 0.9);
  atomizerGroup.position.y = atomizerBaseY;
  bodyGroup.add(atomizerGroup);

  // Oversized faceted diamond-cut crystal sphere stopper
  const capBaseY = 2.22;
  const capGroup = new THREE.Group();
  const capBaseGeo = new THREE.CylinderGeometry(0.18, 0.22, 0.1, 28);
  const capBase = new THREE.Mesh(capBaseGeo, mats.goldMat);
  capBase.position.y = 0.05;
  capGroup.add(capBase);

  const gemGeo = new THREE.IcosahedronGeometry(0.41, 1);
  const gemMat = mats.crystalStopperMat;
  const gemMesh = new THREE.Mesh(gemGeo, gemMat);
  gemMesh.position.y = 0.48;
  gemMesh.castShadow = true;
  capGroup.add(gemMesh);

  capGroup.position.y = capBaseY;
  bodyGroup.add(capGroup);
  d.push(capBaseGeo, gemGeo);

  return {
    style: 'blush',
    labelTheme: 'ivory',
    bodyGroup,
    collarGroup,
    atomizerGroup,
    capGroup,
    collarBaseY,
    atomizerBaseY,
    capBaseY,
    labelSheenMesh,
    labelSheenMat,
    ...specs,
    disposables: d,
  };
}

// -----------------------------------------------------------------------------
// 3. NOIR — Tall Tapered Smoked Obsidian Hexagonal Tower + Octagonal Cap
// -----------------------------------------------------------------------------
function buildNoirBottle(mats: BottleMaterials): BuiltBottleRig {
  const d: Array<{ dispose: () => void }> = [];
  const bodyGroup = new THREE.Group();

  // Heavy tapered architectural tower silhouette (narrower base -> wider shoulders)
  const makeTowerShape = (s = 1.0) => {
    const sh = new THREE.Shape();
    sh.moveTo(-0.46 * s, 0);
    sh.lineTo(0.46 * s, 0);
    sh.lineTo(0.68 * s, 1.72 * s);
    sh.lineTo(0.32 * s, 2.02 * s);
    sh.lineTo(-0.32 * s, 2.02 * s);
    sh.lineTo(-0.68 * s, 1.72 * s);
    sh.closePath();
    return sh;
  };

  const glassGeo = centerExtrudeZ(
    new THREE.ExtrudeGeometry(makeTowerShape(1), {
      depth: 0.56,
      bevelEnabled: true,
      bevelThickness: 0.14,
      bevelSize: 0.06,
      bevelSegments: 2,
    })
  );
  const glassMesh = new THREE.Mesh(glassGeo, mats.smokedGlassMat);
  glassMesh.position.y = 0.08;
  glassMesh.renderOrder = 4;
  glassMesh.castShadow = true;
  bodyGroup.add(glassMesh);
  d.push(glassGeo);

  // Inner glowing dark amber liquid core
  const liquidGeo = centerExtrudeZ(
    new THREE.ExtrudeGeometry(makeTowerShape(0.84), {
      depth: 0.4,
      bevelEnabled: true,
      bevelThickness: 0.08,
      bevelSize: 0.04,
      bevelSegments: 2,
    })
  );
  const liquidMesh = new THREE.Mesh(liquidGeo, mats.liquidMat);
  liquidMesh.position.y = 0.2;
  liquidMesh.renderOrder = 1;
  bodyGroup.add(liquidMesh);
  d.push(liquidGeo);

  // Sleek gold base accent trim
  const footTrimGeo = new THREE.BoxGeometry(0.96, 0.045, 0.66);
  const footTrim = new THREE.Mesh(footTrimGeo, mats.brushedGoldMat);
  footTrim.position.y = 0.025;
  footTrim.renderOrder = 5;
  bodyGroup.add(footTrim);
  d.push(footTrimGeo);

  addDipTube(bodyGroup, d, 2.1, 0.24, 0.05);

  // Tall tapered vertical obsidian & double-gold plaque
  const { labelBackingMat, labelMat, labelSheenMat } = createLabelMaterials(mats, d);
  const backingGeo = new THREE.ShapeGeometry(makeTrapezoidShape(0.68, 0.84, 1.32));
  const backingMesh = new THREE.Mesh(backingGeo, labelBackingMat);
  backingMesh.position.set(0, 1.08, 0.422);
  backingMesh.renderOrder = 5;
  bodyGroup.add(backingMesh);

  const faceGeo = normalizeUVs(new THREE.ShapeGeometry(makeTrapezoidShape(0.64, 0.79, 1.26)));
  const labelMesh = new THREE.Mesh(faceGeo, labelMat);
  labelMesh.position.set(0, 1.08, 0.426);
  labelMesh.renderOrder = 6;
  bodyGroup.add(labelMesh);

  const sheenGeo = normalizeUVs(new THREE.ShapeGeometry(makeTrapezoidShape(0.64, 0.79, 1.26)));
  const labelSheenMesh = new THREE.Mesh(sheenGeo, labelSheenMat);
  labelSheenMesh.position.set(0, 1.08, 0.43);
  labelSheenMesh.renderOrder = 8;
  bodyGroup.add(labelSheenMesh);
  d.push(backingGeo, faceGeo, sheenGeo);

  const specs = createSpecStrips(
    bodyGroup,
    mats,
    d,
    [-0.56, 1.05, 0.425],
    [0.56, 1.05, 0.425],
    0.09,
    1.56,
    -0.12,
    0.12
  );

  // Slim brushed-gold neck band
  const collarBaseY = 2.14;
  const collarGroup = new THREE.Group();
  const collarGeo = new THREE.CylinderGeometry(0.24, 0.255, 0.14, 32);
  const collarMesh = new THREE.Mesh(collarGeo, mats.brushedGoldMat);
  collarMesh.position.y = 0.07;
  collarGroup.add(collarMesh);
  collarGroup.position.y = collarBaseY;
  bodyGroup.add(collarGroup);
  d.push(collarGeo);

  const atomizerBaseY = 2.26;
  const atomizerGroup = addAtomizer(mats, d, 0.9);
  atomizerGroup.position.y = atomizerBaseY;
  bodyGroup.add(atomizerGroup);

  // Heavy matte-obsidian octagonal faceted cap edged in brushed champagne gold
  const capBaseY = 2.28;
  const capGroup = new THREE.Group();
  const lowerCapGeo = new THREE.CylinderGeometry(0.46, 0.3, 0.16, 8);
  const lowerCap = new THREE.Mesh(lowerCapGeo, mats.obsidianCapMat);
  lowerCap.position.y = 0.08;
  lowerCap.rotation.y = Math.PI / 8;
  lowerCap.castShadow = true;
  capGroup.add(lowerCap);

  const midCapGeo = new THREE.CylinderGeometry(0.47, 0.47, 0.26, 8);
  const midCap = new THREE.Mesh(midCapGeo, mats.obsidianCapMat);
  midCap.position.y = 0.29;
  midCap.rotation.y = Math.PI / 8;
  midCap.castShadow = true;
  capGroup.add(midCap);

  const capCrownGeo = new THREE.CylinderGeometry(0.41, 0.47, 0.06, 8);
  const capCrown = new THREE.Mesh(capCrownGeo, mats.brushedGoldMat);
  capCrown.position.y = 0.45;
  capCrown.rotation.y = Math.PI / 8;
  capGroup.add(capCrown);

  capGroup.position.y = capBaseY;
  bodyGroup.add(capGroup);
  d.push(lowerCapGeo, midCapGeo, capCrownGeo);

  return {
    style: 'noir',
    labelTheme: 'obsidian',
    bodyGroup,
    collarGroup,
    atomizerGroup,
    capGroup,
    collarBaseY,
    atomizerBaseY,
    capBaseY,
    labelSheenMesh,
    labelSheenMat,
    ...specs,
    disposables: d,
  };
}

// -----------------------------------------------------------------------------
// 4. CHAMPAGNE — Tall Fluted Parisian Column + Wide Flared Gold Bell Cap
// -----------------------------------------------------------------------------
function buildChampagneBottle(mats: BottleMaterials): BuiltBottleRig {
  const d: Array<{ dispose: () => void }> = [];
  const bodyGroup = new THREE.Group();

  // Heavy circular crystal base
  const baseGeo = new THREE.CylinderGeometry(0.56, 0.56, 0.22, 48);
  const baseMesh = new THREE.Mesh(baseGeo, mats.puntMat);
  baseMesh.position.y = 0.11;
  baseMesh.renderOrder = 2;
  baseMesh.castShadow = true;
  bodyGroup.add(baseMesh);
  d.push(baseGeo);

  // Tall clear cylindrical crystal column
  const glassGeo = new THREE.CylinderGeometry(0.56, 0.56, 2.02, 56);
  const glassMesh = new THREE.Mesh(glassGeo, mats.glassMat);
  glassMesh.position.y = 1.01;
  glassMesh.renderOrder = 4;
  glassMesh.castShadow = true;
  bodyGroup.add(glassMesh);
  d.push(glassGeo);

  // Inner pale champagne-gold glowing liquid cylinder
  const liquidGeo = new THREE.CylinderGeometry(0.49, 0.49, 1.72, 48);
  const liquidMesh = new THREE.Mesh(liquidGeo, mats.liquidMat);
  liquidMesh.position.y = 1.08;
  liquidMesh.renderOrder = 1;
  bodyGroup.add(liquidMesh);
  d.push(liquidGeo);

  // Vertical glass flutes circling upper & lower bands (single InstancedMesh)
  const fluteGeo = new THREE.CylinderGeometry(0.022, 0.022, 0.52, 8);
  const flutes = new THREE.InstancedMesh(fluteGeo, mats.puntMat, 48);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    const x = Math.cos(a) * 0.555;
    const z = Math.sin(a) * 0.555;
    // lower flute
    dummy.position.set(x, 0.46, z);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    flutes.setMatrixAt(i * 2, dummy.matrix);
    // upper flute
    dummy.position.set(x, 1.72, z);
    dummy.updateMatrix();
    flutes.setMatrixAt(i * 2 + 1, dummy.matrix);
  }
  flutes.instanceMatrix.needsUpdate = true;
  flutes.computeBoundingSphere();
  flutes.renderOrder = 3;
  bodyGroup.add(flutes);
  d.push(fluteGeo);

  addDipTube(bodyGroup, d, 2.04, 0.24, 0.06);

  // Wrap-around curved pearl-cream cotton paper label spanning front arc
  const { labelBackingMat, labelMat, labelSheenMat } = createLabelMaterials(mats, d);
  const arcAngle = Math.PI * 0.78;
  const arcStart = -arcAngle * 0.5;
  const wrapGeo = new THREE.CylinderGeometry(0.568, 0.568, 0.78, 40, 1, true, arcStart, arcAngle);
  const labelMesh = new THREE.Mesh(wrapGeo, labelMat);
  labelMesh.position.y = 1.09;
  labelMesh.renderOrder = 6;
  bodyGroup.add(labelMesh);

  // Gold top & bottom hairline bands wrapping full circumference
  const bandGeo = new THREE.TorusGeometry(0.566, 0.012, 10, 56);
  const topBand = new THREE.Mesh(bandGeo, labelBackingMat);
  topBand.rotation.x = Math.PI / 2;
  topBand.position.y = 1.48;
  topBand.renderOrder = 5;
  bodyGroup.add(topBand);

  const botBand = new THREE.Mesh(bandGeo, labelBackingMat);
  botBand.rotation.x = Math.PI / 2;
  botBand.position.y = 0.7;
  botBand.renderOrder = 5;
  bodyGroup.add(botBand);

  const sheenGeo = new THREE.CylinderGeometry(0.573, 0.573, 0.78, 40, 1, true, arcStart, arcAngle);
  const labelSheenMesh = new THREE.Mesh(sheenGeo, labelSheenMat);
  labelSheenMesh.position.y = 1.09;
  labelSheenMesh.renderOrder = 8;
  bodyGroup.add(labelSheenMesh);
  d.push(wrapGeo, bandGeo, sheenGeo);

  const specs = createSpecStrips(
    bodyGroup,
    mats,
    d,
    [-0.4, 1.06, 0.42],
    [0.42, 1.06, 0.4],
    0.1,
    1.85,
    0,
    0
  );

  // Stepped brushed-gold neck collar
  const collarBaseY = 2.02;
  const collarGroup = new THREE.Group();
  const collarProfile = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.32, 0),
    new THREE.Vector2(0.33, 0.06),
    new THREE.Vector2(0.28, 0.09),
    new THREE.Vector2(0.3, 0.16),
    new THREE.Vector2(0.27, 0.2),
    new THREE.Vector2(0, 0.2),
  ];
  const collarGeo = new THREE.LatheGeometry(collarProfile, 44);
  const collarMesh = new THREE.Mesh(collarGeo, mats.brushedGoldMat);
  collarGroup.add(collarMesh);
  collarGroup.position.y = collarBaseY;
  bodyGroup.add(collarGroup);
  d.push(collarGeo);

  const atomizerBaseY = 2.2;
  const atomizerGroup = addAtomizer(mats, d, 0.92);
  atomizerGroup.position.y = atomizerBaseY;
  bodyGroup.add(atomizerGroup);

  // Sculptural flared brushed champagne-gold bell cap
  const capBaseY = 2.22;
  const capGroup = new THREE.Group();
  const bellProfile = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.29, 0),
    new THREE.Vector2(0.32, 0.09),
    new THREE.Vector2(0.36, 0.24),
    new THREE.Vector2(0.46, 0.36),
    new THREE.Vector2(0.56, 0.42),
    new THREE.Vector2(0.56, 0.47),
    new THREE.Vector2(0.51, 0.49),
    new THREE.Vector2(0, 0.49),
  ];
  const bellGeo = new THREE.LatheGeometry(bellProfile, 56);
  const bellMesh = new THREE.Mesh(bellGeo, mats.brushedGoldMat);
  bellMesh.castShadow = true;
  capGroup.add(bellMesh);

  const rimGlowGeo = new THREE.TorusGeometry(0.555, 0.014, 12, 56);
  const rimGlow = new THREE.Mesh(rimGlowGeo, mats.goldMat);
  rimGlow.rotation.x = Math.PI / 2;
  rimGlow.position.y = 0.45;
  capGroup.add(rimGlow);

  capGroup.position.y = capBaseY;
  bodyGroup.add(capGroup);
  d.push(bellGeo, rimGlowGeo);

  return {
    style: 'champagne',
    labelTheme: 'ivory',
    bodyGroup,
    collarGroup,
    atomizerGroup,
    capGroup,
    collarBaseY,
    atomizerBaseY,
    capBaseY,
    labelSheenMesh,
    labelSheenMat,
    ...specs,
    disposables: d,
  };
}

// -----------------------------------------------------------------------------
// 5. AZURE — Wide Diamond-Beveled Sapphire Decanter + Obelisk Spire Cap
// -----------------------------------------------------------------------------
function buildAzureBottle(mats: BottleMaterials): BuiltBottleRig {
  const d: Array<{ dispose: () => void }> = [];
  const bodyGroup = new THREE.Group();

  // Wide low dramatic diamond-cut hexagonal decanter silhouette
  const makeDiamondShape = (s = 1.0) => {
    const sh = new THREE.Shape();
    sh.moveTo(-0.52 * s, 0);
    sh.lineTo(0.52 * s, 0);
    sh.lineTo(1.06 * s, 0.44 * s);
    sh.lineTo(1.06 * s, 0.96 * s);
    sh.lineTo(0.32 * s, 1.44 * s);
    sh.lineTo(-0.32 * s, 1.44 * s);
    sh.lineTo(-1.06 * s, 0.96 * s);
    sh.lineTo(-1.06 * s, 0.44 * s);
    sh.closePath();
    return sh;
  };

  const glassGeo = centerExtrudeZ(
    new THREE.ExtrudeGeometry(makeDiamondShape(1), {
      depth: 0.48,
      bevelEnabled: true,
      bevelThickness: 0.16,
      bevelSize: 0.08,
      bevelSegments: 2,
    })
  );
  const glassMesh = new THREE.Mesh(glassGeo, mats.glassMat);
  glassMesh.position.y = 0.08;
  glassMesh.renderOrder = 4;
  glassMesh.castShadow = true;
  bodyGroup.add(glassMesh);
  d.push(glassGeo);

  // Vibrant sapphire inner liquid core
  const liquidGeo = centerExtrudeZ(
    new THREE.ExtrudeGeometry(makeDiamondShape(0.86), {
      depth: 0.36,
      bevelEnabled: true,
      bevelThickness: 0.08,
      bevelSize: 0.04,
      bevelSegments: 2,
    })
  );
  const liquidMesh = new THREE.Mesh(liquidGeo, mats.liquidMat);
  liquidMesh.position.y = 0.18;
  liquidMesh.renderOrder = 1;
  bodyGroup.add(liquidMesh);
  d.push(liquidGeo);

  addDipTube(bodyGroup, d, 1.56, 0.2, 0.12);

  // Horizontal crisp ivory label framed in gold
  const { labelBackingMat, labelMat, labelSheenMat } = createLabelMaterials(mats, d);
  const backingGeo = new THREE.PlaneGeometry(1.02, 0.72);
  const backingMesh = new THREE.Mesh(backingGeo, labelBackingMat);
  backingMesh.position.set(0, 0.78, 0.405);
  backingMesh.renderOrder = 5;
  bodyGroup.add(backingMesh);

  const faceGeo = new THREE.PlaneGeometry(0.96, 0.66);
  const labelMesh = new THREE.Mesh(faceGeo, labelMat);
  labelMesh.position.set(0, 0.78, 0.409);
  labelMesh.renderOrder = 6;
  bodyGroup.add(labelMesh);

  const sheenGeo = new THREE.PlaneGeometry(0.96, 0.66);
  const labelSheenMesh = new THREE.Mesh(sheenGeo, labelSheenMat);
  labelSheenMesh.position.set(0, 0.78, 0.413);
  labelSheenMesh.renderOrder = 8;
  bodyGroup.add(labelSheenMesh);
  d.push(backingGeo, faceGeo, sheenGeo);

  const specs = createSpecStrips(
    bodyGroup,
    mats,
    d,
    [-0.78, 0.78, 0.39],
    [0.78, 0.78, 0.39],
    0.1,
    0.92,
    0.26,
    -0.26
  );

  // Slender champagne-gold collar
  const collarBaseY = 1.58;
  const collarGroup = new THREE.Group();
  const collarGeo = new THREE.CylinderGeometry(0.24, 0.26, 0.18, 32);
  const collarMesh = new THREE.Mesh(collarGeo, mats.brushedGoldMat);
  collarMesh.position.y = 0.09;
  collarGroup.add(collarMesh);

  const collarLipGeo = new THREE.TorusGeometry(0.245, 0.018, 12, 32);
  const collarLip = new THREE.Mesh(collarLipGeo, mats.goldMat);
  collarLip.rotation.x = Math.PI / 2;
  collarLip.position.y = 0.175;
  collarGroup.add(collarLip);

  collarGroup.position.y = collarBaseY;
  bodyGroup.add(collarGroup);
  d.push(collarGeo, collarLipGeo);

  const atomizerBaseY = 1.74;
  const atomizerGroup = addAtomizer(mats, d, 0.88);
  atomizerGroup.position.y = atomizerBaseY;
  bodyGroup.add(atomizerGroup);

  // Tall sculpted faceted brushed champagne-gold obelisk spire cap
  const capBaseY = 1.78;
  const capGroup = new THREE.Group();
  const baseRingGeo = new THREE.CylinderGeometry(0.26, 0.18, 0.14, 8);
  const baseRing = new THREE.Mesh(baseRingGeo, mats.brushedGoldMat);
  baseRing.position.y = 0.07;
  capGroup.add(baseRing);

  const spireGeo = new THREE.CylinderGeometry(0.11, 0.26, 0.9, 8);
  const spireMesh = new THREE.Mesh(spireGeo, mats.goldMat);
  spireMesh.position.y = 0.59;
  spireMesh.castShadow = true;
  capGroup.add(spireMesh);

  const tipGeo = new THREE.ConeGeometry(0.11, 0.18, 8);
  const tipMesh = new THREE.Mesh(tipGeo, mats.goldMat);
  tipMesh.position.y = 1.13;
  capGroup.add(tipMesh);

  capGroup.position.y = capBaseY;
  bodyGroup.add(capGroup);
  d.push(baseRingGeo, spireGeo, tipGeo);

  return {
    style: 'azure',
    labelTheme: 'ivory',
    bodyGroup,
    collarGroup,
    atomizerGroup,
    capGroup,
    collarBaseY,
    atomizerBaseY,
    capBaseY,
    labelSheenMesh,
    labelSheenMat,
    ...specs,
    disposables: d,
  };
}

// -----------------------------------------------------------------------------
// 6. VELVET — Pinched-Waist Emerald-Cut Octagonal Jewel + Ribbed Gold Drum Cap
// -----------------------------------------------------------------------------
function buildVelvetBottle(mats: BottleMaterials): BuiltBottleRig {
  const d: Array<{ dispose: () => void }> = [];
  const bodyGroup = new THREE.Group();

  // Heavy faceted crystal pedestal foot
  const footGeo = new THREE.CylinderGeometry(0.46, 0.64, 0.22, 8);
  const footMesh = new THREE.Mesh(footGeo, mats.puntMat);
  footMesh.position.y = 0.11;
  footMesh.rotation.y = Math.PI / 8;
  footMesh.renderOrder = 2;
  footMesh.castShadow = true;
  bodyGroup.add(footMesh);
  d.push(footGeo);

  // Pinched-waist faceted emerald-cut jewel silhouette
  const makeJewelShape = (s = 1.0) => {
    const sh = new THREE.Shape();
    sh.moveTo(-0.46 * s, 0);
    sh.lineTo(0.46 * s, 0);
    sh.lineTo(0.84 * s, 0.34 * s);
    sh.lineTo(0.68 * s, 0.88 * s);
    sh.lineTo(0.86 * s, 1.42 * s);
    sh.lineTo(0.48 * s, 1.76 * s);
    sh.lineTo(-0.48 * s, 1.76 * s);
    sh.lineTo(-0.86 * s, 1.42 * s);
    sh.lineTo(-0.68 * s, 0.88 * s);
    sh.lineTo(-0.84 * s, 0.34 * s);
    sh.closePath();
    return sh;
  };

  const glassGeo = centerExtrudeZ(
    new THREE.ExtrudeGeometry(makeJewelShape(1), {
      depth: 0.56,
      bevelEnabled: true,
      bevelThickness: 0.14,
      bevelSize: 0.06,
      bevelSegments: 2,
    })
  );
  const glassMesh = new THREE.Mesh(glassGeo, mats.glassMat);
  glassMesh.position.y = 0.22;
  glassMesh.renderOrder = 4;
  glassMesh.castShadow = true;
  bodyGroup.add(glassMesh);
  d.push(glassGeo);

  // Inner rich honey-gold nectar core
  const liquidGeo = centerExtrudeZ(
    new THREE.ExtrudeGeometry(makeJewelShape(0.84), {
      depth: 0.42,
      bevelEnabled: true,
      bevelThickness: 0.08,
      bevelSize: 0.04,
      bevelSegments: 2,
    })
  );
  const liquidMesh = new THREE.Mesh(liquidGeo, mats.liquidMat);
  liquidMesh.position.y = 0.34;
  liquidMesh.renderOrder = 1;
  bodyGroup.add(liquidMesh);
  d.push(liquidGeo);

  addDipTube(bodyGroup, d, 2.02, 0.34, -0.07);

  // Matching octagonal matte espresso-black leatherette label
  const { labelBackingMat, labelMat, labelSheenMat } = createLabelMaterials(mats, d);
  const backingGeo = new THREE.ShapeGeometry(makeOctagonShape(1.04, 1.04, 0.28));
  const backingMesh = new THREE.Mesh(backingGeo, labelBackingMat);
  backingMesh.position.set(0, 1.1, 0.426);
  backingMesh.renderOrder = 5;
  bodyGroup.add(backingMesh);

  const faceGeo = normalizeUVs(new THREE.ShapeGeometry(makeOctagonShape(0.98, 0.98, 0.26)));
  const labelMesh = new THREE.Mesh(faceGeo, labelMat);
  labelMesh.position.set(0, 1.1, 0.43);
  labelMesh.renderOrder = 6;
  bodyGroup.add(labelMesh);

  const sheenGeo = normalizeUVs(new THREE.ShapeGeometry(makeOctagonShape(0.98, 0.98, 0.26)));
  const labelSheenMesh = new THREE.Mesh(sheenGeo, labelSheenMat);
  labelSheenMesh.position.set(0, 1.1, 0.434);
  labelSheenMesh.renderOrder = 8;
  bodyGroup.add(labelSheenMesh);
  d.push(backingGeo, faceGeo, sheenGeo);

  const specs = createSpecStrips(
    bodyGroup,
    mats,
    d,
    [-0.68, 1.1, 0.425],
    [0.68, 1.1, 0.425],
    0.1,
    1.28,
    0.04,
    -0.04
  );

  // Narrow stepped gold neck collar
  const collarBaseY = 2.02;
  const collarGroup = new THREE.Group();
  const collarGeo = new THREE.CylinderGeometry(0.24, 0.27, 0.16, 36);
  const collarMesh = new THREE.Mesh(collarGeo, mats.brushedGoldMat);
  collarMesh.position.y = 0.08;
  collarGroup.add(collarMesh);

  const collarRingGeo = new THREE.TorusGeometry(0.255, 0.018, 12, 36);
  const collarRing = new THREE.Mesh(collarRingGeo, mats.goldMat);
  collarRing.rotation.x = Math.PI / 2;
  collarRing.position.y = 0.15;
  collarGroup.add(collarRing);

  collarGroup.position.y = collarBaseY;
  bodyGroup.add(collarGroup);
  d.push(collarGeo, collarRingGeo);

  const atomizerBaseY = 2.16;
  const atomizerGroup = addAtomizer(mats, d, 0.92);
  atomizerGroup.position.y = atomizerBaseY;
  bodyGroup.add(atomizerGroup);

  // Oversized vertically fluted solid brushed champagne-gold dome drum cap
  const capBaseY = 2.18;
  const capGroup = new THREE.Group();
  const drumProfile = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.32, 0),
    new THREE.Vector2(0.42, 0.08),
    new THREE.Vector2(0.48, 0.24),
    new THREE.Vector2(0.48, 0.44),
    new THREE.Vector2(0.41, 0.56),
    new THREE.Vector2(0.32, 0.62),
    new THREE.Vector2(0, 0.64),
  ];
  const drumGeo = new THREE.LatheGeometry(drumProfile, 48);
  const drumMesh = new THREE.Mesh(drumGeo, mats.brushedGoldMat);
  drumMesh.castShadow = true;
  capGroup.add(drumMesh);

  // 22 sculpted vertical rounded gold flutes around the drum cap
  const ribGeo = new THREE.CapsuleGeometry(0.036, 0.34, 6, 10);
  const ribs = new THREE.InstancedMesh(ribGeo, mats.goldMat, 22);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI * 2;
    dummy.position.set(Math.cos(a) * 0.465, 0.33, Math.sin(a) * 0.465);
    dummy.rotation.set(0, -a, 0);
    dummy.updateMatrix();
    ribs.setMatrixAt(i, dummy.matrix);
  }
  ribs.instanceMatrix.needsUpdate = true;
  ribs.computeBoundingSphere();
  capGroup.add(ribs);

  capGroup.position.y = capBaseY;
  bodyGroup.add(capGroup);
  d.push(drumGeo, ribGeo);

  return {
    style: 'velvet',
    labelTheme: 'obsidian',
    bodyGroup,
    collarGroup,
    atomizerGroup,
    capGroup,
    collarBaseY,
    atomizerBaseY,
    capBaseY,
    labelSheenMesh,
    labelSheenMat,
    ...specs,
    disposables: d,
  };
}

export function buildLuxuryBottle(style: BottleStyleKey, mats: BottleMaterials): BuiltBottleRig {
  switch (style) {
    case 'regal':
      return buildRegalBottle(mats);
    case 'blush':
      return buildBlushBottle(mats);
    case 'noir':
      return buildNoirBottle(mats);
    case 'champagne':
      return buildChampagneBottle(mats);
    case 'azure':
      return buildAzureBottle(mats);
    case 'velvet':
    case 'faceted':
    default:
      return buildVelvetBottle(mats);
  }
}
