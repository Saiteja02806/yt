import { THREE, toonMat, outlineAll, rnd } from './engine.js';

function addPart(parent, geo, color, pos = [0, 0, 0], rot = [0, 0, 0], opts = {}) {
  const mat = toonMat(color, opts);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(pos[0], pos[1], pos[2]);
  mesh.rotation.set(rot[0], rot[1], rot[2]);
  mesh.castShadow = opts.cast !== false;
  mesh.receiveShadow = opts.receive !== false;
  parent.add(mesh);
  return mesh;
}

export function buildVillageGround(S, skyColor = '#87ceeb') {
  S.scene.background = new THREE.Color(skyColor);
  const g = new THREE.Group();

  // Warm sun-baked dusty earth ground
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(46, 46),
    toonMat('#d8a86e', { receive: true })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  g.add(ground);

  // Darker compacted dirt path & courtyard patch
  const path = new THREE.Mesh(
    new THREE.CylinderGeometry(3.8, 4.1, 0.02, 24),
    toonMat('#c38d54')
  );
  path.position.set(-0.2, 0.01, -0.4);
  path.receiveShadow = true;
  g.add(path);

  // Grass tufts around yard edges
  for (let i = 0; i < 18; i++) {
    const a = rnd(100 + i) * Math.PI * 2;
    const rad = 4.2 + rnd(200 + i) * 6.5;
    const gx = Math.cos(a) * rad;
    const gz = Math.sin(a) * rad - 2.0;
    if (gz > 2.2) continue;
    const tuft = new THREE.Group();
    tuft.position.set(gx, 0, gz);
    for (let b = 0; b < 3; b++) {
      addPart(
        tuft,
        new THREE.ConeGeometry(0.11, 0.35 + rnd(300 + i * 3 + b) * 0.15, 5),
        b === 1 ? '#5c8a3c' : '#4a7731',
        [(b - 1) * 0.08, 0.16, 0],
        [(rnd(400 + b) - 0.5) * 0.25, 0, (b - 1) * 0.22]
      );
    }
    outlineAll(tuft);
    g.add(tuft);
  }

  // Low village mud-brick compound wall in back-left
  const wall = new THREE.Group();
  wall.position.set(-4.6, 0, -4.8);
  wall.rotation.y = 0.25;
  addPart(wall, new THREE.BoxGeometry(5.6, 0.95, 0.35), '#d4b48c', [0, 0.475, 0]);
  addPart(wall, new THREE.BoxGeometry(5.75, 0.12, 0.44), '#a85638', [0, 1.0, 0]);
  outlineAll(wall);
  g.add(wall);

  // Distant village palm/trees silhouettes along horizon so zero empty void
  const horizonPositions = [
    [-8.5, -10.5, 1.1],
    [-4.2, -12.0, 1.3],
    [6.5, -11.2, 1.2],
    [9.8, -9.5, 1.0]
  ];
  horizonPositions.forEach(([hx, hz, sc], idx) => {
    const bgTree = new THREE.Group();
    bgTree.position.set(hx, 0, hz);
    bgTree.scale.setScalar(sc);
    addPart(bgTree, new THREE.CylinderGeometry(0.14, 0.22, 2.2, 7), '#78553a', [0, 1.1, 0]);
    addPart(bgTree, new THREE.DodecahedronGeometry(1.05, 1), idx % 2 ? '#4d7c38' : '#5b8a42', [0, 2.5, 0]);
    outlineAll(bgTree);
    g.add(bgTree);
  });

  // Terracotta clay water pot (kunda) near wall
  const pot = new THREE.Group();
  pot.position.set(-2.9, 0, -2.9);
  addPart(pot, new THREE.SphereGeometry(0.24, 14, 12), '#b85d3b', [0, 0.22, 0]);
  addPart(pot, new THREE.CylinderGeometry(0.11, 0.13, 0.12, 12), '#a44e2e', [0, 0.45, 0]);
  outlineAll(pot);
  g.add(pot);

  S.add(g);
  return g;
}

export function buildMangoTree(S, pos = [-2.2, -1.6]) {
  const tree = new THREE.Group();
  tree.position.set(pos[0], 0, pos[1]);

  // Gnarled trunk + main branches
  addPart(tree, new THREE.CylinderGeometry(0.24, 0.42, 2.3, 9), '#6f482b', [0, 1.15, 0]);
  addPart(tree, new THREE.CylinderGeometry(0.14, 0.22, 1.4, 7), '#6f482b', [-0.45, 2.25, 0.1], [0, 0, 0.55]);
  addPart(tree, new THREE.CylinderGeometry(0.14, 0.22, 1.5, 7), '#6f482b', [0.48, 2.3, -0.08], [0, 0, -0.52]);

  // Lush layered mango canopy (deep green + sunlit lime top)
  const blobs = [
    [0, 3.35, 0, 1.45, '#3b7a2c'],
    [-0.95, 2.95, 0.35, 1.05, '#478b35'],
    [0.95, 3.05, -0.2, 1.1, '#478b35'],
    [0.15, 3.1, 0.85, 0.95, '#549c3d'],
    [-0.2, 3.95, -0.1, 1.0, '#62ab46']
  ];
  blobs.forEach(([x, y, z, r, col]) => {
    addPart(tree, new THREE.DodecahedronGeometry(r, 1), col, [x, y, z]);
  });

  // Hanging ripe golden-yellow mangoes under canopy
  const mangoSpots = [
    [-0.95, 1.88, 0.72],
    [-0.35, 1.82, 0.98],
    [0.48, 1.85, 0.92],
    [1.02, 1.92, 0.38],
    [0.15, 1.80, -0.68],
    [-0.68, 1.95, -0.48]
  ];
  mangoSpots.forEach(([mx, my, mz], i) => {
    const m = new THREE.Group();
    m.position.set(mx, my, mz);
    addPart(m, new THREE.CylinderGeometry(0.015, 0.015, 0.14, 5), '#4a6b28', [0, 0.08, 0]);
    const fruit = addPart(m, new THREE.SphereGeometry(0.11, 10, 10), i % 3 === 0 ? '#84b835' : '#f5a623', [0, -0.02, 0]);
    fruit.scale.set(0.85, 1.25, 0.85);
    tree.add(m);
  });

  outlineAll(tree);
  tree.userData.kind = 'mango_tree';
  S.add(tree);
  return tree;
}

export function buildLandlordHouse(S, pos = [2.4, -2.5], ry = -0.35) {
  const h = new THREE.Group();
  h.position.set(pos[0], 0, pos[1]);
  h.rotation.y = ry;

  // Main house body (warm cream lime-plaster)
  addPart(h, new THREE.BoxGeometry(3.8, 2.5, 2.8), '#f3e5c8', [0, 1.45, -0.6]);

  // Terracotta tiled pitched roof
  const roofL = addPart(h, new THREE.BoxGeometry(4.2, 0.18, 1.95), '#b84b32', [0, 2.95, -1.35], [0.48, 0, 0]);
  const roofR = addPart(h, new THREE.BoxGeometry(4.2, 0.18, 1.95), '#c9563b', [0, 2.95, 0.15], [-0.48, 0, 0]);
  roofL.castShadow = true;
  roofR.castShadow = true;

  // Raised Front Porch / Arugu (stone plinth + steps)
  addPart(h, new THREE.BoxGeometry(3.9, 0.36, 1.55), '#c9b79c', [0, 0.18, 1.45]);
  addPart(h, new THREE.BoxGeometry(1.4, 0.18, 0.45), '#b7a488', [0, 0.09, 2.38]);

  // Porch overhang roof + carved wooden pillars
  addPart(h, new THREE.BoxGeometry(4.0, 0.14, 1.7), '#a6432c', [0, 2.32, 1.45], [-0.14, 0, 0]);
  [-1.65, -0.65, 0.65, 1.65].forEach(px => {
    addPart(h, new THREE.CylinderGeometry(0.08, 0.1, 1.95, 8), '#6b3e26', [px, 1.32, 2.08]);
  });

  // Open Front Doorway (Vakili) showing warm interior threshold
  addPart(h, new THREE.BoxGeometry(1.05, 1.75, 0.16), '#3d2416', [0, 1.24, 0.8]);
  addPart(h, new THREE.BoxGeometry(0.86, 1.62, 0.18), '#2a1810', [0, 1.18, 0.82]);
  // Wooden door leaves swung open
  addPart(h, new THREE.BoxGeometry(0.42, 1.6, 0.06), '#7c4728', [-0.56, 1.18, 1.02], [0, 0.9, 0]);
  addPart(h, new THREE.BoxGeometry(0.42, 1.6, 0.06), '#7c4728', [0.56, 1.18, 1.02], [0, -0.9, 0]);

  // Shuttered windows left & right
  [-1.25, 1.25].forEach(wx => {
    addPart(h, new THREE.BoxGeometry(0.62, 0.72, 0.1), '#5e351e', [wx, 1.52, 0.81]);
    addPart(h, new THREE.BoxGeometry(0.46, 0.56, 0.12), '#f2c166', [wx, 1.52, 0.82]);
  });

  outlineAll(h);
  h.userData.kind = 'landlord_house';
  S.add(h);
  return h;
}

export function buildNavaruCot(S, pos = [1.8, -1.0], ry = -0.35, y = 0) {
  const cot = new THREE.Group();
  cot.position.set(pos[0], y, pos[1]);
  cot.rotation.y = ry;

  // 4 wooden legs
  [[-0.65, -0.34], [0.65, -0.34], [-0.65, 0.34], [0.65, 0.34]].forEach(([lx, lz]) => {
    addPart(cot, new THREE.CylinderGeometry(0.04, 0.035, 0.36, 8), '#6b3e26', [lx, 0.18, lz]);
  });
  // Wooden frame rails
  addPart(cot, new THREE.BoxGeometry(1.42, 0.07, 0.07), '#7d4a2d', [0, 0.36, -0.34]);
  addPart(cot, new THREE.BoxGeometry(1.42, 0.07, 0.07), '#7d4a2d', [0, 0.36, 0.34]);
  addPart(cot, new THREE.BoxGeometry(0.07, 0.07, 0.74), '#7d4a2d', [-0.67, 0.36, 0]);
  addPart(cot, new THREE.BoxGeometry(0.07, 0.07, 0.74), '#7d4a2d', [0.67, 0.36, 0]);

  // Woven navaru tape mat + small rolled pillow
  addPart(cot, new THREE.BoxGeometry(1.28, 0.045, 0.62), '#e8dcc4', [0, 0.37, 0]);
  // Diagonal woven stripes for visual texture
  for (let i = -4; i <= 4; i++) {
    addPart(cot, new THREE.BoxGeometry(0.06, 0.052, 0.62), '#c48f5a', [i * 0.14, 0.372, 0]);
  }
  addPart(cot, new THREE.CylinderGeometry(0.09, 0.09, 0.44, 10), '#d9534f', [-0.46, 0.45, 0], [Math.PI / 2, 0, 0]);

  outlineAll(cot);
  cot.userData.kind = 'navaru_cot';
  S.add(cot);
  return cot;
}

export function buildToonGoat(S, pos = [0.8, -0.2], ry = 0.6, coat = '#f4efe6') {
  const goat = new THREE.Group();
  goat.position.set(pos[0], 0, pos[1]);
  goat.rotation.y = ry;

  // Body
  const body = addPart(goat, new THREE.BoxGeometry(0.32, 0.32, 0.56), coat, [0, 0.42, 0]);
  body.scale.set(1, 0.95, 1);
  // 4 legs
  [[-0.1, 0.18], [0.1, 0.18], [-0.1, -0.18], [0.1, -0.18]].forEach(([lx, lz]) => {
    addPart(goat, new THREE.CylinderGeometry(0.035, 0.03, 0.32, 7), coat, [lx, 0.16, lz]);
    addPart(goat, new THREE.CylinderGeometry(0.032, 0.034, 0.06, 7), '#3d332a', [lx, 0.03, lz]);
  });
  // Neck + Head
  addPart(goat, new THREE.CylinderGeometry(0.075, 0.095, 0.24, 8), coat, [0, 0.58, 0.25], [0.45, 0, 0]);
  addPart(goat, new THREE.BoxGeometry(0.18, 0.18, 0.26), coat, [0, 0.69, 0.36], [0.15, 0, 0]);
  // Horns & floppy ears
  addPart(goat, new THREE.ConeGeometry(0.025, 0.14, 6), '#6b5544', [-0.05, 0.82, 0.3], [-0.3, 0, 0.2]);
  addPart(goat, new THREE.ConeGeometry(0.025, 0.14, 6), '#6b5544', [0.05, 0.82, 0.3], [-0.3, 0, -0.2]);
  addPart(goat, new THREE.BoxGeometry(0.12, 0.04, 0.06), coat, [-0.13, 0.68, 0.32], [0, 0, -0.5]);
  addPart(goat, new THREE.BoxGeometry(0.12, 0.04, 0.06), coat, [0.13, 0.68, 0.32], [0, 0, 0.5]);
  // Cute little beard + tail
  addPart(goat, new THREE.ConeGeometry(0.03, 0.1, 5), '#cbbba0', [0, 0.56, 0.44], [Math.PI, 0, 0]);
  addPart(goat, new THREE.BoxGeometry(0.05, 0.1, 0.05), coat, [0, 0.55, -0.29], [-0.5, 0, 0]);

  outlineAll(goat);
  goat.userData.kind = 'toon_goat';
  S.add(goat);
  return goat;
}
