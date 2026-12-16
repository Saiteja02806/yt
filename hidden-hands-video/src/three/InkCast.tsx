// @ts-nocheck
// INK CAST (17 Nov 2026): a new character kit built from the Ricks teardown (knowledge/visuals/ricks-character-teardown.md).
// Characters are 2D hand-drawn figures (thick ink, flat fills, light shading) drawn on a canvas from a spec + a pose,
// shown on an upright plane that turns to the camera inside our lit 3D sets. Not Toon4.
import * as THREE from 'three';
import React, {useMemo, useRef, useLayoutEffect} from 'react';
import {useFrame} from '@react-three/fiber';
import {AbsoluteFill, continueRender, delayRender} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {EffectComposer, Bloom, N8AO, Vignette} from '@react-three/postprocessing';
import {ToonCtx} from './toon3d';
import {EnvLight, LitWorld} from './materials4';

export const CW = 1024, CH = 2048;
const INK = '#1C1512';
const rad = (d) => (d * Math.PI) / 180;

// ---------- drawing helpers ----------
const squircle = (c, cx, cy, rx, ry, n = 2.8, topWide = 0) => {
  c.beginPath();
  for (let i = 0; i <= 120; i++) {
    const t = (i / 120) * Math.PI * 2;
    const ct = Math.cos(t), st = Math.sin(t);
    let x = Math.sign(ct) * Math.pow(Math.abs(ct), 2 / n) * rx;
    const y = Math.sign(st) * Math.pow(Math.abs(st), 2 / n) * ry;
    x *= st < 0 ? 1 + topWide * -st : 1 - topWide * 0.6 * st;
    i ? c.lineTo(cx + x, cy + y) : c.moveTo(cx + x, cy + y);
  }
  c.closePath();
};
const ink = (c, w) => {
  c.strokeStyle = INK;
  c.lineWidth = w * 1.3; // bolder face lines (Ricks)
  c.lineJoin = 'round';
  c.lineCap = 'round';
  c.stroke();
};
const fillInk = (c, col, w = 12) => {
  c.fillStyle = col;
  c.fill();
  ink(c, w);
};
const shadeOver = (c, x0, y0, x1, y1, a = 0.16) => {
  // soft shade on the right/bottom side (light from the upper left)
  const g = c.createLinearGradient(x0, y0, x1, y1);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(0.6, 'rgba(0,0,0,0)');
  g.addColorStop(1, `rgba(40,25,20,${a})`);
  c.fillStyle = g;
  c.fill();
};
const line = (c, pts, w, col = INK) => {
  c.beginPath();
  pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.strokeStyle = col;
  c.lineWidth = w;
  c.lineCap = 'round';
  c.lineJoin = 'round';
  c.stroke();
};
const ellipse = (c, x, y, rx, ry, rot = 0) => {
  c.beginPath();
  c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
};
const rrect = (c, x, y, w, h, r) => {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
};

// ---------- face ----------
const drawEye = (c, x, y, s, type, look = [0, 0]) => {
  if (type === 'ring') {
    ellipse(c, x, y, 46 * s, 50 * s);
    fillInk(c, '#FFFFFF', 10);
    ellipse(c, x + look[0] * 14 * s, y + look[1] * 14 * s, 14 * s, 16 * s);
    c.fillStyle = INK;
    c.fill();
  } else if (type === 'oval') {
    ellipse(c, x, y, 20 * s, 30 * s);
    c.fillStyle = INK;
    c.fill();
    ellipse(c, x - 6 * s, y - 11 * s, 6 * s, 7 * s);
    c.fillStyle = '#FFFFFF';
    c.fill();
  } else if (type === 'lid') {
    // half-closed: an oval cut by a flat lid line
    c.save();
    c.beginPath();
    c.rect(x - 40 * s, y - 4 * s, 80 * s, 60 * s);
    c.clip();
    ellipse(c, x, y, 20 * s, 28 * s);
    c.fillStyle = INK;
    c.fill();
    c.restore();
    line(c, [[x - 30 * s, y - 4 * s], [x + 30 * s, y - 6 * s]], 11 * s);
  } else if (type === 'closed') {
    c.beginPath();
    c.moveTo(x - 30 * s, y + 8 * s);
    c.quadraticCurveTo(x, y - 26 * s, x + 30 * s, y + 8 * s);
    ink(c, 11 * s);
  } else if (type === 'beady') {
    ellipse(c, x, y, 11 * s, 12 * s);
    c.fillStyle = INK;
    c.fill();
  } else if (type === 'big') {
    ellipse(c, x, y, 30 * s, 40 * s);
    c.fillStyle = INK;
    c.fill();
    ellipse(c, x - 9 * s, y - 14 * s, 10 * s, 11 * s);
    c.fillStyle = '#FFFFFF';
    c.fill();
    ellipse(c, x + 8 * s, y + 12 * s, 4 * s, 4 * s);
    c.fill();
  }
};
const drawBrow = (c, x, y, s, side, kind, mood) => {
  // side -1 left, +1 right; mood: 0 calm, 1 angry (inner end down), -1 worried (inner end up)
  const tilt = (mood || 0) * 16 * s;
  const w = kind === 'thick' ? 17 : kind === 'thin' ? 8 : kind === 'bushy' ? 24 : 13;
  const inner = [x - side * 30 * s, y + tilt], outer = [x + side * 32 * s, y - tilt * 0.4 - 4 * s];
  c.beginPath();
  c.moveTo(inner[0], inner[1]);
  c.quadraticCurveTo(x, y - (kind === 'arch' ? 22 : 10) * s, outer[0], outer[1]);
  ink(c, w * s);
};
const drawMouth = (c, x, y, s, kind) => {
  if (kind === 'grin' || kind === 'teeth') {
    // wide open grin with a row of top teeth (Ricks)
    const w = (kind === 'grin' ? 62 : 50) * s, h = (kind === 'grin' ? 32 : 22) * s;
    c.beginPath();
    c.moveTo(x - w, y - 6 * s);
    c.quadraticCurveTo(x, y + 6 * s, x + w, y - 6 * s);
    c.quadraticCurveTo(x + w * 0.7, y + h * 1.4, x, y + h * 1.25);
    c.quadraticCurveTo(x - w * 0.7, y + h * 1.4, x - w, y - 6 * s);
    c.closePath();
    fillInk(c, '#3A1612', 9 * s);
    c.save();
    c.clip();
    // one smooth band of upper teeth with a soft rounded lower edge
    c.fillStyle = '#FBF8F2';
    c.beginPath();
    c.moveTo(x - w, y - 12 * s);
    c.lineTo(x + w, y - 12 * s);
    c.lineTo(x + w, y + 2 * s);
    c.quadraticCurveTo(x, y + h * 0.5, x - w, y + 2 * s);
    c.closePath();
    c.fill();
    // the tongue
    c.fillStyle = '#C8605A';
    c.beginPath();
    c.ellipse(x, y + h * 1.15, w * 0.45, h * 0.35, 0, 0, Math.PI * 2);
    c.fill();
    c.restore();
    c.beginPath();
    c.moveTo(x - w, y - 6 * s);
    c.quadraticCurveTo(x + w * 0.7, y + h * 1.4, x, y + h * 1.25);
    ink(c, 0.1);
  } else if (kind === 'gritted') {
    rrect(c, x - 48 * s, y - 14 * s, 96 * s, 32 * s, 10 * s);
    fillInk(c, '#FFFFFF', 9 * s);
    line(c, [[x - 48 * s, y + 2 * s], [x + 48 * s, y + 2 * s]], 5 * s);
    for (let k = -2; k <= 2; k++) line(c, [[x + k * 19 * s, y - 14 * s], [x + k * 19 * s, y + 18 * s]], 4 * s);
  } else if (kind === 'o') {
    ellipse(c, x, y + 4 * s, 12 * s, 15 * s);
    fillInk(c, '#3A1612', 7 * s);
  } else if (kind === 'frown') {
    c.beginPath();
    c.moveTo(x - 28 * s, y + 10 * s);
    c.quadraticCurveTo(x, y - 14 * s, x + 28 * s, y + 10 * s);
    ink(c, 9 * s);
  } else if (kind === 'smirk') {
    c.beginPath();
    c.moveTo(x - 34 * s, y + 4 * s);
    c.quadraticCurveTo(x + 10 * s, y + 14 * s, x + 40 * s, y - 10 * s);
    ink(c, 9 * s);
  } else if (kind === 'buck') {
    c.beginPath();
    c.moveTo(x - 40 * s, y);
    c.quadraticCurveTo(x, y + 20 * s, x + 40 * s, y);
    ink(c, 9 * s);
    rrect(c, x - 18 * s, y + 4 * s, 36 * s, 22 * s, 4 * s);
    fillInk(c, '#FFFFFF', 5 * s);
    line(c, [[x, y + 6 * s], [x, y + 24 * s]], 3 * s);
  } else if (kind === 'pinched') {
    line(c, [[x - 14 * s, y], [x + 14 * s, y + 2 * s]], 8 * s);
  } else if (kind === 'wavy') {
    line(c, [[x - 34 * s, y + 4 * s], [x - 17 * s, y - 6 * s], [x, y + 4 * s], [x + 17 * s, y - 6 * s], [x + 34 * s, y + 4 * s]], 7 * s);
  } else if (kind !== 'none') {
    c.beginPath();
    c.moveTo(x - 30 * s, y);
    c.quadraticCurveTo(x, y + 12 * s, x + 30 * s, y);
    ink(c, 9 * s);
  }
};
const drawMoustache = (c, x, y, s, kind, col) => {
  if (!kind) return;
  c.fillStyle = col;
  if (kind === 'curly') {
    // handlebar with spiral ends
    [-1, 1].forEach((sd) => {
      c.beginPath();
      c.moveTo(x, y);
      c.bezierCurveTo(x + sd * 30 * s, y - 22 * s, x + sd * 76 * s, y - 8 * s, x + sd * 84 * s, y + 6 * s);
      c.bezierCurveTo(x + sd * 96 * s, y + 26 * s, x + sd * 70 * s, y + 34 * s, x + sd * 62 * s, y + 18 * s);
      c.bezierCurveTo(x + sd * 66 * s, y + 6 * s, x + sd * 56 * s, y + 4 * s, x + sd * 46 * s, y + 14 * s);
      c.bezierCurveTo(x + sd * 30 * s, y + 22 * s, x + sd * 10 * s, y + 16 * s, x, y + 12 * s);
      c.closePath();
      fillInk(c, col, 6 * s);
    });
  } else if (kind === 'walrus') {
    c.beginPath();
    c.moveTo(x - 70 * s, y + 26 * s);
    c.quadraticCurveTo(x - 60 * s, y - 16 * s, x, y - 10 * s);
    c.quadraticCurveTo(x + 60 * s, y - 16 * s, x + 70 * s, y + 26 * s);
    for (let k = 6; k > -6; k -= 2) c.quadraticCurveTo(x + (k - 1) * 11 * s, y + 34 * s, x + (k - 2) * 11 * s, y + 26 * s);
    c.closePath();
    fillInk(c, col, 6 * s);
  } else if (kind === 'waxed') {
    // thin waxed moustache: a slim band that tapers to long upturned points
    [-1, 1].forEach((sd) => {
      c.beginPath();
      // two thick halves with a notch under the nose, a flat lower edge, thin tips that turn sharply up
      c.moveTo(x + sd * 4 * s, y - 14 * s);
      c.bezierCurveTo(x + sd * 30 * s, y - 20 * s, x + sd * 54 * s, y - 10 * s, x + sd * 62 * s, y - 6 * s);
      c.bezierCurveTo(x + sd * 72 * s, y - 4 * s, x + sd * 78 * s, y - 16 * s, x + sd * 80 * s, y - 40 * s);
      c.bezierCurveTo(x + sd * 86 * s, y - 10 * s, x + sd * 74 * s, y + 6 * s, x + sd * 58 * s, y + 6 * s);
      c.bezierCurveTo(x + sd * 36 * s, y + 8 * s, x + sd * 14 * s, y + 8 * s, x + sd * 4 * s, y + 4 * s);
      c.closePath();
      fillInk(c, col, 5 * s);
    });
  } else if (kind === 'brush') {
    rrect(c, x - 44 * s, y - 10 * s, 88 * s, 22 * s, 10 * s);
    fillInk(c, col, 6 * s);
  }
};

// ---------- head: hair behind, squircle, face, hair front, hat ----------
const drawHead = (c, S, P, hx, hy, featuresOnly = false) => {
  // featuresOnly: draw only the face (eyes, brows, nose, mouth, moustache, beard...) for projection onto a 3D head
  const H = S.head;
  const rx = 290 * H.w, ry = 255 * H.h, s = 1.3 * (H.face || 1);
  const fx = (P.facing || 0) * rx * 0.22;
  // hair blobs at the sides (behind the head)
  if (!featuresOnly && S.hair && S.hair.sides)
    [-1, 1].forEach((sd) => {
      ellipse(c, hx + sd * rx * 0.92 - fx * 0.5, hy - ry * 0.18, rx * 0.2, ry * 0.42, sd * -0.25);
      fillInk(c, S.hair.color, 10);
    });
  if (!featuresOnly) {
    squircle(c, hx, hy, rx, ry, H.n || 2.8, H.topWide || 0);
    fillInk(c, S.skin || '#FBFAF7', 13);
    squircle(c, hx, hy, rx, ry, H.n || 2.8, H.topWide || 0);
    shadeOver(c, hx - rx, hy - ry, hx + rx, hy + ry, 0.14);
  }
  // fringe or top hair (in front, under the hat)
  if (!featuresOnly && S.hair && S.hair.fringe) {
    c.beginPath();
    c.moveTo(hx - rx * 0.86, hy - ry * 0.4);
    for (let k = 0; k <= 8; k++) c.lineTo(hx - rx * 0.86 + (k * rx * 1.72) / 8, hy - ry * (k % 2 ? 0.46 : 0.3));
    c.lineTo(hx + rx * 0.86, hy - ry * 0.8);
    c.lineTo(hx - rx * 0.86, hy - ry * 0.8);
    c.closePath();
    fillInk(c, S.hair.color, 9);
  }
  const F = S.face, E = P.expr || 'neutral';
  const ex = rx * 0.36 * (F.gap || 1), ey = hy + ry * (F.eyeY || -0.02);
  const eyeType = E === 'shocked' ? 'ring' : E === 'happy' ? 'closed' : E === 'angry' && F.eyes !== 'ring' ? 'oval' : F.eyes;
  const mood = E === 'angry' ? 1 : E === 'worried' || E === 'shocked' ? -1 : F.mood || 0;
  [-1, 1].forEach((sd) => drawEye(c, hx + fx + sd * ex, ey, s * (F.eyeSize || 1), eyeType, P.look || F.look || [0, 0]));
  if (F.glasses)
    [-1, 1].forEach((sd) => {
      ellipse(c, hx + fx + sd * ex, ey, 52 * s, 50 * s);
      ink(c, 9 * s);
      if (sd < 0) line(c, [[hx + fx - ex + 52 * s, ey - 6 * s], [hx + fx + ex - 52 * s, ey - 6 * s]], 8 * s);
    });
  if (F.bags) [-1, 1].forEach((sd) => line(c, [[hx + fx + sd * ex - 30 * s, ey + 44 * s], [hx + fx + sd * ex, ey + 54 * s], [hx + fx + sd * ex + 30 * s, ey + 44 * s]], 6 * s, 'rgba(28,21,18,0.6)'));
  if (F.brow !== 'none') [-1, 1].forEach((sd) => drawBrow(c, hx + fx + sd * ex, ey - (F.browY || 72) * s, s, sd, F.brow, mood));
  if (F.brow === 'mono') line(c, [[hx + fx - ex - 34 * s, ey - 70 * s], [hx + fx, ey - 62 * s], [hx + fx + ex + 34 * s, ey - 70 * s]], 18 * s);
  const my = hy + ry * (F.mouthY || 0.42);
  if (F.nose === 'hook') line(c, [[hx + fx + 4 * s, ey + 12 * s], [hx + fx + 22 * s, ey + 62 * s], [hx + fx - 2 * s, ey + 70 * s]], 9 * s);
  else if (F.nose === 'bulb') {
    // a simple drawn nose (not a ball): one soft hooked ink line and a small nostril, halfway between eyes and moustache
    const below = F.moustache ? my - 58 * s : my - 26 * s;
    const ny = ey + 0.55 * (below - ey);
    c.beginPath();
    c.moveTo(hx + fx + 2 * s, ny - 22 * s);
    c.quadraticCurveTo(hx + fx + 16 * s, ny + 2 * s, hx + fx + 10 * s, ny + 10 * s);
    c.quadraticCurveTo(hx + fx + 2 * s, ny + 15 * s, hx + fx - 8 * s, ny + 9 * s);
    ink(c, 6 * s);
    ellipse(c, hx + fx + 2 * s, ny + 6 * s, 3 * s, 2 * s);
    c.fillStyle = 'rgba(60,30,24,0.6)';
    c.fill();
  } else if (F.nose === 'dot') {
    ellipse(c, hx + fx, ey + 60 * s, 8 * s, 6 * s);
    c.fillStyle = INK;
    c.fill();
  }
  if (F.freckles)
    [-1, 1].forEach((sd) => [[0.5, 0.18], [0.58, 0.26], [0.66, 0.17], [0.55, 0.32]].forEach(([u, v]) => {
      ellipse(c, hx + fx + sd * rx * u, hy + ry * v, 6, 6);
      c.fillStyle = 'rgba(160,96,60,0.7)';
      c.fill();
    }));
  // short beard: a solid jaw shape clipped to the head, a rough hairy top edge, hair strokes, a lip opening
  const beardCol = F.beardColor || '#3A2E28';
  if (F.stubble) {
    const top = (x) => hy + ry * (0.3 + 0.12 * Math.cos(((x - hx - fx) / rx) * 1.3));
    c.save();
    squircle(c, hx, hy, rx, ry, H.n || 2.8, H.topWide || 0);
    c.clip();
    c.beginPath();
    c.moveTo(hx - rx * 1.1, top(hx - rx * 1.1));
    for (let k = 0; k <= 40; k++) {
      const x = hx - rx * 1.1 + (k / 40) * rx * 2.2;
      c.lineTo(x, top(x) + (k % 2 ? 9 : -6));
    }
    c.lineTo(hx + rx * 1.1, hy + ry * 1.3);
    c.lineTo(hx - rx * 1.1, hy + ry * 1.3);
    c.closePath();
    c.fillStyle = beardCol;
    c.fill();
    ink(c, 6);
    // hair strokes, lighter, following the jaw
    for (let k = 0; k < 46; k++) {
      const x = hx - rx * 0.9 + ((k * 53) % 100) / 100 * rx * 1.8;
      const y = top(x) + 24 + ((k * 37) % 100) / 100 * ry * 0.45;
      line(c, [[x, y], [x + 6, y + 18]], 4, 'rgba(255,240,225,0.22)');
    }
    c.restore();
    if (!featuresOnly) {
      squircle(c, hx, hy, rx, ry, H.n || 2.8, H.topWide || 0);
      ink(c, 13);
    }
    // the mouth opening in the beard
    ellipse(c, hx + fx, hy + ry * (F.mouthY || 0.42) + 2, 46 * s, 17 * s);
    fillInk(c, '#E9D6CC', 6 * s);
    line(c, [[hx + fx - 28 * s, hy + ry * (F.mouthY || 0.42) + 2], [hx + fx + 28 * s, hy + ry * (F.mouthY || 0.42) + 4]], 6 * s);
  }
  if (F.pointBeard) {
    const col = F.beardColor || '#A8A49C', my2 = hy + ry * (F.mouthY || 0.42);
    // the beard: from the jaw corners under the cheeks down to a point below the chin
    c.beginPath();
    // 'long': a full sage's beard (Leonardo): wider, starting higher on the cheeks, reaching the bottom of the head
    const bw = F.pointBeard === 'long' ? 0.66 : 0.4, top = F.pointBeard === 'long' ? 34 : 8, len = F.pointBeard === 'long' ? 170 : 118;
    c.moveTo(hx + fx - rx * bw, my2 - top * s);
    c.bezierCurveTo(hx + fx - rx * (bw + 0.04), my2 + 50 * s, hx + fx - 40 * s, my2 + len * 0.7 * s, hx + fx, my2 + len * s);
    c.bezierCurveTo(hx + fx + 40 * s, my2 + len * 0.7 * s, hx + fx + rx * (bw + 0.04), my2 + 50 * s, hx + fx + rx * bw, my2 - top * s);
    c.quadraticCurveTo(hx + fx, my2 + 26 * s, hx + fx - rx * bw, my2 - top * s);
    c.closePath();
    fillInk(c, col, 6 * s);
    for (let k = 0; k < 9; k++) {
      const x = hx + fx - 40 * s + k * 10 * s;
      line(c, [[x, my2 + 30 * s], [x + (x - hx - fx) * 0.2, my2 + 70 * s]], 3 * s, 'rgba(60,56,50,0.35)');
    }
    // the moustache: two halves drooping over the corners of the mouth
    [-1, 1].forEach((sd) => {
      c.beginPath();
      c.moveTo(hx + fx + sd * 4 * s, my2 - 30 * s);
      c.bezierCurveTo(hx + fx + sd * 34 * s, my2 - 38 * s, hx + fx + sd * 60 * s, my2 - 20 * s, hx + fx + sd * 66 * s, my2 + 8 * s);
      c.bezierCurveTo(hx + fx + sd * 44 * s, my2 - 6 * s, hx + fx + sd * 20 * s, my2 - 8 * s, hx + fx + sd * 4 * s, my2 - 12 * s);
      c.closePath();
      fillInk(c, col, 5 * s);
    });
  }
  if (F.scar) {
    line(c, [[hx + fx + rx * 0.52, hy - ry * 0.12], [hx + fx + rx * 0.66, hy + ry * 0.2]], 7, '#A0453A');
    [0.25, 0.5, 0.75].forEach((t) => {
      const px = hx + fx + rx * (0.52 + 0.14 * t), py = hy + ry * (-0.12 + 0.32 * t);
      line(c, [[px - 12, py + 4], [px + 12, py - 4]], 5, '#A0453A');
    });
  }
  if (F.blush) [-1, 1].forEach((sd) => {
    ellipse(c, hx + fx + sd * rx * 0.6, hy + ry * 0.24, 28, 16);
    c.fillStyle = 'rgba(240,120,110,0.35)';
    c.fill();
  });
  const mouth = E === 'happy' ? 'grin' : E === 'shocked' ? 'o' : E === 'angry' ? 'gritted' : E === 'worried' ? 'wavy' : F.mouth;
  drawMouth(c, hx + fx, my, s, mouth);
  drawMoustache(c, hx + fx, my - 34 * s, s, F.moustache, F.moustacheColor || '#3A2418');
  if (F.goatee) {
    c.beginPath();
    c.moveTo(hx + fx - 18 * s, my + 34 * s);
    c.lineTo(hx + fx + 18 * s, my + 34 * s);
    c.lineTo(hx + fx, my + 96 * s);
    c.closePath();
    fillInk(c, F.moustacheColor || '#3A2418', 5);
  }
  if (E === 'worried' || E === 'shocked') {
    // a sweat drop at the temple
    const x = hx + rx * 0.8, y = hy - ry * 0.36;
    c.beginPath();
    c.moveTo(x, y - 30);
    c.quadraticCurveTo(x + 20, y + 4, x, y + 14);
    c.quadraticCurveTo(x - 20, y + 4, x, y - 30);
    fillInk(c, '#8FD3F4', 6);
  }
  if (!featuresOnly) drawHat(c, S.hat, hx, hy, rx, ry);
};
export const drawFace = (c, S, P, hx, hy) => drawHead(c, S, P, hx, hy, true);

// ---------- hats (drawn) ----------
const drawHat = (c, hat, hx, hy, rx, ry) => {
  if (!hat) return;
  const top = hy - ry;
  if (hat.kind === 'hardhat') {
    // dome, a raised centre ridge, a brim all round, a shine
    c.beginPath();
    c.moveTo(hx - rx * 0.9, top + ry * 0.36);
    c.bezierCurveTo(hx - rx * 0.92, top - ry * 0.45, hx + rx * 0.92, top - ry * 0.45, hx + rx * 0.9, top + ry * 0.36);
    c.closePath();
    fillInk(c, hat.color, 12);
    rrect(c, hx - 20, top - ry * 0.26, 40, ry * 0.6, 14);
    fillInk(c, hat.color, 7);
    rrect(c, hx - rx * 1.06, top + ry * 0.3, rx * 2.12, ry * 0.15, 14);
    fillInk(c, hat.color, 11);
    c.beginPath();
    c.ellipse(hx - rx * 0.45, top - ry * 0.02, rx * 0.18, ry * 0.07, -0.5, 0, Math.PI * 2);
    c.fillStyle = 'rgba(255,255,255,0.55)';
    c.fill();
    if (hat.goggles)
      [-1, 1].forEach((sd) => {
        ellipse(c, hx + sd * rx * 0.3, top + ry * 0.2, rx * 0.16, rx * 0.16);
        fillInk(c, '#5A5048', 9);
        ellipse(c, hx + sd * rx * 0.3, top + ry * 0.2, rx * 0.1, rx * 0.1);
        fillInk(c, '#1E3A30', 6);
        ellipse(c, hx + sd * rx * 0.3 - 10, top + ry * 0.2 - 10, 7, 7);
        c.fillStyle = '#FFFFFF';
        c.fill();
      });
    if (hat.sticker) {
      rrect(c, hx + rx * 0.35, top + ry * 0.0, rx * 0.26, ry * 0.18, 6);
      fillInk(c, hat.sticker, 5);
    }
  } else if (hat.kind === 'peaked') {
    // police / railway peaked cap: a crown wider than the band, a band, a black peak, a badge
    c.beginPath();
    c.moveTo(hx - rx * 0.8, top + ry * 0.28);
    c.lineTo(hx - rx * 1.06, top - ry * 0.18);
    c.quadraticCurveTo(hx, top - ry * 0.38, hx + rx * 1.06, top - ry * 0.18);
    c.lineTo(hx + rx * 0.8, top + ry * 0.28);
    c.closePath();
    fillInk(c, hat.color, 12);
    rrect(c, hx - rx * 0.82, top + ry * 0.16, rx * 1.64, ry * 0.2, 8);
    fillInk(c, hat.band || '#121418', 9);
    c.beginPath();
    c.moveTo(hx - rx * 0.78, top + ry * 0.34);
    c.quadraticCurveTo(hx, top + ry * 0.62, hx + rx * 0.78, top + ry * 0.34);
    c.closePath();
    fillInk(c, '#121418', 9);
    c.beginPath();
    c.moveTo(hx, top - ry * 0.12);
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2 - Math.PI / 2;
      c.lineTo(hx + Math.cos(a) * 30, top + ry * 0.0 + Math.sin(a) * 30);
    }
    c.closePath();
    fillInk(c, hat.badge || '#D9DEE4', 5);
  } else if (hat.kind === 'beanie') {
    c.beginPath();
    c.moveTo(hx - rx * 0.92, top + ry * 0.4);
    c.bezierCurveTo(hx - rx * 0.96, top - ry * 0.6, hx + rx * 0.96, top - ry * 0.6, hx + rx * 0.92, top + ry * 0.4);
    c.closePath();
    fillInk(c, hat.color, 12);
    c.save();
    c.clip();
    c.strokeStyle = 'rgba(0,0,0,0.18)';
    c.lineWidth = 6;
    for (let x = hx - rx; x < hx + rx; x += 26) line(c, [[x, top - ry], [x, top + ry * 0.4]], 5, 'rgba(0,0,0,0.18)');
    c.restore();
    rrect(c, hx - rx * 0.97, top + ry * 0.18, rx * 1.94, ry * 0.3, 16);
    fillInk(c, hat.color, 11);
    ellipse(c, hx, top - ry * 0.42, rx * 0.2, rx * 0.2);
    fillInk(c, hat.pom || '#F4F1E8', 10);
  }
};

// ---------- garments (drawn on the torso shape) ----------
export const torsoPath = (c, cx, y0, w, h, belly = 0) => {
  c.beginPath();
  c.moveTo(cx - w * 0.42, y0);
  c.quadraticCurveTo(cx - w * 0.52 - belly, y0 + h * 0.5, cx - w * 0.48 - belly * 0.5, y0 + h * 0.92);
  c.quadraticCurveTo(cx, y0 + h * 1.04, cx + w * 0.48 + belly * 0.5, y0 + h * 0.92);
  c.quadraticCurveTo(cx + w * 0.52 + belly, y0 + h * 0.5, cx + w * 0.42, y0);
  c.quadraticCurveTo(cx, y0 - h * 0.05, cx - w * 0.42, y0);
  c.closePath();
};
const reflective = (c, x, y, w, h) => {
  c.fillStyle = '#D5D9DE';
  c.fillRect(x, y, w, h);
  c.fillStyle = 'rgba(255,255,255,0.6)';
  c.fillRect(x, y + 2, w, h * 0.3);
  c.strokeStyle = INK;
  c.lineWidth = 3;
  c.strokeRect(x, y, w, h);
};
export const drawGarment = (c, S, cx, y0, w, h) => {
  const G = S.outfit, belly = G.belly || 0;
  torsoPath(c, cx, y0, w, h, belly);
  c.fillStyle = G.base;
  c.fill();
  c.save();
  torsoPath(c, cx, y0, w, h, belly);
  c.clip();
  const L = cx - w * 0.6, R = cx + w * 0.6, B = y0 + h * 1.05;
  // base patterns
  if (G.pattern === 'check') {
    c.strokeStyle = G.patternColor || 'rgba(0,0,0,0.25)';
    c.lineWidth = 10;
    for (let x = L; x < R; x += 46) line(c, [[x, y0], [x, B]], 9, G.patternColor);
    for (let y = y0; y < B; y += 46) line(c, [[L, y], [R, y]], 9, G.patternColor);
  } else if (G.pattern === 'stripes') {
    for (let x = L; x < R; x += 34) line(c, [[x, y0], [x, B]], 12, G.patternColor);
  }
  // layer: open vest (hi-vis), jacket, overall bib
  if (G.vest) {
    const V = G.vest;
    c.fillStyle = V.color;
    c.fillRect(L, y0, cx - 34 - L, B - y0);
    c.fillRect(cx + 34, y0, R - cx - 34, B - y0);
    reflective(c, L, y0 + h * 0.48, cx - 34 - L, 22);
    reflective(c, cx + 34, y0 + h * 0.48, R - cx - 34, 22);
    reflective(c, L, y0 + h * 0.72, cx - 34 - L, 22);
    reflective(c, cx + 34, y0 + h * 0.72, R - cx - 34, 22);
    reflective(c, cx - w * 0.3, y0, 20, h * 0.48);
    reflective(c, cx + w * 0.3 - 20, y0, 20, h * 0.48);
    line(c, [[cx - 34, y0], [cx - 34, B]], 8);
    line(c, [[cx + 34, y0], [cx + 34, B]], 8);
    if (V.text) {
      c.fillStyle = INK;
      c.font = 'bold 40px Arial';
      c.textAlign = 'center';
      c.fillText(V.text, cx + w * 0.3, y0 + h * 0.4);
    }
  }
  if (G.jacket) {
    const J = G.jacket;
    c.fillStyle = J.color;
    c.fillRect(L, y0, R - L, B - y0);
    // shirt V and tie
    c.beginPath();
    c.moveTo(cx - 70, y0 - 4);
    c.lineTo(cx, y0 + h * 0.3);
    c.lineTo(cx + 70, y0 - 4);
    c.closePath();
    fillInk(c, J.shirt || '#E9EEF4', 8);
    if (J.tie) {
      c.beginPath();
      c.moveTo(cx - 12, y0 + 6);
      c.lineTo(cx + 12, y0 + 6);
      c.lineTo(cx + 16, y0 + h * 0.3);
      c.lineTo(cx, y0 + h * 0.34);
      c.lineTo(cx - 16, y0 + h * 0.3);
      c.closePath();
      fillInk(c, J.tie, 6);
    }
    line(c, [[cx, y0 + h * 0.3], [cx, B]], 8);
    if (J.piping) {
      line(c, [[cx - 12, y0 + h * 0.3], [cx - 12, B]], 6, J.piping);
      line(c, [[L, y0 + h * 0.92], [R, y0 + h * 0.92]], 6, J.piping);
    }
    (J.buttons || []).forEach((by) => {
      ellipse(c, cx + 22, y0 + h * by, 11, 11);
      fillInk(c, J.buttonColor || '#C9A24A', 4);
    });
    if (J.band) {
      c.fillStyle = J.band;
      c.fillRect(L, y0 + h * 0.5, R - L, 26);
      reflective(c, L, y0 + h * 0.5 + 26, R - L, 12);
    }
    if (J.patch) {
      rrect(c, cx + w * 0.08, y0 + h * 0.22, w * 0.34, 40, 6);
      fillInk(c, '#F4F1E8', 4);
      c.fillStyle = J.color;
      c.font = 'bold 26px Arial';
      c.textAlign = 'center';
      c.fillText(J.patch, cx + w * 0.25, y0 + h * 0.22 + 30);
    }
    // breast pocket flaps
    rrect(c, cx - w * 0.38, y0 + h * 0.24, w * 0.22, 18, 4);
    fillInk(c, 'rgba(0,0,0,0.18)', 4);
    if (J.belt) {
      c.fillStyle = '#18181C';
      c.fillRect(L, y0 + h * 0.84, R - L, 28);
      rrect(c, cx - 24, y0 + h * 0.84 - 2, 48, 32, 5);
      fillInk(c, '#C9CED6', 4);
    }
  }
  if (G.bib) {
    const Bb = G.bib;
    c.fillStyle = Bb.color;
    c.fillRect(L, y0 + h * 0.55, R - L, B - y0);
    rrect(c, cx - w * 0.3, y0 + h * 0.12, w * 0.6, h * 0.5, 10);
    fillInk(c, Bb.color, 8);
    [-1, 1].forEach((sd) => {
      c.fillStyle = Bb.color;
      c.fillRect(cx + sd * w * 0.24 - 16, y0 - 4, 32, h * 0.18);
      line(c, [[cx + sd * w * 0.24 - 16, y0], [cx + sd * w * 0.24 - 16, y0 + h * 0.14]], 5);
      line(c, [[cx + sd * w * 0.24 + 16, y0], [cx + sd * w * 0.24 + 16, y0 + h * 0.14]], 5);
      ellipse(c, cx + sd * w * 0.24, y0 + h * 0.16, 13, 13);
      fillInk(c, '#C9A24A', 4);
    });
    rrect(c, cx - w * 0.14, y0 + h * 0.24, w * 0.28, h * 0.16, 6);
    fillInk(c, 'rgba(0,0,0,0.12)', 5);
    c.setLineDash([10, 8]);
    line(c, [[L, y0 + h * 0.58], [R, y0 + h * 0.58]], 4, '#E8A23A');
    c.setLineDash([]);
    line(c, [[L, y0 + h * 0.55], [R, y0 + h * 0.55]], 7);
  }
  if (G.apron) {
    // leather welding apron over everything, from the chest down
    rrect(c, cx - w * 0.36, y0 + h * 0.1, w * 0.72, h, 30);
    fillInk(c, G.apron, 9);
    c.save();
    c.clip();
    for (let i = 0; i < 14; i++) line(c, [[cx - w * 0.3 + ((i * 41) % (w * 0.6)), y0 + h * (0.2 + ((i * 17) % 60) / 100)], [cx - w * 0.3 + ((i * 41) % (w * 0.6)) + 12, y0 + h * (0.26 + ((i * 17) % 60) / 100)]], 4, 'rgba(30,18,10,0.35)');
    c.restore();
    line(c, [[cx - w * 0.36, y0 + h * 0.12], [cx - w * 0.2, y0 - 6]], 9);
    line(c, [[cx + w * 0.36, y0 + h * 0.12], [cx + w * 0.2, y0 - 6]], 9);
  }
  // neckerchief / collar
  if (G.scarf) {
    c.beginPath();
    c.moveTo(cx - 80, y0 - 6);
    c.lineTo(cx + 80, y0 - 6);
    c.lineTo(cx, y0 + 74);
    c.closePath();
    fillInk(c, G.scarf, 8);
    for (let i = 0; i < 9; i++) {
      ellipse(c, cx - 50 + (i % 3) * 50, y0 + 10 + Math.floor(i / 3) * 18, 6, 6);
      c.fillStyle = '#FFFFFF';
      c.fill();
    }
  }
  // drawn folds: a few ink strokes near the sides and hem
  [[-0.36, 0.62], [-0.3, 0.8], [0.34, 0.66], [0.28, 0.84]].forEach(([u, v]) =>
    line(c, [[cx + w * u, y0 + h * v], [cx + w * (u + 0.04), y0 + h * (v + 0.09)]], 5, 'rgba(28,21,18,0.55)')
  );
  torsoPath(c, cx, y0, w, h, belly);
  shadeOver(c, cx - w * 0.6, y0, cx + w * 0.6, y0 + h, 0.2);
  c.restore();
  torsoPath(c, cx, y0, w, h, belly);
  ink(c, 12);
};

// ---------- props (drawn) ----------
export const drawProp = (c, kind, x, y, ang = 0) => {
  c.save();
  c.translate(x, y);
  c.rotate(rad(ang));
  if (kind === 'clipboard') {
    rrect(c, -70, -160, 140, 190, 10);
    fillInk(c, '#A87A48', 8);
    rrect(c, -56, -138, 112, 152, 4);
    fillInk(c, '#F6F2E6', 5);
    for (let k = 0; k < 6; k++) line(c, [[-42, -110 + k * 20], [38 - (k % 3) * 18, -110 + k * 20]], 5, 'rgba(40,40,48,0.6)');
    ellipse(c, 24, -2, 22, 22);
    ink(c, 5);
    c.strokeStyle = '#C8323A';
    rrect(c, -30, -176, 60, 28, 6);
    fillInk(c, '#C9CED6', 6);
  } else if (kind === 'torch') {
    rrect(c, -14, -40, 28, 120, 10);
    fillInk(c, '#B88A3A', 7);
    line(c, [[0, -40], [24, -110]], 10, '#C9A24A');
    line(c, [[0, -40], [24, -110]], 3, INK);
    c.beginPath();
    c.moveTo(24, -112);
    c.quadraticCurveTo(54, -150, 34, -190);
    c.quadraticCurveTo(14, -150, 24, -112);
    fillInk(c, '#9AD8FF', 4);
    line(c, [[-6, 80], [-30, 160]], 10, '#C8323A');
    line(c, [[6, 80], [-10, 160]], 10, '#2F64B5');
  } else if (kind === 'rail') {
    rrect(c, -14, -220, 28, 300, 6);
    fillInk(c, '#6E5A4A', 7);
  } else if (kind === 'cash') {
    // a thin fan of plain banknotes (no real currency design)
    for (let k = 0; k < 5; k++) {
      c.save();
      c.rotate(rad(-24 + k * 12));
      rrect(c, -40, -160, 80, 160, 6);
      fillInk(c, k % 2 ? '#B9C89A' : '#CAD6AA', 5);
      ellipse(c, 0, -86, 18, 26);
      ink(c, 4);
      c.restore();
    }
  } else if (kind === 'phone') {
    // desk-phone handset with a coiled cord
    rrect(c, -24, -170, 48, 190, 20);
    fillInk(c, '#3A3A40', 7);
    for (let k = 0; k < 9; k++) {
      ellipse(c, 8 + k * 3, 40 + k * 15, 14, 6);
      ink(c, 4);
    }
  } else if (kind === 'papers') {
    // the "contract": a sheet with typed lines and a red round stamp
    rrect(c, -74, -200, 148, 200, 6);
    fillInk(c, '#F6F2E6', 6);
    for (let k = 0; k < 7; k++) line(c, [[-54, -172 + k * 18], [44 - (k % 3) * 22, -172 + k * 18]], 5, 'rgba(40,40,48,0.55)');
    c.beginPath();
    c.arc(30, -42, 26, 0, Math.PI * 2);
    c.strokeStyle = '#C8323A';
    c.lineWidth = 7;
    c.stroke();
  }
  c.restore();
};

// ---------- the whole figure ----------
// pose: {armL:[shoulderDeg, elbowDeg], armR, walk (radians or null), lean (deg), tilt (deg), facing (-1..1), expr, look, propR, propL}
export const drawInk = (c, S, P) => {
  c.clearRect(0, 0, CW, CH);
  const bw = S.body.w || 1, bh = S.body.h || 1, lh = S.body.leg || 1;
  const ground = CH - 40;
  const legLen = 500 * lh;
  const hipY = ground - legLen;
  const tw = 380 * bw, th = 440 * bh;
  const ty0 = hipY - th * 0.92;
  const cx = CW / 2;
  // legs: thick ink strokes, small dark shoes
  const step = P.walk == null ? 0 : Math.sin(P.walk);
  [-1, 1].forEach((sd) => {
    const hx = cx + sd * tw * 0.18, sw = sd * step * 60;
    line(c, [[hx, hipY - 20], [hx + sw, ground - 30]], 27);
    ellipse(c, hx + sw + sd * 16, ground - 24, 54, 27);
    fillInk(c, S.shoes || '#2A1E18', 8);
  });
  c.save();
  c.translate(cx, hipY);
  c.rotate(rad(P.lean || 0));
  c.translate(-cx, -hipY);
  // arms behind the body? no: Ricks arms sit in front, drawn after the torso
  drawGarment(c, S, cx, ty0, tw, th);
  const hands = {};
  [['L', -1], ['R', 1]].forEach(([k, sd]) => {
    const a = P['arm' + k] || [12, 6];
    const sx = cx + sd * tw * 0.44, sy = ty0 + th * 0.16;
    const u = 200 * (S.body.arm || 1), l = 185 * (S.body.arm || 1);
    const ex = sx + sd * Math.sin(rad(a[0])) * u, ey = sy + Math.cos(rad(a[0])) * u;
    const hx = ex + sd * Math.sin(rad(a[0] + a[1])) * l, hy = ey + Math.cos(rad(a[0] + a[1])) * l;
    line(c, [[sx, sy], [ex, ey], [hx, hy]], 26);
    hands[k] = [hx, hy];
    const prop = P['prop' + k];
    if (prop) drawProp(c, prop.kind, hx, hy, prop.ang || 0);
    ellipse(c, hx, hy, 31, 31);
    fillInk(c, S.hands || INK, 6);
  });
  // head on top of the torso, with tilt
  const hy = ty0 - 255 * S.head.h * 0.84;
  c.save();
  c.translate(cx, ty0);
  c.rotate(rad(P.tilt || 0));
  c.translate(-cx, -ty0);
  drawHead(c, S, P, cx + (P.facing || 0) * 10, hy);
  c.restore();
  c.restore();
  return {hands, headY: hy};
};

// ---------- the 3D figure: a plane that turns to the camera (upright), with a soft contact shadow ----------
export const InkPerson = ({spec, pose = {}, position = [0, 0, 0], height = 4.8, shadow = true}) => {
  const canvas = useMemo(() => {
    const cv = document.createElement('canvas');
    cv.width = CW;
    cv.height = CH;
    return cv;
  }, []);
  const tex = useMemo(() => {
    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }, [canvas]);
  const key = JSON.stringify(pose);
  useLayoutEffect(() => {
    drawInk(canvas.getContext('2d'), spec, pose);
    tex.needsUpdate = true;
  }, [key, spec]);
  const ref = useRef();
  useFrame(({camera}) => {
    const g = ref.current;
    if (!g) return;
    const dx = camera.position.x - g.position.x, dz = camera.position.z - g.position.z;
    g.rotation.y = Math.atan2(dx, dz);
  });
  const w = (height * CW) / CH;
  return (
    <group position={position}>
      <group ref={ref}>
        <mesh position={[0, height / 2, 0]}>
          <planeGeometry args={[w, height]} />
          <meshBasicMaterial map={tex} transparent alphaTest={0.4} side={THREE.DoubleSide} toneMapped={false} />
        </mesh>
      </group>
      {shadow && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
          <circleGeometry args={[w * 0.32, 32]} />
          <meshBasicMaterial color="#000000" transparent opacity={0.28} depthWrite={false} />
        </mesh>
      )}
    </group>
  );
};

// ---------- the bridge cast, redesigned from scratch ----------
export const INK_BRIDGE = {
  // the schemer: wide flat head, smug half-lids, curly handlebar moustache, big grin; orange hi-vis vest over a
  // brown check flannel shirt; white helmet with a sticker; clipboard
  foreman: {
    head: {w: 1.12, h: 0.9, n: 3.2, topWide: 0.06, face: 1.05},
    face: {eyes: 'lid', brow: 'thick', mouth: 'grin', moustache: 'curly', moustacheColor: '#4A2A16', mood: 0.3},
    hair: {color: '#4A2E1C', sides: true},
    hat: {kind: 'hardhat', color: '#F4F2EA', sticker: '#2F7A3C'},
    outfit: {base: '#7A4A2A', pattern: 'check', patternColor: 'rgba(30,14,6,0.35)', vest: {color: '#F26B1D'}, belly: 14},
    body: {w: 1.05, h: 0.95, leg: 0.92},
  },
  // the hard man: tall egg head, angry oval eyes, stubble, a scar; leather welding apron over a grey shirt;
  // yellow helmet with welding goggles; cutting torch
  torchman: {
    head: {w: 0.88, h: 1.1, n: 2.3, face: 0.95},
    face: {eyes: 'oval', brow: 'thick', mouth: 'none', mood: 1, stubble: true, scar: true, gap: 0.95},
    hair: {color: '#1E1A16', sides: true},
    hat: {kind: 'hardhat', color: '#F2C230', goggles: true},
    outfit: {base: '#6A7480', apron: '#7A4A26'},
    body: {w: 0.82, h: 1.1, leg: 1.12, arm: 1.05},
  },
  // the big gentle one: huge round head, small ring eyes looking up, buck teeth, freckles; knitted beanie with a
  // pom-pom; denim bib overalls over a red-and-white striped shirt
  lifter: {
    head: {w: 1.2, h: 1.08, n: 2.1, face: 0.9},
    face: {eyes: 'ring', eyeSize: 0.8, look: [0, -0.5], brow: 'mono', mouth: 'buck', freckles: true, gap: 1.15},
    hair: {color: '#6B3A1E', sides: true},
    hat: {kind: 'beanie', color: '#2F7A6E', pom: '#F2C230'},
    outfit: {base: '#C8323A', pattern: 'stripes', patternColor: 'rgba(255,255,255,0.75)', bib: {color: '#3B5D9A'}, belly: 24},
    body: {w: 1.3, h: 1.0, leg: 0.84, arm: 1.1},
  },
  // the tired old cop: squat rounded head, sleepy lids behind round glasses, eye bags, grey walrus moustache;
  // navy POLICIE jacket with a yellow band, duty belt, belly
  officer1: {
    head: {w: 1.05, h: 0.92, n: 3.0, face: 1.0},
    face: {eyes: 'lid', glasses: true, bags: true, brow: 'thin', mouth: 'frown', moustache: 'walrus', moustacheColor: '#9A948C', nose: 'bulb'},
    hair: {color: '#9A948C', sides: true},
    hat: {kind: 'peaked', color: '#1E2A44', band: '#121418'},
    outfit: {base: '#1E2A44', jacket: {color: '#1E2A44', shirt: '#9EC3E6', tie: '#121418', band: '#D8E24A', patch: 'POLICIE', belt: true}, belly: 36},
    body: {w: 1.08, h: 1.0, leg: 0.88},
  },
  // the eager rookie: young, big shiny eyes, raised brows, small "o"; neon-yellow police vest over navy
  officer2: {
    head: {w: 0.96, h: 1.0, n: 2.4, face: 1.0},
    face: {eyes: 'big', brow: 'arch', mouth: 'o', blush: true, mood: -0.4},
    hair: {color: '#3A2418', sides: true, fringe: true},
    hat: {kind: 'peaked', color: '#1E2A44', band: '#121418'},
    outfit: {base: '#1E2A44', vest: {color: '#D8E24A', text: 'POLICIE'}},
    body: {w: 0.86, h: 0.96, leg: 1.14},
  },
  // the fussy railway inspector: tall narrow head, beady eyes, a long hooked nose, pinched mouth, pointed goatee;
  // dark-blue tunic with red piping, brass buttons, red tie; cap with a red band
  inspector: {
    head: {w: 0.86, h: 1.08, n: 2.6, topWide: 0.04, face: 1.0},
    face: {eyes: 'beady', eyeSize: 1.4, gap: 0.82, brow: 'thin', mouth: 'pinched', nose: 'hook', goatee: true, moustacheColor: '#3A2A1E'},
    hair: {color: '#3A2A1E', sides: true},
    hat: {kind: 'peaked', color: '#22305A', band: '#C8323A', badge: '#C9A24A'},
    outfit: {base: '#22305A', jacket: {color: '#22305A', shirt: '#F2EFE8', tie: '#C8323A', piping: '#C8323A', buttons: [0.42, 0.58, 0.74]}},
    body: {w: 0.88, h: 1.06, leg: 1.04},
  },
};

// ---------- cast sheets ----------

const SHEET = [
  ['foreman', 'The foreman', {expr: 'neutral', armL: [28, 40], armR: [40, -70], propR: {kind: 'clipboard', ang: -8}}],
  ['torchman', 'The torch man', {expr: 'neutral', armL: [10, 4], armR: [30, -80], propR: {kind: 'torch', ang: 10}}],
  ['lifter', 'The lifter', {expr: 'neutral', armL: [22, 30], armR: [22, 30]}],
  ['officer1', 'Officer 1', {expr: 'neutral', armL: [14, 8], armR: [40, -95]}],
  ['officer2', 'Officer 2', {expr: 'neutral', armL: [10, 4], armR: [10, 4]}],
  ['inspector', 'Railway inspector', {expr: 'neutral', armL: [12, 6], armR: [12, 6]}],
];
const Drawn = ({spec, pose, w}) => {
  const ref = useRef();
  const [h] = React.useState(() => delayRender('ink'));
  useLayoutEffect(() => {
    drawInk(ref.current.getContext('2d'), spec, pose);
    continueRender(h);
  }, []);
  return (
    <div style={{width: w, height: w * 1.62, overflow: 'hidden'}}>
      <canvas ref={ref} width={CW} height={CH} style={{width: w, height: w * 2, marginTop: -w * 0.38}} />
    </div>
  );
};
// view 'drawn' = flat sheet; 'expr' = the foreman's expressions
export const CastInk = ({view = 'drawn'}) => {
  if (view === 'expr') {
    const E = ['neutral', 'happy', 'angry', 'worried', 'shocked'];
    return (
      <AbsoluteFill style={{background: '#E9E2D4', flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-around', padding: '0 20px 30px'}}>
        {['foreman', 'officer1'].flatMap((k) => E.map((e) => <div key={k + e} style={{width: 180}}><Drawn spec={INK_BRIDGE[k]} pose={{expr: e}} w={180} /></div>))}
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{background: 'linear-gradient(#E9E2D4, #D9CFBC)', flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-around', padding: '0 40px 90px'}}>
      {SHEET.map(([k, label, pose]) => (
        <div key={k} style={{width: 290, textAlign: 'center'}}>
          <Drawn spec={INK_BRIDGE[k]} pose={pose} w={290} />
          <div style={{fontFamily: 'Arial', fontWeight: 700, fontSize: 28, color: '#1A1A1A', marginTop: 6}}>{label}</div>
        </div>
      ))}
    </AbsoluteFill>
  );
};
// the same cast standing in a lit 3D set (proof that drawn people sit in our worlds)
const Gate3 = () => {
  const [h] = React.useState(() => delayRender('ink3d'));
  const n = useRef(0);
  useFrame(() => {
    n.current += 1;
    if (n.current === 6) continueRender(h);
  });
  return null;
};
const Cam3 = () => {
  const {camera} = useThree();
  useLayoutEffect(() => {
    camera.position.set(2, 4.2, 17);
    camera.fov = 34;
    camera.lookAt(0, 2.6, 0);
    camera.updateProjectionMatrix();
  });
  return null;
};
export const CastInk3D = () => (
  <AbsoluteFill style={{background: '#000'}}>
    <ThreeCanvas width={1920} height={1080} shadows gl={{antialias: true, preserveDrawingBuffer: true}} dpr={1.25}>
      <Gate3 />
      <Cam3 />
      <EnvLight intensity={0.4} />
      <color attach="background" args={['#9FB8D2']} />
      <hemisphereLight args={['#E8EEF6', '#6A5A4A', 1.0]} />
      <directionalLight position={[-8, 14, 10]} intensity={2.2} color="#FFF0DC" castShadow />
      <ToonCtx.Provider value={false}>
        <LitWorld>
          <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[80, 40]} />
            <meshStandardMaterial color="#8A7A62" roughness={0.95} />
          </mesh>
          {/* a rusty riveted girder and a few sleepers behind them: the bridge site */}
          <mesh position={[0, 3.2, -5]}>
            <boxGeometry args={[30, 0.9, 0.5]} />
            <meshStandardMaterial color="#7A4A32" roughness={0.8} metalness={0.3} />
          </mesh>
          {Array.from({length: 12}).map((_, i) => (
            <mesh key={i} position={[-13 + i * 2.4, 1.6, -5]}>
              <boxGeometry args={[0.3, 3.2, 0.4]} />
              <meshStandardMaterial color="#6E4430" roughness={0.8} metalness={0.3} />
            </mesh>
          ))}
          {Array.from({length: 10}).map((_, i) => (
            <mesh key={'s' + i} position={[-10 + i * 2.2, 0.08, 2.5]} receiveShadow>
              <boxGeometry args={[0.5, 0.16, 3]} />
              <meshStandardMaterial color="#5A4636" roughness={0.95} />
            </mesh>
          ))}
        </LitWorld>
      </ToonCtx.Provider>
      {SHEET.map(([k, , pose], i) => (
        <InkPerson key={k} spec={INK_BRIDGE[k]} pose={pose} position={[(i - 2.5) * 2.7, 0, (i % 2) * 0.8]} height={4.8} />
      ))}
      <EffectComposer multisampling={0}>
        <N8AO aoRadius={1.1} intensity={2.5} distanceFalloff={0.6} halfRes quality="high" />
        <Bloom intensity={0.3} luminanceThreshold={0.92} mipmapBlur />
        <Vignette offset={0.3} darkness={0.35} />
      </EffectComposer>
    </ThreeCanvas>
  </AbsoluteFill>
);
