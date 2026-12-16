import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {Reflector} from 'three/addons/objects/Reflector.js';
import {createRoyalActor, createRoyalCrown} from './royal-cast.mjs';
import {sandstoneMaps, paintedTimberMaps, brassMaps, textileMaps} from './palace-materials.mjs';

const TWO_PI = 2 * Math.PI;
const ball = new THREE.SphereGeometry(1, 20, 14);
const box = new RoundedBoxGeometry(1, 1, 1, 2, 0.034);

const matte = (color, extra) => new THREE.MeshStandardMaterial({color, roughness: 0.82, ...extra});
const sandstone = (color) => matte(color, {...sandstoneMaps, bumpScale: 0.024, roughness: 0.98});
const cloth = (color) => matte(color, {...textileMaps, bumpScale: 0.009, roughness: 1});
const palette = {
  ashlar: ['#b78a67', '#c39674', '#c79f7d', '#ba8e72', '#b18365'].map(sandstone),
  honey: sandstone('#ce9f73'), trim: sandstone('#e0b48a'), joint: matte('#755746'),
  tile: ['#8e736a', '#97796d', '#9c8073', '#a28678'].map(sandstone),
  slate: ['#59494b', '#635052', '#6c5557', '#785b5a'].map(sandstone),
  teal: matte('#326662', {...paintedTimberMaps, bumpScale: 0.025}),
  tealDark: matte('#264748', {...paintedTimberMaps, bumpScale: 0.020}),
  wood: matte('#553527', {...paintedTimberMaps, bumpScale: 0.021}),
  brass: matte('#d19c56', {...brassMaps, bumpScale: 0.005, metalness: 0.62, roughness: 0.58}),
  polish: matte('#e5b76c', {...brassMaps, metalness: 0.47, roughness: 0.44}),
  iron: matte('#54494b', {metalness: 0.50}), burgundy: cloth('#742f49'),
  indigo: cloth('#303d67'), carpet: cloth('#823f46'),
  cream: matte('#e1c99b'), dark: matte('#252232'), glass: matte('#416b89', {roughness: 0.43}),
  green: [matte('#435a3b'), matte('#587044'), matte('#697d50')],
  flame: new THREE.MeshBasicMaterial({color: '#ffce79'}),
};

function mount(parent, name, geometry, material, center, scale = [1, 1, 1]) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = name;
  mesh.position.set(...center);
  mesh.scale.set(...scale);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

// Scale grain on each block face by its dimensions so columns and jambs keep the same grain size.
const blockCache = new Map();
function block(parent, name, material, center, size) {
  let geometry = box;
  if (material.map) {
    const key = size.join(',');
    geometry = blockCache.get(key);
    if (!geometry) {
      geometry = box.clone();
      const uv = geometry.attributes.uv;
      const [x, y, z] = size;
      const faces = [[z, y], [z, y], [x, z], [x, z], [x, y], [x, y]];
      for (const {start, count, materialIndex} of geometry.groups) {
        const [u, v] = faces[materialIndex];
        for (let i = start; i < start + count; i++) uv.setXY(i, uv.getX(i) * u / 0.65, uv.getY(i) * v / 0.65);
      }
      blockCache.set(key, geometry);
    }
  }
  return mount(parent, name, geometry, material, center, size);
}

const oval = (parent, name, material, center, size) => mount(parent, name, ball, material, center, size);

function turned(parent, name, material, profile, center, segments = 36) {
  return mount(parent, name, new THREE.LatheGeometry(profile.map(([r, h]) => new THREE.Vector2(r, h)), segments), material, center);
}

function line(parent, name, material, coords, radius, closed = false) {
  const path = new THREE.CatmullRomCurve3(coords.map((p) => new THREE.Vector3(...p)), closed);
  return mount(parent, name, new THREE.TubeGeometry(path, Math.max(16, coords.length * 2), radius, 8, closed), material, [0, 0, 0]);
}

function groupAt(parent, name, position) {
  const group = new THREE.Group();
  group.name = name;
  group.position.set(...position);
  parent.add(group);
  return group;
}

function floor(parent, width, depth, z, dark = false, step = 0.66) {
  const tiles = dark ? palette.slate : palette.tile;
  block(parent, 'Grouted foundation', palette.joint, [0, -0.11, z], [width, 0.2, depth]);
  const rows = Math.ceil(depth / step), columns = Math.ceil(width / step);
  const w = width / columns, d = depth / rows;
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      block(parent, 'Honed sandstone tile', tiles[(row * 43 + column * 9 + row * column * 5) % tiles.length],
        [(column + 0.5) * w - width / 2, -0.029, z + (row + 0.5) * d - depth / 2], [w - 0.015, 0.055, d - 0.015]);
    }
  }
}

function wall(parent, x, z, width, height, angle = 0) {
  const wall = groupAt(parent, 'Coursed sandstone wall', [x, 0, z]);
  wall.rotation.y = angle;
  block(wall, 'Mortar core', palette.joint, [0, height / 2, -0.13], [width, height, 0.19]);
  const rows = Math.ceil(height / 0.42), columns = Math.ceil(width / 0.91);
  const h = height / rows, w = width / columns;
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column <= columns; column++) {
      const left = Math.max(-width / 2, -width / 2 + (column - (row % 2) * 0.49) * w);
      const right = Math.min(width / 2, -width / 2 + (column + 1 - (row % 2) * 0.49) * w);
      if (right - left < 0.017) continue;
      block(wall, 'Staggered sandstone block', palette.ashlar[(row * 3 + column * (row + 4)) % 5],
        [(left + right) / 2, (row + 0.5) * h, 0], [right - left - 0.012, h - 0.012, 0.25]);
    }
  }
  for (const y of [0.15, height - 0.103]) block(wall, 'Projecting cornice', palette.honey, [0, y, 0.014], [width, 0.154, 0.37]);
  return wall;
}

function pillar(parent, x, z, height, width = 0.37) {
  const p = groupAt(parent, 'Carved pillar', [x, 0, z]);
  for (const [y, w, h] of [[0.11, 1.55, 0.22], [0.31, 1.35, 0.18], [height - 0.20, 1.43, 0.19], [height - 0.07, 1.60, 0.14]]) {
    block(p, 'Carved stone capital', palette.honey, [0, y, 0], [width * w, h, width * w]);
  }
  turned(p, 'Fluted pillar shaft', palette.trim,
    [[0, 0.37], [width * 0.57, 0.37], [width * 0.47, 0.49], [width * 0.42, height - 0.41], [width * 0.57, height - 0.31], [0, height - 0.31]], [0, 0, 0], 12);
  for (let i = 0; i < 8; i++) {
    const a = i * TWO_PI / 8;
    const coords = [0.52, 0.96, height - 0.44].map((y, j) => [Math.cos(a) * width * (0.48 - j * 0.025), y, Math.sin(a) * width * (0.48 - j * 0.025)]);
    line(p, 'Vertical fluting', palette.honey, coords, width * 0.027);
  }
}

function arch(parent, x, z, width, spring, depth = 0.30) {
  const group = groupAt(parent, 'Scalloped sandstone doorway', [x, 0, z]);
  const profile = (a, edge) => {
    const r = width / 2 + edge + 0.056 * Math.sin(9 * a) ** 2;
    return [Math.cos(a) * r, spring + Math.sin(a) * r];
  };
  for (let blockIndex = 0; blockIndex < 13; blockIndex++) {
    const a = blockIndex * Math.PI / 13 + 0.004;
    const b = (blockIndex + 1) * Math.PI / 13 - 0.004;
    const path = new THREE.Shape();
    for (let i = 0; i <= 7; i++) path[i ? 'lineTo' : 'moveTo'](...profile(a + (b - a) * i / 7, 0));
    for (let i = 7; i >= 0; i--) path.lineTo(...profile(a + (b - a) * i / 7, 0.23));
    path.closePath();
    const segment = new THREE.ExtrudeGeometry(path, {depth, bevelSize: 0.013, bevelThickness: 0.012, bevelSegments: 2});
    mount(group, 'Individual arch voussoir', segment, palette.ashlar[blockIndex % 5], [0, 0, -depth / 2]);
  }
  for (const side of [-1, 1]) pillar(group, side * (width / 2 + 0.12), 0, spring + 0.042, 0.31);
  const relief = Array.from({length: 64}, (_, i) => [...profile(i / 63 * Math.PI, 0.166), depth / 2 + 0.030]);
  line(group, 'Continuous carved arch molding', palette.trim, relief, 0.026);
  for (let i = 1; i < 13; i++) {
    const [px, py] = profile(i / 13 * Math.PI, 0.105);
    const petal = oval(group, 'Carved leaf accent on jamb', palette.honey, [px, py, depth / 2 + 0.030], [0.035, 0.061, 0.030]);
    petal.rotation.z = i / 13 * Math.PI - Math.PI / 2;
  }
  return group;
}

function lamp(parent, x, y, z, scale = 1, power = 4) {
  const lamp = groupAt(parent, 'Brass oil lamp', [x, y, z]);
  lamp.scale.setScalar(scale);
  turned(lamp, 'Turned oil-lamp base and bowl', palette.brass, [[0, 0], [0.16, 0], [0.17, 0.032], [0.072, 0.11],
    [0.042, 0.45], [0.09, 0.48], [0.17, 0.50], [0.20, 0.56], [0.17, 0.57], [0.09, 0.53], [0, 0.52]], [0, 0, 0]);
  for (const dx of [-0.04, 0.065]) {
    const flame = oval(lamp, 'Lamp flame', palette.flame, [dx, 0.605, 0.022], [0.025, 0.062, 0.025]);
    flame.rotation.z = dx * 3.5;
  }
  const light = new THREE.PointLight('#ffb76c', power * 0.87, 4.75, 2);
  light.position.set(0, 0.72, 0.12);
  lamp.add(light);
}

function royalDoor(parent, x, z, {jamb = true, reverse = false} = {}) {
  const door = groupAt(parent, 'FIXED locked teal doorway', [x, 0, z]);
  if (reverse) door.rotation.y = Math.PI;
  const shape = new THREE.Shape();
  shape.moveTo(-0.94, 0.045);
  shape.lineTo(0.94, 0.045);
  shape.lineTo(0.94, 1.94);
  for (let i = 0; i <= 54; i++) {
    const a = i * Math.PI / 54;
    const r = 0.94 + 0.054 * Math.sin(a * 9) ** 2;
    shape.lineTo(Math.cos(a) * r, 1.94 + Math.sin(a) * r);
  }
  shape.closePath();
  mount(door, 'Carved teal door silhouette', new THREE.ExtrudeGeometry(shape,
    {depth: 0.16, bevelSize: 0.014, bevelThickness: 0.013, bevelSegments: 2}), palette.tealDark, [0, 0, 0]);
  for (let i = 0; i < 10; i++) {
    const x = (i - 4.5) * 0.185;
    const height = 1.86 + 0.93 * Math.sqrt(1 - ((Math.abs(x) + 0.059) / 0.95) ** 2);
    block(door, 'Oiled vertical door plank', palette.teal, [x, height / 2 + 0.05, 0.173], [0.175, height, 0.046]);
  }
  for (const y of [0.26, 1.34, 1.89]) {
    for (const side of [-1, 1]) {
      block(door, 'Raised door rail', palette.tealDark, [side * 0.47, y, 0.203], [0.88, 0.090, 0.061]);
      for (const offset of [-0.28, 0.28]) oval(door, 'Hammered brass nail', palette.brass,
        [side * 0.47 + offset, y, 0.241], [0.032, 0.032, 0.018]);
    }
  }
  block(door, 'Brass slide-bolt track', palette.brass, [0, 1.11, 0.24], [0.88, 0.066, 0.056]);
  for (const side of [-1, 1]) block(door, 'Brass keeper', palette.polish, [side * 0.24, 1.11, 0.29], [0.095, 0.10, 0.09]);
  line(door, 'Locked shackle', palette.polish, [[-0.072, 0.936, 0.339], [-0.072, 1.09, 0.339], [0, 1.135, 0.339],
    [0.072, 1.09, 0.339], [0.072, 0.936, 0.339]], 0.017);
  block(door, 'Brass padlock body', palette.brass, [0, 0.908, 0.339], [0.207, 0.160, 0.074]);
  oval(door, 'Padlock keyhole', palette.dark, [0, 0.914, 0.383], [0.017, 0.028, 0.005]);
  if (jamb) arch(door, 0, 0.15, 1.94, 1.94);
  return door;
}

function windowBay(parent, x, y, z, width, height, night = false) {
  const bay = groupAt(parent, 'Latticed palace window', [x, y, z]);
  block(bay, 'Setback window recess', palette.dark, [0, 0, 0], [width, height, 0.08]);
  block(bay, 'Depth behind lattice', palette.glass, [0, 0, 0.03], [width * 0.87, height * 0.91, 0.014]);
  for (const sign of [-1, 1]) {
    block(bay, 'Cut frame stile', palette.trim, [sign * width / 2, 0, 0.07], [0.125, height + 0.14, 0.19]);
    block(bay, 'Cut frame lintel', palette.trim, [0, sign * height / 2, 0.07], [width + 0.14, 0.11, 0.19]);
  }
  for (let row = 0; row < 6; row++) {
    for (let col = 0; col < 4; col++) {
      for (const side of [-1, 1]) {
        const slat = block(bay, 'Diagonal timber lattice', palette.wood,
          [(col - 1.5) * width * 0.23, (row - 2.5) * height * 0.148, 0.085], [0.024, height * 0.198, 0.049]);
        slat.rotation.z = side * 0.52;
      }
    }
  }
  if (night) oval(bay, 'Moon beyond glass', new THREE.MeshBasicMaterial({color: '#d3dcfa'}), [0.28, 0.40, 0.063], [0.129, 0.129, 0.006]);
  return bay;
}

function planter(parent, x, z, scale) {
  const planter = groupAt(parent, 'Terracotta urn and foliage', [x, 0, z]);
  planter.scale.setScalar(scale);
  turned(planter, 'Wheel-thrown urn', matte('#9d614e'), [[0, 0], [0.19, 0], [0.24, 0.07], [0.32, 0.24],
    [0.30, 0.42], [0.23, 0.53], [0.27, 0.56], [0.27, 0.60], [0.18, 0.60], [0.18, 0.55]], [0, 0, 0]);
  for (let i = 0; i < 36; i++) {
    const a = i * 2.40, r = 0.13 + (i % 9) * 0.042;
    const leaf = oval(planter, 'Modeled leaf', palette.green[i % 3], [Math.cos(a) * r, 0.55 + (i % 7) * 0.11, Math.sin(a) * r],
      [0.082, 0.028, 0.196]);
    leaf.rotation.set((i % 4 + 1) * 0.19, a, 0.20 * Math.sin(a));
  }
}

function exterior(root) {
  floor(root, 10.5, 8.2, 0.48, false, 0.83);
  const façade = groupAt(root, 'Palace façade on stepped plinth', [0, 0.45, -0.20]);
  royalDoor(façade, 0, -0.13);
  wall(façade, -3.35, -0.34, 4.35, 3.6);
  wall(façade, 3.35, -0.34, 4.35, 3.6);
  wall(façade, 0, -0.35, 11, 4.78);
  block(façade, 'Projecting gallery canopy', palette.honey, [0, 3.54, 0.02], [11.2, 0.22, 0.72]);
  block(façade, 'Roofline frieze', palette.honey, [0, 4.46, 0.03], [11.2, 0.14, 0.54]);
  for (const x of [-4.9, -3.35, -1.98, 1.98, 3.35, 4.9]) {
    pillar(façade, x - 0.43, 0.25, 3.49, 0.28);
    windowBay(façade, x, 2.08, -0.14, 0.75, 1.28);
    windowBay(façade, x, 4.04, -0.11, 0.75, 0.67);
  }
  for (let i = -12; i <= 12; i++) {
    turned(façade, 'Stone roof finial', palette.trim, [[0, 0], [0.10, 0.02], [0.072, 0.10], [0.096, 0.15], [0.016, 0.27], [0, 0.29]],
      [i * 0.43, 4.71, 0.02], 12);
  }
  for (let i = 0; i < 4; i++) {
    block(root, 'Individual sandstone step', palette.ashlar[i], [0, 0.057 + i * 0.109, 0.89 - i * 0.238],
      [4.99 - i * 0.17, 0.124, 1.45 - i * 0.18]);
  }
  pillar(root, -2.72, 1.88, 3.60, 0.43);
  lamp(root, -1.90, 0.12, 1.06, 1.1, 5);
  lamp(root, 1.74, 0.18, 0.88, 0.88, 5);
  planter(root, -2.06, 2.06, 0.79);
  planter(root, 3.16, 0.29, 1.35);
}

function circularWall(deck, radius) {
  const sector = groupAt(deck, 'MOVING curved inner chamber wall', [0, 0, 0]);
  const count = 13, start = 0.87 * Math.PI, extent = 1.25 * Math.PI;
  for (let j = 0; j < count; j++) {
    const angle = start + (j + 0.5) * extent / count;
    const section = groupAt(sector, 'Interior wall bay', [radius * Math.cos(angle), 0, radius * Math.sin(angle)]);
    section.rotation.y = -angle - Math.PI / 2;
    const width = radius * extent / count;
    for (let row = 0; row < 7; row++) {
      const material = row > 1 && row < 5 ? palette.tealDark : palette.ashlar[(j * 3 + row) % 5];
      block(section, 'Curved bay block', material, [0, 0.205 + 0.42 * row, 0], [width + 0.015, 0.414, 0.19]);
    }
    if (j % 3 === 1) {
      block(section, 'Vertical carved divider', palette.honey, [0, 1.48, 0.11], [0.066, 2.90, 0.11]);
    } else {
      oval(section, 'Painted circular wall medallion', palette.brass, [0, 1.58, 0.104], [0.118, 0.146, 0.012]);
      for (const sign of [-1, 1]) {
        const leaf = oval(section, 'Gold leaf motif', palette.polish, [sign * 0.128, 1.48, 0.122], [0.024, 0.063, 0.012]);
        leaf.rotation.z = sign * 0.69;
      }
    }
    for (const y of [0.73, 2.04]) block(section, 'Layered inner frieze', palette.trim, [0, y, 0.092], [width, 0.055, 0.08]);
  }
}

const PLATFORM_RADIUS = 2.22;
const FIXED_DOOR_LOCATION = [-2.72, 0, 2.29];
const FIXED_DOOR_YAW = 0.23;
function platform(root, {cutaway, showCrown = true} = {}) {
  const fixed = groupAt(root, 'FIXED foundation and doorway', [0, 0, 0]);
  const deck = groupAt(root, 'ROTATES as a single rigid inner chamber', [0, 0, 0]);
  const y = cutaway ? 0.52 : 0.025;
  deck.position.y = y;
  if (cutaway) {
    turned(fixed, 'Stationary stepped stone foundation', palette.honey, [[0, -0.12], [2.82, -0.12], [2.82, 0.02], [2.47, 0.03], [2.47, 0.14], [0, 0.14]], [0, 0, 0], 100);
    for (const radius of [1.60, 2.07]) {
      mount(fixed, 'Stationary bronze ring track', new THREE.TorusGeometry(radius, 0.033, 10, 112), palette.brass, [0, 0.151, 0]).rotation.x = Math.PI / 2;
    }
    for (let i = 0; i < 12; i++) {
      const a = i * TWO_PI / 12;
      const caster = groupAt(deck, 'Wheel bogie bolted to the moving deck', [2.06 * Math.cos(a), -0.216, 2.06 * Math.sin(a)]);
      caster.rotation.y = -a;
      block(caster, 'Wheel fork housing', palette.iron, [0, 0.093, 0], [0.17, 0.137, 0.23]);
      const wheel = mount(caster, 'Load wheel on annular rail', new THREE.CylinderGeometry(0.121, 0.121, 0.115, 28), palette.brass, [0, 0, 0]);
      wheel.rotation.z = Math.PI / 2;
      for (let mark = 0; mark < 3; mark++) {
        const face = mark * TWO_PI / 3;
        oval(wheel, 'Dark wheel-face rivet', palette.iron, [0.073 * Math.cos(face), -0.057, 0.073 * Math.sin(face)],
          [0.013, 0.005, 0.013]);
      }
      oval(caster, 'Axle cap', palette.polish, [0.07, 0, 0], [0.019, 0.043, 0.043]);
    }
    const portal = groupAt(fixed, 'Fixed portal outside the chamber sweep', FIXED_DOOR_LOCATION);
    portal.rotation.y = FIXED_DOOR_YAW;
    portal.scale.setScalar(0.78);
    royalDoor(portal, 0, 0);
    block(portal, 'Stationary doorway threshold', palette.honey, [0, -0.021, 0.11], [2.86, 0.185, 1.15]);
    block(fixed, 'Fixed stone return from the threshold to the plinth', palette.honey, [-2.10, -0.02, 1.80], [1.22, 0.16, 0.87]);
    wall(fixed, 2.64, -0.83, 1.2, 3.13, -Math.PI / 2);
    pillar(fixed, 2.70, 0.02, 3.19, 0.32);
  } else {
    floor(fixed, 10.5, 14.4, 1.85, true, 0.92);
    const surround = wall(fixed, -3.31, 0, 6.38, 3.45, Math.PI / 2);
    surround.name = 'Fixed outer vault wall';
    wall(fixed, 0, -2.89, 7.08, 3.51);
    block(fixed, 'Vault ceiling outside the wheel assembly', palette.wood, [-0.07, 3.55, 1.95], [10.5, 0.15, 10.55]).castShadow = false;
    royalDoor(fixed, FIXED_DOOR_LOCATION[0], FIXED_DOOR_LOCATION[2]).rotation.y = FIXED_DOOR_YAW;
  }
  const base = [[0, -0.13], [PLATFORM_RADIUS - 0.025, -0.13], [PLATFORM_RADIUS, -0.075],
    [PLATFORM_RADIUS, -0.016], [PLATFORM_RADIUS - 0.022, 0], [0, 0]];
  turned(deck, 'Circular dark stone turntable', palette.slate[2], base, [0, 0, 0], 128);
  for (const radius of [1.32, 2.16]) {
    mount(deck, 'Thin circular floor inlay', new THREE.TorusGeometry(radius, 0.012, 8, 120), palette.slate[0], [0, 0.008, 0]).rotation.x = Math.PI / 2;
  }
  circularWall(deck, 2.06);
  const pedestal = groupAt(deck, 'Pedestal travels with the chamber', [0, 0, -0.18]);
  turned(pedestal, 'Carved pedestal', palette.honey, [[0, 0], [0.52, 0], [0.54, 0.07], [0.46, 0.14], [0.36, 0.19],
    [0.36, 0.61], [0.46, 0.68], [0.44, 0.77], [0, 0.77]], [0, 0, 0]);
  const drape = [[0.505, 0.535], [0.554, 0.55], [0.54, 0.61], [0.476, 0.741], [0.449, 0.778], [0.402, 0.788], [0, 0.791]];
  const velvet = turned(pedestal, 'Velvet crown table cloth', palette.burgundy, drape, [0, 0, 0], 96);
  const cloth = velvet.geometry.attributes.position;
  for (let i = 0; i < cloth.count; i++) {
    const x = cloth.getX(i), z = cloth.getZ(i), height = cloth.getY(i);
    const r = Math.hypot(x, z);
    if (r < 0.44) continue;
    const a = Math.atan2(z, x), ripple = (0.023 * Math.sin(12 * a) + 0.010 * Math.sin(18 * a)) * (1 - THREE.MathUtils.smoothstep(height, 0.53, 0.78));
    cloth.setXYZ(i, (r + ripple) * Math.cos(a), height + ripple * 0.45, (r + ripple) * Math.sin(a));
  }
  velvet.geometry.computeVertexNormals();
  const hem = Array.from({length: 96}, (_, i) => {
    const a = i * TWO_PI / 96;
    const r = 0.555 + 0.021 * Math.sin(12 * a) + 0.009 * Math.sin(18 * a);
    return [r * Math.cos(a), 0.553 + (r - 0.555) * 0.45, r * Math.sin(a)];
  });
  line(pedestal, 'Gold-stitched velvet hem', palette.brass, hem, 0.009, true);
  if (showCrown) {
    const crown = createRoyalCrown();
    pedestal.add(crown);
    crown.position.y = 0.80;
    crown.rotation.y = 0.23;
  }
  for (const [x, z] of [[-1.30, -1.20], [1.29, -1.11]]) {
    turned(deck, 'Carved plinth supporting an oil lamp', palette.honey,
      [[0, 0], [0.17, 0], [0.19, 0.055], [0.121, 0.102], [0.11, 0.360], [0.18, 0.393], [0.18, 0.43], [0, 0.43]], [x, 0, z]);
    lamp(deck, x, 0.428, z, 0.75, 5);
  }
  return {fixed, deck, pedestal};
}

function rice(parent, inside, baseHeight) {
  const count = 92;
  const geometry = new THREE.SphereGeometry(1, 7, 5);
  const grains = new THREE.InstancedMesh(geometry, palette.cream, count);
  grains.name = inside ? 'Rice riding the inside of the seam' : 'Rice on the fixed floor';
  grains.castShadow = true;
  const grain = new THREE.Object3D();
  let seed = inside ? 907321 : 340823;
  const rand = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  for (let i = 0; i < count; i++) {
    const a = 1.78 + 0.59 * rand();
    const radius = PLATFORM_RADIUS + (inside ? -1 : 1) * (0.025 + 0.32 * rand() ** 1.5);
    grain.position.set(Math.cos(a) * radius, baseHeight + 0.010, Math.sin(a) * radius - 0.003);
    grain.rotation.set(0, i * 2.4, 0);
    grain.scale.set(0.021 + rand() * 0.009, 0.008, 0.010);
    grain.updateMatrix();
    grains.setMatrixAt(i, grain.matrix);
  }
  parent.add(grains);
}

function bed(parent) {
  const bed = groupAt(parent, 'Low timber bed with indigo linen', [-1.61, 0, -0.53]);
  for (const x of [-0.54, 0.54]) {
    for (const z of [-0.79, 0.79]) {
      turned(bed, 'Turned timber bed post', palette.wood, [[0, 0], [0.10, 0.025], [0.075, 0.14], [0.104, 0.20],
        [0.066, 0.58], [0.095, 0.61], [0.049, 0.70], [0, 0.73]], [x, 0, z], 18);
    }
  }
  block(bed, 'Timber bed frame', palette.wood, [0, 0.322, 0], [1.15, 0.21, 1.84]);
  block(bed, 'Deep indigo bedcover', palette.indigo, [0, 0.453, 0], [1.15, 0.20, 1.85]);
  block(bed, 'Hanging folded blanket edge', palette.indigo, [0, 0.401, 0.852], [1.19, 0.225, 0.21]);
  for (let stripe = -5; stripe <= 5; stripe++) {
    const x = stripe * 0.10;
    line(bed, 'Raised folded bedcover seam', matte('#344166'), [[x, 0.558, -0.64], [x - 0.016, 0.559, 0.06],
      [x + 0.006, 0.558, 0.59], [x - 0.015, 0.552, 0.84], [x, 0.423, 0.959]], 0.014);
  }
  block(bed, 'Brass-colored woven bedcover trim', palette.brass, [0, 0.329, 0.969], [1.12, 0.038, 0.020]);
  for (let i = -5; i <= 5; i++) oval(bed, 'Embroidered blanket dot', palette.polish, [i * 0.091, 0.363, 0.968], [0.019, 0.015, 0.005]);
  const pillow = oval(bed, 'Indigo bolster', palette.indigo, [0, 0.59, -0.61], [0.47, 0.142, 0.16]);
  pillow.rotation.y = -0.06;
}

function hangCurtain(window, side) {
  const fabric = cloth('#2d3b62');
  fabric.side = THREE.DoubleSide;
  const surface = new THREE.PlaneGeometry(1, 1, 35, 28);
  const pos = surface.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const u = pos.getX(i) + 0.5, t = pos.getY(i) + 0.5;
    const tied = Math.exp(-(((t - 0.33) / 0.24) ** 2));
    const width = 0.42 - 0.21 * tied;
    pos.setXYZ(i, side * (0.52 + 0.15 * tied + (u - 0.60) * width),
      -0.81 + t * 1.58 + 0.022 * Math.sin(u * TWO_PI), 0.24 + 0.075 * Math.sin(u * 27 + 0.5 * t));
  }
  surface.computeVertexNormals();
  mount(window, 'Pleated indigo curtain with tied waist', surface, fabric, [0, 0, 0]);
  line(window, 'Cord curtain tieback', palette.brass, [[side * 0.51, -0.29, 0.25], [side * 0.63, -0.28, 0.35],
    [side * 0.77, -0.32, 0.32], [side * 0.80, -0.42, 0.27]], 0.016);
}

function mirrorRoom(root, populated, animate) {
  floor(root, 8.5, animate ? 12.9 : 9.6, animate ? 0.42 : -1.23, false);
  wall(root, -2.03, -2.60, 4.00, 3.32);
  wall(root, 2.95, -2.60, 2.05, 3.32);
  block(root, 'Secret passage lintel', palette.honey, [0.98, 3.12, -2.55], [2.11, 0.36, 0.67]);
  wall(root, -3.82, -0.53, 4.14, 3.32, Math.PI / 2);
  wall(root, 0.14, -4.20, 3.20, 3.29, Math.PI / 2);
  wall(root, 1.76, -4.20, 3.20, 3.29, -Math.PI / 2);
  wall(root, 0.99, -5.62, 1.81, 3.29);
  if (animate) {
    // A reverse wall beyond the cameras gives the mirror a real, softly lit room to reflect.
    wall(root, 0, 6.52, 8.3, 3.32, Math.PI);
  }
  block(root, 'Bedroom ceiling and overhead depth', palette.wood, [-0.10, 3.43, animate ? 1.35 : 0.66],
    [8.01, 0.18, animate ? 10.4 : 7.2]).castShadow = false;
  for (const x of [-2.9, -1.35, 0.25, 1.85, 3.36]) {
    block(root, 'Exposed overhead timber beam', palette.wood, [x, 3.28, -1.43], [0.19, 0.20, 2.54]);
  }
  const window = windowBay(root, -1.95, 2.03, -2.46, 1.05, 1.35, true);
  for (const side of [-1, 1]) hangCurtain(window, side);
  line(window, 'Brass curtain rod', palette.brass, [[-0.84, 0.79, 0.28], [0, 0.79, 0.28], [0.84, 0.79, 0.28]], 0.029);
  const tapestry = groupAt(root, 'Royal woven wall hanging', [-0.53, 2.03, -2.42]);
  block(tapestry, 'Indigo runner backcloth', palette.indigo, [0, 0, 0], [0.53, 0.84, 0.031]);
  for (const side of [-1, 1]) block(tapestry, 'Woven vertical border', palette.brass, [side * 0.225, 0, 0.026], [0.024, 0.80, 0.015]);
  for (const y of [-0.23, 0, 0.23]) {
    block(tapestry, 'Woven diamond motif', palette.brass, [0, y, 0.024], [0.143, 0.143, 0.015]).rotation.z = Math.PI / 4;
  }
  bed(root);
  const rug = groupAt(root, 'Woven bedroom carpet', [-0.82, 0.012, 1.4]);
  block(rug, 'Muted burgundy carpet', palette.carpet, [0, 0, 0], [3.05, 0.018, 1.47]);
  for (const side of [-1, 1]) block(rug, 'Carpet woven border', palette.brass, [0, 0.015, side * 0.642], [2.86, 0.008, 0.026]);
  for (let i = -9; i <= 9; i++) {
    const pattern = block(rug, 'Carpet stitched diamond', palette.burgundy, [i * 0.147, 0.016, 0], [0.081, 0.008, 0.081]);
    pattern.rotation.y = Math.PI / 4;
  }
  pillar(root, -2.80, 1.23, 3.16, 0.36);
  turned(root, 'Bedroom oil lamp stand', palette.wood,
    [[0, 0], [0.19, 0], [0.18, 0.07], [0.09, 0.16], [0.09, 0.39], [0.17, 0.43], [0.17, 0.47], [0, 0.47]], [-0.91, 0, -2.27]);
  lamp(root, -0.91, 0.467, -2.27, 0.91, 6);
  lamp(root, 1.35, 0.002, -4.45, 0.67, 6);
  const pivot = groupAt(root, 'Hinged brass mirror reveals the passage', [0.10, 0.022, -2.44]);
  pivot.rotation.y = -0.76;
  const width = 1.27, height = 2.48;
  block(pivot, 'Timber backing on mirror', palette.wood, [width / 2, height / 2, -0.044], [width + 0.17, height + 0.19, 0.10]);
  const glass = new Reflector(new THREE.PlaneGeometry(width, height),
    {color: '#b7bac8', textureWidth: 768, textureHeight: 768, clipBias: 0.004});
  glass.name = 'Live mirror reflection';
  glass.position.set(width / 2, height / 2, 0.025);
  pivot.add(glass);
  for (const x of [-0.031, width + 0.031]) block(pivot, 'Gilded mirror stile', palette.brass, [x, height / 2, 0.067], [0.083, height + 0.18, 0.125]);
  for (const y of [-0.045, height + 0.052]) block(pivot, 'Gilded mirror rail', palette.brass, [width / 2, y, 0.067], [width + 0.17, 0.099, 0.129]);
  line(pivot, 'Crest above the gilded glass', palette.polish, [[0.14, height + 0.09, 0.08], [0.39, height + 0.15, 0.08],
    [width / 2, height + 0.30, 0.08], [0.88, height + 0.15, 0.08], [1.12, height + 0.09, 0.08]], 0.032);
  for (const y of [0.28, 1.99]) {
    mount(root, 'Stone-anchored brass mirror hinge', new THREE.CylinderGeometry(0.047, 0.047, 0.21, 22), palette.brass, [0.10, y, -2.44]);
  }
  block(root, 'Low jewelry chest by frame edge', palette.wood, [2.02, 0.28, 0.15], [0.57, 0.55, 0.49]);
  for (const x of [1.81, 2.23]) block(root, 'Chest corner hardware', palette.brass, [x, 0.31, 0.397], [0.07, 0.42, 0.041]);
  if (populated) {
    const king = createRoyalActor('king', {expression: 'reveal', animate});
    king.position.set(-0.77, 0, -0.16);
    king.rotation.y = 0.31;
    const minister = createRoyalActor('minister', {expression: 'reveal', animate});
    minister.position.set(0.58, 0.012, -0.99);
    minister.rotation.set(0, -0.28, -0.065);
    root.add(king, minister);
  }
}

export const PALACE_VIEWS = {
  entry: {position: [3.90, 2.55, 6.26], target: [-0.06, 1.89, -0.10], fov: 39},
  vault: {position: [2.98, 1.73, 5.83], target: [-0.68, 1.02, 0.24], fov: 44},
  cutaway: {position: [4.12, 4.95, 7.65], target: [-0.29, 1.01, 0.23], fov: 42},
  mirror: {position: [2.66, 1.94, 4.78], target: [-0.33, 1.27, -1.87], fov: 37},
  reveal: {position: [0.82, 1.53, 4.84], target: [-0.13, 1.19, -0.63], fov: 48},
};

function lights(scene, view) {
  const outside = view === 'entry';
  const cutaway = view === 'cutaway';
  const bedroom = view === 'mirror' || view === 'reveal';
  scene.add(new THREE.HemisphereLight(outside ? '#e0d9ff' : '#aec1f5', '#6f4a48', outside ? 1.55 : cutaway ? 1.27 : 0.99));
  const key = new THREE.DirectionalLight(bedroom ? '#ffdcb9' : '#ffdda8', outside ? 2.48 : cutaway ? 2.26 : bedroom ? 1.61 : 1.80);
  key.name = 'Warm directional key';
  key.position.set(bedroom ? -4.2 : -2.8, bedroom ? 3.4 : 5.6, 4.7);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, {left: -6, right: 6, top: 6, bottom: -6, far: 23});
  key.shadow.normalBias = 0.027;
  key.shadow.radius = 3;
  key.shadow.bias = -0.00012;
  scene.add(key);
  const rim = new THREE.DirectionalLight('#87aaff', outside ? 1.08 : cutaway ? 1.67 : 1.30);
  rim.position.set(4.5, 3.0, -3.9);
  scene.add(rim);
  if (bedroom) {
    const window = new THREE.SpotLight('#8cabf4', 17, 7, 0.55, 0.83, 2);
    window.name = 'Blue spill from the latticed window';
    window.position.set(-1.86, 2.68, -2.13);
    window.target.position.set(0.41, 0.97, 0.23);
    scene.add(window, window.target);
    const faceFill = new THREE.PointLight('#ffe6cd', 5.0, 5.5, 2);
    faceFill.name = 'Soft reflected lantern light on faces';
    faceFill.position.set(0.66, 1.94, 1.71);
    scene.add(faceFill);
  }
}

export function createPalaceSet(view, {rotation = 0, animate = false} = {}) {
  if (!PALACE_VIEWS[view]) throw new Error(`Unknown palace view ${view}`);
  const scene = new THREE.Scene();
  scene.name = `Palace ${view}`;
  scene.background = new THREE.Color(view === 'entry' ? '#bba8bf' : '#252636');
  if (view === 'cutaway') scene.fog = new THREE.Fog(scene.background, 17, 32);
  lights(scene, view);
  const root = groupAt(scene, 'Palace construction', [0, 0, 0]);
  if (view === 'entry') exterior(root);
  if (view === 'vault' || view === 'cutaway') {
    const cutaway = view === 'cutaway';
    const {deck, fixed} = platform(root, {cutaway, showCrown: !cutaway});
    deck.rotation.y = rotation;
    if (!cutaway) {
      rice(fixed, false, 0);
      rice(deck, true, 0);
    } else {
      const plinthSurface = mount(root, 'Cutaway studio shadow surface', new THREE.PlaneGeometry(300, 300),
        matte('#252c3c'), [0, -0.127, 0]);
      plinthSurface.rotation.x = -Math.PI / 2;
      plinthSurface.castShadow = false;
    }
  }
  if (view === 'mirror' || view === 'reveal') mirrorRoom(root, view === 'reveal', animate);
  return scene;
}
