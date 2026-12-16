// @ts-nocheck
/**
 * Hidden Hands — Individualized Reference-Matched 3D Character Rig (FreshMythCast.tsx · v6)
 * Keeps the beloved reference DNA (round head, giant ringed eyes, skin-toned outlined arms + ball hands,
 * short skin legs + flat bare feet, bold #0A0807 outlines) while fixing clone syndrome & sleeve joins:
 *   - Distinct character builds, heights & warm skin tones across all 8 roles (plump Pandit, tall Tatacharya,
 *     broad heroic Emperor, petite graceful Sarada, muscular Guard, dignified Timmarusu, agile Tenali, wiry Thief)
 *   - Tailored 3D sleeves & armholes: puffed gold-trimmed saree blouse sleeves (Sarada), royal zari cuffs (King),
 *     3/4 minister sleeves (Timmarusu), sculpted bronze shoulder pauldrons (Guard), and clean 3D armhole trims
 *     for sleeveless outfits so arms genuinely emerge from real clothes
 *   - Preserves 100% of FreshMythPerson props, motion anchors, prop grips & OpenHand (clean/soot palm) support
 */
import React, {useEffect, useMemo} from 'react';
import * as THREE from 'three';
import {mergeVertices} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {VIJAYANAGARA_CAST} from './HiddenHandsMythKit';
import {FreshMythHead} from './FreshMythHead';
import {FreshMythGarment, FRESH_GARMENT_COLORS, FRESH_HEM_LEVEL, freshGarmentAnchor, freshBodyEllipse, VillageClothMaterial} from './FreshMythGarment';
import {makeSootPalmGeometry, paintSootPalm} from './soot-palm.mjs';
import {ROPE_GRIP_CENTER, handArticulation, handOrientation as orientVillageHand, makeVillageHand} from './village-hands.mjs';

const INK = '#0A0807';
const UP = new THREE.Vector3(0, 1, 0);

const LIMB_TOON_RAMP = (() => {
  const t = new THREE.DataTexture(new Uint8Array([228, 255]), 2, 1, THREE.RedFormat);
  t.minFilter = THREE.NearestFilter;
  t.magFilter = THREE.NearestFilter;
  t.needsUpdate = true;
  return t;
})();

// Distinct Per-Role Heights, Builds, Complexions & Sleeve Tailoring (ZERO clone heights/widths!)
const CAST_PROPORTIONS = {
  tenali: {
    headD: 0.465, robeW: 0.42, robeH: 0.87, legH: 0.135, skin: '#DDA370',
    shoulderX: 0.445, sleeveStyle: 'armhole', shoes: null, mojriTip: false,
  },
  krishnadevaraya: {
    headD: 0.505, robeW: 0.49, robeH: 0.98, legH: 0.145, skin: '#CB8E5E',
    shoulderX: 0.505, sleeveStyle: 'royal_cuff', shoes: '#8A2438', mojriTip: true,
  },
  tatacharya: {
    headD: 0.470, robeW: 0.45, robeH: 0.96, legH: 0.145, skin: '#D49A6A',
    shoulderX: 0.440, sleeveStyle: 'armhole', shoes: null, mojriTip: false,
  },
  timmarusu: {
    headD: 0.475, robeW: 0.44, robeH: 0.94, legH: 0.140, skin: '#D09668',
    shoulderX: 0.455, sleeveStyle: 'minister_long', shoes: null, mojriTip: false,
  },
  pandit: {
    headD: 0.485, robeW: 0.51, robeH: 0.82, legH: 0.125, skin: '#C88958',
    shoulderX: 0.485, sleeveStyle: 'armhole', shoes: null, mojriTip: false,
  },
  guard: {
    headD: 0.495, robeW: 0.49, robeH: 0.94, legH: 0.148, skin: '#BC7C4E',
    shoulderX: 0.520, sleeveStyle: 'pauldron', shoes: '#4E2D1C', mojriTip: false,
  },
  sarada: {
    headD: 0.440, robeW: 0.39, robeH: 0.81, legH: 0.120, skin: '#E9B78C',
    shoulderX: 0.420, sleeveStyle: 'puff_blouse', shoes: null, mojriTip: false,
  },
  thief: {
    headD: 0.465, robeW: 0.41, robeH: 0.88, legH: 0.135, skin: '#D49A68',
    shoulderX: 0.438, sleeveStyle: 'armhole', shoes: null, mojriTip: false,
  },
};

function sweep(points, widths) {
  const segments = 20;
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

function OutlinedSweptLimb({points, widths, color, outlineT = 0.0115, name, fabric, skinRamp = LIMB_TOON_RAMP}) {
  const key = points.map((p) => p.toArray().join(',')).join(':');
  const widthKey = widths.join(',');
  const mainGeo = useMemo(() => sweep(points, widths), [key, widthKey]);
  const hullGeo = useMemo(() => sweep(points, widths.map((w) => w + outlineT)), [key, widthKey, outlineT]);
  useEffect(() => () => {
    mainGeo.dispose();
    hullGeo.dispose();
  }, [mainGeo, hullGeo]);
  return (
    <group>
      <mesh name={name} geometry={mainGeo} castShadow receiveShadow>
        {fabric ? <VillageClothMaterial color={color} fabric={fabric} />
          : <meshToonMaterial color={color} gradientMap={skinRamp} />}
      </mesh>
      <mesh geometry={hullGeo}>
        <meshBasicMaterial color={INK} side={THREE.BackSide} toneMapped={false} />
      </mesh>
    </group>
  );
}

function buildCartoonFootGeo(length, width, height) {
  const base = new THREE.SphereGeometry(1, 24, 16);
  const pos = base.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const toeFlare = 1 + 0.16 * THREE.MathUtils.clamp(z, -0.5, 1);
    const fx = x * (width * 0.5) * toeFlare;
    const fy = y < 0 ? Math.max(0, (y + 0.08) * height * 0.14) : y * height;
    const fz = (z + 0.28) * (length * 0.5);
    pos.setXYZ(i, fx, fy, fz);
  }
  const merged = mergeVertices(base, 1e-4);
  base.dispose();
  merged.computeVertexNormals();

  const hull = merged.clone();
  const hPos = hull.attributes.position;
  const hNorm = hull.attributes.normal;
  const margin = 0.0115;
  for (let i = 0; i < hPos.count; i++) {
    const ny = hNorm.getY(i);
    const py = hPos.getY(i);
    hPos.setXYZ(
      i,
      hPos.getX(i) + hNorm.getX(i) * margin,
      py < 0.004 && ny < -0.2 ? -0.003 : py + ny * margin,
      hPos.getZ(i) + hNorm.getZ(i) * margin,
    );
  }
  return {main: merged, hull};
}

// village Short (9 Dec 2026): extra acting poses + `out` (push hands clear of a wide belly) + animated blends.
export function wristPose(kind, side, width, height, depth, headD = 0.46, out = 1, fingers = false) {
  const x = side * width * 0.58;
  const hy = height + headD * 0.425;   // head centre in torso space
  const p = (() => { switch (kind) {
    case 'hips':  return [x + side * 0.04, height * 0.54, depth * 0.14];
    case 'belly': return [x * 0.52, height * 0.58, depth * 0.64];
    case 'hold':  return [x + side * 0.065, height * 0.61, depth * 0.56];
    case 'show':  return [x + side * 0.13, height * 0.68, depth * 0.42];
    case 'staff': return [x + side * 0.15, height * 0.56, depth * 0.62];
    case 'up':    return [x + side * 0.12, height * 0.94, depth * 0.28];
    case 'pray':  return [side * (fingers ? headD * 0.034 : 0.03), height * 0.9, depth * 0.74];
    case 'palms': return [x + side * 0.088, height * 0.81, depth * 0.98];
    case 'reach': return [x * 0.80, height * 0.63, depth * 1.04];
    case 'mouth': return [side * headD * 0.47, hy - headD * 0.13, depth * 0.04 + headD * 0.34];   // fingers on the moustache tip
    case 'face':  return [side * headD * 0.42, hy - headD * 0.02, depth * 0.04 + headD * 0.36];   // hands on cheeks
    case 'head':  return [side * headD * 0.34, hy + headD * 0.36, depth * 0.04 + headD * 0.30];   // hands on head (despair)
    case 'point': return [x + side * 0.10, height * 0.92, depth * 1.9];                          // arm out, pointing ahead
    case 'finger':return [x + side * 0.17, hy + headD * 0.02, depth * 0.55];                       // index finger raised by the face
    case 'ropeHi':return [side * 0.05, height * 0.97, depth * 1.35];
    case 'ropeLo':return [side * 0.05, height * 0.66, depth * 1.35];
    case 'ground':return [x * 0.7, height * 0.05, depth * 1.5];                                   // touching the soil while crouched
    default:      return [x + side * 0.036, height * 0.405, depth * 0.04];
  } })();
  if (kind !== 'rest' && kind !== 'hips') p[2] *= out;
  return p;
}
// motion.armL / motion.armR = {from, to, u, off:[x,y,z]} -> a wrist target blended between two poses
function blendTarget(spec, side, width, height, depth, headD, out, fingers) {
  if (!spec) return undefined;
  const a = wristPose(spec.from, side, width, height, depth, headD, out, fingers);
  const b = wristPose(spec.to ?? spec.from, side, width, height, depth, headD, out, fingers);
  const u = spec.u ?? 1, o = spec.off ?? [0, 0, 0];
  return a.map((v, i) => v + (b[i] - v) * u + o[i]);
}

function elbowFor(shoulder, wrist, length, neutral, side, ropeGrip = false) {
  const direction = wrist.clone().sub(shoulder);
  const halfSpan = Math.min(length, direction.length() * 0.5);
  direction.normalize();
  const pole = ropeGrip ? new THREE.Vector3(side * 0.30, -0.42, 0.84)
    : new THREE.Vector3(side * (neutral ? 0.18 : 0.34), neutral ? 0 : -0.8, neutral ? -0.35 : -0.05);
  pole.addScaledVector(direction, -direction.dot(pole)).normalize();
  return shoulder
    .clone()
    .lerp(wrist, 0.5)
    .addScaledVector(pole, Math.sqrt(Math.max(0, length * length - halfSpan * halfSpan)));
}

const handTintCache = new Map();

function paintedPalmTexture(skin, side, stained) {
  const key = [skin, side, stained].join(':');
  if (handTintCache.has(key)) return handTintCache.get(key);
  const source = paintSootPalm(side, stained).image;
  const canvas = document.createElement('canvas');
  canvas.width = source.width;
  canvas.height = source.height;
  const brush = canvas.getContext('2d');
  brush.fillStyle = skin;
  brush.fillRect(0, 0, source.width, source.height);
  brush.drawImage(source, 0, 0);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  handTintCache.set(key, texture);
  return texture;
}

function presentedHandGeometry(radius, side) {
  const geometry = makeSootPalmGeometry(radius, side);
  const {position, normal, uv} = geometry.attributes;
  const bounds = geometry.boundingBox;
  const size = bounds.getSize(new THREE.Vector3());
  geometry.clearGroups();
  let start = 0;
  let materialIndex;
  for (let index = 0; index < position.count; index += 3) {
    const front =
      normal.getZ(index) > 0.89 && normal.getZ(index + 1) > 0.89 && normal.getZ(index + 2) > 0.89 ? 1 : 0;
    if (index && front !== materialIndex) {
      geometry.addGroup(start, index - start, materialIndex);
      start = index;
    }
    materialIndex = front;
    for (let corner = index; corner < index + 3; corner++) {
      uv.setXY(
        corner,
        (position.getX(corner) - bounds.min.x) / size.x,
        (position.getY(corner) - bounds.min.y) / size.y,
      );
    }
  }
  geometry.addGroup(start, position.count - start, materialIndex);
  return geometry;
}

function OpenHand({radius, side, skin, stained}) {
  const geometry = useMemo(() => presentedHandGeometry(radius, side), [radius, side]);
  const map = useMemo(() => paintedPalmTexture(skin, side, stained), [skin, side, stained]);
  const materials = useMemo(
    () => [
      new THREE.MeshToonMaterial({color: skin, gradientMap: LIMB_TOON_RAMP}),
      new THREE.MeshToonMaterial({map, gradientMap: LIMB_TOON_RAMP}),
    ],
    [skin, map],
  );
  useEffect(() => () => geometry.dispose(), [geometry]);
  useEffect(() => () => materials.forEach((m) => m.dispose()), [materials]);
  return (
    <group rotation={[0.04, side * 0.105, -side * 0.11]}>
      <mesh
        name={stained ? 'Charcoal-stained palm' : 'Clean palm'}
        geometry={geometry}
        material={materials}
        castShadow
        receiveShadow
      />
      <mesh geometry={geometry} position={[0, 0, -0.005]} scale={[1.10, 1.08, 0.85]}>
        <meshBasicMaterial color={INK} toneMapped={false} />
      </mesh>
    </group>
  );
}

function OutlinedTorusRing({pos, quat, majorR, tubeR, color}) {
  return (
    <group position={pos} quaternion={quat}>
      <mesh castShadow>
        <torusGeometry args={[majorR, tubeR, 10, 22]} />
        <meshToonMaterial color={color} gradientMap={LIMB_TOON_RAMP} />
      </mesh>
      <mesh>
        <torusGeometry args={[majorR, tubeR + 0.0068, 10, 22]} />
        <meshBasicMaterial color={INK} side={THREE.BackSide} toneMapped={false} />
      </mesh>
    </group>
  );
}

// push a torso-space point out of the body's cloth ellipse (plus a margin); returns true if it moved
function keepOutside(p, bodyRole, width, height, margin, villageCut) {
  const e = freshBodyEllipse(bodyRole, width, height, p.y, villageCut);
  if (!e) return false;
  const rx = e.rx + margin, rz = (p.z >= 0 ? e.rzF : e.rzB) + margin;
  const d = (p.x / rx) ** 2 + (p.z / rz) ** 2;
  if (d >= 1) return false;
  if (d < 1e-6) { p.z = rz; return true; }
  const k = 1 / Math.sqrt(d);
  p.x *= k; p.z *= k;
  return true;
}

export function solveFreshArm({side, kind, target, width, height, depth, headD, shoulderX, fingers, villageCut, ropeGrip = false, out = 1, bodyRole = 'thief'}) {
  // shoulder joint sits ON the side of the cloth (wide bellies push it out; no knob sticking up above the shoulder line)
  const shY = height * (ropeGrip ? 0.914 : 0.875);
  const shE = freshBodyEllipse(bodyRole, width, height, shY, villageCut);
  const shX = villageCut?.anatomy && shE ? shE.rx*.989 : Math.max(width * shoulderX, shE ? shE.rx * 0.93 : 0);
  const shoulder = new THREE.Vector3(side * shX, shY, depth * (ropeGrip ? 0.205 : 0.015));
  const wrist = new THREE.Vector3(...(target ?? wristPose(kind, side, width, height, depth, headD, out, fingers)));
  const isResting = kind === 'rest' && target == null;
  const limbR = headD * 0.056;
  keepOutside(wrist, bodyRole, width, height, limbR * (fingers ? 2.8 : 2.1), villageCut);
  { const reach = height * 0.255 * 2 * 0.96, d = wrist.clone().sub(shoulder);   // an arm never stretches past its length
    if (d.length() > reach) wrist.copy(shoulder).addScaledVector(d.normalize(), reach); }
  const elbow = elbowFor(shoulder, wrist, height * 0.255, isResting, side, ropeGrip);
  if (ropeGrip) return {shoulder, elbow, wrist, isResting};
  keepOutside(elbow, bodyRole, width, height, limbR * 1.2, villageCut);
  for (let it = 0; it < 4; it++) {                                  // keep the forearm and upper arm outside too
    const m1 = elbow.clone().lerp(wrist, 0.5), m1b = m1.clone();
    const m2 = shoulder.clone().lerp(elbow, 0.6), m2b = m2.clone();
    const a = keepOutside(m1, bodyRole, width, height, limbR * 1.1, villageCut);
    const b = keepOutside(m2, bodyRole, width, height, limbR * 1.1, villageCut);
    if (!a && !b) break;
    if (a) elbow.add(m1.sub(m1b).multiplyScalar(2));
    if (b) elbow.add(m2.sub(m2b).multiplyScalar(1.6));
  }
  return {shoulder, elbow, wrist, isResting};
}

// Map the rope contact and tangent into the same torso frame as the arm solve.
export function villageRopeWrist(spec, side, position, rotY, motion, worldAnchor, recovery, released) {
  const bodyRole = spec.bodyKit;
  const cfg = {...CAST_PROPORTIONS[bodyRole], ...spec.build};
  const torsoY = cfg.legH - cfg.robeH * FRESH_HEM_LEVEL[bodyRole] + 0.008 - (motion.drop ?? 0);
  const inverse = new THREE.Quaternion().setFromEuler(new THREE.Euler(motion.lean ?? 0, 0, motion.sway ?? 0)).invert();
  const anchor = new THREE.Vector3(...worldAnchor).sub(new THREE.Vector3(...position))
    .applyAxisAngle(UP, -THREE.MathUtils.degToRad(rotY));
  anchor.y -= torsoY;
  anchor.applyQuaternion(inverse);
  const direction = new THREE.Vector3(0, -1, 0).applyQuaternion(inverse).toArray();
  const orientation = orientVillageHand([0, 0, 1], side, 'ropeHi', direction);
  const center = new THREE.Vector3(...ROPE_GRIP_CENTER).multiplyScalar(cfg.headD * 0.056).applyQuaternion(orientation);
  const wrist = anchor.sub(center).add(new THREE.Vector3(side * 0.09 * recovery,
    0.025 * released, 0.052 * recovery + 0.071 * released));
  return {wrist: wrist.toArray(), direction};
}

function ArticulatedHand({radius, skin, side, kind, along, prop, blend, rope}) {
  // Quantize the tiny pose increments to avoid rebuilding near-identical mesh buffers.
  const [curl, thumb, spread] = handArticulation(kind, Boolean(prop), blend, rope?.clench);
  const quantize = v => Math.round(v * 40) / 40;
  const [a, b, c, d] = curl.map(quantize);
  const th = quantize(thumb), sp = quantize(spread);
  const ropeRadius = rope?.radius;
  const clench = ropeRadius ? quantize(rope.clench) : null;
  const geometry = useMemo(() => makeVillageHand(radius, side, [[a,b,c,d],th,sp],
    ropeRadius ? {radius: ropeRadius, clench} : null), [radius, side, a,b,c,d,th,sp,ropeRadius,clench]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  const orientation = orientVillageHand(along.toArray(), side, kind, rope?.direction, blend);
  return (
    <group name="Articulated village hand" quaternion={orientation.toArray()}>
      <mesh geometry={geometry} castShadow>
        <meshToonMaterial color={skin} gradientMap={LIMB_TOON_RAMP} />
      </mesh>
      <mesh geometry={geometry} scale={[1.09, 1.035, 1.11]}>
        <meshBasicMaterial color={INK} side={THREE.BackSide} toneMapped={false} />
      </mesh>
    </group>
  );
}

function Arm({side, kind, target, prop, palm, fingers, blend, rope, Hand, skin, sleeveStyle, colors, bangle, ...dimensions}) {
  const {headD} = dimensions;
  const {shoulder, elbow, wrist, isResting} = solveFreshArm({side, kind, target, fingers, villageCut: colors.fit ?? colors.cut, ropeGrip: Boolean(rope), ...dimensions});

  const detailed = !!Hand && !rope && !palm;
  const radius = headD * 0.056;
  const outlineT = detailed ? .0046 : 0.0112;
  const handR = radius * 1.44;

  const upperDir = elbow.clone().sub(shoulder).normalize();
  const upperQuat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), upperDir);
  const along = wrist.clone().sub(elbow).normalize();
  const handOrientation = new THREE.Quaternion().setFromUnitVectors(UP, along);
  const cuff = wrist.clone().lerp(elbow, 0.12);
  const cuffOrientation = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), along);

  const isSleeved = sleeveStyle !== 'armhole';
  const villageShirt = sleeveStyle === 'village_shirt';
  const sleeveFrac = detailed ? .64 : villageShirt ? 0.49 : sleeveStyle === 'minister_long' ? 0.92 : sleeveStyle === 'royal_cuff' ? 0.72 : 0.62;
  const sleeveEnd = shoulder.clone().lerp(elbow, sleeveFrac);
  const sleeveMid = shoulder.clone().lerp(sleeveEnd, 0.50);
  const sleeveWidths =
    detailed ? [radius*1.67,radius*1.63,radius*1.46] : villageShirt ? [radius * 1.63, radius * 1.47, radius * 1.12] :
    sleeveStyle === 'puff_blouse'
      ? [radius * 1.42, radius * 1.82, radius * 1.24]
      : sleeveStyle === 'royal_cuff'
        ? [radius * 1.45, radius * 1.54, radius * 1.38]
        : sleeveStyle === 'minister_long'
          ? [radius * 1.38, radius * 1.36, radius * 1.28]
          : [radius * 1.42, radius * 1.48, radius * 1.24];

  const armholePos = shoulder.clone().lerp(elbow, 0.14);

  return (
    <group>
      {/* Smooth rounded shoulder cap */}
      <mesh position={shoulder.toArray()} castShadow>
        <sphereGeometry args={[radius * (isSleeved ? 1.34 : 1.04), 16, 12]} />
        {villageShirt ? <VillageClothMaterial color={colors.base} fabric={colors.fabric} />
          : <meshToonMaterial color={isSleeved ? colors.base : skin} gradientMap={LIMB_TOON_RAMP} />}
      </mesh>
      <mesh position={shoulder.toArray()}>
        <sphereGeometry args={[radius * (isSleeved ? 1.34 : 1.04) + outlineT, 16, 12]} />
        <meshBasicMaterial color={INK} side={THREE.BackSide} toneMapped={false} />
      </mesh>

      {/* Skin-toned black-outlined tubular arm */}
      <OutlinedSweptLimb
        name="Skin tubular arm" skinRamp={detailed ? Hand.skinRamp : undefined}
        points={[shoulder, elbow, wrist]}
        widths={detailed ? [radius*1.26,radius*1.15,radius*.92] : [radius * 1.02, radius * 0.92, radius * 0.84]}
        color={skin}
        outlineT={outlineT}
      />

      {detailed && <group position={wrist.toArray()}>
        <mesh castShadow><sphereGeometry args={[radius*.96,16,10]}/><meshToonMaterial color={skin} gradientMap={Hand.skinRamp ?? LIMB_TOON_RAMP}/></mesh>
      </group>}
      {detailed && villageShirt && <group position={sleeveEnd.toArray()} quaternion={upperQuat.toArray()}>
        <mesh position={[0,0,-.014]} rotation={[Math.PI/2,0,0]} castShadow>
          <cylinderGeometry args={[radius*1.53,radius*1.58,.026,24]}/>
          <VillageClothMaterial color={colors.base} fabric={colors.fabric}/>
        </mesh>
        <mesh position={[0,0,-.023]}><torusGeometry args={[radius*1.57,.0015,6,28]}/><meshStandardMaterial color={colors.trim}/></mesh>
      </group>}
      {/* Sleeveless roles: Clean subtle cloth shoulder edge tuck (zero protruding upper-arm donut ring!) */}

      {/* Sleeved roles: Distinct 3D sleeves (puffed blouse w/ gold cuff, royal zari cuff, 3/4 minister sleeve, armored pauldron) */}
      {isSleeved && (
        <>
          <OutlinedSweptLimb
            name="Tailored 3D sleeve"
            points={[shoulder, sleeveMid, sleeveEnd]}
            widths={sleeveWidths}
            color={colors.base}
            fabric={villageShirt ? colors.fabric : undefined}
            outlineT={villageShirt ? outlineT * 0.53 : outlineT}
          />
          {villageShirt && (
            <group position={sleeveEnd.toArray()} quaternion={upperQuat.toArray()}>
              <mesh>
                <torusGeometry args={[sleeveWidths[2] * 0.98, radius * 0.095, 8, 24]} />
                <meshToonMaterial color={colors.edge} gradientMap={LIMB_TOON_RAMP} />
              </mesh>
            </group>
          )}
          {(sleeveStyle === 'puff_blouse' || sleeveStyle === 'royal_cuff' || sleeveStyle === 'minister_long') && (
            <OutlinedTorusRing
              pos={sleeveEnd.toArray()}
              quat={upperQuat.toArray()}
              majorR={sleeveWidths[2] * 1.02}
              tubeR={radius * 0.24}
              color={colors.trim}
            />
          )}
          {/* Palace Guard: Real 3D sculpted curved bronze-steel shoulder pauldron armor! */}
          {sleeveStyle === 'pauldron' && (
            <group position={[shoulder.x + side * 0.012, shoulder.y + 0.015, shoulder.z]} rotation={[0, 0, -side * 0.42]}>
              <mesh scale={[1.15, 0.72, 1.05]} castShadow>
                <sphereGeometry args={[radius * 2.15, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.62]} />
                <meshToonMaterial color={colors.drape} gradientMap={LIMB_TOON_RAMP} />
              </mesh>
              <mesh scale={[1.28, 0.86, 1.18]}>
                <sphereGeometry args={[radius * 2.15, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.62]} />
                <meshBasicMaterial color={INK} side={THREE.BackSide} toneMapped={false} />
              </mesh>
            </group>
          )}
        </>
      )}

      {/* Gold bangle / kada wrist accent */}
      {bangle && (
        <OutlinedTorusRing
          pos={cuff.toArray()}
          quat={cuffOrientation.toArray()}
          majorR={radius * 0.92}
          tubeR={radius * 0.20}
          color="#E6B856"
        />
      )}

      {/* Wrist anchor: cute rounded skin-toned ball-mitten hand (or OpenHand for soot-palm close-ups) */}
      <group name={side === 1 ? 'Right wrist anchor' : 'Left wrist anchor'} position={wrist.toArray()}>
        {detailed ? <Hand ramp={LIMB_TOON_RAMP} {...{radius,skin,side,kind,along,prop,blend}}/> : palm ? (
          <OpenHand radius={headD * 0.056} side={side} stained={palm === 'soot'} skin={skin} />
        ) : fingers ? (
          <ArticulatedHand radius={radius} skin={skin} side={side} kind={kind} along={along} prop={prop} blend={blend} rope={rope} />
        ) : (
          <group quaternion={handOrientation.toArray()}>
            <mesh name="Rounded cartoon hand" position={[0, radius * 0.42, 0]} scale={[1.02, 1.06, 0.92]} castShadow>
              <sphereGeometry args={[handR, 22, 14]} />
              <meshToonMaterial color={skin} gradientMap={LIMB_TOON_RAMP} />
            </mesh>
            <mesh position={[0, radius * 0.42, 0]} scale={[1.02, 1.06, 0.92]}>
              <sphereGeometry args={[handR + outlineT, 22, 14]} />
              <meshBasicMaterial color={INK} side={THREE.BackSide} toneMapped={false} />
            </mesh>
            {(!isResting || prop) && (
              <group
                position={[-side * handR * 0.68, radius * 0.14, handR * 0.22]}
                rotation={[0.10, 0, side * 0.28]}
                scale={[0.72, 1.14, 0.80]}
              >
                <mesh castShadow>
                  <sphereGeometry args={[handR * 0.48, 14, 10]} />
                  <meshToonMaterial color={skin} gradientMap={LIMB_TOON_RAMP} />
                </mesh>
                <mesh>
                  <sphereGeometry args={[handR * 0.48 + outlineT * 0.88, 14, 10]} />
                  <meshBasicMaterial color={INK} side={THREE.BackSide} toneMapped={false} />
                </mesh>
              </group>
            )}
          </group>
        )}
        {!detailed && prop}
      </group>
    </group>
  );
}

function Leg({side, offset, socket, width, headD, skin, shoes, mojriTip, villageCut}) {
  const [dx, dy, dz] = offset;
  const footLen = headD * 0.245;
  const footWid = headD * 0.150;
  const footHgt = headD * 0.095;
  const ankleR = headD * 0.056;
  const outlineT = 0.0112;

  const footGeo = useMemo(() => buildCartoonFootGeo(footLen, footWid, footHgt), [footLen, footWid, footHgt]);
  useEffect(() => () => {
    footGeo.main.dispose();
    footGeo.hull.dispose();
  }, [footGeo]);

  const ankleX = side * width * 0.185 + dx;
  const ankle = new THREE.Vector3(ankleX, footHgt * 0.66 + dy, 0.008 + dz);
  const mid = socket.clone().lerp(ankle, villageCut ? 0.47 : 0.52);
  mid.z += (villageCut ? 0.017 : 0.008) + Math.max(0, dy) * 0.35;
  const footCol = shoes ?? skin;

  return (
    <group>
      <OutlinedSweptLimb
        name="Skin leg"
        points={[socket, mid, ankle]}
        widths={villageCut ? [ankleR * 1.35, ankleR * 1.22, ankleR * 0.77] : [ankleR * 1.08, ankleR * 1.00, ankleR * 0.94]}
        color={skin}
        outlineT={outlineT}
      />

      <group position={[ankleX + side * 0.012, dy, 0.015 + dz]} rotation={[0, side * 0.29, 0]}>
        <mesh name="Cartoon bare foot" geometry={footGeo.main} castShadow receiveShadow>
          <meshToonMaterial color={footCol} gradientMap={LIMB_TOON_RAMP} />
        </mesh>
        <mesh geometry={footGeo.hull}>
          <meshBasicMaterial color={INK} side={THREE.BackSide} toneMapped={false} />
        </mesh>

        {mojriTip && (
          <group position={[0, footHgt * 0.44, footLen * 0.66]} rotation={[-0.45, 0, 0]}>
            <mesh castShadow>
              <coneGeometry args={[footWid * 0.22, footLen * 0.28, 12]} />
              <meshToonMaterial color="#E6B856" gradientMap={LIMB_TOON_RAMP} />
            </mesh>
            <mesh scale={[1.28, 1.15, 1.28]}>
              <coneGeometry args={[footWid * 0.22, footLen * 0.28, 12]} />
              <meshBasicMaterial color={INK} side={THREE.BackSide} toneMapped={false} />
            </mesh>
          </group>
        )}
      </group>
    </group>
  );
}

export const FreshMythPerson = ({
  role = 'tenali',
  customSpec,
  face = 'calm',
  position = [0, 0, 0],
  rotY = 0,
  armL = 'rest',
  armR = 'rest',
  propL,
  propR,
  palmL,
  palmR,
  headPitch = 0,
  headYaw = 0,
  headRoll = 0,
  motion,
}) => {
  const baseSpec = customSpec ?? VIJAYANAGARA_CAST[role] ?? VIJAYANAGARA_CAST.tenali;
  // village cast (8 Dec 2026): bodyKit / headKit reuse a built role's body and head; spec.build overrides proportions
  const bodyKit = baseSpec.bodyKit ?? role;
  const headKit = baseSpec.headKit ?? bodyKit;
  const propCfg = {...(CAST_PROPORTIONS[bodyKit] ?? CAST_PROPORTIONS.thief), ...(baseSpec.build ?? {})};

  const skin = customSpec?.skin ?? propCfg.skin;
  const mergedSpec = useMemo(() => ({...baseSpec, skin}), [baseSpec, skin]);

  const headD = propCfg.headD;
  const width = propCfg.robeW;
  const height = propCfg.robeH;
  const depth = width * 0.74;
  const hemLevel = FRESH_HEM_LEVEL[bodyKit] ?? FRESH_HEM_LEVEL.thief;

  const {lean = 0, drop = 0, sway = 0, leftFoot = [0, 0, 0], rightFoot = [0, 0, 0]} = motion ?? {};

  const torsoY = propCfg.legH - height * hemLevel + 0.008 - drop;
  const torsoRotation = new THREE.Euler(lean, 0, sway);
  const socketLevel = hemLevel + 0.08 / height;
  const socketFor = (side) =>
    freshGarmentAnchor(height, lean, sway, drop, socketLevel, side * width * 0.185, 0)
      .applyEuler(torsoRotation)
      .add(new THREE.Vector3(0, torsoY, 0));

  const garmentColors = {...(FRESH_GARMENT_COLORS[bodyKit] ?? FRESH_GARMENT_COLORS.thief), ...(baseSpec.garment ?? {})};
  const arm = {
    width, height, depth, headD, shoulderX: propCfg.shoulderX,
    skin, sleeveStyle: propCfg.sleeveStyle, colors: garmentColors, bangle: baseSpec.bangles, out: propCfg.handOut ?? 1, bodyRole: bodyKit,
    fingers: baseSpec.articulatedHands, Hand: baseSpec.detailHand,
  };
  const CharacterLeg = baseSpec.detailLeg ?? Leg;
  const tL = motion?.leftHand ?? blendTarget(motion?.armL, -1, width, height, depth, headD, arm.out, arm.fingers);
  const tR = motion?.rightHand ?? blendTarget(motion?.armR, 1, width, height, depth, headD, arm.out, arm.fingers);

  return (
    <group name={`Character · ${baseSpec.label ?? role}`} position={position} rotation={[0, THREE.MathUtils.degToRad(rotY), 0]}>
      <CharacterLeg style={baseSpec.detailStyle}
        side={-1}
        offset={leftFoot}
        socket={socketFor(-1)}
        width={width}
        headD={headD}
        skin={skin}
        shoes={propCfg.shoes}
        mojriTip={propCfg.mojriTip}
        villageCut={garmentColors.cut}
      />
      <CharacterLeg style={baseSpec.detailStyle}
        side={1}
        offset={rightFoot}
        socket={socketFor(1)}
        width={width}
        headD={headD}
        skin={skin}
        shoes={propCfg.shoes}
        mojriTip={propCfg.mojriTip}
        villageCut={garmentColors.cut}
      />
      <group position={[0, torsoY, 0]} rotation={[lean, 0, sway]}>
        <FreshMythGarment
          role={bodyKit}
          spec={mergedSpec}
          width={width}
          height={height}
          depth={depth}
          lean={lean}
          drop={drop}
          sway={sway}
        />
        <Arm side={-1} kind={motion?.armL?.to ?? armL} target={tL} prop={propL} palm={palmL} blend={motion?.armL} rope={motion?.ropeL} {...arm} />
        <Arm side={1} kind={motion?.armR?.to ?? armR} target={tR} prop={propR} palm={palmR} blend={motion?.armR} rope={motion?.ropeR} {...arm} />
        {/* village cast (9 Dec 2026): role-trait slots - things worn on the body (book in the waist, towel) */}
        {baseSpec.bodyExtras?.({width, height, depth, headD})}

        {/* Completely round 1:1 head sitting naturally atop the sculpted collar neckline */}
        <group
          position={[0, height + headD * 0.425, depth * 0.04]}
          rotation={[headPitch, headYaw, headRoll].map(THREE.MathUtils.degToRad)}
        >
          <FreshMythHead role={headKit} spec={mergedSpec} face={face} width={headD} height={headD} depth={headD} />
          {baseSpec.headExtras?.({headD, face})}
        </group>
      </group>
    </group>
  );
};
