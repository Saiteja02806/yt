// @ts-nocheck
// Fake-cop "bomb under the car" robbery (Telugu Short, cast designed 8 Dec 2026) on the v4 modern rig.
// 6 roles; every pair differs in 4+ of build / headwear-hair / eyes / costume / colour / head shape, and each
// wears 1-3 job traits a normal viewer reads at a glance (user rule 1 Dec 2026). Design: ideas/hidden-hands/fake-cop-bomb-car-telugu.md
import React from 'react';
import * as THREE from 'three';
import '../heist_te/HeistCast';   // reuses its outfit painters (uniform), stubble, props (magnifier, notebook, cash)
import {MODERN_CAST, TOP_PAINT_EXT, TORSO_3D_EXT, PROP_EXT} from '../panic_modern_test/ModernPerson';
import {MODERN_PROFILES, HEADWEAR_EXT, HEAD_TOON_RAMP} from '../panic_modern_test/ModernHead';

const INK = '#0A0807';
const TAU = Math.PI * 2;
const toon = (c) => <meshToonMaterial color={c} gradientMap={HEAD_TOON_RAMP} />;
const inkMat = <meshBasicMaterial color={INK} side={THREE.BackSide} toneMapped={false} />;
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

// ------------------------------------------------------------------ bodies + outfits
const base = {belly: 0, tucked: false, beltCol: null, watch: null, tieCol: null, outerCol: null};
Object.assign(MODERN_CAST, {
  fake_cop: {...base, label: 'Fake Police Rider', sub: 'White helmet + goggles · white cross-belt · red flare', seed: 3.3,
    headD: 0.44, torsoW: 0.355, torsoH: 0.57, legH: 0.56, skin: '#E6B488',
    topStyle: 'cop_tunic', shirtCol: '#2F4C7E', shirtDark: '#243C66', patchCol: '#1A2A4A', tucked: true, beltCol: '#F2F0EA',
    sleeveType: 'long_suit', sleeveCol: '#2F4C7E', cuffCol: '#243C66', epaulette: '#1A2A4A',
    pantsCol: '#1E2A44', pantStyle: 'slacks', shoeType: 'boot', shoeCol: '#121212'},
  driver: {...base, label: 'Bank Driver', sub: 'Silver hair · grey suit + navy tie · car keys', seed: 1.4,
    headD: 0.46, torsoW: 0.40, torsoH: 0.52, legH: 0.48, skin: '#DDA578',
    topStyle: 'dress_shirt', shirtCol: '#F4F1EA', shirtDark: '#E0DBD0', tucked: true, beltCol: '#1C1A18',
    sleeveType: 'long_suit', sleeveCol: '#6E737A', cuffCol: '#F4F1EA',
    outerType: 'blazer', outerCol: '#6E737A', tieCol: '#22365C', watch: '#B8BCC2',
    pantsCol: '#3C4048', pantStyle: 'slacks', shoeType: 'leather', shoeCol: '#141212'},
  cashier: {...base, label: 'Senior Cashier', sub: 'Round glasses · maroon vest · steel cash box', seed: 2.1,
    headD: 0.48, torsoW: 0.44, torsoH: 0.46, legH: 0.40, skin: '#EAB890', belly: 0.07,
    topStyle: 'vest_shirt', shirtCol: '#F6F2EA', shirtDark: '#E4DCCE', vestCol: '#7A2A34', tieCol: '#1E2A44',
    tucked: true, beltCol: '#3A2A20', sleeveType: 'long_suit', sleeveCol: '#F6F2EA', cuffCol: '#E4DCCE',
    pantsCol: '#4A4038', pantStyle: 'chino', shoeType: 'leather', shoeCol: '#4A2E1C'},
  clerk: {...base, label: 'Young Clerk', sub: 'Black quiff · red tie · rolled sleeves · ledger', seed: 0.6,
    headD: 0.45, torsoW: 0.34, torsoH: 0.55, legH: 0.55, skin: '#F0C49C',
    topStyle: 'dress_shirt', shirtCol: '#FBFAF6', shirtDark: '#E6E3DA', tucked: true, beltCol: '#2A2420',
    sleeveType: 'rolled', sleeveCol: '#FBFAF6', cuffCol: '#E6E3DA', tieCol: '#C8303A',
    pantsCol: '#2A3550', pantStyle: 'slacks', shoeType: 'leather', shoeCol: '#1A1614'},
  detective: {...base, label: 'Detective', sub: 'Brown fedora · tan trench coat · magnifier', seed: 2.7,
    headD: 0.46, torsoW: 0.42, torsoH: 0.56, legH: 0.50, skin: '#C98C5E',
    topStyle: 'dress_shirt', shirtCol: '#EDE6D6', shirtDark: '#D8CFBC', tucked: true, beltCol: '#2A1C14',
    sleeveType: 'long_suit', sleeveCol: '#B08A56', cuffCol: '#EDE6D6',
    outerType: 'blazer', outerCol: '#B08A56', tieCol: '#5A2A22',
    pantsCol: '#4A4034', pantStyle: 'slacks', shoeType: 'leather', shoeCol: '#3A2416'},
  worker: {...base, label: 'Factory Worker', sub: 'Towel headband · blue work shirt · bonus envelope', seed: 1.9,
    headD: 0.47, torsoW: 0.45, torsoH: 0.50, legH: 0.44, skin: '#C98A58', belly: 0.03,
    topStyle: 'work_shirt', shirtCol: '#3C6EA8', shirtDark: '#2E5A8C',
    sleeveType: 'rolled', sleeveCol: '#3C6EA8', cuffCol: '#2E5A8C',
    pantsCol: '#5A5448', pantStyle: 'cargo', shoeType: 'boot', shoeCol: '#5A3A22'},
});

// ------------------------------------------------------------------ faces: any two differ in 3+ of size/shape/gap/lid/pupil/mouth
const P0 = {glasses: null, mustache: null, beard: null, freckles: false, bandage: false, tiredLines: false, lashes: false};
Object.assign(MODERN_PROFILES, {
  fake_cop: {...P0, hair: 'under_cap', hairCol: '#141010', brow: '#0E0A08', iris: '#2E2018',
    eyeScale: 0.62, eyeShape: [1.16, 0.62], eyeGap: 0.92, restLid: 0.30, pupil: 'dot', mouthY: -0.40, mouthW: 0.80,
    browStyle: 'sly', headwear: 'moto_helmet'},
  driver: {...P0, hair: 'silver_crest', hairCol: '#BDB8B0', brow: '#8A8680', iris: '#4E3A2C', mustache: 'trim', tiredLines: true,
    eyeScale: 0.80, eyeShape: [1.0, 0.86], eyeGap: 1.04, restLid: 0.26, pupil: 'iris', mouthY: -0.42, mouthW: 0.90,
    browStyle: 'bushy_grey', headwear: 'none'},
  cashier: {...P0, hair: 'balding_tufts', hairCol: '#2A2420', brow: '#1E1814', iris: '#4A3426', glasses: 'round',
    eyeScale: 1.0, eyeShape: [1.0, 1.0], eyeGap: 1.0, restLid: 0.04, pupil: 'iris', mouthY: -0.36, mouthW: 1.0,
    browStyle: 'thick', headwear: 'none'},
  clerk: {...P0, hair: 'quiff_wave', hairCol: '#141010', brow: '#0E0A08', iris: '#3E2C20',
    eyeScale: 1.10, eyeShape: [0.9, 1.15], eyeGap: 1.08, restLid: 0.0, pupil: 'iris', mouthY: -0.33, mouthW: 0.84,
    browStyle: 'friendly', headwear: 'none'},
  detective: {...P0, hair: 'under_cap', hairCol: '#2A1C14', brow: '#1A120C', iris: '#3A2A1E', mustache: 'curled', beard: 'stubble',
    eyeScale: 0.70, eyeShape: [1.04, 0.80], eyeGap: 0.98, restLid: 0.18, pupil: 'dot', mouthY: -0.44, mouthW: 0.86,
    browStyle: 'thick', headwear: 'fedora_brown'},
  worker: {...P0, hair: 'under_cap', hairCol: '#1A1410', brow: '#120E0A', iris: '#4A3020',
    eyeScale: 0.76, eyeShape: [1.12, 0.72], eyeGap: 1.12, restLid: 0.12, pupil: 'dot', mouthY: -0.36, mouthW: 1.18,
    browStyle: 'jovial', headwear: 'towel_band'},
});
export const YEN_ROLES = ['fake_cop', 'driver', 'cashier', 'clerk', 'detective', 'worker'];

// ------------------------------------------------------------------ headwear (head-local: skull radius 0.5, face +z)
const dome = (r, frac) => <sphereGeometry args={[r, 32, 18, 0, TAU, 0, Math.PI * frac]} />;
// white police-style motorbike helmet: glossy white dome, black centre stripe, short peak, goggles strapped on the front
HEADWEAR_EXT.moto_helmet = () => (
  <group position={[0, 0.24, -0.02]} rotation={[-0.1, 0, 0]}>
    <IM col="#F4F4F0" s={[1.04, 1.0, 1.08]} o={1.05}>{dome(0.56, 0.52)}</IM>
        {/* gold police badge on the helmet front */}
    <group position={[0, 0.06, 0.6]} rotation={[-0.2, 0, 0]}>
      <IM col="#E2B23A" r={[Math.PI / 2, 0, 0]} o={1.18}><cylinderGeometry args={[0.085, 0.085, 0.03, 5]} /></IM>
      <IM col="#F6DA7A" p={[0, 0, 0.018]} r={[Math.PI / 2, 0, 0]} o={1.0}><cylinderGeometry args={[0.04, 0.04, 0.02, 5]} /></IM>
    </group>
    <IM col="#2F4C7E" p={[0, 0.0, 0]} s={[1.04, 1, 1.08]} o={1.04}><cylinderGeometry args={[0.578, 0.585, 0.12, 36]} /></IM>
    <IM col="#F4F4F0" p={[0, 0.0, 0.5]} r={[0.28, 0, 0]} s={[0.36, 0.025, 0.18]} o={1.3}><cylinderGeometry args={[1, 1, 1, 24, 1, false, -Math.PI / 2, Math.PI]} /></IM>
    {/* goggles pushed up onto the helmet front */}
    <group position={[0, 0.31, 0.5]} rotation={[-0.75, 0, 0]}>
      {[-1, 1].map((s) => <group key={s} position={[s * 0.15, 0, 0]}>
        <IM col="#3A3E44" r={[Math.PI / 2, 0, 0]} o={1.15}><cylinderGeometry args={[0.11, 0.11, 0.07, 22]} /></IM>
        <mesh position={[0, 0, 0.037]}><circleGeometry args={[0.085, 22]} /><meshPhysicalMaterial color="#9FD0E8" roughness={0.05} metalness={0.2} /></mesh>
      </group>)}
      <IM col="#2A2C30" o={1.2}><boxGeometry args={[0.1, 0.04, 0.05]} /></IM>
    </group>
    {/* chin strap */}
  </group>
);
// detective's brown fedora with a dark band (the exec's fedora is charcoal + crimson, so the shapes differ in colour)
HEADWEAR_EXT.fedora_brown = () => (
  <group position={[0, 0.34, -0.01]} rotation={[-0.1, 0, 0.07]}>
    <IM col="#7A5A3A" s={[1.05, 0.065, 1.12]} o={1.06}><cylinderGeometry args={[0.7, 0.74, 0.55, 36]} /></IM>
    <IM col="#866644" p={[0, 0.2, 0]} o={1.07}><cylinderGeometry args={[0.37, 0.47, 0.38, 32]} /></IM>
    <IM col="#2A1C14" p={[0, 0.065, 0]} o={1.0}><cylinderGeometry args={[0.458, 0.476, 0.1, 32]} /></IM>
    <IM col="#6A4C30" p={[0, 0.39, 0]} s={[0.9, 0.2, 0.5]} o={1.0}><sphereGeometry args={[0.3, 16, 10]} /></IM>
  </group>
);
// worker's twisted white towel headband with a knot at the side
HEADWEAR_EXT.towel_band = () => {
  const tw = tex('towel', 128, 32, (g, W, H) => { g.fillStyle = '#F6F4EE'; g.fillRect(0, 0, W, H);
    for (let x = -H; x < W; x += 10) { g.strokeStyle = 'rgba(150,140,120,0.45)'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, H); g.lineTo(x + H, 0); g.stroke(); } });
  tw.repeat.set(6, 1);
  return (
    <group position={[0, 0.2, -0.01]} rotation={[0.12, 0, 0]}>
      <IM col="#F6F4EE" map={tw} o={1.04}><cylinderGeometry args={[0.47, 0.49, 0.13, 40, 1, true]} /></IM>
      <IM col="#F6F4EE" p={[0.38, 0.0, -0.3]} o={1.12}><sphereGeometry args={[0.09, 14, 10]} /></IM>
      {[0, 1].map((k) => <IM key={k} col="#ECE8DE" p={[0.42, -0.08 - k * 0.04, -0.3 - k * 0.06]} r={[0.3 + k * 0.4, 0, 0.5]} o={1.15}><boxGeometry args={[0.07, 0.2, 0.025]} /></IM>)}
    </group>
  );
};

// ------------------------------------------------------------------ fake cop's tunic: the heist uniform + white cross-belt (Sam Browne) + white waist belt
TOP_PAINT_EXT.cop_tunic = (c, cfg, h) => {
  TOP_PAINT_EXT.uniform(c, cfg, h);
  const {px, py, W, LW, waistV} = h;
  c.lineCap = 'butt';
  const strap = (x0, y0, x1, y1) => { c.strokeStyle = INK; c.lineWidth = 40; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
    c.strokeStyle = '#F2F0EA'; c.lineWidth = 30; c.stroke(); };
  strap(px(0.40), py(1.0), px(0.62), py(waistV + 0.02));          // front: left shoulder -> right hip
  strap(px(0.10), py(1.0), px(-0.05), py(waistV + 0.02));         // back half of the same strap
  strap(px(1.10), py(1.0), px(0.95), py(waistV + 0.02));
  c.fillStyle = '#E2B23A'; c.strokeStyle = INK; c.lineWidth = 4; const bx = px(0.30), by = py(0.80); c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? 9 : 20; c.lineTo(bx + Math.cos(a) * rr, by + Math.sin(a) * rr); } c.closePath(); c.fill(); c.stroke();
};
TORSO_3D_EXT.cop_tunic = (args) => TORSO_3D_EXT.uniform(args);

// ------------------------------------------------------------------ hand props
const P = ({quat, children}) => <group quaternion={quat}>{children}</group>;
// steel cash box with a leather handle (carried hanging, like a bag)
PROP_EXT.cash_box = () => (
  <group position={[0, -0.2, 0.03]}>
    <IM col="#9AA2A8" o={1.05}><boxGeometry args={[0.36, 0.24, 0.16]} /></IM>
    <IM col="#7E868C" p={[0, 0.125, 0]} o={1.06}><boxGeometry args={[0.37, 0.02, 0.165]} /></IM>
    <IM col="#C9A24A" p={[0, 0.06, 0.085]} o={1.2}><boxGeometry args={[0.05, 0.05, 0.015]} /></IM>
    <IM col="#4A2E1C" p={[0, 0.17, 0]} r={[Math.PI / 2, 0, 0]} o={1.15}><torusGeometry args={[0.05, 0.012, 8, 16, Math.PI]} /></IM>
  </group>
);
// bonus envelope: brown paper, red seal, a white label
PROP_EXT.envelope = ({quat}) => (
  <P quat={quat}><group position={[0, 0.08, 0.04]} rotation={[-0.2, 0, 0.1]}>
    <IM col="#C9A46A" o={1.08}><boxGeometry args={[0.13, 0.19, 0.012]} /></IM>
    <mesh position={[0, 0.03, 0.007]}><planeGeometry args={[0.08, 0.05]} /><meshBasicMaterial color="#F6F2E6" toneMapped={false} /></mesh>
    <mesh position={[0, -0.055, 0.007]}><circleGeometry args={[0.02, 16]} /><meshBasicMaterial color="#C0302A" toneMapped={false} /></mesh>
  </group></P>
);
// road flare: red stick, white cap, glowing tip (the "bomb smoke")
PROP_EXT.flare = ({quat}) => (
  <P quat={quat}><group position={[0, 0.12, 0.02]}>
    <IM col="#C8302A" o={1.15}><cylinderGeometry args={[0.025, 0.025, 0.26, 12]} /></IM>
    <IM col="#F2F0EA" p={[0, -0.13, 0]} o={1.15}><cylinderGeometry args={[0.027, 0.027, 0.04, 12]} /></IM>
    <mesh position={[0, 0.15, 0]}><sphereGeometry args={[0.04, 12, 10]} /><meshBasicMaterial color={new THREE.Color('#FF5A3A').multiplyScalar(3)} toneMapped={false} /></mesh>
  </group></P>
);
// ledger: a fat green account book
PROP_EXT.ledger = ({quat}) => (
  <P quat={quat}><group position={[0, 0.07, 0.04]} rotation={[-0.25, 0, 0]}>
    <IM col="#2E6A4A" o={1.08}><boxGeometry args={[0.15, 0.2, 0.04]} /></IM>
    <mesh position={[0.077, 0, 0]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[0.036, 0.19]} /><meshBasicMaterial color="#F2ECD8" toneMapped={false} /></mesh>
    <mesh position={[0, 0.04, 0.021]}><planeGeometry args={[0.09, 0.03]} /><meshBasicMaterial color="#E2B456" toneMapped={false} /></mesh>
  </group></P>
);

// ------------------------------------------------------------------ added 8 Dec 2026 for the Short: bank manager + insurance man
Object.assign(MODERN_CAST, {
  manager: {...base, label: 'Bank Manager', sub: 'Greying side-part · square glasses · navy suit + gold tie · letter', seed: 3.8,
    headD: 0.50, torsoW: 0.44, torsoH: 0.54, legH: 0.46, skin: '#D8A070', belly: 0.08,
    topStyle: 'dress_shirt', shirtCol: '#EEF2F6', shirtDark: '#D8DEE6', tucked: true, beltCol: '#1A1614',
    sleeveType: 'long_suit', sleeveCol: '#26324E', cuffCol: '#EEF2F6',
    outerType: 'blazer', outerCol: '#26324E', tieCol: '#C9A24A', watch: '#E2B456',
    pantsCol: '#26324E', pantStyle: 'slacks', shoeType: 'leather', shoeCol: '#141212'},
  insurer: {...base, label: 'Insurance Man', sub: 'Ginger tufts · goatee · mustard waistcoat · bow tie', seed: 4.4,
    headD: 0.47, torsoW: 0.37, torsoH: 0.58, legH: 0.54, skin: '#F0C8A0',
    topStyle: 'vest_shirt', shirtCol: '#F4F0E6', shirtDark: '#E0D8C8', vestCol: '#C99A2A', tieCol: '#7A1E2A',
    tucked: true, beltCol: '#3A2A20', sleeveType: 'long_suit', sleeveCol: '#F4F0E6', cuffCol: '#E0D8C8',
    pantsCol: '#5A4E3E', pantStyle: 'slacks', shoeType: 'leather', shoeCol: '#3A2416'},
});
Object.assign(MODERN_PROFILES, {
  manager: {...P0, hair: 'quiff_wave', hairCol: '#6E6A64', brow: '#3A3632', iris: '#3A2A20', glasses: 'square', tiredLines: true,
    eyeScale: 0.78, eyeShape: [1.06, 0.84], eyeGap: 0.96, restLid: 0.16, pupil: 'iris', mouthY: -0.40, mouthW: 0.82,
    browStyle: 'thick', headwear: 'none'},
  insurer: {...P0, hair: 'balding_tufts', hairCol: '#B8602A', brow: '#9A4A20', iris: '#4E6A3A', beard: 'goatee', freckles: true,
    eyeScale: 1.04, eyeShape: [0.92, 1.12], eyeGap: 1.06, restLid: 0.0, pupil: 'iris', mouthY: -0.36, mouthW: 0.9,
    browStyle: 'friendly', headwear: 'none'},
});
// the threat letter (held by its bottom edge, the sheet stands above and outside the hand)
export const letterTex = () => tex('letterT', 512, 680, (g, W, H) => { g.fillStyle = '#F2EAD6'; g.fillRect(0, 0, W, H);
  g.strokeStyle = 'rgba(120,100,70,0.25)'; g.lineWidth = 2; for (let y = 120; y < H - 40; y += 56) { g.beginPath(); g.moveTo(30, y); g.lineTo(W - 30, y); g.stroke(); }
  g.textAlign = 'center'; g.fillStyle = '#1E1A16'; g.font = '900 64px "Nirmala UI", "Gautami", sans-serif'; g.fillText('డబ్బులివ్వు…', W / 2, 230);
  g.fillStyle = '#B0201C'; g.font = '900 58px "Nirmala UI", "Gautami", sans-serif'; g.fillText('లేదంటే', W / 2, 360); g.fillText('ఇల్లు పేల్చేస్తా!', W / 2, 450);
  g.strokeStyle = '#B0201C'; g.lineWidth = 8; g.beginPath(); g.moveTo(130, 500); g.lineTo(W - 130, 500); g.stroke(); });
PROP_EXT.letter = ({quat}) => (
  <P quat={quat}><group position={[0.02, 0.17, 0.05]} rotation={[-0.15, 0, 0]}>
    <mesh><planeGeometry args={[0.2, 0.27]} /><meshBasicMaterial map={letterTex()} side={THREE.DoubleSide} toneMapped={false} /></mesh>
    <mesh position={[0, 0, -0.003]} scale={[1.06, 1.05, 1]}><planeGeometry args={[0.2, 0.27]} /><meshBasicMaterial color={INK} side={THREE.DoubleSide} /></mesh>
  </group></P>
);

// insurance cheque: pale green paper with the amount in Telugu words
const chequeTex = () => tex('chequeT', 512, 240, (g, W, H) => { g.fillStyle = '#DDEFD8'; g.fillRect(0, 0, W, H); g.strokeStyle = '#3E7A4A'; g.lineWidth = 6; g.strokeRect(10, 10, W - 20, H - 20);
  g.fillStyle = '#1E3A28'; g.font = '900 34px "Nirmala UI", "Gautami", sans-serif'; g.fillText('బీమా కంపెనీ', 30, 60);
  g.fillStyle = '#B0201C'; g.font = '900 52px "Nirmala UI", "Gautami", sans-serif'; g.fillText('యాభై కోట్లు', 30, 150);
  g.strokeStyle = '#1E3A28'; g.lineWidth = 3; g.beginPath(); g.moveTo(300, 200); g.bezierCurveTo(340, 170, 380, 220, 470, 190); g.stroke(); });
PROP_EXT.cheque = ({quat}) => (
  <P quat={quat}><group position={[0.0, 0.1, 0.05]} rotation={[-0.15, 0, 0]}>
    <mesh><planeGeometry args={[0.32, 0.15]} /><meshBasicMaterial map={chequeTex()} side={THREE.DoubleSide} toneMapped={false} /></mesh>
    <mesh position={[0, 0, -0.003]} scale={[1.04, 1.08, 1]}><planeGeometry args={[0.32, 0.15]} /><meshBasicMaterial color={INK} side={THREE.DoubleSide} /></mesh>
  </group></P>
);
