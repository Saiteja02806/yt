// @ts-nocheck
/**
 * Panic Labs — Standalone Modern Character Test Head (ModernHead.tsx · v3 Identity & Realism Upgrade)
 * 100% isolated preview module — touches ZERO existing Hidden Hands or Panic Lab production files!
 * v3 Upgrades:
 *   - Warm, lively, rich cartoon skin tones (zero cool/ashy beige)
 *   - Unmistakable per-role head silhouettes (ZERO identical bowling-helmet domes!):
 *     * Everyday Guy: Swept layered front quiff + youthful tiny cheek freckles
 *     * Gold Shopkeeper: Older balding crown w/ fluffy sculpted side tufts + clean bronze round glasses + curled mustache
 *     * Shady Seller / Exec: Tilted 3D Charcoal Fedora Hat w/ crimson ribbon + sly angled brows + goatee & trim mustache
 *     * Workshop Engineer: Raised navy mechanic cap + 3D Safety Goggles resting on the cap brow + U-cutout beard + cheek bandage
 *     * Lab Inspector: Tall swept silver-grey hair + thick bushy silver brows + tired under-eye lines + clean rectangular glasses
 *     * Journalist / Woman: Smooth sculpted chin-length bob + sleek 3D cream-coral headband + symmetrical gold hoop earrings + lashes
 */
import React, {useEffect, useMemo} from 'react';
import * as THREE from 'three';

const INK = '#0A0807';
const roundSphere = new THREE.SphereGeometry(1, 24, 18);

const HEAD_TOON_RAMP = (() => {
  const t = new THREE.DataTexture(new Uint8Array([240, 255]), 2, 1, THREE.RedFormat);
  t.minFilter = THREE.NearestFilter;
  t.magFilter = THREE.NearestFilter;
  t.needsUpdate = true;
  return t;
})();

const SKULL_GEO = new THREE.SphereGeometry(0.5, 56, 40);
const ROUND_SKULL_UV_GEO = new THREE.SphereGeometry(0.5, 56, 40, -Math.PI * 0.5, Math.PI * 2, 0, Math.PI);

function makeFrontDecalGeo() {
  const seg = 48;
  const maxTheta = 1.06;
  const maxPhi = 1.06;
  const positions = [];
  const uvs = [];
  const indices = [];
  const R = 0.508;
  for (let iy = 0; iy <= seg; iy++) {
    const v = iy / seg;
    const lat = (v - 0.5) * 2 * maxPhi;
    for (let ix = 0; ix <= seg; ix++) {
      const u = ix / seg;
      const lon = (u - 0.5) * 2 * maxTheta;
      const cosLat = Math.cos(lat);
      positions.push(R * cosLat * Math.sin(lon), R * Math.sin(lat), R * cosLat * Math.cos(lon));
      uvs.push(u, v);
      if (iy > 0 && ix > 0) {
        const a = (iy - 1) * (seg + 1) + (ix - 1);
        const b = a + 1;
        const c = iy * (seg + 1) + (ix - 1);
        const d = c + 1;
        indices.push(a, b, c, b, d, c);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}
const FACE_DECAL_GEO = makeFrontDecalGeo();

// v4 (05 Dec 2026): every person gets their OWN face, not just their own hat. Change at least three of: eye shape (sx, sy),
// eye gap, resting lid, pupil style, mouth height/width, brows. Mouths sit lower on moustache faces so no expression can
// touch the moustache.
// Plug-in slots (7 Dec 2026): headwear / hair caps / face-wrap painters added from other stories' files.
export const HEADWEAR_EXT = {};   // headwear name -> React component ({profile}) in head-local units (skull radius 0.5)
export const WRAP_PAINT_EXT = {}; // hair name -> (c, profile, h) paints the 360 hair wrap (h: W, H, uv, INK, drawClosedWave)
export {HEAD_TOON_RAMP};
export const MODERN_PROFILES = {
  everyday: {
    hair: 'quiff_wave', beard: null, hairCol: '#2E1E15', brow: '#18100C', iris: '#5A3E30',
    eyeScale: 1.02, eyeShape: [1.0, 1.0], eyeGap: 1.0, restLid: 0.0, pupil: 'iris', mouthY: -0.35, mouthW: 1.0,
    browStyle: 'friendly', lashes: false, glasses: null, headwear: 'none',
    mustache: null, freckles: true, bandage: false, tiredLines: false,
  },
  dealer: {   // small kind button eyes behind round glasses, low mouth under the curled moustache
    hair: 'balding_tufts', beard: null, hairCol: '#5E4B3E', brow: '#3E2E24', iris: '#583E30',
    eyeScale: 0.62, eyeShape: [1.0, 0.92], eyeGap: 1.0, restLid: 0.12, pupil: 'dot', mouthY: -0.47, mouthW: 0.92,
    browStyle: 'jovial', lashes: false, glasses: 'round', headwear: 'none',
    mustache: 'curled', freckles: false, bandage: false, tiredLines: false,
  },
  executive: {   // narrow hooded almond eyes, close-set, green iris
    hair: 'under_hat', beard: 'goatee', hairCol: '#1C1719', brow: '#120E10', iris: '#4E6A3A',
    eyeScale: 0.84, eyeShape: [1.14, 0.64], eyeGap: 0.90, restLid: 0.26, pupil: 'iris', mouthY: -0.43, mouthW: 0.95,
    browStyle: 'sly', lashes: false, glasses: null, headwear: 'fedora',
    mustache: 'trim', freckles: false, bandage: false, tiredLines: false,
  },
  engineer: {   // tall oval wide-set eyes with plain black pupils
    hair: 'under_cap', beard: 'ref_full', hairCol: '#281A12', brow: '#160E0A', iris: '#5C4132',
    eyeScale: 0.80, eyeShape: [0.84, 1.14], eyeGap: 1.14, restLid: 0.0, pupil: 'dot', mouthY: -0.36, mouthW: 0.9,
    browStyle: 'thick', lashes: false, glasses: null, headwear: 'cap_goggles',
    mustache: null, freckles: false, bandage: true, tiredLines: false,
  },
  inspector: {   // small droopy tired eyes, small mouth
    hair: 'silver_crest', beard: null, hairCol: '#858B94', brow: '#9BA0A8', iris: '#4C5C70',
    eyeScale: 0.70, eyeShape: [1.0, 0.80], eyeGap: 1.0, restLid: 0.34, pupil: 'iris', mouthY: -0.39, mouthW: 0.78,
    browStyle: 'bushy_grey', lashes: false, glasses: 'square', headwear: 'none',
    mustache: null, freckles: false, bandage: false, tiredLines: true,
  },
  woman: {   // big tall oval eyes with lashes, small high mouth
    hair: 'smooth_bob', beard: null, hairCol: '#2B1711', brow: '#1C100C', iris: '#3E6E8E',
    eyeScale: 1.0, eyeShape: [0.92, 1.14], eyeGap: 0.96, restLid: 0.0, pupil: 'iris', mouthY: -0.33, mouthW: 0.82,
    browStyle: 'sleek', lashes: true, glasses: null, headwear: 'headband',
    mustache: null, freckles: false, bandage: false, tiredLines: false,
  },
};

// Panic Lab face library (skill panic-lab-character-emotion §1-2): brows carry the feeling (browTilt > 0 = inner ends UP =
// fear/worry; < 0 = inner ends DOWN = anger/resolve), eyes change size and shape, the mouth agrees with the brows.
// eye: open | wide | shock | ring | tiny | lid | half | angry | closed | happy | sparkle.  extras: sweat 1|2, fly, cheeks, star
const EXPRESSIONS = {
  calm:       {eye: 'open',    browTilt:  0.00, browLift:  0.00, mouth: 'smile'},
  blink:      {eye: 'closed',  browTilt:  0.00, browLift:  0.00, mouth: 'smile'},
  friendly:   {eye: 'open',    browTilt:  0.02, browLift:  0.02, mouth: 'grin'},
  hopeful:    {eye: 'open',    browTilt:  0.07, browLift:  0.03, mouth: 'smile_small', gazeY: 0.01},
  smug:       {eye: 'lid',     browTilt: -0.09, browLift: -0.01, mouth: 'smirk', gazeX: 0.03},
  serious:    {eye: 'lid',     browTilt: -0.06, browLift: -0.01, mouth: 'level'},
  worried:    {eye: 'wide',    browTilt:  0.15, browLift:  0.03, mouth: 'wavy', gazeX: -0.02, sweat: 1},
  scared:     {eye: 'ring',    browTilt:  0.17, browLift:  0.05, mouth: 'small_o', sweat: 1},
  terrified:  {eye: 'tiny',    browTilt:  0.23, browLift:  0.08, mouth: 'zigzag', sweat: 2, pale: true},
  panic:      {eye: 'ring',    browTilt:  0.21, browLift:  0.08, mouth: 'shout', fly: true},
  shock:      {eye: 'shock',   browTilt:  0.10, browLift:  0.06, mouth: 'open_o'},
  determined: {eye: 'angry',   browTilt: -0.15, browLift: -0.01, mouth: 'firm', lidAmt: 0.18},
  angry:      {eye: 'angry',   browTilt: -0.25, browLift: -0.03, mouth: 'grit', lidAmt: 0.30, cheeks: 0.25},
  idea:       {eye: 'sparkle', browTilt:  0.03, browLift:  0.08, mouth: 'small_o', star: true},
  relieved:   {eye: 'happy',   browTilt:  0.05, browLift:  0.02, mouth: 'smile_wide', cheeks: 0.35},
  laugh:      {eye: 'happy',   browTilt:  0.02, browLift:  0.04, mouth: 'laugh', cheeks: 0.35},
  tired:      {eye: 'half',    browTilt:  0.05, browLift: -0.01, mouth: 'level_small'},
  fever:      {eye: 'half',    browTilt:  0.13, browLift:  0.02, mouth: 'wobbly', cheeks: 0.75, sweat: 1},
};
export const MODERN_EXPRESSIONS = Object.keys(EXPRESSIONS);

// ------------------------------------------------------------------ 360° Head Hair & Beard Base Wrap
const _wrapCache = new Map();
function paintModernWrap360(role, profile, skin) {
  const key = `m3_${role}_${skin}`;
  if (_wrapCache.has(key)) return _wrapCache.get(key);

  const W = 1024, H = 512;
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const c = cv.getContext('2d');

  c.fillStyle = skin;
  c.fillRect(0, 0, W, H);

  const uv = (u, v) => [u * W, (1 - v) * H];
  const drawClosedWave = (pts, fillCol, strokeW = 10) => {
    c.fillStyle = fillCol;
    c.beginPath();
    pts.forEach(([x, y], i) => (i === 0 ? c.moveTo(x, y) : c.lineTo(x, y)));
    c.closePath();
    c.fill();
    c.strokeStyle = INK;
    c.lineWidth = strokeW;
    c.lineJoin = 'round';
    c.lineCap = 'round';
    c.stroke();
  };

  const N = 160;
  // ---- 1. Hair Base (Balding Shopkeeper leaves top smooth & gleaming; others have distinct hairlines!)
  if (profile.hair === 'balding_tufts') {
    // Classic older gentleman back/side hair fringe wrapping cleanly around back & temples, leaving shiny bald dome!
    const pts = [];
    for (let i = 0; i <= N; i++) {
      const u = i / N;
      const frontAmt = Math.pow(Math.max(0, Math.cos((u - 0.5) * Math.PI * 2)), 1.5);
      // Top edge drops low on back/sides and dips away cleanly on the forehead
      const vTop = 0.62 - 0.36 * frontAmt;
      pts.push(uv(u, Math.max(0.32, vTop)));
    }
    for (let i = N; i >= 0; i--) {
      const u = i / N;
      const frontAmt = Math.pow(Math.max(0, Math.cos((u - 0.5) * Math.PI * 2)), 1.5);
      const vBot = 0.34 + 0.08 * frontAmt;
      pts.push(uv(u, vBot));
    }
    // Only draw side & back hair fringe (leave front face u in [0.32..0.68] clean skin!)
    c.save();
    c.beginPath();
    c.rect(0, 0, W * 0.31, H);
    c.rect(W * 0.69, 0, W * 0.31, H);
    c.clip();
    drawClosedWave(pts, profile.hairCol, 10);
    c.restore();
  } else {
    const pts = [[0, 0], [W, 0]];
    for (let i = N; i >= 0; i--) {
      const u = i / N;
      const frontAmt = Math.pow(Math.max(0, Math.cos((u - 0.5) * Math.PI * 2)), 1.4);
      const sideAmt = Math.pow(Math.abs(Math.sin((u - 0.5) * Math.PI * 2)), 1.6);
      let v;
      if (profile.hair === 'quiff_wave') {
        const scallop = Math.cos((u - 0.5) * Math.PI * 16) * 0.022 * frontAmt;
        const sweep = Math.sin((u - 0.44) * Math.PI * 4) * 0.022 * frontAmt;
        v = 0.34 + 0.355 * frontAmt + 0.16 * sideAmt + scallop + sweep;
      } else if (profile.hair === 'silver_crest') {
        const notch = Math.exp(-Math.pow((u - 0.57) / 0.030, 2)) * 0.048;
        v = 0.35 + 0.38 * frontAmt + 0.16 * sideAmt + notch;
      } else if (profile.hair === 'smooth_bob') {
        const partNotch = Math.exp(-Math.pow((u - 0.44) / 0.042, 2)) * 0.058;
        const templeDip = -Math.exp(-Math.pow((Math.abs(u - 0.5) - 0.17) / 0.075, 2)) * 0.11;
        v = 0.16 + 0.50 * frontAmt + 0.16 * sideAmt + partNotch + templeDip;
      } else {
        v = 0.37 + 0.35 * frontAmt + 0.15 * sideAmt;
      }
      pts.push(uv(u, v));
    }
    drawClosedWave(pts, profile.hairCol, 10);
  }

  if (WRAP_PAINT_EXT[profile.hair]) WRAP_PAINT_EXT[profile.hair](c, profile, {W, H, uv, INK, drawClosedWave});
  if (profile.beard && WRAP_PAINT_EXT['beard:' + profile.beard]) WRAP_PAINT_EXT['beard:' + profile.beard](c, profile, {W, H, uv, INK, drawClosedWave});

  // ---- 2. Facial Hair Base
  if (profile.beard === 'ref_full') {
    const bPts = [[0, H], [W, H]];
    for (let i = N; i >= 0; i--) {
      const u = i / N;
      const distFront = Math.abs(u - 0.5);
      let v;
      if (distFront < 0.068) {
        const t = distFront / 0.068;
        v = 0.25 + (1 - Math.sqrt(Math.max(0, 1 - t * t))) * 0.14;
      } else if (distFront < 0.28) {
        v = 0.39 - ((distFront - 0.068) / 0.212) * 0.10;
      } else {
        v = 0.29 - ((distFront - 0.28) / 0.22) * 0.15;
      }
      bPts.push(uv(u, v));
    }
    drawClosedWave(bPts, profile.hairCol, 10);
  } else if (profile.beard === 'goatee') {
    // v4: small pointed dark-brown goatee low on the chin (the old big black disc read as an open mouth)
    const [gx, gy] = uv(0.5, 0.135);
    c.fillStyle = '#3A2A26';
    c.strokeStyle = INK;
    c.lineWidth = 8;
    c.beginPath();
    c.moveTo(gx - 34, gy - 18);
    c.quadraticCurveTo(gx, gy - 30, gx + 34, gy - 18);
    c.quadraticCurveTo(gx + 26, gy + 26, gx, gy + 44);
    c.quadraticCurveTo(gx - 26, gy + 26, gx - 34, gy - 18);
    c.closePath();
    c.fill();
    c.stroke();
  }

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  _wrapCache.set(key, tex);
  return tex;
}

// ------------------------------------------------------------------ Crisp Front Face Painter (v4: per-person eyes + 18 emotions)
// exprKey may carry ':blink' (keeps the mouth and brows of the expression, closes the eyes for an auto-blink).
const _faceCache = new Map();
function paintModernFace(role, profile, skin, exprKey) {
  const key = `m5_${role}_${exprKey}_${skin}`;
  if (_faceCache.has(key)) return _faceCache.get(key);

  // optional gaze suffix '|gx,gy' (face units, added to the expression's own gaze) -- eye darts / looking at things
  const [keyNoGaze, gazeStr] = String(exprKey).split('|');
  const [expressionName, mod] = keyNoGaze.split(':');
  const [baseKey,articulation]=expressionName.split('~');
  const expr00 = EXPRESSIONS[baseKey] ?? EXPRESSIONS.calm;
  const [gzx, gzy] = gazeStr ? gazeStr.split(',').map(Number) : [0, 0];
  const expr0 = gazeStr ? {...expr00, gazeX: (expr00.gazeX || 0) + gzx, gazeY: (expr00.gazeY || 0) + gzy} : expr00;
  const expr = mod === 'blink' && !['closed', 'happy'].includes(expr0.eye) ? {...expr0, eye: 'closed'} : expr0;

  const S = 1024;
  const cv = document.createElement('canvas');
  cv.width = S; cv.height = S;
  const c = cv.getContext('2d');
  c.clearRect(0, 0, S, S);

  const P = (x, y) => [(x * 0.5 + 0.5) * S, (0.5 - y * 0.5) * S];
  const px = (r) => r * 0.5 * S;
  const ink = (lw, col = INK) => { c.strokeStyle = col; c.lineWidth = px(lw); c.lineCap = 'round'; c.lineJoin = 'round'; };
  const strokePath = (pts, lw, col = INK) => {
    ink(lw, col);
    c.beginPath();
    pts.forEach(([x, y], i) => { const [sx, sy] = P(x, y); i === 0 ? c.moveTo(sx, sy) : c.lineTo(sx, sy); });
    c.stroke();
  };
  const smoothPath = (pts) => {
    c.beginPath();
    const [x0, y0] = P(pts[0][0], pts[0][1]); c.moveTo(x0, y0);
    for (let i = 1; i < pts.length - 1; i++) {
      const [xc, yc] = P(pts[i][0], pts[i][1]);
      const [xn, yn] = P((pts[i][0] + pts[i + 1][0]) * 0.5, (pts[i][1] + pts[i + 1][1]) * 0.5);
      c.quadraticCurveTo(xc, yc, xn, yn);
    }
    const [xl, yl] = P(pts[pts.length - 1][0], pts[pts.length - 1][1]); c.lineTo(xl, yl);
  };

  // ---- cheeks: soft blush always; strong red for fever / anger / laughing
  const cheekA = expr.cheeks ?? 0;
  for (const side of [-1, 1]) {
    const [cx, cy] = P(side * 0.44, -0.16);
    c.fillStyle = role === 'woman' ? 'rgba(235, 108, 104, 0.25)' : 'rgba(218, 112, 86, 0.14)';
    c.beginPath(); c.ellipse(cx, cy, px(0.105), px(0.060), 0, 0, Math.PI * 2); c.fill();
    if (cheekA > 0) {
      c.fillStyle = `rgba(222, 58, 48, ${0.6 * cheekA})`;
      c.beginPath(); c.ellipse(cx, cy, px(0.125), px(0.072), 0, 0, Math.PI * 2); c.fill();
    }
  }
  if (expr.pale) {   // terrified: blood drains (cool wash over the upper face)
    const [tx, ty] = P(0, 0.62);
    const g = c.createRadialGradient(tx, ty, 0, tx, ty, px(0.80));
    g.addColorStop(0, 'rgba(120, 150, 200, 0.34)'); g.addColorStop(1, 'rgba(120, 150, 200, 0)');
    c.fillStyle = g; c.fillRect(tx - px(0.9), ty - px(0.9), px(1.8), px(1.8));
    // cartoon dread lines on the forehead
    c.strokeStyle = 'rgba(70, 95, 150, 0.85)'; c.lineWidth = px(0.020); c.lineCap = 'round';
    for (const lx of [-0.16, -0.05, 0.06, 0.17]) { const [ax, ay] = P(lx, 0.56), [bx, by] = P(lx, 0.40); c.beginPath(); c.moveTo(ax, ay); c.lineTo(bx, by); c.stroke(); }
  }

  if (profile.freckles) {
    c.fillStyle = 'rgba(138, 78, 48, 0.55)';
    for (const side of [-1, 1]) for (const [fx, fy] of [[0.40, -0.13], [0.47, -0.16], [0.43, -0.20]]) {
      const [sx, sy] = P(side * fx, fy);
      c.beginPath(); c.arc(sx, sy, px(0.012), 0, Math.PI * 2); c.fill();
    }
  }
  if (profile.bandage) {
    c.save();
    const [bx, by] = P(0.49, 0.02);
    c.translate(bx, by); c.rotate(-0.22);
    c.fillStyle = '#F7F0E2'; ink(0.018);
    c.beginPath(); c.roundRect(-px(0.080), -px(0.034), px(0.16), px(0.068), px(0.018)); c.fill(); c.stroke();
    c.strokeStyle = '#D2C2A8'; c.lineWidth = px(0.012);
    c.strokeRect(-px(0.030), -px(0.020), px(0.060), px(0.040));
    c.restore();
  }

  // ---- EYES (shape per person, size/shape per emotion)
  const es = profile.eyeScale ?? 1.0;
  const [shX, shY] = profile.eyeShape ?? [1, 1];
  const gap = profile.eyeGap ?? 1.0;
  const EX = (profile.glasses ? 0.278 : 0.265 * (0.94 + es * 0.06)) * (profile.glasses ? 1 : gap);
  const EY = profile.glasses ? 0.095 : 0.082;
  const sizeMul = {wide: 1.06, shock: 1.08, ring: 1.08, tiny: 1.16, sparkle: 1.06}[expr.eye] ?? 1.0;
  const R = 0.222 * es * sizeMul;
  const rx = R * shX, ry = R * shY, rmin = Math.min(rx, ry);
  const restLid = profile.restLid ?? 0;
  // fraction of the eye height covered from the top, and lid tilt (+ = inner end DOWN, angry)
  let lidF = 0, lidTilt = 0;
  if (expr.eye === 'open' || expr.eye === 'sparkle') lidF = restLid;
  else if (expr.eye === 'lid') { lidF = Math.max(restLid, 0.38); lidTilt = profile.browStyle === 'sly' ? 0.25 : 0; }
  else if (expr.eye === 'half') { lidF = Math.max(0.52, restLid + 0.2); lidTilt = -0.18; }
  else if (expr.eye === 'angry') { lidF = Math.max(restLid, expr.lidAmt ?? 0.25); lidTilt = 0.55; }
  else if (expr.eye === 'wide' || expr.eye === 'shock' || expr.eye === 'ring' || expr.eye === 'tiny') lidF = 0;

  for (const side of [-1, 1]) {
    const cx = side * EX;
    const [sx, sy] = P(cx, EY);

    if (expr.eye === 'closed' || expr.eye === 'happy') {
      // closed: soft downward arc;  happy: ^ arc (cheeks push the eye up)
      ink(0.036);
      c.beginPath();
      if (expr.eye === 'closed') c.ellipse(sx, sy + px(ry * 0.10), px(rx * 0.86), px(ry * 0.42), 0, 0.10 * Math.PI, 0.90 * Math.PI);
      else c.ellipse(sx, sy + px(ry * 0.32), px(rx * 0.82), px(ry * 0.62), 0, 1.12 * Math.PI, 1.88 * Math.PI);
      c.stroke();
    } else {
      c.fillStyle = '#FAF5EC';
      c.beginPath(); c.ellipse(sx, sy, px(rx), px(ry), 0, 0, Math.PI * 2); c.fill();

      c.save();
      c.beginPath(); c.ellipse(sx, sy, px(rx - 0.008), px(ry - 0.008), 0, 0, Math.PI * 2); c.clip();

      const gx = expr.gazeX || 0, gy = expr.gazeY || 0;
      const [px0, py0] = P(cx + gx, EY + gy - 0.01);
      const fearPupil = {ring: 0.24, tiny: 0.15, shock: 0.34}[expr.eye];
      if (fearPupil) {
        // fear: the iris disappears, a small black pupil floats in a big white eye (bigger ring = more fear)
        c.fillStyle = '#110B09';
        c.beginPath(); c.arc(px0, py0, px(rmin * fearPupil), 0, Math.PI * 2); c.fill();
        c.fillStyle = '#FFFFFF';
        c.beginPath(); c.arc(px0 + px(rmin * fearPupil * 0.35), py0 - px(rmin * fearPupil * 0.35), px(rmin * fearPupil * 0.32), 0, Math.PI * 2); c.fill();
      } else if (profile.pupil === 'dot') {
        const pr = rmin * 0.50;
        c.fillStyle = '#120C0A';
        c.beginPath(); c.ellipse(px0, py0, px(pr * (shX / Math.max(shX, shY)) * 1.05), px(pr * (shY / Math.max(shX, shY)) * 1.05), 0, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#FFFFFF';
        c.beginPath(); c.arc(px0 + px(pr * 0.34), py0 - px(pr * 0.36), px(pr * 0.30), 0, Math.PI * 2); c.fill();
      } else {
        const irisR = rmin * 0.70, pupilR = rmin * 0.50;
        c.fillStyle = profile.iris;
        c.beginPath(); c.arc(px0, py0, px(irisR), 0, Math.PI * 2); c.fill();
        c.fillStyle = 'rgba(255,255,255,0.22)';
        c.beginPath(); c.arc(px0, py0 + px(irisR * 0.20), px(irisR * 0.72), 0.15 * Math.PI, 0.85 * Math.PI); c.fill();
        c.fillStyle = '#110B09';
        c.beginPath(); c.arc(px0, py0 - px(irisR * 0.06), px(pupilR), 0, Math.PI * 2); c.fill();
        c.fillStyle = '#FFFFFF';
        c.beginPath(); c.arc(px0 + px(irisR * 0.32), py0 - px(irisR * 0.30), px(irisR * 0.25), 0, Math.PI * 2); c.fill();
        c.beginPath(); c.arc(px0 - px(irisR * 0.34), py0 + px(irisR * 0.24), px(irisR * 0.11), 0, Math.PI * 2); c.fill();
        if (expr.eye === 'sparkle') {   // idea: a second big highlight
          c.beginPath(); c.arc(px0 - px(irisR * 0.30), py0 - px(irisR * 0.34), px(irisR * 0.18), 0, Math.PI * 2); c.fill();
        }
      }

      if (lidF > 0.01) {
        // skin-coloured upper lid down to a (tilted) line, with an ink edge
        const top = EY + ry;
        const lidAt = (x) => {
          const tIn = THREE.MathUtils.clamp(((cx - x) * side) / rx, -1.2, 1.2);   // +1 at the inner (nose) end
          return top - lidF * 2 * ry - lidTilt * ry * 0.55 * tIn;
        };
        const xs = [];
        for (let k = 0; k <= 12; k++) xs.push(cx - rx * 1.3 + (k / 12) * rx * 2.6);
        c.fillStyle = skin;
        c.beginPath();
        const [ax, ay] = P(xs[0], top + R); c.moveTo(ax, ay);
        xs.forEach((x) => { const [qx, qy] = P(x, lidAt(x)); c.lineTo(qx, qy); });
        const [bx2, by2] = P(xs[xs.length - 1], top + R); c.lineTo(bx2, by2);
        c.closePath(); c.fill();
        ink(0.030);
        c.beginPath();
        xs.forEach((x, k) => { const [qx, qy] = P(x, lidAt(x)); k === 0 ? c.moveTo(qx, qy) : c.lineTo(qx, qy); });
        c.stroke();
      }
      c.restore();

      ink(0.034);
      c.beginPath(); c.ellipse(sx, sy, px(rx), px(ry), 0, 0, Math.PI * 2); c.stroke();
    }

    if (profile.tiredLines) {
      const [ux, uy] = P(cx, EY - ry - 0.045);
      c.strokeStyle = '#9C725A'; c.lineWidth = px(0.014); c.lineCap = 'round';
      c.beginPath(); c.arc(ux, uy - px(0.06), px(rx * 0.60), 0.24 * Math.PI, 0.76 * Math.PI); c.stroke();
    }
    if (profile.lashes && expr.eye !== 'closed' && expr.eye !== 'happy') {
      const lx1 = cx + side * rx * 0.86, ly1 = EY + ry * 0.44;
      strokePath([[lx1, ly1], [lx1 + side * 0.075, ly1 + 0.055]], 0.024);
      const lx2 = cx + side * rx * 0.96, ly2 = EY + ry * 0.18;
      strokePath([[lx2, ly2], [lx2 + side * 0.070, ly2 + 0.032]], 0.022);
    }

    // ---- brows (always change between emotions)
    const bLift = (expr.browLift || 0) + (profile.glasses ? 0.095 : 0);
    const bTilt = expr.browTilt || 0;
    const innerX = side * (EX - rx * 0.65);
    const midX = side * (EX + rx * 0.12);
    const outerX = side * (EX + rx * 1.10);
    const baseY = EY + ry + 0.052 + bLift;
    const innerY = baseY + bTilt * 0.62;
    const midY = baseY + 0.062 - Math.max(0, -bTilt) * 0.10;
    const outerY = baseY - (profile.browStyle === 'sly' ? 0.04 : 0.12) - bTilt * 0.25;
    const [b0x, b0y] = P(innerX, innerY), [b1x, b1y] = P(midX, midY), [b2x, b2y] = P(outerX, outerY);
    const heavy = bTilt < -0.12 ? 1.25 : 1.0;
    if (profile.browStyle === 'bushy_grey') {
      c.lineCap = 'round';
      c.strokeStyle = INK; c.lineWidth = px(0.082 * heavy);
      c.beginPath(); c.moveTo(b0x, b0y); c.quadraticCurveTo(b1x, b1y, b2x, b2y); c.stroke();
      c.strokeStyle = '#C4C8CE'; c.lineWidth = px(0.048 * heavy);
      c.beginPath(); c.moveTo(b0x, b0y); c.quadraticCurveTo(b1x, b1y, b2x, b2y); c.stroke();
    } else {
      const lw = profile.browStyle === 'thick' || profile.browStyle === 'sly' ? 0.046 : profile.browStyle === 'sleek' ? 0.028 : 0.036;
      c.strokeStyle = profile.brow; c.lineWidth = px(lw * heavy); c.lineCap = 'round';
      c.beginPath(); c.moveTo(b0x, b0y); c.quadraticCurveTo(b1x, b1y, b2x, b2y); c.stroke();
    }
  }

  // ---- extras: sweat drops, flying sweat, idea star
  const drop = (x, y, s, rot = 0) => {
    c.save();
    const [dx, dy] = P(x, y); c.translate(dx, dy); c.rotate(rot);
    c.fillStyle = '#BDE6FF'; ink(0.016);
    c.beginPath();
    c.moveTo(0, -px(0.075 * s));
    c.quadraticCurveTo(px(0.048 * s), px(0.005 * s), 0, px(0.040 * s));
    c.quadraticCurveTo(-px(0.048 * s), px(0.005 * s), 0, -px(0.075 * s));
    c.fill(); c.stroke();
    c.fillStyle = '#FFFFFF';
    c.beginPath(); c.arc(-px(0.012 * s), px(0.004 * s), px(0.010 * s), 0, Math.PI * 2); c.fill();
    c.restore();
  };
  if (expr.sweat >= 1) drop(0.60, 0.40, 1.0);
  if (expr.sweat >= 2) drop(-0.62, 0.30, 0.85);
  if (expr.fly) { drop(0.70, 0.52, 0.8, 0.7); drop(-0.70, 0.50, 0.8, -0.7); drop(0.76, 0.30, 0.65, 1.0); }
  if (expr.star) {
    const [stx, sty] = P(0.66, 0.56);
    c.fillStyle = '#FFE15A'; ink(0.016);
    c.beginPath();
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2 - Math.PI / 2, rr = k % 2 === 0 ? px(0.085) : px(0.028);
      const qx = stx + Math.cos(a) * rr, qy = sty + Math.sin(a) * rr;
      k === 0 ? c.moveTo(qx, qy) : c.lineTo(qx, qy);
    }
    c.closePath(); c.fill(); c.stroke();
  }

  // ---- MOUTH (height and width per person so moustaches never touch it)
  const MY = profile.mouthY ?? -0.35;
  const MW = profile.mouthW ?? 1.0;
  // Optional speech suffix is independent of the blink and gaze channels.
  const m = ({seal:'level',small:'small_o',round:'open_o',wide:'speechWide',mid:'speechMid',open:'speechOpen'})[articulation] ?? expr.mouth;
  const LW = 0.038;
  const darkIn = '#5C1820';
  if (m==='speechWide'||m==='speechOpen'||m==='speechMid') {
    const ry=m==='speechWide'?.064:m==='speechMid'?.09:.13;
    const rx=(m==='speechWide'?.159:.131)*MW;
    const [x,y]=P(0,MY+.052-ry*.71);
    c.beginPath();c.ellipse(x,y,px(rx),px(ry),0,0,Math.PI*2);
    c.fillStyle=darkIn;c.fill();c.save();c.clip();
    c.fillStyle='#fff7ec';c.fillRect(x-px(rx),y-px(ry),px(2*rx),px(.52*ry));
    c.fillStyle='#df6971';c.beginPath();c.ellipse(x,y+px(ry),px(rx*.8),px(ry*.46),0,0,Math.PI*2);c.fill();
    c.restore();ink(.032);c.beginPath();c.ellipse(x,y,px(rx),px(ry),0,0,Math.PI*2);c.stroke();
  } else if (m === 'wavy' || m === 'wobbly' || m === 'zigzag') {
    const amp = m === 'zigzag' ? 0.060 : m === 'wobbly' ? 0.030 : 0.045;
    const n = m === 'zigzag' ? 8 : 6, w = (m === 'wobbly' ? 0.13 : 0.17) * MW;
    const pts = [];
    for (let k = 0; k <= n; k++) pts.push([-w + (2 * w * k) / n, MY + (k % 2 === 0 ? 0 : (k % 4 === 1 ? amp : -amp) * 0.9) - (m === 'wavy' ? 0.01 : 0)]);
    ink(LW);
    if (m === 'zigzag') { c.beginPath(); pts.forEach(([x, y], i) => { const [sx, sy] = P(x, y); i === 0 ? c.moveTo(sx, sy) : c.lineTo(sx, sy); }); c.stroke(); }
    else { smoothPath(pts); c.stroke(); }
  } else if (m === 'smile' || m === 'smile_small' || m === 'smile_wide') {
    const r = (m === 'smile_small' ? 0.095 : m === 'smile_wide' ? 0.155 : 0.130) * MW;
    const [mx, my] = P(0, MY + r * 0.70);
    ink(LW);
    c.beginPath(); c.arc(mx, my, px(r), 0.18 * Math.PI, 0.82 * Math.PI); c.stroke();
  } else if (m === 'smirk') {
    ink(LW);
    const [p0x, p0y] = P(-0.11 * MW, MY - 0.01), [p1x, p1y] = P(0.02 * MW, MY - 0.03), [p2x, p2y] = P(0.13 * MW, MY + 0.055);
    c.beginPath(); c.moveTo(p0x, p0y); c.quadraticCurveTo(p1x, p1y, p2x, p2y); c.stroke();
  } else if (m === 'level' || m === 'level_small' || m === 'firm') {
    const w = (m === 'level_small' ? 0.075 : m === 'firm' ? 0.12 : 0.105) * MW;
    strokePath([[-w, MY + (m === 'firm' ? 0.006 : 0)], [w, MY]], m === 'firm' ? 0.046 : 0.036);
    if (m === 'firm') { strokePath([[-w - 0.012, MY + 0.02], [-w, MY + 0.004]], 0.03); strokePath([[w + 0.012, MY + 0.016], [w, MY]], 0.03); }
  } else if (m === 'open_o' || m === 'small_o') {
    const [mx, my] = P(0, MY);
    c.fillStyle = darkIn; ink(0.036);
    const s = m === 'small_o' ? 0.80 : 1.45;
    const oy = my + px(0.090 * (s - 1));   // keep the top edge, grow down (moustache clearance)
    c.beginPath(); c.ellipse(mx, oy, px(0.072 * s * MW), px(0.090 * s), 0, 0, Math.PI * 2); c.fill(); c.stroke();
  } else if (m === 'shout') {
    // panic: a big open shouting mouth with tongue (stays inside the lower face)
    const G = 1.5, RW = 0.120 * MW * G, RH = 0.118 * G;
    const [mx, my] = P(0, MY + 0.060 - RH);   // top edge stays where the small mouth's top was
    c.fillStyle = darkIn; ink(0.040);
    c.beginPath(); c.ellipse(mx, my, px(RW), px(RH), 0, 0, Math.PI * 2); c.fill();
    c.save(); c.clip();
    c.fillStyle = '#D9606A'; c.beginPath(); c.ellipse(mx, my + px(RH * 0.72), px(RW * 0.66), px(RH * 0.50), 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#FFF9F0'; c.fillRect(mx - px(RW), my - px(RH), px(2 * RW), px(RH * 0.34));
    c.restore();
    c.beginPath(); c.ellipse(mx, my, px(RW), px(RH), 0, 0, Math.PI * 2); c.stroke();
  } else if (m === 'grin' || m === 'laugh') {
    const r = (m === 'laugh' ? 0.200 : 0.150) * MW;
    const [mx, my] = P(0, MY + (m === 'laugh' ? 0.05 : 0.03));
    c.fillStyle = darkIn; ink(0.036);
    c.beginPath(); c.arc(mx, my, px(r), 0.05 * Math.PI, 0.95 * Math.PI); c.closePath(); c.fill();
    c.save(); c.clip();
    c.fillStyle = '#FFF9F0'; c.fillRect(mx - px(r), my, px(r * 2), px(r * 0.34));
    if (m === 'laugh') { c.fillStyle = '#D9606A'; c.beginPath(); c.ellipse(mx, my + px(r * 0.95), px(r * 0.55), px(r * 0.38), 0, 0, Math.PI * 2); c.fill(); }
    c.restore();
    c.beginPath(); c.arc(mx, my, px(r), 0.05 * Math.PI, 0.95 * Math.PI); c.closePath(); c.stroke();
  } else if (m === 'grit') {
    // angry: clenched teeth in a flat box mouth
    const w = 0.175 * MW, h = 0.092;
    const [mx, my] = P(0, MY - 0.015);
    c.fillStyle = '#FFF9F0'; ink(0.036);
    c.beginPath(); c.roundRect(mx - px(w), my - px(h / 2), px(2 * w), px(h), px(0.02)); c.fill(); c.stroke();
    ink(0.016);
    c.beginPath(); c.moveTo(mx - px(w), my); c.lineTo(mx + px(w), my); c.stroke();
    for (const k of [-0.5, 0, 0.5]) { c.beginPath(); c.moveTo(mx + px(w * k), my - px(h / 2)); c.lineTo(mx + px(w * k), my + px(h / 2)); c.stroke(); }
  }

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  _faceCache.set(key, tex);
  return tex;
}

// ------------------------------------------------------------------ Cohesive Sculpted 3D Hair Caps w/ Distinct Silhouettes!
function buildSculptedHairCap(style) {
  const cols = 48;
  const rows = 28;
  const positions = [];
  const indices = [];

  for (let row = 0; row <= rows; row++) {
    const v = row / rows;
    for (let col = 0; col <= cols; col++) {
      const u = col / cols;
      const angle = (u - 0.5) * Math.PI * 2;
      const frontAmt = Math.pow(Math.max(0, Math.cos(angle)), 1.5);
      const backAmt = Math.pow(Math.max(0, -Math.cos(angle)), 1.3);
      const sideAmt = Math.abs(Math.sin(angle));

      let latMin;
      let lift = 0.035;
      let quiffY = 0;
      let quiffX = 0;
      if (style === 'smooth_bob') {
        latMin = -0.78 + 1.34 * frontAmt - 0.14 * sideAmt * (1 - frontAmt);
        lift = 0.052 + 0.036 * (1 - v) * (1 - frontAmt);
      } else if (style === 'quiff_wave') {
        // Natural rounded side-swept modern quiff (soft asymmetric volume, ZERO Hershey-kiss peak!)
        latMin = -0.24 + 0.80 * frontAmt;
        const quiffBell = Math.exp(-Math.pow((angle - 0.42) / 1.15, 2)) * Math.sin(v * Math.PI);
        lift = 0.042 + 0.068 * quiffBell + 0.018 * Math.sin(angle * 3) * frontAmt * Math.sin(v * Math.PI);
        quiffY = 0.022 * quiffBell;
        quiffX = 0.042 * quiffBell;
      } else {
        // silver_crest: clean distinguished rounded silver side-part comb-over (ZERO pointy peak!)
        latMin = -0.24 + 0.84 * frontAmt;
        const crestBell = Math.exp(-Math.pow((angle + 0.30) / 1.25, 2)) * Math.sin(v * Math.PI * 0.92);
        lift = 0.040 + 0.046 * crestBell;
        quiffY = 0.016 * crestBell;
      }

      const lat = THREE.MathUtils.lerp(latMin, Math.PI * 0.5, v);
      const rimTaper = style === 'smooth_bob'
        ? (0.78 + 0.22 * Math.sin(v * Math.PI * 0.5))
        : Math.sin(Math.min(1, v * 3.5) * Math.PI * 0.5);
      const R = 0.502 + lift * rimTaper;
      const bobCurl = style === 'smooth_bob' ? (1 - v) * (1 - frontAmt) * -0.026 * backAmt : 0;
      const cosLat = Math.cos(lat);
      positions.push(
        (R + bobCurl) * cosLat * Math.sin(angle) + quiffX * rimTaper,
        R * Math.sin(lat) + quiffY * rimTaper,
        (R + bobCurl) * cosLat * Math.cos(angle),
      );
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

  const hull = g.clone();
  const hp = hull.attributes.position;
  const hn = hull.attributes.normal;
  const margin = 0.030;
  for (let i = 0; i < hp.count; i++) {
    hp.setXYZ(i, hp.getX(i) + hn.getX(i) * margin, hp.getY(i) + hn.getY(i) * margin, hp.getZ(i) + hn.getZ(i) * margin);
  }
  return {main: g, hull};
}

function SculptedHairCap({style, color}) {
  const {main, hull} = useMemo(() => buildSculptedHairCap(style), [style]);
  useEffect(() => () => {
    main.dispose();
    hull.dispose();
  }, [main, hull]);
  return (
    <group>
      <mesh geometry={main} castShadow>
        <meshToonMaterial color={color} side={THREE.DoubleSide} gradientMap={HEAD_TOON_RAMP} />
      </mesh>
      <mesh geometry={hull}>
        <meshBasicMaterial color={INK} side={THREE.BackSide} toneMapped={false} />
      </mesh>
    </group>
  );
}

function OutlinedMesh({geo, color, outline = 1.09, position = [0, 0, 0], rotation = [0, 0, 0], scale = [1, 1, 1]}) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh geometry={geo} castShadow>
        <meshToonMaterial color={color} gradientMap={HEAD_TOON_RAMP} />
      </mesh>
      <mesh geometry={geo} scale={[outline, outline, outline]}>
        <meshBasicMaterial color={INK} side={THREE.BackSide} toneMapped={false} />
      </mesh>
    </group>
  );
}

function OutlinedTaperTube({points, rStart, rMid, rEnd, color, outlineAdd = 0.017}) {
  const key = points.map((p) => p.join(',')).join('|') + `_${rStart}_${rMid}_${rEnd}_${outlineAdd}`;
  const {mainGeo, hullGeo} = useMemo(() => {
    const build = (add) => {
      const segs = 16;
      const sides = 12;
      const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
      const g = new THREE.TubeGeometry(curve, segs, 1, sides, false);
      const pos = g.attributes.position;
      const tmp = new THREE.Vector3();
      for (let i = 0; i <= segs; i++) {
        const t = i / segs;
        const c0 = curve.getPointAt(t);
        const r = (t < 0.5
          ? THREE.MathUtils.lerp(rStart, rMid, t * 2)
          : THREE.MathUtils.lerp(rMid, rEnd, (t - 0.5) * 2)) + add;
        for (let j = 0; j <= sides; j++) {
          const idx = i * (sides + 1) + j;
          tmp.fromBufferAttribute(pos, idx).sub(c0).multiplyScalar(Math.max(0.004, r)).add(c0);
          pos.setXYZ(idx, tmp.x, tmp.y, tmp.z);
        }
      }
      g.computeVertexNormals();
      return g;
    };
    return {mainGeo: build(0), hullGeo: build(outlineAdd)};
  }, [key]);
  useEffect(() => () => {
    mainGeo.dispose();
    hullGeo.dispose();
  }, [mainGeo, hullGeo]);
  return (
    <group>
      <mesh geometry={mainGeo}>
        <meshToonMaterial color={color} gradientMap={HEAD_TOON_RAMP} />
      </mesh>
      <mesh geometry={hullGeo}>
        <meshBasicMaterial color={INK} side={THREE.BackSide} toneMapped={false} />
      </mesh>
    </group>
  );
}

function ModernAccessories3D({role, profile}) {
  return (
    <group>
      {/* Distinct Sculpted Hair Caps (Everyday quiff, Inspector silver crest, Woman smooth bob) */}
      {(profile.hair === 'quiff_wave' || profile.hair === 'silver_crest' || profile.hair === 'smooth_bob') && (
        <SculptedHairCap style={profile.hair} color={profile.hairCol} />
      )}

      {/* Gold Shopkeeper: Fluffy 3D Sculpted Side Hair Tufts around a balding crown (INSTANT unique silhouette!) */}
      {profile.hair === 'balding_tufts' && (
        <group>
          {[-1, 1].map((s) => (
            <group key={s}>
              <OutlinedMesh geo={roundSphere} color={profile.hairCol} position={[s * 0.495, 0.08, -0.02]} scale={[0.105, 0.135, 0.125]} outline={1.22} />
              <OutlinedMesh geo={roundSphere} color={profile.hairCol} position={[s * 0.46, 0.19, -0.10]} scale={[0.095, 0.105, 0.115]} outline={1.22} />
            </group>
          ))}
          {/* Soft back hair cuff */}
          <OutlinedMesh geo={roundSphere} color={profile.hairCol} position={[0, 0.05, -0.45]} scale={[0.38, 0.16, 0.14]} outline={1.12} />
        </group>
      )}

      {/* Cleanly Centered Thin Bronze Round Glasses (Zero overlap with brows OR mustache!) */}
      {profile.glasses === 'round' && (
        <group position={[0, 0.052, 0.525]}>
          {[-1, 1].map((s) => (
            <group key={s} position={[s * 0.155, 0, -0.025]} rotation={[0, s * 0.24, 0]}>
              <mesh>
                <torusGeometry args={[0.145, 0.010, 10, 32]} />
                <meshBasicMaterial color="#6A4826" toneMapped={false} />
              </mesh>
              <mesh position={[0, 0, -0.004]}>
                <circleGeometry args={[0.140, 28]} />
                <meshBasicMaterial color="#E8F6FF" transparent opacity={0.14} depthWrite={false} />
              </mesh>
            </group>
          ))}
          <mesh position={[0, 0.012, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.009, 0.009, 0.045, 8]} />
            <meshBasicMaterial color="#6A4826" toneMapped={false} />
          </mesh>
        </group>
      )}

      {/* Clean Rectangular Dark Frames for Inspector (Zero overlap with bushy silver brows!) */}
      {profile.glasses === 'square' && (
        <group position={[0, 0.050, 0.525]}>
          {[-1, 1].map((s) => (
            <group key={s} position={[s * 0.158, 0, -0.025]} rotation={[0, s * 0.22, 0]}>
              <mesh position={[0, 0.125, 0]}><boxGeometry args={[0.275, 0.020, 0.015]} /><meshBasicMaterial color="#1F242D" toneMapped={false} /></mesh>
              <mesh position={[0, -0.125, 0]}><boxGeometry args={[0.275, 0.019, 0.015]} /><meshBasicMaterial color="#1F242D" toneMapped={false} /></mesh>
              <mesh position={[-0.130, 0, 0]}><boxGeometry args={[0.019, 0.26, 0.015]} /><meshBasicMaterial color="#1F242D" toneMapped={false} /></mesh>
              <mesh position={[0.130, 0, 0]}><boxGeometry args={[0.019, 0.26, 0.015]} /><meshBasicMaterial color="#1F242D" toneMapped={false} /></mesh>
              <mesh position={[0, 0, -0.004]}>
                <planeGeometry args={[0.245, 0.235]} />
                <meshBasicMaterial color="#DFF2FF" transparent opacity={0.16} depthWrite={false} />
              </mesh>
            </group>
          ))}
          <mesh position={[0, 0.028, 0]}><boxGeometry args={[0.055, 0.018, 0.015]} /><meshBasicMaterial color="#1F242D" toneMapped={false} /></mesh>
        </group>
      )}

      {/* 3D Mustaches */}
      {profile.mustache === 'curled' && (
        <group>
          {[-1, 1].map((s) => (
            <OutlinedTaperTube
              key={s} color={profile.hairCol} rStart={0.036} rMid={0.030} rEnd={0.011} outlineAdd={0.016}
              points={[
                [-s * 0.014, -0.132, 0.496],
                [s * 0.088, -0.143, 0.486],
                [s * 0.172, -0.135, 0.455],
                [s * 0.212, -0.097, 0.430],
              ]}
            />
          ))}
        </group>
      )}

      {profile.mustache === 'trim' && (
        <group>
          {[-1, 1].map((s) => (
            <OutlinedTaperTube
              key={s} color={profile.hairCol} rStart={0.026} rMid={0.023} rEnd={0.011} outlineAdd={0.014}
              points={[
                [-s * 0.014, -0.098, 0.502],
                [s * 0.078, -0.106, 0.494],
                [s * 0.142, -0.118, 0.472],
              ]}
            />
          ))}
        </group>
      )}

      {/* Shady Seller / Exec: Slick 3D Tilted Charcoal Fedora Hat w/ Crimson Ribbon Band! */}
      {profile.headwear === 'fedora' && (
        <group position={[0, 0.34, -0.01]} rotation={[-0.08, 0, -0.06]}>
          {/* Wide curved brim */}
          <mesh scale={[1.05, 0.065, 1.12]} castShadow>
            <cylinderGeometry args={[0.68, 0.72, 0.55, 36]} />
            <meshToonMaterial color="#2A303B" gradientMap={HEAD_TOON_RAMP} />
          </mesh>
          <mesh scale={[1.10, 0.115, 1.17]}>
            <cylinderGeometry args={[0.68, 0.72, 0.55, 36]} />
            <meshBasicMaterial color={INK} side={THREE.BackSide} toneMapped={false} />
          </mesh>
          {/* Tapered fedora crown */}
          <mesh position={[0, 0.20, 0]} castShadow>
            <cylinderGeometry args={[0.37, 0.47, 0.38, 32]} />
            <meshToonMaterial color="#313845" gradientMap={HEAD_TOON_RAMP} />
          </mesh>
          <mesh position={[0, 0.20, 0]} scale={[1.07, 1.07, 1.07]}>
            <cylinderGeometry args={[0.37, 0.47, 0.38, 32]} />
            <meshBasicMaterial color={INK} side={THREE.BackSide} toneMapped={false} />
          </mesh>
          {/* Crimson silk hatband */}
          <mesh position={[0, 0.065, 0]}>
            <cylinderGeometry args={[0.455, 0.475, 0.095, 32]} />
            <meshToonMaterial color="#B82836" gradientMap={HEAD_TOON_RAMP} />
          </mesh>
        </group>
      )}

      {/* Workshop Engineer: Raised Navy Mechanic Cap + 3D Industrial Safety Goggles resting on the cap! */}
      {profile.headwear === 'cap_goggles' && (
        <group position={[0, 0.12, -0.02]} rotation={[-0.12, 0, 0]}>
          <mesh scale={[1.05, 0.92, 1.05]} castShadow>
            <sphereGeometry args={[0.485, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.42]} />
            <meshToonMaterial color="#344F68" gradientMap={HEAD_TOON_RAMP} />
          </mesh>
          <mesh scale={[1.105, 0.98, 1.105]}>
            <sphereGeometry args={[0.485, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.42]} />
            <meshBasicMaterial color={INK} side={THREE.BackSide} toneMapped={false} />
          </mesh>
          <mesh position={[0, 0.455, 0]}>
            <sphereGeometry args={[0.040, 14, 10]} />
            <meshToonMaterial color="#E0AE4C" gradientMap={HEAD_TOON_RAMP} />
          </mesh>
          {/* Cap visor cleanly clearing eyebrows */}
          <group position={[0, 0.20, 0.43]} rotation={[0.04, 0, 0]}>
            <mesh scale={[0.41, 0.036, 0.27]} castShadow>
              <cylinderGeometry args={[1, 1.04, 1, 24]} />
              <meshToonMaterial color="#24384C" gradientMap={HEAD_TOON_RAMP} />
            </mesh>
            <mesh scale={[0.445, 0.068, 0.305]}>
              <cylinderGeometry args={[1, 1.04, 1, 24]} />
              <meshBasicMaterial color={INK} side={THREE.BackSide} toneMapped={false} />
            </mesh>
          </group>
          {/* 3D INDUSTRIAL SAFETY GOGGLES pushed up onto the cap front! */}
          <group position={[0, 0.30, 0.42]} rotation={[-0.36, 0, 0]}>
            {/* Elastic dark goggle strap wrapping around cap */}
            <mesh position={[0, -0.02, -0.40]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.45, 0.022, 8, 32]} />
              <meshBasicMaterial color="#1C1A18" toneMapped={false} />
            </mesh>
            {[-1, 1].map((s) => (
              <group key={s} position={[s * 0.135, 0, 0]} rotation={[0, s * 0.22, 0]}>
                {/* Bold dark-amber/bronze industrial goggle rim */}
                <mesh>
                  <torusGeometry args={[0.105, 0.024, 10, 24]} />
                  <meshToonMaterial color="#C89342" gradientMap={HEAD_TOON_RAMP} />
                </mesh>
                <mesh>
                  <torusGeometry args={[0.105, 0.035, 10, 24]} />
                  <meshBasicMaterial color={INK} side={THREE.BackSide} toneMapped={false} />
                </mesh>
                {/* Cool cyan safety glass lens */}
                <mesh position={[0, 0, 0.008]}>
                  <circleGeometry args={[0.095, 24]} />
                  <meshBasicMaterial color="#8CE0F5" toneMapped={false} />
                </mesh>
                {/* Crisp white glass specular slash */}
                <mesh position={[0.028, 0.025, 0.012]} rotation={[0, 0, -0.5]}>
                  <planeGeometry args={[0.022, 0.085]} />
                  <meshBasicMaterial color="#FFFFFF" toneMapped={false} />
                </mesh>
              </group>
            ))}
            <mesh position={[0, 0, 0.01]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.018, 0.018, 0.08, 8]} />
              <meshBasicMaterial color={INK} toneMapped={false} />
            </mesh>
          </group>
        </group>
      )}

      {HEADWEAR_EXT[profile.headwear] ? React.createElement(HEADWEAR_EXT[profile.headwear], {profile}) : null}
      {HEADWEAR_EXT['hair:' + profile.hair] ? React.createElement(HEADWEAR_EXT['hair:' + profile.hair], {profile}) : null}
      {/* Journalist / Woman: Sleek Cream-Coral 3D Headband + Symmetrical Gold Hoop Earrings! */}
      {profile.headwear === 'headband' && (
        <group>
          <group position={[0, 0.03, 0.02]} rotation={[0.18, 0, 0]}>
            <mesh castShadow>
              <torusGeometry args={[0.535, 0.030, 10, 36, Math.PI]} />
              <meshToonMaterial color="#F2D7B4" gradientMap={HEAD_TOON_RAMP} />
            </mesh>
            <mesh>
              <torusGeometry args={[0.535, 0.044, 10, 36, Math.PI]} />
              <meshBasicMaterial color={INK} side={THREE.BackSide} toneMapped={false} />
            </mesh>
          </group>
          {/* Symmetrical gold hoop earrings peeking neatly on BOTH sides! */}
          {[-1, 1].map((s) => (
            <group key={s} position={[s * 0.545, -0.15, 0.08]} rotation={[0, Math.PI / 2, 0]}>
              <mesh><torusGeometry args={[0.046, 0.014, 10, 18]} /><meshToonMaterial color="#F4CB62" gradientMap={HEAD_TOON_RAMP} /></mesh>
              <mesh><torusGeometry args={[0.046, 0.026, 10, 18]} /><meshBasicMaterial color={INK} side={THREE.BackSide} toneMapped={false} /></mesh>
            </group>
          ))}
        </group>
      )}
    </group>
  );
}

export function ModernHead({role = 'everyday', skin = '#EDB886', face = 'calm', diameter = 0.46}) {
  const profile = MODERN_PROFILES[role] ?? MODERN_PROFILES.everyday;
  const wrapMap = useMemo(() => paintModernWrap360(role, profile, skin), [role, profile, skin]);
  const faceMap = useMemo(() => paintModernFace(role, profile, skin, face), [role, profile, skin, face]);

  return (
    <group scale={[diameter, diameter, diameter]}>
      <mesh geometry={ROUND_SKULL_UV_GEO} castShadow>
        <meshToonMaterial map={wrapMap} gradientMap={HEAD_TOON_RAMP} />
      </mesh>
      <mesh geometry={SKULL_GEO} scale={[1.064, 1.064, 1.064]}>
        <meshBasicMaterial color={INK} side={THREE.BackSide} toneMapped={false} />
      </mesh>
      <mesh geometry={FACE_DECAL_GEO}>
        <meshBasicMaterial map={faceMap} transparent alphaTest={0.05} toneMapped={false} depthWrite={false} />
      </mesh>
      <ModernAccessories3D role={role} profile={profile} />
    </group>
  );
}
