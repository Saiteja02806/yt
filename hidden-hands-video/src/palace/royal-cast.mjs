import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {handArticulation, makeVillageHand} from '../hh_myth/village-hands.mjs';
import {textileMaps} from './palace-materials.mjs';

const ball = new THREE.SphereGeometry(1, 28, 20);
const box = new RoundedBoxGeometry(1, 1, 1, 3, 0.10);
const up = new THREE.Vector3(0, 1, 0);
const gold = new THREE.MeshStandardMaterial({color: '#d6a150', metalness: 0.62, roughness: 0.31});
const lightGold = new THREE.MeshStandardMaterial({color: '#ffd78d', metalness: 0.49, roughness: 0.34});
const pearl = new THREE.MeshPhysicalMaterial({color: '#efdbbc', roughness: 0.31, clearcoat: 0.24});
const matte = (color) => new THREE.MeshStandardMaterial({color, roughness: 0.72});
const vector = (point) => new THREE.Vector3(...point);

const ROLES = {
  king: {head: [0.395, 0.353, 0.327], height: 1.44, width: 0.407, depth: 0.268,
    coat: '#5b294f', trim: '#e9bd75', skin: '#bd805a', hair: '#211512', shoe: '#6a3531', legs: '#392238'},
  minister: {head: [0.304, 0.355, 0.285], height: 1.47, width: 0.295, depth: 0.208,
    coat: '#25474a', trim: '#d8bb8c', skin: '#b27e58', hair: '#9e9385', shoe: '#624433', legs: '#203d3d'},
};

function add(parent, geometry, material, position, scale, name = '') {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = name;
  mesh.position.set(...position);
  mesh.scale.set(...scale);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

const oval = (parent, material, center, radii, name) => add(parent, ball, material, center, radii, name);
const block = (parent, material, center, size, name) => add(parent, box, material, center, size, name);

function pipe(parent, material, coordinates, radius, name, closed = false) {
  const path = new THREE.CatmullRomCurve3(coordinates.map((p) => new THREE.Vector3(...p)), closed);
  return add(parent, new THREE.TubeGeometry(path, Math.max(16, coordinates.length * 2), radius, 8, closed),
    material, [0, 0, 0], [1, 1, 1], name);
}

const crownCrest = (angle) => 0.109 + 0.080 * ((1 + Math.cos(5 * (angle - Math.PI / 2))) / 2) ** 1.29;

export function createRoyalCrown() {
  const crown = new THREE.Group();
  crown.name = 'Scalloped crown with square ruby';
  const points = 120;
  const vertices = [];
  const triangles = [];
  const outline = [];
  for (let i = 0; i < points; i++) {
    const angle = 2 * Math.PI * i / points;
    const crest = crownCrest(angle);
    const x = Math.cos(angle), z = Math.sin(angle);
    vertices.push(x * 0.346, 0, z * 0.305, x * 0.354, crest, z * 0.313,
      x * 0.324, crest - 0.006, z * 0.282, x * 0.316, 0, z * 0.274);
    outline.push([x * 0.353, crest, z * 0.312]);
    for (let face = 0; face < 4; face++) {
      const a = i * 4 + face, b = i * 4 + (face + 1) % 4;
      const c = ((i + 1) % points) * 4 + face, d = ((i + 1) % points) * 4 + (face + 1) % 4;
      triangles.push(a, b, c, b, d, c);
    }
  }
  const shell = new THREE.BufferGeometry();
  shell.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  shell.setIndex(triangles);
  shell.computeVertexNormals();
  add(crown, shell, gold, [0, 0, 0], [1, 1, 1], 'Solid brass band');
  pipe(crown, lightGold, outline, 0.009, 'Burnished scallops', true);
  const seam = new THREE.TorusGeometry(0.334, 0.010, 10, 80);
  add(crown, seam, lightGold, [0, 0.025, 0], [1, 0.883, 1], 'Lower rolled edge').rotation.x = Math.PI / 2;
  block(crown, lightGold, [0, 0.112, 0.311], [0.114, 0.109, 0.039], 'Ruby bezel');
  const ruby = new THREE.MeshPhysicalMaterial({color: '#94182a', roughness: 0.22, clearcoat: 1});
  block(crown, ruby, [0, 0.115, 0.337], [0.075, 0.073, 0.032], 'Square ruby');
  return crown;
}

const coatProfile = [[0.245, 1.08, 0.90], [0.34, 1.04, 0.96], [0.69, 0.99, 1.02],
  [0.91, 0.94, 0.96], [1.12, 0.96, 0.98], [1.30, 1.01, 0.91], [1.41, 0.77, 0.73], [1.46, 0.44, 0.52]];

function coatPoint(spec, y, angle, offset = 0) {
  const scaledY = y / (spec.height / 1.44);
  const top = Math.max(1, coatProfile.findIndex(([h]) => scaledY <= h));
  const a = coatProfile[top - 1], b = coatProfile[top];
  const blend = THREE.MathUtils.clamp((scaledY - a[0]) / (b[0] - a[0]), 0, 1);
  const fold = 0.010 * (Math.sin(9 * angle + 0.6 * scaledY) + 0.36 * Math.sin(16 * angle))
    * (0.35 + 0.65 * (1 - THREE.MathUtils.smoothstep(scaledY, 0.35, 1.26)));
  const w = spec.width * THREE.MathUtils.lerp(a[1], b[1], blend) + fold + offset;
  const z = spec.depth * THREE.MathUtils.lerp(a[2], b[2], blend) + fold + offset;
  return [Math.sin(angle) * w, y, Math.cos(angle) * z];
}

function wrap(parent, material, name, sample, rings = 36, sides = 80) {
  const pos = [], uv = [], index = [];
  for (let j = 0; j <= rings; j++) {
    for (let k = 0; k <= sides; k++) {
      pos.push(...sample(j / rings, k * Math.PI * 2 / sides));
      uv.push(k / sides, j / rings);
      const a = j * (sides + 1) + k;
      if (j < rings && k < sides) index.push(a, a + 1, a + sides + 1, a + 1, a + sides + 2, a + sides + 1);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  const normals = geometry.attributes.normal;
  const normal = new THREE.Vector3(), seam = new THREE.Vector3();
  for (let row = 0; row <= rings; row++) {
    const start = row * (sides + 1), end = start + sides;
    normal.fromBufferAttribute(normals, start).add(seam.fromBufferAttribute(normals, end)).normalize();
    normals.setXYZ(start, ...normal.toArray());
    normals.setXYZ(end, ...normal.toArray());
  }
  return add(parent, geometry, material, [0, 0, 0], [1, 1, 1], name);
}

function costume(parent, spec, king) {
  const coat = new THREE.MeshPhysicalMaterial({color: spec.coat, ...textileMaps, bumpScale: 0.007,
    roughness: 0.95, sheen: 0.29, sheenColor: '#9e8281', sheenRoughness: 0.76});
  const trim = matte(spec.trim);
  wrap(parent, coat, 'Tailored coat with full wrap and folds', (t, a) => coatPoint(spec, 0.245 + (spec.height - 0.245) * t, a));
  wrap(parent, trim, 'Woven hem band', (t, a) => coatPoint(spec, 0.263 + 0.024 * t, a, 0.006), 2);
  wrap(parent, trim, 'Stand collar', (t, a) => {
    const [x, y, z] = coatPoint(spec, spec.height - 0.050, a, 0.009);
    return [x * (1 - 0.11 * t), y + 0.060 * t, z * (1 - 0.11 * t)];
  }, 5);
  const placket = Array.from({length: 14}, (_, i) => coatPoint(spec, 0.302 + i * 0.079, 0.088, 0.012));
  pipe(parent, trim, placket, 0.009, 'Full-length button placket');
  for (let i = 0; i < (king ? 3 : 6); i++) {
    const y = king ? 0.46 + i * 0.155 : 0.57 + i * 0.137;
    oval(parent, gold, coatPoint(spec, y, 0.22, 0.016), [0.025, 0.025, 0.015], 'Brass coat button');
  }
  if (king) {
    const copper = new THREE.MeshPhysicalMaterial({color: '#ba6b49', ...textileMaps, bumpScale: 0.006,
      roughness: 0.79, sheen: 0.27, sheenColor: '#f4b394', sheenRoughness: 0.65});
    copper.side = THREE.DoubleSide;
    const drape = (t, a) => {
      const y = 1.115 - 0.205 * Math.sin(a) + (t - 0.5) * 0.171 + 0.016 * Math.sin(a * 2);
      return coatPoint(spec, y, a, 0.021 + 0.013 * Math.sin(t * Math.PI) + 0.003 * Math.sin(t * 22));
    };
    wrap(parent, copper, 'Copper sash wrapped across the back', drape, 15);
    for (const edge of [0, 1]) {
      pipe(parent, trim, Array.from({length: 40}, (_, i) => drape(edge, i / 40 * Math.PI * 2)), 0.009, 'Sash piping', true);
    }
    const brooch = oval(parent, lightGold, coatPoint(spec, 1.269, -1.14, 0.046), [0.059, 0.055, 0.025], 'Royal sash brooch');
    brooch.rotation.y = -0.62;
    for (let i = 0; i < 15; i++) {
      const angle = -1.19 + i * 0.17;
      const y = 1.353 - 0.066 * Math.cos(angle);
      oval(parent, pearl, coatPoint(spec, y, angle, 0.032), [0.023, 0.021, 0.022], 'Pearl necklace');
    }
  }
  return {coat, trim};
}

function face(parent, spec, king, expression) {
  const skin = new THREE.MeshPhysicalMaterial({color: spec.skin, roughness: 0.61, sheen: 0.14, sheenColor: '#f7ac82'});
  const hair = matte(spec.hair), ink = matte(king ? '#271610' : '#443229');
  const [w, h, d] = spec.head;
  const surface = (x, y) => d * Math.sqrt(Math.max(0.04, 1 - (x / w) ** 2 - (y / h) ** 2));
  oval(parent, skin, [0, 0, 0], [w, h, d], king ? 'Broad king head' : 'Slim minister head');
  for (const sign of [-1, 1]) {
    oval(parent, skin, [sign * w * 0.97, -0.033, -0.012], [0.062, 0.100, 0.046], 'Ear');
    oval(parent, matte('#92533e'), [sign * w * 1.057, -0.032, 0.010], [0.014, 0.057, 0.026], 'Ear fold');
  }
  const gaze = expression === 'reveal' ? (king ? 0.015 : -0.018) : 0.009;
  const eyes = [];
  for (const sign of [-1, 1]) {
    const x = sign * w * 0.39, y = 0.060;
    const z = surface(x, y);
    const eyeHeight = expression === 'reveal' && !king ? 0.060 : 0.050;
    const eye = new THREE.Group();
    eye.name = 'Inset eyeball and eyelid';
    eye.position.set(x, y, z);
    eye.rotation.y = sign * 0.32;
    parent.add(eye);
    oval(eye, matte('#6c4030'), [0, 0, -0.013], [0.077, eyeHeight + 0.008, 0.033], 'Eyelid');
    oval(eye, matte('#f4e2cb'), [0, 0, -0.004], [0.069, eyeHeight, 0.030], 'Eye white');
    const pupil = new THREE.Group();
    pupil.position.x = gaze;
    eye.add(pupil);
    oval(pupil, matte('#684020'), [0, -0.002, 0.023], [0.033, 0.035, 0.010], 'Brown iris');
    oval(pupil, matte('#211511'), [0, -0.001, 0.030], [0.017, 0.023, 0.004], 'Pupil');
    oval(pupil, pearl, [-0.009, 0.014, 0.035], [0.007, 0.008, 0.002], 'Catchlight');
    const brow = y + 0.085 + (expression === 'reveal' && !king ? 0.023 : sign * 0.006);
    const eyebrow = pipe(parent, ink, [-0.055, 0, 0.055].map((dx, i) => {
      const by = brow + (i === 1 ? 0.017 : 0);
      return [x + dx, by, surface(x + dx, by) + 0.016];
    }), 0.013, 'Expressive brow');
    eyes.push({eye, pupil, eyebrow});
  }
  oval(parent, skin, [0, -0.031, d - 0.014], [0.064, 0.073, 0.071], 'Nose');
  for (const sign of [-1, 1]) {
    const moustache = oval(parent, ink, [sign * 0.063, -0.106, surface(0.060, -0.106) + 0.019],
      [king ? 0.077 : 0.060, king ? 0.024 : 0.018, 0.030], 'Moustache');
    moustache.rotation.z = sign * (king ? 0.03 : 0.19);
  }
  const mouthY = -0.167;
  let mouth;
  if (expression === 'reveal' && !king) {
    mouth = oval(parent, ink, [0.006, mouthY, surface(0.006, mouthY) + 0.018], [0.048, 0.037, 0.019], 'Startled mouth');
  } else {
    pipe(parent, ink, [-0.049, 0, 0.052].map((x, i) => {
      const y = mouthY + (i === 1 ? -0.009 : 0.004);
      return [x, y, surface(x, y) + 0.013];
    }), 0.009, 'Mouth line');
  }
  const scalp = new THREE.SphereGeometry(1.012, 56, 24, 0, Math.PI * 2, 0, 1.65);
  const pos = scalp.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const angle = Math.atan2(z, x);
    const theta = Math.acos(THREE.MathUtils.clamp(y / 1.012, -1, 1));
    const front = Math.max(0, Math.sin(angle));
    const back = Math.max(0, -Math.sin(angle));
    const cut = (king ? 1.48 : 1.58) - front * (king ? 0.48 : 0.39) + back * 0.52;
    const t = theta / 1.65 * (cut + 0.059 * Math.sin(angle * 3));
    pos.setXYZ(i, 1.016 * w * Math.cos(angle) * Math.sin(t),
      1.016 * h * Math.cos(t), 1.016 * d * Math.sin(angle) * Math.sin(t));
  }
  scalp.computeVertexNormals();
  add(parent, scalp, hair, [0, 0.008, 0], [1, 1, 1], 'Sculpted wrapping scalp');
  if (king) {
    for (let i = 0; i < 4; i++) {
      const fold = oval(parent, matte(i % 2 ? '#2c201c' : '#241917'), [-0.021 - i * 0.011, 0.275 + i * 0.015, 0.092 - 0.047 * i],
        [0.298 - i * 0.018, 0.086 - i * 0.008, 0.175], 'Swept-back hair');
      fold.rotation.z = -0.11;
    }
  } else {
    const beardShape = new THREE.SphereGeometry(1, 28, 20);
    const beardPoints = beardShape.attributes.position;
    for (let i = 0; i < beardPoints.count; i++) {
      const y = beardPoints.getY(i);
      beardPoints.setXYZ(i, beardPoints.getX(i) * (0.060 + 0.032 * y), y * 0.100,
        beardPoints.getZ(i) * 0.050 + y * 0.050);
    }
    beardShape.computeVertexNormals();
    add(parent, beardShape, hair, [0, -0.273, 0.210], [1, 1, 1], 'Tapered goatee attached to chin');
    if (expression !== 'reveal') {
      const cap = matte('#d9c8a9');
      oval(parent, cap, [0, 0.277, -0.003], [0.306, 0.125, 0.275], 'Ivory cap');
      oval(parent, matte('#b6a68a'), [0, 0.226, 0.007], [0.318, 0.061, 0.284], 'Cap lower seam');
      oval(parent, cap, [0, 0.244, 0.002], [0.319, 0.055, 0.291], 'Wrapped cap band');
    }
  }
  return {skin, eyes, mouth};
}

function sleeveGeometry(shoulder, elbow, wrist, width) {
  const curve = new THREE.CatmullRomCurve3([shoulder, elbow, wrist]);
  const steps = 28, sides = 16;
  const geometry = new THREE.TubeGeometry(curve, steps, 1, sides);
  const vertex = geometry.attributes.position, point = new THREE.Vector3();
  for (let i = 0; i <= steps; i++) {
    const t = i / steps, center = curve.getPointAt(t);
    const fold = 0.005 * Math.sin(t * 54) * Math.exp(-((t - 0.54) ** 2) / 0.050);
    const radius = width * (1 - t * 0.51) + fold;
    for (let k = 0; k <= sides; k++) {
      const index = i * (sides + 1) + k;
      point.fromBufferAttribute(vertex, index).sub(center).multiplyScalar(radius).add(center);
      vertex.setXYZ(index, point.x, point.y, point.z);
    }
  }
  geometry.computeVertexNormals();
  const normal = geometry.attributes.normal;
  const average = new THREE.Vector3(), last = new THREE.Vector3();
  for (let i = 0; i <= steps; i++) {
    const first = i * (sides + 1), end = first + sides;
    average.fromBufferAttribute(normal, first).add(last.fromBufferAttribute(normal, end)).normalize();
    normal.setXYZ(first, average.x, average.y, average.z);
    normal.setXYZ(end, average.x, average.y, average.z);
  }
  return geometry;
}

function sleeve(parent, material, trim, skin, centers, width, side, gesture, animate) {
  const [shoulder, elbow, wrist] = centers.map(vector);
  const curve = new THREE.CatmullRomCurve3([shoulder, elbow, wrist]);
  const sleeveMesh = add(parent, sleeveGeometry(shoulder, elbow, wrist, width), material, [0, 0, 0], [1, 1, 1], 'Tailored bent sleeve');
  const direction = wrist.clone().sub(curve.getPointAt(0.92)).normalize();
  const cuff = add(parent, new THREE.CylinderGeometry(width * 0.51, width * 0.57, 0.050, 28), trim,
    wrist.clone().addScaledVector(direction, -0.022).toArray(), [1, 1, 1], 'Tailored cuff');
  cuff.quaternion.setFromUnitVectors(up, direction);
  const handDirection = gesture === 'point' ? new THREE.Vector3(side * 0.14, 1, 0.19).normalize() : direction;
  const normal = gesture === 'point' ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(0, 0.84, 0.54);
  normal.addScaledVector(handDirection, -normal.dot(handDirection)).normalize();
  const cross = new THREE.Vector3().crossVectors(handDirection, normal).normalize();
  const handGeometry = makeVillageHand(width * 0.55, side, handArticulation(gesture));
  const hand = add(parent, handGeometry, skin, wrist.toArray(), [1, 1, 1], 'Hand with four fingers and thumb');
  hand.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(cross, handDirection, normal));
  if (!animate) return null;

  const radius = width * 0.55;
  for (const pose of ['show', 'grip']) {
    const posed = makeVillageHand(radius, side, handArticulation(pose));
    handGeometry.morphAttributes.position ??= [];
    handGeometry.morphAttributes.normal ??= [];
    handGeometry.morphAttributes.position.push(posed.attributes.position);
    handGeometry.morphAttributes.normal.push(posed.attributes.normal);
  }
  hand.updateMorphTargets();
  const positions = handGeometry.attributes.position;
  const morphs = handGeometry.morphAttributes.position;
  const basePoint = new THREE.Vector3();
  const posedPoint = new THREE.Vector3();
  function fingerVertex(index, open, curl, target) {
    basePoint.fromBufferAttribute(positions, index);
    return target.copy(basePoint)
      .addScaledVector(posedPoint.fromBufferAttribute(morphs[0], index).sub(basePoint), open)
      .addScaledVector(posedPoint.fromBufferAttribute(morphs[1], index).sub(basePoint), curl);
  }
  const nominalPad = new THREE.Vector3(-side * 0.016, 0.119, 0.024);
  const sample = new THREE.Vector3();
  let padIndex = 0, best = Infinity;
  for (let index = 0; index < positions.count; index++) {
    fingerVertex(index, 0.23, 0.65, sample);
    if (sample.y < 0.092) continue;
    const distance = sample.distanceToSquared(nominalPad);
    if (distance < best) {
      best = distance;
      padIndex = index;
    }
  }
  const elbowHint = new THREE.Vector3(side * 0.85, -0.89, 0.21);
  const upper = side === 1 ? 0.450 : 0.434, forearm = side === 1 ? 0.430 : 0.421;

  return {
    hand,
    fingerPad(open, curl) {
      return fingerVertex(padIndex, open, curl, new THREE.Vector3());
    },
    set(target, {orientation, open = 0, curl = 0, elevation = 0} = {}) {
      const joint = shoulder.clone().addScaledVector(up, elevation);
      const axis = target.clone().sub(joint);
      const distance = THREE.MathUtils.clamp(axis.length(), 0.12, upper + forearm - 0.006);
      axis.normalize();
      const bend = elbowHint.clone().addScaledVector(axis, -axis.dot(elbowHint)).normalize();
      const stretch = (upper * upper - forearm * forearm + distance * distance) / (2 * distance);
      const elbow = joint.clone().addScaledVector(axis, stretch).addScaledVector(bend, Math.sqrt(Math.max(0, upper * upper - stretch * stretch)));
      const end = joint.clone().addScaledVector(axis, distance);
      const direction = end.clone().sub(elbow).normalize();
      sleeveMesh.geometry.dispose();
      sleeveMesh.geometry = sleeveGeometry(joint, elbow, end, width);
      cuff.position.copy(end).addScaledVector(direction, -0.022);
      cuff.quaternion.setFromUnitVectors(up, direction);
      const palm = new THREE.Vector3(0, 0.33, 1);
      palm.addScaledVector(direction, -palm.dot(direction)).normalize();
      const sideAxis = new THREE.Vector3().crossVectors(direction, palm).normalize();
      hand.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(sideAxis, direction, palm));
      if (orientation) hand.quaternion.slerp(orientation.quaternion, orientation.weight);
      hand.position.copy(end);
      hand.morphTargetInfluences[0] = open;
      hand.morphTargetInfluences[1] = curl;
      return {wrist: end, error: end.distanceTo(target)};
    },
  };
}

export function createRoyalActor(role, {expression = 'neutral', animate = false} = {}) {
  const spec = ROLES[role];
  if (!spec) throw new Error(`Unknown royal role ${role}`);
  const king = role === 'king';
  const actor = new THREE.Group();
  actor.name = king ? 'Palace king' : 'Palace minister';
  const body = new THREE.Group();
  body.name = 'Tailored body and arm pivots';
  actor.add(body);
  const {coat, trim} = costume(body, spec, king);
  const head = new THREE.Group();
  head.name = 'Head and crown attachment';
  head.position.set(0, spec.height + 0.278, 0.018);
  if (expression === 'reveal') head.rotation.y = king ? 0.27 : -0.13;
  body.add(head);
  const {skin, eyes, mouth} = face(head, spec, king, expression);
  const neck = oval(body, skin, [0, 1.45, 0], [0.145, 0.134, 0.126], 'Neck behind stand collar');
  const arms = [], feet = [];
  for (const side of [-1, 1]) {
    const x = side * spec.width * 0.52;
    const z = side * (expression === 'reveal' ? 0.062 : 0.028);
    const shin = oval(actor, matte(spec.legs), [x, 0.216, z], [0.097, 0.180, 0.101], 'Tailored lower leg');
    const foot = new THREE.Group();
    foot.name = side === -1 ? 'Left planted shoe' : 'Right stepping shoe';
    foot.position.set(x, 0, z);
    actor.add(foot);
    const shoe = oval(foot, matte(spec.shoe), [0, 0.084, 0.069], [0.111, 0.084, 0.170], 'Grounded leather shoe');
    shoe.rotation.y = side * 0.13;
    oval(foot, matte('#342522'), [0, 0.030, 0.071], [0.112, 0.030, 0.170], 'Shoe sole');
    feet.push({foot, shin, home: foot.position.clone()});
    const shoulder = [side * spec.width * 0.80, spec.height - 0.174, -0.005];
    const gesture = side === 1 ? (king ? 'show' : expression === 'reveal' ? 'reach' : 'point') : 'rest';
    const elbow = side === 1 ? [spec.width + 0.19, king ? 1.03 : 1.16, 0.04] : [-spec.width - 0.142, 0.983, 0.070];
    const wrist = side === 1
      ? (king ? [spec.width + 0.40, 1.20, 0.29] : expression === 'reveal' ? [0.391, 1.879, 0.153] : [0.50, 1.43, 0.205])
      : [-spec.width - 0.042, 0.795, 0.24];
    arms.push(sleeve(body, coat, trim, skin, [shoulder, elbow, wrist], king ? 0.116 : 0.101, side, gesture, animate));
  }
  if (!king && expression === 'reveal') {
    const crown = createRoyalCrown();
    crown.name = 'Minister decoy crown';
    crown.position.set(0.004, 0.246, 0.006);
    crown.scale.setScalar(0.94);
    head.add(crown);
  }
  if (animate) actor.royalRig = {body, head, eyes, mouth, arms, feet, neck, goatee: head.getObjectByName('Tapered goatee attached to chin')};
  return actor;
}

export function royalRimContact(crown, angle, relativeTo) {
  const point = crown.localToWorld(new THREE.Vector3(0.353 * Math.cos(angle), crownCrest(angle), 0.312 * Math.sin(angle)));
  return relativeTo.worldToLocal(point);
}
