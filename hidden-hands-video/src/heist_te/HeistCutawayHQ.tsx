// @ts-nocheck
// Grass-shop heist: HIGH-QUALITY cutaway diorama (7 Dec 2026). User: "improve visuals quality, do not take Ricks reference".
// Realistic explainer-cutaway look: no ink outlines, PBR-ish materials with bump, a 3/4 oblique camera, soft shadows,
// ambient occlusion, bloom on bulbs, ACES tone mapping. Both buildings are cut open on the z = 0 plane, the street runs into
// the distance along -z, and the earth face shows real strata, rocks, utility pipes, footings and the vault's concrete box.
// Units: 1 u ~ 1.15 m (people ~1.5 u tall).
import React, {useMemo, useLayoutEffect} from 'react';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';

export const TAU = Math.PI * 2;
export const rnd = (seed) => { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
export const C = {};
export const gc = (k, f) => (C[k] = C[k] || f());
export const tex = (key, w, h, draw, rep = [1, 1], srgb = true) => gc('t' + key, () => {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(cv); if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.anisotropy = 16; return t;
});
export const std = (key, o) => gc('m' + key, () => new THREE.MeshStandardMaterial({roughness: 0.85, metalness: 0, ...o}));
export const emis = (c, k = 1) => gc('e' + c + k, () => new THREE.MeshBasicMaterial({color: new THREE.Color(c).multiplyScalar(k), toneMapped: false}));
export const noise = (g, W, H, n, a, seed, sz = 2) => { const r = rnd(seed); for (let i = 0; i < n; i++) { g.fillStyle = r() > 0.5 ? `rgba(255,255,255,${a * r()})` : `rgba(0,0,0,${a * r()})`; g.fillRect(r() * W, r() * H, sz, sz); } };

// ------------------------------------------------------------------ layout (world units)
export const L = {
  TY0: -4.1, TY1: -3.1,                // tunnel floor / ceiling
  SL: -2.2, VC: -0.3, SB: -3.07,       // vault floor (slab top), vault ceiling, slab bottom
  sx0: -7.9, sx1: -6.7,                // shop shaft
  vx0: 5.2, vx1: 9.6, hx0: 7.15, hx1: 7.65,   // vault room, break-through hole
  road: 3.2, walk: 4.6,                // road half-width, sidewalk outer edge
  shop: [-10.6, -4.6, 3.4, -5.2],      // x0, x1, height, back z
  bank: [4.6, 11.8, 4.6, -6.0],
  X0: -26, X1: 26, Y0: -14,
};
const {TY0, TY1, SL, VC, SB, sx0, sx1, vx0, vx1, hx0, hx1} = L;
export const stratum = (x) => [   // wavy layer boundaries (top of each layer below the surface layers)
  -0.95 + 0.12 * Math.sin(x * 0.7) + 0.05 * Math.sin(x * 2.3),
  -2.55 + 0.22 * Math.sin(x * 0.38 + 1) + 0.08 * Math.sin(x * 1.7),
  -4.75 + 0.25 * Math.sin(x * 0.3 + 2) + 0.07 * Math.sin(x * 2.1 + 1),
];

// ------------------------------------------------------------------ the earth face texture (colour + bump), mapped to world xy
export const FW = 5200, FH = 1400;   // 100 px per unit
export const SPAN = L.X1 - L.X0;
export const px = (x) => ((x - L.X0) / (L.X1 - L.X0)) * FW;
export const py = (y) => (-y / -L.Y0) * FH;
export const faceTextures = (through, xE) => gc('face' + through + xE.toFixed(2), () => {
  const mk = () => { const cv = document.createElement('canvas'); cv.width = FW; cv.height = FH; return cv; };
  const cc = mk(), bc = mk(); const g = cc.getContext('2d'), b = bc.getContext('2d');
  b.fillStyle = '#808080'; b.fillRect(0, 0, FW, FH);
  const layerPoly = (ctx, top, bot, fill) => { ctx.fillStyle = fill; ctx.beginPath();
    for (let i = 0; i <= 256; i++) { const x = L.X0 + (i / 256) * SPAN; ctx.lineTo(px(x), py(top(x))); }
    for (let i = 256; i >= 0; i--) { const x = L.X0 + (i / 256) * SPAN; ctx.lineTo(px(x), py(bot(x))); }
    ctx.closePath(); ctx.fill(); };
  const S = stratum;
  // 1) natural strata
  layerPoly(g, () => 0, (x) => S(x)[0], '#4B3526');            // topsoil
  layerPoly(g, (x) => S(x)[0], (x) => S(x)[1], '#87593A');     // clay
  layerPoly(g, (x) => S(x)[1], (x) => S(x)[2], '#A88B63');     // sand and gravel
  layerPoly(g, (x) => S(x)[2], () => L.Y0, '#6A4632');         // deep red clay
  // lamination streaks + grain
  const r = rnd(11);
  for (let i = 0; i < 3000; i++) { const x = L.X0 + r() * SPAN, y = L.Y0 * r(); const w = 20 + r() * 160;
    g.strokeStyle = r() > 0.5 ? 'rgba(255,230,190,0.07)' : 'rgba(30,15,5,0.10)'; g.lineWidth = 1 + r() * 2; g.beginPath(); g.moveTo(px(x), py(y)); g.quadraticCurveTo(px(x) + w / 2, py(y) + (r() - 0.5) * 6, px(x) + w, py(y)); g.stroke(); }
  noise(g, FW, FH, 220000, 0.18, 4, 2); noise(b, FW, FH, 150000, 0.25, 5, 2);
  // pebbles and stones (shaded so they read as 3D); dense in the gravel band
  const pebble = (x, y, rr, col) => { const X = px(x), Y = py(y), R = rr * 128, e = 0.55 + r() * 0.35, a = r() * 3;
    g.fillStyle = 'rgba(20,10,4,0.45)'; g.beginPath(); g.ellipse(X + R * 0.18, Y + R * 0.22, R, R * e, a, 0, TAU); g.fill();
    g.fillStyle = col; g.beginPath(); g.ellipse(X, Y, R, R * e, a, 0, TAU); g.fill();
    const hl = g.createRadialGradient(X - R * 0.35, Y - R * 0.35, 0, X, Y, R * 1.1); hl.addColorStop(0, 'rgba(255,248,230,0.55)'); hl.addColorStop(0.6, 'rgba(255,248,230,0)');
    g.fillStyle = hl; g.beginPath(); g.ellipse(X, Y, R, R * e, a, 0, TAU); g.fill();
    const bg = b.createRadialGradient(X, Y, 0, X, Y, R); bg.addColorStop(0, '#E8E8E8'); bg.addColorStop(1, '#808080');
    b.fillStyle = bg; b.beginPath(); b.ellipse(X, Y, R, R * e, a, 0, TAU); b.fill(); };
  for (let i = 0; i < 5200; i++) { const x = L.X0 + r() * SPAN, s = S(x), y = s[1] - r() * (s[1] - s[2]); const v = 120 + r() * 70;
    pebble(x, y, 0.025 + r() * r() * 0.09, `rgb(${v},${v * 0.9},${v * 0.78})`); }
  for (let i = 0; i < 1100; i++) { const x = L.X0 + r() * SPAN, y = -0.9 - r() * 13; const v = 105 + r() * 60;
    pebble(x, y, 0.03 + r() * r() * 0.12, `rgb(${v},${v * 0.86},${v * 0.72})`); }
  // roots under the sidewalk trees and the lawns
  for (const tx of [-13.5, -4.0, 4.0, 13.8]) for (let k = 0; k < 9; k++) { let x = tx + (r() - 0.5) * 0.3, y = -0.05; g.strokeStyle = 'rgba(58,36,20,0.75)'; g.lineWidth = 5 - k * 0.3; g.beginPath(); g.moveTo(px(x), py(y));
    for (let s = 0; s < 7; s++) { x += (r() - 0.5) * 0.5; y -= 0.1 + r() * 0.12; g.lineTo(px(x), py(y)); } g.stroke(); }
  // 2) man-made layers: road (asphalt + crushed stone + sand), sidewalks, building footings, the vault's concrete box
  const rect = (ctx, x0, y0, x1, y1, f) => { ctx.fillStyle = f; ctx.fillRect(px(x0), py(y0), px(x1) - px(x0), py(y1) - py(y0)); };
  rect(g, -L.road, -0.5, L.road, -0.82, '#B39A73'); noise(g, FW, FH, 0, 0, 1);
  rect(g, -L.road, -0.14, L.road, -0.5, '#8C8984');
  for (let i = 0; i < 900; i++) { const x = -L.road + r() * 2 * L.road, y = -0.16 - r() * 0.32, s = 4 + r() * 9; const v = 110 + r() * 80;
    g.fillStyle = `rgb(${v},${v},${v * 0.97})`; g.beginPath(); g.moveTo(px(x), py(y)); g.lineTo(px(x) + s, py(y) + s * 0.4); g.lineTo(px(x) + s * 0.5, py(y) + s); g.closePath(); g.fill();
    b.fillStyle = '#C8C8C8'; b.fillRect(px(x), py(y), s * 0.7, s * 0.7); }
  rect(g, -L.road, 0, L.road, -0.14, '#2E2F33'); for (let i = 0; i < 4000; i++) { g.fillStyle = r() > 0.5 ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.3)'; g.fillRect(px(-L.road + r() * 6.4), py(-r() * 0.14), 2, 2); }
  for (const s of [-1, 1]) { const a = s < 0 ? -L.walk : L.road, c = s < 0 ? -L.road : L.walk; rect(g, a, 0, c, -0.28, '#9A968E'); noise(g, 0, 0, 0, 0, 1); }
  const conc = (x0, y0, x1, y1) => { rect(g, x0, y0, x1, y1, '#A6A49E'); for (let i = 0; i < 200; i++) { g.fillStyle = 'rgba(60,60,60,0.25)'; g.fillRect(px(x0 + r() * (x1 - x0)), py(y0 + r() * (y1 - y0)), 3, 3); }
    for (let y = y0; y > y1; y -= 0.3) { g.strokeStyle = 'rgba(70,70,70,0.25)'; g.lineWidth = 2; g.beginPath(); g.moveTo(px(x0), py(y)); g.lineTo(px(x1), py(y)); g.stroke(); } };
  const [s0, s1] = L.shop, [b0, b1] = L.bank;
  conc(s0, 0, s1, -0.3); conc(s0, -0.3, s0 + 0.5, -1.3); conc(s1 - 0.5, -0.3, s1, -1.3);   // shop slab + strip footings
  conc(b0, 0, b1, -0.3); conc(b1 - 0.5, -0.3, b1, -1.5);                                   // bank slab + footing
  conc(vx0 - 0.35, -0.3, vx1 + 0.35, SB);                                                   // vault box, 1 m slab under it
  for (let x = vx0 - 0.2; x < vx1 + 0.3; x += 0.32) for (const y of [SB + 0.12, SL - 0.12, SB + 0.45]) { g.fillStyle = '#5A4436'; g.beginPath(); g.arc(px(x), py(y), 6, 0, TAU); g.fill(); }
  for (let y = -0.4; y > SB; y -= 0.32) for (const x of [vx0 - 0.17, vx1 + 0.17]) { g.fillStyle = '#5A4436'; g.beginPath(); g.arc(px(x), py(y), 6, 0, TAU); g.fill(); }
  // 3) soft dark rim just outside every opening so the holes read deep
  const rim = (pts) => { g.save(); g.strokeStyle = 'rgba(15,8,3,0.55)'; g.lineWidth = 22; g.filter = 'blur(6px)'; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(px(x), py(y)) : g.moveTo(px(x), py(y)))); g.closePath(); g.stroke(); g.restore(); };
  rim([[sx0, 0], [sx0, TY0], [xE, TY0], [xE, TY1], [sx1, TY1], [sx1, 0]]);
  rim([[vx0, VC], [vx1, VC], [vx1, SL], [vx0, SL]]);
  const ct = new THREE.CanvasTexture(cc); ct.colorSpace = THREE.SRGBColorSpace; ct.anisotropy = 16;
  const bt = new THREE.CanvasTexture(bc); bt.anisotropy = 16;
  for (const t of [ct, bt]) { t.repeat.set(1 / SPAN, 1 / -L.Y0); t.offset.set(0.5, 1); }
  return {ct, bt};
});

// ------------------------------------------------------------------ other textures
export const asphaltT = () => tex('asphaltHQ', 1024, 1024, (g, W) => { g.fillStyle = '#3A3B3F'; g.fillRect(0, 0, W, W); noise(g, W, W, 60000, 0.22, 3, 2);
  const r = rnd(4); for (let i = 0; i < 14; i++) { g.fillStyle = `rgba(20,20,22,${0.1 + r() * 0.15})`; g.beginPath(); g.ellipse(r() * W, r() * W, 40 + r() * 120, 20 + r() * 60, r() * 3, 0, TAU); g.fill(); }
  for (let i = 0; i < 8; i++) { g.strokeStyle = 'rgba(15,15,16,0.5)'; g.lineWidth = 2; g.beginPath(); let x = r() * W, y = r() * W; g.moveTo(x, y); for (let k = 0; k < 8; k++) { x += (r() - 0.5) * 60; y += (r() - 0.5) * 60; g.lineTo(x, y); } g.stroke(); } }, [2, 16]);
export const pavingT = () => tex('paving', 512, 512, (g, W) => { g.fillStyle = '#B9B4AA'; g.fillRect(0, 0, W, W); const r = rnd(6);
  for (let y = 0; y < W; y += 128) for (let x = 0; x < W; x += 128) { const v = 172 + r() * 22; g.fillStyle = `rgb(${v},${v * 0.97},${v * 0.92})`; g.fillRect(x + 3, y + 3, 122, 122); }
  noise(g, W, W, 12000, 0.15, 7, 2); }, [1, 30]);
export const brickT = () => tex('brick', 512, 512, (g, W) => { g.fillStyle = '#CFC6B6'; g.fillRect(0, 0, W, W); const r = rnd(8);
  for (let y = 0; y < W; y += 32) for (let x = ((y / 32) % 2) * -32; x < W; x += 64) { const v = r(); g.fillStyle = `hsl(${14 + v * 10}, ${42 + v * 12}%, ${44 + r() * 10}%)`; g.fillRect(x + 2, y + 2, 60, 28); }
  noise(g, W, W, 20000, 0.18, 9, 2); }, [4, 4]);
export const plasterT = (c, k) => tex('plaster' + k, 512, 512, (g, W) => { g.fillStyle = c; g.fillRect(0, 0, W, W); noise(g, W, W, 30000, 0.08, 10 + k, 3);
  const r = rnd(12); for (let i = 0; i < 30; i++) { g.fillStyle = 'rgba(80,60,40,0.04)'; g.beginPath(); g.ellipse(r() * W, r() * W, 40 + r() * 80, 20 + r() * 40, 0, 0, TAU); g.fill(); } }, [3, 3]);
export const stoneT = () => tex('stoneHQ', 512, 512, (g, W) => { g.fillStyle = '#C9BFAE'; g.fillRect(0, 0, W, W); const r = rnd(13);
  for (let y = 0; y < W; y += 64) for (let x = ((y / 64) % 2) * -64; x < W; x += 128) { const v = 196 + r() * 24; g.fillStyle = `rgb(${v},${v * 0.95},${v * 0.86})`; g.fillRect(x + 2, y + 2, 124, 60); }
  noise(g, W, W, 25000, 0.12, 14, 2); }, [3, 3]);
export const woodT = () => tex('wood', 256, 512, (g, W, H) => { g.fillStyle = '#9A6E44'; g.fillRect(0, 0, W, H); const r = rnd(15);
  for (let i = 0; i < 90; i++) { g.strokeStyle = r() > 0.5 ? 'rgba(60,36,18,0.35)' : 'rgba(200,160,110,0.2)'; g.lineWidth = 1 + r() * 2; const x = r() * W; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + (r() - 0.5) * 20, H / 3, x + (r() - 0.5) * 20, H * 2 / 3, x + (r() - 0.5) * 10, H); g.stroke(); } });
export const plankT = () => tex('planks', 512, 512, (g, W) => { const r = rnd(16); for (let x = 0; x < W; x += 64) { const v = r(); g.fillStyle = `hsl(28, ${40 + v * 10}%, ${36 + v * 10}%)`; g.fillRect(x, 0, 62, W); }
  noise(g, W, W, 20000, 0.15, 17, 2); for (let x = 62; x < W; x += 64) { g.fillStyle = '#2A1A10'; g.fillRect(x, 0, 2, W); } }, [2, 2]);
export const steelT = () => tex('steel', 512, 512, (g, W) => { g.fillStyle = '#8A949A'; g.fillRect(0, 0, W, W);
  for (let y = 0; y < W; y += 128) for (let x = 0; x < W; x += 256) { const gr = g.createLinearGradient(x, y, x + 256, y + 128); gr.addColorStop(0, '#9AA4AA'); gr.addColorStop(1, '#7E878D'); g.fillStyle = gr; g.fillRect(x + 3, y + 3, 250, 122);
    g.fillStyle = '#5C6468'; for (const [a, c] of [[12, 12], [242, 12], [12, 116], [242, 116]]) { g.beginPath(); g.arc(x + a, y + c, 4, 0, TAU); g.fill(); } }
  noise(g, W, W, 15000, 0.08, 18, 2); }, [3, 1]);
export const marbleT = () => tex('marble', 512, 512, (g, W) => { for (let y = 0; y < W; y += 128) for (let x = 0; x < W; x += 128) { g.fillStyle = ((x + y) / 128) % 2 ? '#E8E2D6' : '#3E4A52'; g.fillRect(x, y, 128, 128); }
  const r = rnd(19); for (let i = 0; i < 60; i++) { g.strokeStyle = 'rgba(150,140,130,0.25)'; g.lineWidth = 1; g.beginPath(); let x = r() * W, y = r() * W; g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (r() - 0.5) * 60; y += (r() - 0.5) * 60; g.lineTo(x, y); } g.stroke(); } }, [4, 4]);
export const plasticT = () => tex('plasticHQ', 512, 256, (g, W, H) => { g.fillStyle = '#AFC0BC'; g.fillRect(0, 0, W, H); const r = rnd(20);
  for (let i = 0; i < 50; i++) { const x = r() * W; const gr = g.createLinearGradient(x - 24, 0, x + 24, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, `rgba(255,255,255,${0.15 + r() * 0.3})`); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(x - 24, 0, 48, H); }
  for (let i = 0; i < 40; i++) { g.strokeStyle = 'rgba(60,80,76,0.22)'; g.lineWidth = 2; g.beginPath(); g.moveTo(r() * W, 0); g.quadraticCurveTo(r() * W, H / 2, r() * W, H); g.stroke(); } }, [6, 1]);
export const windowsT = (c, k) => tex('win' + k, 256, 512, (g, W, H) => { g.fillStyle = c; g.fillRect(0, 0, W, H); noise(g, W, H, 6000, 0.08, 30 + k, 2); const r = rnd(31 + k);
  for (let y = 30; y < H - 40; y += 86) for (let x = 24; x < W - 40; x += 78) { const lit = r() > 0.75; g.fillStyle = '#3A3E40'; g.fillRect(x - 3, y - 3, 46, 62);
    const gr = g.createLinearGradient(x, y, x + 40, y + 56); gr.addColorStop(0, lit ? '#F4D9A0' : '#7FA2B8'); gr.addColorStop(1, lit ? '#D8A860' : '#40586A'); g.fillStyle = gr; g.fillRect(x, y, 40, 56);
    g.fillStyle = 'rgba(255,255,255,0.5)'; g.fillRect(x + 19, y, 2, 56); g.fillStyle = 'rgba(0,0,0,0.2)'; g.fillRect(x - 3, y + 59, 46, 5); } });
export const windowsLitT = (k) => tex('winlit' + k, 256, 512, (g, W, H) => { g.fillStyle = '#000'; g.fillRect(0, 0, W, H); const r = rnd(31 + k);
  for (let y = 30; y < H - 40; y += 86) for (let x = 24; x < W - 40; x += 78) { const lit = r() > 0.55; if (lit) { g.fillStyle = '#FFFFFF'; g.fillRect(x, y, 40, 56); } } });
export const turfT = () => tex('turfHQ', 256, 256, (g, W) => { g.fillStyle = '#3F9A44'; g.fillRect(0, 0, W, W); const r = rnd(21);
  for (let i = 0; i < 2500; i++) { const x = r() * W, y = r() * W; g.strokeStyle = r() > 0.5 ? '#2F7E36' : '#62BC5E'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 3, y - 6); g.stroke(); } }, [2, 1]);
export const burlapT = () => tex('burlapHQ', 128, 128, (g, W) => { g.fillStyle = '#B08A58'; g.fillRect(0, 0, W, W);
  for (let i = 0; i < W; i += 4) { g.strokeStyle = 'rgba(80,56,28,0.35)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(i, 0); g.lineTo(i, W); g.moveTo(0, i); g.lineTo(W, i); g.stroke(); } noise(g, W, W, 2000, 0.15, 22, 1); }, [2, 2]);
export const awningT = () => tex('awning', 256, 64, (g, W, H) => { for (let x = 0; x < W; x += 32) { g.fillStyle = (x / 32) % 2 ? '#F3EFE4' : '#2E7D3E'; g.fillRect(x, 0, 32, H); } noise(g, W, H, 1500, 0.1, 23, 1); }, [3, 1]);
export const notesT = () => tex('notesHQ', 256, 128, (g, W, H) => { for (let y = 0; y < H; y += 3) { g.fillStyle = y % 6 ? '#7DA587' : '#94BA9C'; g.fillRect(0, y, W, 3); }
  g.fillStyle = '#EFE6CC'; g.fillRect(W * 0.42, 0, W * 0.16, H); });

// ------------------------------------------------------------------ helpers
export const TIMES = {
  day:     {sky: ['#5E9ED6', '#9CC8E6', '#E6EEEA'], fog: '#CFE3EE', sun: {p: [-9, 16, 14], c: '#FFEAD0', i: 2.4}, fill: {p: [12, 5, 10], c: '#BFD6FF', i: 0.35}, hemi: ['#DDEBFF', '#6A5040', 0.75], lamps: false, win: 0, stars: false},
  dusk:    {sky: ['#3A4880', '#D9876A', '#FFC48C'], fog: '#E9B48E', sun: {p: [-26, 4.5, 9], c: '#FF9450', i: 2.3}, fill: {p: [14, 6, 8], c: '#7A88C8', i: 0.45}, hemi: ['#F2B494', '#3A2A30', 0.6], lamps: true, win: 0.7, stars: false},
  night:   {sky: ['#060A1A', '#111D44', '#26365C'], fog: '#18223C', sun: {p: [14, 18, 10], c: '#9AB4F0', i: 0.55}, fill: {p: [-10, 6, 10], c: '#5A6CA0', i: 0.18}, hemi: ['#3A4A7A', '#0C0A10', 0.35], lamps: true, win: 1.4, stars: true},
  morning: {sky: ['#6FB0E8', '#B8DAF0', '#F6EEDE'], fog: '#E4ECEE', sun: {p: [20, 8, 12], c: '#FFF0D8', i: 2.4}, fill: {p: [-12, 6, 10], c: '#C8DAF8', i: 0.4}, hemi: ['#E8F2FF', '#706050', 0.8], lamps: false, win: 0, stars: false},
};
export const SceneEnv = ({bg = '#CFE3EE', fog = [34, 110]}) => {
  const {scene} = useThree();
  useLayoutEffect(() => { scene.background = new THREE.Color(bg); scene.fog = fog ? new THREE.Fog(bg, fog[0], fog[1]) : null; }, [scene, bg]);
  return null;
};
export const Sky = ({time = 'day'}) => {
  const T = TIMES[time];
  const t = tex('skyHQ' + time, 256, 512, (g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, T.sky[0]); gr.addColorStop(0.34, T.sky[1]); gr.addColorStop(0.5, T.sky[2]); gr.addColorStop(1, T.sky[2]); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    if (T.stars) { const r = rnd(99); for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(255,255,240,${0.3 + r() * 0.7})`; g.fillRect(r() * W, r() * H * 0.42, 1 + r(), 1 + r()); } } });
  return <mesh scale={150}><sphereGeometry args={[1, 32, 16]} /><meshBasicMaterial map={t} side={THREE.BackSide} fog={false} depthWrite={false} /></mesh>;
};
// sky + fog + hemisphere + sun (shadows) + fill, per time of day
export const TimeLight = ({time = 'day', fog = [34, 110], shadow = [20, 16, 12], at = [0, 0, 0], sky = true}) => {
  const T = TIMES[time];
  return <group>
    <SceneEnv bg={T.fog} fog={fog} />{sky && <Sky time={time} />}
    <hemisphereLight args={T.hemi} />
    <directionalLight position={[at[0] + T.sun.p[0], at[1] + T.sun.p[1], at[2] + T.sun.p[2]]} target-position={at} intensity={T.sun.i} color={T.sun.c} castShadow shadow-mapSize={[4096, 4096]} shadow-bias={-0.0004} shadow-normalBias={0.02}
      shadow-camera-left={-shadow[0]} shadow-camera-right={shadow[0]} shadow-camera-top={shadow[1]} shadow-camera-bottom={-shadow[2]} shadow-camera-near={0.5} shadow-camera-far={90} />
    <directionalLight position={T.fill.p} intensity={T.fill.i} color={T.fill.c} />
  </group>;
};
export const RB = ({s, p = [0, 0, 0], r = [0, 0, 0], m, rad = 0.02, cast = true}) => {
  const geo = gc(`rb${s.join('_')}_${rad}`, () => new RoundedBoxGeometry(s[0], s[1], s[2], 2, Math.min(rad, Math.min(...s) * 0.45)));
  return <mesh geometry={geo} material={m} position={p} rotation={r} castShadow={cast} receiveShadow />;
};
// box with world-scaled UVs (so brick/plaster textures keep their size on any wall)
export const WBox = ({s, p, m, rep = 1, cast = true}) => {
  const geo = useMemo(() => { const g = new THREE.BoxGeometry(...s); const uv = g.attributes.uv, n = g.attributes.normal;
    for (let i = 0; i < uv.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)); const [a, b] = ax > 0.5 ? [s[2], s[1]] : ay > 0.5 ? [s[0], s[2]] : [s[0], s[1]]; uv.setXY(i, uv.getX(i) * a / rep, uv.getY(i) * b / rep); }
    return g; }, [s.join('_'), rep]);
  return <mesh geometry={geo} material={m} position={p} castShadow={cast} receiveShadow />;
};
export const Cyl = ({rt, rb = rt, h, p = [0, 0, 0], r = [0, 0, 0], m, seg = 24, open = false}) => {
  const geo = gc(`cy${rt}_${rb}_${h}_${seg}_${open}`, () => new THREE.CylinderGeometry(rt, rb, h, seg, 1, open));
  return <mesh geometry={geo} material={m} position={p} rotation={r} castShadow receiveShadow />;
};
export const signTex = (key, text, {bg, fg, font, size, border, w = 1024, h = 220, plate = true}) => tex('sign' + key, w, h, (g) => {
  if (plate) { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, bg[0]); gr.addColorStop(1, bg[1]); g.fillStyle = gr; g.fillRect(0, 0, w, h); if (border) { g.strokeStyle = border; g.lineWidth = 10; g.strokeRect(12, 12, w - 24, h - 24); } }
  let fs = size; g.font = `${font.replace('$', fs)}`; while (g.measureText(text).width > w - 100) { fs -= 4; g.font = font.replace('$', fs); }
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillText(text, w / 2 + 4, h / 2 + 8); g.fillStyle = fg; g.fillText(text, w / 2, h / 2 + 4);
}, [1, 1]);

// ------------------------------------------------------------------ props
export const Bulb = ({p, I = 1.2, d = 3.2}) => (
  <group position={p}>
    <Cyl rt={0.004} h={0.14} p={[0, 0.07, 0]} m={std('wire', {color: '#111'})} seg={6} />
    <Cyl rt={0.03} h={0.05} p={[0, 0, 0]} m={std('sock', {color: '#222', metalness: 0.4, roughness: 0.5})} seg={12} />
    <mesh position={[0, -0.05, 0]} material={emis('#FFD9A0', 3.2)}><sphereGeometry args={[0.045, 14, 10]} /></mesh>
    <pointLight position={[0, -0.12, 0]} color="#FFC07A" intensity={I} distance={d} decay={2} />
  </group>
);
export const Sack = ({p, r = 0, s = 1}) => { const geo = gc('sackHQ', () => { const g = new THREE.SphereGeometry(0.21, 20, 14); const a = g.attributes.position;
  for (let i = 0; i < a.count; i++) { const y = a.getY(i); a.setY(i, y * (y > 0 ? 0.85 : 0.6)); a.setX(i, a.getX(i) * (1 + 0.08 * Math.sin(i))); } g.computeVertexNormals(); return g; });
  return <group position={p} rotation={[0, r, 0]} scale={s}><mesh geometry={geo} material={std('sackm', {map: burlapT(), roughness: 1})} position={[0, 0.13, 0]} castShadow receiveShadow />
    <Cyl rt={0.025} rb={0.05} h={0.08} p={[0, 0.3, 0]} m={std('sacktie', {color: '#8A6A40'})} seg={10} /></group>; };
export const SackPile = ({p, n = 8, seed = 1}) => { const r = rnd(seed); return <group position={p}>{Array.from({length: n}, (_, i) => { const row = Math.floor(i / 4), col = i % 4;
  return <Sack key={i} p={[col * 0.38 - 0.57 + row * 0.19 + (r() - 0.5) * 0.05, row * 0.22, (r() - 0.5) * 0.3]} r={r() * 3} />; })}</group>; };
export const TurfRoll = ({p, r = [0, 0, Math.PI / 2], len = 1.1}) => <group position={p} rotation={r}><Cyl rt={0.15} h={len} m={std('turfm', {map: turfT(), roughness: 1})} /><Cyl rt={0.05} h={len + 0.01} m={std('turfcore', {color: '#2A5E2C'})} seg={12} /></group>;
export const Bundle = ({p}) => <RB s={[0.3, 0.09, 0.16]} p={p} m={std('note', {map: notesT(), roughness: 0.8})} rad={0.01} />;
export const MoneyPallet = ({p, h = 4, w = 3, d = 2}) => (
  <group position={p}>
    <RB s={[w * 0.32 + 0.1, 0.1, d * 0.18 + 0.1]} p={[0, 0.05, 0]} m={std('pallet', {map: woodT(), color: '#C8A070'})} rad={0.01} />
    {Array.from({length: h * w * d}, (_, i) => { const yy = Math.floor(i / (w * d)), xx = i % w, zz = Math.floor(i / w) % d; return <Bundle key={i} p={[(xx - (w - 1) / 2) * 0.32, 0.15 + yy * 0.095, (zz - (d - 1) / 2) * 0.18]} />; })}
  </group>
);
export const Tree = ({p, s = 1, seed = 1}) => { const r = rnd(seed); const leaf = std('leaf' + (seed % 3), {color: ['#4E7E3A', '#5A8A40', '#47723A'][seed % 3], roughness: 0.95, flatShading: true});
  const blob = gc('blob', () => new THREE.IcosahedronGeometry(0.6, 1));
  return <group position={p} scale={s}>
    <Cyl rt={0.07} rb={0.11} h={2.0} p={[0, 1.0, 0]} m={std('bark', {color: '#5E4634', roughness: 1})} seg={10} />
    {Array.from({length: 7}, (_, i) => <mesh key={i} geometry={blob} material={leaf} castShadow receiveShadow position={[(r() - 0.5) * 1.0, 2.1 + r() * 0.9, (r() - 0.5) * 1.0]} scale={0.6 + r() * 0.5} rotation={[r() * 3, r() * 3, 0]} />)}
  </group>; };
export const Lamp = ({p, side = 1, on = false}) => <group position={p}>
  {on && <pointLight position={[side * 0.74, 3.1, 0]} color="#FFC88A" intensity={9} distance={11} decay={2} />}
  {/* user 7 Dec 2026: the thin shiny pole "shook" (2-3 px wide, sparkling metal). Thicker + matte so it holds steady */}
  <Cyl rt={0.085} rb={0.11} h={3.4} p={[0, 1.7, 0]} m={std('lampPole', {color: '#30363C', metalness: 0.1, roughness: 0.85})} seg={16} />
  <RB s={[0.8, 0.09, 0.09]} p={[side * 0.38, 3.38, 0]} m={std('lampPole', {})} />
  <RB s={[0.34, 0.1, 0.18]} p={[side * 0.74, 3.32, 0]} m={std('lampPole', {})} />
  <mesh position={[side * 0.74, 3.26, 0]} rotation={[-Math.PI / 2, 0, 0]} material={on ? emis('#FFE2B0', 4) : emis('#FFF1D0', 1.2)}><planeGeometry args={[0.28, 0.14]} /></mesh>
</group>;
// ------------------------------------------------------------------ vehicles v2 (7 Dec 2026, user: "the cars are not really looking good, fix the cars and the truck")
// Lofted bodies instead of one flat extruded profile: every station along the length is a rounded (superellipse) section,
// the plan view is rounded at both ends, and the greenhouse leans in above the belt line (tumblehome). One painted texture
// atlas per car (side+, side-, top, front, back) carries the windows, pillars, door seams, handles, wheel arches, grille,
// head/tail lights and plates; each triangle picks its atlas region from its own normal. Rims have spokes, tyres are
// rounded, paint and glass reflect a small studio environment. Length runs along x, front at +x.
export const VSPEC = {
  sedan: {Lh: 2.1, W: 0.86, H: 1.5, belt: 0.9, tumble: 0.2, pP: 6.5, nS: 4, smooth: 3, winTop: 0.07, rocker: 0.36,
    top: [[-2.1, 0.55], [-2.06, 0.78], [-1.9, 0.86], [-1.45, 0.9], [-1.0, 1.22], [-0.75, 1.32], [0.1, 1.34], [0.45, 1.27], [1.0, 0.88], [1.6, 0.8], [1.95, 0.72], [2.08, 0.64], [2.12, 0.5]],
    bot: [[-2.1, 0.42], [-1.9, 0.3], [-1.6, 0.25], [1.7, 0.25], [2.0, 0.3], [2.12, 0.38]],
    win: [[-1.3, 0.08], [0.15, 0.95]], seams: [-0.92, 0.12, 1.05], handles: [-0.8, 0.25], wheels: [[-1.3, 0.34], [1.3, 0.34]], wz: 0.74, tw: 0.22,
    frontGlass: [0.92, 1.27], rearGlass: [0.92, 1.22], topGlass: [[-1.42, -1.0], [0.47, 0.98]], head: [0.58, 0.7], tail: [0.7, 0.82], grille: [0.38, 0.55], mirrorX: 0.92},
  suv: {Lh: 2.2, W: 0.9, H: 1.8, belt: 1.05, tumble: 0.16, pP: 6, nS: 4.5, smooth: 3, winTop: 0.08, rocker: 0.47,
    top: [[-2.2, 0.6], [-2.17, 0.95], [-2.08, 1.48], [-1.9, 1.58], [0.3, 1.6], [0.6, 1.5], [1.15, 1.05], [1.9, 0.95], [2.15, 0.8], [2.2, 0.55]],
    bot: [[-2.2, 0.5], [-2.0, 0.33], [2.0, 0.33], [2.2, 0.5]],
    win: [[-1.92, -0.9], [-0.8, 0.18], [0.28, 1.1]], seams: [-0.85, 0.23, 1.18], handles: [-0.72, 0.36], wheels: [[-1.38, 0.38], [1.38, 0.38]], wz: 0.78, tw: 0.26,
    frontGlass: [1.07, 1.5], rearGlass: [1.05, 1.48], topGlass: [[0.62, 1.13]], head: [0.78, 0.9], tail: [0.98, 1.2], grille: [0.52, 0.76], mirrorX: 1.1},
  pickup: {Lh: 2.45, W: 0.92, H: 1.9, belt: 1.2, tumble: 0.14, pP: 7, nS: 4.5, smooth: 2, winTop: 0.08, rocker: 0.58,
    top: [[-2.45, 0.7], [-2.42, 0.84], [-2.3, 0.86], [-0.4, 0.86], [-0.34, 1.2], [-0.3, 1.62], [-0.15, 1.74], [0.7, 1.74], [0.95, 1.62], [1.4, 1.2], [2.2, 1.12], [2.4, 0.98], [2.45, 0.7]],
    bot: [[-2.45, 0.55], [-2.2, 0.46], [2.2, 0.46], [2.45, 0.6]],
    win: [[-0.2, 0.2], [0.3, 0.97]], seams: [0.25, 1.3], handles: [0.4], wheels: [[-1.5, 0.4], [1.55, 0.4]], wz: 0.8, tw: 0.3,
    frontGlass: [1.22, 1.62], rearGlass: [1.25, 1.6], topGlass: [[0.97, 1.38]], head: [0.95, 1.07], tail: [0.8, 1.05], grille: [0.6, 0.93], mirrorX: 1.15, bed: [-2.42, -0.38]},
  cab: {Lh: 1.25, W: 1.18, H: 3.0, belt: 1.85, tumble: 0.06, pP: 9, nS: 7, smooth: 1, winTop: 0.12, rocker: 0.95,
    top: [[-1.25, 2.72], [1.0, 2.8], [1.25, 2.55]], bot: [[-1.25, 0.75], [1.25, 0.75]],
    win: [[0.15, 1.08]], seams: [0.08, 1.16], handles: [0.24], wheels: [[-0.4, 0.5]], wz: 1.0, tw: 0.4,
    frontGlass: [1.9, 2.55], rearGlass: null, topGlass: [], head: [1.02, 1.2], tail: null, grille: [1.3, 1.78], mirrorX: 1.15},
};
const lerpP = (P, x) => { if (x <= P[0][0]) return P[0][1]; for (let i = 0; i < P.length - 1; i++) if (x <= P[i + 1][0]) { const t = (x - P[i][0]) / (P[i + 1][0] - P[i][0]); return P[i][1] + (P[i + 1][1] - P[i][1]) * t; } return P[P.length - 1][1]; };
const smoothA = (a, n) => { let b = a.slice(); for (let k = 0; k < n; k++) { const c = b.slice(); for (let i = 1; i < b.length - 1; i++) c[i] = (b[i - 1] + 2 * b[i] + b[i + 1]) / 4; b = c; } return b; };
export const vshape = (kind) => gc('vs' + kind, () => { const S = VSPEC[kind], NX = 120; const xs = [], t0 = [], b0 = [];
  for (let i = 0; i <= NX; i++) { const x = -S.Lh * Math.cos(Math.PI * i / NX); xs.push(x); t0.push(lerpP(S.top, x)); b0.push(lerpP(S.bot, x)); }
  const T = smoothA(t0, S.smooth), B = smoothA(b0, 3);
  const at = (arr) => (x) => { if (x <= xs[0]) return arr[0]; for (let i = 0; i < NX; i++) if (x <= xs[i + 1]) { const t = (x - xs[i]) / (xs[i + 1] - xs[i]); return arr[i] + (arr[i + 1] - arr[i]) * t; } return arr[NX]; };
  const hwAt = (x) => S.W * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(x / S.Lh), S.pP)), 1 / S.pP);
  return {xs, T, B, NX, topAt: at(T), botAt: at(B), hwAt}; });
// atlas layout (1024 x 1280): side+ rows 0-384, side- 384-768 (mirrored), top 768-1024, front 1024-1280 left half, back right half
const AW = 1024, AH = 1280;
export const vgeo = (kind) => gc('vg' + kind, () => { const S = VSPEC[kind], V = vshape(kind), NA = 56; const pos = [];
  for (let i = 0; i <= V.NX; i++) { const x = V.xs[i], top = V.T[i], bot = V.B[i], hw = V.hwAt(x), yc = (top + bot) / 2, hh = (top - bot) / 2, e = 2 / S.nS;
    for (let j = 0; j <= NA; j++) { const th = -Math.PI / 2 + TAU * j / NA, c = Math.cos(th), s = Math.sin(th);
      let z = hw * Math.sign(c) * Math.pow(Math.abs(c), e); const y = yc + hh * Math.sign(s) * Math.pow(Math.abs(s), e);
      if (y > S.belt) { const k = Math.min(1, (y - S.belt) / Math.max(0.05, top - S.belt)); z *= 1 - S.tumble * k * k; }
      pos.push(x, y, z); } }
  const build = (flip) => { const idx = []; for (let i = 0; i < V.NX; i++) for (let j = 0; j < NA; j++) { const a = i * (NA + 1) + j, b = a + NA + 1, c = b + 1, d = a + 1;
      if (flip) idx.push(a, c, b, a, d, c); else idx.push(a, b, c, a, c, d); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; };
  let g = build(false); const mid = (V.NX >> 1) * (NA + 1) + (NA >> 1); if (g.attributes.normal.getY(mid) < 0) g = build(true);
  g = g.toNonIndexed(); const P = g.attributes.position, uv = new Float32Array(P.count * 2);
  const {Lh, W, H} = S; const va = new THREE.Vector3(), vb = new THREE.Vector3(), vc = new THREE.Vector3(), n = new THREE.Vector3();
  for (let t = 0; t < P.count; t += 3) { va.fromBufferAttribute(P, t); vb.fromBufferAttribute(P, t + 1); vc.fromBufferAttribute(P, t + 2);
    n.crossVectors(vb.clone().sub(va), vc.clone().sub(va)).normalize();
    const ax = Math.abs(n.x), ay = Math.abs(n.y), az = Math.abs(n.z);
    for (let k = 0; k < 3; k++) { const v = [va, vb, vc][k]; let cx, cy;
      if (n.y < -0.5) { cx = 4; cy = 772; }
      else if (ay >= ax && ay >= az) { cx = (v.x + Lh) / (2 * Lh) * AW; cy = 768 + (v.z + W) / (2 * W) * 256; }
      else if (az >= ax) { cx = n.z > 0 ? (v.x + Lh) / (2 * Lh) * AW : (Lh - v.x) / (2 * Lh) * AW; cy = (n.z > 0 ? 0 : 384) + (1 - v.y / H) * 384; }
      else { cx = n.x > 0 ? (W - v.z) / (2 * W) * 512 : 512 + (v.z + W) / (2 * W) * 512; cy = 1024 + (1 - v.y / H) * 256; }
      uv[(t + k) * 2] = cx / AW; uv[(t + k) * 2 + 1] = 1 - cy / AH; } }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return g; });
export const vtex = (kind, color, livery) => gc('vt' + kind + color + livery, () => {
  const S = VSPEC[kind], V = vshape(kind), {Lh, W, H} = S;
  const mk = () => { const c = document.createElement('canvas'); c.width = AW; c.height = AH; return c; };
  const cc = mk(), ec = mk(); const g = cc.getContext('2d'), e = ec.getContext('2d'); e.fillStyle = '#000'; e.fillRect(0, 0, AW, AH);
  g.fillStyle = color; g.fillRect(0, 0, AW, AH); noise(g, AW, AH, 30000, 0.035, 77, 1);
  const glass = (x0, y0, x1, y1) => { const gr = g.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, '#3A4E5E'); gr.addColorStop(0.4, '#121A22'); gr.addColorStop(0.75, '#0C1116'); gr.addColorStop(1, '#22303C'); return gr; };
  const streak = (x0, y0, w, h) => { const gr = g.createLinearGradient(x0, y0, x0 + w, y0 + h); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.45, 'rgba(220,235,255,0.16)'); gr.addColorStop(0.55, 'rgba(220,235,255,0.05)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(x0, y0, w, h); };
  // ---- sides
  for (const [oy, mir] of [[0, false], [384, true]]) {
    const X = (x) => (mir ? (Lh - x) : (x + Lh)) / (2 * Lh) * AW, Y = (y) => oy + (1 - y / H) * 384, sx = AW / (2 * Lh), sy = 384 / H;
    const rx = (x0, x1, y0, y1, f) => { g.fillStyle = f; g.fillRect(Math.min(X(x0), X(x1)), Y(y1), Math.abs(X(x1) - X(x0)), Y(y0) - Y(y1)); };
    let gr = g.createLinearGradient(0, Y(H * 0.95), 0, Y(0)); gr.addColorStop(0, 'rgba(255,255,255,0.14)'); gr.addColorStop(0.5, 'rgba(255,255,255,0)'); gr.addColorStop(0.78, 'rgba(0,0,0,0.10)'); gr.addColorStop(1, 'rgba(0,0,0,0.38)');
    g.fillStyle = gr; g.fillRect(0, oy, AW, 384);
    if (livery === 'police') { rx(-Lh * 0.95, Lh * 0.95, S.belt - 0.3, S.belt - 0.1, '#1E4FA0'); rx(-Lh * 0.95, Lh * 0.95, S.belt - 0.1, S.belt - 0.075, '#F2C230'); }
    rx(-Lh, Lh, 0, S.rocker, '#1B1D1F');                                         // rocker / lower cladding
    g.strokeStyle = 'rgba(255,255,255,0.4)'; g.lineWidth = 2; g.beginPath(); g.moveTo(X(-Lh * 0.9), Y(S.belt - 0.06)); g.lineTo(X(Lh * 0.9), Y(S.belt - 0.06)); g.stroke();   // shoulder crease
    g.strokeStyle = 'rgba(0,0,0,0.22)'; g.beginPath(); g.moveTo(X(-Lh * 0.9), Y(S.belt - 0.06) + 3); g.lineTo(X(Lh * 0.9), Y(S.belt - 0.06) + 3); g.stroke();
    for (const [wx, wr] of S.wheels) { const R = wr + 0.08; g.fillStyle = '#0B0C0D'; g.beginPath(); g.ellipse(X(wx), Y(wr), R * sx, R * sy, 0, 0, TAU); g.fill();
      g.strokeStyle = 'rgba(0,0,0,0.45)'; g.lineWidth = 7; g.beginPath(); g.ellipse(X(wx), Y(wr), R * sx + 5, R * sy + 5, 0, Math.PI, TAU); g.stroke();
      g.strokeStyle = 'rgba(255,255,255,0.18)'; g.lineWidth = 2; g.beginPath(); g.ellipse(X(wx), Y(wr), R * sx + 9, R * sy + 9, 0, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
    const wins = S.win.map(([x0, x1]) => { const up = [], lo = S.belt + 0.02; for (let k = 0; k <= 24; k++) { const x = x0 + (x1 - x0) * k / 24; up.push([x, Math.max(V.topAt(x) - S.winTop, lo)]); } return {x0, x1, up, lo}; });
    const winPath = (w) => { g.beginPath(); w.up.forEach(([x, y], k) => (k ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y)))); g.lineTo(X(w.x1), Y(w.lo)); g.lineTo(X(w.x0), Y(w.lo)); g.closePath(); };
    for (let k = 0; k < wins.length - 1; k++) { const a = wins[k], b = wins[k + 1]; const yt = V.topAt((a.x1 + b.x0) / 2) - S.winTop * 0.6; rx(a.x1 - 0.01, b.x0 + 0.01, S.belt, yt, '#0E0F10'); }   // pillars
    for (const w of wins) { winPath(w); g.fillStyle = glass(X(w.x0), Y(H), X(w.x1), Y(w.lo)); g.fill(); g.save(); winPath(w); g.clip();
      streak(Math.min(X(w.x0), X(w.x1)) + Math.abs(X(w.x1) - X(w.x0)) * 0.2, Y(H), Math.abs(X(w.x1) - X(w.x0)) * 0.5, 384); g.restore(); winPath(w); g.strokeStyle = '#08090A'; g.lineWidth = 6; g.stroke(); }
    g.strokeStyle = '#1A1B1C'; g.lineWidth = 5; g.beginPath(); g.moveTo(X(wins[0].x0), Y(S.belt + 0.02)); g.lineTo(X(wins[wins.length - 1].x1), Y(S.belt + 0.02)); g.stroke();
    g.strokeStyle = 'rgba(0,0,0,0.55)'; g.lineWidth = 2.2; for (const x of S.seams) { g.beginPath(); g.moveTo(X(x), Y(S.belt + 0.01)); g.lineTo(X(x), Y(S.rocker)); g.stroke(); }
    for (const x of S.handles) { g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(X(x) - 16, Y(S.belt - 0.12) - 2, 32, 11); g.fillStyle = '#CDD2D5'; g.fillRect(X(x) - 15, Y(S.belt - 0.12) - 4, 30, 8); }
    if (S.tail) rx(-Lh * 0.995, -Lh * 0.9, S.tail[0], S.tail[1], '#A81A14');
    rx(Lh * 0.9, Lh * 0.995, S.head[0], S.head[1], '#E8A030');
    if (livery === 'police') { g.font = '900 64px "Arial Black", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#FFFFFF'; g.fillText('POLICE', AW / 2, Y(S.belt - 0.2) + 2); }
  }
  // ---- top (roof, hood, trunk, glass, pickup bed liner)
  const TX = (x) => (x + Lh) / (2 * Lh) * AW, TZ = (z) => 768 + (z + W) / (2 * W) * 256;
  for (const [x0, x1] of S.topGlass) { g.beginPath(); for (let k = 0; k <= 16; k++) { const x = x0 + (x1 - x0) * k / 16; g.lineTo(TX(x), TZ(-V.hwAt(x) * 0.8)); }
    for (let k = 16; k >= 0; k--) { const x = x0 + (x1 - x0) * k / 16; g.lineTo(TX(x), TZ(V.hwAt(x) * 0.8)); } g.closePath(); g.fillStyle = glass(TX(x0), 768, TX(x1), 1024); g.fill(); g.strokeStyle = '#08090A'; g.lineWidth = 5; g.stroke(); }
  if (S.bed) { g.fillStyle = '#1C1D1F'; g.fillRect(TX(S.bed[0]), 768, TX(S.bed[1]) - TX(S.bed[0]), 256); g.strokeStyle = '#34373A'; g.lineWidth = 5; for (let z = -W + 0.1; z < W; z += 0.14) { g.beginPath(); g.moveTo(TX(S.bed[0]), TZ(z)); g.lineTo(TX(S.bed[1]), TZ(z)); g.stroke(); } }
  else if (kind !== 'cab') { g.strokeStyle = 'rgba(0,0,0,0.18)'; g.lineWidth = 2; for (const z of [-0.35, 0.35]) { g.beginPath(); g.moveTo(TX(S.topGlass[S.topGlass.length - 1][1] + 0.08), TZ(z * W)); g.lineTo(TX(Lh * 0.92), TZ(z * W * 0.8)); g.stroke(); } }
  if (livery === 'police') { g.fillStyle = '#1E4FA0'; g.fillRect(TX(-0.7), TZ(-0.25), TX(0.1) - TX(-0.7), TZ(0.25) - TZ(-0.25)); }
  g.fillStyle = '#0A0A0A'; g.fillRect(0, 768, 12, 12);
  // ---- front and back
  const FY = (y) => 1024 + (1 - y / H) * 256;
  for (const front of [true, false]) {
    const FX = (z) => (front ? (W - z) / (2 * W) * 512 : 512 + (z + W) / (2 * W) * 512), x0 = front ? 0 : 512;
    const gr = g.createLinearGradient(0, FY(H), 0, FY(0)); gr.addColorStop(0, 'rgba(255,255,255,0.12)'); gr.addColorStop(0.7, 'rgba(0,0,0,0.05)'); gr.addColorStop(1, 'rgba(0,0,0,0.35)'); g.fillStyle = gr; g.fillRect(x0, 1024, 512, 256);
    const gl = front ? S.frontGlass : S.rearGlass;
    if (gl) { g.beginPath(); g.moveTo(FX(-W * 0.8), FY(gl[0])); g.lineTo(FX(W * 0.8), FY(gl[0])); g.lineTo(FX(W * 0.66), FY(gl[1])); g.lineTo(FX(-W * 0.66), FY(gl[1])); g.closePath();
      g.fillStyle = glass(x0, FY(gl[1]), x0 + 512, FY(gl[0])); g.fill(); g.strokeStyle = '#08090A'; g.lineWidth = 6; g.stroke(); }
    g.fillStyle = '#1B1D1F'; g.fillRect(x0, FY(S.rocker - 0.04), 512, 256);
    const plate = (y) => { g.fillStyle = '#F4F2EA'; g.fillRect(FX(0.2 * W) , FY(y + 0.05), FX(-0.2 * W) - FX(0.2 * W), FY(y - 0.05) - FY(y + 0.05)); g.strokeStyle = '#222'; g.lineWidth = 2; g.strokeRect(FX(0.2 * W), FY(y + 0.05), FX(-0.2 * W) - FX(0.2 * W), FY(y - 0.05) - FY(y + 0.05)); };
    if (front) {
      const [ga, gb] = S.grille; const gx0 = Math.min(FX(-W * 0.45), FX(W * 0.45)), gw = Math.abs(FX(W * 0.45) - FX(-W * 0.45));
      g.fillStyle = '#141618'; g.fillRect(gx0, FY(gb), gw, FY(ga) - FY(gb)); g.strokeStyle = '#3C4044'; g.lineWidth = 3;
      for (let y = ga + 0.04; y < gb; y += 0.05) { g.beginPath(); g.moveTo(gx0 + 4, FY(y)); g.lineTo(gx0 + gw - 4, FY(y)); g.stroke(); }
      g.strokeStyle = '#B8BEC2'; g.lineWidth = 4; g.strokeRect(gx0, FY(gb), gw, FY(ga) - FY(gb));
      for (const sg of [-1, 1]) { const a = FX(sg * W * 0.5), b = FX(sg * W * 0.9), l = Math.min(a, b), w = Math.abs(b - a);
        const hg = g.createLinearGradient(0, FY(S.head[1]), 0, FY(S.head[0])); hg.addColorStop(0, '#FFFFFF'); hg.addColorStop(1, '#A9B3B8'); g.fillStyle = hg; g.fillRect(l, FY(S.head[1]), w, FY(S.head[0]) - FY(S.head[1]));
        g.strokeStyle = '#2A2C2E'; g.lineWidth = 3; g.strokeRect(l, FY(S.head[1]), w, FY(S.head[0]) - FY(S.head[1])); e.fillStyle = '#FFF2D8'; e.fillRect(l + 3, FY(S.head[1]) + 3, w - 6, FY(S.head[0]) - FY(S.head[1]) - 6); }
      plate(S.rocker + 0.06);
    } else if (S.tail) {
      for (const sg of [-1, 1]) { const a = FX(sg * W * 0.55), b = FX(sg * W * 0.92), l = Math.min(a, b), w = Math.abs(b - a);
        g.fillStyle = '#9C1610'; g.fillRect(l, FY(S.tail[1]), w, FY(S.tail[0]) - FY(S.tail[1])); g.fillStyle = '#E0362A'; g.fillRect(l + 4, FY(S.tail[1]) + 4, w - 8, (FY(S.tail[0]) - FY(S.tail[1])) * 0.45);
        e.fillStyle = '#FF2A1A'; e.fillRect(l, FY(S.tail[1]), w, FY(S.tail[0]) - FY(S.tail[1])); }
      plate((S.rocker + S.tail[0]) / 2);
    }
  }
  const map = new THREE.CanvasTexture(cc); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 16;
  const emap = new THREE.CanvasTexture(ec); emap.colorSpace = THREE.SRGBColorSpace; return {map, emap}; });
export const useCarEnv = () => { const {gl} = useThree(); return gc('carEnv', () => { const pm = new THREE.PMREMGenerator(gl); const t = pm.fromScene(new RoomEnvironment(), 0.04).texture; pm.dispose(); return t; }); };
const paintM = (color, env, envT) => gc('vpaint' + color + env, () => new THREE.MeshPhysicalMaterial({color, roughness: 0.3, metalness: 0.15, clearcoat: 1, clearcoatRoughness: 0.07, envMap: envT, envMapIntensity: env}));
const tyreGeo = (r, w) => gc('tyreG' + r + w, () => new THREE.LatheGeometry([[r * 0.64, -w / 2], [r - 0.04, -w / 2], [r - 0.008, -w / 2 + 0.035], [r, 0], [r - 0.008, w / 2 - 0.035], [r - 0.04, w / 2], [r * 0.64, w / 2]].map(([a, b]) => new THREE.Vector2(a, b)), 40));
const treadT = () => tex('tread', 512, 128, (g, W, H) => { g.fillStyle = '#1E1F20'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#2A2B2C'; g.fillRect(0, 0, W, H * 0.18); g.fillRect(0, H * 0.82, W, H * 0.18);              // sidewalls a touch lighter
  for (let x = 0; x < W; x += 8) { g.fillStyle = '#0A0A0B'; g.fillRect(x, H * 0.3, 3, H * 0.4); }                 // tread blocks
  g.fillRect(0, H * 0.48, W, 4); g.fillStyle = 'rgba(255,255,255,0.06)'; g.fillRect(0, H * 0.1, W, 2); g.fillRect(0, H * 0.88, W, 2); }, [6, 1], true);
export const Wheel = ({p, r, w, side = 1, dark = false}) => {
  const envT = useCarEnv(); const silver = gc(dark ? 'rimDark2' : 'rimHQ2', () => new THREE.MeshStandardMaterial({color: dark ? '#8A9096' : '#D4D9DC', metalness: 0.85, roughness: 0.25, envMap: envT, envMapIntensity: 0.9}));
  return <group position={p} rotation={[side * Math.PI / 2, 0, 0]}>
    <mesh geometry={tyreGeo(r, w)} material={std('tyreHQ2', {map: treadT(), roughness: 0.85, side: THREE.DoubleSide})} castShadow receiveShadow />
    <Cyl rt={r * 0.64} h={w * 0.5} m={std('barrel2', {color: '#3A3C3E', roughness: 0.6})} seg={28} />
    <Cyl rt={r * 0.63} h={0.02} p={[0, w / 2 - 0.035, 0]} m={silver} seg={32} />
    <Cyl rt={r * 0.46} h={0.022} p={[0, w / 2 - 0.03, 0]} m={std('rimHole', {color: '#111213', roughness: 0.7})} seg={28} />
    {Array.from({length: 5}, (_, i) => { const a = i / 5 * TAU; return <RB key={i} s={[r * 0.46, 0.03, r * 0.22]} p={[Math.cos(a) * r * 0.25, w / 2 - 0.025, -Math.sin(a) * r * 0.27]} r={[0, a, 0]} m={silver} rad={0.01} />; })}
    <Cyl rt={r * 0.15} h={0.05} p={[0, w / 2 - 0.02, 0]} m={silver} seg={16} />
  </group>; };
export const Vehicle = ({kind = 'sedan', color = '#B23A2E', livery = null, lights = false, env = 0.55, children = null}) => {
  const S = VSPEC[kind], V = vshape(kind), envT = useCarEnv();
  const mat = gc('vmat' + kind + color + livery + lights + env, () => { const {map, emap} = vtex(kind, color, livery);
    return new THREE.MeshPhysicalMaterial({map, emissiveMap: emap, emissive: '#FFFFFF', emissiveIntensity: lights ? 2.2 : 0.12, roughness: 0.28, metalness: 0.12, clearcoat: 1, clearcoatRoughness: 0.06, envMap: envT, envMapIntensity: env}); });
  const mz = V.hwAt(S.mirrorX) * (1 - S.tumble * 0.3) + 0.07;
  return <group>
    <mesh geometry={vgeo(kind)} material={mat} castShadow receiveShadow />
    {S.wheels.map(([x, r]) => [1, -1].map((sd) => <Wheel key={x + '' + sd} p={[x, r, sd * S.wz]} r={r} w={S.tw} side={sd} dark={kind === 'cab'} />))}
    {[1, -1].map((sd) => <group key={'m' + sd} position={[S.mirrorX, S.belt + (kind === 'cab' ? 0.35 : 0.08), sd * mz]}>
      <RB s={[0.05, 0.04, 0.1]} p={[0.02, -0.02, -sd * 0.06]} m={std('mirArm', {color: '#1A1B1C'})} rad={0.01} />
      <RB s={kind === 'cab' ? [0.08, 0.36, 0.16] : [0.08, 0.085, 0.13]} p={[0, 0, sd * 0.02]} m={paintM(color, env, envT)} rad={0.03} /></group>)}
    {children}
  </group>; };
export const Car = ({p, rotY = 0, color = '#B23A2E', s = 0.88, kind = 'sedan', livery = null, lights = false, env = 0.55}) => (
  <group position={p} rotation={[0, rotY, 0]} scale={s}><Vehicle kind={kind} color={color} livery={livery} lights={lights} env={env} /></group>
);
// pickup truck (front at +x): lofted cab and hood, open bed with arched side walls, tailgate, flares, sacks on the bed floor
const bedWallGeo = () => gc('bedWall', () => { const s = new THREE.Shape(), x0 = -2.42, x1 = -0.36, y0 = 0.5, y1 = 1.26, wx = -1.5, wy = 0.4, R = 0.52, a = Math.asin((y0 - wy) / R);
  s.moveTo(x0, y0); s.lineTo(wx - R * Math.cos(a), y0); s.absarc(wx, wy, R, Math.PI - a, a, true); s.lineTo(x1, y0); s.lineTo(x1, y1); s.lineTo(x0, y1); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, {depth: 0.06, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015, bevelSegments: 2, curveSegments: 24}); g.computeVertexNormals(); return g; });
export const PickupHQ = ({p, rotY = 0, color = '#E4E1D8', load = 6, s = 0.85, env = 0.55}) => {
  const envT = useCarEnv(), paint = paintM(color, env, envT), W = VSPEC.pickup.W, trim = std('ptrim', {color: '#1C1D1F', roughness: 0.6});
  return <group position={p} rotation={[0, rotY, 0]} scale={s}>
    <Vehicle kind="pickup" color={color} env={env}>
      {[1, -1].map((sd) => <group key={sd}>
        <mesh geometry={bedWallGeo()} material={paint} position={[0, 0, sd > 0 ? W - 0.075 : -W + 0.015]} castShadow receiveShadow />
        <RB s={[2.1, 0.05, 0.13]} p={[-1.39, 1.285, sd * (W - 0.05)]} m={trim} rad={0.015} />
        <mesh position={[-1.5, 0.4, sd * (W - 0.0)]} rotation={[0, sd > 0 ? 0 : Math.PI, 0]} material={trim}><torusGeometry args={[0.53, 0.035, 8, 28, Math.PI]} /></mesh>
        <mesh position={[1.55, 0.4, sd * (W - 0.03)]} rotation={[0, sd > 0 ? 0 : Math.PI, 0]} material={trim}><torusGeometry args={[0.5, 0.035, 8, 28, Math.PI]} /></mesh>
        <RB s={[0.05, 0.34, 0.14]} p={[-2.47, 1.02, sd * (W - 0.1)]} m={trim} rad={0.015} />
        <mesh position={[-2.497, 1.06, sd * (W - 0.1)]} rotation={[0, -Math.PI / 2, 0]} material={gc('tailL', () => new THREE.MeshStandardMaterial({color: '#B01810', emissive: '#FF2216', emissiveIntensity: 0.5, roughness: 0.25}))}><planeGeometry args={[0.1, 0.17]} /></mesh>
        <mesh position={[-2.497, 0.92, sd * (W - 0.1)]} rotation={[0, -Math.PI / 2, 0]} material={std('revL', {color: '#E8ECEE', roughness: 0.2})}><planeGeometry args={[0.1, 0.07]} /></mesh>
        <RB s={[2.05, 0.018, 0.012]} p={[-1.39, 1.06, sd * (W + 0.0)]} m={gc('crease' + color, () => new THREE.MeshStandardMaterial({color: new THREE.Color(color).multiplyScalar(0.72), roughness: 0.4}))} rad={0.005} />
      </group>)}
      <RB s={[0.07, 0.76, 2 * W - 0.04]} p={[-2.44, 0.88, 0]} m={paint} rad={0.02} />
      <RB s={[0.18, 0.15, 2 * W + 0.02]} p={[-2.5, 0.48, 0]} m={std('chromeB', {color: '#C8CDD0', metalness: 0.6, roughness: 0.25})} rad={0.04} />
      <RB s={[0.2, 0.03, 0.5]} p={[-2.52, 0.565, 0]} m={trim} rad={0.01} />
      <RB s={[0.03, 0.06, 0.26]} p={[-2.48, 1.14, 0]} m={trim} rad={0.01} />
      <RB s={[0.012, 0.012, 2 * W - 0.3]} p={[-2.478, 0.98, 0]} m={trim} rad={0.004} />
      <mesh position={[-2.482, 0.72, 0]} rotation={[0, -Math.PI / 2, 0]} material={std('plateP', {color: '#F2F0E8', roughness: 0.5})}><planeGeometry args={[0.34, 0.16]} /></mesh>
      <RB s={[0.1, 0.12, 2 * W - 0.1]} p={[2.47, 0.52, 0]} m={trim} rad={0.04} />
      {Array.from({length: load}, (_, i) => <Sack key={i} p={[-2.05 + (i % 3) * 0.6, 0.84 + Math.floor(i / 3) * 0.24, (Math.floor(i / 3) % 2 ? 0.2 : -0.2) + (i % 2 ? 0.25 : -0.25)]} r={i} s={1.05} />)}
    </Vehicle>
  </group>; };
export const VaultDoor = ({p, R = 0.62}) => (
  <group position={p}>
    <Cyl rt={R + 0.1} h={0.12} r={[Math.PI / 2, 0, 0]} m={std('vframe', {color: '#5E666C', metalness: 0.8, roughness: 0.35})} seg={48} />
    <Cyl rt={R} h={0.2} p={[0, 0, 0.06]} r={[Math.PI / 2, 0, 0]} m={std('vdoor', {color: '#9AA2A6', metalness: 0.85, roughness: 0.28})} seg={48} />
    {Array.from({length: 12}, (_, i) => <mesh key={i} position={[Math.cos(i / 12 * TAU) * R * 0.86, Math.sin(i / 12 * TAU) * R * 0.86, 0.17]} material={std('bolt', {color: '#6A7276', metalness: 0.9, roughness: 0.3})}><sphereGeometry args={[0.035, 10, 8]} /></mesh>)}
    <mesh position={[0, 0, 0.19]} material={std('wheel', {color: '#C9A24A', metalness: 0.9, roughness: 0.25})}><torusGeometry args={[R * 0.36, 0.025, 10, 32]} /></mesh>
    {[0, 1, 2].map((i) => <RB key={i} s={[R * 0.72, 0.035, 0.035]} p={[0, 0, 0.19]} r={[0, 0, i * Math.PI / 3]} m={std('wheel', {})} />)}
  </group>
);
// utility pipe running along z, cut at the face (sewer = hollow concrete, water main = blue, gas = yellow, cable ducts)
export const Pipe = ({x, y, R, kind}) => {
  const outer = {sewer: std('pipeC', {color: '#9C9A94', roughness: 0.9}), water: std('pipeW', {color: '#2F5FA8', roughness: 0.45}), gas: std('pipeG', {color: '#E0B228', roughness: 0.5}), duct: std('pipeD', {color: '#D2691E', roughness: 0.6})}[kind];
  const inner = kind === 'sewer' ? std('sewerIn', {color: '#3A3428', roughness: 1}) : kind === 'water' ? std('waterIn', {color: '#244E7A', roughness: 0.1, metalness: 0.2}) : std('pipeIn', {color: '#1E1E1E'});
  return <group position={[x, y, 0]}>
    <Cyl rt={R} h={8} p={[0, 0, -4 + 0.03]} r={[Math.PI / 2, 0, 0]} m={outer} seg={32} />
    <mesh position={[0, 0, 0.035]} material={inner}><circleGeometry args={[R * (kind === 'sewer' ? 0.8 : 0.72), 32]} /></mesh>
    {kind === 'sewer' && <mesh position={[0, -R * 0.55, 0.036]} material={std('sewage', {color: '#4E5A3A', roughness: 0.2})}><planeGeometry args={[R * 1.1, R * 0.12]} /></mesh>}
  </group>;
};

// ------------------------------------------------------------------ the cutaway diorama
// the whole connected world: street, grass shop, bank, the cut earth face with the tunnel and vault.
//   dug 0..1 tunnel progress (1 = broken into the vault)   time day|dusk|night|morning
//   vault full|broken|empty   shop open|empty (sacks and winch gone, white powder)   pickup: show the loaded pickup at the shop door
//   cut=false closes the buildings at z = 0 and continues the street toward +z (for street-level and drone shots)
//   animation hooks: cover (x where the visible tunnel ends; a face-textured patch hides the rest), bulbI (tunnel bulb
//   brightness 0..1), door (shop door open 0..1), facadeSign (false = the shot draws its own sign), load (sacks on the pickup)
export const HeistWorld = ({dug = 1, time = 'day', vault = null, shop = 'open', pickup = true, lobbyLit = null, cut = true, cover = null, bulbI = 1, door = 0, facadeSign = true, load = 6}) => {
  const through = dug >= 1;
  const T = TIMES[time]; const vState = vault || (through ? 'broken' : 'full'); const night = time === 'night'; const CENV = night ? 0.12 : time === 'dusk' ? 0.35 : 0.55;
  const xE = through ? hx1 : sx1 + (hx0 - 0.2 - sx1) * dug;
  const {ct, bt} = faceTextures(through, xE);
  const face = useMemo(() => {
    const sh = new THREE.Shape(); sh.moveTo(L.X0, L.Y0); sh.lineTo(L.X1, L.Y0); sh.lineTo(L.X1, 0); sh.lineTo(L.X0, 0); sh.closePath();
    const h = new THREE.Path(); const P = (x, y) => h.lineTo(x, y);
    h.moveTo(sx0, 0); P(sx0, TY0); P(xE, TY0); P(xE, TY1);
    if (through) { P(hx1, SL); P(vx1, SL); P(vx1, VC); P(vx0, VC); P(vx0, SL); P(hx0, SL); P(hx0, TY1); }
    P(sx1, TY1); P(sx1, 0); h.closePath(); sh.holes.push(h);
    if (!through) { const v = new THREE.Path(); v.moveTo(vx0, VC); v.lineTo(vx0, SL); v.lineTo(vx1, SL); v.lineTo(vx1, VC); v.closePath(); sh.holes.push(v); }
    return new THREE.ShapeGeometry(sh, 8);
  }, [xE, through]);
  const faceM = useMemo(() => new THREE.MeshStandardMaterial({map: ct, bumpMap: bt, bumpScale: 2.2, roughness: 0.95}), [ct, bt]);
  const coverGeo = useMemo(() => { if (cover === null || cover >= xE) return null; const sh = new THREE.Shape(); sh.moveTo(cover, TY0 - 0.05); sh.lineTo(xE + 0.05, TY0 - 0.05); sh.lineTo(xE + 0.05, TY1 + 0.05); sh.lineTo(cover, TY1 + 0.05); sh.closePath(); return new THREE.ShapeGeometry(sh); }, [cover, xE]);
  const earthIn = std('earthIn', {color: '#6B4A32', roughness: 1});
  const timber = std('timber', {map: woodT(), roughness: 0.9});
  const D = 1.3;   // tunnel depth into the face
  const [s0, s1, sH, sZ] = L.shop, [b0, b1, bH, bZ] = L.bank;
  const brick = std('brickm', {map: brickT(), roughness: 0.92});
  const plasterIn = std('plasterIn', {map: plasterT('#E6DCC6', 1), roughness: 0.95});
  const bankStone = std('bankStone', {map: stoneT(), roughness: 0.85});
  const roofM = std('roof', {color: '#6E6A64', roughness: 0.95});
  const capM = std('cap', {color: '#D6D0C4', roughness: 0.95});   // fresh cut faces of walls/slabs
  return (
    <group>
      <TimeLight time={time} />

      {/* ---------------- earth face */}
      <mesh geometry={face} material={faceM} receiveShadow />
      {coverGeo && <mesh geometry={coverGeo} material={faceM} position={[0, 0, 0.015]} receiveShadow />}
      {/* rocks half-buried in the face */}
      {useMemo(() => { const r = rnd(77); const g = gc('rock', () => new THREE.DodecahedronGeometry(0.2, 1)); const out = [];
        for (let i = 0; i < 90; i++) { const x = L.X0 + 0.6 + r() * (SPAN - 1.2), y = -1.2 - r() * 12;
          const inHole = (x > sx0 - 0.3 && x < sx1 + 0.3) || (y < TY1 + 0.3 && y > TY0 - 0.3 && x > sx0 && x < hx1 + 0.3) || (x > vx0 - 0.5 && x < vx1 + 0.5 && y > SB - 0.2) || (x > -3.4 && x < 3.4 && y > -2.4);
          if (inHole) continue; const s = 0.4 + r() * 1.1, v = 0.45 + r() * 0.25;
          out.push(<mesh key={i} geometry={g} position={[x, y, -0.02]} scale={[s * (0.8 + r() * 0.5), s * (0.6 + r() * 0.4), s * 0.45]} rotation={[r() * 3, r() * 3, r() * 3]} castShadow receiveShadow
            material={std('rock' + (i % 4), {color: new THREE.Color(v, v * 0.92, v * 0.82), roughness: 0.9, flatShading: true})} />); }
        return out; }, [])}
      {/* utility pipes under the road */}
      <Pipe x={-0.9} y={-1.75} R={0.42} kind="sewer" />
      <Pipe x={1.6} y={-1.05} R={0.17} kind="water" />
      <Pipe x={2.5} y={-0.78} R={0.07} kind="gas" />
      {[[-2.45, -0.72], [-2.25, -0.72], [-2.35, -0.88]].map(([x, y], i) => <Pipe key={i} x={x} y={y} R={0.075} kind="duct" />)}
      {/* manhole shaft from the road down to the sewer (drawn as a cylinder behind the face top) */}

      {/* ---------------- tunnel interior */}
      <group>
        <mesh position={[(sx1 + xE) / 2, (TY0 + TY1) / 2, -D]} material={earthIn}><planeGeometry args={[xE - sx1 + 0.2, TY1 - TY0]} /></mesh>
        <mesh position={[(sx1 + xE) / 2, (TY0 + TY1) / 2, -D + 0.06]} material={gc('plast', () => new THREE.MeshStandardMaterial({map: plasticT(), transparent: true, opacity: 0.75, roughness: 0.25}))}><planeGeometry args={[xE - sx1, TY1 - TY0 - 0.05]} /></mesh>
        <mesh position={[(sx1 + xE) / 2, TY0 + 0.001, -D / 2]} rotation={[-Math.PI / 2, 0, 0]} material={gc('tfloorHQ', () => new THREE.MeshStandardMaterial({map: plankT(), roughness: 0.9}))} receiveShadow><planeGeometry args={[xE - sx1 + 0.2, D]} /></mesh>
        <mesh position={[(sx1 + xE) / 2, TY1, -D / 2]} rotation={[Math.PI / 2, 0, 0]} material={earthIn}><planeGeometry args={[xE - sx1 + 0.2, D]} /></mesh>
        {!through && <mesh position={[xE, (TY0 + TY1) / 2, -D / 2]} rotation={[0, -Math.PI / 2, 0]} material={earthIn}><planeGeometry args={[D, TY1 - TY0]} /></mesh>}
        {Array.from({length: Math.max(0, Math.floor((xE - sx1 - 0.3) / 1.1))}, (_, i) => { const x = sx1 + 0.55 + i * 1.1; return <group key={i}>
          <RB s={[0.1, TY1 - TY0, 0.1]} p={[x, (TY0 + TY1) / 2, -D + 0.12]} m={timber} />
          <RB s={[0.1, TY1 - TY0, 0.1]} p={[x, (TY0 + TY1) / 2, -0.08]} m={timber} />
          <RB s={[0.12, 0.1, D]} p={[x, TY1 - 0.05, -D / 2]} m={timber} />
          {i % 2 === 0 && <Bulb p={[x + 0.55, TY1 - 0.16, -D / 2]} I={0.5 * bulbI} d={2.4} />}
        </group>; })}
        {/* ventilation duct + power cable along the ceiling */}
        <Cyl rt={0.09} h={xE - sx1} p={[(sx1 + xE) / 2, TY1 - 0.14, -D + 0.3]} r={[0, 0, Math.PI / 2]} m={std('duct', {color: '#B9BEC2', metalness: 0.7, roughness: 0.35})} seg={16} />
        {Array.from({length: Math.floor((xE - sx1) / 0.25)}, (_, i) => <mesh key={'dr' + i} position={[sx1 + 0.12 + i * 0.25, TY1 - 0.14, -D + 0.3]} rotation={[0, Math.PI / 2, 0]} material={std('ductr', {color: '#8E9498', metalness: 0.7, roughness: 0.4})}><torusGeometry args={[0.092, 0.012, 6, 16]} /></mesh>)}
        <Cyl rt={0.012} h={xE - sx1} p={[(sx1 + xE) / 2, TY1 - 0.03, -D / 2]} r={[0, 0, Math.PI / 2]} m={std('wire', {})} seg={6} />
        <mesh position={[(sx0 + sx1) / 2, TY0 + 0.001, -D / 2]} rotation={[-Math.PI / 2, 0, 0]} material={gc('tfloorHQ', () => new THREE.MeshStandardMaterial({map: plankT(), roughness: 0.9}))} receiveShadow><planeGeometry args={[sx1 - sx0, D]} /></mesh>
        <SackPile p={[sx1 + 1.2, TY0, -0.8]} n={6} seed={4} />
        {!through && <group><SackPile p={[xE - 2.3, TY0, -1.08]} n={3} seed={7} />{/* loose dirt at the dig face */}
          <mesh position={[xE - 0.2, TY0, -1.1]} scale={[0.4, 0.24, 0.32]} material={std('dirt', {color: '#7A5638', roughness: 1})}><sphereGeometry args={[1, 16, 10, 0, TAU, 0, Math.PI / 2]} /></mesh></group>}
      </group>

      {/* ---------------- shop shaft (timber lined) with ladder and winch */}
      <group>
        <mesh position={[(sx0 + sx1) / 2, TY0 / 2, -D]} material={earthIn}><planeGeometry args={[sx1 - sx0, -TY0]} /></mesh>
        {[sx0, sx1].map((x, i) => <mesh key={i} position={[x, TY0 / 2, -D / 2]} rotation={[0, i ? -Math.PI / 2 : Math.PI / 2, 0]} material={earthIn}><planeGeometry args={[D, -TY0]} /></mesh>)}
        {Array.from({length: 9}, (_, i) => <group key={i}><RB s={[sx1 - sx0, 0.09, 0.08]} p={[(sx0 + sx1) / 2, -0.25 - i * 0.45, -D + 0.05]} m={timber} />
          <RB s={[0.08, 0.09, D]} p={[sx0 + 0.05, -0.25 - i * 0.45, -D / 2]} m={timber} /><RB s={[0.08, 0.09, D]} p={[sx1 - 0.05, -0.25 - i * 0.45, -D / 2]} m={timber} /></group>)}
        {[-0.28, 0.28].map((dx) => <RB key={dx} s={[0.06, -TY0 + 0.9, 0.06]} p={[(sx0 + sx1) / 2 + dx, TY0 / 2 + 0.45, -0.55]} m={std('ladder', {map: woodT(), color: '#D2B07A'})} />)}
        {Array.from({length: 10}, (_, i) => <RB key={'r' + i} s={[0.56, 0.04, 0.05]} p={[(sx0 + sx1) / 2, TY0 + 0.35 + i * 0.42, -0.55]} m={std('ladder', {})} />)}
        <Bulb p={[(sx0 + sx1) / 2 + 0.3, -2.0, -D + 0.25]} I={0.7 * bulbI} d={2.4} />
        {/* bucket on a rope from the winch */}
        <Cyl rt={0.008} h={2.6} p={[sx0 + 0.25, -1.1, -0.4]} m={std('rope', {color: '#C9B07A'})} seg={6} />
        <Cyl rt={0.14} rb={0.11} h={0.24} p={[sx0 + 0.25, -2.5, -0.4]} m={std('bucket', {color: '#8A8E90', metalness: 0.6, roughness: 0.45})} seg={18} />
      </group>

      {/* ---------------- vault room (under the bank) */}
      <group>
        <mesh position={[(vx0 + vx1) / 2, (SL + VC) / 2, -3.0]} material={std('steelW', {map: steelT(), metalness: 0.5, roughness: 0.45})}><planeGeometry args={[vx1 - vx0, VC - SL]} /></mesh>
        {[vx0, vx1].map((x, i) => <mesh key={i} position={[x, (SL + VC) / 2, -1.5]} rotation={[0, i ? -Math.PI / 2 : Math.PI / 2, 0]} material={std('steelW', {})}><planeGeometry args={[3.0, VC - SL]} /></mesh>)}
        <mesh position={[(vx0 + vx1) / 2, VC, -1.5]} rotation={[Math.PI / 2, 0, 0]} material={std('vceilHQ', {color: '#6E7478'})}><planeGeometry args={[vx1 - vx0, 3.0]} /></mesh>
        {[[vx0, hx0], [hx1, vx1]].map(([x0, x1], i) => <mesh key={i} position={[(x0 + x1) / 2, SL, -1.5]} rotation={[-Math.PI / 2, 0, 0]} material={std('vfloorHQ', {color: '#B4B8B6', roughness: 0.55})} receiveShadow><planeGeometry args={[x1 - x0, 3.0]} /></mesh>)}
        {through ? <mesh position={[7.4, SL, -1.9]} rotation={[-Math.PI / 2, 0, 0]} material={std('vfloorHQ', {})} receiveShadow><planeGeometry args={[0.5, 2.2]} /></mesh>
          : <mesh position={[7.4, SL, -1.5]} rotation={[-Math.PI / 2, 0, 0]} material={std('vfloorHQ', {})} receiveShadow><planeGeometry args={[0.5, 3.0]} /></mesh>}
        {/* fluorescent strips */}
        {[6.2, 8.6].map((x) => <group key={x}><mesh position={[x, VC - 0.03, -1.6]} rotation={[Math.PI / 2, 0, 0]} material={emis('#EAF4FF', 1.6)}><planeGeometry args={[1.1, 0.12]} /></mesh>
          <pointLight position={[x, VC - 0.3, -1.4]} color="#E6F0FF" intensity={1.6} distance={4.5} decay={2} /></group>)}
        {through && <mesh position={[(hx0 + hx1) / 2, (TY1 + SL) / 2, -0.9]} material={std('holeBack', {color: '#8E8C86', roughness: 1})}><planeGeometry args={[hx1 - hx0, SL - TY1]} /></mesh>}
        <VaultDoor p={[6.0, (SL + VC) / 2 - 0.05, -2.96]} />
        {/* steel shelving with cash */}
        {[8.1, 9.05].map((x) => <group key={x} position={[x, SL, -2.55]}>
          {[0, 0.55, 1.1].map((y) => <RB key={y} s={[0.8, 0.04, 0.6]} p={[0, y + 0.04, 0]} m={std('shelf', {color: '#5E666A', metalness: 0.7, roughness: 0.4})} />)}
          {[-0.38, 0.38].map((dx) => <RB key={dx} s={[0.04, 1.6, 0.04]} p={[dx, 0.8, 0.28]} m={std('shelf', {})} />)}
          {vState !== 'empty' && [0, 0.55, 1.1].map((y) => [-0.2, 0.15].map((dx) => <Bundle key={y + '' + dx} p={[dx, y + 0.11, 0]} />))}
        </group>)}
        <MoneyPallet p={[6.0, SL, -1.6]} h={vState === 'full' ? 4 : vState === 'broken' ? 2 : 0} />
        {vState === 'full' && (through ? <MoneyPallet p={[8.6, SL, -0.9]} h={3} /> : <MoneyPallet p={[7.4, SL, -1.4]} h={4} />)}
        {through && <>
          {/* the break-through hole: broken concrete lips, rubble, glow from the tunnel bulb below */}
          {Array.from({length: 9}, (_, i) => { const r = rnd(40 + i); return <mesh key={i} position={[7.4 + Math.cos(i / 9 * TAU) * 0.34, SL + 0.04, -0.45 + Math.sin(i / 9 * TAU) * 0.3]} rotation={[r() * 2, r() * 3, r() * 2]} scale={0.06 + r() * 0.06}
            material={std('rubble', {color: '#A9A79F', roughness: 0.95, flatShading: true})} castShadow><dodecahedronGeometry args={[1, 0]} /></mesh>; })}
          <Bulb p={[7.4, TY1 - 0.1, -0.5]} I={1.0 * bulbI} d={2.4} />
          {vState !== 'full' && [[6.8, -0.3, 0.4], [7.9, -0.7, 1.2], [7.1, -1.1, 2.2], [6.3, -0.6, 2.8], [8.4, -1.6, 0.3]].map(([x, z, a], i) => <RB key={i} s={[0.3, 0.02, 0.16]} p={[x, SL + 0.012, z]} r={[0, a, 0]} m={std('note', {})} />)}
        </>}
      </group>

      {/* ---------------- surface: road, sidewalks, curbs, markings, manhole */}
      <mesh position={[0, 0, -30]} rotation={[-Math.PI / 2, 0, 0]} material={gc('roadM', () => new THREE.MeshStandardMaterial({map: asphaltT(), roughness: 0.92}))} receiveShadow><planeGeometry args={[2 * L.road, 60]} /></mesh>
      {Array.from({length: 14}, (_, i) => <mesh key={i} position={[0, 0.012, -1.6 - i * 4.2]} rotation={[-Math.PI / 2, 0, 0]} material={std('mark', {color: '#ECE8DA', roughness: 0.7})} receiveShadow><planeGeometry args={[0.13, 2.0]} /></mesh>)}
      {[-1, 1].map((s) => <mesh key={'e' + s} position={[s * (L.road - 0.25), 0.012, -30]} rotation={[-Math.PI / 2, 0, 0]} material={std('markY', {color: '#E2C04A', roughness: 0.7})}><planeGeometry args={[0.09, 60]} /></mesh>)}
      <Cyl rt={0.34} h={0.02} p={[-0.9, 0.006, -2.6]} m={std('manhole', {color: '#3A3634', metalness: 0.6, roughness: 0.5})} seg={28} />
      {[-1, 1].map((s) => <group key={s}>
        <WBox s={[L.walk - L.road, 0.16, 60]} p={[s * (L.road + L.walk) / 2, 0.08, -30]} m={gc('pave', () => new THREE.MeshStandardMaterial({map: pavingT(), roughness: 0.9}))} />
        <WBox s={[0.14, 0.17, 60]} p={[s * (L.road + 0.07), 0.085, -30]} m={std('curb', {color: '#A9A59C', roughness: 0.9})} />
      </group>)}
      {/* lawns beyond the buildings */}
      <mesh position={[0, -0.06, -40]} rotation={[-Math.PI / 2, 0, 0]} material={std('lawn', {color: '#7E9A5A', roughness: 1})} receiveShadow><planeGeometry args={[200, 80]} /></mesh>
      <mesh position={[0, -0.03, -3]} rotation={[-Math.PI / 2, 0, 0]} material={std('lawn2', {color: '#6F8E4C', roughness: 1})} receiveShadow><planeGeometry args={[52, 6]} /></mesh>
      <Tree p={[-13.5, 0, -1.6]} s={1.1} seed={1} /><Tree p={[13.8, 0, -1.8]} s={1.15} seed={2} />
      <Tree p={[-3.7, 0.16, -7.6]} s={0.72} seed={3} /><Tree p={[3.7, 0.16, -9.5]} s={0.72} seed={4} /><Tree p={[-3.7, 0.16, -17]} s={0.72} seed={5} /><Tree p={[3.7, 0.16, -22]} s={0.72} seed={6} />
      <Lamp p={[-4.25, 0.16, -5.8]} side={1} on={T.lamps} /><Lamp p={[4.25, 0.16, -13]} side={-1} on={T.lamps} /><Lamp p={[-4.25, 0.16, -24]} side={1} on={T.lamps} /><Lamp p={[4.25, 0.16, -7.4]} side={-1} on={T.lamps} />
      {pickup && <PickupHQ p={[-2.35, 0, -3.3]} rotY={-Math.PI / 2} env={CENV} load={load} />}
      <Car p={[-2.3, 0, -9.8]} rotY={Math.PI / 2} color="#B0372C" env={CENV} />
      <Car p={[2.3, 0, -7.6]} rotY={-Math.PI / 2} color="#2F5E9E" kind="suv" env={CENV} />
      <Car p={[-2.3, 0, -16.5]} rotY={Math.PI / 2} color="#D8D6D0" kind="suv" env={CENV} />
      <Car p={[2.3, 0, -19]} rotY={-Math.PI / 2} color="#2C2C30" env={CENV} />

      {/* ---------------- the grass shop, cut open (facade faces the road at x = s1) */}
      <group>
        {[[s0, sx0, sZ, 0], [sx1, s1, sZ, 0], [sx0, sx1, sZ, -D]].map(([x0, x1, z0, z1], i) => <WBox key={'sf' + i} s={[x1 - x0, 0.08, z1 - z0]} p={[(x0 + x1) / 2, 0.04, (z0 + z1) / 2]} m={gc('shopFloor', () => new THREE.MeshStandardMaterial({map: plankT(), roughness: 0.85}))} cast={false} />)}
        <WBox s={[0.25, sH, -sZ]} p={[s0 + 0.125, sH / 2, sZ / 2]} m={brick} />
        {/* back wall fits BETWEEN the side walls: overlapping it into the corners made the plaster and brick faces fight = the 'shaking pillar' (user, 7 Dec 2026) */}
        <WBox s={[s1 - s0 - 0.5, sH, 0.25]} p={[(s0 + s1) / 2, sH / 2, sZ + 0.125]} m={plasterIn} />
        {/* facade with a shop window and door (built as wall pieces around the openings) */}
        <WBox s={[0.25, sH - 2.3, -sZ]} p={[s1 - 0.125, 2.3 + (sH - 2.3) / 2, sZ / 2]} m={brick} />
        <WBox s={[0.25, 2.3, 0.5]} p={[s1 - 0.125, 1.15, -0.25]} m={brick} />
        <WBox s={[0.25, 2.3, 0.6]} p={[s1 - 0.125, 1.15, -2.55]} m={brick} />
        <WBox s={[0.25, 2.3, 0.45]} p={[s1 - 0.125, 1.15, sZ + 0.225]} m={brick} />
        <WBox s={[0.25, 0.7, 1.75]} p={[s1 - 0.125, 0.35, -1.375]} m={brick} />
        <mesh position={[s1 - 0.12, 1.5, -1.375]} rotation={[0, Math.PI / 2, 0]} material={gc('shopGlass', () => new THREE.MeshPhysicalMaterial({color: '#9EC2D2', roughness: 0.05, metalness: 0.1, transmission: 0.6, transparent: true, opacity: 0.35}))}><planeGeometry args={[1.75, 1.6]} /></mesh>
        <group position={[s1 - 0.12, 1.05, sZ + 1.95]} rotation={[0, Math.PI / 2 + door * 1.45, 0]}><mesh position={[0.5, 0, 0]} material={gc('doorM', () => new THREE.MeshStandardMaterial({map: woodT(), color: '#6A8A6E', side: THREE.DoubleSide}))} castShadow><planeGeometry args={[1.0, 2.1]} /></mesh>
          <mesh position={[0.88, 0, 0.03]} material={std('knob', {color: '#C9A24A', metalness: 0.8, roughness: 0.3})}><sphereGeometry args={[0.035, 10, 8]} /></mesh></group>
        <WBox s={[s1 - s0 + 0.3, 0.25, -sZ + 0.3]} p={[(s0 + s1) / 2, sH + 0.125, sZ / 2 + 0.15]} m={roofM} />
        <WBox s={[s1 - s0 + 0.3, 0.06, 0.06]} p={[(s0 + s1) / 2, sH + 0.25, 0.12]} m={capM} />
        {/* awning over the window */}
        <mesh position={[s1 + 0.45, 1.75, -2.0]} rotation={[0, Math.PI / 2, -0.0]} material={gc('awn', () => new THREE.MeshStandardMaterial({map: awningT(), roughness: 0.8, side: THREE.DoubleSide}))}>
          <cylinderGeometry args={[0.9, 0.9, 1.6, 24, 1, true, Math.PI, Math.PI / 2]} /></mesh>
        {facadeSign && <group position={[s1 + 0.04, 3.0, -2.1]} rotation={[0, Math.PI / 2, 0]}>
          <RB s={[3.3, 0.6, 0.1]} p={[0, 0, -0.05]} m={std('signbox', {})} rad={0.03} />
          <mesh position={[0, 0, 0.005]} material={gc('sgrass2', () => new THREE.MeshBasicMaterial({map: signTex('grassHQ', 'PLASTIC GRASS', {bg: ['#2E9A48', '#1E6E34'], fg: '#FFFFFF', font: '900 $px "Arial Black", "Segoe UI Black", sans-serif', size: 132, border: '#F4E6A8'})}))}><planeGeometry args={[3.2, 0.52]} /></mesh>
        </group>}
        {/* rooftop sign facing the camera */}
        <group position={[(s0 + s1) / 2 + 0.3, sH + 0.95, -0.9]}>
          {[-1.5, 1.5].map((x) => <RB key={x} s={[0.08, 0.7, 0.08]} p={[x, -0.4, -0.05]} m={std('lampm', {})} />)}
          <RB s={[4.0, 0.92, 0.16]} p={[0, 0.1, -0.1]} m={std('signbox', {color: '#1F5A2E'})} rad={0.03} />
          <mesh position={[0, 0.1, -0.015]} material={gc('sgrass', () => new THREE.MeshBasicMaterial({map: signTex('grassHQ', 'PLASTIC GRASS', {bg: ['#2E9A48', '#1E6E34'], fg: '#FFFFFF', font: '900 $px "Arial Black", "Segoe UI Black", sans-serif', size: 132, border: '#F4E6A8'}), toneMapped: true}))}><planeGeometry args={[3.84, 0.8]} /></mesh>
        </group>
        {/* inside: turf rolls on shelves, display turf, sacks of soil, counter, winch over the hole */}
        <RB s={[3.2, 0.05, 0.6]} p={[-8.6, 1.0, sZ + 0.55]} m={std('shelfW', {map: woodT()})} /><RB s={[3.2, 0.05, 0.6]} p={[-8.6, 1.9, sZ + 0.55]} m={std('shelfW', {})} />
        {[0, 1, 2, 3, 4, 5].map((i) => <TurfRoll key={i} p={[-9.8 + (i % 6) * 0.48, 1.18, sZ + 0.55]} r={[Math.PI / 2, 0, 0]} len={0.55} />)}
        {[0, 1, 2, 3, 4].map((i) => <TurfRoll key={'b' + i} p={[-9.6 + i * 0.52, 2.08, sZ + 0.55]} r={[Math.PI / 2, 0, 0]} len={0.55} />)}
        {[0, 1, 2].map((i) => <TurfRoll key={'u' + i} p={[-5.5 + i * 0.05, 0.55 + i * 0.02, -3.4 + i * 0.36]} r={[0, 0, 0]} len={1.1} />)}
        <mesh position={[-5.6, 0.09, -1.4]} rotation={[-Math.PI / 2, 0, 0]} material={std('turfmat', {map: turfT(), roughness: 1})} receiveShadow><planeGeometry args={[1.3, 1.6]} /></mesh>
        {shop === 'open' ? <><SackPile p={[-9.6, 0.08, -1.0]} n={8} seed={9} /><SackPile p={[-9.7, 0.08, -2.3]} n={5} seed={10} /></>
          : <group>{/* Monday: everything wiped with white powder, dirt trails to the hole */}
            {Array.from({length: 26}, (_, i) => { const r = rnd(1000 + i * 7919); r(); return <mesh key={i} position={[s0 + 0.5 + r() * (s1 - s0 - 1), 0.085 + i * 0.0004, sZ + 0.5 + r() * (-sZ - 0.8)]} rotation={[-Math.PI / 2, 0, r() * 3]} material={gc('powder', () => new THREE.MeshStandardMaterial({color: '#F4F2EC', roughness: 1, transparent: true, opacity: 0.8, depthWrite: false}))}><circleGeometry args={[0.25 + r() * 0.5, 18]} /></mesh>; })}
            {Array.from({length: 10}, (_, i) => { const r = rnd(2000 + i * 7919); r(); return <mesh key={'d' + i} position={[-7.3 + (r() - 0.5) * 2.4, 0.09 + i * 0.0004, -0.9 - r() * 2.4]} rotation={[-Math.PI / 2, 0, r() * 3]} material={std('dirtSpot', {color: '#6E4E34', roughness: 1})}><circleGeometry args={[0.12 + r() * 0.2, 12]} /></mesh>; })}
          </group>}
        <RB s={[1.4, 0.95, 0.55]} p={[-5.7, 0.55, -4.4]} m={std('counter', {map: woodT(), color: '#B8865A'})} />
        {shop === 'open' && <>
        {/* tripod winch over the shaft */}
        {[[-0.55, -0.55], [0.55, -0.55], [0, 0.4]].map(([dx, dz], i) => <RB key={i} s={[0.06, 2.3, 0.06]} p={[(sx0 + sx1) / 2 + dx * 0.5, 1.1, -0.55 + dz * 0.5]} r={[-dz * 0.4, 0, dx * 0.4]} m={std('ladder', {})} />)}
        <Cyl rt={0.08} h={0.3} p={[(sx0 + sx1) / 2, 2.2, -0.55]} r={[0, 0, Math.PI / 2]} m={std('winch', {color: '#7A2E22', metalness: 0.5, roughness: 0.5})} seg={14} />
                </>}
        <pointLight position={[-7.6, 2.9, -2.2]} color="#FFE0B0" intensity={night ? 5 : 3.0} distance={8} decay={2} />
        <mesh position={[-7.6, 3.32, -2.2]} rotation={[Math.PI / 2, 0, 0]} material={emis('#FFF2D8', 1.4)}><planeGeometry args={[1.2, 0.18]} /></mesh>
      </group>

      {/* ---------------- the bank, cut open (lobby above, vault below) */}
      <group>
        <WBox s={[b1 - b0, 0.1, -bZ]} p={[(b0 + b1) / 2, 0.05, bZ / 2]} m={gc('bankFloor', () => new THREE.MeshStandardMaterial({map: marbleT(), roughness: 0.3}))} cast={false} />
        <WBox s={[0.3, bH, -bZ]} p={[b1 - 0.15, bH / 2, bZ / 2]} m={bankStone} />
        <WBox s={[b1 - b0, bH, 0.3]} p={[(b0 + b1) / 2, bH / 2, bZ + 0.15]} m={std('bankIn', {map: plasterT('#E9E1CF', 2), roughness: 0.9})} />
        <WBox s={[0.3, bH, -bZ]} p={[b0 + 0.15, bH / 2, bZ / 2]} m={bankStone} />
        <WBox s={[b1 - b0 + 0.5, 0.35, -bZ + 0.4]} p={[(b0 + b1) / 2, bH + 0.175, bZ / 2 + 0.2]} m={std('cornice', {color: '#D9CFBC', roughness: 0.8})} />
        <WBox s={[b1 - b0 + 0.2, 0.2, -bZ + 0.1]} p={[(b0 + b1) / 2, bH + 0.45, bZ / 2 + 0.05]} m={roofM} />
        {/* columns on the street side */}
        {[-5.2, -3.6, -2.0, -0.6].map((z) => <group key={z}><Cyl rt={0.2} rb={0.23} h={bH - 0.3} p={[b0 - 0.3, (bH - 0.3) / 2 + 0.16, z]} m={std('col', {color: '#EAE3D4', roughness: 0.7})} seg={20} />
          <RB s={[0.55, 0.16, 0.55]} p={[b0 - 0.3, bH - 0.08, z]} m={std('col', {})} /><RB s={[0.55, 0.16, 0.55]} p={[b0 - 0.3, 0.24, z]} m={std('col', {})} /></group>)}
        <group>
          {[0, 1, 2].map((i) => <WBox key={'st' + i} s={[0.32 - i * 0.0, 0.1, 2.6 - i * 0.3]} p={[b0 - 0.16 - (2 - i) * 0.3, 0.21 + i * 0.1, -2.8]} m={std('steps', {color: '#D8D0C0', roughness: 0.8})} />)}
          {[-0.5, 0.5].map((dz) => <mesh key={dz} position={[b0 - 0.012, 1.3, -2.8 + dz * 1.0]} rotation={[0, -Math.PI / 2, 0]} material={std('bdoor', {map: woodT(), color: '#5A3A26', roughness: 0.55})}><planeGeometry args={[0.96, 2.3]} /></mesh>)}
          <mesh position={[b0 - 0.014, 1.3, -2.8]} rotation={[0, -Math.PI / 2, 0]} material={std('brass', {color: '#C9A24A', metalness: 0.9, roughness: 0.3})}><planeGeometry args={[0.06, 2.3]} /></mesh>
          {[-4.6, -1.0].map((z) => <group key={z}>
            <mesh position={[b0 - 0.012, 1.9, z]} rotation={[0, -Math.PI / 2, 0]} material={gc('bwin' + time, () => new THREE.MeshStandardMaterial({color: '#2E4656', roughness: 0.15, metalness: 0.4, emissive: night ? '#FFD49A' : '#000000', emissiveIntensity: night ? 0.25 : 0}))}><planeGeometry args={[1.0, 1.5]} /></mesh>
            {[-0.33, 0, 0.33].map((d) => <mesh key={d} position={[b0 - 0.02, 1.9, z + d]} rotation={[0, -Math.PI / 2, 0]} material={std('bars', {color: '#22272A', metalness: 0.7, roughness: 0.4})}><planeGeometry args={[0.04, 1.5]} /></mesh>)}
          </group>)}
          <group position={[b0 - 0.03, 3.7, -2.8]} rotation={[0, -Math.PI / 2, 0]}>
            <mesh material={gc('sbank2', () => new THREE.MeshStandardMaterial({map: signTex('bankHQ', 'BANK', {bg: ['#1E3966', '#142848'], fg: '#E8C066', font: 'bold $px Georgia, "Times New Roman", serif', size: 170, border: '#C9A24A'}), roughness: 0.5, metalness: 0.2}))}><planeGeometry args={[3.4, 0.68]} /></mesh>
          </group>
        </group>
        {/* "BANK" fascia on the roof edge, facing the camera */}
        <group position={[(b0 + b1) / 2, bH + 0.95, -0.3]}>
          <RB s={[4.4, 0.95, 0.22]} p={[0, 0, -0.12]} m={bankStone} rad={0.03} />
          <mesh position={[0, 0, 0.0]} material={gc('sbank', () => new THREE.MeshStandardMaterial({map: signTex('bankHQ', 'BANK', {bg: ['#1E3966', '#142848'], fg: '#E8C066', font: 'bold $px Georgia, "Times New Roman", serif', size: 170, border: '#C9A24A'}), roughness: 0.5, metalness: 0.2}))}><planeGeometry args={[4.2, 0.82]} /></mesh>
        </group>
        {/* lobby: teller counter with glass screens, clock, plant, rope posts */}
        <RB s={[4.6, 1.05, 0.7]} p={[8.6, 0.6, -4.3]} m={std('tellerW', {map: woodT(), color: '#8A5A36', roughness: 0.6})} />
        <RB s={[4.6, 0.06, 0.8]} p={[8.6, 1.14, -4.3]} m={std('tellerTop', {color: '#E8E2D6', roughness: 0.3})} />
        {[6.9, 8.0, 9.1, 10.2].map((x) => <mesh key={x} position={[x, 1.7, -4.3]} material={gc('tglass', () => new THREE.MeshPhysicalMaterial({color: '#BFD8E2', roughness: 0.05, transparent: true, opacity: 0.25}))}><planeGeometry args={[1.0, 1.0]} /></mesh>)}
        <mesh position={[8.6, 3.4, bZ + 0.31]} material={std('clock', {color: '#F4F0E6'})}><circleGeometry args={[0.32, 32]} /></mesh>
        <mesh position={[8.6, 3.4, bZ + 0.305]} material={std('clockR', {color: '#5A4A30', metalness: 0.6})}><circleGeometry args={[0.36, 32]} /></mesh>
        {[[5.6, -1.3], [5.6, -3.0]].map(([x, z], i) => <group key={i}><Cyl rt={0.03} h={0.9} p={[x, 0.55, z]} m={std('brass', {color: '#C9A24A', metalness: 0.9, roughness: 0.3})} seg={10} /></group>)}
        <Cyl rt={0.02} h={1.7} p={[5.6, 0.95, -2.15]} r={[Math.PI / 2, 0, 0]} m={std('ropeR', {color: '#8A1E22'})} seg={8} />
        <group position={[11.0, 0.1, -1.0]}><Cyl rt={0.22} rb={0.17} h={0.45} p={[0, 0.22, 0]} m={std('pot', {color: '#B86A40'})} seg={18} /><Tree p={[0, -0.6, 0]} s={0.45} seed={8} /></group>
        <pointLight position={[8.4, bH - 0.4, -2.4]} color={night ? "#BFD0FF" : "#FFF0D8"} intensity={lobbyLit ?? (night ? 1.6 : 3.0)} distance={8} decay={2} />
        {[7.0, 9.8].map((x) => <mesh key={x} position={[x, bH - 0.02, -2.6]} rotation={[Math.PI / 2, 0, 0]} material={emis('#FFF6E4', 1.4)}><circleGeometry args={[0.22, 24]} /></mesh>)}
      </group>

      {!cut && <group>{/* closed version: front walls on the cut buildings + the street continues toward +z */}
        <WBox s={[s1 - s0, sH, 0.25]} p={[(s0 + s1) / 2, sH / 2, -0.11]} m={brick} />
        <WBox s={[b1 - b0, bH, 0.3]} p={[(b0 + b1) / 2, bH / 2, -0.135]} m={bankStone} />
        <mesh position={[0, 0, 30]} rotation={[-Math.PI / 2, 0, 0]} material={gc('roadM', () => new THREE.MeshStandardMaterial({map: asphaltT(), roughness: 0.92}))} receiveShadow><planeGeometry args={[2 * L.road, 60]} /></mesh>
        {Array.from({length: 14}, (_, i) => <mesh key={i} position={[0, 0.012, 2.6 + i * 4.2]} rotation={[-Math.PI / 2, 0, 0]} material={std('mark', {})} receiveShadow><planeGeometry args={[0.13, 2.0]} /></mesh>)}
        {[-1, 1].map((sg) => <group key={sg}>
          <mesh position={[sg * (L.road - 0.25), 0.012, 30]} rotation={[-Math.PI / 2, 0, 0]} material={std('markY', {})}><planeGeometry args={[0.09, 60]} /></mesh>
          <WBox s={[L.walk - L.road, 0.16, 60]} p={[sg * (L.road + L.walk) / 2, 0.08, 30]} m={gc('pave', () => new THREE.MeshStandardMaterial({map: pavingT(), roughness: 0.9}))} />
          <WBox s={[0.14, 0.17, 60]} p={[sg * (L.road + 0.07), 0.085, 30]} m={std('curb', {})} />
        </group>)}
        <mesh position={[0, -0.06, 40]} rotation={[-Math.PI / 2, 0, 0]} material={std('lawn', {})} receiveShadow><planeGeometry args={[200, 80]} /></mesh>
        {[[-1, 4.0, 7.0, 4.2, '#CDBFA8'], [-1, 12.0, 8.0, 6.0, '#B9C4C8'], [-1, 21.0, 9.0, 7.5, '#D4B7A0'], [1, 4.4, 8.0, 4.6, '#D8C9A8'], [1, 13.0, 8.0, 5.5, '#C9B9A0'], [1, 22.0, 9.0, 8.0, '#C8C0B0']].map(([sg, z, d, h, c], i) => {
          const w = 6.4; const x = sg * (L.walk + w / 2);
          return <group key={'f' + i}>
            <WBox s={[w, h, d - 0.4]} p={[x, h / 2, z]} m={std('bldF' + i + time, {map: windowsT(c, 20 + i), roughness: 0.85, emissive: '#FFCF8A', emissiveMap: windowsLitT(20 + i), emissiveIntensity: T.win})} rep={3.2} />
            <WBox s={[w + 0.2, 0.25, d - 0.2]} p={[x, h + 0.12, z]} m={std('bldTop', {})} />
          </group>; })}
        <Tree p={[-3.7, 0.16, 6.5]} s={0.72} seed={7} /><Tree p={[3.7, 0.16, 9.0]} s={0.72} seed={3} />
        <Lamp p={[-4.25, 0.16, 10]} side={1} on={T.lamps} /><Lamp p={[4.25, 0.16, 16]} side={-1} on={T.lamps} />
        <Car p={[2.3, 0, 6.5]} rotY={-Math.PI / 2} color="#7A8A90" env={CENV} />
      </group>}
      {/* ---------------- background street: more buildings on both sides */}
      {[[-1, -9.0, 6.0, 3.6, '#D8C9A8'], [-1, -15.6, 7.0, 4.4, '#C9B9A0'], [-1, -23.0, 7.4, 5.0, '#B9C4C8'], [-1, -31.0, 8.0, 6.4, '#D4B7A0'], [-1, -40.0, 9.0, 7.0, '#C8C0B0'],
        [1, -10.4, 7.0, 4.0, '#C8BBA4'], [1, -18.2, 8.2, 4.6, '#D9D0BC'], [1, -27.0, 8.6, 6.0, '#B4AE9E'], [1, -36.0, 9.0, 7.5, '#CDBFA8']].map(([s, z, d, h, c], i) => {
        const w = 6.4; const x = s * (L.walk + w / 2);
        return <group key={i}>
          <WBox s={[w, h, d - 0.4]} p={[x, h / 2, z]} m={std('bld' + i + time, {map: windowsT(c, i), roughness: 0.85, emissive: '#FFCF8A', emissiveMap: windowsLitT(i), emissiveIntensity: T.win})} rep={3.2} />
          <WBox s={[w + 0.2, 0.25, d - 0.2]} p={[x, h + 0.12, z]} m={std('bldTop', {color: '#7A766E'})} />
        </group>; })}
    </group>
  );
};

export const CutawayHQ = HeistWorld;
