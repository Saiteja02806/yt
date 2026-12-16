import * as THREE from 'three';

// Height and the two radii in scene units. The last rings turn inward at the rolled hem.
const profile = new THREE.CatmullRomCurve3([
  [0, 0, 0], [0.137, 0.001, 0.107], [0.183, 0.014, 0.139],
  [0.207, 0.047, 0.153], [0.212, 0.108, 0.151], [0.195, 0.184, 0.135],
  [0.161, 0.243, 0.105], [0.106, 0.285, 0.075], [0.058, 0.316, 0.045],
  [0.049, 0.337, 0.038], [0.062, 0.356, 0.042], [0.076, 0.377, 0.048],
  [0.078, 0.385, 0.049], [0.074, 0.388, 0.046], [0.068, 0.379, 0.043],
  [0.057, 0.356, 0.037], [0.042, 0.337, 0.031], [0.021, 0.320, 0.017],
  [0, 0.316, 0],
].map(([width, height, depth]) => new THREE.Vector3(width, height, depth)));

// Uneven gathers that converge on the drawstring. Most of the body hangs in broad folds.
const gathers = [
  {angle: 0.09, width: 0.18, depth: 0.115, drift: 0.42, start: 0.200},
  {angle: 0.86, width: 0.29, depth: 0.085, drift: -0.48, start: 0.125},
  {angle: 2.24, width: 0.19, depth: 0.148, drift: 0.35, start: 0.175},
  {angle: 3.41, width: 0.25, depth: 0.108, drift: -0.24, start: 0.163},
  {angle: 4.64, width: 0.15, depth: 0.125, drift: 0.42, start: 0.214},
  {angle: 5.52, width: 0.27, depth: 0.073, drift: 0.16, start: 0.181},
];

function fabricTexture() {
  const size = 256;
  const pixels = new Uint8Array(size * size * 4);
  let seed = 128;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
      const grain = seed / 4294967296 - 0.5;
      const warp = Math.sin(x * Math.PI / 2 + Math.sin(y * Math.PI / 32) * 0.26);
      const weft = Math.sin(y * Math.PI / 2 + Math.sin(x * Math.PI / 32) * 0.22);
      const crossedThreads = warp * weft * 5 + (warp + weft) * 3;
      const yarnSlub = Math.sin(y * Math.PI / 16) * Math.cos(x * Math.PI / 64) * 3;
      const tone = 216 + crossedThreads + yarnSlub + grain * 10;
      pixels.set([tone, tone, tone, 255], (y * size + x) * 4);
    }
  }
  const texture = new THREE.DataTexture(pixels, size, size);
  texture.name = 'Fine flax weave';
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

const fabricMap = fabricTexture();
const clothMaterial = new THREE.MeshPhysicalMaterial({
  vertexColors: true, map: fabricMap, bumpMap: fabricMap, bumpScale: 0.0032,
  roughness: 0.94, sheen: 0.25, sheenColor: '#bfa678', sheenRoughness: 0.85,
  side: THREE.DoubleSide,
});
const stringMaterial = new THREE.MeshStandardMaterial({color: '#9c805a', roughness: 0.96});
const stitchMaterial = new THREE.MeshStandardMaterial({color: '#9d8462', roughness: 0.98});

function foldedPoint(ring, angle, target) {
  const height = Math.max(0, ring.y);
  const upper = THREE.MathUtils.smoothstep(height, 0.258, 0.338);
  const base = THREE.MathUtils.smoothstep(height, 0.0, 0.040);
  const bulge = Math.exp(-(((height - 0.073) / 0.053) ** 2));
  const slump = Math.exp(-(((height - 0.176) / 0.085) ** 2));
  const crossing = angle - 2.61 + 4.8 * (height - 0.17);
  const fold = Math.exp(-((Math.atan2(Math.sin(crossing), Math.cos(crossing)) / 0.26) ** 2));
  let radial = 1 + base * (0.038 * Math.cos(angle * 2 + height * 8.5) + 0.028 * Math.sin(angle * 3 - height * 9.0)
    + bulge * (0.064 * Math.cos(angle - 1.20) + 0.047 * Math.cos(angle * 2 + 2.41)) - fold * slump * 0.077);
  for (const gather of gathers) {
    const shift = angle - gather.angle + gather.drift * (0.335 - height);
    const delta = Math.atan2(Math.sin(shift), Math.cos(shift));
    const pinch = Math.exp(-((delta / gather.width) ** 2));
    const shoulder = THREE.MathUtils.smoothstep(height, gather.start, 0.325);
    radial -= pinch * shoulder * gather.depth;
  }
  const rim = THREE.MathUtils.smoothstep(height, 0.353, 0.386);
  const lip = rim * (0.007 * Math.sin(angle + 0.5) + 0.0038 * Math.sin(angle * 3 + 0.9));
  return target.set(
    Math.max(0, ring.x) * radial * Math.cos(angle) + base * (0.012 * upper - 0.009 * (1 - upper) - bulge * 0.014),
    height + lip,
    Math.max(0, ring.z) * radial * Math.sin(angle) - 0.009 * upper,
  );
}

function makeCloth(stained) {
  const columns = 104;
  const rows = 112;
  const positions = [];
  const uvs = [];
  const colors = [];
  const indices = [];
  const point = new THREE.Vector3();
  const ring = new THREE.Vector3();
  const linen = new THREE.Color('#a1845e');
  const darkerHem = new THREE.Color('#7c6144');
  const dust = new THREE.Color('#a98d66');
  const soot = new THREE.Color('#25221f');
  const shade = new THREE.Color();
  for (let row = 0; row <= rows; row++) {
    const pathU = row / rows;
    profile.getPoint(pathU, ring);
    for (let column = 0; column <= columns; column++) {
      const theta = column * Math.PI * 2 / columns;
      foldedPoint(ring, theta, point);
      positions.push(point.x, point.y, point.z);
      uvs.push(column * 2 / columns, pathU * 0.92);
      const foot = (1 - THREE.MathUtils.smoothstep(point.y, 0.015, 0.055)) * 0.34;
      const lining = THREE.MathUtils.smoothstep(pathU, 0.71, 0.94) * 0.56;
      shade.copy(linen).lerp(dust, foot).lerp(darkerHem, lining);
      shade.multiplyScalar(1 + 0.045 * Math.sin(theta * 3 + point.y * 31) * Math.cos(theta * 2 - point.y * 13));
      if (stained) {
        const faced = Math.cos(theta - 1.98 + 0.24 * Math.sin(point.y * 23));
        const edge = 0.012 * Math.sin(theta * 9 + point.y * 53) + 0.005 * Math.cos(theta * 23 - point.y * 61);
        const coverage = THREE.MathUtils.smoothstep(faced, 0.53, 0.94)
          * THREE.MathUtils.smoothstep(point.y + edge, 0.032, 0.102)
          * (1 - THREE.MathUtils.smoothstep(point.y - edge, 0.211, 0.290));
        shade.lerp(soot, coverage * 0.97);
      }
      colors.push(shade.r, shade.g, shade.b);
      if (row < rows && column < columns) {
        const a = row * (columns + 1) + column;
        const b = a + columns + 1;
        indices.push(a, b, a + 1, a + 1, b, b + 1);
      }
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setIndex(indices);
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  const normals = geometry.attributes.normal;
  const other = new THREE.Vector3();
  for (let row = 0; row <= rows; row++) {
    const first = row * (columns + 1);
    const last = first + columns;
    point.fromBufferAttribute(normals, first).add(other.fromBufferAttribute(normals, last)).normalize();
    normals.setXYZ(first, point.x, point.y, point.z);
    normals.setXYZ(last, point.x, point.y, point.z);
  }
  return geometry;
}

function makeString(points, radius) {
  const path = new THREE.CatmullRomCurve3(points);
  return new THREE.TubeGeometry(path, 40, radius, 9, false);
}

const cleanGeometry = makeCloth(false);
const stainedGeometry = makeCloth(true);
const knot = new THREE.Vector3(0.033, 0.340, 0.031);
const wrapped = Array.from({length: 48}, (_, index) => {
  const u = index / 47;
  const angle = u * Math.PI * 3.90;
  return new THREE.Vector3(0.011 + Math.cos(angle) * 0.052, 0.331 + 0.010 * u,
    -0.009 + Math.sin(angle) * 0.040);
});
wrapped.push(knot.clone());
const bindingGeometry = makeString(wrapped, 0.0050);
const upperTailGeometry = makeString([knot, new THREE.Vector3(0.047, 0.345, 0.037),
  new THREE.Vector3(0.062, 0.319, 0.044), new THREE.Vector3(0.074, 0.301, 0.056)], 0.0043);
const lowerTailGeometry = makeString([knot, new THREE.Vector3(0.013, 0.333, 0.036),
  new THREE.Vector3(0.012, 0.304, 0.062), new THREE.Vector3(0.025, 0.278, 0.088)], 0.0040);

export function createSootPouch(stained = false) {
  const group = new THREE.Group();
  group.name = 'Soft flax coin pouch';
  const body = new THREE.Mesh(stained ? stainedGeometry : cleanGeometry, clothMaterial);
  body.name = 'Gathered gold pouch';
  body.userData.charcoal = stained;
  group.add(body);
  for (const [name, geometry] of [['Wrapped hemp drawstring', bindingGeometry],
    ['Near end of knot', upperTailGeometry], ['Far end of knot', lowerTailGeometry]]) {
    const string = new THREE.Mesh(geometry, stringMaterial);
    string.name = name;
    group.add(string);
  }
  const knotMesh = new THREE.Mesh(new THREE.SphereGeometry(0.008, 11, 7), stringMaterial);
  knotMesh.name = 'Drawstring knot';
  knotMesh.position.copy(knot);
  knotMesh.scale.set(1.25, 0.80, 0.98);
  group.add(knotMesh);

  const stitch = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 7, 5), stitchMaterial, 9);
  const ring = new THREE.Vector3();
  const location = new THREE.Vector3();
  const dummy = new THREE.Object3D();
  stitch.name = 'Sparse stitching on pouch side';
  for (let index = 0; index < stitch.count; index++) {
    profile.getPoint(0.184 + index * 0.026, ring);
    const angle = 2.88 + index * 0.017;
    foldedPoint(ring, angle, location);
    dummy.position.copy(location).add(new THREE.Vector3(Math.cos(angle), 0, Math.sin(angle)).multiplyScalar(0.001));
    dummy.scale.set(0.001, 0.0025, 0.0010);
    dummy.rotation.z = (index % 2 ? 1 : -1) * 0.42;
    dummy.updateMatrix();
    stitch.setMatrixAt(index, dummy.matrix);
  }
  group.add(stitch);
  group.traverse((object) => {
    if (object.isMesh) {
      object.castShadow = !object.isInstancedMesh;
      object.receiveShadow = true;
    }
  });
  return {group, knot: knot.clone()};
}
