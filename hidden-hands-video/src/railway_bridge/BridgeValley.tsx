// @ts-nocheck
// The valley set for the stolen-bridge Short (2 Dec 2026). Ricks Mode A diorama: rich textured terrain with NO ink,
// ink outlines only on the hero bridge, vehicles, props and cast. Warm late-morning sun + cool sky fill (dual tone).
// World: track runs along X at z=0 on two plateaus (y=3); a riveted steel truss bridge spans the valley x=-7..7;
// the work site, road, crane and lorries are on the RIGHT plateau (x>8).
import * as THREE from 'three';
import React, {useMemo} from 'react';
import {useThree} from '@react-three/fiber';
import {useCurrentFrame} from 'remotion';
import {RicksInked} from '../three/RicksThreeKit';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {matteToon} from './BridgeCast';

export const PLAT = 3.0;              // plateau height
export const SPAN = 7.0;              // bridge half-length
export const PANELS = 7;              // truss panels (2 m each)
const PW = (2 * SPAN) / PANELS;
const sstep = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const n2 = (x, z) => Math.sin(x * 0.37 + z * 0.11) * 0.5 + Math.sin(x * 0.83 - z * 0.29 + 1.7) * 0.3 + Math.sin(x * 1.9 + z * 1.3 + 0.4) * 0.2;
// v9 world (3 Dec 2026, user: "match Ricks exactly"): the valley is a sandstone GORGE. Behind the line (north) a tall
// stratified rock wall rises (Ricks canyon-wall look); the gorge runs on north between rock walls and closes far away;
// far left/right the land rolls up into forested hills. The track corridor (|z|<8) keeps the old heights.
export const groundH = (x, z) => {
  const ax = Math.abs(x);
  const s = Math.min(1, Math.max(0, (ax - 4.2) / 3.6));
  const valley = PLAT * (s * s * (3 - 2 * s));
  const zz = z + 1.1 * Math.sin(x * 0.31 + 0.8) + 0.5 * Math.sin(x * 0.9);               // wiggly wall line
  const t = sstep(-8.6, -13.2, zz);
  const wallH = 9.5 + 2.4 * n2(x * 0.5, 3);
  const cliff = t * wallH * sstep(8.3, 10.4, ax);                                           // north wall (gorge rims)
  const gorgeIn = sstep(-14, -24, z) * sstep(4.6, 7.0, ax) * wallH * 0.55;                  // gorge sides grow taller further north
  const closeN = sstep(-30, -46, z) * 15, closeS = sstep(32, 48, z) * 4;                    // gorge closes far away
  const hills = sstep(30, 58, ax) * (5 + 3.5 * n2(x * 0.12, z * 0.14)) + sstep(26, 46, z) * sstep(9, 14, ax) * (2.5 + 2 * n2(x * 0.2, z * 0.2));
  const bumps = 0.16 * Math.sin(x * 0.9 + z * 0.7) * Math.sin(z * 0.6) * (ax > 8 ? 1 : 0.4) * (Math.abs(z) > 2.2 ? 1 : 0);
  let h = valley + gorgeIn + cliff + hills + bumps;
  h = Math.max(h, closeN, ax < 8 ? closeS : 0);
  return h;
};

// ---------------------------------------------------------------- textures
const rnd = (seed) => { let x = seed; return () => { x = (x * 16807) % 2147483647; return x / 2147483647; }; };
const ctex = (w, h, draw, rep = [1, 1]) => {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(...rep); t.anisotropy = 8; return t;
};
let T_CACHE = null;
const texes = () => {
  if (T_CACHE) return T_CACHE;
  const wrapDraw = (W, H, fn) => { for (const ox of [-W, 0, W]) for (const oy of [-H, 0, H]) fn(ox, oy); };
  // v9 ground: golden late-summer meadow with soil + pebbles, fine detail (old lime 'pixel' grass read as a toy carpet)
  const grass = ctex(1024, 1024, (g, W, H) => {
    const r = rnd(3); g.fillStyle = '#9C9448'; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 130; i++) { const x = r() * W, y = r() * H, rr = 40 + r() * 170, k = r();
      const col = k < 0.38 ? 'rgba(96,124,50,0.42)' : k < 0.6 ? 'rgba(196,156,88,0.34)' : k < 0.78 ? 'rgba(150,96,56,0.30)' : 'rgba(206,194,112,0.32)';
      wrapDraw(W, H, (ox, oy) => { const gr = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, rr); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x + ox - rr, y + oy - rr, rr * 2, rr * 2); }); }
    const tones = [['#55642A', '#B4AE5E'], ['#6A7830', '#D0C278'], ['#46582A', '#96A24E'], ['#76663A', '#D6B676']];
    g.lineWidth = 1.3; g.globalAlpha = 0.6;
    for (let i = 0; i < 70000; i++) { const x = r() * W, y = r() * H, l = 4 + r() * 10, tt = tones[(r() * 4) | 0], lean = (r() - 0.5) * 6;
      g.strokeStyle = r() < 0.45 ? tt[0] : tt[1]; g.beginPath(); g.moveTo(x, y); g.lineTo(x + lean, y - l); g.stroke(); }
    g.globalAlpha = 1;
    for (let i = 0; i < 2400; i++) { const x = r() * W, y = r() * H, sz = 1 + r() * 2.6, v = r();
      g.fillStyle = 'rgba(46,28,16,0.5)'; g.beginPath(); g.ellipse(x + 0.9, y + 1, sz, sz * 0.75, 0, 0, 7); g.fill();
      g.fillStyle = v < 0.4 ? '#C9A27A' : v < 0.7 ? '#A88468' : '#DCC8AC'; g.beginPath(); g.ellipse(x, y, sz, sz * 0.75, 0, 0, 7); g.fill(); }
    for (let i = 0; i < 110; i++) { g.fillStyle = ['#F4E26A', '#FFFFFF', '#E89AC0', '#F2A23A'][i % 4]; g.beginPath(); g.arc(r() * W, r() * H, 1.5 + r(), 0, 7); g.fill(); }
  });
  // v9 rock: warm stratified sandstone (Ricks canyon walls): bands of orange/red/cream, lit ledge lips, dark undercuts, cracks
  const rockT = ctex(1024, 1024, (g, W, H) => {
    const r = rnd(61); const PAL = ['#C46A3A', '#B4552F', '#D88A52', '#9E4A2C', '#E2A872', '#C97A48', '#A85C3C', '#DDA06A', '#B86A44'];
    let y = 0;
    while (y < H) { const h = Math.min(H - y, 16 + r() * 72), c = PAL[(r() * PAL.length) | 0];
      g.fillStyle = c; g.fillRect(0, y, W, h);
      for (let i = 0; i < 46; i++) { g.fillStyle = r() < 0.5 ? 'rgba(80,30,15,0.12)' : 'rgba(255,220,170,0.12)'; g.fillRect(r() * W, y + r() * h, 40 + r() * 300, 1 + r() * 4); }
      g.fillStyle = 'rgba(255,228,186,0.42)'; g.fillRect(0, y, W, 2.5);
      g.fillStyle = 'rgba(56,18,8,0.5)'; g.fillRect(0, y + h - 4, W, 4);
      y += h; }
    for (let i = 0; i < 80; i++) { const x = r() * W, yy = r() * H, rr = 30 + r() * 100, dark = r() < 0.55;
      wrapDraw(W, H, (ox, oy) => { const gr = g.createRadialGradient(x + ox, yy + oy, 2, x + ox, yy + oy, rr); gr.addColorStop(0, dark ? 'rgba(70,24,10,0.24)' : 'rgba(255,214,160,0.2)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x + ox - rr, yy + oy - rr, rr * 2, rr * 2); }); }
    for (let i = 0; i < 34; i++) { const x0 = r() * W, y0 = r() * H, len = 60 + r() * 300, lw = 1.4 + r() * 2.2;
      for (const [col, dx] of [['rgba(48,16,6,0.6)', 0], ['rgba(255,222,182,0.32)', 2.2]]) { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); let xx = x0 + dx, y2 = y0; g.moveTo(xx, y2); const r2 = rnd(i * 7 + 3); for (let k = 0; k < len; k += 12) { xx += (r2() - 0.5) * 9; y2 += 12; g.lineTo(xx, y2); } g.stroke(); } }
    for (let i = 0; i < 12000; i++) { g.fillStyle = r() < 0.5 ? 'rgba(60,24,10,0.13)' : 'rgba(255,232,204,0.11)'; g.fillRect(r() * W, r() * H, 1 + r() * 3, 1 + r() * 2); }
  });
  const gravelT = ctex(512, 512, (g, W, H) => {   // gorge floor: sand + river pebbles
    const r = rnd(71); g.fillStyle = '#9A8670'; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 2600; i++) { const x = r() * W, y = r() * H, sz = 1.5 + r() * 5, v = 120 + r() * 90 | 0;
      g.fillStyle = 'rgba(40,30,22,0.45)'; g.beginPath(); g.ellipse(x + 1.2, y + 1.4, sz, sz * 0.7, r(), 0, 7); g.fill();
      g.fillStyle = `rgb(${v},${v * 0.9 | 0},${v * 0.8 | 0})`; g.beginPath(); g.ellipse(x, y, sz, sz * 0.7, r(), 0, 7); g.fill();
      g.fillStyle = 'rgba(255,250,240,0.35)'; g.beginPath(); g.ellipse(x - sz * 0.3, y - sz * 0.25, sz * 0.4, sz * 0.25, 0, 0, 7); g.fill(); }
  });
  const macro = ctex(256, 256, (g, W, H) => {   // large soft light/dark variation (kills visible tiling)
    const r = rnd(5); g.fillStyle = '#808080'; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 90; i++) { const x = r() * W, y = r() * H, rr = 14 + r() * 60, v = r() < 0.5 ? 0 : 255;
      wrapDraw(W, H, (ox, oy) => { const gr = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, rr); gr.addColorStop(0, `rgba(${v},${v},${v},0.35)`); gr.addColorStop(1, `rgba(${v},${v},${v},0)`); g.fillStyle = gr; g.fillRect(x + ox - rr, y + oy - rr, rr * 2, rr * 2); }); }
  });
  macro.colorSpace = THREE.NoColorSpace;
  const dirt = ctex(256, 256, (g, W, H) => {
    const r = rnd(9); g.fillStyle = '#B8875A'; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 3000; i++) { g.fillStyle = r() < 0.5 ? 'rgba(90,55,30,0.25)' : 'rgba(230,200,160,0.25)'; g.fillRect(r() * W, r() * H, 2 + r() * 3, 2 + r() * 3); }
    g.strokeStyle = 'rgba(80,50,30,0.35)'; g.lineWidth = 6; for (const x of [70, 186]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
  }, [1, 8]);
  const rust = ctex(256, 64, (g, W, H) => {
    const r = rnd(5); g.fillStyle = '#9E4E2C'; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 900; i++) { g.fillStyle = r() < 0.5 ? 'rgba(60,24,14,0.25)' : 'rgba(220,120,60,0.22)'; g.fillRect(r() * W, r() * H, 2 + r() * 6, 2 + r() * 4); }
    for (let i = 0; i < 60; i++) { g.fillStyle = 'rgba(70,110,120,0.35)'; g.beginPath(); g.ellipse(r() * W, r() * H, 3 + r() * 10, 2 + r() * 5, 0, 0, 7); g.fill(); }  // old paint flakes
    g.fillStyle = '#5A2A18'; for (let x = 8; x < W; x += 16) for (const y of [8, H - 8]) { g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill(); g.fillStyle = '#D88A5A'; g.beginPath(); g.arc(x - 1, y - 1, 1.2, 0, 7); g.fill(); g.fillStyle = '#5A2A18'; }
  }, [1, 1]);
  const stone = ctex(256, 256, (g, W, H) => {
    const r = rnd(12); g.fillStyle = '#6E4630'; g.fillRect(0, 0, W, H);
    const rows = 6; for (let j = 0; j < rows; j++) { let x = (j % 2) * -24; while (x < W) { const w = 40 + r() * 34, y = j * H / rows; const c = 120 + r() * 40 | 0;
      g.fillStyle = `rgb(${c + 50},${(c + 50) * 0.7 | 0},${(c + 50) * 0.5 | 0})`; g.fillRect(x + 3, y + 3, w - 6, H / rows - 6); g.fillStyle = 'rgba(255,230,190,0.3)'; g.fillRect(x + 3, y + 3, w - 6, 2); g.fillStyle = 'rgba(50,20,10,0.35)'; g.fillRect(x + 3, y + H / rows - 6, w - 6, 3);
      g.fillStyle = 'rgba(80,110,60,0.35)'; if (r() < 0.3) g.fillRect(x + 3, y + H / rows - 10, w - 6, 6); x += w; } }
    for (let i = 0; i < 1500; i++) { g.fillStyle = r() < 0.5 ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.07)'; g.fillRect(r() * W, r() * H, 2, 2); }
  }, [2, 2]);
  const water = ctex(256, 512, (g, W, H) => {   // v7: deep blue-green, soft flow streaks (old white ticks read as cheap)
    const r = rnd(4); const gr = g.createLinearGradient(0, 0, W, 0); gr.addColorStop(0, '#0E2E62'); gr.addColorStop(0.2, '#16488E'); gr.addColorStop(0.5, '#2464B4'); gr.addColorStop(0.8, '#16488E'); gr.addColorStop(1, '#0E2E62');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 170; i++) { g.strokeStyle = `rgba(225,242,255,${0.06 + r() * 0.16})`; g.lineWidth = 1.2 + r() * 2.2; const x = 20 + r() * (W - 40), y = r() * H, l = 18 + r() * 40;
      g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + (r() - 0.5) * 8, y + l / 2, x + (r() - 0.5) * 4, y + l); g.stroke(); }
  }, [1, 6]);
  const sleeper = ctex(256, 64, (g, W, H) => {   // v9: light weathered grey-brown timber with grain + end checks (Ricks sleepers)
    const r = rnd(8); g.fillStyle = '#86725E'; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 140; i++) { g.strokeStyle = r() < 0.55 ? 'rgba(52,38,28,0.5)' : 'rgba(196,180,160,0.4)'; g.lineWidth = r() < 0.2 ? 2 : 1; const y = r() * H; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(W * 0.3, y + (r() - 0.5) * 5, W * 0.7, y + (r() - 0.5) * 5, W, y + (r() - 0.5) * 4); g.stroke(); }
    for (let i = 0; i < 10; i++) { g.fillStyle = 'rgba(30,20,14,0.75)'; g.fillRect(r() * W, r() * H, 14 + r() * 50, 1.6); }
    for (let i = 0; i < 6; i++) { g.fillStyle = 'rgba(40,28,20,0.6)'; g.beginPath(); g.ellipse(r() * W, r() * H, 4 + r() * 5, 2 + r() * 2, 0, 0, 7); g.fill(); }
    const e = g.createLinearGradient(0, 0, W, 0); e.addColorStop(0, 'rgba(30,20,14,0.5)'); e.addColorStop(0.06, 'rgba(0,0,0,0)'); e.addColorStop(0.94, 'rgba(0,0,0,0)'); e.addColorStop(1, 'rgba(30,20,14,0.5)'); g.fillStyle = e; g.fillRect(0, 0, W, H);
  });
  const sky = ctex(2048, 1024, (g, W, H) => {
    const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#12379A'); gr.addColorStop(0.2, '#1E4EB6'); gr.addColorStop(0.36, '#2F6ACA'); gr.addColorStop(0.44, '#4683D6'); gr.addColorStop(0.485, '#7FAEE4'); gr.addColorStop(0.5, '#A8C4E6'); gr.addColorStop(1, '#A8C4E6');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    const r = rnd(808); const wx = (x, w, fn) => { fn(x); if (x + w > W) fn(x - W); if (x - w < 0) fn(x + W); };
    g.filter = 'blur(8px)';
    for (let i = 0; i < 46; i++) { const y = H * (0.12 + r() * 0.3), k = (y / H - 0.12) / 0.3, len = 240 + r() * 640, th = (15 - k * 10) * (0.6 + r() * 0.8), x = r() * W, al = 0.12 + r() * 0.3;
      for (let q = 0; q < 6; q++) { const sx = x + (q * len) / 6 + (r() - 0.5) * 30, sy = y + (r() - 0.5) * th * 1.5;
        wx(sx, len / 5, (xx) => { g.fillStyle = `rgba(255,255,255,${al})`; g.beginPath(); g.ellipse(xx, sy, len / 5, th, (r() - 0.5) * 0.06, 0, 7); g.fill(); }); } }
    g.filter = 'blur(9px)';
    for (let i = 0; i < 12; i++) { const y = H * (0.415 + r() * 0.06), x = r() * W, w = 70 + r() * 170;
      for (let q = 0; q < 7; q++) wx(x + (q - 3) * w * 0.28, w * 0.4, (xx) => { g.fillStyle = q < 2 ? 'rgba(170,186,214,0.6)' : 'rgba(242,246,252,0.62)'; g.beginPath(); g.ellipse(xx, y - (q >= 2 ? Math.abs(Math.sin(q * 1.7)) * w * 0.12 + 6 : 0), w * 0.34, w * 0.15, 0, 0, 7); g.fill(); }); }
    g.filter = 'none';
    const sx = 0.1144 * W, sy = 0.3364 * H;
    for (const ox of [0, W, -W]) { const sg = g.createRadialGradient(sx + ox, sy, 0, sx + ox, sy, 170); sg.addColorStop(0, 'rgba(255,248,226,1)'); sg.addColorStop(0.08, 'rgba(255,240,206,0.7)'); sg.addColorStop(0.4, 'rgba(255,232,196,0.16)'); sg.addColorStop(1, 'rgba(255,230,190,0)'); g.fillStyle = sg; g.fillRect(sx + ox - 170, sy - 170, 340, 340); }
  });
  const deck = ctex(256, 256, (g, W, H) => {   // riveted, rusted steel deck plates
    const r = rnd(31); g.fillStyle = '#6E4A36'; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 1400; i++) { g.fillStyle = r() < 0.5 ? 'rgba(40,22,14,0.22)' : 'rgba(190,110,60,0.2)'; g.fillRect(r() * W, r() * H, 2 + r() * 7, 2 + r() * 5); }
    g.strokeStyle = 'rgba(30,16,10,0.75)'; g.lineWidth = 3; for (let x = 0; x <= W; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
    g.fillStyle = '#3E2418'; for (let x = 6; x < W; x += 64) for (let y = 8; y < H; y += 16) { g.beginPath(); g.arc(x, y, 2.4, 0, 7); g.arc(x + 52, y, 2.4, 0, 7); g.fill(); }
  }, [2, 3]);
  // v7 textures ------------------------------------------------------------
  const planks = ctex(256, 256, (g, W, H) => {   // lorry bed: worn wooden planks
    const r = rnd(41); for (let j = 0; j < 8; j++) { const c = 110 + r() * 40 | 0; g.fillStyle = `rgb(${c},${c * 0.72 | 0},${c * 0.48 | 0})`; g.fillRect(0, j * 32, W, 32);
      for (let i = 0; i < 18; i++) { g.strokeStyle = 'rgba(40,24,12,0.35)'; g.lineWidth = 1; const y = j * 32 + r() * 32; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y + (r() - 0.5) * 3); g.stroke(); }
      g.fillStyle = 'rgba(20,12,6,0.85)'; g.fillRect(0, j * 32, W, 2.5); }
    for (let i = 0; i < 26; i++) { g.fillStyle = '#2A2020'; g.beginPath(); g.arc((i * 61) % W, 16 + ((i * 3) % 8) * 32, 2.2, 0, 7); g.fill(); }
  }, [2, 1]);
  const hazard = ctex(64, 16, (g, W, H) => { g.fillStyle = '#F2B21E'; g.fillRect(0, 0, W, H); g.fillStyle = '#1E1E22'; for (let x = -16; x < W; x += 16) { g.beginPath(); g.moveTo(x, H); g.lineTo(x + 8, H); g.lineTo(x + 16, 0); g.lineTo(x + 8, 0); g.fill(); } }, [20, 1]);
  const blades = ctex(256, 256, (g, W, H) => {   // v9: thin dry-grass blades (old wide blades read as cardboard)
    const r = rnd(5); g.clearRect(0, 0, W, H);
    for (let i = 0; i < 110; i++) { const x = 30 + r() * 196, h = 90 + r() * 150, lean = (r() - 0.5) * 70, w = 1.2 + r() * 1.6;
      const gr = g.createLinearGradient(0, H, 0, H - h); gr.addColorStop(0, '#3E4A22'); gr.addColorStop(0.5, r() < 0.5 ? '#8A9040' : '#9E8A48'); gr.addColorStop(1, r() < 0.4 ? '#E2D08A' : '#C4B868');
      g.fillStyle = gr; g.beginPath(); g.moveTo(x - w, H); g.quadraticCurveTo(x + lean * 0.4, H - h * 0.6, x + lean, H - h); g.quadraticCurveTo(x + lean * 0.4 + 0.6, H - h * 0.55, x + w, H); g.fill(); }
  });
  const feather = (g, W, H, edgeX, edgeY) => {   // erase towards the edges -> soft blend into grass
    g.globalCompositeOperation = 'destination-in';
    const gx = g.createLinearGradient(0, 0, W, 0); gx.addColorStop(0, 'rgba(0,0,0,0)'); gx.addColorStop(edgeX, 'rgba(0,0,0,1)'); gx.addColorStop(1 - edgeX, 'rgba(0,0,0,1)'); gx.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gx; g.fillRect(0, 0, W, H);
    if (edgeY) { const gy = g.createLinearGradient(0, 0, 0, H); gy.addColorStop(0, 'rgba(0,0,0,0)'); gy.addColorStop(edgeY, 'rgba(0,0,0,1)'); gy.addColorStop(1 - edgeY, 'rgba(0,0,0,1)'); gy.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gy; g.fillRect(0, 0, W, H); }
    g.globalCompositeOperation = 'source-over';
  };
  const dirtPaint = (g, W, H, seed, ruts) => {
    const r = rnd(seed); g.fillStyle = '#9C7048'; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 90; i++) { g.fillStyle = r() < 0.5 ? 'rgba(70,44,24,0.18)' : 'rgba(200,165,120,0.18)'; g.beginPath(); g.ellipse(r() * W, r() * H, 10 + r() * 40, 6 + r() * 20, r() * 3, 0, 7); g.fill(); }
    if (ruts) for (const x of [0.33, 0.67]) { const gr = g.createLinearGradient(W * x - 16, 0, W * x + 16, 0); gr.addColorStop(0, 'rgba(60,38,20,0)'); gr.addColorStop(0.5, 'rgba(60,38,20,0.55)'); gr.addColorStop(1, 'rgba(60,38,20,0)'); g.fillStyle = gr; g.fillRect(W * x - 16, 0, 32, H); }
    for (let i = 0; i < 7000; i++) {   // v7b: fine gravel grit (the big pale dots read as polka dots in close-ups)
      const x = r() * W, y = r() * H, s = 0.5 + r() * 1.2, v = r();
      g.fillStyle = 'rgba(52,34,20,0.45)'; g.fillRect(x + 0.6, y + 0.6, s * 1.6, s * 1.3);
      g.fillStyle = v < 0.5 ? 'rgba(178,142,100,0.55)' : v < 0.8 ? 'rgba(120,88,58,0.55)' : 'rgba(150,140,128,0.5)'; g.fillRect(x, y, s * 1.6, s * 1.3); }
    for (let i = 0; i < 160; i++) { g.strokeStyle = 'rgba(90,140,50,0.7)'; g.lineWidth = 1.5; const x = r() * W, y = r() * H; if (Math.abs(x / W - 0.5) < 0.08 || r() < 0.5) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 4, y - 6); g.stroke(); } }
  };
  const road = ctex(256, 1024, (g, W, H) => { dirtPaint(g, W, H, 9, true); feather(g, W, H, 0.2, 0); });
  const patch = ctex(512, 512, (g, W, H) => { dirtPaint(g, W, H, 13, false); feather(g, W, H, 0.18, 0.18); });
  const bank = ctex(128, 512, (g, W, H) => {   // wet mud + gravel strip; feathered on the grass side (x=W), dark & wet at the water side (x=0)
    const r = rnd(17); const gr = g.createLinearGradient(0, 0, W, 0); gr.addColorStop(0, '#3E3228'); gr.addColorStop(0.5, '#6E5A46'); gr.addColorStop(1, '#7A6A52');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 1600; i++) { const v = 80 + r() * 100 | 0; g.fillStyle = `rgb(${v},${v * 0.94 | 0},${v * 0.86 | 0})`; g.beginPath(); g.arc(r() * W, r() * H, 0.8 + r() * 2.6, 0, 7); g.fill(); }
    g.globalCompositeOperation = 'destination-in'; const fx = g.createLinearGradient(0, 0, W, 0); fx.addColorStop(0, 'rgba(0,0,0,1)'); fx.addColorStop(0.6, 'rgba(0,0,0,1)'); fx.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = fx; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over';
  }, [1, 10]);
  T_CACHE = {grass, dirt, rust, stone, water, sleeper, sky, deck, planks, hazard, blades, road, patch, bank, rockT, gravelT, macro};
  return T_CACHE;
};

// ---------------------------------------------------------------- terrain
const Terrain = () => {
  const {grass, rockT, gravelT, macro} = texes();
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(140, 120, 380, 330); g.rotateX(-Math.PI / 2);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i) - 10; p.setZ(i, z); p.setY(i, groundH(x, z)); }
    g.computeVertexNormals(); return g;
  }, []);
  // v9: one material, three looks: steep = stratified sandstone (world-space, bands follow height), low = gorge
  // gravel, flat = meadow; a big soft macro map breaks the tiling (Ricks ground never shows a repeat)
  const mat = useMemo(() => {
    const m = new THREE.MeshStandardMaterial({roughness: 0.93});
    m.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, {tG: {value: grass}, tR: {value: rockT}, tV: {value: gravelT}, tM: {value: macro}});
      sh.vertexShader = 'varying vec3 vWP;\nvarying vec3 vWN;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vWP = (modelMatrix * vec4(transformed, 1.0)).xyz;\n  vWN = normalize(mat3(modelMatrix) * normal);');
      sh.fragmentShader = 'uniform sampler2D tG;\nuniform sampler2D tR;\nuniform sampler2D tV;\nuniform sampler2D tM;\nvarying vec3 vWP;\nvarying vec3 vWN;\n' + sh.fragmentShader.replace('#include <map_fragment>', `
  vec3 wn = normalize(vWN);
  float steep = 1.0 - smoothstep(0.8, 0.95, wn.y);
  float mac = texture2D(tM, vWP.xz * 0.017).r;
  float mac2 = texture2D(tM, vWP.xz * 0.061 + 0.3).r;
  vec3 gc = texture2D(tG, vWP.xz * 0.23).rgb * mix(0.74, 1.18, mac) * mix(0.9, 1.08, mac2);
  vec2 ruv = vec2((abs(wn.x) > abs(wn.z) ? vWP.z : vWP.x) * 0.075, vWP.y * 0.115);
  vec3 rc = texture2D(tR, ruv).rgb * mix(0.82, 1.12, texture2D(tM, ruv * 0.35).r);
  float low = 1.0 - smoothstep(0.2, 0.9, vWP.y);
  vec3 vc = texture2D(tV, vWP.xz * 0.38).rgb * mix(0.85, 1.1, mac);
  vec3 base = mix(gc, vc, low * (1.0 - steep));
  base = mix(base, rc, steep);
  diffuseColor.rgb *= base;`);
    };
    return m;
  }, []);
  return <mesh geometry={geo} material={mat} receiveShadow castShadow />;
};

// river (v7): deep blue-green water that reflects the sky (env map), soft moving light streaks instead of white ticks,
// wet mud + stone banks on both sides and many river stones (was a flat blue strip with a hard grass edge)
const Stream = () => {
  const {water, bank} = texes();
  const f = useCurrentFrame();
  water.offset.set(0, -f * 0.0035);
  const m = useMemo(() => new THREE.MeshStandardMaterial({map: water, color: '#FFFFFF', roughness: 0.04, metalness: 0.45, envMapIntensity: 1.9}), []);
  const bm = useMemo(() => new THREE.MeshStandardMaterial({map: bank, roughness: 0.75, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2}), []);
  const peb = useMemo(() => {
    const r = rnd(21), out = [];
    for (let i = 0; i < 260; i++) { const side = r() < 0.5 ? -1 : 1, x = side * (1.45 + r() * 0.9), z = -34 + r() * 56; out.push([x, 0.06 + r() * 0.04, z, 0.06 + r() * r() * 0.32, r()]); }
    return out;
  }, []);
  const im = useMemo(() => {
    const g = new THREE.IcosahedronGeometry(1, 1), mm = new THREE.MeshStandardMaterial({roughness: 0.6}), I = new THREE.InstancedMesh(g, mm, peb.length), o = new THREE.Object3D(), c = new THREE.Color();
    const cols = ['#8E8A84', '#6E6A66', '#A49C90', '#5E5A58', '#8A7A6A'];
    peb.forEach(([x, y, z, s, k], i) => { o.position.set(x, y, z); o.rotation.set(k * 3, k * 7, k * 5); o.scale.set(s * 1.5, s * 0.55, s * 1.1); o.updateMatrix(); I.setMatrixAt(i, o.matrix); I.setColorAt(i, c.set(cols[(k * 5) | 0])); });
    I.instanceMatrix.needsUpdate = true; I.castShadow = true; I.receiveShadow = true; return I;
  }, [peb]);
  return (<group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.11, -6]} material={m} receiveShadow><planeGeometry args={[3.0, 60]} /></mesh>
    {[-1, 1].map((s) => <mesh key={s} rotation={[-Math.PI / 2, 0, s < 0 ? Math.PI : 0]} position={[s * 1.95, groundH(s * 1.95, 0) + 0.02, -6]} material={bm}><planeGeometry args={[1.5, 60]} /></mesh>)}
    <primitive object={im} />
  </group>);
};

// v9 sky: deep blue dome with painted wispy cirrus + low cumulus banks + sun glow (Ricks skies). The cotton-ball
// cloud sprites are gone. Two rings of distant mesas/ridges in blue-violet haze give the Ricks horizon depth.
const Sky = () => {
  const {sky} = texes();
  return <mesh><sphereGeometry args={[150, 64, 32]} /><meshBasicMaterial map={sky} color="#F2F2F2" side={THREE.BackSide} toneMapped={false} fog={false} /></mesh>;
};
const ridgeGeo = (R, seed, base, amp, mesa, cBot, cTop) => {
  const r = rnd(seed), N = 420, pos = [], col = [], idx = [], ph = [r() * 6, r() * 6, r() * 6, r() * 6];
  const b = new THREE.Color(cBot), t = new THREE.Color(cTop);
  for (let i = 0; i <= N; i++) {
    const a = (i / N) * Math.PI * 2;
    let h = 0.5 + 0.28 * Math.sin(a * 3 + ph[0]) + 0.16 * Math.sin(a * 7 + ph[1]) + 0.08 * Math.sin(a * 19 + ph[2]) + 0.04 * Math.sin(a * 41 + ph[3]);
    if (mesa) { const q = Math.floor(h * 5) / 5, f = (h * 5) % 1; h = q + 0.2 * Math.min(1, Math.max(0, (f - 0.78) / 0.22)); }
    h = base + amp * h;
    const x = Math.cos(a) * R, z = Math.sin(a) * R;
    pos.push(x, -6, z, x, h, z); col.push(b.r, b.g, b.b, t.r, t.g, t.b);
  }
  for (let i = 0; i < N; i++) idx.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 1, 2 * i + 3, 2 * i + 2);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); return g;
};
const Ridges = () => {
  const [far, near] = useMemo(() => [ridgeGeo(140, 5, 8, 22, false, '#C8D4E8', '#8EA2D0'), ridgeGeo(124, 9, 2, 17, true, '#D2CCDC', '#A88AAA')], []);
  const m = useMemo(() => new THREE.MeshBasicMaterial({vertexColors: true, fog: false, side: THREE.DoubleSide, toneMapped: false}), []);
  return <group><mesh geometry={far} material={m} /><mesh geometry={near} material={m} /></group>;
};

// v9 trees (3 Dec 2026): the puff/sphere trees read as toys next to Ricks. Now a spruce forest: each tree is a stack
// of drooping needle skirts with jagged branch-tip hems (alpha), dark inside / lit tips, instanced (one draw call).
const needleTex = (() => { let t = null; return () => t || (t = (() => {
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 256; const g = cv.getContext('2d'); const r = rnd(33), W = 512, H = 256, N = 24;
  for (let b = 0; b < N; b++) { const x = ((b + 0.5) / N) * W + (r() - 0.5) * 8, len = H * (0.74 + r() * 0.26), w = (W / N) * 0.95;
    for (const dx of [-W, 0, W]) { g.fillStyle = '#2E5A3A'; g.beginPath(); g.moveTo(x + dx - w, 0); g.lineTo(x + dx + w, 0); g.lineTo(x + dx + w * 0.7, len * 0.72); g.lineTo(x + dx + w * 0.25, len * 0.93); g.lineTo(x + dx, len); g.lineTo(x + dx - w * 0.3, len * 0.9); g.lineTo(x + dx - w * 0.75, len * 0.7); g.fill(); } }
  g.globalCompositeOperation = 'source-atop';
  const cols = ['#183424', '#22462E', '#2E5A36', '#3E6E3E', '#5A8A4A', '#7EA45E'];
  g.lineWidth = 1.2;
  for (let i = 0; i < 30000; i++) { const x = r() * W, y = r() * H, a = Math.PI / 2 + (r() - 0.5) * 1.8, l = 3 + r() * 7;
    g.strokeStyle = cols[Math.min(5, (r() * 2.6 + (y / H) * 3.2) | 0)]; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
  g.globalCompositeOperation = 'source-over';
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.wrapS = THREE.RepeatWrapping; tx.wrapT = THREE.ClampToEdgeWrapping; tx.anisotropy = 8; return tx;
})()); })();
const SPRUCE = (() => {
  const skirt = new THREE.ConeGeometry(1, 1, 22, 3, true); const p = skirt.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x);
    if (y < 0.4) { const k = 1 + 0.07 * Math.sin(a * 7) + 0.04 * Math.sin(a * 13); const d = (0.5 - y) * 0.28 * (0.7 + 0.3 * Math.sin(a * 5)); p.setXYZ(i, x * k, y - d, z * k); } }
  skirt.translate(0, -0.5, 0);
  const c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const u = Math.min(1, Math.max(0, -p.getY(i) / 1.1)); const v = 0.38 + 0.62 * Math.pow(u, 0.8); c[i * 3] = c[i * 3 + 1] = c[i * 3 + 2] = v; }
  skirt.setAttribute('color', new THREE.BufferAttribute(c, 3));
  const parts = [];
  for (let i = 0; i < 10; i++) { const t = i / 9, g = skirt.clone(), rad = 1.5 * (1 - t * 0.86), hh = 1.2 - t * 0.45;
    g.scale(rad, hh, rad); g.rotateY(i * 0.9); g.translate(0, 0.75 + i * 0.66 + hh, 0); parts.push(g); }
  return mergeGeometries(parts);
})();
const TRUNK2 = new THREE.CylinderGeometry(0.07, 0.17, 2.6, 8).translate(0, 1.3, 0);
const SPRUCE_LIST = (() => {
  const r = rnd(123), out = []; let guard = 0;
  const roadX = (z) => 12.2 + 0.1206 * (z - 14);
  while (out.length < 520 && guard++ < 30000) {
    const x = (r() - 0.5) * 136, z = -68 + r() * 116, ax = Math.abs(x);
    if (ax < 9.8) continue;                                                   // gorge
    if (ax < 31 && Math.abs(z) < 3.6) continue;                               // track corridor
    if (x > 6 && x < 27 && z > -10.5 && z < 33) continue;                     // work site, road, lorries, car, cameras
    if (z > 30 && Math.abs(x - roadX(z)) < 4.5) continue;                     // far road
    if (x > -27 && x < -9 && z > 2 && z < 27) continue;                       // left-plateau camera sightlines
    if (x > -14 && x < -9 && z > -6 && z < 3) continue;                       // signal post
    if (Math.hypot(x + 22, z + 34) < 6) continue;                             // church
    const h = groundH(x, z), gx = groundH(x + 0.6, z) - h, gz = groundH(x, z + 0.6) - h;
    if (Math.hypot(gx, gz) > 0.4) continue;                                   // not on cliff faces
    const sc = (0.85 + r() * 0.85) * (z < -12 ? 1.15 : 1);
    out.push([x, h - 0.1, z, sc, r()]);
  }
  return out;
})();
const Forest = () => {
  const meshes = useMemo(() => {
    const nm = new THREE.MeshStandardMaterial({map: needleTex(), vertexColors: true, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.86});
    const bm = new THREE.MeshStandardMaterial({color: '#4A3428', roughness: 0.95});
    const A = new THREE.InstancedMesh(SPRUCE, nm, SPRUCE_LIST.length), B = new THREE.InstancedMesh(TRUNK2, bm, SPRUCE_LIST.length), o = new THREE.Object3D(), c = new THREE.Color();
    SPRUCE_LIST.forEach(([x, y, z, sc, k], i) => { o.position.set(x, y, z); o.rotation.set(0, k * 6.3, 0); o.scale.set(sc * (0.9 + k * 0.2), sc, sc * (0.9 + k * 0.2)); o.updateMatrix();
      A.setMatrixAt(i, o.matrix); B.setMatrixAt(i, o.matrix); A.setColorAt(i, c.setRGB(0.86 + k * 0.26, 0.9 + k * 0.2, 0.84 + k * 0.18)); });
    A.castShadow = B.castShadow = true; A.receiveShadow = true; A.instanceMatrix.needsUpdate = B.instanceMatrix.needsUpdate = true;
    return [A, B];
  }, []);
  return <group><primitive object={meshes[0]} /><primitive object={meshes[1]} /></group>;
};
// dry-grass tufts (thin blades) only on the flat meadow, never on rock, track, road or river
const TUFT_GEO = (() => {
  const parts = [];
  for (let k = 0; k < 3; k++) { const p = new THREE.PlaneGeometry(0.3, 0.28); p.translate(0, 0.14, 0); p.rotateY((k * Math.PI) / 3); parts.push(p); }
  return mergeGeometries(parts);
})();
const Tufts = () => {
  const mesh = useMemo(() => {
    const mat = new THREE.MeshStandardMaterial({map: texes().blades, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.9});
    const N = 4200, I = new THREE.InstancedMesh(TUFT_GEO, mat, N), o = new THREE.Object3D(), c = new THREE.Color(), r = rnd(91);
    let n = 0, guard = 0;
    while (n < N && guard++ < N * 8) {
      const x = -30 + r() * 60, z = -8 + r() * 34;
      if (Math.abs(z) < 1.75) continue;
      if (Math.abs(x) < 7.9) continue;
      if (x > 8.6 && x < 17 && z > 1.2 && z < 30) continue;
      const y = groundH(x, z), gx = groundH(x + 0.4, z) - y, gz = groundH(x, z + 0.4) - y;
      if (Math.hypot(gx, gz) > 0.12) continue;
      o.position.set(x, y - 0.01, z); o.rotation.set(0, r() * 6.3, 0); const sc = 0.5 + r() * 0.7; o.scale.set(sc, sc * (0.7 + r() * 0.6), sc);
      o.updateMatrix(); I.setMatrixAt(n, o.matrix); I.setColorAt(n, c.setRGB(0.8 + r() * 0.3, 0.8 + r() * 0.25, 0.75 + r() * 0.2)); n++;
    }
    I.count = n; I.instanceMatrix.needsUpdate = true; I.receiveShadow = true; return I;
  }, []);
  return <primitive object={mesh} />;
};
// loose sandstone rocks: talus at the foot of the walls, scattered on the meadow and the gorge sides (Ricks ground detail)
const ROCK = new THREE.DodecahedronGeometry(1, 0);
const ROCK_COLS = ['#B8683E', '#C98A5A', '#9E5236', '#D8A878', '#8A7A6E', '#A89282'].map((c) => new THREE.Color(c));
const Rocks = () => {
  const mesh = useMemo(() => {
    const N = 1600, I = new THREE.InstancedMesh(ROCK, new THREE.MeshStandardMaterial({roughness: 0.88, flatShading: true}), N), o = new THREE.Object3D(), c = new THREE.Color(), r = rnd(303);
    let n = 0, guard = 0;
    while (n < N && guard++ < N * 10) {
      const k = r(); let x, z, sc;
      if (k < 0.55) { x = -40 + r() * 80; z = -7.2 - r() * 4.4; sc = 0.06 + r() * r() * 0.5; }   // talus
      else if (k < 0.8) { x = (r() < 0.5 ? -1 : 1) * (2.2 + r() * 5.6); z = -30 + r() * 52; sc = 0.05 + r() * r() * 0.35; }   // gorge sides + floor
      else { x = -40 + r() * 80; z = -8 + r() * 36; sc = 0.03 + r() * r() * 0.16; }   // meadow
      if (Math.abs(z) < 1.8 && Math.abs(x) > 7.5) continue;
      if (Math.abs(x) < 1.6) continue;
      if (x > 6 && x < 22 && z > -6.5 && z < 30) continue;
      if (x > 8.6 && x < 17 && z > 1.2 && z < 30) continue;
      const y = groundH(x, z), gx = groundH(x + 0.35, z) - y, gz = groundH(x, z + 0.35) - y;
      if (Math.hypot(gx, gz) > 0.16) continue;   // never stuck on a cliff face
      o.position.set(x, y + sc * 0.15, z); o.rotation.set(r() * 3, r() * 6, r() * 3); o.scale.set(sc * (0.9 + r() * 0.6), sc * (0.55 + r() * 0.4), sc * (0.9 + r() * 0.6));
      o.updateMatrix(); I.setMatrixAt(n, o.matrix); I.setColorAt(n, c.copy(ROCK_COLS[(r() * ROCK_COLS.length) | 0]).multiplyScalar(0.85 + r() * 0.3)); n++;
    }
    I.count = n; I.instanceMatrix.needsUpdate = true; I.castShadow = I.receiveShadow = true; return I;
  }, []);
  return <primitive object={mesh} />;
};
const TREE_M = {};
const tm = (c) => TREE_M[c] || (TREE_M[c] = new THREE.MeshStandardMaterial({color: c, roughness: 0.9}));

const Spire = () => (
  <group position={[-22, groundH(-22, -34), -34]} scale={1.3}>
    <mesh position={[0, 1.5, 0]} material={tm('#E8DCC4')}><boxGeometry args={[2.2, 3, 2.2]} /></mesh>
    <mesh position={[0, 4, 0]} material={tm('#E8DCC4')}><boxGeometry args={[1.1, 2.4, 1.1]} /></mesh>
    <mesh position={[0, 6.2, 0]} material={tm('#3A5A7A')}><coneGeometry args={[0.85, 2.4, 8]} /></mesh>
    <mesh position={[1.9, 1.2, 0.4]} material={tm('#D8C8AE')}><boxGeometry args={[2.6, 2.4, 2]} /></mesh>
    <mesh position={[1.9, 2.8, 0.4]} rotation={[0, 0, Math.PI / 4]} material={tm('#B8442E')}><boxGeometry args={[1.9, 1.9, 2.1]} /></mesh>
  </group>
);

// ---------------------------------------------------------------- track
const INK = 0.012;
let MATS = null;
const mats = () => MATS || (MATS = {
  rail: new THREE.MeshStandardMaterial({color: '#6A5246', metalness: 0.75, roughness: 0.45}),
  railTop: new THREE.MeshStandardMaterial({color: '#E2D8CA', metalness: 0.75, roughness: 0.48, envMapIntensity: 0.7}),   // v9: warm polished steel (0.16 mirror threw a purple fill-light streak)
  plate: new THREE.MeshStandardMaterial({color: '#3A3230', metalness: 0.6, roughness: 0.6}),
  sleeper: new THREE.MeshStandardMaterial({map: texes().sleeper, roughness: 0.9}),
  ballast: new THREE.MeshStandardMaterial({color: '#6A5246', roughness: 1}),
  rust: new THREE.MeshStandardMaterial({map: texes().rust, roughness: 0.7, metalness: 0.35}),
  deck: new THREE.MeshStandardMaterial({map: texes().deck, roughness: 0.85, metalness: 0.2}),
  stone: new THREE.MeshStandardMaterial({map: texes().stone, roughness: 0.95}),
  dirt: new THREE.MeshStandardMaterial({map: texes().dirt, roughness: 1}),
});
// ballast: thousands of real stones on the track bed (Ricks railroad look; the flat grey strip read as a slab)
const STONE = new THREE.DodecahedronGeometry(1, 0);   // v9: angular faceted stones (round beans read as eggs)
const BALLAST_COLS = ['#9A5A40', '#B8AA9C', '#7A6E68', '#C08A66', '#5E504A', '#A47A60', '#8E8A86', '#B4664A'].map((c) => new THREE.Color(c));
const Ballast = () => {
  const mesh = useMemo(() => {
    const N = 52000, im = new THREE.InstancedMesh(STONE, new THREE.MeshStandardMaterial({roughness: 0.82, flatShading: true}), N);
    const r = rnd(55), o = new THREE.Object3D(), c = new THREE.Color(); let n = 0;
    while (n < N) {
      const x = (r() < 0.5 ? -1 : 1) * (SPAN + 0.7 + r() * (30 - SPAN - 0.7)), z = (r() - 0.5) * 2.7;
      const edge = Math.max(0, Math.abs(z) - 1.0);
      o.position.set(x, PLAT + 0.02 - edge * 0.14 + r() * 0.04, z);
      const sc = 0.024 + r() * 0.024; o.scale.set(sc * (0.8 + r() * 0.5), sc * 0.7, sc * (0.8 + r() * 0.5));
      o.rotation.set(r() * 3, r() * 3, r() * 3); o.updateMatrix(); im.setMatrixAt(n, o.matrix);
      c.copy(BALLAST_COLS[(r() * BALLAST_COLS.length) | 0]).multiplyScalar(0.8 + r() * 0.35); im.setColorAt(n, c); n++;
    }
    im.instanceMatrix.needsUpdate = true; im.receiveShadow = true; return im;
  }, []);
  return <primitive object={mesh} />;
};
const SLEEPER = new THREE.BoxGeometry(0.24, 0.12, 2.3);
const RAIL_GEO = (() => {   // v6: real rail profile; the old 0.13 x 0.07 box read as a wooden plank
  const s = new THREE.Shape();
  s.moveTo(-0.075, 0); s.lineTo(0.075, 0); s.lineTo(0.075, 0.014); s.lineTo(0.02, 0.032); s.lineTo(0.016, 0.104); s.lineTo(0.037, 0.116);
  s.lineTo(0.037, 0.156); s.quadraticCurveTo(0.037, 0.166, 0.026, 0.166); s.lineTo(-0.026, 0.166); s.quadraticCurveTo(-0.037, 0.166, -0.037, 0.156);
  s.lineTo(-0.037, 0.116); s.lineTo(-0.016, 0.104); s.lineTo(-0.02, 0.032); s.lineTo(-0.075, 0.014); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, {depth: 1, bevelEnabled: false, curveSegments: 4}); g.translate(0, 0, -0.5); g.rotateY(Math.PI / 2); g.computeVertexNormals(); return g;
})();
const RAIL_TOP = new THREE.BoxGeometry(1, 0.004, 0.05);
const PLATE = new THREE.BoxGeometry(0.17, 0.016, 0.3);
// p = centre of the rail FOOT (base) ; runs along local X, length L
const SteelRail = ({p, L}) => (
  <group position={p} scale={[L, 1, 1]}>
    <mesh geometry={RAIL_GEO} material={mats().rail} castShadow receiveShadow />
    <mesh geometry={RAIL_TOP} material={mats().railTop} position={[0, 0.167, 0]} />
  </group>
);
// rails: list of [x0,x1] segments that are still present
export const Track = ({railsCut = 0}) => {
  const m = mats();
  const sl = [], xs = [];
  for (let x = -30; x <= 30; x += 0.55) {
    if (Math.abs(x) < SPAN + 0.6) continue;
    sl.push(<mesh key={x} geometry={SLEEPER} material={m.sleeper} position={[x, groundH(x, 0) + 0.06, 0]} rotation={[0, Math.PI / 2 + Math.sin(x * 7) * 0.03, 0]} castShadow receiveShadow />);
    xs.push(x);
  }
  // rails on each side; on the right plateau they are gone beyond railsFrom (stolen 200 m)
  const rails = [];
  for (const side of [-1, 1]) for (const z of [-0.72, 0.72]) {
    const x0 = side < 0 ? -30 : SPAN + 0.4 + railsCut, x1 = side < 0 ? -SPAN - 0.4 : 30;
    if (x1 <= x0) continue;
    const L = x1 - x0, cx = (x0 + x1) / 2;
    rails.push(<SteelRail key={side + '_' + z} p={[cx, PLAT + 0.136, z]} L={L} />);
  }
  return <group>
    <Ballast />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-19, PLAT + 0.012, 0]} material={m.ballast}><planeGeometry args={[24, 2.8]} /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[19, PLAT + 0.012, 0]} material={m.ballast}><planeGeometry args={[24, 2.8]} /></mesh>
    {sl}{rails}<Plates xs={xs.filter((x) => x < -SPAN - 0.4 || x > SPAN + 0.4 + railsCut)} />
  </group>;
};
// a loose rail being carried / lying on a lorry
export const Rail = ({p = [0, 0, 0], r = [0, 0, 0], L = 4}) => <group position={p} rotation={r}><SteelRail p={[0, -0.065, 0]} L={L} /></group>;
// steel tie plates under both rails on every sleeper (instanced)
const Plates = ({xs}) => {
  const mesh = useMemo(() => {
    const im = new THREE.InstancedMesh(PLATE, mats().plate, xs.length * 2), o = new THREE.Object3D(); let n = 0;
    for (const x of xs) for (const z of [-0.72, 0.72]) { o.position.set(x, PLAT + 0.128, z); o.updateMatrix(); im.setMatrixAt(n++, o.matrix); }
    im.instanceMatrix.needsUpdate = true; im.castShadow = true; im.receiveShadow = true; return im;
  }, [xs.length, xs[0]]);
  return <primitive object={mesh} />;
};

// ---------------------------------------------------------------- bridge
// panel i covers x in [-SPAN + i*PW, -SPAN + (i+1)*PW]. `gone`: panels removed (count from the RIGHT end).
const BEAM = new THREE.BoxGeometry(1, 0.26, 0.22);
const Beam = ({a, b, w = 1}) => {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), L = d.length();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 0, 0), d.normalize());
  return <group position={A.clone().add(B).multiplyScalar(0.5).toArray()} quaternion={q} scale={[L, w, w]}>
    <RicksInked geo={BEAM} mat={mats().rust} outline={INK} />
  </group>;
};
export const TrussPanel = ({i, H = 2.4, Z = 1.6}) => {
  const x0 = -SPAN + i * PW, x1 = x0 + PW, y = PLAT;
  const out = [];
  for (const z of [-Z, Z]) {
    out.push(<Beam key={'b' + z} a={[x0, y, z]} b={[x1, y, z]} w={1.2} />);
    out.push(<Beam key={'t' + z} a={[x0, y + H, z]} b={[x1, y + H, z]} />);
    out.push(<Beam key={'v' + z} a={[x1, y, z]} b={[x1, y + H, z]} w={0.8} />);
    if (i === 0) out.push(<Beam key={'v0' + z} a={[x0, y, z]} b={[x0, y + H, z]} w={0.8} />);
    const left = i < PANELS / 2;
    out.push(<Beam key={'d' + z} a={left ? [x0, y + H, z] : [x0, y, z]} b={left ? [x1, y, z] : [x1, y + H, z]} w={0.7} />);
  }
  for (const z of [-Z, Z]) for (const [k, yy] of [[0, y + 0.06], [1, y + H - 0.06]]) out.push(<mesh key={'g' + z + k} position={[x1, yy, z + Math.sign(z) * 0.125]} material={mats().rust} castShadow><boxGeometry args={[0.62, 0.56, 0.03]} /></mesh>);
  if (i === 0) for (const z of [-Z, Z]) out.push(<mesh key={'g0' + z} position={[x0, y + 0.06, z + Math.sign(z) * 0.125]} material={mats().rust}><boxGeometry args={[0.62, 0.56, 0.03]} /></mesh>);
  out.push(<Beam key="tc" a={[x1, y + H, -Z]} b={[x1, y + H, Z]} w={0.6} />);
  out.push(<Beam key="fc" a={[x0 + PW / 2, y - 0.05, -Z]} b={[x0 + PW / 2, y - 0.05, Z]} w={0.9} />);
  // deck: sleepers + rails on the span
  out.push(<mesh key="deck" position={[x0 + PW / 2, y + 0.03, 0]} material={mats().deck} receiveShadow castShadow><boxGeometry args={[PW + 0.01, 0.07, 3.1]} /></mesh>);
  for (const z of [-0.72, 0.72]) out.push(<Beam key={'st' + z} a={[x0, y - 0.12, z]} b={[x1, y - 0.12, z]} w={0.9} />);
  for (let k = 0; k < 5; k++) out.push(<mesh key={'s' + k} geometry={SLEEPER} material={mats().sleeper} position={[x0 + (k + 0.5) * PW / 5, y + 0.12, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow />);
  for (const z of [-0.72, 0.72]) out.push(<SteelRail key={'r' + z} p={[x0 + PW / 2, y + 0.18, z]} L={PW + 0.01} />);
  return <group>{out}</group>;
};
export const Bridge = ({gone = 0, lift = 0, tilt = 0, swing = 0}) => {
  const keep = PANELS - gone;
  return (
    <group position={[0, lift, 0]} rotation={[swing, 0, tilt]}>
      {Array.from({length: keep}, (_, i) => <TrussPanel key={i} i={i} />)}
    </group>
  );
};
export const Abutments = ({stubs = false}) => (
  <group>
    {[-1, 1].map((s) => (
      <group key={s}>
        <RicksInked geo={ABUT} mat={mats().stone} outline={0} position={[s * (SPAN + 0.9), PLAT / 2 - 0.4, 0]} />
        {stubs && [-1.6, 1.6].map((z) => <Beam key={z} a={[s * (SPAN + 0.1), PLAT, z]} b={[s * (SPAN - 0.55), PLAT + 0.05, z]} w={1.2} />)}
        {stubs && [-1.6, 1.6].map((z) => <Beam key={'v' + z} a={[s * (SPAN + 0.1), PLAT, z]} b={[s * (SPAN + 0.1), PLAT + 0.9, z]} w={0.8} />)}
      </group>
    ))}
  </group>
);
const ABUT = new THREE.BoxGeometry(2.2, PLAT + 0.8, 4.4);

// a single cut-off bridge chunk (hangs on the hook / sits on a lorry)
export const Chunk = ({p = [0, 0, 0], r = [0, 0, 0], s = 1}) => (
  <group position={p} rotation={r} scale={s}>
    <Beam a={[-1, 0, -0.8]} b={[1, 0, -0.8]} w={1.1} /><Beam a={[-1, 0, 0.8]} b={[1, 0, 0.8]} w={1.1} />
    <Beam a={[-1, 0, -0.8]} b={[1, 1.1, -0.8]} w={0.7} /><Beam a={[-1, 0, 0.8]} b={[1, 1.1, 0.8]} w={0.7} />
    <Beam a={[1, 0, -0.8]} b={[1, 1.1, -0.8]} w={0.8} /><Beam a={[1, 0, 0.8]} b={[1, 1.1, 0.8]} w={0.8} />
    <Beam a={[0, 0, -0.8]} b={[0, 0, 0.8]} w={0.9} />
  </group>
);

// ---------------------------------------------------------------- vehicles (toon, inked)
const RB = (s, b = 0.06) => {
  const k = `${s.join()}_${b}`; if (RB[k]) return RB[k];
  return (RB[k] = new RoundedBoxGeometry(s[0], s[1], s[2], 3, Math.min(b, Math.min(...s) * 0.45)));
};
const TM = {};
const toon = (c) => TM[c] || (TM[c] = matteToon(c, {tint: 0.28, shadowLo: 0.76}));
const IB = ({p, s, c, r = [0, 0, 0], b = 0.06, ink = 0.02}) => <RicksInked geo={RB(s, b)} mat={toon(c)} outline={ink} position={p} rotation={r} />;
const WHEEL = new THREE.CylinderGeometry(0.42, 0.42, 0.3, 20);
const HUB = new THREE.CylinderGeometry(0.2, 0.2, 0.32, 14);
const Wheel = ({p, rr = 0.42}) => (
  <group position={p} rotation={[Math.PI / 2, 0, 0]} scale={rr / 0.42}>
    <RicksInked geo={WHEEL} mat={toon('#25222A')} outline={0.016} />
    <mesh geometry={HUB} material={toon('#C8CCD4')} />
  </group>
);
const GLASS = new THREE.MeshStandardMaterial({color: '#9CD4EE', metalness: 0.3, roughness: 0.12});
const Win = ({p, s, r = [0, 0, 0]}) => <mesh position={p} rotation={r} material={GLASS}><planeGeometry args={s} /></mesh>;

// flatbed lorry (rebuilt 2 Dec 2026 v7: the cab was a plain box). Cab = extruded side profile with a wheel arch, glass,
// grille, lamps, bumper, mirrors, roof marker lights; chassis rails, plank bed, headboard, fuel tank, tail lamps, mud flaps.
const CAB_GEO = (() => {
  const sh = new THREE.Shape(); sh.moveTo(1.38, 0.52);
  sh.lineTo(2.2 - 0.52, 0.52); sh.absarc(2.2, 0.52, 0.52, Math.PI, 0, true);
  sh.lineTo(2.96, 0.52); sh.lineTo(2.99, 1.16); sh.lineTo(2.9, 1.96); sh.quadraticCurveTo(2.86, 2.1, 2.7, 2.1);
  sh.lineTo(1.56, 2.12); sh.quadraticCurveTo(1.38, 2.12, 1.38, 1.94); sh.closePath();
  const g = new THREE.ExtrudeGeometry(sh, {depth: 2.0, bevelEnabled: true, bevelThickness: 0.07, bevelSize: 0.07, bevelSegments: 4, curveSegments: 18});
  g.translate(0, 0, -1.0); g.computeVertexNormals(); return g;
})();
const SIDE_WIN = (() => { const w = new THREE.Shape(); w.moveTo(2.05, 1.36); w.lineTo(2.84, 1.36); w.lineTo(2.78, 1.88); w.lineTo(2.05, 1.9); w.closePath(); return new THREE.ShapeGeometry(w); })();
const PLANK_M = (() => { let m = null; return () => m || (m = new THREE.MeshStandardMaterial({map: texes().planks, roughness: 0.85})); })();
const LAMP_M = new THREE.MeshBasicMaterial({color: '#FFF4D2', toneMapped: false});
const AMBER_M = new THREE.MeshBasicMaterial({color: '#FFA22A', toneMapped: false});
const TAIL_M = new THREE.MeshBasicMaterial({color: '#D2222A', toneMapped: false});
const CHROME = new THREE.MeshStandardMaterial({color: '#D8DCE0', metalness: 1, roughness: 0.22});
export const Lorry = ({p = [0, 0, 0], rotY = 0, col = '#2E6FB8', load = 0, sag = 0}) => (
  <group position={p} rotation={[0, rotY, 0]}>
    {/* cab */}
    <RicksInked geo={CAB_GEO} mat={toon(col)} outline={0.02} />
    <group position={[2.985, 1.56, 0]} rotation={[0, Math.PI / 2, -0.11]}><mesh material={DARKGLASS}><planeGeometry args={[1.78, 0.66]} /></mesh></group>
    {[-1, 1].map((z) => <mesh key={'sw' + z} geometry={SIDE_WIN} material={DARKGLASS} position={[0, 0, z * 1.075]} />)}
    {[-1, 1].map((z) => <group key={'d' + z} position={[0, 0, z * 1.076]} rotation={[0, z < 0 ? Math.PI : 0, 0]}>
      <mesh position={[(z < 0 ? -1 : 1) * 1.98, 1.2, 0]}><planeGeometry args={[0.02, 1.32]} /><meshBasicMaterial color="#1E1E26" /></mesh>
      <mesh position={[(z < 0 ? -1 : 1) * 2.12, 1.22, 0.002]}><planeGeometry args={[0.16, 0.04]} /><meshBasicMaterial color="#1E1E26" /></mesh>
      <mesh position={[(z < 0 ? -1 : 1) * 2.45, 0.98, 0.002]}><planeGeometry args={[0.6, 0.05]} /><meshBasicMaterial color="#1E1E26" /></mesh>
    </group>)}
    {/* grille + lamps + bumper */}
    <IB p={[3.03, 0.86, 0]} s={[0.05, 0.46, 1.3]} c="#26262E" b={0.02} ink={0.01} />
    {[0, 1, 2, 3].map((k) => <mesh key={'gr' + k} position={[3.06, 0.7 + k * 0.1, 0]} rotation={[0, Math.PI / 2, 0]} material={CHROME}><planeGeometry args={[1.22, 0.03]} /></mesh>)}
    {[-1, 1].map((z) => <group key={'hl' + z}>
      <mesh position={[3.04, 0.86, z * 0.86]} rotation={[0, Math.PI / 2, 0]} material={CHROME}><circleGeometry args={[0.15, 20]} /></mesh>
      <mesh position={[3.05, 0.86, z * 0.86]} rotation={[0, Math.PI / 2, 0]} material={LAMP_M}><circleGeometry args={[0.11, 20]} /></mesh>
    </group>)}
    <IB p={[3.06, 0.5, 0]} s={[0.18, 0.24, 2.22]} c="#2A2A30" b={0.05} ink={0.012} />
    {[-0.45, 0, 0.45].map((z) => <mesh key={'mk' + z} position={[2.7, 2.2, z]} material={AMBER_M}><boxGeometry args={[0.12, 0.06, 0.16]} /></mesh>)}
    {[-1, 1].map((z) => <group key={'mi' + z}>
      <IB p={[2.82, 1.62, z * 1.2]} s={[0.04, 0.04, 0.3]} c="#26262E" b={0.01} ink={0.006} />
      <IB p={[2.82, 1.68, z * 1.38]} s={[0.07, 0.36, 0.16]} c="#26262E" b={0.03} ink={0.008} />
    </group>)}
    {/* chassis, fuel tank, bed */}
    <IB p={[-0.4, 0.56, 0]} s={[6.4, 0.22, 1.2]} c="#24242A" b={0.03} ink={0.012} />
    <mesh position={[0.95, 0.62, 0.86]} rotation={[0, 0, Math.PI / 2]} material={CHROME}><cylinderGeometry args={[0.24, 0.24, 0.8, 20]} /></mesh>
    <group position={[-0.6, 0.78 - sag, 0]}>
      <mesh material={PLANK_M} castShadow receiveShadow><boxGeometry args={[4.2, 0.16, 2.2]} /></mesh>
      <IB p={[0, -0.12, 0]} s={[4.24, 0.1, 2.24]} c="#3A3A42" b={0.02} ink={0.012} />
    </group>
    {[-1, 1].map((z) => <IB key={'sr' + z} p={[-0.6, 1.0 - sag, z * 1.08]} s={[4.2, 0.28, 0.06]} c="#E0B23A" b={0.02} ink={0.012} />)}
    <IB p={[-2.72, 1.0 - sag, 0]} s={[0.06, 0.28, 2.2]} c="#E0B23A" b={0.02} ink={0.012} />
    {/* headboard behind the cab */}
    <IB p={[1.47, 1.55, 0]} s={[0.08, 1.4, 2.16]} c="#3A3A42" b={0.03} ink={0.012} />
    {[-0.7, -0.35, 0, 0.35, 0.7].map((z) => <IB key={'hb' + z} p={[1.42, 1.55, z]} s={[0.05, 1.3, 0.07]} c="#6A6A74" b={0.01} ink={0.008} />)}
    {[-1, 1].map((z) => <mesh key={'tl' + z} position={[-2.76, 0.62, z * 0.85]} rotation={[0, -Math.PI / 2, 0]} material={TAIL_M}><planeGeometry args={[0.28, 0.12]} /></mesh>)}
    {[-1, 1].map((z) => <IB key={'mf' + z} p={[-2.2, 0.36, z * 0.95]} s={[0.04, 0.42, 0.36]} c="#1E1E24" b={0.01} ink={0.008} />)}
    {[[2.2, 1], [2.2, -1], [-1.5, 1], [-1.5, -1], [-0.6, 1], [-0.6, -1]].map(([x, z], i) => <Wheel key={i} p={[x, 0.42, z * 0.95]} />)}
    {load >= 1 && <Chunk p={[-1.2, 1.0 - sag, 0]} s={0.9} />}
    {load >= 2 && <Chunk p={[0.4, 1.0 - sag, 0]} r={[0, 0.2, 0]} s={0.85} />}
    {load >= 3 && [0, 1, 2, 3].map((k) => <Rail key={k} p={[-0.6, 1.0 - sag + 0.08 * (k % 2), -0.6 + k * 0.4]} L={3.9} />)}
  </group>
);

// truck crane: chassis along X (cab at +x); turntable at local (−0.4, 1.7, 0). boomYaw (world, rad) & elev (rad) & cable
export const CRANE_POS = [11.5, PLAT, -4.4];
export const craneTip = (yaw, elev, L = 13) => {
  const base = [CRANE_POS[0] - 0.4, CRANE_POS[1] + 2.1, CRANE_POS[2]];
  return [base[0] + Math.cos(yaw) * Math.cos(elev) * L, base[1] + Math.sin(elev) * L, base[2] - Math.sin(yaw) * Math.cos(elev) * L];
};
export const Crane = ({yaw = Math.PI, elev = 0.6, cable = 3, L = 13, children = null}) => {
  const tip = craneTip(yaw, elev, L), base = [CRANE_POS[0] - 0.4, CRANE_POS[1] + 2.1, CRANE_POS[2]];
  const hook = [tip[0], tip[1] - cable, tip[2]];
  const at = (u) => base.map((v, i) => v + (tip[i] - v) * u);
  const fwd = [Math.cos(yaw), 0, -Math.sin(yaw)];
  const ramA = [base[0] + fwd[0] * 0.9, base[1] - 0.5, base[2] + fwd[2] * 0.9];
  return (
    <group>
      <group position={CRANE_POS}>
        {/* carrier: dark frame, yellow deck panels, offset cab (v7: was a slab + box) */}
        <IB p={[0.2, 0.78, 0]} s={[6.0, 0.34, 1.5]} c="#24242A" b={0.04} />
        <IB p={[-0.2, 1.1, 0]} s={[5.2, 0.32, 2.4]} c="#F2B21E" b={0.08} />
        {[-1, 1].map((z) => <mesh key={'hz' + z} position={[-0.2, 1.1, z * 1.215]} rotation={[0, z < 0 ? Math.PI : 0, 0]}><planeGeometry args={[5.0, 0.14]} /><meshBasicMaterial map={texes().hazard} /></mesh>)}
        <group position={[2.55, 0, 0.55]} scale={[0.85, 0.85, 0.55]}><RicksInked geo={CAB_GEO} mat={toon('#F2B21E')} outline={0.02} /></group>
        <group position={[2.55 + 2.985 * 0.85 - 0.002, 1.56 * 0.85, 0.55]} rotation={[0, Math.PI / 2, -0.11]}><mesh material={DARKGLASS}><planeGeometry args={[0.95, 0.55]} /></mesh></group>
        <IB p={[3.1, 0.55, 0]} s={[0.18, 0.24, 2.4]} c="#2A2A30" b={0.05} ink={0.012} />
        {[[2.4, 1], [2.4, -1], [-0.6, 1], [-0.6, -1], [-1.8, 1], [-1.8, -1]].map(([x, z], i) => <Wheel key={i} p={[x, 0.45, z * 1.05]} rr={0.45} />)}
        {/* outriggers down on pads (a crane lifting a bridge stands on them) */}
        {[1.6, -2.5].map((x) => [-1, 1].map((z) => <group key={x + '_' + z}>
          <IB p={[x, 0.9, z * 1.75]} s={[0.3, 0.26, 1.3]} c="#D23A2E" b={0.03} ink={0.012} />
          <IB p={[x, 0.45, z * 2.3]} s={[0.18, 0.9, 0.18]} c="#C8CCD4" b={0.02} ink={0.01} />
          <IB p={[x, 0.04, z * 2.3]} s={[0.6, 0.08, 0.6]} c="#3A3A42" b={0.02} ink={0.01} />
        </group>))}
        <group position={[-0.4, 1.4, 0]} rotation={[0, yaw - Math.PI, 0]}>
          <mesh position={[0, 0.05, 0]} material={toon('#3A3A44')}><cylinderGeometry args={[0.95, 0.95, 0.18, 28]} /></mesh>
          <IB p={[0, 0.4, 0]} s={[2.1, 0.55, 1.9]} c="#F2B21E" b={0.1} />
          <IB p={[1.35, 0.55, 0]} s={[0.7, 0.85, 1.7]} c="#3A3A44" b={0.08} />
          {[-0.5, 0, 0.5].map((z) => <mesh key={'cw' + z} position={[1.71, 0.55, z]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[0.36, 0.7]} /><meshBasicMaterial color="#4A4A54" /></mesh>)}
          <group position={[-1.75, 0.15, 0.6]} scale={[0.6, 0.6, 0.32]}><RicksInked geo={CAB_GEO} mat={toon('#F2B21E')} outline={0.02} /></group>
          <IB p={[-0.2, 0.75, 0]} s={[0.5, 0.5, 0.9]} c="#E8A814" b={0.06} />
        </group>
      </group>
      {/* telescopic boom: 3 nested sections + sheave head; hydraulic ram */}
      <BoomBox a={base} b={at(0.48)} w={[0.66, 0.6]} />
      <BoomBox a={at(0.46)} b={at(0.76)} w={[0.54, 0.5]} />
      <BoomBox a={at(0.74)} b={tip} w={[0.44, 0.4]} />
      <Rod a={ramA} b={at(0.32)} r={0.13} mat={toon('#3A3A44')} />
      <Rod a={at(0.12)} b={at(0.32)} r={0.075} mat={CHROME} />
      <mesh position={tip} rotation={[Math.PI / 2, 0, 0]} material={toon('#2A2A32')}><cylinderGeometry args={[0.3, 0.3, 0.32, 20]} /></mesh>
      <mesh position={[tip[0], tip[1] - cable / 2, tip[2]]} material={toon('#2A2630')}><cylinderGeometry args={[0.03, 0.03, cable, 6]} /></mesh>
      <group position={hook}>
        <IB p={[0, 0, 0]} s={[0.4, 0.5, 0.3]} c="#E8C21E" b={0.06} ink={0.014} />
        <mesh position={[0, -0.38, 0]} rotation={[0, 0, 0]} material={toon('#3A3A44')}><torusGeometry args={[0.16, 0.05, 8, 14, Math.PI * 1.4]} /></mesh>
        {children}
      </group>
    </group>
  );
};
const BOOM = new THREE.BoxGeometry(1, 1, 1);
const BoomBox = ({a, b, w = [0.55, 0.5]}) => {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), L = d.length();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 0, 0), d.normalize());
  return <group position={A.clone().add(B).multiplyScalar(0.5).toArray()} quaternion={q}>
    <group scale={[L, w[0], w[1]]}><RicksInked geo={BOOM} mat={toon('#F2B21E')} outline={0.012} /></group>
    {[-1, 1].map((z) => <mesh key={z} position={[0, 0, z * (w[1] / 2 + 0.003)]} rotation={[0, z < 0 ? Math.PI : 0, 0]}><planeGeometry args={[L * 0.94, w[0] * 0.07]} /><meshBasicMaterial color="#B07A0A" /></mesh>)}
  </group>;
};
const ROD = new THREE.CylinderGeometry(1, 1, 1, 14);
const Rod = ({a, b, r, mat}) => {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), L = d.length();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  return <mesh geometry={ROD} material={mat} position={A.clone().add(B).multiplyScalar(0.5).toArray()} quaternion={q} scale={[r, L, r]} />;
};

// police car along +X; light: 0..1 blink phase
// police sedan (rebuilt 2 Dec 2026 v5: the old one was two white boxes = a van/fridge). Side profile extruded:
// low body with hood + boot, wheel arches cut out, sloped glasshouse; black bumpers, grille, lamps, door seams, light bar.
const CAR = (() => {
  const sh = new THREE.Shape(); sh.moveTo(-2.12, 0.34);
  sh.lineTo(-1.32 - 0.46, 0.34); sh.absarc(-1.32, 0.34, 0.46, Math.PI, 0, true);
  sh.lineTo(1.32 - 0.46, 0.34); sh.absarc(1.32, 0.34, 0.46, Math.PI, 0, true);
  sh.lineTo(2.02, 0.34); sh.quadraticCurveTo(2.16, 0.4, 2.14, 0.58); sh.lineTo(2.1, 0.74); sh.quadraticCurveTo(1.9, 0.84, 1.15, 0.9);
  sh.lineTo(-1.55, 0.93); sh.quadraticCurveTo(-2.05, 0.92, -2.12, 0.82); sh.lineTo(-2.16, 0.5); sh.quadraticCurveTo(-2.16, 0.36, -2.12, 0.34);
  const bg = new THREE.ExtrudeGeometry(sh, {depth: 1.62, bevelEnabled: true, bevelThickness: 0.07, bevelSize: 0.07, bevelSegments: 4, curveSegments: 20});
  bg.translate(0, 0, -0.81); bg.computeVertexNormals();
  const ch = new THREE.Shape(); ch.moveTo(-1.5, 0.88); ch.lineTo(1.12, 0.86); ch.quadraticCurveTo(0.75, 1.2, 0.42, 1.44);
  ch.lineTo(-0.98, 1.46); ch.quadraticCurveTo(-1.3, 1.25, -1.5, 0.88);
  const cg = new THREE.ExtrudeGeometry(ch, {depth: 1.36, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06, bevelSegments: 4, curveSegments: 16});
  cg.translate(0, 0, -0.68); cg.computeVertexNormals();
  const win = (pts) => { const w = new THREE.Shape(); w.moveTo(...pts[0]); pts.slice(1).forEach((q) => w.lineTo(...q)); return new THREE.ShapeGeometry(w); };
  return {body: bg, cab: cg,
    winF: win([[-0.3, 0.96], [0.98, 0.94], [0.4, 1.38], [-0.3, 1.39]]),
    winR: win([[-1.36, 0.97], [-0.42, 0.96], [-0.42, 1.39], [-0.95, 1.4], [-1.18, 1.22]])};
})();
// v8 police car look (3 Dec 2026 user report): clear-coat paint with a darker lower body (no burnt-out white), glass with
// sky reflection + streaks + black rubber frames, real mirrors, 3D headlights/grille OUTSIDE the bevel, hood lines,
// wipers, plates, alloy wheels with dark arch liners, red/blue light bar with chrome base.
const paintGrad = (geo, lo, hi, y0, y1) => { const pos = geo.attributes.position, c = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) { const t = THREE.MathUtils.smoothstep(pos.getY(i), y0, y1), v = lo + (hi - lo) * t; c[i * 3] = c[i * 3 + 1] = c[i * 3 + 2] = v; }
  geo.setAttribute('color', new THREE.BufferAttribute(c, 3)); return geo; };
paintGrad(CAR.body, 0.8, 1.0, 0.3, 0.9); paintGrad(CAR.cab, 0.97, 1.0, 0.9, 1.4);
const PAINT = new THREE.MeshPhysicalMaterial({color: '#F2F4F6', vertexColors: true, roughness: 0.3, metalness: 0.05, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 1.25});
const glassTex = (rep, off) => { const cv = document.createElement('canvas'); cv.width = 256; cv.height = 256; const g = cv.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#8FB4D2'); gr.addColorStop(0.35, '#4A6A86'); gr.addColorStop(0.6, '#24364A'); gr.addColorStop(1, '#141E2A');
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  for (const [x, w, al] of [[40, 34, 0.32], [96, 12, 0.22], [170, 22, 0.18]]) { g.fillStyle = `rgba(255,255,255,${al})`; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + w, 0); g.lineTo(x + w - 70, 256); g.lineTo(x - 70, 256); g.fill(); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.repeat.set(...rep); t.offset.set(...off); return t; };
const GLASS_SIDE = new THREE.MeshStandardMaterial({map: glassTex([1 / 2.6, 1 / 0.56], [1.45 / 2.6, -0.92 / 0.56]), metalness: 0.25, roughness: 0.06, envMapIntensity: 1.4, side: THREE.DoubleSide});
const DARKGLASS = new THREE.MeshStandardMaterial({map: glassTex([1, 1], [0, 0]), metalness: 0.25, roughness: 0.06, envMapIntensity: 1.4, side: THREE.DoubleSide});
const RUBBER = new THREE.MeshStandardMaterial({color: '#111114', roughness: 0.7, side: THREE.DoubleSide});
const PCHROME = new THREE.MeshStandardMaterial({color: '#E6EAF0', metalness: 0.85, roughness: 0.26, envMapIntensity: 2.0});
const CTYRE = new THREE.MeshStandardMaterial({color: '#1C1C20', roughness: 0.85});
const LAMP_GLASS = new THREE.MeshPhysicalMaterial({color: '#FFF4D2', emissive: '#FFE9B0', emissiveIntensity: 0.55, roughness: 0.05, clearcoat: 1});
const growShape = (geo, k) => { const g = geo.clone(); g.computeBoundingBox(); const c = new THREE.Vector3(); g.boundingBox.getCenter(c);
  g.translate(-c.x, -c.y, 0); g.scale(k, 1 + (k - 1) * 2.4, 1); g.translate(c.x, c.y, 0); return g; };
const WIN_FRAME = {f: growShape(CAR.winF, 1.07), r: growShape(CAR.winR, 1.07)};
const hoodCurve = (z) => { const pts = []; for (let i = 0; i <= 16; i++) { const t = i / 16, u = 1 - t;
  pts.push(new THREE.Vector3(u * u * 2.1 + 2 * u * t * 1.9 + t * t * 1.15, u * u * 0.74 + 2 * u * t * 0.84 + t * t * 0.9 + 0.068, z)); }
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.007, 5, false); };
const HOOD_LINES = [hoodCurve(-0.5), hoodCurve(0.5)];
const ARCH = new THREE.CylinderGeometry(0.452, 0.452, 1.74, 24, 1, true, -Math.PI / 2, Math.PI);
const TYRE_G = new THREE.CylinderGeometry(0.36, 0.36, 0.26, 28); const SIDEWALL = new THREE.TorusGeometry(0.31, 0.05, 8, 28);
const RIM = new THREE.CylinderGeometry(0.22, 0.22, 0.04, 24); const CAP = new THREE.CylinderGeometry(0.07, 0.07, 0.06, 14);
const SPOKE = new THREE.BoxGeometry(0.05, 0.03, 0.2);
const plateTex = (() => { let t; return () => t || (t = (() => { const cv = document.createElement('canvas'); cv.width = 256; cv.height = 64; const g = cv.getContext('2d');
  g.fillStyle = '#F4F4EE'; g.fillRect(0, 0, 256, 64); g.fillStyle = '#2244AA'; g.fillRect(0, 0, 26, 64); g.strokeStyle = '#222'; g.lineWidth = 4; g.strokeRect(2, 2, 252, 60);
  g.fillStyle = '#16161A'; g.font = '900 40px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('4P2 0412', 140, 34);
  const x = new THREE.CanvasTexture(cv); x.colorSpace = THREE.SRGBColorSpace; return x; })()); })();
const CarWheel = ({p, side}) => (
  <group position={p} rotation={[Math.PI / 2, 0, 0]}>
    <RicksInked geo={TYRE_G} mat={CTYRE} outline={0.014} />
    {[-1, 1].map((sy) => <group key={sy} position={[0, sy * 0.135, 0]} rotation={[sy > 0 ? 0 : Math.PI, 0, 0]}>
      <mesh geometry={SIDEWALL} material={RUBBER} rotation={[Math.PI / 2, 0, 0]} />
      <mesh geometry={RIM} material={PCHROME} />
      {[0, 1, 2, 3, 4].map((k) => <mesh key={k} geometry={SPOKE} material={PCHROME} position={[Math.sin(k * 1.2566) * 0.11, 0.03, Math.cos(k * 1.2566) * 0.11]} rotation={[0, k * 1.2566, 0]} />)}
      <mesh geometry={CAP} material={CTYRE} position={[0, 0.035, 0]} />
    </group>)}
  </group>
);
const Mirror = ({z}) => (
  <group>
    <Rod a={[0.9, 0.98, z * 0.76]} b={[0.84, 1.02, z * 0.93]} r={0.018} mat={RUBBER} />
    <RicksInked geo={RB([0.13, 0.13, 0.22], 0.04)} mat={PAINT} outline={0.01} position={[0.82, 1.04, z * 0.99]} />
    <mesh position={[0.752, 1.04, z * 0.99]} rotation={[0, -Math.PI / 2, 0]} material={DARKGLASS}><planeGeometry args={[0.18, 0.1]} /></mesh>
  </group>
);
const LIV = {};
const liv = (c) => LIV[c] || (LIV[c] = new THREE.MeshStandardMaterial({color: c, roughness: 0.3, metalness: 0.05, polygonOffset: true, polygonOffsetFactor: -2}));
const GlassPanel = ({mid, ang, len, w = 1.3}) => (   // a slanted pane (windscreen / rear window) in the car's XY profile plane
  <group position={mid} rotation={[0, 0, ang]}>
    <mesh position={[0, -0.004, 0]} rotation={[-Math.PI / 2, 0, 0]} material={RUBBER}><planeGeometry args={[len + 0.07, w + 0.07]} /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} material={DARKGLASS}><planeGeometry args={[len, w]} /></mesh>
  </group>
);
// civil: same sedan as a plain coloured car (no livery, no light bar) for other stories (grass-shop heist, 7 Dec 2026)
const CIV = {};
const civPaint = (c) => CIV[c] || (CIV[c] = new THREE.MeshPhysicalMaterial({color: c, vertexColors: true, roughness: 0.3, metalness: 0.05, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 1.25}));
export const PoliceCar = ({p = [0, 0, 0], rotY = 0, light = 0, doorOpen = 0, civil = false, color = '#C8402E'}) => {
  const on = light % 1 < 0.5;
  const BODY = civil ? civPaint(color) : PAINT;
  return (
  <group position={p} rotation={[0, rotY, 0]}>
    <RicksInked geo={CAR.body} mat={BODY} outline={0.02} />
    <RicksInked geo={CAR.cab} mat={BODY} outline={0.018} />
    {[1.32, -1.32].map((x) => <mesh key={'ar' + x} geometry={ARCH} material={RUBBER} position={[x, 0.34, 0]} rotation={[Math.PI / 2, 0, 0]} />)}
    <GlassPanel mid={[0.8, 1.19, 0]} ang={-0.71} len={0.7} w={1.3} />
    <GlassPanel mid={[-1.23, 1.2, 0]} ang={0.92} len={0.56} w={1.28} />
    {[-1, 1].map((z) => <group key={'w' + z} position={[0, 0, z * 0.745]}>
      <mesh geometry={WIN_FRAME.f} material={RUBBER} position={[0, 0, -z * 0.002]} /><mesh geometry={WIN_FRAME.r} material={RUBBER} position={[0, 0, -z * 0.002]} />
      <mesh geometry={CAR.winF} material={GLASS_SIDE} /><mesh geometry={CAR.winR} material={GLASS_SIDE} />
      <mesh position={[-0.36, 1.17, z * 0.002]}><planeGeometry args={[0.1, 0.46]} /><meshStandardMaterial color="#111114" roughness={0.6} side={THREE.DoubleSide} /></mesh>
    </group>)}
    {HOOD_LINES.map((g, i) => <mesh key={'hd' + i} geometry={g} material={RUBBER} />)}
    <Rod a={[1.11, 0.975, -0.82]} b={[1.11, 0.975, 0.82]} r={0.007} mat={RUBBER} />
    {[-0.62, 0.08].map((z0, i) => <Rod key={'wp' + i} a={[1.04, 1.0, z0]} b={[0.96, 1.06, z0 + 0.5]} r={0.012} mat={RUBBER} />)}
    {!civil && [-1, 1].map((z) => <group key={'l' + z} position={[0, 0, z * 0.885]} rotation={[0, z < 0 ? Math.PI : 0, 0]}>
      <mesh position={[0, 0.56, 0]} material={liv('#1E46B4')}><planeGeometry args={[4.1, 0.15]} /></mesh>
      <mesh position={[0, 0.47, 0.001]} material={liv('#D8F03A')}><planeGeometry args={[4.1, 0.05]} /></mesh>
      {[-0.42, 0.98].map((x) => <mesh key={x} position={[x * (z < 0 ? -1 : 1), 0.62, 0.002]} material={RUBBER}><planeGeometry args={[0.016, 0.56]} /></mesh>)}
      <mesh position={[1.86 * (z < 0 ? -1 : 1), 0.68, 0.002]}><planeGeometry args={[0.14, 0.06]} /><meshBasicMaterial color="#FF9A1E" toneMapped={false} /></mesh>
      {z > 0 && <mesh position={[-1.62, 0.79, 0.003]} material={RUBBER}><ringGeometry args={[0.07, 0.085, 20]} /></mesh>}
    </group>)}
    {[0.6, -0.8].map((x) => [-1, 1].map((z) => <RicksInked key={'h' + x + z} geo={RB([0.17, 0.045, 0.03], 0.012)} mat={PCHROME} outline={0.006} position={[x, 0.8, z * 0.9]} />))}
    {[-1, 1].map((z) => <Mirror key={'mi' + z} z={z} />)}
    {!civil && [-1, 1].map((z) => <PoliceWord key={'pw' + z} z={z} />)}
    <IB p={[2.19, 0.42, 0]} s={[0.16, 0.2, 1.82]} c="#2A2A30" b={0.05} ink={0.012} />
    <IB p={[-2.2, 0.42, 0]} s={[0.16, 0.2, 1.82]} c="#2A2A30" b={0.05} ink={0.012} />
    <RicksInked geo={RB([0.07, 0.15, 0.76], 0.03)} mat={RUBBER} outline={0.01} position={[2.235, 0.64, 0]} />
    {[-0.24, -0.08, 0.08, 0.24].map((y, i) => <mesh key={'gs' + i} position={[2.272, 0.64 + y * 0.18, 0]} material={PCHROME}><boxGeometry args={[0.01, 0.014, 0.72]} /></mesh>)}
    {[-1, 1].map((z) => <group key={'hl' + z} position={[2.22, 0.67, z * 0.6]}>
      <RicksInked geo={RB([0.1, 0.14, 0.32], 0.035)} mat={PCHROME} outline={0.01} />
      <mesh position={[0.052, 0, 0]} rotation={[0, Math.PI / 2, 0]} material={LAMP_GLASS}><planeGeometry args={[0.27, 0.1]} /></mesh>
    </group>)}
    {[-1, 1].map((z) => <RicksInked key={'tl' + z} geo={RB([0.06, 0.13, 0.32], 0.03)} mat={liv('#C21E26')} outline={0.01} position={[-2.21, 0.71, z * 0.6]} />)}
    {[2.285, -2.285].map((x) => <mesh key={'pl' + x} position={[x, 0.43, 0]} rotation={[0, x > 0 ? Math.PI / 2 : -Math.PI / 2, 0]}><planeGeometry args={[0.52, 0.13]} /><meshStandardMaterial map={plateTex()} roughness={0.4} /></mesh>)}
    {!civil && <RicksInked geo={RB([0.36, 0.06, 1.24], 0.025)} mat={PCHROME} outline={0.01} position={[-0.3, 1.545, 0]} />}
    {!civil && [-1, 1].map((z, k) => { const lit = (k === 0) === on, red = z < 0;
      return <RicksInked key={'lb' + k} geo={RB([0.3, 0.13, 0.54], 0.05)} outline={0.01} position={[-0.3, 1.64, z * 0.3]}
        mat={red ? (lit ? LB.rOn : LB.rOff) : (lit ? LB.bOn : LB.bOff)} />; })}
    {!civil && <pointLight position={[-0.3, 2.0, on ? -0.4 : 0.4]} color={on ? '#FF3A3A' : '#4A8CFF'} intensity={3} distance={6} decay={2} />}
    {[[1.32, 1], [1.32, -1], [-1.32, 1], [-1.32, -1]].map(([x, z], i) => <CarWheel key={i} p={[x, 0.36, z * 0.74]} side={z} />)}
  </group>);
};
const LB = {rOn: new THREE.MeshStandardMaterial({color: '#FF4040', emissive: '#FF2A2A', emissiveIntensity: 2.2, toneMapped: false}),
  rOff: new THREE.MeshStandardMaterial({color: '#8A1A20', roughness: 0.12, metalness: 0.1, emissive: '#3A0508', emissiveIntensity: 1}),
  bOn: new THREE.MeshStandardMaterial({color: '#4A8CFF', emissive: '#2A6CFF', emissiveIntensity: 2.2, toneMapped: false}),
  bOff: new THREE.MeshStandardMaterial({color: '#1A3A8A', roughness: 0.12, metalness: 0.1, emissive: '#050E30', emissiveIntensity: 1})};
const PoliceWord = ({z}) => {
  const tex = useMemo(() => {
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 128; const g = cv.getContext('2d');
    g.fillStyle = '#1B3A9A'; g.font = '900 92px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('POLICE', 256, 66);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
  }, []);
  return <mesh position={[0.25, 0.74, z * 0.89]} rotation={[0, z < 0 ? Math.PI : 0, 0]}><planeGeometry args={[1.25, 0.31]} /><meshStandardMaterial map={tex} transparent roughness={0.3} polygonOffset polygonOffsetFactor={-3} /></mesh>;
};

// rusty signal post with its arm stuck down
const SignalPost = ({p}) => (
  <group position={p}>
    <IB p={[0, 1.6, 0]} s={[0.14, 3.2, 0.14]} c="#4A4A52" b={0.03} ink={0.014} />
    <group position={[0.06, 2.9, 0.1]} rotation={[0, 0, -0.75]}>
      <IB p={[0.45, 0, 0]} s={[0.9, 0.2, 0.05]} c="#C8382E" b={0.02} ink={0.012} />
      <mesh position={[0.62, 0, 0.03]}><planeGeometry args={[0.08, 0.16]} /><meshBasicMaterial color="#F2F2EE" /></mesh>
    </group>
  </group>
);

// dirt road (v7): soft feathered edges into the grass, ruts and gravel (was a hard-edged flat brown plane)
const Road = () => {
  const {road, patch} = texes();
  const rm = useMemo(() => new THREE.MeshStandardMaterial({map: road, roughness: 1, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2}), []);
  const pm = useMemo(() => new THREE.MeshStandardMaterial({map: patch, roughness: 1, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3}), []);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0.12]} position={[12.2, PLAT + 0.03, 14]} material={rm} receiveShadow><planeGeometry args={[5.0, 24]} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[12.2, PLAT + 0.032, 4.3]} material={pm} receiveShadow><planeGeometry args={[8.4, 6.4]} /></mesh>
    </group>
  );
};

// ---------------------------------------------------------------- documents (insert shots)
const DOC = {};
export const docTex = (kind) => {
  if (DOC[kind]) return DOC[kind];
  const cv = document.createElement('canvas'); cv.width = 768; cv.height = 1024; const g = cv.getContext('2d');
  g.fillStyle = '#F7F1E1'; g.fillRect(0, 0, 768, 1024);
  for (let i = 0; i < 2000; i++) { g.fillStyle = i % 2 ? 'rgba(150,130,90,0.05)' : 'rgba(255,255,255,0.06)'; g.fillRect((i * 197) % 768, (i * 313) % 1024, 3, 3); }
  g.fillStyle = '#2A2438'; g.textAlign = 'center';
  const lines = (y0, n, w = 560) => { g.fillStyle = 'rgba(60,54,70,0.55)'; for (let k = 0; k < n; k++) g.fillRect(384 - w / 2, y0 + k * 34, w - (k % 3) * 60, 8); };
  const stamp = (x, y, r, col, fake) => {
    g.save(); g.translate(x, y); g.rotate(-0.25); g.strokeStyle = col; g.fillStyle = col; g.lineWidth = 9; g.globalAlpha = 0.85;
    g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); g.lineWidth = 4; g.beginPath(); g.arc(0, 0, r - 16, 0, 7); g.stroke();
    g.font = '900 30px Arial'; g.fillText('RAILWAY', 0, -r * 0.35);
    // little train
    g.fillRect(-46, 0, 62, 26); g.fillRect(10, -14, 26, 40); g.beginPath(); g.arc(-30, 34, 9, 0, 7); g.arc(0, 34, 9, 0, 7); g.arc(26, 34, 9, 0, 7); g.fill();
    if (fake) { g.globalAlpha = 0.5; g.fillRect(-r * 0.7, 40, r * 1.2, 14); }
    g.restore();
  };
  const sign = (x, y) => { g.strokeStyle = '#1E2A6A'; g.lineWidth = 5; g.beginPath(); g.moveTo(x - 110, y); for (let k = 0; k < 9; k++) g.quadraticCurveTo(x - 100 + k * 26, y - 40 + (k % 2) * 70, x - 86 + k * 26, y); g.stroke(); };
  if (kind === 'order') {
    g.font = '900 86px Arial'; g.fillText('ORDER', 384, 140);
    g.font = '900 50px Arial'; g.fillText('REMOVE OLD BRIDGE', 384, 230);
    // bridge sketch crossed out
    g.strokeStyle = '#2A2438'; g.lineWidth = 6; g.strokeRect(184, 300, 400, 120);
    for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(184 + k * 80, 420); g.lineTo(264 + k * 80, 300); g.stroke(); }
    g.strokeStyle = '#D02A30'; g.lineWidth = 14; g.beginPath(); g.moveTo(160, 280); g.lineTo(610, 440); g.moveTo(610, 280); g.lineTo(160, 440); g.stroke();
    lines(500, 6); stamp(560, 860, 120, '#C8283A', true); sign(250, 880);
  } else if (kind === 'plan') {
    g.font = '900 64px Arial'; g.fillText('NEW CYCLE PATH', 384, 120);
    g.fillStyle = '#8CCB6A'; g.fillRect(70, 190, 628, 560);
    g.fillStyle = '#6AA8E0'; g.fillRect(330, 190, 110, 560);
    g.strokeStyle = '#E08A3A'; g.lineWidth = 46; g.setLineDash([]); g.beginPath(); g.moveTo(70, 470); g.bezierCurveTo(260, 420, 500, 520, 698, 470); g.stroke();
    g.strokeStyle = '#FFFFFF'; g.lineWidth = 6; g.setLineDash([24, 18]); g.beginPath(); g.moveTo(70, 470); g.bezierCurveTo(260, 420, 500, 520, 698, 470); g.stroke(); g.setLineDash([]);
    // bicycle
    g.strokeStyle = '#1E2A6A'; g.lineWidth = 9; const bx = 384, by = 370; g.beginPath(); g.arc(bx - 60, by, 40, 0, 7); g.moveTo(bx + 100, by); g.arc(bx + 60, by, 40, 0, 7); g.stroke();
    g.beginPath(); g.moveTo(bx - 60, by); g.lineTo(bx - 10, by - 60); g.lineTo(bx + 40, by - 60); g.lineTo(bx + 60, by); g.moveTo(bx - 10, by - 60); g.lineTo(bx, by); g.lineTo(bx + 40, by - 60); g.stroke();
    lines(800, 4); stamp(590, 900, 90, '#C8283A', true);
  } else if (kind === 'sign') {
    g.font = '900 56px Arial'; g.fillText('APPROVED', 384, 120); lines(190, 7);
    sign(260, 560); stamp(520, 560, 110, '#C8283A', true); lines(680, 5);
  } else if (kind === 'book') {
    g.font = '900 54px Arial'; g.fillText('RAILWAY ORDERS', 384, 110); g.textAlign = 'left'; g.font = '700 34px Arial';
    ['Paint signal box', 'Cut grass, line 3', 'Fix fence, km 12', 'Clean station', '—', '—'].forEach((t, k) => { g.fillStyle = '#2A2438'; g.fillText(t, 90, 220 + k * 90); g.fillStyle = 'rgba(60,54,70,0.3)'; g.fillRect(80, 236 + k * 90, 610, 3); });
  } else if (kind === 'found' || kind === 'found_stamped') {
    g.font = '900 56px Arial'; g.fillText('APPROVED', 384, 120); lines(190, 6);
    stamp(230, 600, 120, '#C8283A', true);
    if (kind === 'found_stamped') {   // the REAL railway stamp: a maroon square with a different emblem — they don't match
      g.save(); g.translate(540, 600); g.rotate(0.08); g.strokeStyle = '#6A1626'; g.fillStyle = '#6A1626'; g.lineWidth = 10; g.globalAlpha = 0.9;
      g.strokeRect(-120, -120, 240, 240); g.lineWidth = 4; g.strokeRect(-100, -100, 200, 200);
      g.font = '900 34px Arial'; g.fillText('RAILWAY', 0, -50); g.font = '900 26px Arial'; g.fillText('OFFICE', 0, 80);
      g.beginPath(); g.moveTo(-50, 30); g.lineTo(0, -20); g.lineTo(50, 30); g.closePath(); g.fill(); g.restore();
      g.strokeStyle = '#D02A30'; g.lineWidth = 12; g.beginPath(); g.ellipse(230, 600, 160, 150, 0, 0, 7); g.stroke();
    }
  }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; DOC[kind] = t; return t;
};
export const DocPage = ({kind, p = [0, 0, 0], r = [0, 0, 0], s = 1, curl = 0}) => {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(0.3, 0.4, 12, 1); const pa = g.attributes.position;
    for (let i = 0; i < pa.count; i++) { const x = pa.getX(i); pa.setZ(i, Math.sin((x / 0.3 + 0.5) * Math.PI) * 0.012 + curl * (x + 0.15) * (x + 0.15)); }
    g.computeVertexNormals(); return g;
  }, [curl]);
  return <mesh geometry={geo} position={p} rotation={r} scale={s}><meshStandardMaterial map={docTex(kind)} roughness={0.85} side={THREE.DoubleSide} /></mesh>;
};

// ---------------------------------------------------------------- the whole valley
// sky environment map: rails, glass and steel reflect a blue sky + a hot sun (without it 'metal' renders as flat grey/brown)
const SkyEnv = () => {
  const {gl, scene} = useThree();
  useMemo(() => {
    if (scene.userData.skyEnv) return;
    const es = new THREE.Scene();
    const cv = document.createElement('canvas'); cv.width = 16; cv.height = 256; const g = cv.getContext('2d');
    const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#1E4CB0'); gr.addColorStop(0.42, '#6EA2DE'); gr.addColorStop(0.5, '#E2EAF2');
    gr.addColorStop(0.52, '#A8724C'); gr.addColorStop(1, '#5A3A2A'); g.fillStyle = gr; g.fillRect(0, 0, 16, 256);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
    es.add(new THREE.Mesh(new THREE.SphereGeometry(10, 32, 16), new THREE.MeshBasicMaterial({map: t, side: THREE.BackSide})));
    const sun = new THREE.Mesh(new THREE.SphereGeometry(0.9, 16, 8), new THREE.MeshBasicMaterial({color: new THREE.Color(14, 12, 9)}));
    sun.position.set(-16, 12, 14).normalize().multiplyScalar(9); es.add(sun);
    const pm = new THREE.PMREMGenerator(gl); const rt = pm.fromScene(es, 0.02); pm.dispose();
    scene.environment = rt.texture; scene.environmentIntensity = 0.55; scene.userData.skyEnv = rt;
  }, [gl, scene]);
  return null;
};
export const ValleyLights = ({k = 1}) => (   // v9: warm low sun, purple-blue shadow fill (Ricks dual tone)
  <>
    <SkyEnv />
    <hemisphereLight args={['#9CB6FF', '#8A5638', 0.55 * k]} />
    <directionalLight position={[-16, 12, 14]} color="#FFC888" intensity={3.4 * k} castShadow
      shadow-mapSize-width={4096} shadow-mapSize-height={4096} shadow-camera-left={-34} shadow-camera-right={34} shadow-camera-top={34} shadow-camera-bottom={-34} shadow-camera-far={120} shadow-bias={-0.0004} shadow-normalBias={0.02} />
    <directionalLight position={[18, 6, -10]} color="#7C70FF" intensity={0.6 * k} />
  </>
);
export const Valley = ({children = null}) => (
  <group>
    <color attach="background" args={['#B4C6E2']} />
    <fog attach="fog" args={['#AFC2E2', 40, 170]} />
    <ValleyLights />
    <Sky /><Ridges /><Terrain /><Tufts /><Rocks /><Stream /><Forest /><Spire /><Road />
    <SignalPost p={[-10.5, PLAT, 1.9]} />
    {children}
  </group>
);
