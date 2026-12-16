// @ts-nocheck
/**
 * Panic Labs — Standalone Modern Everyday Character Rig (ModernPerson.tsx · v3 Identity & Realism Upgrade)
 * 100% isolated preview module — touches ZERO existing Hidden Hands or Panic Lab files!
 * v3 Upgrades:
 *   - Clear body archetype & height contrast (tall lanky Inspector, broad stocky Engineer, rounder Shopkeeper,
 *     tall sleek Executive, compact youthful Everyday Guy, petite Woman)
 *   - Role-defining layered modern outfits:
 *     * Everyday Guy: Sky-blue Hoodie (3D resting hood collar + white drawstrings + kangaroo pocket) + wristwatch + cuffed jeans + white socks + laced red/white sneakers
 *     * Gold Shopkeeper: White rolled-sleeve shirt + buttoned Burgundy Waistcoat/Vest + gold loupe chain + belt w/ belt loops + khaki chinos + gold watch + loafers
 *     * Shady Seller / Exec: Charcoal Suit Blazer (sealed dark back collar, lapels, white pocket square, buttons) + crimson tie w/ gold clip + dress slacks + dress shoes
 *     * Workshop Engineer: Olive rolled-sleeve work shirt + rugged 3D Leather Tool Belt w/ side pouches + suspenders + Cargo Pants w/ 3D side thigh pockets + laced lug-sole work boots
 *     * Lab Inspector: Longer White Lab Coat (lapels, coat buttons, hip pockets, chest pens + 3D Photo ID neck lanyard) + teal shirt & tie + slate trousers + dress shoes
 *     * Journalist / Woman: Cropped Mustard-Gold Open Cardigan over white tee + 3D leather Crossbody Bag Strap & hip satchel + gold bracelet + cuffed navy jeans + white socks + sneakers
 *   - Natural slightly bent relaxed arms & smooth sleeve joins (zero rigid vertical pipes!)
 */
import React, {useEffect, useMemo} from 'react';
import * as THREE from 'three';
import {mergeVertices} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {ModernHead} from './ModernHead';

const INK = '#0A0807';
const TAU = Math.PI * 2;
const UP = new THREE.Vector3(0, 1, 0);
const mix = THREE.MathUtils.lerp;
const d2r = THREE.MathUtils.degToRad;

// two-bone IK: joint between a and c with fixed segment lengths, bent toward `hint`
function solveIK(a, c, l1, l2, hint) {
  const d = c.clone().sub(a);
  const dist = Math.min(Math.max(d.length(), 1e-4), l1 + l2 - 1e-4);
  const u = d.clone().normalize();
  const along = (l1 * l1 - l2 * l2 + dist * dist) / (2 * dist);
  const h = Math.sqrt(Math.max(0, l1 * l1 - along * along));
  const perp = hint.clone().sub(u.clone().multiplyScalar(hint.dot(u)));
  if (perp.lengthSq() < 1e-8) perp.set(0, 0, 1);
  perp.normalize();
  return a.clone().add(u.multiplyScalar(along)).add(perp.multiplyScalar(h));
}

const TOON_RAMP = (() => {
  const t = new THREE.DataTexture(new Uint8Array([240, 255]), 2, 1, THREE.RedFormat);
  t.minFilter = THREE.NearestFilter;
  t.magFilter = THREE.NearestFilter;
  t.needsUpdate = true;
  return t;
})();

// Plug-in slots (7 Dec 2026): other stories add roles, tops, 3D torso details and hand props from their own files
// (e.g. src/heist_te/HeistCast.tsx) without touching the Panic Lab cast above.
export const TOP_PAINT_EXT = {};   // topStyle -> (c, cfg, h) paints over the shirt canvas (h: px, py, W, H, LW, waistV, INK, TAU)
export const TORSO_3D_EXT = {};    // topStyle or outerType -> (k) adds 3D pieces (k: add, addButton, surf, width, height, cfg, buildClothPatch, detailM)
export const PROP_EXT = {};        // prop kind -> React component rendered in the fist ({quat})
export const MODERN_CAST = {
  everyday: {
    label: 'Everyday Guy',
    sub: 'Sky-Blue Hoodie · Cuffed Jeans · Laced Sneakers',
    headD: 0.455, torsoW: 0.375, torsoH: 0.52, legH: 0.47, skin: '#EDB886', belly: 0.0,
    topStyle: 'hoodie', shirtCol: '#3D82C6', shirtDark: '#2E69A6',
    pantsCol: '#294A78', beltCol: null, tucked: false,
    sleeveType: 'long_rib', sleeveCol: '#3D82C6', cuffCol: '#2E69A6',
    outerType: 'hoodie_hood', tieCol: null, watch: '#22262E',
    pantStyle: 'cuffed_socks', shoeType: 'sneaker', shoeCol: '#D03C36',
  },
  dealer: {
    label: 'Gold Shopkeeper',
    sub: 'Burgundy Vest · White Shirt · Chinos & Watch',
    headD: 0.465, torsoW: 0.435, torsoH: 0.51, legH: 0.43, skin: '#E2A876', belly: 0.065,
    topStyle: 'vest_shirt', shirtCol: '#F6F0E4', shirtDark: '#E4DAC8', vestCol: '#6C2F3B',
    pantsCol: '#BEA378', beltCol: '#5E3822', tucked: true,
    sleeveType: 'rolled', sleeveCol: '#F6F0E4', cuffCol: '#E6DDD0',
    outerType: 'loupe', tieCol: null, watch: '#E2B456',
    pantStyle: 'chino', shoeType: 'leather', shoeCol: '#5A3420',
  },
  executive: {
    label: 'Shady Seller / Exec',
    sub: 'Fedora · Charcoal Suit & Pocket Square · Tie Clip',
    headD: 0.460, torsoW: 0.405, torsoH: 0.57, legH: 0.53, skin: '#D29264', belly: 0.0,
    topStyle: 'dress_shirt', shirtCol: '#F8F5F0', shirtDark: '#E5E0D8',
    pantsCol: '#2A313E', beltCol: '#1C1A18', tucked: true,
    sleeveType: 'long_suit', sleeveCol: '#313948', cuffCol: '#F8F5F0',
    outerType: 'blazer', outerCol: '#313948', tieCol: '#C02836', watch: null,
    pantStyle: 'slacks', shoeType: 'leather', shoeCol: '#1F1B1A',
  },
  engineer: {
    label: 'Workshop Engineer',
    sub: 'Cap & Goggles · Tool Belt · Cargo Jeans & Boots',
    headD: 0.475, torsoW: 0.445, torsoH: 0.53, legH: 0.45, skin: '#C88556', belly: 0.03,
    topStyle: 'work_shirt', shirtCol: '#697D4A', shirtDark: '#536538',
    pantsCol: '#27384C', beltCol: '#5B3620', tucked: false,
    sleeveType: 'rolled', sleeveCol: '#697D4A', cuffCol: '#536538',
    outerType: 'tool_belt', tieCol: null, watch: null,
    pantStyle: 'cargo', shoeType: 'boot', shoeCol: '#7C4B28',
  },
  inspector: {
    label: 'Lab / Vault Inspector',
    sub: 'Tall Build · White Lab Coat & ID Lanyard · Slacks',
    headD: 0.450, torsoW: 0.355, torsoH: 0.58, legH: 0.56, skin: '#F0C29A', belly: 0.0,
    topStyle: 'dress_shirt', shirtCol: '#2C7F88', shirtDark: '#21656D',
    pantsCol: '#394452', beltCol: '#242220', tucked: true,
    sleeveType: 'long_suit', sleeveCol: '#F4F2EC', cuffCol: '#2C7F88',
    outerType: 'labcoat', outerCol: '#F4F2EC', tieCol: '#22364C', watch: '#282D36',
    pantStyle: 'slacks', shoeType: 'leather', shoeCol: '#242120',
  },
  woman: {
    label: 'Journalist / Customer',
    sub: 'Mustard Cardigan · Crossbody Bag · Cuffed Jeans',
    headD: 0.430, torsoW: 0.335, torsoH: 0.47, legH: 0.46, skin: '#F4C7A2', belly: 0.0,
    topStyle: 'white_tee', shirtCol: '#F8F4EC', shirtDark: '#E6DFD2',
    pantsCol: '#253F64', beltCol: '#623A24', tucked: true,
    sleeveType: 'three_quarter', sleeveCol: '#D48A3E', cuffCol: '#BC742D',
    outerType: 'cardigan_bag', outerCol: '#D48A3E', tieCol: null, watch: '#F0C55E',
    pantStyle: 'cuffed_socks', shoeType: 'sneaker', shoeCol: '#2C4E78',
  },
};

function sweep(points, widths) {
  const segments = 18;
  const sides = 16;
  const curve = new THREE.CatmullRomCurve3(points, false, 'centripetal');
  const geometry = new THREE.TubeGeometry(curve, segments, 1, sides);
  const positions = geometry.attributes.position;
  const radial = new THREE.Vector3();
  for (let ring = 0; ring <= segments; ring++) {
    const t = ring / segments;
    const center = curve.getPointAt(t);
    const upper = THREE.MathUtils.lerp(widths[0], widths[1], THREE.MathUtils.smoothstep(t, 0, 0.50));
    const radius = THREE.MathUtils.lerp(upper, widths[2], THREE.MathUtils.smoothstep(t, 0.47, 1));
    for (let side = 0; side <= sides; side++) {
      const index = ring * (sides + 1) + side;
      radial.fromBufferAttribute(positions, index).sub(center).multiplyScalar(radius).add(center);
      positions.setXYZ(index, radial.x, radial.y, radial.z);
    }
  }
  geometry.computeVertexNormals();
  const normal = geometry.attributes.normal;
  const edge = new THREE.Vector3();
  const opposite = new THREE.Vector3();
  for (let ring = 0; ring <= segments; ring++) {
    const a = ring * (sides + 1);
    const b = a + sides;
    edge.fromBufferAttribute(normal, a).add(opposite.fromBufferAttribute(normal, b)).normalize();
    normal.setXYZ(a, edge.x, edge.y, edge.z);
    normal.setXYZ(b, edge.x, edge.y, edge.z);
  }
  return geometry;
}

function OutlinedTube({points, widths, color, outlineT = 0.011}) {
  const key = points.map((p) => p.toArray().join(',')).join(':') + '_' + widths.join(',');
  const mainGeo = useMemo(() => sweep(points, widths), [key]);
  const hullGeo = useMemo(() => sweep(points, widths.map((w) => w + outlineT)), [key, outlineT]);
  useEffect(() => () => {
    mainGeo.dispose();
    hullGeo.dispose();
  }, [mainGeo, hullGeo]);
  return (
    <group>
      <mesh geometry={mainGeo} castShadow>
        <meshToonMaterial color={color} gradientMap={TOON_RAMP} />
      </mesh>
      <mesh geometry={hullGeo}>
        <meshBasicMaterial color={INK} side={THREE.BackSide} toneMapped={false} />
      </mesh>
    </group>
  );
}

function OutlinedRing({pos, quat, majorR, tubeR, color, outlineAdd = 0.0065}) {
  return (
    <group position={pos} quaternion={quat}>
      <mesh castShadow>
        <torusGeometry args={[majorR, tubeR, 10, 22]} />
        <meshToonMaterial color={color} gradientMap={TOON_RAMP} />
      </mesh>
      <mesh>
        <torusGeometry args={[majorR, tubeR + outlineAdd, 10, 22]} />
        <meshBasicMaterial color={INK} side={THREE.BackSide} toneMapped={false} />
      </mesh>
    </group>
  );
}

// ------------------------------------------------------------------ Distinct Modern Shoes (Sneakers w/ Laces, Work Boots w/ Lug Soles, Leather Dress Shoes)
function buildShoeGeo(length, width, height, sleek = false) {
  const base = new THREE.SphereGeometry(1, 24, 16);
  const pos = base.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const toeFlare = sleek ? (1 - 0.14 * THREE.MathUtils.clamp(z, 0, 1)) : (1 + 0.14 * THREE.MathUtils.clamp(z, -0.4, 1));
    const fx = x * (width * 0.5) * toeFlare;
    const fy = y < 0 ? Math.max(0, (y + 0.08) * height * 0.14) : y * height;
    const fz = (z + 0.30) * (length * 0.5);
    pos.setXYZ(i, fx, fy, fz);
  }
  const merged = mergeVertices(base, 1e-4);
  base.dispose();
  merged.computeVertexNormals();

  const hull = merged.clone();
  const hPos = hull.attributes.position;
  const hNorm = hull.attributes.normal;
  const margin = 0.0108;
  for (let i = 0; i < hPos.count; i++) {
    const ny = hNorm.getY(i);
    const py = hPos.getY(i);
    hPos.setXYZ(
      i,
      hPos.getX(i) + hNorm.getX(i) * margin,
      py < 0.005 && ny < -0.2 ? -0.003 : py + ny * margin,
      hPos.getZ(i) + hNorm.getZ(i) * margin,
    );
  }
  return {main: merged, hull};
}

function ModernPantLeg({side, width, legH, headD, pantsCol, pantStyle, shoeType, shoeCol, footZ = 0, lift = 0, crouch = 0}) {
  const hipX = side * width * 0.235;
  const isBoot = shoeType === 'boot';
  const isSneaker = shoeType === 'sneaker';
  const footLen = headD * (isBoot ? 0.295 : isSneaker ? 0.28 : 0.285);
  const footWid = headD * (isBoot ? 0.182 : isSneaker ? 0.172 : 0.155);
  const footHgt = headD * (isBoot ? 0.145 : isSneaker ? 0.120 : 0.105);

  const shoeGeo = useMemo(() => buildShoeGeo(footLen, footWid, footHgt, shoeType === 'leather'), [footLen, footWid, footHgt, shoeType]);
  const soleGeo = useMemo(() => buildShoeGeo(footLen * 1.04, footWid * 1.04, footHgt * 0.34, shoeType === 'leather'), [footLen, footWid, footHgt, shoeType]);
  useEffect(() => () => {
    shoeGeo.main.dispose(); shoeGeo.hull.dispose();
    soleGeo.main.dispose(); soleGeo.hull.dispose();
  }, [shoeGeo, soleGeo]);

  // Distinct pant cuts: slim cuffed jeans vs. wider cargo pants vs. creased trousers!
  const thighR = width * (pantStyle === 'cargo' ? 0.212 : pantStyle === 'cuffed_socks' ? 0.182 : 0.195);
  const kneeR = width * (pantStyle === 'cargo' ? 0.180 : pantStyle === 'cuffed_socks' ? 0.148 : 0.162);
  const ankleR = width * (pantStyle === 'cargo' ? 0.155 : pantStyle === 'cuffed_socks' ? 0.126 : 0.138);

  const hasSockPeek = pantStyle === 'cuffed_socks';
  const cuffY = hasSockPeek ? footHgt * 1.16 : footHgt * 0.72;
  // v4 motion: hip (lowered by crouch) -> IK knee (bends forward) -> ankle at the foot's stride/lift position
  const hipPt = new THREE.Vector3(hipX, legH + 0.055 - crouch, 0.004);
  const cuffPt = new THREE.Vector3(hipX * 1.03, cuffY + lift, 0.010 + footZ);
  const seg = (legH + 0.055 - cuffY) * 0.5 * 1.006;
  const midPt = solveIK(hipPt, cuffPt, seg, seg, new THREE.Vector3(0, 0, 1));
  const toePitch = lift > 0.002 ? Math.min(0.5, lift * 6) * (footZ < 0 ? 1 : -0.4) : 0;

  return (
    <group>
      {/* Crisp white ankle sock sliver peeking above sneakers on cuffed jeans! */}
      {hasSockPeek && (
        <OutlinedTube
          points={[cuffPt.clone().add(new THREE.Vector3(0, 0.01, 0)), new THREE.Vector3(cuffPt.x, footHgt * 0.65 + lift, cuffPt.z)]}
          widths={[ankleR * 0.72, ankleR * 0.70, ankleR * 0.68]}
          color="#F7F4EC"
          outlineT={0.0095}
        />
      )}

      {/* Real 3D Trouser / Jean / Cargo Pant Leg */}
      <OutlinedTube points={[hipPt, midPt, cuffPt]} widths={[thighR, kneeR, ankleR]} color={pantsCol} outlineT={0.0115} />

      {/* Turned-up Jean Cuff (lighter denim underside) or Clean Trouser Hem */}
      <mesh position={[cuffPt.x, cuffPt.y + 0.014, cuffPt.z]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <torusGeometry args={[ankleR * 1.01, hasSockPeek ? 0.016 : 0.011, 8, 20]} />
        <meshToonMaterial color={hasSockPeek ? '#4E729E' : pantsCol} gradientMap={TOON_RAMP} />
      </mesh>
      <mesh position={[cuffPt.x, cuffPt.y + 0.014, cuffPt.z]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[ankleR * 1.01, hasSockPeek ? 0.024 : 0.019, 8, 20]} />
        <meshBasicMaterial color={INK} side={THREE.BackSide} toneMapped={false} />
      </mesh>

      {/* 3D Side Cargo Pocket on Workshop Engineer's outer thighs! */}
      {pantStyle === 'cargo' && (
        <group position={[midPt.x + side * (kneeR * 0.88), (hipPt.y + midPt.y) * 0.5, (hipPt.z + midPt.z) * 0.5 + 0.012]}>
          <mesh castShadow>
            <boxGeometry args={[0.036, legH * 0.24, kneeR * 1.15]} />
            <meshToonMaterial color="#203042" gradientMap={TOON_RAMP} />
          </mesh>
          <mesh scale={[1.28, 1.12, 1.14]}>
            <boxGeometry args={[0.036, legH * 0.24, kneeR * 1.15]} />
            <meshBasicMaterial color={INK} side={THREE.BackSide} toneMapped={false} />
          </mesh>
        </group>
      )}

      {/* Detailed Cartoon Shoe / Two-Tone Sneaker / Lug-Sole Work Boot */}
      <group position={[cuffPt.x + side * 0.008, lift, 0.022 + footZ]} rotation={[toePitch, side * 0.22, 0]}>
        <mesh geometry={shoeGeo.main} castShadow>
          <meshToonMaterial color={shoeCol} gradientMap={TOON_RAMP} />
        </mesh>
        <mesh geometry={shoeGeo.hull}>
          <meshBasicMaterial color={INK} side={THREE.BackSide} toneMapped={false} />
        </mesh>

        {/* White rubber sneaker midsole + crisp white toe cap + tiny lace bars! */}
        {isSneaker && (
          <group>
            <group position={[0, 0.002, 0]}>
              <mesh geometry={soleGeo.main}><meshToonMaterial color="#F8F5EE" gradientMap={TOON_RAMP} /></mesh>
              <mesh geometry={soleGeo.hull}><meshBasicMaterial color={INK} side={THREE.BackSide} toneMapped={false} /></mesh>
            </group>
            {/* White toe cap */}
            <mesh position={[0, footHgt * 0.34, footLen * 0.56]} scale={[0.92, 0.62, 0.65]}>
              <sphereGeometry args={[footWid * 0.44, 14, 10]} />
              <meshToonMaterial color="#F8F5EE" gradientMap={TOON_RAMP} />
            </mesh>
            {/* Tiny white sneaker lace bars */}
            {[0.24, 0.34].map((lz, idx) => (
              <mesh key={idx} position={[0, footHgt * (0.86 - idx * 0.14), footLen * lz]}>
                <boxGeometry args={[footWid * 0.42, 0.007, 0.010]} />
                <meshBasicMaterial color="#F8F5EE" toneMapped={false} />
              </mesh>
            ))}
          </group>
        )}

        {/* Heavy dark rubber lug sole + boot laces for Workshop Engineer! */}
        {isBoot && (
          <group>
            <group position={[0, 0.002, 0]}>
              <mesh geometry={soleGeo.main}><meshToonMaterial color="#2A221E" gradientMap={TOON_RAMP} /></mesh>
              <mesh geometry={soleGeo.hull}><meshBasicMaterial color={INK} side={THREE.BackSide} toneMapped={false} /></mesh>
            </group>
            {[0.20, 0.32].map((lz, idx) => (
              <mesh key={idx} position={[0, footHgt * (0.84 - idx * 0.14), footLen * lz]}>
                <boxGeometry args={[footWid * 0.40, 0.007, 0.010]} />
                <meshBasicMaterial color="#E6BE68" toneMapped={false} />
              </mesh>
            ))}
          </group>
        )}
      </group>
    </group>
  );
}

// ------------------------------------------------------------------ Tailored Archetype Torso + Layered Modern Outfits
function makeHull(geometry, margin) {
  const hull = geometry.clone();
  if (hull.attributes.uv) hull.deleteAttribute('uv');
  const pos = hull.attributes.position;
  const norm = hull.attributes.normal;
  for (let i = 0; i < pos.count; i++) {
    pos.setXYZ(
      i,
      pos.getX(i) + norm.getX(i) * margin,
      pos.getY(i) + norm.getY(i) * margin,
      pos.getZ(i) + norm.getZ(i) * margin,
    );
  }
  return hull;
}

function buildTorsoShell(width, height, depthRatio, tucked, belly = 0) {
  const cols = 56;
  const rows = 44;
  const levels = [0.00, 0.04, 0.14, 0.24, 0.30, 0.48, 0.76, 0.91, 0.97, 1.00];
  const radii = [
    0.00,
    0.34,
    0.465,
    0.435 + belly * 0.65,
    (tucked ? 0.435 : 0.485) + belly * 0.85,
    0.470 + belly * 0.80,
    0.490 + belly * 0.30,
    0.465,
    0.400,
    0.00,
  ];
  const sampleR = (v) => {
    const c = THREE.MathUtils.clamp(v, 0, 1);
    const next = Math.max(1, levels.findIndex((lv) => lv >= c));
    const low = next - 1;
    const step = (c - levels[low]) / (levels[next] - levels[low]);
    const eased = mix(step, step * step * (3 - 2 * step), 0.42);
    return mix(radii[low], radii[next], eased);
  };

  const positions = [];
  const uvs = [];
  const indices = [];
  for (let row = 0; row <= rows; row++) {
    const v = row / rows;
    const r = sampleR(v) * width;
    const rz = r * depthRatio;
    const y = v * height;
    const bellyZ = belly * width * Math.sin(Math.min(1, v * 1.4) * Math.PI) * 0.85;
    for (let col = 0; col <= cols; col++) {
      const u = col / cols;
      const ang = (u - 0.5) * TAU;
      const frontBump = Math.max(0, Math.cos(ang)) * bellyZ;
      positions.push(Math.sin(ang) * r, y, Math.cos(ang) * rz + frontBump);
      uvs.push(u, v);
      if (row < rows && col < cols) {
        const a = row * (cols + 1) + col;
        const b = a + (cols + 1);
        indices.push(a, a + 1, b, b, a + 1, b + 1);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setIndex(indices);
  g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  g.computeVertexNormals();
  const n = g.attributes.normal;
  const avg = new THREE.Vector3();
  const opp = new THREE.Vector3();
  for (let row = 0; row <= rows; row++) {
    const a = row * (cols + 1);
    const b = a + cols;
    avg.fromBufferAttribute(n, a).add(opp.fromBufferAttribute(n, b)).normalize();
    n.setXYZ(a, avg.x, avg.y, avg.z);
    n.setXYZ(b, avg.x, avg.y, avg.z);
  }
  for (const row of [0, rows]) {
    const start = row * (cols + 1);
    avg.set(0, 0, 0);
    for (let col = 0; col < cols; col++) avg.add(opp.fromBufferAttribute(n, start + col));
    avg.normalize();
    for (let col = 0; col <= cols; col++) n.setXYZ(start + col, avg.x, avg.y, avg.z);
  }
  return {g, sampleR};
}

const _shirtTexCache = new Map();
function paintShirtAndPelvisTex(role, cfg) {
  const key = `mshirt3_${role}`;
  if (_shirtTexCache.has(key)) return _shirtTexCache.get(key);

  const W = 1024, H = 1024;
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const c = cv.getContext('2d');

  const px = (u) => u * W;
  const py = (v) => (1 - v) * H;
  const LW = 9;

  const waistV = cfg.tucked ? 0.27 : 0.20;

  // 1. Pants pelvis top
  c.fillStyle = cfg.pantsCol;
  c.fillRect(0, 0, W, H);
  c.strokeStyle = INK;
  c.lineWidth = LW * 0.78;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(px(0.50), py(waistV)); c.lineTo(px(0.50), py(0.06));
  c.moveTo(px(0.365), py(waistV - 0.02)); c.quadraticCurveTo(px(0.385), py(0.15), px(0.32), py(0.13));
  c.moveTo(px(0.635), py(waistV - 0.02)); c.quadraticCurveTo(px(0.615), py(0.15), px(0.68), py(0.13));
  c.stroke();

  // 2. Shirt upper cloth
  c.fillStyle = cfg.shirtCol;
  c.fillRect(0, 0, W, py(waistV));

  // Crisp bottom shirt hem line
  c.strokeStyle = INK;
  c.lineWidth = LW;
  c.beginPath(); c.moveTo(0, py(waistV)); c.lineTo(W, py(waistV)); c.stroke();

  // 3. Distinct Top Styles!
  if (cfg.topStyle === 'hoodie') {
    // Everyday Guy: Ribbed hoodie bottom hem + cozy front kangaroo pocket!
    c.fillStyle = cfg.shirtDark;
    c.fillRect(0, py(waistV + 0.065), W, py(waistV) - py(waistV + 0.065));
    c.strokeStyle = INK; c.lineWidth = LW * 0.85;
    c.beginPath(); c.moveTo(0, py(waistV + 0.065)); c.lineTo(W, py(waistV + 0.065)); c.stroke();

    // Front kangaroo pocket
    c.fillStyle = cfg.shirtDark;
    c.strokeStyle = INK; c.lineWidth = LW * 0.85;
    c.beginPath();
    c.moveTo(px(0.415), py(0.46));
    c.lineTo(px(0.585), py(0.46));
    c.lineTo(px(0.620), py(0.285));
    c.lineTo(px(0.380), py(0.285));
    c.closePath();
    c.fill(); c.stroke();
    // Pocket hand-opening seams
    c.beginPath();
    c.moveTo(px(0.415), py(0.46)); c.lineTo(px(0.380), py(0.34));
    c.moveTo(px(0.585), py(0.46)); c.lineTo(px(0.620), py(0.34));
    c.stroke();

    // Small skin neck scoop inside hood collar
    c.fillStyle = cfg.skin;
    c.beginPath();
    c.ellipse(px(0.50), py(0.96), px(0.082), py(0.85) - py(0.96), 0, 0, Math.PI);
    c.fill();
    c.strokeStyle = INK; c.lineWidth = LW; c.stroke();
  } else if (cfg.topStyle === 'vest_shirt') {
    // Gold Shopkeeper: Tailored Burgundy Waistcoat/Vest over crisp white collared button-down!
    // Paint full waistcoat wrapping waist-to-shoulders, leaving deep V-neck showing white shirt & collar!
    c.fillStyle = cfg.vestCol;
    c.fillRect(0, py(0.94), W, py(waistV) - py(0.94));
    // White shirt V-chest reveal
    c.fillStyle = cfg.shirtCol;
    c.beginPath();
    c.moveTo(px(0.40), py(0.98));
    c.lineTo(px(0.60), py(0.98));
    c.lineTo(px(0.50), py(0.64));
    c.closePath();
    c.fill();
    c.strokeStyle = INK; c.lineWidth = LW; c.stroke();
    // Vest center button line
    c.beginPath(); c.moveTo(px(0.50), py(0.64)); c.lineTo(px(0.50), py(waistV)); c.stroke();
    // Vest welt pockets on left & right lower chest
    for (const pu of [0.405, 0.595]) {
      c.strokeStyle = INK; c.lineWidth = LW * 0.8;
      c.beginPath(); c.moveTo(px(pu - 0.038), py(0.44)); c.lineTo(px(pu + 0.038), py(0.44)); c.stroke();
    }
    // Skin neck V + crisp white folded shirt collar!
    c.fillStyle = cfg.skin;
    c.beginPath();
    c.moveTo(px(0.44), py(0.99)); c.lineTo(px(0.56), py(0.99)); c.lineTo(px(0.50), py(0.84)); c.closePath();
    c.fill(); c.strokeStyle = INK; c.lineWidth = LW; c.stroke();
    for (const s of [-1, 1]) {
      c.fillStyle = cfg.shirtCol; c.strokeStyle = INK; c.lineWidth = LW * 0.9; c.lineJoin = 'round';
      c.beginPath();
      c.moveTo(px(0.50 + s * 0.004), py(0.845));
      c.lineTo(px(0.50 + s * 0.084), py(0.775));
      c.lineTo(px(0.50 + s * 0.114), py(0.885));
      c.lineTo(px(0.50 + s * 0.068), py(0.975));
      c.closePath(); c.fill(); c.stroke();
    }
  } else if (cfg.topStyle === 'white_tee') {
    // Journalist / Woman: Crisp white scoop tee underneath her open mustard cardigan!
    c.fillStyle = cfg.skin;
    c.beginPath();
    c.ellipse(px(0.50), py(0.965), px(0.098), py(0.825) - py(0.965), 0, 0, Math.PI);
    c.fill(); c.strokeStyle = INK; c.lineWidth = LW; c.stroke();
    // Subtle gold pendant necklace
    c.strokeStyle = '#E8BE5E'; c.lineWidth = 7;
    c.beginPath(); c.ellipse(px(0.50), py(0.965), px(0.072), py(0.865) - py(0.965), 0, 0.14 * Math.PI, 0.86 * Math.PI); c.stroke();
    c.fillStyle = '#F6D274'; c.strokeStyle = INK; c.lineWidth = 5;
    c.beginPath(); c.arc(px(0.50), py(0.862), 11, 0, TAU); c.fill(); c.stroke();
  } else if (!TOP_PAINT_EXT[cfg.topStyle]) {
    // Dress Shirt / Work Shirt (Executive, Inspector, Engineer)
    // For blazer/labcoat, paint back neck area in outer jacket color so ZERO white collar peeks behind the neck at 90°/180°!
    if (cfg.outerCol) {
      c.fillStyle = cfg.outerCol;
      c.fillRect(0, 0, px(0.34), py(waistV));
      c.fillRect(px(0.66), 0, W - px(0.66), py(waistV));
    }
    c.fillStyle = cfg.shirtDark;
    c.fillRect(px(0.486), py(0.82), px(0.028), py(waistV) - py(0.82));
    c.strokeStyle = INK; c.lineWidth = LW * 0.65;
    c.beginPath();
    c.moveTo(px(0.486), py(0.82)); c.lineTo(px(0.486), py(waistV));
    c.moveTo(px(0.514), py(0.82)); c.lineTo(px(0.514), py(waistV));
    c.stroke();

    c.fillStyle = cfg.skin;
    c.beginPath();
    c.moveTo(px(0.438), py(0.99)); c.lineTo(px(0.562), py(0.99)); c.lineTo(px(0.50), py(0.835)); c.closePath();
    c.fill(); c.strokeStyle = INK; c.lineWidth = LW; c.stroke();

    for (const s of [-1, 1]) {
      c.fillStyle = cfg.shirtCol; c.strokeStyle = INK; c.lineWidth = LW * 0.90; c.lineJoin = 'round';
      c.beginPath();
      c.moveTo(px(0.50 + s * 0.004), py(0.845));
      c.lineTo(px(0.50 + s * 0.084), py(0.775));
      c.lineTo(px(0.50 + s * 0.114), py(0.885));
      c.lineTo(px(0.50 + s * 0.068), py(0.975));
      c.closePath(); c.fill(); c.stroke();
    }

    if (cfg.topStyle === 'work_shirt') {
      // Dual chest pockets + red tool pen
      for (const uCenter of [0.405, 0.595]) {
        const pw = 0.064;
        c.fillStyle = cfg.shirtDark; c.strokeStyle = INK; c.lineWidth = LW * 0.78;
        c.beginPath();
        c.moveTo(px(uCenter - pw * 0.5), py(0.73));
        c.lineTo(px(uCenter + pw * 0.5), py(0.73));
        c.lineTo(px(uCenter + pw * 0.5), py(0.61));
        c.lineTo(px(uCenter), py(0.59));
        c.lineTo(px(uCenter - pw * 0.5), py(0.61));
        c.closePath(); c.fill(); c.stroke();
      }
      c.fillStyle = '#D63832'; c.strokeStyle = INK; c.lineWidth = 6;
      c.fillRect(px(0.578), py(0.785), px(0.013), py(0.725) - py(0.785));
      c.strokeRect(px(0.578), py(0.785), px(0.013), py(0.725) - py(0.785));
    }
  }

  if (TOP_PAINT_EXT[cfg.topStyle]) TOP_PAINT_EXT[cfg.topStyle](c, cfg, {px, py, W, H, LW, waistV, INK, TAU});
  if (cfg.outerType && TOP_PAINT_EXT['outer:' + cfg.outerType]) TOP_PAINT_EXT['outer:' + cfg.outerType](c, cfg, {px, py, W, H, LW, waistV, INK, TAU});
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  _shirtTexCache.set(key, tex);
  return tex;
}

function buildClothPatch(cols, rows, samplePt, thickness) {
  const positions = [];
  const indices = [];
  const stride = cols + 1;
  for (let row = 0; row <= rows; row++) {
    const v = row / rows;
    const pillow = Math.sin(Math.PI * v) * thickness;
    for (let col = 0; col <= cols; col++) {
      const u = col / cols;
      const p = samplePt(u, v, pillow);
      positions.push(p.x, p.y, p.z);
      if (row < rows && col < cols) {
        const a = row * stride + col;
        const b = a + stride;
        indices.push(a, a + 1, b, b, a + 1, b + 1);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setIndex(indices);
  g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  g.computeVertexNormals();
  return g;
}

function ModernShirtAndDetails({role, cfg}) {
  const width = cfg.torsoW;
  const height = cfg.torsoH;
  const depthRatio = 0.72;

  const pieces = useMemo(() => {
    const list = [];
    const {g: shell, sampleR} = buildTorsoShell(width, height, depthRatio, cfg.tucked, cfg.belly);
    const surf = (angle, v, standOff = 0) => {
      const r = sampleR(v) * width;
      const bellyZ = cfg.belly * width * Math.sin(Math.min(1, v * 1.4) * Math.PI) * 0.85 * Math.max(0, Math.cos(angle));
      return new THREE.Vector3(Math.sin(angle) * (r + standOff), v * height, Math.cos(angle) * (r * depthRatio + standOff) + bellyZ);
    };
    const outlineM = 0.0138;
    const detailM = 0.0098;

    list.push({geo: shell, hull: makeHull(shell, outlineM), color: '#ffffff', map: paintShirtAndPelvisTex(role, cfg)});

    const add = (geo, color, margin = detailM) => {
      list.push({geo, hull: makeHull(geo, margin), color});
    };

    const addButton = (ang, bv, standOff, r, col) => {
      const b = new THREE.SphereGeometry(r, 12, 10);
      b.scale(1, 1, 0.55);
      const p = surf(ang, bv, standOff);
      b.translate(p.x, p.y, p.z);
      add(b, col, detailM * 0.56);
    };

    // ---- 1. EVERYDAY GUY: 3D Resting Hoodie Collar + Two White Drawstrings w/ Aglets!
    if (cfg.outerType === 'hoodie_hood') {
      const hoodRing = buildClothPatch(
        36,
        8,
        (u, v, lift) => {
          const ang = (u - 0.5) * TAU;
          // Dips slightly lower at the back like a real resting pullover hood!
          const backDrop = Math.max(0, -Math.cos(ang)) * 0.14;
          const vv = mix(0.84 - backDrop, 0.965, v);
          return surf(ang, vv, width * (0.042 + 0.048 * Math.max(0, -Math.cos(ang))) + lift);
        },
        width * 0.032,
      );
      add(hoodRing, cfg.shirtCol, detailM * 0.85);

      // Two crisp white hoodie drawstrings hanging down the chest!
      for (const s of [-1, 1]) {
        const cord = buildClothPatch(
          6,
          12,
          (u, v, lift) => {
            const vv = mix(0.60, 0.87, v);
            const ang = s * (0.14 + 0.02 * Math.sin(v * Math.PI)) + (u - 0.5) * 0.036;
            return surf(ang, vv, width * 0.034 + lift);
          },
          width * 0.012,
        );
        add(cord, '#F6F3EC', detailM * 0.45);
      }
    }

    // ---- 2. GOLD SHOPKEEPER: Vest Buttons + 3D Gold Jeweler's Loupe Lanyard!
    if (cfg.topStyle === 'vest_shirt') {
      for (const bv of [0.58, 0.47, 0.36]) {
        addButton(0, bv, width * 0.025, width * 0.024, '#DFB256');
      }
      // Subtle gold chain/loupe resting on chest
      const chain = buildClothPatch(
        18,
        4,
        (u, v, lift) => {
          const t = u * 2 - 1;
          const ang = t * 0.34;
          const bv = 0.67 + Math.pow(Math.abs(t), 1.6) * 0.23 + (v - 0.5) * 0.014;
          return surf(ang, bv, width * 0.034 + lift);
        },
        width * 0.010,
      );
      add(chain, '#E2B456', detailM * 0.42);
      // Small brass jeweler's loupe pendant at bottom of lanyard
      const loupe = new THREE.CylinderGeometry(width * 0.048, width * 0.048, width * 0.032, 16);
      loupe.rotateX(Math.PI / 2);
      const lp = surf(0, 0.66, width * 0.042);
      loupe.translate(lp.x, lp.y, lp.z);
      add(loupe, '#DFB256', detailM * 0.55);
    }

    // ---- 3. WORKSHOP ENGINEER: Work Shirt Buttons + 3D Rugged Leather Tool Belt w/ Side Pouches!
    if (cfg.topStyle === 'work_shirt') {
      for (const bv of [0.74, 0.59, 0.44, 0.31]) {
        addButton(0, bv, width * 0.024, width * 0.022, '#F4F0E8');
      }
    }
    if (cfg.outerType === 'tool_belt') {
      const belt = buildClothPatch(
        48,
        6,
        (u, v, lift) => {
          const ang = (u - 0.5) * TAU;
          const vv = mix(0.175, 0.265, v);
          return surf(ang, vv, width * 0.034 + lift);
        },
        width * 0.024,
      );
      add(belt, '#5B3620', detailM * 0.85);
      // Brass utility buckle
      const bkl = new THREE.BoxGeometry(width * 0.16, height * 0.095, width * 0.046);
      const bp = surf(0, 0.22, width * 0.062);
      bkl.translate(bp.x, bp.y, bp.z);
      add(bkl, '#E2B658', detailM * 0.65);
      // Two rugged 3D leather tool pouches clipped on left & right hips!
      for (const s of [-1, 1]) {
        const pouch = new THREE.BoxGeometry(width * 0.16, height * 0.16, width * 0.11);
        pouch.rotateY(s * 0.65);
        const pp = surf(s * 0.68, 0.18, width * 0.075);
        pouch.translate(pp.x, pp.y, pp.z);
        add(pouch, '#6E4226', detailM * 0.72);
      }
    }

    // ---- 4. NECKTIE + OPTIONAL 3D GOLD TIE CLIP (Executive & Inspector)
    if (cfg.tieCol) {
      const knot = new THREE.SphereGeometry(width * 0.056, 14, 10);
      knot.scale(1.05, 0.85, 0.65);
      const kp = surf(0, 0.825, width * 0.044);
      knot.translate(kp.x, kp.y, kp.z);
      add(knot, cfg.tieCol, detailM * 0.70);

      const blade = buildClothPatch(
        8,
        14,
        (u, v, lift) => {
          const vv = mix(0.32, 0.81, v);
          const halfSpan = v < 0.14 ? mix(0.01, 0.140, v / 0.14) : mix(0.140, 0.070, (v - 0.14) / 0.86);
          const angle = (u - 0.5) * 2 * halfSpan;
          return surf(angle, vv, width * 0.036 + lift);
        },
        width * 0.018,
      );
      add(blade, cfg.tieCol, detailM * 0.70);

      // Sleek 3D Gold Tie Clip on Executive!
      if (role === 'executive') {
        const clip = new THREE.BoxGeometry(width * 0.125, height * 0.025, width * 0.022);
        const cp = surf(0.03, 0.56, width * 0.058);
        clip.translate(cp.x, cp.y, cp.z);
        add(clip, '#ECC05C', detailM * 0.45);
      }
    }

    // ---- 5. TUCKED LEATHER BELT + BUCKLE + VERTICAL BELT LOOPS!
    if (cfg.beltCol && cfg.tucked) {
      const belt = buildClothPatch(
        48,
        6,
        (u, v, lift) => {
          const angle = (u - 0.5) * TAU;
          const vv = mix(0.235, 0.305, v);
          return surf(angle, vv, width * 0.028 + lift);
        },
        width * 0.020,
      );
      add(belt, cfg.beltCol, detailM * 0.82);
      const bkl = new THREE.BoxGeometry(width * 0.15, height * 0.090, width * 0.042);
      const bp = surf(0, 0.27, width * 0.052);
      bkl.translate(bp.x, bp.y, bp.z);
      add(bkl, '#E2BA64', detailM * 0.65);

      // 4 real vertical trouser belt loops over the leather belt!
      for (const la of [-0.62, -0.26, 0.26, 0.62]) {
        const loop = new THREE.BoxGeometry(width * 0.038, height * 0.095, width * 0.024);
        loop.rotateY(la);
        const lp = surf(la, 0.27, width * 0.052);
        loop.translate(lp.x, lp.y, lp.z);
        add(loop, cfg.pantsCol, detailM * 0.45);
      }
    }

    // ---- 6. OPEN OUTER LAYERS: Charcoal Blazer, White Lab Coat, OR Cropped Mustard Cardigan + Crossbody Bag!
    if (cfg.outerType === 'blazer' || cfg.outerType === 'labcoat' || cfg.outerType === 'cardigan_bag') {
      const bottomV = cfg.outerType === 'labcoat' ? -0.30 : cfg.outerType === 'cardigan_bag' ? 0.24 : 0.13;
      const outerSurf = (angle, v, standOff = 0) => {
        if (v >= 0.12) return surf(angle, v, standOff);
        const tDrop = (0.12 - v) / 0.42;
        const baseR = sampleR(0.12) * width * (1 + tDrop * 0.07);
        return new THREE.Vector3(Math.sin(angle) * (baseR + standOff), v * height, Math.cos(angle) * (baseR * depthRatio + standOff));
      };

      for (const side of [-1, 1]) {
        const coatHalf = buildClothPatch(
          26,
          24,
          (u, v, lift) => {
            const vv = mix(bottomV, 0.975, v);
            const frontGap = (cfg.outerType === 'cardigan_bag' ? 0.28 : 0.24) + 0.14 * THREE.MathUtils.smoothstep(vv, 0.34, 0.94);
            const aStart = side === -1 ? -Math.PI : frontGap;
            const aEnd = side === -1 ? -frontGap : Math.PI;
            const angle = mix(aStart, aEnd, u);
            return outerSurf(angle, vv, width * 0.042 + lift);
          },
          width * 0.020,
        );
        add(coatHalf, cfg.outerCol, detailM);

        // Crisp folded 3D lapels on Blazer & Lab Coat!
        if (cfg.outerType === 'blazer' || cfg.outerType === 'labcoat') {
          const lapel = buildClothPatch(
            8,
            12,
            (u, v, lift) => {
              const vv = mix(0.46, 0.93, v);
              const frontGap = 0.24 + 0.14 * THREE.MathUtils.smoothstep(vv, 0.34, 0.94);
              const lapelW = 0.14 * Math.sin(v * Math.PI * 0.85);
              const aStart = side === -1 ? -(frontGap + lapelW) : frontGap;
              const aEnd = side === -1 ? -frontGap : frontGap + lapelW;
              return outerSurf(mix(aStart, aEnd, u), vv, width * 0.068 + lift);
            },
            width * 0.014,
          );
          add(lapel, cfg.outerType === 'labcoat' ? '#E8E4DC' : '#262D3B', detailM * 0.65);
        }
      }

      // Executive: Crisp Folded White Pocket Square + 2 Suit Buttons!
      if (cfg.outerType === 'blazer') {
        const sq = new THREE.BoxGeometry(width * 0.115, height * 0.050, width * 0.018);
        sq.rotateY(0.56);
        const sp = surf(0.56, 0.69, width * 0.072);
        sq.translate(sp.x, sp.y, sp.z);
        add(sq, '#F8F5EE', detailM * 0.45);
        addButton(-0.34, 0.42, width * 0.064, width * 0.020, '#1D222B');
        addButton(-0.34, 0.31, width * 0.064, width * 0.020, '#1D222B');
      }

      // Lab Inspector: 2 Lower Coat Pockets + Chest Pocket w/ Red & Blue Pens + 3D Photo ID Lanyard!
      if (cfg.outerType === 'labcoat') {
        // Lower hip lab-coat pockets
        for (const s of [-1, 1]) {
          const pkt = new THREE.BoxGeometry(width * 0.18, height * 0.15, width * 0.022);
          pkt.rotateY(s * 0.58);
          const pp = outerSurf(s * 0.58, 0.06, width * 0.068);
          pkt.translate(pp.x, pp.y, pp.z);
          add(pkt, '#E6E2DA', detailM * 0.55);
        }
        // Chest pocket + red & blue pens!
        const cpkt = new THREE.BoxGeometry(width * 0.14, height * 0.11, width * 0.020);
        cpkt.rotateY(0.56);
        const cp = surf(0.56, 0.66, width * 0.070);
        cpkt.translate(cp.x, cp.y, cp.z);
        add(cpkt, '#E6E2DA', detailM * 0.50);
        for (const [off, pCol] of [[0.51, '#D23232'], [0.59, '#2B6EC2']]) {
          const pen = new THREE.CylinderGeometry(width * 0.014, width * 0.014, height * 0.085, 8);
          const penP = surf(off, 0.75, width * 0.075);
          pen.translate(penP.x, penP.y, penP.z);
          add(pen, pCol, detailM * 0.35);
        }
        // Photo ID Card clipped to coat lapel with blue lanyard header!
        const card = new THREE.BoxGeometry(width * 0.16, height * 0.125, width * 0.022);
        card.rotateY(-0.56);
        const idp = surf(-0.56, 0.66, width * 0.076);
        card.translate(idp.x, idp.y, idp.z);
        add(card, '#FAF8F4', detailM * 0.50);
        const header = new THREE.BoxGeometry(width * 0.15, height * 0.036, width * 0.026);
        header.rotateY(-0.56);
        const hp = surf(-0.56, 0.705, width * 0.082);
        header.translate(hp.x, hp.y, hp.z);
        add(header, '#2672BA', detailM * 0.38);
      }

      // Journalist / Woman: 3D Brown Leather Crossbody Bag Strap + Cute Hip Satchel!
      if (cfg.outerType === 'cardigan_bag') {
        const strap = buildClothPatch(
          28,
          6,
          (u, v, lift) => {
            const ang = mix(-0.76, 1.18, u);
            const vv = mix(0.95, 0.18, u) + (v - 0.5) * 0.055;
            return surf(ang, vv, width * 0.070 + lift);
          },
          width * 0.018,
        );
        add(strap, '#6E3E24', detailM * 0.68);
        // Cute rounded leather satchel bag resting at right hip!
        const bag = new THREE.BoxGeometry(width * 0.20, height * 0.24, width * 0.24);
        bag.rotateY(0.25);
        const bp = surf(1.24, 0.12, width * 0.12);
        bag.translate(bp.x, bp.y, bp.z);
        add(bag, '#7B4628', detailM * 0.80);
        // Gold satchel clasp
        const clasp = new THREE.SphereGeometry(width * 0.032, 10, 8);
        const clp = surf(1.24, 0.14, width * 0.23);
        clasp.translate(clp.x, clp.y, clp.z);
        add(clasp, '#ECC05C', detailM * 0.45);
      }
    }

    const k3 = {add, addButton, surf, width, height, cfg, buildClothPatch, detailM, mix, TAU};
    if (TORSO_3D_EXT[cfg.topStyle]) TORSO_3D_EXT[cfg.topStyle](k3);
    if (cfg.outerType && TORSO_3D_EXT['outer:' + cfg.outerType]) TORSO_3D_EXT['outer:' + cfg.outerType](k3);
    return list;
  }, [role, cfg, width, height]);

  useEffect(() => () => pieces.forEach(({geo, hull}) => {
    geo.dispose();
    hull?.dispose();
  }), [pieces]);

  return (
    <group>
      {pieces.map(({geo, hull, color, map}, idx) => (
        <group key={idx}>
          <mesh geometry={geo} castShadow>
            <meshToonMaterial color={color} map={map} side={THREE.DoubleSide} gradientMap={TOON_RAMP} />
          </mesh>
          {hull && (
            <mesh geometry={hull}>
              <meshBasicMaterial color={INK} side={THREE.BackSide} toneMapped={false} />
            </mesh>
          )}
        </group>
      ))}
    </group>
  );
}

// ------------------------------------------------------------------ Natural Relaxed Arms (v4 motion rig)
// Fixed-length two-bone arms (no stretching elbows), 13 poses + blends [a, b, k] + explicit {at, hint}, props in the hand.
// Poses: rest | hip | wave | point | hold | show | reach | grab | up | hug | cheeks | run | swing(by walk)
function armTarget(kind, side, cfg, t, swing) {
  const w = cfg.torsoW, h = cfg.torsoH, hd = cfg.headD;
  const front = w * 0.38 + (cfg.belly || 0) * w * 0.9 + 0.03;   // chest surface incl. outer layer
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  if (Array.isArray(kind)) {
    const [a, b, k] = kind;
    const A = armTarget(a, side, cfg, t, swing), B = armTarget(b, side, cfg, t, swing);
    return {wrist: A.wrist.clone().lerp(B.wrist, k), hint: A.hint.clone().lerp(B.hint, k).normalize()};
  }
  if (kind && typeof kind === 'object' && Array.isArray(kind.at)) {
    return {wrist: V(...kind.at), hint: V(...(kind.hint || [side, -0.4, -0.3]))};
  }
  switch (kind) {
    case 'hip':    return {wrist: V(side * w * 0.59, h * 0.27, 0.085), hint: V(side, 0, -0.3)};
    case 'wave':   return {wrist: V(side * w * (0.90 + Math.sin(t * 9) * 0.10), h * 0.98, 0.16), hint: V(side, -0.6, 0)};
    case 'point':  return {wrist: V(side * w * 1.30, h * 0.92, front + 0.16), hint: V(side * 0.2, -1, -0.3)};   // out to the side: reads in 3/4
    case 'hold':   return {wrist: V(side * w * 0.20, h * 0.50, front + 0.11), hint: V(side, -0.6, -0.2)};
    case 'show':   return {wrist: V(side * w * 0.26, h * 0.80, front + 0.14), hint: V(side, -0.6, -0.2)};
    case 'reach':  return {wrist: V(side * w * 0.36, h * 0.98, front + 0.30), hint: V(side, -0.4, 0)};
    case 'grab':   return {wrist: V(side * w * 0.36, h * 0.12, front + 0.22), hint: V(side, 0.2, -0.6)};
    case 'up':     return {wrist: V(side * w * (0.82 + Math.sin(t * 13) * 0.05), h * 1.52, 0.10), hint: V(side, -0.4, 0)};
    case 'hug':    return {wrist: V(-side * w * 0.20, h * 0.64, front + 0.05), hint: V(side * 0.6, -0.5, 1)};
    case 'cheeks': return {wrist: V(side * (hd * 0.5 + 0.03), h + hd * 0.33, 0.06), hint: V(side, -0.5, 0.1)};
    case 'run':    return {wrist: V(side * w * 0.56, h * 0.46, front * 0.55 + swing), hint: V(side * 0.3, -1, -0.6)};
    default:       return {wrist: V(side * w * 0.62, h * 0.02, 0.055 + swing), hint: V(side, 0, -0.6)};
  }
}

// small props held in the fist (phone and torch follow the forearm; bags hang straight down)
function HandProp({kind, quat}) {
  if (!kind) return null;
  if (PROP_EXT[kind]) { const P = PROP_EXT[kind]; return <P quat={quat} />; }
  if (kind === 'bag') return (
    <group position={[0, -0.13, 0.0]}>
      <mesh castShadow><boxGeometry args={[0.17, 0.20, 0.10]} /><meshToonMaterial color="#E9E2D2" gradientMap={TOON_RAMP} /></mesh>
      <mesh scale={[1.12, 1.10, 1.2]}><boxGeometry args={[0.17, 0.20, 0.10]} /><meshBasicMaterial color={INK} side={THREE.BackSide} toneMapped={false} /></mesh>
      <mesh position={[0, 0.02, 0.052]}><boxGeometry args={[0.05, 0.05, 0.004]} /><meshBasicMaterial color="#D23B3B" toneMapped={false} /></mesh>
      <mesh position={[0, 0.115, 0]} rotation={[0, 0, 0]}><torusGeometry args={[0.035, 0.008, 8, 16, Math.PI]} /><meshBasicMaterial color={INK} toneMapped={false} /></mesh>
    </group>
  );
  return (
    <group quaternion={quat}>
      {kind === 'phone' && <group position={[0, 0.06, 0.03]} rotation={[-0.35, 0, 0]}>
        <mesh castShadow><boxGeometry args={[0.072, 0.135, 0.012]} /><meshToonMaterial color="#20242C" gradientMap={TOON_RAMP} /></mesh>
        <mesh scale={[1.16, 1.09, 1.6]}><boxGeometry args={[0.072, 0.135, 0.012]} /><meshBasicMaterial color={INK} side={THREE.BackSide} toneMapped={false} /></mesh>
        <mesh position={[0, 0.004, 0.0065]}><planeGeometry args={[0.060, 0.112]} /><meshBasicMaterial color="#7FD0FF" toneMapped={false} /></mesh>
      </group>}
      {kind === 'flashlight' && <group position={[0, 0.07, 0]}>
        <mesh castShadow><cylinderGeometry args={[0.022, 0.020, 0.15, 14]} /><meshToonMaterial color="#F2B42C" gradientMap={TOON_RAMP} /></mesh>
        <mesh scale={[1.3, 1.06, 1.3]}><cylinderGeometry args={[0.022, 0.020, 0.15, 14]} /><meshBasicMaterial color={INK} side={THREE.BackSide} toneMapped={false} /></mesh>
        <mesh position={[0, 0.09, 0]}><cylinderGeometry args={[0.032, 0.024, 0.04, 14]} /><meshToonMaterial color="#2A2C30" gradientMap={TOON_RAMP} /></mesh>
        <mesh position={[0, 0.111, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.028, 16]} /><meshBasicMaterial color="#FFF6C8" toneMapped={false} /></mesh>
      </group>}
      {kind === 'keys' && <group position={[0, 0.045, 0.02]}>
        <mesh><torusGeometry args={[0.025, 0.006, 8, 16]} /><meshBasicMaterial color="#C9A44A" toneMapped={false} /></mesh>
        <mesh position={[0.01, -0.045, 0]}><boxGeometry args={[0.014, 0.06, 0.004]} /><meshBasicMaterial color="#D8DCE2" toneMapped={false} /></mesh>
      </group>}
    </group>
  );
}

function ModernArm({side, cfg, kind = 'rest', t = 0, swing = 0, prop = null}) {
  const width = cfg.torsoW;
  const height = cfg.torsoH;
  const headD = cfg.headD;

  const shoulder = new THREE.Vector3(side * width * 0.465, height * 0.855, 0.012);
  const restWrist = new THREE.Vector3(side * width * 0.62, height * 0.02, 0.055);
  const L = shoulder.distanceTo(restWrist) * 0.53;           // upper = forearm, arm never stretches
  const {wrist: target, hint} = armTarget(kind, side, cfg, t, swing);
  const elbow = solveIK(shoulder, target, L, L, hint);
  const wrist = elbow.clone().add(target.clone().sub(elbow).normalize().multiplyScalar(L));

  const radius = headD * 0.056;
  const outlineT = 0.0108;
  const handR = radius * 1.42;
  const along = wrist.clone().sub(elbow).normalize();
  const handQuat = new THREE.Quaternion().setFromUnitVectors(UP, along);
  const handC = wrist.clone().add(along.clone().multiplyScalar(radius * 0.42));

  const upperDir = elbow.clone().sub(shoulder).normalize();
  const upperQuat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), upperDir);
  const foreQuat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), along);

  const isLong = cfg.sleeveType === 'long_suit' || cfg.sleeveType === 'long_rib';
  const sleevePts = isLong
    ? [shoulder, elbow, wrist.clone().lerp(elbow, 0.10)]
    : cfg.sleeveType === 'rolled' || cfg.sleeveType === 'three_quarter'
      ? [shoulder, shoulder.clone().lerp(elbow, 0.56), elbow.clone().lerp(wrist, 0.28)]
      : [shoulder, shoulder.clone().lerp(elbow, 0.44), shoulder.clone().lerp(elbow, 0.82)];
  const sleeveWidths = isLong ? [radius * 1.38, radius * 1.30, radius * 1.22] : [radius * 1.38, radius * 1.34, radius * 1.24];
  const cuffPos = sleevePts[2];
  const cuffQuat = cfg.sleeveType === 'short' ? upperQuat : foreQuat;
  const watchPos = wrist.clone().lerp(elbow, 0.16);

  return (
    <group>
      <mesh position={shoulder.toArray()} castShadow>
        <sphereGeometry args={[radius * 1.36, 16, 12]} />
        <meshToonMaterial color={cfg.sleeveCol} gradientMap={TOON_RAMP} />
      </mesh>
      <mesh position={shoulder.toArray()}>
        <sphereGeometry args={[radius * 1.36 + outlineT, 16, 12]} />
        <meshBasicMaterial color={INK} side={THREE.BackSide} toneMapped={false} />
      </mesh>

      <OutlinedTube points={[shoulder, elbow, wrist]} widths={[radius, radius * 0.90, radius * 0.84]} color={cfg.skin} outlineT={outlineT} />
      <OutlinedTube points={sleevePts} widths={sleeveWidths} color={cfg.sleeveCol} outlineT={outlineT} />
      <OutlinedRing pos={cuffPos.toArray()} quat={cuffQuat.toArray()} majorR={sleeveWidths[2]}
        tubeR={cfg.sleeveType === 'rolled' ? radius * 0.28 : radius * 0.19} color={cfg.cuffCol} />

      {cfg.watch && side === -1 && (
        <OutlinedRing pos={watchPos.toArray()} quat={foreQuat.toArray()} majorR={radius * 0.96} tubeR={radius * 0.24} color={cfg.watch} />
      )}

      <group position={wrist.toArray()} quaternion={handQuat.toArray()}>
        <mesh position={[0, radius * 0.42, 0]} scale={[1.02, 1.06, 0.92]} castShadow>
          <sphereGeometry args={[handR, 20, 14]} />
          <meshToonMaterial color={cfg.skin} gradientMap={TOON_RAMP} />
        </mesh>
        <mesh position={[0, radius * 0.42, 0]} scale={[1.02, 1.06, 0.92]}>
          <sphereGeometry args={[handR + outlineT, 20, 14]} />
          <meshBasicMaterial color={INK} side={THREE.BackSide} toneMapped={false} />
        </mesh>
      </group>
      {prop && <group position={handC.toArray()}><HandProp kind={prop} quat={handQuat} /></group>}
    </group>
  );
}

// ------------------------------------------------------------------ ModernPerson (v4: walk / run / sneak, lean, crouch,
// head turns, shiver, breathing, auto-blink, props). Everyone visible breathes and blinks (no frozen statues).
//   t        seconds (drives breath, blink, shiver, wave)       walk   gait phase in radians (null = standing)
//   stride   1 walk, 1.6 run, 0.6 sneak                          lean   forward pitch (deg)   crouch metres
//   headYaw / headPitch / headRoll (deg)   shiver 0..1 (fear/fever tremble)   propL / propR: phone|flashlight|bag|keys
const ROLE_SEED = {everyday: 0.0, dealer: 1.3, executive: 2.1, engineer: 0.7, inspector: 2.7, woman: 1.8};
export function ModernPerson({
  role = 'everyday', face = 'calm', position = [0, 0, 0], rotY = 0,
  armL = 'rest', armR = 'rest', t = 0, walk = null, stride = 1, lean = 0, crouch = 0, sway = 0,
  headYaw = 0, headPitch = 0, headRoll = 0, shiver = 0, propL = null, propR = null, blink = true, gaze = null,
}) {
  const cfg = MODERN_CAST[role] ?? MODERN_CAST.everyday;
  const seed = ROLE_SEED[role] ?? cfg.seed ?? 0;
  const walking = walk !== null && walk !== undefined;
  const legScale = cfg.legH / 0.47;

  const leg = (side) => {
    if (!walking) return {footZ: 0, lift: 0};
    const ph = walk + (side > 0 ? 0 : Math.PI);
    return {footZ: Math.sin(ph) * 0.12 * stride * legScale, lift: Math.max(0, Math.cos(ph)) * 0.045 * Math.min(stride, 1.4)};
  };
  const bob = walking ? Math.abs(Math.sin(walk)) * 0.012 * stride : 0;
  const crouchEff = crouch + bob;
  const swingOf = (side) => (walking ? -Math.sin(walk + (side > 0 ? 0 : Math.PI)) * 0.09 * stride : 0);

  const sh = shiver > 0 ? [Math.sin(t * 52 + seed) * 0.010 * shiver, Math.abs(Math.sin(t * 47 + seed)) * 0.004 * shiver] : [0, 0];
  const breathe = Math.sin(t * 2.6 + seed);
  const nod = breathe * 1.2 + (walking ? Math.sin(walk * 2) * 1.5 : 0);
  const rollShiver = shiver > 0 ? Math.sin(t * 38 + seed) * 2.4 * shiver : 0;

  const blinkOn = blink && ((t + seed * 1.37) % 3.4) < 0.11;
  const q2 = (v) => Math.round(v * 100) / 100;   // gaze quantised to 0.01 so face textures are cached
  const faceKey = (blinkOn ? `${face}:blink` : face) + (gaze ? `|${q2(gaze[0])},${q2(gaze[1])}` : '');
  const torsoY = cfg.legH - 0.04;
  const L1 = leg(-1), L2 = leg(1);

  return (
    <group position={[position[0] + sh[0], position[1] + sh[1], position[2]]} rotation={[0, d2r(rotY), 0]}>
      <ModernPantLeg side={-1} width={cfg.torsoW} legH={cfg.legH} headD={cfg.headD} pantsCol={cfg.pantsCol} pantStyle={cfg.pantStyle} shoeType={cfg.shoeType} shoeCol={cfg.shoeCol} footZ={L1.footZ} lift={L1.lift} crouch={crouchEff} />
      <ModernPantLeg side={1} width={cfg.torsoW} legH={cfg.legH} headD={cfg.headD} pantsCol={cfg.pantsCol} pantStyle={cfg.pantStyle} shoeType={cfg.shoeType} shoeCol={cfg.shoeCol} footZ={L2.footZ} lift={L2.lift} crouch={crouchEff} />

      <group position={[0, torsoY - crouchEff, 0]}
        rotation={[d2r(lean + (walking ? 2 * stride : 0)), 0, d2r(sway) + (walking ? Math.sin(walk) * 0.03 : 0)]}
        scale={[1, 1 + breathe * 0.008, 1]}>
        <ModernShirtAndDetails role={role} cfg={cfg} />
        <ModernArm side={-1} cfg={cfg} kind={armL} t={t} swing={swingOf(-1)} prop={propL} />
        <ModernArm side={1} cfg={cfg} kind={armR} t={t} swing={swingOf(1)} prop={propR} />
        <group position={[0, cfg.torsoH + cfg.headD * 0.415, 0.015]}
          rotation={[d2r(headPitch + nod), d2r(headYaw), d2r(headRoll + rollShiver)]}>
          <ModernHead role={role} skin={cfg.skin} face={faceKey} diameter={cfg.headD} />
        </group>
      </group>
    </group>
  );
}
