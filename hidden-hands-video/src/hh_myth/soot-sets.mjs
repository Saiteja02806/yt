import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {createSootPouch} from './soot-pouch.mjs';

const chamberOffset = -0.95;
const chamberZ = (z) => z + chamberOffset;

export const SOOT_SHOTS = {
  road: {position: [1.78, 1.25, 3.83], target: [-0.10, 0.67, -0.55], fov: 39, background: '#bbcdd8', fog: [13, 28]},
  court: {position: [2.68, 1.91, 4.75], target: [0.17, 1.08, -1.55], fov: 35},
  coins: {position: [0.55, 1.43, -0.08], target: [-0.20, 0.67, -1.31], fov: 37},
  threshold: {position: [2.38, 1.63, 4.65], target: [0.03, 1.07, -0.49], fov: 33},
  chamber: {position: [1.65, 1.42, -3.62], target: [-0.18, 1.09, -0.46], fov: 36, background: '#100f18'},
  bell: {position: [0.77, 1.44, chamberZ(1.30)], target: [0.04, 0.97, chamberZ(-1.20)], fov: 46, background: '#100f18'},
  charcoal: {position: [-0.94, 1.28, chamberZ(0.30)], target: [-0.31, 0.83, chamberZ(-1.15)], fov: 35, background: '#100f18'},
  palms: {position: [0.16, 1.06, 2.88], target: [0.00, 0.91, 0.06], fov: 34},
};

const blockGeometry = new RoundedBoxGeometry(1, 1, 1, 2, 0.052);
const sphereGeometry = new THREE.SphereGeometry(1, 20, 14);

function tileNoise(u, v, columns, rows, seed) {
  const x = u * columns;
  const y = v * rows;
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const sx = THREE.MathUtils.smoothstep(x - ix, 0, 1);
  const sy = THREE.MathUtils.smoothstep(y - iy, 0, 1);
  const hash = (column, row) => {
    const wrappedX = (column + columns) % columns;
    const wrappedY = (row + rows) % rows;
    const key = Math.imul(wrappedX + seed, 374761393) ^ Math.imul(wrappedY + 7, 668265263);
    return ((Math.imul(key ^ (key >>> 13), 1274126177) >>> 0) / 4294967296) - 0.5;
  };
  return THREE.MathUtils.lerp(
    THREE.MathUtils.lerp(hash(ix, iy), hash(ix + 1, iy), sx),
    THREE.MathUtils.lerp(hash(ix, iy + 1), hash(ix + 1, iy + 1), sx),
    sy,
  );
}

function surfaceMap(name, sample, size = 128) {
  const pixels = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const tone = THREE.MathUtils.clamp(sample(x / size, y / size), 0, 255);
      const index = (y * size + x) * 4;
      pixels.set([tone, tone, tone, 255], index);
    }
  }
  const texture = new THREE.DataTexture(pixels, size, size);
  texture.name = name;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  return texture;
}

const graniteMap = surfaceMap('Granite mineral grain', (u, v) => {
  const mica = tileNoise(u, v, 89, 97, 113);
  const crystals = tileNoise(u, v, 39, 43, 41);
  const mineralCloud = tileNoise(u, v, 8, 7, 89);
  return 176 + mineralCloud * 36 + crystals * 62 + mica * 31
    + (mica > 0.31 ? 19 : 0) - (crystals < -0.31 ? 24 : 0);
});

const timberMap = surfaceMap('Longitudinal hardwood grain', (u, v) => {
  const warpedU = u + 0.04 + tileNoise(u, v, 5, 3, 49) * 0.028;
  const earlywood = tileNoise(warpedU, v, 17, 3, 63);
  const fibers = tileNoise(warpedU, v, 92, 7, 31);
  return 166 + earlywood * 72 + fibers * 48 - (earlywood < -0.23 ? 20 : 0);
});

const textileMap = surfaceMap('Woven textile grain', (u, v) => {
  const warp = Math.sin(2 * Math.PI * 43 * u);
  const weft = Math.sin(2 * Math.PI * 43 * v);
  return 191 + warp * 7 + weft * 7 + warp * weft * 15 + tileNoise(u, v, 11, 10, 12) * 25;
});

const earthMap = surfaceMap('Packed earth and gravel', (u, v) => {
  const grains = tileNoise(u, v, 91, 83, 5);
  const gravel = tileNoise(u, v, 31, 38, 67);
  return 187 + tileNoise(u, v, 9, 8, 13) * 44 + grains * 39 + gravel * 36
    - (gravel < -0.33 ? 25 : 0);
});

const brassMap = surfaceMap('Hand-worked brass', (u, v) =>
  216 + tileNoise(u, v, 11, 7, 113) * 35 + tileNoise(u, v, 57, 47, 92) * 18
);

const textured = (color, map, bumpScale, roughness) => new THREE.MeshStandardMaterial({
  color, roughness, map, bumpMap: map, bumpScale,
});
const stone = (color, bump = 0.028) => textured(color, graniteMap, bump, 0.92);
const wood = (color) => textured(color, timberMap, 0.025, 0.76);
const woven = (color, bump = 0.011) => textured(color, textileMap, bump, 0.90);
const metal = (color, roughness = 0.34) => new THREE.MeshStandardMaterial({color, metalness: 0.61, roughness});
const matte = (color) => new THREE.MeshStandardMaterial({color, roughness: 0.83});
const materials = {
  granite: ['#746c64', '#615751', '#867d72', '#675d56', '#797068'].map((color) => stone(color)),
  pavement: ['#766e64', '#685f56', '#807669', '#756c60'].map((color) => stone(color, 0.022)),
  chamber: ['#3b3942', '#312e38', '#47434b', '#3b3740'].map((color) => stone(color, 0.017)),
  joint: matte('#312521'),
  darkJoint: matte('#201c24'),
  trim: stone('#988b78', 0.025),
  relief: stone('#a0917b', 0.016),
  timber: ['#643c2b', '#6e422d', '#4f2e23', '#71452e'].map((color) => wood(color)),
  red: woven('#702930'),
  drape: woven('#275053'),
  gold: metal('#d39a48'),
  bellBrass: new THREE.MeshStandardMaterial({
    color: '#d4a054', map: brassMap, bumpMap: brassMap, bumpScale: 0.010, metalness: 0.54, roughness: 0.43,
  }),
  antique: metal('#8c663b', 0.46),
  iron: metal('#423639', 0.64),
  rope: woven('#99754e'),
  tether: woven('#b99b70'),
  flame: new THREE.MeshBasicMaterial({color: '#ffca70'}),
  flameCore: new THREE.MeshBasicMaterial({color: '#fff1ad'}),
  unlitStone: new THREE.MeshBasicMaterial({color: '#15151e'}),
  unlitObject: new THREE.MeshBasicMaterial({color: '#101017'}),
  coinGold: new THREE.MeshStandardMaterial({color: '#e8b969', metalness: 0.34, roughness: 0.36}),
  inspectionCloth: woven('#343a3e', 0.009),
  charcoal: matte('#28231f'),
};

function mesh(group, name, geometry, material, position, scale = [1, 1, 1]) {
  const object = new THREE.Mesh(geometry, material);
  object.name = name;
  object.position.set(...position);
  object.scale.set(...scale);
  object.castShadow = true;
  object.receiveShadow = true;
  group.add(object);
  return object;
}

const stoneBlockGeometries = new Map();

function stoneBlockGeometry(size) {
  const key = size.map((value) => value.toFixed(4)).join(',');
  if (!stoneBlockGeometries.has(key)) {
    const [width, height, depth] = size;
    const faceSizes = [[depth, height], [depth, height], [width, depth], [width, depth], [width, height], [width, height]];
    const geometry = blockGeometry.clone();
    const uv = geometry.attributes.uv;
    for (const {start, count, materialIndex} of geometry.groups) {
      const [horizontal, vertical] = faceSizes[materialIndex];
      for (let index = start; index < start + count; index++) {
        uv.setXY(index, uv.getX(index) * horizontal / 0.55, uv.getY(index) * vertical / 0.55);
      }
    }
    stoneBlockGeometries.set(key, geometry);
  }
  return stoneBlockGeometries.get(key);
}

function block(group, name, material, position, size) {
  const geometry = material.map === graniteMap ? stoneBlockGeometry(size) : blockGeometry;
  return mesh(group, name, geometry, material, position, size);
}
const sphere = (group, name, material, position, size) => mesh(group, name, sphereGeometry, material, position, size);

function roundProfile(group, name, material, profile, position, segments = 36) {
  const points = profile.map(([radius, height]) => new THREE.Vector2(radius, height));
  return mesh(group, name, new THREE.LatheGeometry(points, segments), material, position);
}

function cord(group, name, points, radius = 0.014, material = materials.rope) {
  const path = new THREE.CatmullRomCurve3(points.map((point) => new THREE.Vector3(...point)));
  return mesh(group, name, new THREE.TubeGeometry(path, 20, radius, 8, false), material, [0, 0, 0]);
}

function ground(group, stone, {width = 6, start = -6, end = 5} = {}) {
  const depth = end - start;
  block(group, 'Mortar bed', materials.joint, [0, -0.091, start + depth / 2], [width, 0.15, depth]);
  for (let row = 0; row < Math.ceil(depth / 1.32); row++) {
    const length = Math.min(1.32, depth - row * 1.32);
    for (let column = 0; column < 5; column++) {
      const tileWidth = width / 5;
      const surface = stone[(column * 7 + row * 3 + (column % 2) * row) % stone.length];
      block(group, 'Paving slab', surface,
        [(column - 2) * tileWidth, -0.046, start + row * 1.32 + length / 2],
        [tileWidth - 0.020, 0.092, length - 0.019]);
    }
  }
}

function masonry(group, {x = 0, z, width, height, stone, side = false}) {
  const wall = new THREE.Group();
  wall.position.set(x, 0, z);
  if (side) wall.rotation.y = Math.PI / 2;
  group.add(wall);
  block(wall, 'Mortar wall', stone[1], [0, height / 2, -0.15], [width, height, 0.28]);
  const rows = Math.ceil(height / 0.43);
  const rowHeight = height / rows;
  const columns = Math.ceil(width / 0.98);
  const rowWidth = width / columns;
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column <= columns; column++) {
      const left = Math.max(-width / 2, -width / 2 + (column - (row % 2) / 2) * rowWidth);
      const right = Math.min(width / 2, -width / 2 + (column + 1 - (row % 2) / 2) * rowWidth);
      if (right <= left) continue;
      block(wall, 'Dressed stone', stone[(column * 3 + row * 7) % stone.length],
        [(left + right) * 0.5, (row + 0.5) * rowHeight, ((row + column * 3) % 5) * 0.003],
        [right - left - 0.014, rowHeight - 0.013, 0.18]);
    }
  }
}

function shallowCarving(shape, depth = 0.28, bevel = 0.045) {
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth, bevelEnabled: true, bevelSegments: 2, bevelSize: bevel, bevelThickness: bevel, curveSegments: 6,
  });
  geometry.translate(0, 0, -depth * 0.72);
  return geometry;
}

function lotusGeometry() {
  const outline = new THREE.Shape();
  const step = Math.PI / 4;
  const polar = (angle, radius) => [Math.cos(angle) * radius, Math.sin(angle) * radius];
  outline.moveTo(...polar(-step / 2, 0.44));
  for (let index = 0; index < 8; index++) {
    const angle = index * step;
    outline.bezierCurveTo(
      ...polar(angle - step * 0.36, 1.18),
      ...polar(angle + step * 0.36, 1.18),
      ...polar(angle + step / 2, 0.44),
    );
  }
  outline.closePath();
  return shallowCarving(outline);
}

function elephantGeometry() {
  const outline = new THREE.Shape();
  outline.moveTo(-0.93, 0.11);
  outline.quadraticCurveTo(-0.84, 0.46, -0.44, 0.48);
  outline.quadraticCurveTo(0, 0.57, 0.34, 0.39);
  outline.quadraticCurveTo(0.69, 0.49, 0.81, 0.11);
  outline.quadraticCurveTo(0.86, -0.26, 0.97, -0.24);
  outline.quadraticCurveTo(1.09, -0.20, 1.10, -0.06);
  outline.quadraticCurveTo(1.14, -0.41, 0.95, -0.42);
  outline.quadraticCurveTo(0.71, -0.43, 0.65, -0.13);
  outline.lineTo(0.42, -0.10);
  outline.lineTo(0.37, -0.45);
  outline.lineTo(0.17, -0.45);
  outline.lineTo(0.15, -0.18);
  outline.lineTo(-0.42, -0.18);
  outline.lineTo(-0.54, -0.45);
  outline.lineTo(-0.77, -0.45);
  outline.lineTo(-0.73, -0.20);
  outline.quadraticCurveTo(-1.01, -0.18, -0.93, 0.11);
  outline.closePath();
  return shallowCarving(outline, 0.20, 0.027);
}

const lotusRelief = lotusGeometry();
const lotusRing = new THREE.TorusGeometry(0.93, 0.035, 5, 32);
const elephantRelief = elephantGeometry();

function rosette(group, x, y, z, radius, material = materials.relief) {
  mesh(group, 'Petaled lotus relief', lotusRelief, material, [x, y, z], [radius, radius, radius]);
  sphere(group, 'Lotus center', material, [x, y, z + radius * 0.055],
    [radius * 0.26, radius * 0.26, radius * 0.18]);
  mesh(group, 'Incised lotus border', lotusRing, material, [x, y, z - radius * 0.07],
    [radius, radius, radius]);
}

function elephantPanel(group, x, y, z) {
  mesh(group, 'Elephant procession relief', elephantRelief, materials.relief, [x, y, z], [0.147, 0.112, 0.08]);
  const ear = sphere(group, 'Elephant carved ear', materials.trim, [x + 0.061, y + 0.018, z + 0.007],
    [0.020, 0.026, 0.009]);
  ear.rotation.z = -0.36;
  block(group, 'Elephant carved saddle cloth', materials.trim, [x - 0.042, y + 0.009, z + 0.006],
    [0.084, 0.057, 0.015]);
}

function pillar(group, x, z, height = 3.35) {
  const stone = materials.granite;
  block(group, 'Pillar square plinth', stone[1], [x, 0.11, z], [0.77, 0.22, 0.78]);
  block(group, 'Pillar plinth molding', materials.trim, [x, 0.26, z], [0.69, 0.096, 0.69]);
  block(group, 'Pillar pedestal', stone[0], [x, 0.51, z], [0.57, 0.41, 0.57]);
  rosette(group, x, 0.51, z + 0.30, 0.117);
  block(group, 'Pillar neck molding', materials.trim, [x, 0.75, z], [0.60, 0.10, 0.60]);
  const length = height - 1.18;
  const shaft = new THREE.CylinderGeometry(0.26, 0.29, length, 8, 1);
  mesh(group, 'Octagonal granite shaft', shaft, stone[2], [x, 0.80 + length / 2, z]).rotation.y = Math.PI / 8;
  for (const side of [-1, 0, 1]) {
    const ribX = x + side * 0.178;
    const ribZ = z + (side === 0 ? 0.256 : 0.207);
    roundProfile(group, 'Miniature engaged pillar', stone[0], [
      [0, 0], [0.055, 0], [0.055, 0.09], [0.037, 0.13], [0.025, length - 0.13],
      [0.051, length - 0.085], [0.051, length], [0, length],
    ], [ribX, 0.80, ribZ], 12);
  }
  block(group, 'Pillar necking', materials.trim, [x, height - 0.36, z], [0.59, 0.10, 0.60]);
  block(group, 'Pillar corbel', stone[2], [x, height - 0.24, z], [0.71, 0.17, 0.69]);
  block(group, 'Pillar abacus', materials.trim, [x, height - 0.08, z], [0.84, 0.16, 0.82]);
}

function banner(group, x, top, z, width, length, color) {
  const parts = new THREE.PlaneGeometry(width, length, 28, 20);
  const positions = parts.attributes.position;
  const uv = parts.attributes.uv;
  for (let index = 0; index < positions.count; index++) {
    const u = uv.getX(index);
    const v = uv.getY(index);
    positions.setY(index, positions.getY(index) + (1 - v) ** 6 * Math.abs(u - 0.5) * 0.23);
    const fold = Math.cos(u * 6.8 * Math.PI + 0.44 * Math.sin(v * 3.5 + u * 7.0));
    const fall = 0.029 + (1 - v) * (0.030 + 0.019 * Math.sin(u * 9.7 + 0.67));
    positions.setZ(index, fold * fall + 0.015 * Math.cos(u * 9.3 + v * 2.7));
  }
  parts.computeVertexNormals();
  const cloth = color.clone();
  cloth.side = THREE.DoubleSide;
  mesh(group, 'Pleated hanging textile', parts, cloth, [x, top - length / 2, z]);
  mesh(group, 'Textile rod', new THREE.CylinderGeometry(0.025, 0.025, width + 0.22, 12),
    materials.antique, [x, top + 0.018, z]).rotation.z = Math.PI / 2;
  for (const side of [-1, 1]) {
    cord(group, 'Textile edge cord', [[x + side * width / 2, top, z + (side === -1 ? 0.036 : -0.036)],
      [x + side * width / 2, top - length * 0.53, z + side * -0.056],
      [x + side * width / 2, top - length + 0.115, z + side * -0.080]], 0.012);
  }
}

function lamp(group, x, y, z) {
  roundProfile(group, 'Cast brass oil bowl', materials.antique,
    [[0, 0], [0.069, 0], [0.098, 0.016], [0.119, 0.041], [0.125, 0.056], [0.098, 0.056], [0.069, 0.027], [0, 0.023]], [x, y, z]);
  const flame = sphere(group, 'Oil wick flame', materials.flame, [x, y + 0.104, z], [0.027, 0.058, 0.025]);
  flame.rotation.z = -0.24;
  flame.castShadow = false;
  sphere(group, 'Oil wick core', materials.flameCore, [x, y + 0.082, z + 0.012], [0.016, 0.030, 0.019]).castShadow = false;
  const light = new THREE.PointLight('#ffac60', 2.1, 1.9, 2);
  light.position.set(x, y + 0.17, z + 0.15);
  group.add(light);
}

function addPouch(group, x, y, z, stained = false) {
  const {group: pouch, knot} = createSootPouch(stained);
  pouch.position.set(x, y, z);
  group.add(pouch);
  return knot.add(pouch.position).toArray();
}

const roadCenter = (z) => -3.14 * THREE.MathUtils.smoothstep(-z, 0.3, 9.5);

function addRoadSky(group) {
  const dome = new THREE.SphereGeometry(25.6, 40, 24);
  const position = dome.attributes.position;
  const upper = new THREE.Color('#7d9fc1');
  const horizon = new THREE.Color('#cddbe0');
  const sunlitHaze = new THREE.Color('#edcfad');
  const shade = new THREE.Color();
  const colors = [];
  for (let i = 0; i < position.count; i++) {
    const height = position.getY(i) / 25.6;
    const towardSun = Math.max(0, -position.getX(i) / 25.6);
    const haze = (1 - THREE.MathUtils.smoothstep(height, 0.05, 0.28)) * towardSun ** 2 * 0.44;
    shade.copy(horizon).lerp(upper, THREE.MathUtils.smoothstep(height, -0.04, 0.58)).lerp(sunlitHaze, haze);
    colors.push(shade.r, shade.g, shade.b);
  }
  dome.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const sky = new THREE.Mesh(dome, new THREE.MeshBasicMaterial({
    vertexColors: true, side: THREE.BackSide, fog: false, toneMapped: false, depthWrite: false,
  }));
  sky.name = 'Morning sky gradient';
  sky.renderOrder = -5;
  group.add(sky);
}

function roadSurface(group) {
  const soil = new THREE.Color('#8f7052');
  const path = new THREE.Color('#c39971');
  const bank = new THREE.Color('#816b50');
  const shade = new THREE.Color();
  const geometry = new THREE.PlaneGeometry(18, 27, 96, 128);
  geometry.rotateX(-Math.PI / 2);
  geometry.translate(0, 0, -7.5);
  const position = geometry.attributes.position;
  const uv = geometry.attributes.uv;
  const colors = [];
  for (let index = 0; index < position.count; index++) {
    const x = position.getX(index);
    const z = position.getZ(index);
    const grit = tileNoise((x + 9) / 18, (z + 21) / 27, 65, 72, 33);
    const bankNoise = tileNoise((x + 9) / 18, (z + 21) / 27, 12, 13, 57);
    const distance = Math.abs(x - roadCenter(z));
    const verge = THREE.MathUtils.smoothstep(distance + bankNoise * 0.28, 0.88, 1.72);
    position.setY(index, -0.019 + grit * 0.042 + verge * (0.05 + bankNoise * 0.13));
    uv.setXY(index, x * 0.46, z * 0.46);
    shade.copy(path).lerp(soil, verge).lerp(bank, Math.max(0, bankNoise) * verge * 0.65);
    colors.push(shade.r, shade.g, shade.b);
  }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  const earth = new THREE.MeshStandardMaterial({
    vertexColors: true, map: earthMap, bumpMap: earthMap, bumpScale: 0.041, roughness: 0.98,
  });
  const terrain = mesh(group, 'Curving packed-earth road', geometry, earth, [0, 0, 0]);
  terrain.castShadow = false;
  return terrain;
}

function roadDressing(group) {
  const rock = new THREE.SphereGeometry(1, 23, 16);
  const vertices = rock.attributes.position;
  for (let index = 0; index < vertices.count; index++) {
    const [x, y, z] = [vertices.getX(index), vertices.getY(index), vertices.getZ(index)];
    const lump = 1 + Math.sin(3.9 * x + 3.1 * z) * Math.cos(3.2 * y - 2.7 * z) * 0.13
      + Math.sin(7.1 * z - 4.2 * y + x) * 0.042;
    vertices.setXYZ(index, x * lump, Math.max(-0.81, y * lump), z * lump);
  }
  rock.computeVertexNormals();
  let seed = 1031;
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  for (const [x, z, width, height, depth] of [
    [-1.96, 1.1, 0.83, 0.49, 0.59], [-1.62, -2.2, 0.81, 0.58, 0.64], [1.52, -2.9, 0.77, 0.67, 0.64],
    [-3.57, -4.8, 1.52, 0.97, 1.03], [0.32, -6.0, 1.04, 0.83, 0.74], [-5.45, -7.2, 0.87, 0.64, 0.63],
    [-6.6, -11.9, 2.02, 1.49, 1.56], [-4.99, -10.6, 0.92, 0.79, 0.86], [0.42, -10.5, 1.74, 1.30, 1.18],
    [-6.7, -16.1, 2.42, 2.1, 1.58], [-4.81, -15.1, 1.40, 1.43, 1.32], [1.65, -14.8, 2.06, 1.67, 1.15],
    [-8.0, -19.5, 2.13, 2.24, 1.77], [2.38, -20.7, 2.32, 1.78, 1.62],
  ]) {
    const parent = mesh(group, 'Weathered granite boulder', rock, materials.granite[Math.floor(random() * materials.granite.length)],
      [x, height * 0.52, z], [width, height, depth]);
    parent.rotation.y = Math.PI * random();
    parent.rotation.z = (random() - 0.5) * 0.30;
  }

  const pebbles = new THREE.InstancedMesh(rock, materials.granite[4], 113);
  pebbles.name = 'Roadside gravel and footpath stones';
  pebbles.receiveShadow = true;
  const dummy = new THREE.Object3D();
  for (let index = 0; index < pebbles.count; index++) {
    const z = 4.4 - random() * 15;
    const sign = index % 2 === 0 ? -1 : 1;
    const offset = index < 20 ? 0.43 + random() * 0.56 : 1.03 + random() * 1.22;
    const size = index < 20 ? 0.019 + random() * 0.021 : 0.031 + random() * 0.105;
    dummy.position.set(roadCenter(z) + sign * offset, 0.005 + size * 0.29, z);
    dummy.scale.set(size, size * (0.34 + random() * 0.34), size * (0.58 + random() * 0.60));
    dummy.rotation.set(0, random() * Math.PI, (random() - 0.5) * 0.3);
    dummy.updateMatrix();
    pebbles.setMatrixAt(index, dummy.matrix);
  }
  group.add(pebbles);

  const shoots = [];
  const leaves = [];
  const stems = [[-1.15, 0.9], [-1.27, 1.35], [-0.86, 1.81],
    [1.02, 0.32], [1.25, 0.62], [1.20, 1.19], [1.13, 1.56]];
  const bottom = new THREE.Color('#584a34');
  const tip = new THREE.Color('#a7a06a');
  const tint = new THREE.Color();
  for (let index = 0; index < 112; index++) {
    const z = stems[index]?.[1] ?? 3.7 - random() * 15.8;
    const x = stems[index]?.[0] ?? roadCenter(z) + (index % 2 === 0 ? -1 : 1) * (1.30 + random() * 1.89);
    for (let blade = 0; blade < 10; blade++) {
      const axis = random() * Math.PI * 2;
      const width = 0.014 + random() * 0.029;
      const height = (stems[index] ? 0.17 : 0.10) + random() * 0.25;
      const lean = height * (0.24 + random() * 0.60);
      const axisX = Math.cos(axis);
      const axisZ = Math.sin(axis);
      const lowLeft = [x - width * axisZ, 0.03, z + width * axisX];
      const lowRight = [x + width * axisZ, 0.03, z - width * axisX];
      const middleX = x + lean * axisX * 0.35;
      const middleZ = z + lean * axisZ * 0.35;
      const middleY = 0.03 + height * 0.66;
      const midWidth = width * 0.44;
      const midLeft = [middleX - midWidth * axisZ, middleY, middleZ + midWidth * axisX];
      const midRight = [middleX + midWidth * axisZ, middleY, middleZ - midWidth * axisX];
      const end = [x + lean * axisX, height * 0.86 + 0.03, z + lean * axisZ];
      shoots.push(...lowLeft, ...lowRight, ...midRight, ...lowLeft, ...midRight, ...midLeft, ...midLeft, ...midRight, ...end);
      tint.copy(bottom).lerp(tip, 0.65 + random() * 0.35);
      const lower = [bottom.r, bottom.g, bottom.b];
      const middle = [tint.r * 0.80, tint.g * 0.80, tint.b * 0.80];
      const tipColor = [tint.r, tint.g, tint.b];
      leaves.push(...lower, ...lower, ...middle, ...lower, ...middle, ...middle, ...middle, ...middle, ...tipColor);
    }
  }
  const grass = new THREE.BufferGeometry();
  grass.setAttribute('position', new THREE.Float32BufferAttribute(shoots, 3));
  grass.setAttribute('color', new THREE.Float32BufferAttribute(leaves, 3));
  grass.computeVertexNormals();
  mesh(group, 'Dry grass on the road verge', grass, new THREE.MeshStandardMaterial({
    vertexColors: true, side: THREE.DoubleSide, roughness: 0.95,
  }), [0, 0, 0]).castShadow = false;
}

function discoverPouch(group) {
  addRoadSky(group);
  const terrain = roadSurface(group);
  roadDressing(group);
  const gate = new THREE.Group();
  gate.name = 'Roadside granite gateway';
  gate.position.set(roadCenter(-9.75), 0.03, -9.75);
  gate.rotation.y = 0.13;
  group.add(gate);
  for (const side of [-1, 1]) {
    pillar(gate, side * 0.98, 0, 2.73);
    masonry(gate, {x: side * 2.08, z: -0.10, width: 1.73, height: 1.95, stone: materials.granite});
  }
  block(gate, 'Gateway granite lintel', materials.granite[1], [0, 2.82, 0.02], [2.92, 0.28, 1.06]);
  block(gate, 'Gateway dressed cornice', materials.trim, [0, 3.02, 0.01], [3.23, 0.14, 1.18]);
  block(gate, 'Gateway stepped crown', materials.granite[2], [0, 3.18, -0.04], [2.68, 0.24, 0.94]);
  for (let index = -3; index <= 3; index++) rosette(gate, index * 0.30, 2.82, 0.56, 0.080);
  const roadContact = new THREE.Raycaster(new THREE.Vector3(0.08, 1, 0.45), new THREE.Vector3(0, -1, 0));
  const [{point}] = roadContact.intersectObject(terrain);
  addPouch(group, point.x, point.y - 0.002, point.z);
}

function court(group, shot) {
  ground(group, materials.pavement, {width: 8, start: -4.6, end: 5.3});
  masonry(group, {z: -4.38, width: 8.2, height: 3.48, stone: materials.granite});
  for (const side of [-1, 1]) {
    masonry(group, {x: side * 3.98, z: -1.57, width: 5.6, height: 3.48, stone: materials.granite, side: true});
    for (const z of [-3.95, -1.39]) pillar(group, side * 2.33, z);
    pillar(group, side * 3.22, 2.27);
    banner(group, side * 1.67, 3.15, -4.17, 0.76, 1.80, materials.drape);
    block(group, 'Oil lamp shelf', materials.trim, [side * 1.49, 0.94, -3.68], [0.42, 0.12, 0.33]);
    lamp(group, side * 1.49, 1.00, -3.62);
    block(group, 'Mandapa aisle beam', materials.granite[0], [side * 2.33, 3.46, -0.74], [0.78, 0.26, 6.95]);
  }
  block(group, 'Mandapa cross beam', materials.granite[0], [0.0, 3.47, 2.27], [7.09, 0.26, 0.66]);
  banner(group, 0.28, 3.29, -4.14, 1.89, 2.28, materials.red);
  block(group, 'Court frieze', materials.trim, [0, 3.36, -4.01], [6.8, 0.27, 0.25]);
  for (let index = 0; index < 17; index++) rosette(group, (index - 8) * 0.35, 3.36, -3.87, 0.074);

  block(group, 'Audience dais lower step', materials.granite[1], [0.28, 0.088, -2.92], [2.25, 0.176, 1.90]);
  block(group, 'Audience dais carved riser', materials.trim, [0.28, 0.217, -3.09], [2.06, 0.14, 1.53]);
  block(group, 'Audience dais top', materials.granite[2], [0.28, 0.318, -3.13], [1.91, 0.116, 1.35]);
  for (let index = 0; index < 5; index++) elephantPanel(group, 0.28 + (index - 2) * 0.36, 0.218, -2.319);

  block(group, 'Throne foot', materials.timber[2], [0.28, 0.452, -3.36], [1.02, 0.15, 0.63]);
  block(group, 'Throne seat trim', materials.antique, [0.28, 0.557, -3.43], [0.95, 0.09, 0.57]);
  block(group, 'Throne cushion', materials.red, [0.28, 0.622, -3.43], [0.87, 0.09, 0.54]);
  block(group, 'Throne gilded back', materials.antique, [0.28, 1.145, -3.69], [1.04, 1.16, 0.16]);
  block(group, 'Throne upholstered back', materials.red, [0.28, 1.115, -3.587], [0.81, 0.98, 0.076]);
  rosette(group, 0.28, 1.69, -3.58, 0.13, materials.gold);
  for (const side of [-1, 1]) {
    const x = 0.28 + side * 0.52;
    block(group, 'Throne arm post', materials.antique, [x, 0.72, -3.23], [0.13, 0.43, 0.14]);
    block(group, 'Throne armrest', materials.timber[0], [x, 0.937, -3.46], [0.15, 0.087, 0.62]);
    sphere(group, 'Finial', materials.gold, [x, 0.947, -3.14], [0.070, 0.063, 0.070]);
  }
  const cloth = block(group, 'Woven court runner', materials.red, [0.25, 0.008, -0.46], [1.18, 0.015, 3.02]);
  cloth.castShadow = false;
  for (const side of [-1, 1]) {
    block(group, 'Runner gold selvedge', materials.rope, [0.25 + side * 0.53, 0.019, -0.46], [0.032, 0.007, 2.99]).castShadow = false;
  }

  if (shot === 'court' || shot === 'coins') {
    block(group, 'Petition stand base', materials.timber[2], [-0.20, 0.09, -1.33], [0.57, 0.18, 0.42]);
    block(group, 'Petition stand foot', materials.timber[0], [-0.20, 0.31, -1.33], [0.21, 0.36, 0.22]);
    block(group, 'Petition stand top', materials.antique, [-0.20, 0.508, -1.33], [0.60, 0.063, 0.46]);
    addPouch(group, -0.20, 0.541, shot === 'coins' ? -1.454 : -1.33);
    if (shot === 'coins') {
      block(group, 'Woven inspection cloth', materials.inspectionCloth, [-0.20, 0.543, -1.33], [0.54, 0.008, 0.40]);
      const coin = new THREE.LatheGeometry([
        [0, -0.0065], [0.045, -0.0065], [0.052, -0.0035],
        [0.052, 0.0035], [0.048, 0.0065], [0, 0.0065],
      ].map(([radius, y]) => new THREE.Vector2(radius, y)), 40);
      for (const [x, rise, z, tilt] of [
        [-0.38, 0.008, -1.257, 0], [-0.26, 0.008, -1.177, 0], [-0.16, 0.008, -1.239, 0],
        [-0.04, 0.008, -1.301, 0], [-0.087, 0.017, -1.193, 0.13],
      ]) {
        const disc = mesh(group, 'Unmarked gold coin', coin, materials.coinGold, [x, 0.546 + rise, z]);
        disc.rotation.z = tilt;
      }
    }
  }
}

function threshold(group) {
  ground(group, materials.pavement, {width: 6.4, start: -0.50, end: 4.6});
  for (const side of [-1, 1]) {
    masonry(group, {x: side * 2.07, z: -0.70, width: 2.19, height: 2.83, stone: materials.granite});
    block(group, 'Gate jamb', materials.granite[2], [side * 0.92, 1.12, -0.58], [0.27, 2.24, 0.56]);
    block(group, 'Gate jamb inside step', materials.trim, [side * 0.79, 1.11, -0.61], [0.12, 2.22, 0.40]);
    block(group, 'Gate plinth', materials.trim, [side * 0.96, 0.12, -0.52], [0.43, 0.24, 0.65]);
    block(group, 'Gate bracket', materials.trim, [side * 0.80, 2.06, -0.53], [0.32, 0.18, 0.61]);
    block(group, 'Lamp bracket', materials.granite[1], [side * 1.38, 1.38, -0.38], [0.28, 0.12, 0.31]);
    lamp(group, side * 1.38, 1.44, -0.31);
  }
  block(group, 'Gate lintel', materials.granite[2], [0, 2.30, -0.55], [2.29, 0.37, 0.68]);
  block(group, 'Raised lintel molding', materials.trim, [0, 2.55, -0.53], [2.44, 0.15, 0.68]);
  block(group, 'Stone threshold', materials.granite[1], [0, 0.032, -0.64], [1.60, 0.065, 0.56]);
  for (const y of [2.198, 2.418]) {
    block(group, 'Dressed stone lintel band', materials.trim, [0, y, -0.205], [2.25, 0.036, 0.062]);
  }
  for (let i = 0; i < 7; i++) rosette(group, (i - 3) * 0.23, 2.31, -0.206, i === 3 ? 0.092 : 0.066);

  const door = new THREE.Group();
  door.name = 'Inward door hinge';
  door.position.set(-0.74, 0.066, -0.708);
  door.rotation.y = 1.47;
  group.add(door);
  for (let index = 0; index < 5; index++) {
    block(door, 'Heavy wooden plank', materials.timber[index % 4], [0.141 + index * 0.27, 1.015, 0],
      [0.267, 2.03, 0.095]);
  }
  for (const y of [0.28, 1.72]) {
    block(door, 'Strap hinge', materials.iron, [0.64, y, 0.067], [1.29, 0.080, 0.048]);
    for (let i = 0; i < 5; i++) sphere(door, 'Iron stud', materials.antique, [0.14 + i * 0.25, y, 0.100], [0.027, 0.027, 0.016]);
  }
  mesh(door, 'Gate pull', new THREE.TorusGeometry(0.063, 0.012, 9, 24), materials.antique, [1.13, 0.98, 0.092]);

}

function bellRoom(group, stained) {
  ground(group, materials.chamber, {width: 4.6, start: -3.92, end: 0.36});
  masonry(group, {z: -3.44, width: 4.65, height: 2.51, stone: materials.chamber});
  for (const side of [-1, 1]) {
    masonry(group, {x: side * 2.2, z: -1.65, width: 4.5, height: 2.51, stone: materials.chamber, side: true});
  }
  block(group, 'Stone bench foundation', materials.chamber[1], [0.039, 0.257, -1.28], [1.34, 0.51, 0.61]);
  block(group, 'Stone bench cap', materials.chamber[2], [0.029, 0.562, -1.23], [1.62, 0.14, 0.79]);
  const top = 0.632;
  const pouchKnot = addPouch(group, -0.33, top, -1.15, stained);
  if (stained) {
    const chips = new THREE.DodecahedronGeometry(1, 0);
    for (const [x, z, size, turn] of [
      [-0.55, -0.985, 0.077, 0.29], [-0.46, -0.909, 0.031, 0.64], [-0.48, -0.927, 0.019, 0.21],
      [-0.43, -0.934, 0.014, 0.82], [-0.53, -0.906, 0.011, 0.36],
    ]) {
      mesh(group, 'Charcoal on stone bench', chips, materials.charcoal, [x, top + size * 0.32, z],
        [size, size * 0.55, size * 0.61]).rotation.set(0.17, turn, 0.19);
    }
    const grit = new THREE.InstancedMesh(chips, materials.charcoal, 29);
    grit.name = 'Charcoal dust on the bench';
    const fragment = new THREE.Object3D();
    for (let index = 0; index < grit.count; index++) {
      const distance = Math.sqrt(index / grit.count);
      const angle = index * 2.40;
      const size = 0.0026 + (index % 4) * 0.00145;
      fragment.position.set(-0.50 + Math.cos(angle) * distance * 0.108, top + size * 0.24,
        -0.982 + Math.sin(angle) * distance * 0.094);
      fragment.scale.set(size, size * 0.49, size * 0.76);
      fragment.rotation.y = angle;
      fragment.updateMatrix();
      grit.setMatrixAt(index, fragment.matrix);
    }
    group.add(grit);
  }

  const x = 0.41;
  const z = -1.21;
  roundProfile(group, 'Hollow cast brass bell', materials.bellBrass,
    [[0, 0.296], [0.065, 0.296], [0.109, 0.269], [0.134, 0.226], [0.145, 0.151],
      [0.172, 0.078], [0.210, 0.023], [0.224, 0.008], [0.224, 0], [0.190, 0],
      [0.164, 0.041], [0.139, 0.097], [0.115, 0.192], [0.083, 0.240], [0, 0.262]].reverse(), [x, 0.89, z]);
  for (const y of [0.916, 1.089]) {
    const radius = y < 1 ? 0.214 : 0.144;
    mesh(group, 'Bell incised gilded rim', new THREE.TorusGeometry(radius, 0.008, 9, 36),
      materials.antique, [x, y, z]).rotation.x = Math.PI / 2;
  }
  sphere(group, 'Bell clapper', materials.iron, [x, 0.877, z], [0.035, 0.058, 0.035]);
  cord(group, 'Bell hanging cord', [[x, 1.18, z], [x - 0.018, 1.59, z - 0.012], [x + 0.046, 2.43, z - 0.047]]);
  cord(group, 'Slack pouch tether', [[x + 0.005, 0.878, z + 0.025], [0.38, 0.81, -0.99], [0.23, 0.67, -0.91],
    [-0.095, 0.66, -0.92], [-0.238, 0.784, -0.949], pouchKnot], 0.011, materials.tether);

  const dustGeometry = new THREE.BufferGeometry();
  const motes = [];
  for (let index = 0; index < 60; index++) {
    motes.push(-0.54 + ((index * 37) % 61) / 72, 0.70 + ((index * 19) % 59) / 52, -1.0 - ((index * 29) % 57) / 54);
  }
  dustGeometry.setAttribute('position', new THREE.Float32BufferAttribute(motes, 3));
  group.add(new THREE.Points(dustGeometry, new THREE.PointsMaterial({
    color: '#b9a38b', size: 0.010, transparent: true, opacity: 0.37, depthWrite: false,
  })));
}

function placeChamber(group, shot) {
  const room = new THREE.Group();
  room.name = 'Shared interior chamber';
  room.position.z = chamberOffset;
  bellRoom(room, shot === 'charcoal');
  if (shot === 'threshold' || shot === 'chamber') {
    room.traverse((object) => {
      if (object.isPoints) object.visible = false;
      if (!object.isMesh) return;
      const isArchitecture = object.material.map === graniteMap || object.name === 'Mortar bed';
      object.material = isArchitecture ? materials.unlitStone : materials.unlitObject;
    });
  }
  group.add(room);
}

function passageBeyondGate(group) {
  const passage = new THREE.Group();
  passage.position.z = 2.04;
  passage.rotation.y = Math.PI;
  group.add(passage);
  masonry(passage, {z: -1.62, width: 8.0, height: 2.7, stone: materials.granite});
  for (const side of [-1, 1]) pillar(passage, side * 1.88, -0.81, 2.7);
}

function addKey(group, {kind = 'directional', color, intensity, position, target}) {
  const key = kind === 'spot'
    ? new THREE.SpotLight(color, intensity, 8, 0.44, 0.75, 1.4)
    : new THREE.DirectionalLight(color, intensity);
  key.position.set(...position);
  key.target.position.set(...target);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.normalBias = 0.026;
  key.shadow.bias = -0.00055;
  if (key.isDirectionalLight) {
    Object.assign(key.shadow.camera, {left: -5, right: 5, top: 4, bottom: -4, near: 0.1, far: 15});
  }
  group.add(key, key.target);
}

export function createSootStage(shot) {
  if (!Object.hasOwn(SOOT_SHOTS, shot)) throw new Error(`Unknown Soot Stained Palms shot: ${shot}`);
  const group = new THREE.Group();
  group.name = `Soot-Stained Palms / ${shot}`;
  if (shot === 'road') {
    discoverPouch(group);
    group.add(new THREE.HemisphereLight('#ccdef5', '#a8906d', 1.59));
    addKey(group, {color: '#ffe5b8', intensity: 1.89, position: [-3.0, 3.7, 3.5], target: [0, 0, -2.0]});
  } else if (shot === 'bell' || shot === 'charcoal') {
    placeChamber(group, shot);
    group.add(new THREE.HemisphereLight('#8194c5', '#695140', 0.73));
    const bounce = new THREE.DirectionalLight('#afc0e6', 0.68);
    bounce.position.set(0.9, 1.4, chamberZ(2.2));
    const sideFill = new THREE.PointLight('#859ac0', 3.0, 5.0, 2);
    sideFill.position.set(1.65, 1.88, chamberZ(-2.28));
    group.add(bounce, sideFill);
    addKey(group, {kind: 'spot', color: '#ffe2bc', intensity: 18,
      position: [-1.13, 2.42, chamberZ(-0.45)], target: [0.08, 0.78, chamberZ(-1.17)]});
  } else if (shot === 'threshold' || shot === 'chamber') {
    threshold(group);
    placeChamber(group, shot);
    if (shot === 'chamber') {
      passageBeyondGate(group);
      const corridorBounce = new THREE.DirectionalLight('#d6c5a6', 1.70);
      corridorBounce.position.set(-0.10, 1.9, -0.61);
      corridorBounce.target.position.set(-0.85, 0.86, 2.65);
      group.add(corridorBounce, corridorBounce.target);
    }
    group.add(new THREE.HemisphereLight('#c2cbec', '#905948', 0.78));
    addKey(group, {color: '#ffdbb7', intensity: 1.48, position: [3.15, 4.0, 2.05], target: [0.0, 0.65, -1.75]});
  } else {
    court(group, shot);
    const bounce = new THREE.DirectionalLight('#adbee5', 0.62);
    bounce.position.set(-2.0, 2.25, 1.1);
    group.add(bounce, new THREE.HemisphereLight('#c2cbec', '#905948', 0.98));
    addKey(group, {color: '#ffdbb7', intensity: shot === 'coins' ? 0.82 : 2.2,
      position: [1.35, 4.3, 2.57], target: [0.0, 0.65, -1.75]});
    if (shot === 'coins') {
      const inspectionLight = new THREE.SpotLight('#ffdf9b', 6.8, 4.0, 0.60, 0.70, 1.28);
      inspectionLight.position.set(-0.91, 1.83, -1.95);
      inspectionLight.target.position.set(-0.19, 0.54, -1.24);
      const clothFill = new THREE.PointLight('#c6d4e3', 1.45, 3.4, 2.0);
      clothFill.position.set(0.78, 1.06, -0.37);
      const courtBounce = new THREE.DirectionalLight('#f4d8ae', 1.05);
      courtBounce.position.set(1.08, 1.81, -0.13);
      courtBounce.target.position.set(-0.22, 0.63, -1.40);
      group.add(inspectionLight, inspectionLight.target, clothFill, courtBounce, courtBounce.target);
    }
  }
  return group;
}

export function configureSootCamera(camera, shot) {
  const {position, target, fov} = SOOT_SHOTS[shot];
  camera.position.set(...position);
  camera.fov = fov;
  camera.near = 0.045;
  camera.far = 30;
  camera.lookAt(...target);
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
}
