// @ts-nocheck
// Grass-shop tunnel heist (Telugu Short, 7 Dec 2026): the 7-person cast on the v4 modern rig
// (src/panic_modern_test). Everything here plugs into the rig's slots, so the Panic Lab cast is unchanged.
// Every person wears job traits (user rule 1 Dec 2026) and has their own face (panic-lab-character-design §6).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {MODERN_CAST, TOP_PAINT_EXT, TORSO_3D_EXT, PROP_EXT} from '../panic_modern_test/ModernPerson';
import {MODERN_PROFILES, HEADWEAR_EXT, WRAP_PAINT_EXT, HEAD_TOON_RAMP} from '../panic_modern_test/ModernHead';

const INK = '#0A0807';
const TAU = Math.PI * 2;
const toon = (c) => <meshToonMaterial color={c} gradientMap={HEAD_TOON_RAMP} />;
const inkMat = <meshBasicMaterial color={INK} side={THREE.BackSide} toneMapped={false} />;
// mesh + inverted-hull outline
const IM = ({children, col, o = 1.08, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1], map = null}) => (
  <group position={p} rotation={r} scale={s}>
    <mesh castShadow>{children}{map ? <meshToonMaterial map={map} gradientMap={HEAD_TOON_RAMP} /> : toon(col)}</mesh>
    <mesh scale={[o, o, o]}>{children}{inkMat}</mesh>
  </group>
);
const TX = {};
const tex = (key, w, h, draw) => {
  if (TX[key]) return TX[key];
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
  return (TX[key] = t);
};

// ------------------------------------------------------------------ the cast (bodies + outfits)
const base = {belly: 0, tucked: false, beltCol: null, watch: null, tieCol: null, outerCol: null};
Object.assign(MODERN_CAST, {
  boss: {...base, label: 'Gang Leader', sub: 'Flat cap · leather jacket · street map', seed: 0.4,
    headD: 0.455, torsoW: 0.395, torsoH: 0.55, legH: 0.52, skin: '#C68A5A',
    topStyle: 'dress_shirt', shirtCol: '#E9DCC4', shirtDark: '#D4C4A6', tucked: true, beltCol: '#2A1C14',
    sleeveType: 'long_suit', sleeveCol: '#6A3F26', cuffCol: '#E9DCC4',
    outerType: 'blazer', outerCol: '#6A3F26', watch: '#C9A44A',
    pantsCol: '#3A3530', pantStyle: 'slacks', shoeType: 'boot', shoeCol: '#2B1C14'},
  digger_big: {...base, label: 'Digger (big)', sub: 'Hard hat + lamp · dirty vest · shovel', seed: 2.3,
    headD: 0.485, torsoW: 0.475, torsoH: 0.52, legH: 0.43, skin: '#B9784A', belly: 0.055,
    topStyle: 'tee_dirty', shirtCol: '#9AA0A6', shirtDark: '#7C8288',
    sleeveType: 'short', sleeveCol: '#9AA0A6', cuffCol: '#7C8288',
    pantsCol: '#6B5338', pantStyle: 'cargo', shoeType: 'boot', shoeCol: '#4A3020'},
  digger_thin: {...base, label: 'Digger (thin)', sub: 'Bandana · denim overalls · sack', seed: 1.1,
    headD: 0.44, torsoW: 0.33, torsoH: 0.53, legH: 0.54, skin: '#E0A878',
    topStyle: 'overalls', shirtCol: '#E07A2E', shirtDark: '#C2621C', bibCol: '#3E6496', bibDark: '#2E4E7A',
    sleeveType: 'short', sleeveCol: '#E07A2E', cuffCol: '#C2621C',
    pantsCol: '#3E6496', pantStyle: 'cuffed_socks', shoeType: 'boot', shoeCol: '#5A3A22'},
  shopman: {...base, label: 'Grass-shop man', sub: 'Green shop apron · yellow polo · grass roll', seed: 2.9,
    headD: 0.45, torsoW: 0.38, torsoH: 0.5, legH: 0.47, skin: '#EAB58A', belly: 0.02,
    topStyle: 'apron', shirtCol: '#F2C84A', shirtDark: '#D8AC30', apronCol: '#3E9A4A', apronDark: '#2C7A38',
    sleeveType: 'short', sleeveCol: '#F2C84A', cuffCol: '#D8AC30',
    pantsCol: '#4A4E58', pantStyle: 'chino', shoeType: 'sneaker', shoeCol: '#F4F1EA'},
  guard: {...base, label: 'Bank guard', sub: 'Peaked cap · uniform · coffee cup', seed: 0.9,
    headD: 0.46, torsoW: 0.41, torsoH: 0.53, legH: 0.48, skin: '#D9A070', belly: 0.04,
    topStyle: 'uniform', shirtCol: '#A9C3DA', shirtDark: '#8AA6C0', patchCol: '#2C3E6A', tucked: true, beltCol: '#1E1A18',
    sleeveType: 'short', sleeveCol: '#A9C3DA', cuffCol: '#8AA6C0', epaulette: '#2C3E6A',
    pantsCol: '#2C3E6A', pantStyle: 'slacks', shoeType: 'leather', shoeCol: '#1A1716'},
  cardealer: {...base, label: 'Car dealer', sub: 'Loud flower shirt · gold chain · shades on head', seed: 1.7,
    headD: 0.465, torsoW: 0.43, torsoH: 0.5, legH: 0.45, skin: '#E3AB7E', belly: 0.08,
    topStyle: 'loud_shirt', shirtCol: '#1E9AA0', shirtDark: '#14797E',
    sleeveType: 'short', sleeveCol: '#1E9AA0', cuffCol: '#14797E', watch: '#E2B456',
    pantsCol: '#E8E0CC', pantStyle: 'chino', shoeType: 'leather', shoeCol: '#7A4A2A'},
  cop: {...base, label: 'Police officer', sub: 'Police cap · navy uniform + tie · notebook', seed: 2.6,
    headD: 0.455, torsoW: 0.40, torsoH: 0.55, legH: 0.51, skin: '#B07448',
    topStyle: 'uniform', shirtCol: '#2E3F66', shirtDark: '#22304F', patchCol: '#E2B456', tucked: true, beltCol: '#141210', badgeGold: true,
    sleeveType: 'long_suit', sleeveCol: '#2E3F66', cuffCol: '#22304F', epaulette: '#1A2440', tieCol: '#141A2C',
    pantsCol: '#1F2A44', pantStyle: 'slacks', shoeType: 'leather', shoeCol: '#121010'},
});

// ------------------------------------------------------------------ faces: any two differ in 3+ of size/shape/gap/lid/pupil/mouth
const P0 = {glasses: null, mustache: null, beard: null, freckles: false, bandage: false, tiredLines: false, lashes: false};
Object.assign(MODERN_PROFILES, {
  boss: {...P0, hair: 'under_cap', hairCol: '#1E1612', brow: '#120C0A', iris: '#3A2A20', beard: 'stubble', mustache: 'trim',
    eyeScale: 0.74, eyeShape: [1.08, 0.74], eyeGap: 0.94, restLid: 0.22, pupil: 'dot', mouthY: -0.42, mouthW: 0.9,
    browStyle: 'thick', headwear: 'flat_cap'},
  digger_big: {...P0, hair: 'under_cap', hairCol: '#20160F', brow: '#140D09', iris: '#4A3020', beard: 'stubble',
    eyeScale: 0.62, eyeShape: [1.0, 1.0], eyeGap: 1.18, restLid: 0.08, pupil: 'dot', mouthY: -0.37, mouthW: 1.08,
    browStyle: 'thick', headwear: 'hardhat_lamp'},
  digger_thin: {...P0, hair: 'under_cap', hairCol: '#3A2414', brow: '#2A180E', iris: '#5A7A3A', freckles: true,
    eyeScale: 1.06, eyeShape: [0.9, 1.12], eyeGap: 1.06, restLid: 0.0, pupil: 'iris', mouthY: -0.34, mouthW: 0.86,
    browStyle: 'friendly', headwear: 'bandana'},
  shopman: {...P0, hair: 'quiff_wave', hairCol: '#4A2A16', brow: '#2E1A0E', iris: '#6A4A2A',
    eyeScale: 0.9, eyeShape: [1.0, 0.96], eyeGap: 1.0, restLid: 0.06, pupil: 'iris', mouthY: -0.33, mouthW: 1.12,
    browStyle: 'friendly', headwear: 'none'},
  guard: {...P0, hair: 'under_cap', hairCol: '#2A2420', brow: '#1E1814', iris: '#4E3A2C', mustache: 'trim', tiredLines: true,
    eyeScale: 0.78, eyeShape: [1.0, 0.86], eyeGap: 1.0, restLid: 0.30, pupil: 'iris', mouthY: -0.42, mouthW: 0.86,
    browStyle: 'bushy_grey', headwear: 'guard_cap'},
  cardealer: {...P0, hair: 'balding_tufts', hairCol: '#2A1C16', brow: '#1E140E', iris: '#5A4030',
    eyeScale: 0.82, eyeShape: [1.1, 0.9], eyeGap: 0.92, restLid: 0.04, pupil: 'iris', mouthY: -0.36, mouthW: 1.14,
    browStyle: 'jovial', headwear: 'shades_top'},
  cop: {...P0, hair: 'under_cap', hairCol: '#14100E', brow: '#0E0A08', iris: '#3A2618',
    eyeScale: 0.7, eyeShape: [1.0, 0.82], eyeGap: 1.02, restLid: 0.14, pupil: 'dot', mouthY: -0.38, mouthW: 0.82,
    browStyle: 'thick', headwear: 'police_cap'},
});
export const HEIST_ROLES = ['boss', 'digger_big', 'digger_thin', 'shopman', 'guard', 'cardealer', 'cop'];

// stubble: a soft dotted shadow on the jaw (painted on the 360 wrap)
WRAP_PAINT_EXT['beard:stubble'] = (c, profile, {uv}) => {
  let s = 7;
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  c.fillStyle = 'rgba(40, 26, 18, 0.28)';
  for (let k = 0; k < 900; k++) {
    const u = 0.5 + (r() - 0.5) * 0.56, v = 0.10 + r() * 0.24;
    const front = Math.abs(u - 0.5);
    if (v > 0.30 - front * 0.25 || (front < 0.07 && v > 0.27)) continue;
    const [x, y] = uv(u, v); c.beginPath(); c.arc(x, y, 2.2, 0, TAU); c.fill();
  }
};

// ------------------------------------------------------------------ headwear (head-local units: skull radius 0.5, face +z)
const capDome = (r, frac) => <sphereGeometry args={[r, 32, 18, 0, TAU, 0, Math.PI * frac]} />;
HEADWEAR_EXT.flat_cap = () => {
  const tw = tex('tweed', 256, 256, (g, W) => {
    g.fillStyle = '#7A6448'; g.fillRect(0, 0, W, W);
    for (let y = 0; y < W; y += 8) for (let x = 0; x < W; x += 16) {
      g.strokeStyle = (y / 8) % 2 ? 'rgba(40,28,18,0.35)' : 'rgba(200,176,140,0.28)'; g.lineWidth = 2;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + 8, y + 8); g.moveTo(x + 8, y + 8); g.lineTo(x + 16, y); g.stroke();
    }
  });
  return (
    <group position={[0, 0.17, 0.0]} rotation={[-0.16, 0, 0.04]}>
      <IM col="#7A6448" map={tw} s={[1.06, 0.62, 1.12]} o={1.07}>{capDome(0.52, 0.5)}</IM>
      <IM col="#5E4A34" p={[0, 0.04, 0.47]} r={[0.32, 0, 0]} s={[0.34, 0.03, 0.2]} o={1.25}><cylinderGeometry args={[1, 1, 1, 24, 1, false, -Math.PI / 2, Math.PI]} /></IM>
      <IM col="#5E4A34" p={[0, 0.33, 0.06]} o={1.3}><sphereGeometry args={[0.035, 10, 8]} /></IM>
    </group>
  );
};
HEADWEAR_EXT.hardhat_lamp = () => (
  <group position={[0, 0.25, -0.02]} rotation={[-0.12, 0, 0]}>
    <IM col="#F2C230" s={[1.0, 0.9, 1.06]} o={1.06}>{capDome(0.53, 0.5)}</IM>
    <IM col="#E6B020" p={[0, 0.0, 0.02]} s={[1, 1, 1.12]} o={1.07}><cylinderGeometry args={[0.6, 0.62, 0.035, 36]} /></IM>
    <IM col="#E6B020" p={[0, 0.44, 0]} s={[0.09, 0.05, 0.74]} o={1.25}><sphereGeometry args={[0.5, 16, 10]} /></IM>
    {/* head lamp on the front */}
    <group position={[0, 0.20, 0.5]} rotation={[0.3, 0, 0]}>
      <IM col="#2A2C30" r={[Math.PI / 2, 0, 0]} o={1.2}><cylinderGeometry args={[0.075, 0.085, 0.1, 18]} /></IM>
      <mesh position={[0, 0, 0.052]}><circleGeometry args={[0.062, 20]} /><meshBasicMaterial color="#FFF4C2" toneMapped={false} /></mesh>
    </group>
  </group>
);
HEADWEAR_EXT.bandana = () => {
  const dots = tex('bandana', 256, 256, (g, W) => {
    g.fillStyle = '#C8352E'; g.fillRect(0, 0, W, W); g.fillStyle = '#F6EEE2';
    for (let y = 10; y < W; y += 32) for (let x = (y / 32) % 2 ? 26 : 10; x < W; x += 32) { g.beginPath(); g.arc(x, y, 4.5, 0, TAU); g.fill(); }
  });
  return (
    <group position={[0, 0.13, -0.01]} rotation={[-0.1, 0, 0]}>
      <IM col="#C8352E" map={dots} s={[1.05, 0.92, 1.06]} o={1.05}>{capDome(0.52, 0.47)}</IM>
      <IM col="#B02C26" p={[0, 0.12, -0.5]} o={1.2}><sphereGeometry args={[0.07, 12, 10]} /></IM>
      {[-1, 1].map((s) => <IM key={s} col="#B02C26" p={[s * 0.07, 0.02, -0.54]} r={[0.4, 0, s * 0.5]} o={1.2}><boxGeometry args={[0.06, 0.2, 0.025]} /></IM>)}
    </group>
  );
};
const peaked = (crownCol, bandCol, bandMap, badgeCol) => (
  <group position={[0, 0.31, -0.02]} rotation={[-0.14, 0, 0]}>
    <IM col={bandCol} map={bandMap} p={[0, 0.03, 0]} o={1.06}><cylinderGeometry args={[0.5, 0.49, 0.15, 36]} /></IM>
    <IM col={crownCol} p={[0, 0.15, 0.0]} s={[1, 1, 1.06]} o={1.06}><cylinderGeometry args={[0.6, 0.51, 0.11, 36]} /></IM>
    <mesh position={[0, 0.206, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[1, 1.06, 1]}><circleGeometry args={[0.6, 36]} />{toon(crownCol)}</mesh>
    {/* glossy black visor */}
    <IM col="#16181C" p={[0, -0.03, 0.38]} r={[0.32, 0, 0]} s={[0.4, 0.028, 0.3]} o={1.3}><cylinderGeometry args={[1, 1, 1, 24, 1, false, -Math.PI / 2, Math.PI]} /></IM>
    <IM col={badgeCol} p={[0, 0.07, 0.505]} o={1.3}><cylinderGeometry args={[0.055, 0.055, 0.02, 6]} /></IM>
  </group>
);
HEADWEAR_EXT.guard_cap = () => peaked('#5A6E8A', '#2C3E6A', null, '#D8DCE2');
HEADWEAR_EXT.police_cap = () => {
  const chk = tex('police_chk', 256, 64, (g, W, H) => {
    for (let y = 0; y < 2; y++) for (let x = 0; x < 16; x++) { g.fillStyle = (x + y) % 2 ? '#F4F4F0' : '#1E3A8A'; g.fillRect(x * 16, y * 32, 16, 32); }
  });
  chk.repeat.set(3, 1);
  return peaked('#1F2A44', '#ffffff', chk, '#E2B456');
};
HEADWEAR_EXT.shades_top = () => (
  <group position={[0, 0.45, 0.27]} rotation={[-1.0, 0, 0]}>
    {[-1, 1].map((s) => <IM key={s} col="#18191E" p={[s * 0.14, 0, 0]} s={[1, 0.72, 0.2]} o={1.18}><sphereGeometry args={[0.11, 18, 12]} /></IM>)}
    <IM col="#C9A44A" o={1.3}><boxGeometry args={[0.08, 0.02, 0.02]} /></IM>
  </group>
);

// ------------------------------------------------------------------ outfits (shirt canvas: u around the body, front u 0.5; v up)
const neckScoop = (c, cfg, {px, py, LW}) => {
  c.fillStyle = cfg.skin; c.beginPath(); c.ellipse(px(0.5), py(0.965), px(0.09), py(0.83) - py(0.965), 0, 0, Math.PI); c.fill();
  c.strokeStyle = INK; c.lineWidth = LW; c.stroke();
};
const collar = (c, col, {px, py, LW}, open = 0.835) => {
  c.fillStyle = '#00000000';
  for (const s of [-1, 1]) {
    c.fillStyle = col; c.strokeStyle = INK; c.lineWidth = LW * 0.9; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(px(0.5 + s * 0.004), py(open + 0.01)); c.lineTo(px(0.5 + s * 0.09), py(open - 0.07));
    c.lineTo(px(0.5 + s * 0.118), py(0.885)); c.lineTo(px(0.5 + s * 0.068), py(0.975)); c.closePath(); c.fill(); c.stroke();
  }
};
const vNeck = (c, cfg, {px, py, LW}, bottom = 0.835) => {
  c.fillStyle = cfg.skin; c.beginPath(); c.moveTo(px(0.438), py(0.99)); c.lineTo(px(0.562), py(0.99)); c.lineTo(px(0.5), py(bottom)); c.closePath();
  c.fill(); c.strokeStyle = INK; c.lineWidth = LW; c.stroke();
};
TOP_PAINT_EXT.tee_dirty = (c, cfg, h) => {
  neckScoop(c, cfg, h);
  let s = 3; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let k = 0; k < 26; k++) {   // dirt smudges from the tunnel
    const x = h.px(r()), y = h.py(h.waistV + r() * (0.9 - h.waistV)), rr = 14 + r() * 34;
    const g = c.createRadialGradient(x, y, 0, x, y, rr); g.addColorStop(0, 'rgba(110,78,48,0.55)'); g.addColorStop(1, 'rgba(110,78,48,0)');
    c.fillStyle = g; c.fillRect(x - rr, y - rr, rr * 2, rr * 2);
  }
};
TOP_PAINT_EXT.overalls = (c, cfg, {px, py, W, LW, waistV}) => {
  neckScoop(c, cfg, {px, py, LW});
  c.fillStyle = cfg.bibCol; c.fillRect(0, py(0.40), W, py(0) - py(0.40));   // trouser body up to the waist-band
  c.strokeStyle = INK; c.lineWidth = LW; c.beginPath(); c.moveTo(0, py(0.40)); c.lineTo(W, py(0.40)); c.stroke();
  // bib + straps (front and crossing on the back)
  c.fillStyle = cfg.bibCol; c.beginPath(); c.moveTo(px(0.405), py(0.40)); c.lineTo(px(0.405), py(0.74)); c.lineTo(px(0.595), py(0.74)); c.lineTo(px(0.595), py(0.40)); c.closePath(); c.fill(); c.stroke();
  for (const [a, b] of [[0.415, 0.10], [0.585, 0.90]]) {
    c.beginPath(); c.moveTo(px(a - 0.018), py(0.74)); c.lineTo(px(a - 0.018), py(1)); c.lineTo(px(a + 0.018), py(1)); c.lineTo(px(a + 0.018), py(0.74)); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(px(b - 0.02), py(1)); c.lineTo(px(0.5 + (b - 0.5) * 0.2 - 0.02 + (b < 0.5 ? 0.05 : -0.05)), py(0.42)); c.lineWidth = LW * 3.6; c.strokeStyle = cfg.bibCol; c.stroke(); c.lineWidth = LW; c.strokeStyle = INK;
  }
  c.fillStyle = cfg.bibDark; c.fillRect(px(0.455), py(0.66), px(0.09), py(0.52) - py(0.66)); c.strokeRect(px(0.455), py(0.66), px(0.09), py(0.52) - py(0.66));
  c.fillStyle = '#E2B456'; for (const u of [0.415, 0.585]) { c.beginPath(); c.arc(px(u), py(0.72), 11, 0, TAU); c.fill(); c.stroke(); }
  c.setLineDash([10, 8]); c.strokeStyle = '#E8C46A'; c.lineWidth = 4;   // contrast stitching
  c.strokeRect(px(0.415), py(0.73), px(0.17), py(0.41) - py(0.73)); c.setLineDash([]);
  let s = 5; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let k = 0; k < 14; k++) { const x = px(0.3 + r() * 0.4), y = py(0.05 + r() * 0.35), rr = 16 + r() * 26;
    const g = c.createRadialGradient(x, y, 0, x, y, rr); g.addColorStop(0, 'rgba(120,86,52,0.5)'); g.addColorStop(1, 'rgba(120,86,52,0)'); c.fillStyle = g; c.fillRect(x - rr, y - rr, rr * 2, rr * 2); }
};
TOP_PAINT_EXT.apron = (c, cfg, {px, py, LW}) => {
  vNeck(c, cfg, {px, py, LW}, 0.86); collar(c, cfg.shirtCol, {px, py, LW}, 0.86);
  // polo buttons
  c.fillStyle = '#F6F0E2'; for (const v of [0.80, 0.74]) { c.beginPath(); c.arc(px(0.5), py(v), 7, 0, TAU); c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); }
  // green apron: bib from the chest down over the pelvis, neck strap
  c.fillStyle = cfg.apronCol; c.strokeStyle = INK; c.lineWidth = LW;
  c.beginPath(); c.moveTo(px(0.43), py(0.70)); c.lineTo(px(0.57), py(0.70)); c.lineTo(px(0.60), py(0.40)); c.lineTo(px(0.63), py(0.02));
  c.lineTo(px(0.37), py(0.02)); c.lineTo(px(0.40), py(0.40)); c.closePath(); c.fill(); c.stroke();
  for (const s of [-1, 1]) { c.beginPath(); c.moveTo(px(0.5 + s * 0.07), py(0.70)); c.lineTo(px(0.5 + s * 0.06), py(1)); c.lineWidth = LW * 2.6; c.strokeStyle = cfg.apronCol; c.stroke(); }
  c.lineWidth = LW; c.strokeStyle = INK;
  c.beginPath(); c.moveTo(0, py(0.42)); c.lineTo(px(0.40), py(0.42)); c.moveTo(px(0.60), py(0.42)); c.lineTo(px(1), py(0.42)); c.lineWidth = LW * 2.2; c.strokeStyle = cfg.apronDark; c.stroke();
  // logo: a tuft of grass blades in a white circle
  c.lineWidth = LW; c.fillStyle = '#F6F2E6'; c.strokeStyle = INK; c.beginPath(); c.arc(px(0.5), py(0.56), 34, 0, TAU); c.fill(); c.stroke();
  c.strokeStyle = cfg.apronCol; c.lineWidth = 7; c.lineCap = 'round';
  for (const [dx, h, bend] of [[-16, 30, -10], [-6, 38, -4], [4, 40, 4], [14, 32, 10]]) { c.beginPath(); c.moveTo(px(0.5) + dx, py(0.56) + 18); c.quadraticCurveTo(px(0.5) + dx, py(0.56) - h * 0.4, px(0.5) + dx + bend, py(0.56) + 18 - h); c.stroke(); }
  // front pocket
  c.lineCap = 'butt'; c.fillStyle = cfg.apronDark; c.strokeStyle = INK; c.lineWidth = LW * 0.8; c.fillRect(px(0.44), py(0.30), px(0.12), py(0.18) - py(0.30)); c.strokeRect(px(0.44), py(0.30), px(0.12), py(0.18) - py(0.30));
};
TOP_PAINT_EXT.uniform = (c, cfg, h) => {
  const {px, py, LW, waistV} = h;
  if (cfg.tieCol) { vNeck(c, cfg, h); c.fillStyle = cfg.shirtCol; c.beginPath(); c.moveTo(px(0.46), py(0.99)); c.lineTo(px(0.54), py(0.99)); c.lineTo(px(0.5), py(0.86)); c.closePath(); c.fill(); }
  else vNeck(c, cfg, h);
  collar(c, cfg.shirtCol, h);
  c.fillStyle = cfg.shirtDark; c.fillRect(px(0.486), py(0.82), px(0.028), py(waistV) - py(0.82));
  c.strokeStyle = INK; c.lineWidth = LW * 0.6; c.strokeRect(px(0.486), py(0.82), px(0.028), py(waistV) - py(0.82));
  for (const u of [0.41, 0.59]) {   // chest pockets with flaps
    c.fillStyle = cfg.shirtDark; c.lineWidth = LW * 0.75;
    c.fillRect(px(u - 0.04), py(0.70), px(0.08), py(0.56) - py(0.70)); c.strokeRect(px(u - 0.04), py(0.70), px(0.08), py(0.56) - py(0.70));
    c.beginPath(); c.moveTo(px(u - 0.042), py(0.70)); c.lineTo(px(u + 0.042), py(0.70)); c.lineTo(px(u + 0.042), py(0.665)); c.lineTo(px(u), py(0.65)); c.lineTo(px(u - 0.042), py(0.665)); c.closePath(); c.fill(); c.stroke();
  }
  // shoulder patches on the sides of the canvas (upper arms meet the torso at u 0.25 / 0.75)
  for (const u of [0.25, 0.75]) { c.fillStyle = cfg.patchCol; c.beginPath(); c.arc(px(u), py(0.86), 22, 0, TAU); c.fill(); c.lineWidth = 4; c.stroke(); }
  // name tag under the right pocket
  c.fillStyle = '#F2F0EA'; c.fillRect(px(0.565), py(0.53), px(0.05), py(0.505) - py(0.53)); c.lineWidth = 3; c.strokeRect(px(0.565), py(0.53), px(0.05), py(0.505) - py(0.53));
};
TOP_PAINT_EXT.loud_shirt = (c, cfg, {px, py, W, LW, waistV}) => {
  let s = 11; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let k = 0; k < 70; k++) {   // hibiscus flowers + leaves
    const x = r() * W, y = py(waistV + 0.02 + r() * (0.98 - waistV)), R = 18 + r() * 14;
    c.fillStyle = '#2E7D4A'; c.beginPath(); c.ellipse(x + R, y + R * 0.4, R * 0.9, R * 0.35, 0.6, 0, TAU); c.fill();
    c.fillStyle = k % 3 ? '#F2667A' : '#F6C94A';
    for (let p = 0; p < 5; p++) { const a = (p / 5) * TAU + k; c.beginPath(); c.ellipse(x + Math.cos(a) * R * 0.55, y + Math.sin(a) * R * 0.55, R * 0.5, R * 0.32, a, 0, TAU); c.fill(); }
    c.fillStyle = '#FFF0C0'; c.beginPath(); c.arc(x, y, R * 0.18, 0, TAU); c.fill();
  }
  vNeck(c, cfg, {px, py, LW}, 0.74); collar(c, cfg.shirtCol, {px, py, LW}, 0.76);
  c.strokeStyle = '#E8BE5E'; c.lineWidth = 9;   // gold chain
  c.beginPath(); c.ellipse(px(0.5), py(0.97), px(0.055), py(0.80) - py(0.97), 0, 0.12 * Math.PI, 0.88 * Math.PI); c.stroke();
  c.strokeStyle = INK; c.lineWidth = LW * 0.6; c.beginPath(); c.moveTo(px(0.5), py(0.74)); c.lineTo(px(0.5), py(waistV)); c.stroke();
};
// 3D: buttons and epaulettes / badge
TORSO_3D_EXT.uniform = ({addButton, add, surf, width, cfg, detailM}) => {
  for (const bv of [0.72, 0.58, 0.44, 0.31]) addButton(0, bv, width * 0.024, width * 0.02, cfg.badgeGold ? '#E2B456' : '#F4F0E8');
  for (const s of [-1, 1]) {   // epaulettes along the shoulder tops
    const g = new THREE.BoxGeometry(width * 0.34, width * 0.03, width * 0.13);
    const p = surf(s * 1.18, 0.985, width * 0.02); g.rotateY(s * 0.25); g.translate(p.x * 0.92, p.y + width * 0.015, p.z * 0.35);
    add(g, cfg.epaulette, detailM * 0.6);
  }
  const b = new THREE.CylinderGeometry(width * 0.065, width * 0.065, width * 0.025, 6); b.rotateX(Math.PI / 2);   // badge over the left pocket
  const bp = surf(-0.42, 0.72, width * 0.04); b.translate(bp.x, bp.y, bp.z); add(b, cfg.badgeGold ? '#E8C25A' : '#D8DCE2', detailM * 0.6);
};
TORSO_3D_EXT.loud_shirt = ({addButton, width}) => { for (const bv of [0.62, 0.48, 0.34]) addButton(0, bv, width * 0.024, width * 0.019, '#F4F0E8'); };
TORSO_3D_EXT.overalls = ({addButton, width}) => { for (const s of [-1, 1]) addButton(s * 0.30, 0.36, width * 0.03, width * 0.026, '#C9A44A'); };

// ------------------------------------------------------------------ hand props
const P = ({quat, children}) => <group quaternion={quat}>{children}</group>;
PROP_EXT.shovel = ({quat}) => (
  <P quat={quat}>
    <group position={[0, 0.16, 0.02]}>
      <IM col="#9A6A3A" o={1.25}><cylinderGeometry args={[0.018, 0.018, 0.95, 10]} /></IM>
      <IM col="#2A2A2E" p={[0, -0.5, 0]} o={1.2}><boxGeometry args={[0.12, 0.03, 0.03]} /></IM>
      <IM col="#8C9298" p={[0, 0.56, 0]} r={[Math.PI, 0, 0]} s={[1, 1, 0.25]} o={1.12}><cylinderGeometry args={[0.13, 0.09, 0.22, 16, 1, false, 0, Math.PI]} /></IM>
    </group>
  </P>
);
PROP_EXT.sack = () => {
  const bur = tex('burlap', 128, 128, (g, W) => { g.fillStyle = '#B8935E'; g.fillRect(0, 0, W, W);
    for (let i = 0; i < W; i += 6) { g.strokeStyle = 'rgba(90,62,30,0.35)'; g.lineWidth = 2; g.beginPath(); g.moveTo(i, 0); g.lineTo(i, W); g.moveTo(0, i); g.lineTo(W, i); g.stroke(); } });
  return (
    <group position={[0, -0.22, 0.03]}>
      <IM col="#B8935E" map={bur} s={[1, 1.15, 0.8]} o={1.07}><sphereGeometry args={[0.17, 18, 14]} /></IM>
      <IM col="#A07E4C" p={[0, 0.19, 0]} o={1.15}><cylinderGeometry args={[0.03, 0.06, 0.07, 10]} /></IM>
    </group>
  );
};
PROP_EXT.map = ({quat}) => (
  <P quat={quat}><group position={[0, 0.03, 0.04]} rotation={[0, 0, Math.PI / 2]}>
    <IM col="#EEE3C6" o={1.12}><cylinderGeometry args={[0.035, 0.035, 0.34, 14]} /></IM>
    <IM col="#C04A3A" o={1.1}><cylinderGeometry args={[0.037, 0.037, 0.03, 14]} /></IM>
  </group></P>
);
PROP_EXT.coffee = () => (
  <group position={[0, 0.06, 0.05]}>
    <IM col="#F4F0E6" o={1.12}><cylinderGeometry args={[0.05, 0.04, 0.12, 16]} /></IM>
    <IM col="#C0402E" p={[0, 0.0, 0]} o={1.03}><cylinderGeometry args={[0.051, 0.046, 0.04, 16]} /></IM>
    <IM col="#5A3A28" p={[0, 0.066, 0]} o={1.1}><cylinderGeometry args={[0.054, 0.054, 0.016, 16]} /></IM>
  </group>
);
PROP_EXT.notebook = ({quat}) => (
  <P quat={quat}><group position={[0, 0.06, 0.03]} rotation={[-0.3, 0, 0]}>
    <IM col="#22303E" o={1.1}><boxGeometry args={[0.10, 0.14, 0.018]} /></IM>
    <mesh position={[0, -0.004, 0.0105]}><planeGeometry args={[0.085, 0.115]} /><meshBasicMaterial color="#F4F0E4" toneMapped={false} /></mesh>
  </group></P>
);
const turf = () => tex('turf', 256, 256, (g, W) => { g.fillStyle = '#4FAE52'; g.fillRect(0, 0, W, W);
  for (let i = 0; i < 900; i++) { const x = (i * 37) % W, y = (i * 91) % W; g.strokeStyle = i % 2 ? '#3E9442' : '#6CC86A'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 2, y - 9); g.stroke(); } });
PROP_EXT.grass_roll = () => (
  <group position={[0.06, 0.16, 0.06]} rotation={[0.15, 0, -0.35]}>
    <IM col="#4FAE52" map={turf()} o={1.06}><cylinderGeometry args={[0.10, 0.10, 0.62, 20]} /></IM>
    {[-1, 1].map((s) => <mesh key={s} position={[0, s * 0.312, 0]} rotation={[s * Math.PI / 2, 0, 0]}><ringGeometry args={[0.02, 0.1, 20]} /><meshBasicMaterial color="#2F7A34" side={THREE.DoubleSide} toneMapped={false} /></mesh>)}
  </group>
);
PROP_EXT.cash = ({quat}) => (
  <P quat={quat}><group position={[0, 0.05, 0.04]}>
    <IM col="#8DB898" o={1.1}><boxGeometry args={[0.16, 0.05, 0.08]} /></IM>
    <mesh position={[0, 0, 0]}><boxGeometry args={[0.04, 0.054, 0.084]} /><meshBasicMaterial color="#F2E8CE" toneMapped={false} /></mesh>
  </group></P>
);
// storyboard props (7 Dec 2026): sledgehammer (shot 22), magnifier (29), cash bag (34), handcuffs (42), phone uses the rig's own 'phone'
PROP_EXT.sledgehammer = ({quat}) => (
  <P quat={quat}><group position={[0, 0.3, 0.02]}>
    <IM col="#9A6A3A" o={1.25}><cylinderGeometry args={[0.02, 0.02, 0.85, 10]} /></IM>
    <IM col="#4A4E52" p={[0, 0.46, 0]} r={[0, 0, Math.PI / 2]} o={1.08}><cylinderGeometry args={[0.065, 0.065, 0.3, 14]} /></IM>
  </group></P>
);
PROP_EXT.magnifier = ({quat}) => (
  <P quat={quat}><group position={[0, 0.1, 0.03]}>
    <IM col="#2A2A2E" o={1.2}><cylinderGeometry args={[0.014, 0.016, 0.14, 10]} /></IM>
    <IM col="#C9A24A" p={[0, 0.13, 0]} r={[Math.PI / 2, 0, 0]} o={1.06}><torusGeometry args={[0.07, 0.012, 8, 24]} /></IM>
    <mesh position={[0, 0.13, 0]} rotation={[Math.PI / 2, 0, 0]}><circleGeometry args={[0.065, 24]} /><meshPhysicalMaterial color="#DDEEFF" transparent opacity={0.35} roughness={0.05} side={THREE.DoubleSide} /></mesh>
  </group></P>
);
PROP_EXT.cash_bag = () => (
  <group position={[0, -0.2, 0.02]}>
    <IM col="#1E2A3A" o={1.06} s={[1.5, 0.8, 0.8]}><sphereGeometry args={[0.14, 18, 12]} /></IM>
    {[-0.08, 0, 0.08].map((x, i) => <IM key={i} col="#8DB898" p={[x, 0.1, 0]} r={[0, 0, (i - 1) * 0.3]} o={1.1}><boxGeometry args={[0.12, 0.05, 0.06]} /></IM>)}
  </group>
);
PROP_EXT.cuffs = () => (
  <group position={[0, -0.02, 0.05]}>
    {[-0.05, 0.05].map((x) => <IM key={x} col="#B8BEC2" p={[x, 0, 0]} r={[0, Math.PI / 2, 0]} o={1.15}><torusGeometry args={[0.045, 0.01, 8, 20]} /></IM>)}
  </group>
);
