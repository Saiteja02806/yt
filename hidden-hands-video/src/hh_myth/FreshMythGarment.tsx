// @ts-nocheck
/**
 * Hidden Hands — Real 3D Layered Wearable Cartoon Clothes (FreshMythGarment.tsx · v6)
 * Solves the "painted stripes on a rigid cylinder" problem while preserving bold #0A0807 cartoon outlines
 * and flat-matte storybook shading:
 *   - Real sculpted organic cloth silhouette: inward waist-belt cinch, soft upper blousing, and 3D hem drapery waves
 *   - Real sculpted 3D necklines & collars revealing skin collarbone so every outfit looks genuinely WORN
 *   - Real 3D thick cloth layers (front/back/edge solid shells + BackSide #0A0807 outlines):
 *     * Wrapped 3D waist belts/sashes with knots, ties, buckles & royal front flaps
 *     * 3D draped shawls / angavastram / saree pallu with physical cloth thickness & hanging back tails
 *     * 3D flowing royal cape (King), 3D symmetrical twin-shoulder minister stole & coat lapels (Timmarusu),
 *       3D spherical Rudraksha mala beads (Pandit), 3D lamellar bronze chest armor plates (Guard),
 *       3D pleated saree skirt & blouse (Sarada), 3D folded chest wrap tunic (Thief)
 */
import React, {useEffect, useMemo} from 'react';
import * as THREE from 'three';

const INK = '#0A0807';
const TAU = Math.PI * 2;
const UP = new THREE.Vector3(0, 1, 0);
const mix = THREE.MathUtils.lerp;
const smooth = THREE.MathUtils.smoothstep;

export const FRESH_GARMENT_COLORS = {
  tenali:          {base: '#CC5C34', drape: '#ECA63E', trim: '#F6D686', edge: '#7A2724', lower: '#F3E4C8'},
  krishnadevaraya: {base: '#6E2A4E', drape: '#1D7C72', trim: '#E6B758', edge: '#461832', lower: '#6E2A4E'},
  tatacharya:      {base: '#5C4B82', drape: '#F5E9CE', trim: '#DFB364', edge: '#3B2C5A', lower: '#5C4B82'},
  timmarusu:       {base: '#2D5876', drape: '#629072', trim: '#E2BC6E', edge: '#1D394E', lower: '#2D5876'},
  pandit:          {base: '#D07A2C', drape: '#9E3C38', trim: '#F2C97E', edge: '#662624', lower: '#D07A2C'},
  guard:           {base: '#435F74', drape: '#8FA3AF', trim: '#E5B656', edge: '#58321E', lower: '#3A5366'},
  sarada:          {base: '#923358', drape: '#278378', trim: '#EBC066', edge: '#641F3B', lower: '#278378'},
  thief:           {base: '#7A3220', drape: '#682617', trim: '#984C32', edge: '#5A2014', lower: '#7A3220'},
};

export const FRESH_HEM_LEVEL = {
  tenali:          0.088,
  krishnadevaraya: 0.072,
  tatacharya:      0.082,
  timmarusu:       0.082,
  pandit:          0.088,
  guard:           0.105,
  sarada:          0.068,
  thief:           0.088,
} as const;

// Distinct body tailoring per character — NO MORE IDENTICAL CLONE CYLINDERS!
const TAILORING = {
  tenali:          {shoulder: 0.45, chest: 0.48, waist: 0.425, hip: 0.52, hem: 0.555, depth: 0.72, folds: 5, foldAmp: 0.022, phase: 0.4},
  krishnadevaraya: {shoulder: 0.52, chest: 0.54, waist: 0.475, hip: 0.57, hem: 0.620, depth: 0.76, folds: 6, foldAmp: 0.024, phase: 0.2},
  tatacharya:      {shoulder: 0.44, chest: 0.48, waist: 0.500, hip: 0.55, hem: 0.565, depth: 0.78, folds: 5, foldAmp: 0.020, phase: 1.1},
  timmarusu:       {shoulder: 0.46, chest: 0.47, waist: 0.430, hip: 0.51, hem: 0.565, depth: 0.72, folds: 4, foldAmp: 0.018, phase: 0.0},
  pandit:          {shoulder: 0.49, chest: 0.56, waist: 0.565, hip: 0.62, hem: 0.610, depth: 0.84, folds: 5, foldAmp: 0.022, phase: 0.7},
  guard:           {shoulder: 0.54, chest: 0.53, waist: 0.445, hip: 0.53, hem: 0.575, depth: 0.76, folds: 6, foldAmp: 0.024, phase: 0.0},
  sarada:          {shoulder: 0.42, chest: 0.44, waist: 0.385, hip: 0.55, hem: 0.625, depth: 0.70, folds: 7, foldAmp: 0.028, phase: 0.3},
  thief:           {shoulder: 0.44, chest: 0.46, waist: 0.415, hip: 0.50, hem: 0.545, depth: 0.72, folds: 5, foldAmp: 0.022, phase: 0.9},
};

type Role = keyof typeof TAILORING;
type Piece = {
  geometry: THREE.BufferGeometry;
  hull?: THREE.BufferGeometry;
  color: string;
  map?: THREE.CanvasTexture;
};

const ROBE_TOON_RAMP = (() => {
  const t = new THREE.DataTexture(new Uint8Array([228, 255]), 2, 1, THREE.RedFormat);
  t.minFilter = THREE.NearestFilter;
  t.magFilter = THREE.NearestFilter;
  t.needsUpdate = true;
  return t;
})();

function motionDrape(height: number, lean: number, sway: number, drop: number) {
  if (drop <= 0) return (point: THREE.Vector3) => point;
  const joint = height * 0.65;
  const torso = new THREE.Quaternion().setFromEuler(new THREE.Euler(lean, 0, sway));
  const inverse = torso.clone().invert();
  const top = new THREE.Vector3(0, joint, 0).applyQuaternion(torso);
  const hem = new THREE.Vector3(0, drop, 0);
  const spine = new THREE.CubicBezierCurve3(
    hem,
    hem.clone().addScaledVector(UP, joint * 0.23),
    top.clone().addScaledVector(UP.clone().applyQuaternion(torso), -joint * 0.29),
    top,
  );
  const bank = new THREE.Quaternion();
  const tangent = new THREE.Vector3();
  const center = new THREE.Vector3();
  return (point: THREE.Vector3) => {
    if (point.y >= joint) return point;
    const along = Math.max(0, point.y / joint);
    spine.getPoint(along, center);
    bank.setFromUnitVectors(UP, spine.getTangent(along, tangent));
    return point.setY(0).applyQuaternion(bank).add(center).applyQuaternion(inverse);
  };
}

export function freshGarmentAnchor(
  height: number,
  lean: number,
  sway: number,
  drop: number,
  level: number,
  x: number,
  z: number,
) {
  return motionDrape(height, lean, sway, drop)(new THREE.Vector3(x, height * level, z));
}

// Evaluate a point on the character's tailored waist-cinched cloth surface (angle=0 is DEAD FRONT +Z)
const VILLAGE_CUTS = {
  farmer:  {shoulders: 0.020, ribcage: 0.035, seat: 0.065, hem: 0.122, ankle: 0.067, tuck: 0.060},
  seller:  {shoulders: 0.028, ribcage: 0.056, seat: 0.090, hem: 0.139, ankle: 0.064, tuck: 0.078},
  elder:   {shoulders: 0.012, ribcage: 0.036, seat: 0.069, hem: 0.105, ankle: 0.044, tuck: 0.050},
  saree:   {shoulders: 0.026, ribcage: 0.022, seat: 0.043, hem: 0.030, ankle: 0.015, tuck: 0.075},
  worker:  {shoulders: 0.009, ribcage: 0.028, seat: 0.047, hem: 0.075, ankle: 0.057, tuck: 0.042},
  milkman: {shoulders: 0.025, ribcage: 0.037, seat: 0.057, hem: 0.101, ankle: 0.046, tuck: 0.051},
};

function makeSurfaceSampler(role: Role, width: number, height: number, pose: (p: THREE.Vector3) => THREE.Vector3, villageCut?: string) {
  const s = TAILORING[role];
  const fit = typeof villageCut === 'object' ? villageCut : null;
  const village = VILLAGE_CUTS[fit?.cut ?? villageCut];
  const lift = FRESH_HEM_LEVEL[role];
  // Real clothing silhouette profile: flared pleated hem -> hip fullness -> waist cinch -> upper blousing -> tailored shoulders
  const levels = [0.00, 0.015, 0.045, 0.16, 0.34, 0.47, 0.51, 0.56, 0.72, 0.89, 0.96, 0.99, 1.00];
  const radii = [
    0.00,
    s.hem * 0.76 - (village?.hem ?? 0) * 0.76,
    s.hem * 0.98 - (village?.hem ?? 0) * 0.98,
    s.hem - (village?.hem ?? 0),
    s.hip - (village?.seat ?? 0),
    mix(s.waist, s.hip, 0.32),
    s.waist,                         // REAL inward waist cinch under the 3D sash/belt!
    mix(s.waist, s.chest, 0.72),     // soft cloth blousing right above the waist belt!
    s.chest - (village?.ribcage ?? 0),
    s.shoulder - (village?.shoulders ?? 0),
    s.shoulder * 0.90,
    s.shoulder * 0.56,
    0.00,
  ];

  // V4: anatomical sections from ankle to neck. Width, anterior and posterior
  // depths vary independently. Monotone tangents keep the belly round at its apex.
  const baseline = fit?.anatomy ? (fit.cut==='seller' ? [
    [0,0,0,0],[.045,.37,.31,.29],[.15,.399,.351,.32],[.29,.422,.391,.352],
    [.404,.424,.439,.342],[.48,.43,.472,.326],[.526,.48,.591,.32],[.554,.493,.632,.319],
    [.594,.499,.652,.319],[.632,.494,.641,.321],[.683,.463,.593,.327],[.77,.414,.466,.343],
    [.835,.407,.382,.351],[.88,.421,.362,.335],[.923,.398,.329,.292],
    [.963,.304,.266,.238],[.987,.189,.191,.166],[1,0,0,0]
  ] : [
    [0,0,0,0],[.045,.365,.256,.25],[.18,.412,.301,.289],[.34,.43,.317,.342],
    [.485,.382,.31,.275],[.569,.399,.335,.27],[.69,.387,.315,.282],
    [.813,.448,.346,.32],[.887,.461,.322,.309],[.935,.411,.286,.28],
    [.973,.29,.219,.218],[1,0,0,0]
  ]) : null;
  // Two independent landmarks in profile: breastbone, then a softer lower abdomen.
  // Keep the pelvis inside the belly and the back nearly vertical.
  const m=fit?.mass??0;
  const sections = fit?.contour ? [
    ...baseline.slice(0,4),
    [.40,.388+.027*m,.316+.085*m,.316+.028*m],
    [.478,.361+.049*m,.323+.136*m,.27+.035*m],
    [.515,.379+.079*m,.385+.182*m,.258+.035*m],
    [.55,.394+.095*m,.404+.229*m,.256+.032*m],
    [.584,.405+.098*m,.416+.248*m,.262+.034*m],
    [.619,.403+.093*m,.411+.25*m,.273+.033*m],
    [.669,.383+.072*m,.382+.213*m,.284+.035*m],
    [.713,.377+.04*m,.357+.122*m,.296+.036*m],
    [.746,.377+.031*m,.327+.066*m,.31+.033*m],
    [.79,.409+.008*m,.365+.052*m,.327+.027*m],
    [.841,.447-.019*m,.431+.049*m,.339+.026*m],
    [.889,.468-.023*m,.375+.045*m,.321+.022*m],
    [.932,.416-.013*m,.297+.034*m,.274+.025*m],
    [.963,.304,.233+.02*m,.217+.016*m],[.987,.176,.168,.152],[1,0,0,0]
  ]:baseline;
  const profileValue=(rows,v,j)=>{
    const i=Math.max(1,rows.findIndex(row=>row[0]>=Math.min(v,1)));
    const diff=k=>(rows[k][j]-rows[k-1][j])/(rows[k][0]-rows[k-1][0]);
    const tangent=k=>{
      if(!k||k===rows.length-1)return 0;
      const a=diff(k),b=diff(k+1);
      return a*b<=0?0:2*a*b/(a+b)
    };
    const a=rows[i-1], b=rows[i], span=b[0]-a[0], t=THREE.MathUtils.clamp((v-a[0])/span,0,1);
    return mix(a[j],b[j],t*t*(3-2*t))+span*t*(1-t)*((1-t)*tangent(i-1)-t*tangent(i));
  };
  const section=(v,j)=>{
    const anatomical=profileValue(sections,v,j);
    if(!fit?.contour)return anatomical;
    const r=sampleRadius(v),chest=role==='pandit'?.075*Math.exp(-(((v-.81)/.17)**2)):0;
    const neutral=j===0?v:j===1?r:j===2?r*s.depth+chest:r*s.depth;
    return mix(neutral,anatomical,fit.contour);
  }
  const sampleRadius = (v: number) => {
    const c = THREE.MathUtils.clamp(v, 0, 1);
    const next = Math.max(1, levels.findIndex((lv) => lv >= c));
    const low = next - 1;
    const step = (c - levels[low]) / (levels[next] - levels[low]);
    const eased = mix(step, step * step * (3 - 2 * step), 0.42);
    return mix(radii[low], radii[next], eased);
  };

  return (angle: number, v: number, standoff = 0) => {
    const lowerWaveAmt = smooth(v, 0.02, 0.14) * (1 - smooth(v, 0.36, 0.52));
    const ripple = Math.sin(angle * s.folds + s.phase) * s.foldAmp * lowerWaveAmt;
    // Slight front belly fullness for Pandit & Tatacharya!
    const bellyAmt = (role === 'pandit' ? 0.075 : role === 'tatacharya' ? 0.042 : 0.0)
      * smooth(v, 0.34, 0.54) * (1 - smooth(v, 0.62, 0.86)) * Math.max(0, Math.cos(angle));
    let rBase = (sampleRadius(v) + ripple) * width;
    let shift=0, extra=bellyAmt*width, sag=0;
    if(sections){
      const {mass,breath,load,lag=0}=fit, heavy=fit.cut==='seller', c=Math.cos(angle);
      const dome=(p,r)=>Math.abs(v-p)<r ? .5+.5*Math.cos(Math.PI*(v-p)/r) : 0;
      const abdomen=dome(.594,.181),chest=dome(.813,.156);
      const under=dome(.53,.085),flank=1-c*c;
      const strain=mass*(.008*Math.tanh(load*.45)+.004*Math.tanh(lag*.4))+.0025*breath;
      const fold=.00018*(.5+mass)*Math.sin(24*(v-.55)+c)*dome(.57,.15)*flank;
      const sides=section(v,1)+ripple*.66+fold+.003*breath*chest+
        abdomen*((heavy||fit.contour?0:.095*mass)+.29*strain);
      const front=section(v,2)+.006*chest*breath+abdomen*((heavy||fit.contour?0:.29*mass)+strain)+under*mass*.010*load+fold;
      const back=section(v,3)+.0015*chest*breath;
      rBase=width*sides;
      shift=width*(front-back)*.5;
      extra=width*(front+back)*.5-rBase*s.depth;
      sag=-height*(Math.max(c,0)*mass*(.049*dome(.504,.248)+(.021*load+.015*lag)*abdomen)
        +.001*fold-.0025*breath*chest);
    }else if(fit){
      const {mass,breath,load}=fit, c=Math.cos(angle);
      const dome=(peak,lo,hi)=>Math.pow(Math.max(0,Math.cos(Math.min(1,Math.abs(v-peak)/(v<peak?peak-lo:hi-peak))*Math.PI/2)),2);
      const low=dome(.604-.012*load,.339,.883);
      const rib=dome(.797,.606,.974), belt=dome(.484,.427,.557);
      const blend=smooth(v,.24,.47)*(1-smooth(v,.87,.965));
      const heavy=fit.cut==='seller';
      const side=heavy ? .446+.063*low+.013*rib-.014*belt+.041*(1-smooth(v,.31,.47)) :
        sampleRadius(v)+.017*mass*low-.011*belt;
      rBase=width*(mix(sampleRadius(v),side,blend)+ripple+.006*breath*rib+.008*load*low);
      // Shift cross sections forward so the spine stays relatively straight.
      const volume=mass*(.135*low+.079*dome(.532,.207,.823)-.004*belt)
        +.018*breath*rib+.012*breath*low+.025*load*low;
      shift=width*(volume*.53+.013*rib);
      extra=width*(volume*.47+.014*rib);
      sag=-height*Math.max(0,c)*(.029*mass*dome(.492,.264,.748)+.009*load*low);
    }
    // The underlayer falls from the waist in front folds, with less bulk behind the calves.
    const lowerVolume = village ? lowerWaveAmt * smooth(rBase, 0, width * 0.18) : 0;
    const foldAngle = angle - 0.18 * (1-v);
    const front = Math.max(0, Math.cos(angle));
    const pleats = village ? village.tuck * lowerVolume * front ** 8 *
      (0.58 + 0.42 * Math.cos(foldAngle * 23)) * width : 0;
    const rx = rBase + standoff;
    const rz = rBase * s.depth + extra + standoff + pleats -
      (village ? lowerVolume * Math.max(0, -Math.cos(angle)) * width * 0.040 : 0);
    const y = mix(lift, 1.0, v) * height;
    const hemWave = (1 - smooth(v, 0.0, 0.14)) * (-0.012 * height * Math.cos(angle) + 0.006 * height * Math.sin(angle * s.folds + s.phase));
    const liftedHem = village ? village.ankle * height * (1 - smooth(v, 0.00, 0.43)) : 0;
    const foldHem = village ? width * 0.016 * Math.sin(angle * 3 + 0.7) *
      smooth(v, 0, 0.045) * (1 - smooth(v, 0.08, 0.24)) : 0;
    return pose(new THREE.Vector3(Math.sin(angle) * rx, y + hemWave + liftedHem + foldHem + sag, Math.cos(angle) * rz + shift));
  };
}

// village Short (9 Dec 2026): the cloth surface as an ellipse at any height, so arms and hands can be kept OUTSIDE the body
// (no forearms or hands sinking into a belly or chest). Returns half-widths: side (rx), front (rzF) and back (rzB).
export function freshBodyEllipse(role: string, width: number, height: number, y: number, villageCut?: string) {
  const r = (Object.prototype.hasOwnProperty.call(TAILORING, role) ? role : 'thief') as Role;
  const surf = makeSurfaceSampler(r, width, height, (p) => p, villageCut);
  const lift = FRESH_HEM_LEVEL[r];
  let v = (y / height - lift) / (1 - lift);
  if (v < 0 || v > 1) return null;
  if (villageCut && v < 0.44) {
    if (y < surf(0, 0, 0).y) return null;
    let a = 0, b = 0.44;
    for (let i = 0; i < 12; i++) {
      const mid = (a + b) / 2;
      if (surf(0, mid, 0).y > y) b = mid;
      else a = mid;
    }
    v = (a + b) / 2;
  }
  const side = surf(Math.PI / 2, v, 0), front = surf(0, v, 0), back = surf(Math.PI, v, 0);
  return {rx: Math.abs(side.x), rzF: Math.abs(front.z), rzB: Math.abs(back.z)};
}

function makeHull(geometry: THREE.BufferGeometry, margin: number) {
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

// Build a clean 3D cloth strip/panel conforming to the body with real rounded thickness & welded outline hull!
function buildClothStrip3D(
  cols: number,
  rows: number,
  samplePoint: (u: number, v: number, lift: number) => THREE.Vector3,
  thickness: number,
  closedU = false,
) {
  const positions: number[] = [];
  const indices: number[] = [];
  // Profile around the cross-section of a cloth layer: smooth beveled ribbon (front face + rounded top/bottom edges)
  const stride = cols + 1;
  for (let row = 0; row <= rows; row++) {
    const v = row / rows;
    // Softly pillow the fabric cross-section so cloth edges look folded & tactile, never razor-sharp!
    const pillow = Math.sin(Math.PI * v) * thickness;
    for (let col = 0; col <= cols; col++) {
      const u = col / cols;
      const edgeTaper = closedU ? 1 : Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, u))), 0.25);
      const p = samplePoint(u, v, pillow * edgeTaper);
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
  if (closedU) {
    const n = g.attributes.normal;
    const avg = new THREE.Vector3();
    const opp = new THREE.Vector3();
    for (let row = 0; row <= rows; row++) {
      const a = row * stride;
      const b = a + cols;
      avg.fromBufferAttribute(n, a).add(opp.fromBufferAttribute(n, b)).normalize();
      n.setXYZ(a, avg.x, avg.y, avg.z);
      n.setXYZ(b, avg.x, avg.y, avg.z);
    }
  }
  return g;
}

// Build a sculpted 3D hanging cloth tail (flowing down back or front with physical thickness & crisp outline!)
function buildHangingClothTail(
  pts: THREE.Vector3[],
  widthTop: number,
  widthBot: number,
  thickness: number,
  normalDir: THREE.Vector3,
) {
  const rows = 16;
  const cols = 12; // closed cross-section around the cloth ribbon!
  const curve = new THREE.CatmullRomCurve3(pts);
  const positions: number[] = [];
  const indices: number[] = [];
  const tangent = new THREE.Vector3();
  const side = new THREE.Vector3();
  const nrm = new THREE.Vector3();

  for (let r = 0; r <= rows; r++) {
    const t = r / rows;
    const center = curve.getPointAt(t);
    curve.getTangentAt(t, tangent).normalize();
    side.crossVectors(normalDir, tangent).normalize();
    if (side.lengthSq() < 0.01) side.set(1, 0, 0);
    nrm.crossVectors(tangent, side).normalize();
    const hw = mix(widthTop, widthBot, t) * 0.5;
    const ht = thickness * 0.5;
    for (let c = 0; c <= cols; c++) {
      const a = (c / cols) * TAU;
      const flutter = Math.sin(t * Math.PI * 1.5) * 0.008 * Math.cos(a);
      const px = center.x + side.x * Math.cos(a) * hw + nrm.x * (Math.sin(a) * ht + flutter);
      const py = center.y + side.y * Math.cos(a) * hw + nrm.y * (Math.sin(a) * ht + flutter);
      const pz = center.z + side.z * Math.cos(a) * hw + nrm.z * (Math.sin(a) * ht + flutter);
      positions.push(px, py, pz);
      if (r < rows && c < cols) {
        const i0 = r * (cols + 1) + c;
        const i1 = i0 + (cols + 1);
        // Outward-facing CCW winding so BackSide black outline stays strictly behind the cloth!
        indices.push(i0, i0 + 1, i1, i0 + 1, i1 + 1, i1);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setIndex(indices);
  g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  g.computeVertexNormals();
  return g;
}

// ------------------------------------------------------------------ Clean Base Garment Texture (ONLY base cloth + skin neckline + subtle zari & natural pleat lines!)
const _clothTexCache = new Map<string, THREE.CanvasTexture>();

function paintBaseCloth360(
  role: Role,
  colors: {base: string; drape: string; trim: string; edge: string; lower: string; fabric?: string},
  skin: string,
) {
  const key = `v6_${role}_${colors.base}_${colors.lower}_${colors.trim}_${colors.edge}_${skin}_${colors.fabric ?? ''}`;
  if (_clothTexCache.has(key)) return _clothTexCache.get(key)!;

  const W = 1024;
  const H = 1024;
  const cv = document.createElement('canvas');
  cv.width = W;
  cv.height = H;
  const c = cv.getContext('2d')!;

  const px = (u: number) => u * W;
  const py = (v: number) => (1 - v) * H;
  const LW = 9;

  const inkLine = (pts: [number, number][], lw = LW, col = INK) => {
    c.strokeStyle = col;
    c.lineWidth = lw;
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.beginPath();
    pts.forEach(([u, v], i) => (i === 0 ? c.moveTo(px(u), py(v)) : c.lineTo(px(u), py(v))));
    c.stroke();
  };

  // 1. Base upper & lower cloth color split
  c.fillStyle = colors.base;
  c.fillRect(0, 0, W, H);
  if (colors.lower !== colors.base) {
    c.fillStyle = colors.lower;
    c.fillRect(0, py(0.51), W, py(0) - py(0.51));
  }

  if (colors.fabric) {
    // Garment-scale folds remain visible in portrait wide shots. Smaller threads
    // are low contrast so they don't shimmer or compete with the pleat pattern.
    const silk = colors.fabric === 'silk';
    for (let i = 0; i < 8; i++) {
      const x = i * W / 8;
      const band = c.createLinearGradient(x, 0, x + W / 8, 0);
      band.addColorStop(0, 'transparent');
      band.addColorStop(0.31, silk ? 'rgba(255,239,197,.18)' : 'rgba(255,246,223,.11)');
      band.addColorStop(0.55, 'transparent');
      band.addColorStop(0.78, 'rgba(53,36,30,.13)');
      band.addColorStop(1, 'transparent');
      c.fillStyle = band;
      c.fillRect(x, py(0.53), W / 8, py(0.045) - py(0.53));
    }
    c.fillStyle = silk ? 'rgba(255,237,194,.11)' : 'rgba(47,36,26,.08)';
    for (let x = 2; x < W; x += 8) c.fillRect(x, 0, 1, H);
    for (let y = 3; y < H; y += 7) c.fillRect(0, y, W, 1);
    if (colors.fabric === 'checked') {
      c.fillStyle = 'rgba(231,211,170,.16)';
      for (let x = 0; x < W; x += 64) c.fillRect(x, py(0.5), 9, H - py(0.5));
      for (let y = py(0.5); y < H; y += 54) c.fillRect(0, y, W, 8);
    }
  }

  // 2. Subtle vertical drapery shadow bands matching the 3D lower hem folds (gives authentic cloth softness!)
  const folds = TAILORING[role].folds;
  c.fillStyle = 'rgba(20, 10, 8, 0.085)';
  for (let i = 0; i < folds; i++) {
    const uCenter = (i + 0.5) / folds;
    c.fillRect(px(uCenter - 0.015), py(0.47), px(0.030), py(0.05) - py(0.47));
  }

  // 3. Traditional Zari / Woven Hem Borders + Natural Lower Pleat Crease Lines
  const drawHemBorder = (vBot: number, vTop: number, bandCol: string, stripeCol?: string) => {
    c.fillStyle = bandCol;
    c.fillRect(0, py(vTop), W, py(vBot) - py(vTop));
    if (stripeCol) {
      const mid = (vBot + vTop) * 0.5;
      c.fillStyle = stripeCol;
      c.fillRect(0, py(mid + (vTop - vBot) * 0.22), W, py(mid - (vTop - vBot) * 0.22) - py(mid + (vTop - vBot) * 0.22));
    }
    inkLine([[0, vTop], [1, vTop]], LW * 0.85);
    inkLine([[0, vBot], [1, vBot]], LW * 0.85);
    if (colors.fabric) {
      c.fillStyle = colors.fabric === 'silk' || colors.fabric === 'saree' ? colors.trim : colors.lower;
      const row = py(vTop - (vTop - vBot) * 0.27);
      for (let x = 3; x < W; x += 16) c.fillRect(x, row, 7, 2.4);
    }
  };

  if (role === 'tenali') {
    drawHemBorder(0.075, 0.130, colors.edge, colors.trim);
    // Natural pancha center pleat folds
    inkLine([[0.465, 0.47], [0.445, 0.13]], LW * 0.8);
    inkLine([[0.505, 0.47], [0.515, 0.13]], LW * 0.8);
    inkLine([[0.545, 0.47], [0.585, 0.13]], LW * 0.75);
  } else if (role === 'krishnadevaraya') {
    drawHemBorder(0.068, 0.148, colors.trim, '#7E1E32');
    inkLine([[0.46, 0.46], [0.46, 0.148]], LW * 0.8);
    inkLine([[0.56, 0.46], [0.62, 0.148]], LW * 0.75);
  } else if (role === 'tatacharya') {
    drawHemBorder(0.075, 0.125, colors.trim, colors.edge);
    inkLine([[0.48, 0.47], [0.48, 0.125]], LW * 0.8);
    inkLine([[0.53, 0.47], [0.57, 0.125]], LW * 0.75);
  } else if (role === 'timmarusu') {
    drawHemBorder(0.075, 0.122, colors.trim);
    // Front minister coat vertical opening slit
    inkLine([[0.50, 0.90], [0.50, 0.04]], LW * 0.95);
  } else if (role === 'pandit') {
    drawHemBorder(0.075, 0.128, colors.edge, colors.trim);
    inkLine([[0.47, 0.47], [0.44, 0.128]], LW * 0.8);
    inkLine([[0.53, 0.47], [0.57, 0.128]], LW * 0.8);
  } else if (role === 'guard') {
    drawHemBorder(0.085, 0.130, colors.trim);
    inkLine([[0.50, 0.45], [0.50, 0.13]], LW * 0.85);
    inkLine([[0.40, 0.45], [0.38, 0.13]], LW * 0.75);
    inkLine([[0.60, 0.45], [0.62, 0.13]], LW * 0.75);
  } else if (role === 'sarada') {
    drawHemBorder(0.065, 0.145, colors.trim, colors.base);
    // Neat vertical South Indian saree front pleats
    for (const pu of [0.44, 0.48, 0.52, 0.56]) {
      inkLine([[pu, 0.48], [pu + (pu - 0.5) * 0.22, 0.145]], LW * 0.8);
    }
  } else if (role === 'thief') {
    // Rustic lower tunic natural drape crease lines
    inkLine([[0.45, 0.47], [0.62, 0.35], [0.71, 0.26]], LW * 0.95);
    inkLine([[0.36, 0.47], [0.34, 0.16]], LW * 0.75);
  }

  // 4. REAL SKIN NECKLINE / COLLARBONE OPENING (Makes clothes look WORN around the neck, not sealed!)
  if (role !== 'timmarusu' && role !== 'guard') {
    c.fillStyle = skin;
    c.beginPath();
    if (role === 'tenali' || role === 'krishnadevaraya') {
      // Crisp traditional kurta V-neck opening!
      c.moveTo(px(0.43), py(0.99));
      c.lineTo(px(0.57), py(0.99));
      c.lineTo(px(0.50), py(0.845));
      c.closePath();
    } else if (role === 'sarada') {
      // Graceful wide rounded saree blouse scoop neckline!
      c.ellipse(px(0.50), py(0.96), px(0.095), py(0.86) - py(0.96), 0, 0, Math.PI);
    } else {
      // Natural round draped tunic/kurta scoop neckline
      c.ellipse(px(0.50), py(0.965), px(0.082), py(0.875) - py(0.965), 0, 0, Math.PI);
    }
    c.fill();
    c.strokeStyle = INK;
    c.lineWidth = LW;
    c.stroke();

    // Subtle kurta collar trim piping for Tenali, King, Sarada
    if (role === 'krishnadevaraya' || role === 'sarada' || role === 'tenali') {
      c.strokeStyle = colors.trim;
      c.lineWidth = 6;
      c.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  _clothTexCache.set(key, tex);
  return tex;
}

// ------------------------------------------------------------------ Master 3D Layered Clothing Builder
export function buildLayeredClothing(
  role: Role,
  colors: {base: string; drape: string; trim: string; edge: string; lower: string},
  skin: string,
  width: number,
  height: number,
  lean: number,
  sway: number,
  drop: number,
) {
  const pose = motionDrape(height, lean, sway, drop);
  const surf = makeSurfaceSampler(role, width, height, pose, colors.fit ?? colors.cut);
  const pieces: Piece[] = [];
  const outlineM = Math.min(0.0165, Math.max(0.0125, width * 0.036)) * (colors.cut ? 0.58 : 1);
  const detailM = outlineM * 0.76;

  // 1. Sculpted Waist-Cinched Organic Body Garment Shell (with real 3D lower hem folds!)
  const cols = colors.fit?.anatomy ? 88 : 64;
  const rows = colors.fit ? 100 : 56;
  const shade:number[]=[];
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  for (let row = 0; row <= rows; row++) {
    const v = row / rows;
    for (let col = 0; col <= cols; col++) {
      const u = col / cols;
      const angle = (u - 0.5) * TAU;
      const p = surf(angle, v, 0);
      if(colors.fit?.anatomy){
        const gauss=(a,r)=>Math.exp(-(((v-a)/r)**2));
        const side=Math.sin(angle)**2;
        const ao=1-(colors.fit.contour ? .018*gauss(.746,.085):0)-.18*side-.29*gauss(.939,.054)-(.22+.21*colors.fit.mass)*gauss(.501,.052)-.17*gauss(.424,.063);
        shade.push(ao,ao**1.15,ao**1.29)
      }
      positions.push(p.x, p.y, p.z);
      uvs.push(u, v);
      if (row < rows && col < cols) {
        const a = row * (cols + 1) + col;
        const b = a + (cols + 1);
        indices.push(a, a + 1, b, b, a + 1, b + 1);
      }
    }
  }
  const shell = new THREE.BufferGeometry();
  shell.setIndex(indices);
  shell.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  shell.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  if(shade.length) shell.setAttribute("color",new THREE.Float32BufferAttribute(shade,3));
  shell.computeVertexNormals();
  // Weld seam & poles
  const n = shell.attributes.normal;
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
  pieces.push({
    geometry: shell,
    hull: makeHull(shell, outlineM),
    color: '#ffffff',
    map: paintBaseCloth360(role, colors, skin),
  });

  // Helper to add a 3D cloth piece with bold black outline
  const addPiece = (geometry: THREE.BufferGeometry, color: string, margin = detailM) => {
    pieces.push({geometry, hull: makeHull(geometry, margin), color});
  };

  // A separate overlapped cloth panel gives the front tuck its own edge and depth.
  if (colors.cut && colors.cut !== 'worker') {
    const saree = colors.cut === 'saree';
    const tilt = colors.cut === 'seller' ? 0.29 : -0.18;
    const sampleWrap = (u, level, lift) => {
      const weight = (level - 0.065) / 0.435;
      const angle = tilt * (1-weight) + (u - 0.5) * mix(saree ? 0.60 : 0.48, 0.26, weight);
      const fold = width * (0.012 * Math.sin(u * Math.PI * 3) + 0.024 * Math.sin(weight * Math.PI));
      return surf(angle, level, lift + width * 0.018 + fold);
    };
    const wrap = buildClothStrip3D(10, 28, (u, v, lift) => sampleWrap(u, mix(0.065, 0.50, v), lift), width * 0.009, false);
    addPiece(wrap, colors.lower, detailM * 0.33);
    const border = buildClothStrip3D(10, 3, (u, v, lift) =>
      sampleWrap(u, mix(0.095, 0.122, v), lift + width * 0.011), width * 0.005, false);
    addPiece(border, colors.trim, detailM * 0.20);
  }

  // Helper: Real 3D Thick Wrapped Waist Belt / Sash (actually protrudes off the cinched waist!)
  const addWaistSash3D = (vCenter: number, vSpan: number, col: string, trimCol?: string, standOff = 0.024) => {
    const beltGeo = buildClothStrip3D(
      56,
      8,
      (u, v, lift) => {
        const angle = (u - 0.5) * TAU;
        const sag = Math.cos(angle) * -0.010;
        const vv = vCenter + (v - 0.5) * vSpan + sag;
        return surf(angle, vv, width * standOff + lift);
      },
      width * 0.036,
      true,
    );
    addPiece(beltGeo, col, detailM);

    if (trimCol) {
      const piping = buildClothStrip3D(
        56,
        4,
        (u, v, lift) => {
          const angle = (u - 0.5) * TAU;
          const sag = Math.cos(angle) * -0.010;
          const vv = vCenter + (v - 0.5) * vSpan * 0.34 + sag;
          return surf(angle, vv, width * (standOff + 0.028) + lift);
        },
        width * 0.014,
        true,
      );
      addPiece(piping, trimCol, detailM * 0.55);
    }
  };

  // Helper: Real 3D Draped Diagonal Shawl / Angavastram / Saree Pallu + Hanging 3D Back Tail!
  const addDiagonalShawl3D = (
    dir: 1 | -1, // 1 = left shoulder -> right waist; -1 = right shoulder -> left waist
    bandWidth: number,
    col: string,
    trimCol?: string,
    withBackTail = true,
  ) => {
    // Always sweep angle from negative -> positive (dAngle/du > 0) so triangle normals ALWAYS point OUTWARD!
    // Terminates cleanly at v=0.525 inside the 3D waist sash (zero corner sticking past the belt!)
    const evalShawl = (u: number, v: number, lift: number, edgeOnly = false) => {
      const angle = dir === 1 ? mix(-0.74, 1.18, u) : mix(-1.18, 0.74, u);
      const t = dir === 1 ? u : 1 - u; // t=0 at upper shoulder, t=1 tucked cleanly inside waist sash
      const tuck = colors.fit && role==='pandit' ? smooth(t,.78,1) : 0;
      const vCenter = mix(0.91, 0.535, t) - .046*tuck - Math.sin(t * Math.PI) * 0.042;
      const taperEnd = 1 - 0.24 * smooth(t, 0.72, 1.0) - .55*tuck;
      if (edgeOnly) {
        const edgeOffset = (-bandWidth * 0.40 + (v - 0.5) * (bandWidth * 0.16)) * taperEnd;
        return surf(angle, Math.max(0.505, vCenter + edgeOffset), width * (0.042-.056*tuck) + lift);
      }
      const spread = (v - 0.5) * bandWidth * (0.86 + 0.18 * Math.sin(t * Math.PI)) * taperEnd;
      const foldRipple = Math.sin(v * Math.PI * 3) * width * (colors.cut ? 0.019 : 0.007);
      return surf(angle, Math.max(0.500, vCenter + spread), width * (0.025-.05*tuck) + lift + foldRipple*(1-tuck));
    };

    const shawlGeo = buildClothStrip3D(36, colors.cut ? 12 : 10, (u, v, lift) => evalShawl(u, v, lift, false), width * (colors.cut ? 0.015 : 0.028), false);
    addPiece(shawlGeo, col, detailM);

    if (trimCol) {
      const trimGeo = buildClothStrip3D(36, 4, (u, v, lift) => evalShawl(u, v, lift, true), width * 0.011, false);
      addPiece(trimGeo, trimCol, detailM * 0.50);
    }

    // REAL 3D HANGING CLOTH TAIL DRAPING CLEANLY DOWN THE BACK (starts neatly behind shoulder blade — zero front poke-out!)
    if (withBackTail) {
      const p0 = surf(dir * -2.02, 0.87, width * 0.018);
      const p1 = surf(dir * -2.30, 0.76, width * 0.042);
      const p2 = surf(dir * -2.44, 0.52, width * 0.065);
      const p3 = surf(dir * -2.50, 0.28, width * 0.088);
      const tailGeo = buildHangingClothTail([p0, p1, p2, p3], width * 0.17, width * 0.26, width * 0.032, new THREE.Vector3(0, 0, -1));
      addPiece(tailGeo, col, detailM * 0.82);
    }
  };

  // Helper: 3D Necklace Cord connecting beads cleanly OVER shawls/cloth (zero floating beads!)
  const addNecklaceCord3D = (maxAng: number, vLow: number, vRise: number, standOff: number, col: string) => {
    const cord = buildClothStrip3D(
      24,
      4,
      (u, v, lift) => {
        const t = u * 2 - 1; // -1..1
        const ang = t * maxAng;
        const bv = vLow + Math.pow(Math.abs(t), 1.75) * vRise + (v - 0.5) * 0.014;
        return surf(ang, bv, standOff + lift);
      },
      width * 0.010,
      false,
    );
    addPiece(cord, col, detailM * 0.45);
  };

  // Helper: Real 3D Raised Sphere Ornament (Beads, Buttons, Pendant, Knot)
  const addBead3D = (angle: number, v: number, standOff: number, rx: number, ry: number, rz: number, col: string) => {
    const g = new THREE.SphereGeometry(1, 14, 10);
    g.scale(rx, ry, rz);
    g.rotateY(angle);
    const c0 = surf(angle, v, standOff);
    g.translate(c0.x, c0.y, c0.z);
    addPiece(g, col, detailM * 0.68);
  };

  // Helper: Real 3D Knotted Sash Tie + Short Hanging Cloth Ends at Waist!
  const addWaistKnotTail3D = (angle: number, vWaist: number, col: string) => {
    addBead3D(angle, vWaist, width * 0.055, width * 0.062, width * 0.050, width * 0.042, col);
    const p0 = surf(angle, vWaist - 0.01, width * 0.052);
    const p1 = surf(angle + 0.08, vWaist - 0.12, width * 0.072);
    const p2 = surf(angle + 0.14, vWaist - 0.22, width * 0.082);
    const tail = buildHangingClothTail([p0, p1, p2], width * 0.10, width * 0.13, width * 0.026, new THREE.Vector3(0, 0, 1));
    addPiece(tail, col, detailM * 0.82);
  };

  // ================== DISTINCT REAL 3D CLOTHING PER CHARACTER ==================

  if (role === 'tenali') {
    // 1. Overlapping lower kurta flare skirt over his ivory pancha!
    const kurtaHem = buildClothStrip3D(
      52,
      8,
      (u, v, lift) => {
        const angle = (u - 0.5) * TAU;
        const vv = mix(0.455, 0.545, v);
        const flare = (1 - v) * width * 0.048;
        return surf(angle, vv, width * 0.015 + flare + lift);
      },
      width * 0.018,
      true,
    );
    addPiece(kurtaHem, colors.base, detailM * 0.8);
    // 2. Real 3D golden-ochre angavastram draped over left shoulder + hanging back tail!
    addDiagonalShawl3D(1, 0.165, colors.drape, colors.trim, !colors.noBackTail);
    // 3. Real 3D maroon knotted waist sash + hanging front cloth end!
    addWaistSash3D(0.505, 0.072, colors.edge, colors.trim, 0.032);
    addWaistKnotTail3D(-0.26, 0.495, colors.edge);
  } else if (role === 'krishnadevaraya') {
    // 1. REAL 3D FLOWING ROYAL IMPERIAL CAPE billowing behind his shoulders!
    const capeGeo = buildClothStrip3D(
      28,
      24,
      (u, v, lift) => {
        // u=0..1 across back shoulders (angle -1.55..-PI..+1.55 via back!)
        const backAng = Math.PI + (u - 0.5) * 2.15;
        const vv = mix(0.08, 0.92, v);
        const billow = (1 - v) * width * 0.18 + Math.sin(u * Math.PI * 3) * width * 0.025 * (1 - v);
        return surf(backAng, vv, width * 0.055 + billow + lift);
      },
      width * 0.030,
      false,
    );
    addPiece(capeGeo, '#531B38', detailM);

    // 2. Real 3D emerald-teal royal diagonal angavastram with gold zari border!
    addDiagonalShawl3D(1, 0.155, colors.drape, colors.trim, false);

    // 3. Real 3D wide golden imperial cummerbund + dangling royal front sash flap!
    addWaistSash3D(0.505, 0.095, colors.trim, '#8C2138', 0.036);
    const flapP0 = surf(0, 0.47, width * 0.060);
    const flapP1 = surf(0, 0.34, width * 0.078);
    const flapP2 = surf(0, 0.21, width * 0.085);
    addPiece(buildHangingClothTail([flapP0, flapP1, flapP2], width * 0.18, width * 0.22, width * 0.028, new THREE.Vector3(0, 0, 1)), colors.trim, detailM * 0.85);

    // 4. REAL 3D GOLD ROYAL HARAM NECKLACE (strung on gold cord cleanly OVER the emerald sash!) + RUBY MEDALLION!
    addNecklaceCord3D(0.50, 0.77, 0.135, width * 0.062, '#E6B758');
    for (let i = -4; i <= 4; i++) {
      const ang = i * 0.12;
      const bv = 0.77 + Math.pow(Math.abs(i) / 4, 1.75) * 0.135;
      addBead3D(ang, bv, width * 0.072, width * 0.025, width * 0.025, width * 0.022, '#F4CE6A');
    }
    addBead3D(0, 0.745, width * 0.078, width * 0.058, width * 0.066, width * 0.030, '#F4CE6A');
    addBead3D(0, 0.745, width * 0.100, width * 0.035, width * 0.041, width * 0.018, '#BC223B');
  } else if (role === 'tatacharya') {
    // 1. Real 3D broad ivory-cream silk angavastram + long hanging scholar tail!
    addDiagonalShawl3D(1, 0.195, colors.drape, colors.trim, true);
    // 2. Real 3D raised white sacred yajnopavita thread tucked cleanly UNDER the ivory angavastram (zero poke-through!)
    const threadGeo = buildClothStrip3D(
      24,
      4,
      (u, v, lift) => {
        const angle = mix(-0.74, 0.66, u);
        const vv = mix(0.52, 0.91, u) + (v - 0.5) * 0.020;
        return surf(angle, vv, width * 0.014 + lift);
      },
      width * 0.010,
      false,
    );
    if (!colors.noThread) addPiece(threadGeo, '#FBF4E4', detailM * 0.45);
    // 3. Real 3D dark plum waist sash + knot!
    addWaistSash3D(0.500, 0.075, colors.edge, colors.trim, 0.028);
    addWaistKnotTail3D(0.24, 0.490, colors.edge);
  } else if (role === 'timmarusu') {
    // COMPLETELY DIFFERENT SILHOUETTE: Tailored Minister Coat w/ Mandarin Collar + SYMMETRICAL Twin-Shoulder Stole!
    // 1. Real 3D standing mandarin coat collar!
    const collar = buildClothStrip3D(
      40,
      6,
      (u, v, lift) => {
        const angle = (u - 0.5) * TAU;
        const vv = mix(0.89, 0.965, v);
        return surf(angle, vv, width * 0.032 + lift);
      },
      width * 0.024,
      true,
    );
    addPiece(collar, colors.edge, detailM * 0.8);

    // 2. Real 3D SYMMETRICAL Sage Minister Stole draped vertically over BOTH shoulders (with gold inner piping!)
    for (const side of [-1, 1]) {
      const stole = buildClothStrip3D(
        18,
        24,
        (u, v, lift) => {
          const vv = mix(0.24, 0.93, v);
          const angle = side * 0.42 + (u - 0.5) * 0.34;
          return surf(angle, vv, width * 0.034 + lift);
        },
        width * 0.026,
        false,
      );
      addPiece(stole, colors.drape, detailM * 0.85);
      // Crisp gold piping stripe along inner edge of each stole
      const piping = buildClothStrip3D(
        6,
        22,
        (u, v, lift) => {
          const vv = mix(0.24, 0.92, v);
          const innerOff = -side * 0.135;
          const angle = side * 0.42 + innerOff + (u - 0.5) * 0.045;
          return surf(angle, vv, width * 0.052 + lift);
        },
        width * 0.010,
        false,
      );
      addPiece(piping, colors.trim, detailM * 0.42);
      const fringe = buildClothStrip3D(
        14,
        4,
        (u, v, lift) => {
          const vv = mix(0.21, 0.255, v);
          const angle = side * 0.42 + (u - 0.5) * 0.34;
          return surf(angle, vv, width * 0.046 + lift);
        },
        width * 0.016,
        false,
      );
      addPiece(fringe, colors.trim, detailM * 0.55);
    }

    // 3. Real 3D gold coat buttons down the center front placket!
    for (const bv of [0.80, 0.69, 0.58]) {
      addBead3D(0, bv, width * 0.038, width * 0.030, width * 0.030, width * 0.022, colors.trim);
    }
    // 4. Real 3D minister waist belt!
    addWaistSash3D(0.495, 0.072, colors.edge, colors.trim, 0.044);
  } else if (role === 'pandit') {
    // 1. Real 3D thick loose-draped maroon scholar shawl over RIGHT shoulder + hanging back tail!
    addDiagonalShawl3D(-1, 0.175, colors.drape, colors.trim, true);
    // 2. 11 REAL 3D SPHERICAL RUDRAKSHA MALA BEADS strung on cord cleanly OVER his maroon shawl!
    if (!colors.plainCloth && colors.goldChain) {
      // village moneylender: thick gold chain + gold coin pendant instead of the scholar's rudraksha mala
      addNecklaceCord3D(0.58, 0.745, 0.165, width * 0.075, '#E8B443');
      addBead3D(0, colors.fit ? 0.745 : 0.745 + 0.165, width * 0.078, width * 0.06, width * 0.06, width * 0.024, '#F2C553');
    }
    if (!colors.plainCloth && !colors.goldChain) addNecklaceCord3D(0.58, 0.745, 0.165, width * 0.064, '#3E2016');
    for (let i = -5; i <= 5 && !colors.plainCloth && !colors.goldChain; i++) {
      const ang = i * 0.115;
      const bv = 0.745 + Math.pow(Math.abs(i) / 5, 1.75) * 0.165;
      const r = i === 0 ? width * 0.042 : width * 0.032;
      addBead3D(ang, bv, width * 0.074, r, r, r * 0.86, '#5C3122');
    }
    // 3. Real 3D knotted cloth waist sash cinching his plump belly + hanging side knot!
    addWaistSash3D(colors.fit?.anatomy ? .484 : .495, colors.fit?.anatomy ? .064 : .080, colors.edge, colors.trim, colors.fit ? 0.016 : 0.034);
    addWaistKnotTail3D(0.28, 0.485, colors.edge);
  } else if (role === 'guard') {
    // 1. REAL 3D LAMELLAR BRONZE-STEEL CHEST ARMOR PLATES protruding off the tunic!
    const plates: [number, number, string][] = [
      [0.75, 0.855, '#9FB1BC'],
      [0.64, 0.745, '#8A9EA9'],
      [0.535, 0.635, '#768B97'],
    ];
    for (const [vB, vT, pCol] of plates) {
      const plateGeo = buildClothStrip3D(
        26,
        6,
        (u, v, lift) => {
          const angle = mix(-0.96, 0.96, u);
          const vv = mix(vB, vT, v);
          return surf(angle, vv, width * 0.036 + lift);
        },
        width * 0.028,
        false,
      );
      addPiece(plateGeo, pCol, detailM * 0.82);
      addBead3D(-0.78, (vB + vT) * 0.5, width * 0.062, width * 0.018, width * 0.018, width * 0.016, colors.trim);
      addBead3D(0.78, (vB + vT) * 0.5, width * 0.062, width * 0.018, width * 0.018, width * 0.016, colors.trim);
    }
    // 2. Real 3D leather shoulder straps
    for (const s of [-1, 1]) {
      const strap = buildClothStrip3D(
        8,
        10,
        (u, v, lift) => {
          const angle = s * (0.52 + (u - 0.5) * 0.24);
          const vv = mix(0.84, 0.97, v);
          return surf(angle, vv, width * 0.036 + lift);
        },
        width * 0.022,
        false,
      );
      addPiece(strap, colors.edge, detailM * 0.72);
    }
    // 3. Real 3D thick leather warrior belt + RAISED 3D GOLD BUCKLE WITH INNER LEATHER LOOP!
    addWaistSash3D(0.485, 0.095, colors.edge, undefined, 0.042);
    const buckle = new THREE.BoxGeometry(width * 0.21, height * 0.098, width * 0.055);
    const bc = surf(0, 0.485, width * 0.068);
    buckle.translate(bc.x, bc.y, bc.z);
    addPiece(buckle, colors.trim, detailM * 0.78);
    const buckleInner = new THREE.BoxGeometry(width * 0.105, height * 0.052, width * 0.024);
    const bi = surf(0, 0.485, width * 0.096);
    buckleInner.translate(bi.x, bi.y, bi.z);
    addPiece(buckleInner, colors.edge, detailM * 0.52);
  } else if (role === 'sarada') {
    // 1. Real 3D draped peacock-teal saree PALLU sweeping across chest & flowing down her back with zari trim!
    addDiagonalShawl3D(1, 0.180, colors.drape, colors.trim, true);
    if (colors.plainCloth) {
      addWaistSash3D(0.515, 0.044, colors.drape, undefined, 0.022);
    } else {
      // 2. Real 3D gold South Indian necklace (kasulaperu) framed cleanly ABOVE/OVER her collar & pallu!
      addNecklaceCord3D(0.40, 0.805, 0.100, width * 0.060, '#EBC066');
      for (let i = -3; i <= 3; i++) {
        const ang = i * 0.130;
        const bv = 0.805 + Math.pow(Math.abs(i) / 3, 1.75) * 0.100;
        addBead3D(ang, bv, width * 0.068, width * 0.023, width * 0.023, width * 0.019, '#F5CE6E');
      }
      // 3. Real 3D gold waist belt (oddiyanam) separating her fitted blouse from her flared pleated saree skirt!
      addWaistSash3D(0.515, 0.062, colors.trim, colors.base, 0.032);
      addBead3D(0, 0.510, width * 0.058, width * 0.046, width * 0.038, width * 0.024, '#C4223B');
    }
  } else {
    // Thief / Villager: Beloved reference earthy rust-brown tunic — clean neckline + 3D folded chest wrap & knotted belt!
    const wrapFold = buildClothStrip3D(
      26,
      16,
      (u, v, lift) => {
        const angle = mix(-0.18, 1.24, u);
        const topV = mix(0.87, 0.55, u);
        const vv = mix(0.51, topV, v);
        return surf(angle, vv, width * 0.020 + lift);
      },
      width * 0.022,
      false,
    );
    addPiece(wrapFold, colors.cut ? colors.drape : '#6C291A', detailM * 0.82);
    // 2. Real 3D rustic cloth waist belt cinching his tunic + simple tied side knot!
    addWaistSash3D(0.500, 0.068, colors.cut ? colors.edge : '#5E2215', undefined, 0.028);
    addWaistKnotTail3D(-0.34, 0.490, colors.cut ? colors.edge : '#5E2215');
  }

  return pieces;
}

type GarmentProps = {
  role: string;
  spec?: {skin?: string; colors?: {primary?: string; drape?: string; trim?: string; border?: string}};
  width: number;
  height: number;
  depth: number;
  lean?: number;
  drop?: number;
  sway?: number;
};

export function VillageClothMaterial({color, map, fabric,sculpt=false}) {
  return <meshStandardMaterial vertexColors={sculpt} color={color} map={map} side={THREE.DoubleSide}
    roughness={fabric === 'silk' && !map ? 0.66 : 0.93} metalness={0}
    emissive={color} emissiveMap={map} emissiveIntensity={0.19} />;
}

export function FreshMythGarment({role, spec, width, height, depth, lean = 0, drop = 0, sway = 0}: GarmentProps) {
  const patternRole: Role = Object.prototype.hasOwnProperty.call(TAILORING, role) ? (role as Role) : 'thief';
  const custom = spec?.colors;
  const garment = spec?.garment;   // village cast: direct palette override {base, drape, trim, edge, lower} + flags (8 Dec 2026)
  const skin = spec?.skin ?? '#D89F6E';

  const colors = useMemo(() => {
    const palette = FRESH_GARMENT_COLORS[patternRole];
    if (garment) return {...palette, ...garment};
    if (role === patternRole || !custom) return palette;
    return {
      base: custom.primary ?? palette.base,
      lower: custom.primary ?? palette.lower,
      drape: custom.drape ?? palette.drape,
      trim: custom.trim ?? palette.trim,
      edge: custom.border ?? palette.edge,
    };
  }, [role, patternRole, custom, garment]);

  const pieces = useMemo(
    () => buildLayeredClothing(patternRole, colors, skin, width, height, drop > 0 ? lean : 0, drop > 0 ? sway : 0, drop),
    [patternRole, colors, skin, width, height, drop > 0 ? lean : 0, drop > 0 ? sway : 0, drop],
  );

  useEffect(
    () => () =>
      pieces.forEach(({geometry, hull}) => {
        geometry.dispose();
        hull?.dispose();
      }),
    [pieces],
  );

  return (
    <group>
      {pieces.map(({geometry, hull, color, map}, idx) => (
        <group key={idx}>
          <mesh geometry={geometry} castShadow receiveShadow>
            {colors.cut ? <VillageClothMaterial sculpt={!!geometry.attributes.color} color={color} map={map} fabric={colors.fabric} />
              : <meshToonMaterial color={color} map={map} side={THREE.DoubleSide} gradientMap={ROBE_TOON_RAMP} />}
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
