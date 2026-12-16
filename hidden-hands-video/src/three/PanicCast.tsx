import {escapeHip, escapeLeg} from './plEscapeMotion.mjs';
// @ts-nocheck
// PANIC LAB character kit v1 (15 Nov 2026). Channel 2 only: not the Hidden Hands cast (toon4.tsx).
// Built the same way as the Binance cast: characters in code (three.js inside Remotion), checked as a
// lineup still, animated here, then each frame exported as .glb and rendered in Blender (blender/bridge_render.py).
// Design (skill panic-lab-3d-visuals, panic-lab/characters.md): the "Zombie Outbreak" stickman language in 3D
// ink-toon: white round head with dot eyes, black stick legs and ball hands, one signature outfit, bold outlines.
//   hero  = "you": blonde high ponytail with a swept fringe, red hoodie with the hood DOWN, white sneakers
//   fever = the hero wrapped in a blue plaid blanket, sick face (no thermometer: it read as a cigarette)
//   zombies = office (shirt, red tie, slacks), tee (torn mustard tee, shorts), overalls (plaid shirt, denim)
// Height ~4.2 units (head 30%), like toon4, so sets and cameras transfer.
import * as THREE from 'three';
import React, {useMemo} from 'react';
import {Part, ToonCtx, canvasTex, INK, outlineMaterial, bodyProfile, FACE_PHI, FACE_THETA, PX} from './toon3d';
import {BoyHair, boyOutfit} from './PanicBoy';

export const R = 0.62;          // head radius
export const LEG = 1.72;        // hip height
const TH = 1.25;         // torso height
const FW = FACE_PHI * PX;
const FH = Math.round(FACE_THETA * PX);

// ---------- ramps (flat toon: two steps on skin, three on clothes) ----------
const ramp = (vals) => {
  const d = new Uint8Array(vals.flatMap((v) => [v, v, v, 255]));
  const t = new THREE.DataTexture(d, vals.length, 1, THREE.RGBAFormat);
  t.minFilter = t.magFilter = THREE.NearestFilter;
  t.needsUpdate = true;
  return t;
};
let _skin = null;
export const skinRamp = () => _skin || (_skin = ramp([214, 255]));

// ---------- faces ----------
function drawFacePL(c, W, H, expr) {
  const cx = W / 2, cy = H / 2;
  const rad = (x, y) => [cx + x * PX, cy - y * PX];   // radians on the head -> canvas pixels
  const EX = 0.30, EY = 0.04;
  c.lineCap = 'round';
  c.lineJoin = 'round';
  c.strokeStyle = INK;
  c.fillStyle = INK;
  const line = (pts, w) => {
    c.lineWidth = w;
    c.beginPath();
    pts.forEach(([x, y], i) => { const [px, py] = rad(x, y); i ? c.lineTo(px, py) : c.moveTo(px, py); });
    c.stroke();
  };
  const curve = (x0, y0, x1, y1, bend, n = 14) => Array.from({length: n + 1}, (_, i) => [x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n + bend * Math.sin(Math.PI * i / n)]);
  const ell = (x, y, rx, ry, fill, stroke = null, w = 0) => {
    const [px, py] = rad(x, y);
    c.beginPath();
    c.ellipse(px, py, rx * PX, ry * PX, 0, 0, Math.PI * 2);
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = w; c.stroke(); }
    c.fillStyle = INK;
    c.strokeStyle = INK;
  };
  const brows = (kind, w = 26) => [-1, 1].forEach((s) => {
    if (kind === 'up') line(curve(s * 0.46, EY + 0.20, s * 0.15, EY + 0.30, 0.02), w);
    else if (kind === 'down') line(curve(s * 0.46, EY + 0.30, s * 0.14, EY + 0.21, 0), w + 4);
    else line(curve(s * 0.44, EY + 0.24, s * 0.15, EY + 0.26, 0.035), w);
  });
  const dots = (rx = 0.075, ry = 0.1) => [-1, 1].forEach((s) => {
    ell(s * EX, EY, rx, ry, INK);
    ell(s * EX - 0.024, EY + 0.04, 0.022, 0.028, '#FFFFFF');
  });
  const poly = (pts, fill) => {
    c.beginPath();
    pts.forEach(([x, y], i) => { const [px, py] = rad(x, y); i ? c.lineTo(px, py) : c.moveTo(px, py); });
    c.closePath();
    c.fillStyle = fill;
    c.fill();
    c.fillStyle = INK;
  };
  const sweat = (x, y) => {
    const [px, py] = rad(x, y);
    c.fillStyle = '#8FD3F4';
    c.lineWidth = 6;
    c.beginPath();
    c.moveTo(px, py - 44);
    c.quadraticCurveTo(px + 26, py + 4, px, py + 20);
    c.quadraticCurveTo(px - 26, py + 4, px, py - 44);
    c.fill();
    c.stroke();
    c.fillStyle = INK;
  };
  switch (expr) {
    case 'determined':
      brows('down'); dots(0.07, 0.09);
      line(curve(-0.12, -0.31, 0.12, -0.31, 0), 18);
      break;
    case 'worried':
      brows('up'); dots();
      line(curve(-0.12, -0.33, 0.12, -0.33, 0.05), 16);
      sweat(0.52, 0.36);
      break;
    case 'scared':
      brows('up');
      [-1, 1].forEach((s) => { ell(s * EX, EY, 0.12, 0.14, '#FFFFFF', INK, 14); ell(s * EX, EY - 0.01, 0.038, 0.042, INK); });
      ell(0, -0.34, 0.065, 0.085, INK);
      sweat(0.55, 0.32);
      break;
    case 'relieved':
      brows('flat');
      [-1, 1].forEach((s) => line(curve(s * EX - 0.09, EY - 0.02, s * EX + 0.09, EY - 0.02, 0.07), 20));
      line(curve(-0.14, -0.27, 0.14, -0.27, -0.08), 17);
      break;
    case 'fever':
      brows('up');
      [-1, 1].forEach((s) => {
        // droopy half-shut eye: the lower half of the dot under a heavy lid
        c.save();
        const [lx, ly] = rad(s * EX - 0.12, EY - 0.03);
        c.beginPath();
        c.rect(lx, ly, 0.24 * PX, 0.2 * PX);
        c.clip();
        ell(s * EX, EY - 0.04, 0.075, 0.075, INK);
        c.restore();
        line(curve(s * EX - 0.11, EY - 0.03, s * EX + 0.11, EY - 0.03, 0.035), 16);
      });
      [-1, 1].forEach((s) => ell(s * 0.42, -0.16, 0.13, 0.075, 'rgba(232,70,70,0.85)'));
      line([[-0.12, -0.35], [-0.06, -0.31], [0, -0.35], [0.06, -0.31], [0.12, -0.35]], 15);
      sweat(0.55, 0.34);
      break;
    case 'zombie_hungry':
    case 'zombie_shut':
      [-1, 1].forEach((s) => {
        ell(s * EX, EY - 0.02, 0.19, 0.17, 'rgba(26,44,22,0.62)');
        ell(s * EX, EY - 0.02, 0.10, 0.10, '#ECECD6', INK, 12);
        ell(s * EX + (s < 0 ? 0.025 : -0.02), EY - 0.03, 0.028, 0.028, INK);
        line([[s * 0.50, EY + 0.18], [s * 0.14, EY + 0.09]], 30);
      });
      if (expr === 'zombie_hungry') {
        const m = [[-0.20, -0.30], [0.20, -0.27], [0.16, -0.46], [-0.15, -0.48]];
        poly(m, '#1E1010');
        line([...m, m[0]], 13);
        [-0.12, -0.02, 0.09].forEach((x) => poly([[x, -0.29], [x + 0.07, -0.285], [x + 0.065, -0.34], [x + 0.005, -0.345]], '#E8E2C4'));
        poly([[0.03, -0.47], [0.10, -0.465], [0.095, -0.42], [0.035, -0.425]], '#E8E2C4');
      } else {
        line([[-0.18, -0.33], [-0.05, -0.36], [0.06, -0.32], [0.18, -0.36]], 17);
      }
      line([[0.38, 0.42], [0.54, 0.31]], 10);
      [0.25, 0.5, 0.75].forEach((t) => {
        const x = 0.38 + 0.16 * t, y = 0.42 - 0.11 * t;
        line([[x - 0.03, y - 0.045], [x + 0.03, y + 0.045]], 8);
      });
      break;
    case 'idea':
      // a spark: brows high, big shiny eyes, a small open smile
      [-1, 1].forEach((sd) => line(curve(sd * 0.44, EY + 0.30, sd * 0.15, EY + 0.33, 0.04), 24));
      dots(0.085, 0.115);
      [-1, 1].forEach((sd) => ell(sd * EX + 0.03, EY + 0.05, 0.022, 0.028, '#FFFFFF'));
      ell(0, -0.29, 0.07, 0.05, INK);
      break;
    case 'hopeful':
      brows('up', 22); dots(0.075, 0.1);
      line(curve(-0.11, -0.29, 0.11, -0.29, -0.05), 16);
      break;
    case 'terrified':
      // frozen: steep brows, wide ring eyes with tiny pupils, a trembling mouth, two sweat drops
      [-1, 1].forEach((sd) => line(curve(sd * 0.46, EY + 0.20, sd * 0.14, EY + 0.34, 0.02), 26));
      [-1, 1].forEach((sd) => { ell(sd * EX, EY, 0.135, 0.155, '#FFFFFF', INK, 14); ell(sd * EX, EY - 0.01, 0.028, 0.03, INK); });
      line([[-0.13, -0.34], [-0.065, -0.31], [0, -0.345], [0.065, -0.31], [0.13, -0.34]], 14);
      sweat(0.55, 0.34); sweat(-0.57, 0.2);
      break;
    case 'panic':
      // running for her life: brows up, ring eyes, a big open shouting mouth, sweat flying
      [-1, 1].forEach((sd) => line(curve(sd * 0.46, EY + 0.22, sd * 0.14, EY + 0.33, 0.02), 26));
      [-1, 1].forEach((sd) => { ell(sd * EX, EY + 0.01, 0.12, 0.14, '#FFFFFF', INK, 13); ell(sd * EX, EY, 0.04, 0.045, INK); });
      ell(0, -0.34, 0.11, 0.13, '#3A1414', INK, 12);
      sweat(0.56, 0.36); sweat(-0.58, 0.28);
      break;
    case 'zombie_listen':
      [-1, 1].forEach((sd) => {
        ell(sd * EX, EY - 0.02, 0.19, 0.17, 'rgba(26,44,22,0.62)');
        ell(sd * EX, EY - 0.02, 0.10, 0.10, '#ECECD6', INK, 12);
        ell(sd * EX + 0.04, EY + 0.02, 0.03, 0.03, INK);      // both pupils turned up and to one side: listening
        line([[sd * 0.50, EY + 0.22], [sd * 0.14, EY + 0.16]], 26);
      });
      ell(0, -0.34, 0.06, 0.08, '#1E1010', INK, 10);
      line([[0.38, 0.42], [0.54, 0.31]], 10);
      break;
    default: // neutral
      brows('flat'); dots();
      line(curve(-0.10, -0.30, 0.10, -0.30, -0.03), 17);
  }
  if (!expr.startsWith('zombie') && !['fever', 'terrified', 'panic'].includes(expr)) {
    [-1, 1].forEach((s) => ell(s * 0.44, -0.15, 0.10, 0.06, 'rgba(240,120,110,0.30)'));
  }
}
const FACES = {};
export const facePL = (expr) => FACES[expr] || (FACES[expr] = canvasTex(FW, FH, (c, w, h) => drawFacePL(c, w, h, expr)));

// ---------- outfit textures (1024 x 512 around the torso; front centre at x = 512, top of the torso at y = 0) ----------
const stains = (c, col, n, seed, x0 = 120, w = 780, y0 = 60, h = 400) => {
  c.fillStyle = col;
  for (let i = 0; i < n; i++) {
    c.beginPath();
    c.ellipse(x0 + ((i * 263 + seed * 97) % w), y0 + ((i * 131 + seed * 53) % h), 14 + (i % 4) * 9, 9 + (i % 3) * 6, i * 0.7, 0, Math.PI * 2);
    c.fill();
  }
};
const tear = (c, x, y, s = 1) => {
  c.fillStyle = '#24170F';
  c.beginPath();
  // a jagged horizontal rip (v1 was symmetric and read as a black star)
  const pts = [[-34, -4], [-20, -12], [-8, -6], [4, -15], [18, -8], [36, -12], [28, 2], [14, 8], [2, 3], [-12, 11], [-26, 6]];
  pts.forEach(([px, py], i) => (i ? c.lineTo(x + px * s, y + py * s) : c.moveTo(x + px * s, y + py * s)));
  c.closePath();
  c.fill();
};
function drawOutfitPL(c, W, H, kind) {
  const fx = W / 2;
  if (kind === 'hoodie') {
    c.fillStyle = '#D8261E';
    c.fillRect(0, 0, W, H);
    c.fillStyle = '#A8170F';
    c.fillRect(0, H * 0.9, W, H * 0.1);                    // ribbed hem
    c.strokeStyle = INK;
    c.lineWidth = 6;
    c.beginPath();                                          // kangaroo pocket
    c.moveTo(fx - 140, H * 0.6);
    c.lineTo(fx + 140, H * 0.6);
    c.lineTo(fx + 170, H * 0.84);
    c.lineTo(fx - 170, H * 0.84);
    c.closePath();
    c.fillStyle = '#B91D16';
    c.fill();
    c.stroke();
    c.fillStyle = '#F7F4EC';                                // drawstrings
    [-1, 1].forEach((s) => {
      c.fillRect(fx + s * 32 - 5, 10, 10, 120);
      c.beginPath();
      c.arc(fx + s * 32, 134, 10, 0, Math.PI * 2);
      c.fill();
    });
  } else if (kind === 'office') {
    c.fillStyle = '#E6E3D6';
    c.fillRect(0, 0, W, H);
    stains(c, 'rgba(96,110,60,0.32)', 16, 1);
    stains(c, 'rgba(90,60,40,0.30)', 10, 2);
    c.strokeStyle = 'rgba(0,0,0,0.25)';
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(fx + 14, 0);
    c.lineTo(fx + 14, H);
    c.stroke();
    c.fillStyle = '#B51F2A';                                // loose, crooked tie
    c.beginPath();
    c.moveTo(fx - 16, 8);
    c.lineTo(fx + 16, 8);
    c.lineTo(fx + 30, 210);
    c.lineTo(fx + 14, 236);
    c.lineTo(fx - 2, 212);
    c.closePath();
    c.fill();
    c.strokeStyle = INK;
    c.lineWidth = 5;
    c.stroke();
    tear(c, fx - 120, 300, 1.3);
    tear(c, fx + 170, 180, 0.9);
  } else if (kind === 'tee') {
    c.fillStyle = '#C99A2E';
    c.fillRect(0, 0, W, H);
    stains(c, 'rgba(80,60,20,0.30)', 14, 3);
    c.fillStyle = '#A27A1E';
    c.fillRect(0, 0, W, 26);
    tear(c, fx + 90, 220, 1.4);
    tear(c, fx - 160, 360, 1.0);
    tear(c, fx - 40, 120, 0.7);
  } else if (kind === 'overalls') {
    // plaid shirt on top, denim bib and trousers below
    c.fillStyle = '#B8452F';
    c.fillRect(0, 0, W, H);
    c.fillStyle = 'rgba(40,10,8,0.35)';
    for (let x = 0; x < W; x += 64) c.fillRect(x, 0, 18, H);
    for (let y = 0; y < H; y += 64) c.fillRect(0, y, W, 18);
    c.fillStyle = '#3B5D9A';
    c.fillRect(0, H * 0.5, W, H * 0.5);
    c.fillRect(fx - 150, H * 0.18, 300, H * 0.4);           // bib
    stains(c, 'rgba(20,30,50,0.35)', 12, 4, 100, 820, 280, 220);
    c.strokeStyle = '#E8C33A';
    c.setLineDash([12, 10]);
    c.lineWidth = 5;
    c.strokeRect(fx - 140, H * 0.2, 280, H * 0.36);
    c.setLineDash([]);
    c.fillStyle = '#3B5D9A';
    [-1, 1].forEach((s) => c.fillRect(fx + s * 110 - 22, 0, 44, H * 0.2));  // straps
    c.fillStyle = '#E8C33A';
    [-1, 1].forEach((s) => { c.beginPath(); c.arc(fx + s * 110, H * 0.21, 14, 0, Math.PI * 2); c.fill(); });
    tear(c, fx + 220, 400, 1.1);
  }
}
const OUTFITS = {};
const outfitPL = (k) => OUTFITS[k] || (OUTFITS[k] = canvasTex(1024, 512, (c, w, h) => drawOutfitPL(c, w, h, k)));

const plaidTex = () =>
  OUTFITS.__plaid ||
  (OUTFITS.__plaid = (() => {
    const t = canvasTex(512, 512, (c, w, h) => {
      c.fillStyle = '#3F66A8';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#EDE2BE';
      for (let x = 0; x < w; x += 64) c.fillRect(x, 0, 12, h);
      for (let y = 0; y < h; y += 64) c.fillRect(0, y, w, 12);
      c.fillStyle = 'rgba(20,30,60,0.35)';
      for (let x = 32; x < w; x += 64) c.fillRect(x, 0, 6, h);
      for (let y = 32; y < h; y += 64) c.fillRect(0, y, w, 6);
    });
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(4, 2);
    return t;
  })());

// ---------- looks ----------
export const PL_LOOKS = {
  hero: {kind: 'hero', outfit: 'hoodie', sleeve: '#D8261E', cuff: '#A8170F', skin: '#F7F2E8', hair: '#F2B630', hairDark: '#C98A14'},
  fever: {kind: 'hero', outfit: 'hoodie', sleeve: '#D8261E', cuff: '#A8170F', skin: '#F7F2E8', hair: '#F2B630', hairDark: '#C98A14', blanket: true},
  zOffice: {kind: 'zombie', outfit: 'office', sleeve: '#E6E3D6', cuff: null, skin: '#5E8A4A', trousers: '#3A3D48', trouserLen: 1.0, shoe: '#2A1E16', bw: 0.92, bh: 1.08, lh: 1.08, hunch: 0.32},
  zTee: {kind: 'zombie', outfit: 'tee', sleeve: '#C99A2E', shortSleeve: true, skin: '#5E8A4A', trousers: '#5B4632', trouserLen: 0.42, shoe: '#3A2A1E', bw: 1.0, bh: 1.0, lh: 1.0, hunch: 0.26},
  zOveralls: {kind: 'zombie', outfit: 'overalls', sleeve: '#B8452F', cuff: '#3B5D9A', skin: '#5E8A4A', trousers: '#3B5D9A', trouserLen: 0.72, shoe: '#2A1E16', bw: 1.22, bh: 0.9, lh: 0.88, hunch: 0.4},
};

// arm poses: [elbow, wrist] in torso coordinates (y up from the hips, +z = facing direction), s = side
export const PL_ARM = {
  down: (s) => [[s * 0.42, 0.62, 0.02], [s * 0.46, 0.18, 0.08]],
  ready: (s) => [[s * 0.48, 0.64, 0.14], [s * 0.34, 0.40, 0.40]],
  hug: (s) => [[s * 0.44, 0.60, 0.24], [s * 0.12, 0.86, 0.42]],
  wave: (s) => [[s * 0.66, 1.30, 0.10], [s * 0.72, 1.82, 0.14]],
  point: (s) => [[s * 0.52, 1.00, 0.36], [s * 0.70, 1.12, 0.86]],
  hush: (s) => [[s * 0.40, 0.74, 0.40], [s * 0.04, 1.62, 0.62]],
  reach: (s) => [[s * 0.36, 0.96, 0.46], [s * 0.30, 0.84, 0.98]],
  dangle: (s) => [[s * 0.38, 0.70, 0.36], [s * 0.34, 0.34, 0.64]],
};
export const v3 = (a) => new THREE.Vector3(a[0], a[1], a[2]);

const StickArm = ({s, pose, L}) => {
  const [E, W] = typeof pose === 'object' ? [pose.E, pose.W] : (PL_ARM[pose] || PL_ARM.down)(s);
  const S = [s * 0.30, 1.06, 0];
  const key = E.concat(W).map((v) => v.toFixed(3)).join(',');
  const g = useMemo(() => {
    const full = new THREE.CatmullRomCurve3([v3(S), v3(E), v3(W)]);
    const pts = full.getPoints(40);
    const cut = L.shortSleeve ? 12 : L.kind === 'zombie' && L.outfit === 'overalls' ? 22 : 34;  // where the sleeve ends
    const sleeve = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.slice(0, cut + 1)), 24, 0.09, 12, false);
    const stick = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.slice(cut - 1)), 16, 0.045, 8, false);
    const end = pts[cut];
    const dir = pts[cut].clone().sub(pts[cut - 1]).normalize();
    return {sleeve, stick, end, dir, wrist: v3(W)};
  }, [key, s, L.shortSleeve, L.outfit]);
  const q = useMemo(() => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), g.dir), [g]);
  const capGeo = useMemo(() => new THREE.SphereGeometry(0.09, 16, 12), []);
  const cuffGeo = useMemo(() => new THREE.CylinderGeometry(0.1, 0.1, 0.07, 16), []);
  const ball = useMemo(() => new THREE.SphereGeometry(0.11, 18, 14), []);
  return (
    <group>
      <Part geo={capGeo} color={L.sleeve} line={0.018} position={S} />
      <Part geo={g.sleeve} color={L.sleeve} line={0.018} />
      {L.cuff && <Part geo={cuffGeo} color={L.cuff} line={0.012} position={g.end} quaternion={q} />}
      <Part geo={g.stick} color="#141414" line={0} />
      <Part geo={ball} color="#141414" line={0.012} position={g.wrist} />
    </group>
  );
};

// a torso: the shared bean profile, with a ragged hem for zombies
const torsoGeo = (ragged) => {
  const geo = new THREE.LatheGeometry(bodyProfile(TH, 0.38), 64, Math.PI, Math.PI * 2);
  if (ragged) {
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i);
      if (y > 0.32) continue;
      const a = Math.atan2(p.getX(i), p.getZ(i));
      const zig = Math.abs(((a * 7) / Math.PI) % 2) - 0.5;   // sawtooth around the hem
      p.setY(i, y + (0.32 - y) * 0.0 + zig * 0.1 * (1 - y / 0.32));
    }
    geo.computeVertexNormals();
  }
  return geo;
};

export const HeroHair = ({L}) => {
  const g = useMemo(() => {
    const cap = new THREE.SphereGeometry(R * 1.06, 48, 24, 0, Math.PI * 2, 0, 1.3);
    const fringe = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([v3([0.28, 0.80, 0.56]).multiplyScalar(R), v3([0.05, 0.72, 0.76]).multiplyScalar(R), v3([-0.22, 0.58, 0.86]).multiplyScalar(R), v3([-0.52, 0.42, 0.84]).multiplyScalar(R)]), 24, R * 0.15, 12, false);
    const tip = new THREE.SphereGeometry(R * 0.15, 14, 10);
    const lock = new THREE.SphereGeometry(R * 0.5, 20, 14);
    lock.scale(0.34, 0.95, 0.5);
    const tie = new THREE.TorusGeometry(R * 0.16, R * 0.06, 8, 18);
    // the high ponytail: a chain of overlapping spheres that swings up, back and out to the side
    // it swings out past the right side of the head so it reads from the front (v1 hid behind the head)
    const path = new THREE.CatmullRomCurve3([v3([0.05, 0.86, -0.70]), v3([0.45, 1.12, -0.92]), v3([0.98, 0.92, -0.82]), v3([1.18, 0.38, -0.58]), v3([1.12, -0.05, -0.40])].map((v) => v.multiplyScalar(R)));
    const tail = Array.from({length: 14}, (_, i) => {
      const t = i / 13;
      return {p: path.getPoint(t), r: R * (0.22 + 0.12 * Math.sin(Math.PI * Math.min(1, t * 1.25)) - 0.17 * t * t)};
    });
    return {cap, fringe, tip, lock, tie, tail, ball: new THREE.SphereGeometry(1, 18, 14)};
  }, []);
  return (
    <group>
      <Part geo={g.cap} color={L.hair} line={0.03} rotation={[-0.52, 0, 0]} />
      <Part geo={g.fringe} color={L.hair} line={0.022} />
      <Part geo={g.tip} color={L.hair} line={0.02} position={[-0.52 * R, 0.42 * R, 0.84 * R]} />
      {[-1, 1].map((s) => (
        <Part key={s} geo={g.lock} color={L.hair} line={0.02} position={[s * R * 0.93, -R * 0.08, R * 0.12]} rotation={[0, 0, s * 0.12]} />
      ))}
      {g.tail.map((k, i) => (
        <Part key={i} geo={g.ball} color={L.hair} line={i === 0 ? 0 : 0.02} position={k.p} scale={[k.r, k.r, k.r]} />
      ))}
      <Part geo={g.tie} color="#D8261E" line={0.012} position={[0.05 * R, 0.84 * R, -0.66 * R]} rotation={[1.0, 0.2, 0]} />
    </group>
  );
};

export const Blanket = () => {
  const g = useMemo(() => {
    const pts = [];
    const N = 24;
    for (let j = 0; j <= N; j++) {
      const t = j / N;   // 0 = hem (knees), 1 = neck
      pts.push(new THREE.Vector2(0.98 - 0.62 * Math.pow(t, 0.8), -0.62 + t * (TH + 0.70)));
    }
    const gap = 0.42;
    const geo = new THREE.LatheGeometry(pts, 96, gap / 2, Math.PI * 2 - gap);
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {   // vertical folds that grow toward the hem
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      const a = Math.atan2(x, z);
      const k = Math.max(0, (TH + 0.08 - y) / (TH + 0.7));
      const f = 1 + 0.08 * k * Math.sin(a * 9);
      p.setXYZ(i, x * f, y, z * f);
    }
    geo.computeVertexNormals();
    const roll = new THREE.TorusGeometry(0.40, 0.12, 12, 32);
    return {geo, roll};
  }, []);
  const tex = useMemo(() => plaidTex(), []);
  const toon = React.useContext(ToonCtx);
  const mat = useMemo(() => new THREE.MeshToonMaterial({color: '#ffffff', map: tex, gradientMap: ramp([170, 220, 255]), side: THREE.DoubleSide}), [tex]);
  const om = useMemo(() => outlineMaterial(0.022), []);
  return (
    <group>
      <mesh geometry={g.geo} material={mat} castShadow receiveShadow />
      <mesh geometry={g.geo} material={om} />
      <Part geo={g.roll} map={tex} color="#ffffff" line={0.02} position={[0, TH + 0.04, -0.02]} rotation={[Math.PI / 2, 0, 0]} />
    </group>
  );
};

// ---------- the character ----------
// pose props: armL/armR (PL_ARM name or {E, W}), expr, headTurn [pitch, yaw, roll], lean (extra forward lean),
// walk (phase in radians, null = standing), drag (zombie: one leg trails), t (frame, for idle life)
export const PanicToon = ({look, expr = 'neutral', armL = 'down', armR = 'down', position = [0, 0, 0], rotation = [0, 0, 0], scale = 1, headTurn = [0, 0, 0], lean = 0, walk = null, drag = 0, t = 0, motion = null, held = null}) => {
  const L = look;
  const zombie = L.kind === 'zombie';
  const bw = L.bw || 1, bh = L.bh || 1, lh = L.lh || 1;
  const leg = LEG * lh;
  const g = useMemo(
    () => ({
      torso: torsoGeo(zombie),
      head: new THREE.SphereGeometry(R, 64, 48),
      face: new THREE.SphereGeometry(R * 1.004, 64, 48, Math.PI / 2 - FACE_PHI / 2, FACE_PHI, Math.PI / 2 - FACE_THETA / 2, FACE_THETA),
      leg: new THREE.CylinderGeometry(0.05, 0.05, 1, 10),
      trouser: new THREE.CylinderGeometry(0.11, 0.1, 1, 14),
      shoe: (() => { const f = new THREE.SphereGeometry(0.12, 18, 12); f.scale(1.15, 0.8, 2.0); return f; })(),
      sole: (() => { const f = new THREE.SphereGeometry(0.12, 18, 12); f.scale(1.2, 0.25, 2.05); return f; })(),
      collar: new THREE.TorusGeometry(0.2, 0.07, 10, 24),
      hood: new THREE.TorusGeometry(0.27, 0.12, 12, 28, Math.PI),
    }),
    [zombie]
  );
  const skinMat = useMemo(() => new THREE.MeshToonMaterial({color: L.skin, gradientMap: skinRamp(), emissive: L.skin, emissiveIntensity: zombie ? 0.08 : 0.3}), [L.skin]);
  const faceMat = useMemo(() => new THREE.MeshToonMaterial({map: facePL(expr), gradientMap: skinRamp(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4}), [expr]);
  const headLine = useMemo(() => outlineMaterial(0.045), []);
  const fit = useMemo(() => (L.boyOutfit ? boyOutfit(L.boyOutfit) : outfitPL(L.outfit)), [L.outfit, L.boyOutfit]);
  // motion: walk cycle (legs from the hip, arms opposite), zombie shamble (slower, a dragged leg, a head loll)
  const step = walk === null ? 0 : Math.sin(walk);
  const bob = motion ? escapeHip(motion)-leg : walk === null ? 0 : (zombie ? 0.04 : 0.07) * Math.abs(Math.cos(walk));
  const legSwing = (s) => (walk === null ? 0 : s * step * (zombie ? 0.3 : 0.42));
  const ph = (position[0] || 0) * 1.7 + (position[2] || 0) * 0.9;
  const sway = (zombie ? 0.05 : 0.018) * Math.sin(t * (zombie ? 0.07 : 0.055) + ph);
  const loll = zombie ? 0.12 * Math.sin(t * 0.05 + ph + 1) : 0.05 * Math.sin(t * 0.045 + ph + 1);
  const nod = 0.025 * Math.sin(t * 0.06 + ph);
  const breathe = 1 + 0.012 * Math.sin(t * 0.11);
  const torsoTop = TH * bh;
  return (
    <ToonCtx.Provider value={true}>
      <group position={position} rotation={rotation} scale={scale}>
        {/* legs: stick legs from the hips; trousers for zombies; shoes sit on the floor */}
        {[-1, 1].map((s) => {
          if (motion) return escapeLeg(React.createElement, Part, g, s, motion);
          const trail = zombie && s === 1 ? drag : 0;
          return (
            <group key={s} position={[s * 0.15 * bw, leg + bob, 0]} rotation={[legSwing(s) - trail, 0, 0]}>
              <mesh geometry={g.leg} position={[0, -leg / 2 + 0.06, 0]} scale={[1, leg - 0.12, 1]} castShadow><meshBasicMaterial color="#141414" /></mesh>
              {zombie && L.trouserLen > 0 && (
                <Part geo={g.trouser} color={L.trousers} line={0.016} position={[0, -(leg * L.trouserLen) / 2 + 0.02, 0]} scale={[1, leg * L.trouserLen, 1]} />
              )}
              <group position={[0, -leg + 0.1, 0.1]} rotation={[trail * 0.6, 0, 0]}>
                <Part geo={g.shoe} color={zombie ? L.shoe : '#FAFAF5'} line={0.018} />
                {!zombie && <Part geo={g.sole} color="#D8261E" line={0} position={[0, -0.075, 0]} />}
              </group>
            </group>
          );
        })}
        {/* upper body pivots at the hips */}
        <group position={[0, leg + bob, 0]} rotation={[lean + (L.hunch || 0), 0, sway]}>
          <group scale={[bw, breathe * bh, bw]}>
            <Part geo={g.torso} color="#ffffff" map={fit} line={0.034} />
          </group>
          {held}
          {!L.blanket && <StickArm s={-1} pose={armL} L={L} />}
          {!L.blanket && <StickArm s={1} pose={armR} L={L} />}
          {L.blanket && <Blanket />}
          {!zombie && !L.blanket && (
            <>
              <Part geo={g.collar} color={L.cuff} line={0.012} position={[0, torsoTop + 0.02, 0]} rotation={[Math.PI / 2, 0, 0]} />
              <Part geo={g.hood} color={L.sleeve} line={0.016} position={[0, torsoTop - 0.02, -0.14]} rotation={[-Math.PI / 2 + 0.3, 0, Math.PI]} />
            </>
          )}
          {/* head */}
          <group position={[0, torsoTop + R * 0.82, 0]} rotation={[headTurn[0] + nod + (zombie ? 0.18 : 0), headTurn[1], headTurn[2] + loll]}>
            <mesh geometry={g.head} material={skinMat} castShadow />
            <mesh geometry={g.head} material={headLine} />
            <mesh geometry={g.face} material={faceMat} />
            {!zombie && (L.boy ? <BoyHair color={L.hair} cap={L.cap} capColor={L.capColor} /> : <HeroHair L={L} />)}
          </group>
        </group>
      </group>
    </ToonCtx.Provider>
  );
};
