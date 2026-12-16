// @ts-nocheck
// Episode 6 valley kit (metres, used inside <group scale={S}>), built to close the gaps found against the Ricks frames
// (episode-06-bridge/set/ours-vs-ricks.jpg):
//  - PineForest: tall, slim pines (8 jagged drooping tiers, smooth shading, dark underside, light tips), thousands of them
//  - Shrubs / GrassTufts: soft foliage on crossed alpha cards instead of faceted blobs
//  - Ballast: real 3D stones on the track bed and its shoulders; TrackHardware: tie plates and bolts
//  - Sparks: cutting-torch spray with a hot spot (bright, picked up by Bloom)
// All materials carry userData.keep so LitWorld never rebuilds them (it would drop vertex colours).
import * as THREE from 'three';
import React, {useMemo, useLayoutEffect, useRef} from 'react';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {rng} from './BrazilSets';
import {stoneSpeckle, BALLAST_COLORS} from './Textures6';

const keep = (m) => {
  m.userData.keep = true;
  return m;
};
const colorize = (g, fn) => {
  const p = g.attributes.position;
  const col = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const [r, gg, b] = fn(p.getX(i), p.getY(i), p.getZ(i));
    col[i * 3] = r;
    col[i * 3 + 1] = gg;
    col[i * 3 + 2] = b;
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return g;
};

// ---------- instanced placement helper ----------
const useInstances = (ref, items, colors) => {
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    const d = new THREE.Object3D();
    const col = new THREE.Color();
    items.forEach((it, i) => {
      d.position.set(it.x, it.y, it.z);
      d.rotation.set(it.rx || 0, it.ry || 0, it.rz || 0);
      d.scale.set(it.sx, it.sy, it.sz);
      d.updateMatrix();
      m.setMatrixAt(i, d.matrix);
      if (colors) m.setColorAt(i, col.set(colors[it.c % colors.length]).multiplyScalar(it.k || 1));
    });
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }, [items]);
};
const scatter = ({n, area, seed, avoid, ring}) => {
  const r = rng(seed);
  const out = [];
  let guard = 0;
  while (out.length < n && guard++ < n * 40) {
    const x = area[0] + r() * (area[1] - area[0]), z = area[2] + r() * (area[3] - area[2]);
    if (ring) {
      const d = Math.hypot(x, z);
      if (d < ring[0] || d > ring[1]) continue;
    }
    if (avoid && avoid(x, z)) continue;
    out.push([x, z, r(), r(), r(), r()]);
  }
  return out;
};

// ---------- pines ----------
const pineGeometry = () => {
  const parts = [];
  const trunk = new THREE.CylinderGeometry(0.012, 0.03, 0.3, 6);
  trunk.translate(0, 0.15, 0);
  parts.push(colorize(trunk, () => [0.36, 0.25, 0.18]));
  const T = 8;
  for (let t = 0; t < T; t++) {
    const f = t / (T - 1);
    const h = 0.24 - f * 0.1;
    const rad = 0.19 * (1 - f * 0.86) + 0.02;
    const y0 = 0.1 + f * 0.74;
    const g = new THREE.ConeGeometry(rad, h, 14, 2);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i);
      if (y < -h / 2 + 1e-4) {
        // jagged, drooping skirt: alternate points pulled out and down
        const a = Math.atan2(p.getZ(i), p.getX(i));
        const k = Math.round((a / (Math.PI * 2)) * 14);
        const out = k % 2 ? 1.12 : 0.86;
        p.setX(i, p.getX(i) * out);
        p.setZ(i, p.getZ(i) * out);
        p.setY(i, y - (k % 2 ? 0.035 : 0));
      }
    }
    g.translate(0, y0 + h / 2, 0);
    g.computeVertexNormals();
    parts.push(
      colorize(g, (x, y) => {
        const local = (y - y0) / h; // 0 bottom of tier .. 1 top
        const v = (0.55 + 0.25 * local) * (0.8 + 0.35 * f);
        return [v, v, v];
      }),
    );
  }
  const geo = mergeGeometries(parts.map((g) => (g.index ? g.toNonIndexed() : g)), false);
  geo.computeBoundingSphere();
  return geo;
};
export const PineForest = ({n = 1000, area, height, seed = 3, size = [7, 14], colors = ['#2C4E35', '#335A3C', '#3B6643', '#2A4A3A', '#466E48', '#24402E', '#3E5E4A'], avoid = null, ring = null, shadows = true}) => {
  const ref = useRef();
  const geo = useMemo(pineGeometry, []);
  const mat = useMemo(() => keep(new THREE.MeshStandardMaterial({vertexColors: true, roughness: 0.92})), []);
  const items = useMemo(
    () =>
      scatter({n, area, seed, avoid, ring}).map(([x, z, a, b, c, d]) => {
        const h = size[0] + a * (size[1] - size[0]);
        const w = h * (0.85 + b * 0.3);
        return {x, z, y: height(x, z) - 0.15, sx: w, sy: h, sz: w, ry: c * 6.28, rx: (d - 0.5) * 0.05, rz: (b - 0.5) * 0.05, c: Math.floor(d * 7), k: 0.85 + c * 0.3};
      }),
    [n, seed],
  );
  useInstances(ref, items, colors);
  return <instancedMesh ref={ref} args={[geo, mat, items.length]} frustumCulled={false} castShadow={shadows} receiveShadow />;
};

// ---------- soft foliage on crossed cards ----------
const cardGeometry = (planes = 3) => {
  const parts = [];
  for (let i = 0; i < planes; i++) {
    const g = new THREE.PlaneGeometry(1, 1);
    g.translate(0, 0.5, 0);
    g.rotateY((i / planes) * Math.PI);
    // normals lean up so cards light like a soft clump, not like flat boards
    const nrm = g.attributes.normal;
    for (let k = 0; k < nrm.count; k++) {
      const v = new THREE.Vector3(nrm.getX(k) * 0.35, 1, nrm.getZ(k) * 0.35).normalize();
      nrm.setXYZ(k, v.x, v.y, v.z);
    }
    parts.push(g);
  }
  return mergeGeometries(parts, false);
};
const canvasTexture = (w, h, draw) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};
let SHRUB = null, GRASS = null;
const shrubTex = () =>
  SHRUB ||
  (SHRUB = canvasTexture(256, 256, (c, w, h) => {
    const r = rng(77);
    for (let i = 0; i < 520; i++) {
      // dome-shaped clump: leaves fill a half ellipse, darker inside and low, lighter on top
      const a = r() * Math.PI, rr = Math.sqrt(r());
      const x = w / 2 + Math.cos(a) * rr * w * 0.46, y = h - Math.sin(a) * rr * h * 0.9;
      const top = 1 - y / h;
      const g = Math.floor(70 + top * 90 + r() * 40);
      c.fillStyle = `rgb(${Math.floor(g * 0.55)},${g},${Math.floor(g * 0.38)})`;
      c.beginPath();
      c.ellipse(x, y, 7 + r() * 6, 4 + r() * 3, r() * Math.PI, 0, Math.PI * 2);
      c.fill();
    }
  }));
const grassTexCard = () =>
  GRASS ||
  (GRASS = canvasTexture(256, 256, (c, w, h) => {
    const r = rng(78);
    for (let i = 0; i < 90; i++) {
      const x = w * 0.15 + r() * w * 0.7, len = h * (0.45 + r() * 0.5), bend = (r() - 0.5) * 60;
      const g = Math.floor(140 + r() * 70);
      c.strokeStyle = `rgb(${Math.floor(g * 0.68)},${g},${Math.floor(g * 0.36)})`;
      c.lineWidth = 3 + r() * 3;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(x, h);
      c.quadraticCurveTo(x + bend * 0.3, h - len * 0.6, x + bend, h - len);
      c.stroke();
    }
    // a few small flowers (spring)
    for (let i = 0; i < 4; i++) {
      c.fillStyle = r() > 0.5 ? '#F2D23A' : '#F4F1E8';
      c.beginPath();
      c.arc(w * 0.2 + r() * w * 0.6, h * 0.25 + r() * h * 0.3, 6, 0, Math.PI * 2);
      c.fill();
    }
  }));
const Cards = ({items, texFn, colors}) => {
  const ref = useRef();
  const geo = useMemo(() => cardGeometry(3), []);
  const mat = useMemo(() => keep(new THREE.MeshStandardMaterial({map: texFn(), alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.95})), []);
  useInstances(ref, items, colors);
  return <instancedMesh ref={ref} args={[geo, mat, items.length]} frustumCulled={false} receiveShadow />;
};
export const Shrubs = ({n = 200, area, height, seed = 5, size = [0.8, 1.8], avoid = null}) => {
  const items = useMemo(
    () =>
      scatter({n, area, seed, avoid}).map(([x, z, a, b, c, d]) => {
        const s = size[0] + a * (size[1] - size[0]);
        return {x, z, y: height(x, z) - 0.08, sx: s * (1.1 + b * 0.4), sy: s, sz: s * (1.1 + b * 0.4), ry: c * 6.28, c: Math.floor(d * 3), k: 0.85 + b * 0.3};
      }),
    [n, seed],
  );
  return <Cards items={items} texFn={shrubTex} colors={['#FFFFFF', '#E8F2D8', '#D8E8C0']} />;
};
export const GrassTufts = ({n = 3000, area, height, seed = 6, size = [0.25, 0.55], avoid = null, kind = 'grass'}) => {
  const items = useMemo(
    () =>
      scatter({n, area, seed, avoid}).map(([x, z, a, b, c, d]) => {
        const s = size[0] + a * (size[1] - size[0]);
        return {x, z, y: height(x, z) - 0.02, sx: s * 1.3, sy: s, sz: s * 1.3, ry: c * 6.28, c: Math.floor(d * 3), k: 0.85 + b * 0.3};
      }),
    [n, seed],
  );
  return <Cards items={items} texFn={kind === 'reed' ? reedTex : grassTexCard} colors={kind === 'reed' ? ['#FFFFFF', '#E8E0C8'] : ['#FFFFFF', '#F6F2D8', '#EAF4D8']} />;
};

// ---------- 3D ballast stones on the track bed (top y = bed) and its sloped shoulders ----------
// rounded, multicoloured pebbles packed up to near the sleeper tops (Ricks-style ballast), speckled and bumped
const pebbleGeo = () => {
  const g = new THREE.SphereGeometry(1, 9, 6);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const n = 1 + 0.11 * Math.sin(p.getX(i) * 5.3 + p.getZ(i) * 3.1) * Math.sin(p.getY(i) * 4.7 + 1.3);
    p.setXYZ(i, p.getX(i) * n, p.getY(i) * n, p.getZ(i) * n);
  }
  g.computeVertexNormals();
  return g;
};
export const Ballast = ({x0, x1, bed = 0.3, half = 1.7, seed = 12, density = 140}) => {
  const ref = useRef();
  const geo = useMemo(pebbleGeo, []);
  const mat = useMemo(() => {
    const s = stoneSpeckle();
    return keep(new THREE.MeshStandardMaterial({map: s.map, bumpMap: s.bump, bumpScale: 0.01, roughness: 0.85}));
  }, []);
  const items = useMemo(() => {
    const r = rng(seed);
    const n = Math.floor((x1 - x0) * (half * 2 + 1.2) * density);
    const out = [];
    for (let i = 0; i < n; i++) {
      const x = x0 + r() * (x1 - x0);
      const z = (r() * 2 - 1) * (half + 0.6);
      const over = Math.max(0, Math.abs(z) - half);
      const s = 0.022 + r() * 0.034;
      const y = bed - over * 0.5 + r() * 0.07;
      out.push({x, y, z, sx: s * (0.9 + r() * 0.5), sy: s * (0.6 + r() * 0.3), sz: s * (0.8 + r() * 0.5), rx: (r() - 0.5) * 0.6, ry: r() * 6, rz: (r() - 0.5) * 0.6, c: Math.floor(r() * BALLAST_COLORS.length), k: 0.85 + r() * 0.3});
    }
    return out;
  }, [x0, x1]);
  useInstances(ref, items, BALLAST_COLORS);
  return <instancedMesh ref={ref} args={[geo, mat, items.length]} frustumCulled={false} castShadow receiveShadow />;
};
// tie plates and bolts under each rail on each sleeper (xs = sleeper centres)
export const TrackHardware = ({xs, y = 0.3}) => {
  const plates = useRef(), bolts = useRef();
  const pg = useMemo(() => new THREE.BoxGeometry(0.2, 0.03, 0.36), []);
  const bg = useMemo(() => new THREE.CylinderGeometry(0.022, 0.022, 0.05, 8), []);
  const pm = useMemo(() => keep(new THREE.MeshStandardMaterial({color: '#3E3A38', metalness: 0.7, roughness: 0.6})), []);
  const bm = useMemo(() => keep(new THREE.MeshStandardMaterial({color: '#2E2C2C', metalness: 0.7, roughness: 0.5})), []);
  const pi = useMemo(() => xs.flatMap((x) => [-0.72, 0.72].map((z) => ({x, y: y + 0.145, z, sx: 1, sy: 1, sz: 1}))), [xs]);
  const bi = useMemo(() => xs.flatMap((x) => [-0.86, -0.58, 0.58, 0.86].map((z) => ({x, y: y + 0.17, z, sx: 1, sy: 1, sz: 1}))), [xs]);
  useInstances(plates, pi, null);
  useInstances(bolts, bi, null);
  return (
    <group>
      <instancedMesh ref={plates} args={[pg, pm, pi.length]} frustumCulled={false} castShadow receiveShadow />
      <instancedMesh ref={bolts} args={[bg, bm, bi.length]} frustumCulled={false} />
    </group>
  );
};

// ---------- cutting-torch sparks: a spray of hot streaks from `at`, thrown along `dir`, falling under gravity ----------
export const Sparks = ({at, dir = [1, 0, 0], n = 160, seed = 3, phase = 0}) => {
  const ref = useRef();
  const geo = useMemo(() => new THREE.BoxGeometry(1, 1, 1), []);
  const mat = useMemo(() => keep(new THREE.MeshBasicMaterial({color: new THREE.Color(5, 2.4, 0.6), toneMapped: false})), []);
  const items = useMemo(() => {
    const r = rng(seed);
    const D = new THREE.Vector3(...dir).normalize();
    const out = [];
    for (let i = 0; i < n; i++) {
      const t = ((r() + phase) % 1) * 0.45; // seconds since this spark left
      const v = D.clone()
        .multiplyScalar(1.5 + r() * 3)
        .add(new THREE.Vector3((r() - 0.5) * 3, r() * 1.5 - 0.6, (r() - 0.5) * 3));
      const p = new THREE.Vector3(...at).addScaledVector(v, t);
      p.y -= 4.9 * t * t;
      const vel = v.clone();
      vel.y -= 9.8 * t;
      const len = 0.05 + vel.length() * 0.025;
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 0, 0), vel.normalize());
      const e = new THREE.Euler().setFromQuaternion(q);
      out.push({x: p.x, y: p.y, z: p.z, sx: len, sy: 0.012, sz: 0.012, rx: e.x, ry: e.y, rz: e.z});
    }
    return out;
  }, [phase]);
  useInstances(ref, items, null);
  return (
    <group>
      <instancedMesh ref={ref} args={[geo, mat, items.length]} frustumCulled={false} />
      <mesh position={at}>
        <sphereGeometry args={[0.06, 16, 12]} />
        <meshBasicMaterial color={new THREE.Color(8, 5, 2)} toneMapped={false} />
      </mesh>
      <pointLight position={at} color="#FFB060" intensity={14} distance={12} decay={2} />
    </group>
  );
};

// ---------- shared noise: clumps woods into forests with clearings and meadows ----------
export const fbm = (x, z) => Math.sin(x * 0.045 + 1.3) * Math.sin(z * 0.05 + 0.4) + 0.5 * Math.sin(x * 0.11 + z * 0.09 + 2) + 0.25 * Math.sin(x * 0.23 - z * 0.19);
export const hash = (x, z) => {
  const v = Math.sin(x * 127.1 + z * 311.7) * 43758.5453;
  return v - Math.floor(v);
};
const clamp = (v) => Math.max(0, Math.min(1, v));

// ---------- spring birches: white trunks with dark marks, soft light-green crowns (trunk and crown as two instanced meshes) ----------
const lumpy = (s, seed) => {
  const g = new THREE.SphereGeometry(s, 16, 12);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const X = p.getX(i) / s, Y = p.getY(i) / s, Z = p.getZ(i) / s;
    const n = 1 + 0.14 * Math.sin(X * 4.1 + Y * 2.7 + seed) * Math.sin(Z * 3.6 + Y * 2.2 + seed);
    p.setXYZ(i, p.getX(i) * n, p.getY(i) * n, p.getZ(i) * n);
  }
  g.computeVertexNormals();
  return g;
};
const birchParts = () => {
  const trunk = new THREE.CylinderGeometry(0.011, 0.02, 0.66, 8, 12);
  trunk.translate(0, 0.33, 0);
  colorize(trunk, (x, y, z) => {
    const mark = Math.sin(y * 70 + Math.atan2(z, x) * 2) > 0.8 ? 0.28 : 1;
    const v = 0.9 * mark;
    return [v, v, v * 0.96];
  });
  const lumps = [[0, 0.64, 0, 0.19], [0.09, 0.52, 0.05, 0.14], [-0.08, 0.5, -0.05, 0.14], [0.02, 0.8, -0.02, 0.13], [-0.04, 0.42, 0.08, 0.11]].map(([x, y, z, sz], k) => {
    const g = lumpy(sz, k * 3.1);
    g.scale(0.72, 1.1, 0.72);
    g.translate(x * 0.7, y, z * 0.7);
    return colorize(g, (X, Y) => {
      const t = clamp((Y - (y - sz)) / (2 * sz));
      const v = 0.68 + 0.4 * t;
      return [v, v, v];
    });
  });
  return {trunk, crown: mergeGeometries(lumps, false)};
};
export const BirchForest = ({n = 500, area, height, seed = 31, size = [6, 11], avoid = null, ring = null, colors = ['#6E9A48', '#7FA852', '#5E8A40', '#8DAE5A']}) => {
  const tRef = useRef(), cRef = useRef();
  const {trunk, crown} = useMemo(birchParts, []);
  const tm = useMemo(() => keep(new THREE.MeshStandardMaterial({vertexColors: true, roughness: 0.8})), []);
  const cm = useMemo(() => keep(new THREE.MeshStandardMaterial({vertexColors: true, roughness: 0.9})), []);
  const items = useMemo(
    () =>
      scatter({n, area, seed, avoid, ring}).map(([x, z, a, b, c, d]) => {
        const h = size[0] + a * (size[1] - size[0]);
        const w = h * (0.8 + b * 0.4);
        return {x, z, y: height(x, z) - 0.1, sx: w, sy: h, sz: w, ry: c * 6.28, rx: (d - 0.5) * 0.08, c: Math.floor(d * 4), k: 0.9 + c * 0.2};
      }),
    [n, seed],
  );
  useInstances(tRef, items, null);
  useInstances(cRef, items, colors);
  return (
    <group>
      <instancedMesh ref={tRef} args={[trunk, tm, items.length]} frustumCulled={false} castShadow receiveShadow />
      <instancedMesh ref={cRef} args={[crown, cm, items.length]} frustumCulled={false} castShadow receiveShadow />
    </group>
  );
};

// ---------- rapeseed field draped on the terrain: bright yellow rows, ragged edge ----------
let RAPE = null;
const rapeTex = () =>
  RAPE ||
  (RAPE = canvasTexture(512, 512, (c, w, h) => {
    const r = rng(83);
    c.beginPath();
    for (let k = 0; k <= 64; k++) {
      const a = (k / 64) * Math.PI * 2;
      const ex = Math.cos(a), ez = Math.sin(a);
      const m = Math.min(1 / Math.max(Math.abs(ex), Math.abs(ez)), 1.3);
      const rr = (0.47 - r() * 0.03) * m;
      c.lineTo(w / 2 + ex * rr * w, h / 2 + ez * rr * h);
    }
    c.closePath();
    c.save();
    c.clip();
    c.fillStyle = '#B9A63C';
    c.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 14) {
      c.fillStyle = 'rgba(150,140,40,0.35)';
      c.fillRect(0, y, w, 4);
    }
    for (let i = 0; i < 9000; i++) {
      c.fillStyle = r() > 0.45 ? 'rgba(220,198,70,0.6)' : 'rgba(104,130,52,0.55)';
      c.fillRect(r() * w, r() * h, 4, 4);
    }
    c.restore();
  }));
export const inField = (f, x, z, m = 0) => {
  const dx = x - f.cx, dz = z - f.cz, cs = Math.cos(f.rot), sn = Math.sin(f.rot);
  const u = dx * cs - dz * sn, v = dx * sn + dz * cs;
  return Math.abs(u) < f.w / 2 + m && Math.abs(v) < f.d / 2 + m;
};
export const Field = ({f, height}) => {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(f.w, f.d, Math.ceil(f.w / 2), Math.ceil(f.d / 2));
    g.rotateX(-Math.PI / 2);
    g.rotateY(f.rot);
    g.translate(f.cx, 0, f.cz);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setY(i, height(p.getX(i), p.getZ(i)) + 0.15);
    g.computeVertexNormals();
    return g;
  }, []);
  const mat = useMemo(() => keep(new THREE.MeshStandardMaterial({map: rapeTex(), alphaTest: 0.5, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2})), []);
  return <mesh geometry={geo} material={mat} receiveShadow />;
};

// ---------- smooth lumpy rocks (river bed, banks, rubble) ----------
export const Rocks = ({items, colors = ['#8A8478', '#6E6A60', '#7A7666', '#5E6A56']}) => {
  const ref = useRef();
  const geo = useMemo(() => lumpy(1, 2.3), []);
  const mat = useMemo(() => keep(new THREE.MeshStandardMaterial({roughness: 0.9})), []);
  useInstances(ref, items, colors);
  return <instancedMesh ref={ref} args={[geo, mat, items.length]} frustumCulled={false} castShadow receiveShadow />;
};
// white foam on the water just downstream of rocks
let FOAM = null;
const foamTex = () =>
  FOAM ||
  (FOAM = canvasTexture(256, 256, (c, w, h) => {
    const r = rng(85);
    for (let i = 0; i < 160; i++) {
      const a = r() * Math.PI * 2, rr = 0.3 + r() * 0.17;
      c.fillStyle = `rgba(240,248,250,${0.3 + r() * 0.5})`;
      c.beginPath();
      c.ellipse(w / 2 + Math.cos(a) * rr * w, h / 2 + Math.sin(a) * rr * h, 3 + r() * 6, 2 + r() * 3, a, 0, Math.PI * 2);
      c.fill();
    }
  }));
export const Foam = ({items, y}) => {
  const ref = useRef();
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(1, 1);
    g.rotateX(-Math.PI / 2);
    return g;
  }, []);
  const mat = useMemo(() => keep(new THREE.MeshStandardMaterial({map: foamTex(), transparent: true, depthWrite: false, roughness: 0.6})), []);
  const its = useMemo(() => items.map((it) => ({x: it.x, y, z: it.z + it.sx * 0.5, sx: it.sx * 2.6, sy: 1, sz: it.sx * 3.6})), [items]);
  useInstances(ref, its, null);
  return <instancedMesh ref={ref} args={[geo, mat, its.length]} frustumCulled={false} />;
};
// tall reeds for the river banks
let REED = null;
export const reedTex = () =>
  REED ||
  (REED = canvasTexture(256, 256, (c, w, h) => {
    const r = rng(79);
    for (let i = 0; i < 46; i++) {
      const x = w * 0.2 + r() * w * 0.6, len = h * (0.6 + r() * 0.38), bend = (r() - 0.5) * 30;
      const g = Math.floor(100 + r() * 60);
      c.strokeStyle = `rgb(${Math.floor(g * 0.8)},${g},${Math.floor(g * 0.4)})`;
      c.lineWidth = 3 + r() * 2;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(x, h);
      c.quadraticCurveTo(x + bend * 0.3, h - len * 0.6, x + bend, h - len);
      c.stroke();
      if (r() > 0.6) {
        c.fillStyle = '#6A4A2E';
        c.beginPath();
        c.ellipse(x + bend, h - len + 10, 5, 16, 0, 0, Math.PI * 2);
        c.fill();
      }
    }
  }));
