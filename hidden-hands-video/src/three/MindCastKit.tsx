// @ts-nocheck
/**
 * Mind / Wellness / Future-Self / Manifestation — 7-Character True-Ricks 360° Three.js Cast Kit
 * Built directly on RicksThreeKit.tsx (plump D=0.88W pillow heads, warm peach-ivory Ricks toon shader,
 * 360° seamless hair + modern everyday 360° outfits, thick #2D1E28 plum outlines, IK wire-noodle limbs).
 */
import * as THREE from 'three';
import React, {useMemo} from 'react';
import {
  PLUM_HEX, PLUM_BASIC, RicksInked, ricksToonMat,
  makeRicksHeadGeo, makeRicksBeanGeo, paintHair360Tex, bodyHalfW,
} from './RicksThreeKit';

const _texCache = {};
const makeCanvasTex = (key, w, h, drawFn, repeatX = false) => {
  if (_texCache[key]) return _texCache[key];
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  const ctx = cv.getContext('2d');
  drawFn(ctx, w, h);
  const tx = new THREE.CanvasTexture(cv);
  tx.colorSpace = THREE.SRGBColorSpace;
  tx.anisotropy = 8;
  if (repeatX) { tx.wrapS = THREE.RepeatWrapping; tx.wrapT = THREE.ClampToEdgeWrapping; }
  tx.needsUpdate = true;
  _texCache[key] = tx;
  return tx;
};

const drawSmoothCurve = (ctx, pts, closed = false) => {
  if (pts.length < 2) return;
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length - 1; i++) {
    const mx = (pts[i][0] + pts[i + 1][0]) * 0.5;
    const my = (pts[i][1] + pts[i + 1][1]) * 0.5;
    ctx.quadraticCurveTo(pts[i][0], pts[i][1], mx, my);
  }
  const last = pts[pts.length - 1];
  ctx.lineTo(last[0], last[1]);
  if (closed) ctx.closePath();
};

/** Front Facial Expression Texture (adds tired 2 AM bags & properly-placed temple frustration vein below hairline!) */
export const paintMindFaceTex = (roleKey, exprKey, roleSpec, exprSpec) =>
  makeCanvasTex(`mface_${roleKey}_${exprKey}`, 1024, 1024, (ctx, S) => {
    const P = (x, y) => [(x + 1) * 0.5 * S, (1 - (y + 1) * 0.5) * S];
    const px = (v) => v * 0.5 * S;
    const EX = 0.28, EY = -0.02, BY = 0.22, MY = -0.34;

    const oval = (x, y, rx, ry, col) => {
      const [cx, cy] = P(x, y);
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.ellipse(cx, cy, px(rx), px(ry), 0, 0, Math.PI * 2); ctx.fill();
    };
    const stroke = (pts, w, col = PLUM_HEX) => {
      ctx.strokeStyle = col; ctx.lineWidth = px(w); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      drawSmoothCurve(ctx, pts.map(([x, y]) => P(x, y)));
      ctx.stroke();
    };
    const arcPts = (cx, cy, rx, ry, a0, a1, n = 14) =>
      Array.from({length: n + 1}, (_, k) => {
        const a = (a0 + (a1 - a0) * k / n) * Math.PI / 180;
        return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)];
      });

    // Soft cheek blush
    if (exprSpec.blush || roleSpec.blush) {
      [-1, 1].forEach((sx) => {
        const [cx, cy] = P(sx * 0.46, -0.20);
        const gr = ctx.createRadialGradient(cx, cy, 2, cx, cy, px(0.14));
        gr.addColorStop(0, 'rgba(242,140,148,0.48)');
        gr.addColorStop(1, 'rgba(242,140,148,0)');
        ctx.fillStyle = gr;
        ctx.beginPath(); ctx.arc(cx, cy, px(0.14), 0, Math.PI * 2); ctx.fill();
      });
    }

    // Eyes
    const look = exprSpec.look || 0;
    const ek = exprSpec.eyes || 'dot';
    [-1, 1].forEach((sx) => {
      const x = sx * EX + look;
      if (ek === 'dot') oval(x, EY, 0.088, 0.125, PLUM_HEX);
      else if (ek === 'small') oval(x, EY, 0.062, 0.092, PLUM_HEX);
      else if (ek === 'sleepy') {
        ctx.save();
        ctx.beginPath();
        const [cx, cy] = P(x, EY + 0.02);
        ctx.rect(cx - px(0.24), cy, px(0.48), px(0.32));
        ctx.clip();
        oval(x, EY - 0.012, 0.092, 0.115, PLUM_HEX);
        ctx.restore();
        stroke([[x - 0.145, EY + 0.022], [x, EY + 0.032], [x + 0.145, EY + 0.018]], 0.056);
      } else if (ek === 'happy') {
        stroke(arcPts(x, EY - 0.055, 0.125, 0.115, 165, 15), 0.064);
      } else if (ek === 'ring') {
        oval(x, EY, 0.165, 0.170, PLUM_HEX);
        oval(x, EY, 0.118, 0.124, '#FCF9F4');
        oval(x + look * 0.4, EY, 0.054, 0.060, PLUM_HEX);
      } else if (ek === 'blink') {
        stroke([[x - 0.115, EY], [x, EY - 0.018], [x + 0.115, EY]], 0.052);
      }
    });

    // Subtle tired 2 AM under-eye arcs
    if (exprSpec.tired) {
      [-1, 1].forEach((sx) => {
        const x = sx * EX;
        stroke([[x - 0.11, EY - 0.19], [x, EY - 0.22], [x + 0.11, EY - 0.19]], 0.026, 'rgba(98,74,98,0.68)');
      });
    }

    // Brows
    const bk = exprSpec.brows || 'flat';
    const bz = BY + (roleSpec.glasses ? 0.04 : 0);
    [-1, 1].forEach((sx) => {
      const x = sx * EX;
      if (bk === 'flat') stroke([[x - 0.125, bz], [x, bz + 0.022], [x + 0.125, bz]], 0.064);
      else if (bk === 'raised') stroke(arcPts(x, bz - 0.01, 0.125, 0.08, 158, 22), 0.060);
      else if (bk === 'angry') {
        const inn = [x - sx * 0.115, bz - 0.055], out = [x + sx * 0.130, bz + 0.055];
        ctx.fillStyle = PLUM_HEX;
        ctx.beginPath();
        [P(out[0], out[1] + 0.022), P(inn[0], inn[1] + 0.055), P(inn[0] - sx * 0.012, inn[1] - 0.028), P(out[0], out[1] - 0.025)]
          .forEach(([px0, py0], idx) => idx === 0 ? ctx.moveTo(px0, py0) : ctx.lineTo(px0, py0));
        ctx.closePath(); ctx.fill();
      } else if (bk === 'worried') {
        const inn = [x - sx * 0.115, bz + 0.072], out = [x + sx * 0.130, bz - 0.035];
        stroke([out, [(inn[0] + out[0]) * 0.5, (inn[1] + out[1]) * 0.5 + 0.02], inn], 0.058);
      }
    });

    // Thin round glasses (Future Self!)
    if (roleSpec.glasses) {
      [-1, 1].forEach((sx) => {
        const [cx, cy] = P(sx * EX, EY);
        ctx.strokeStyle = PLUM_HEX; ctx.lineWidth = px(0.036);
        ctx.beginPath(); ctx.arc(cx, cy, px(0.165), 0, Math.PI * 2); ctx.stroke();
      });
      stroke([[-EX + 0.165, EY + 0.02], [0, EY + 0.055], [EX - 0.165, EY + 0.02]], 0.030);
      [-1, 1].forEach((sx) => stroke([[sx * (EX + 0.165), EY + 0.03], [sx * 0.86, EY + 0.08]], 0.026));
    }

    // Mustache (Boss only!)
    let zm = MY;
    if (roleSpec.tache) {
      const [, tcol] = roleSpec.tache;
      const tz = MY + 0.10;
      zm = MY - 0.11;
      ctx.fillStyle = tcol; ctx.strokeStyle = PLUM_HEX; ctx.lineWidth = px(0.026);
      const pts = [
        [-0.22, tz + 0.01], [-0.09, tz + 0.065], [0, tz + 0.045], [0.09, tz + 0.065],
        [0.22, tz + 0.01], [0.17, tz - 0.055], [0, tz - 0.032], [-0.17, tz - 0.055],
      ].map(([x, y]) => P(x, y));
      drawSmoothCurve(ctx, pts, true); ctx.fill(); ctx.stroke();
    }

    // Mouth
    const mk = exprSpec.mouth || 'smile';
    if (mk === 'smile') stroke(arcPts(0, zm + 0.085, 0.145, 0.105, 210, 330), 0.054);
    else if (mk === 'flat') stroke([[-0.10, zm], [0, zm - 0.004], [0.10, zm]], 0.050);
    else if (mk === 'frown') stroke(arcPts(0, zm - 0.09, 0.135, 0.090, 28, 152), 0.054);
    else if (mk === 'wavy') stroke([[-0.16, zm - 0.02], [-0.08, zm + 0.035], [0, zm - 0.02], [0.08, zm + 0.035], [0.16, zm - 0.02]], 0.048);
    else if (mk === 'smirk') {
      stroke([[-0.13, zm - 0.01], [0, zm - 0.028], [0.15, zm + 0.042]], 0.054);
      stroke([[0.125, zm + 0.058], [0.175, zm + 0.025]], 0.036);
    } else if (mk === 'o') {
      oval(0, zm, 0.082, 0.092, PLUM_HEX);
      oval(0, zm - 0.004, 0.052, 0.060, '#6C1C26');
      oval(0, zm - 0.036, 0.034, 0.022, '#E8767E');
    } else if (mk === 'grin') {
      const w = 0.28, dep = 0.20;
      const top = [[-w, zm + 0.065], [0, zm + 0.018], [w, zm + 0.065]];
      const bot = [[w, zm + 0.065], [w * 0.55, zm - dep * 0.72], [0, zm - dep], [-w * 0.55, zm - dep * 0.72], [-w, zm + 0.065]];
      ctx.fillStyle = '#6C1C26';
      drawSmoothCurve(ctx, [...top, ...bot.slice(1)].map(([x, y]) => P(x, y)), true); ctx.fill();
      ctx.fillStyle = '#FCF9F4';
      const [lx, ly] = P(-w * 0.92, zm + 0.05); const [rx, ry] = P(w * 0.92, zm - 0.025);
      ctx.fillRect(lx, ly, rx - lx, ry - ly);
      oval(0, zm - dep * 0.72, 0.095, 0.044, '#E8767E');
      stroke(top, 0.048); stroke(bot, 0.052);
    } else if (mk === 'gritted') {
      const [x0, y0] = P(-0.225, zm + 0.125), [x1, y1] = P(0.225, zm - 0.125);
      ctx.fillStyle = '#FCF9F4'; ctx.strokeStyle = PLUM_HEX; ctx.lineWidth = px(0.042);
      ctx.beginPath(); ctx.roundRect(x0, y0, x1 - x0, y1 - y0, px(0.075)); ctx.fill(); ctx.stroke();
      stroke([[-0.225, zm], [0.225, zm]], 0.024);
      [-0.11, 0, 0.11].forEach((tx) => stroke([[tx, zm + 0.125], [tx, zm - 0.125]], 0.024));
    }

    // Sweat drop
    if (exprSpec.sweat) {
      const drops = exprSpec.multi_sweat ? [[0.58, 0.22, 1.0], [-0.56, 0.24, 0.85]] : [[0.58, 0.22, 1.0]];
      drops.forEach(([dx, dy, sc]) => {
        const pts = [[dx, dy + 0.11 * sc], [dx + 0.058 * sc, dy - 0.03 * sc], [dx, dy - 0.085 * sc], [dx - 0.058 * sc, dy - 0.03 * sc]].map(([x, y]) => P(x, y));
        ctx.fillStyle = '#7EC4FC'; ctx.strokeStyle = PLUM_HEX; ctx.lineWidth = px(0.022 * sc);
        drawSmoothCurve(ctx, pts, true); ctx.fill(); ctx.stroke();
      });
    }

    // Red cartoon frustration vein — placed clearly at temple (y = +0.16, cleanly BELOW hairline!)
    if (exprSpec.vein) {
      const cx = -0.58, cy = 0.16, r = 0.11;
      [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([dx, dy]) => {
        stroke(
          [[cx + dx * r * 0.24, cy + dy * r * 0.95], [cx + dx * r * 0.42, cy + dy * r * 0.42], [cx + dx * r * 0.95, cy + dy * r * 0.24]],
          0.038,
          '#E02834',
        );
      });
    }
  });

/** 360° Seamless Modern Outfit Texture (Hoodie, Knit Sweater, Teal Overcoat, Mustard Jacket, Red Zip Hoodie, Exec Suit, Navy Security Vest) */
export const paintMindCoat360Tex = (roleKey, spec) =>
  makeCanvasTex(`mcoat360_${roleKey}`, 1024, 512, (ctx, W, H) => {
    const uv = (u, v) => [u * W, (1 - v) * H];
    const fu = (x) => 0.5 + x * 0.175;
    const fv = (z) => (z + 1) * 0.5;
    const FP = (x, z) => uv(fu(x), fv(z));

    const band = (v0, v1, col, outline = 0) => {
      const y0 = (1 - v1) * H, y1 = (1 - v0) * H;
      ctx.fillStyle = col; ctx.fillRect(0, y0, W, y1 - y0);
      if (outline > 0) {
        ctx.fillStyle = PLUM_HEX;
        ctx.fillRect(0, y0 - outline / 2, W, outline);
        ctx.fillRect(0, y1 - outline / 2, W, outline);
      }
    };
    const poly = (ptsXZ, col, lw = 0) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ptsXZ.forEach(([x, z], i) => { const [px0, py0] = FP(x, z); i === 0 ? ctx.moveTo(px0, py0) : ctx.lineTo(px0, py0); });
      ctx.closePath(); ctx.fill();
      if (lw > 0) { ctx.strokeStyle = PLUM_HEX; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.stroke(); }
    };
    const line = (ptsXZ, col = PLUM_HEX, lw = 5) => {
      ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      drawSmoothCurve(ctx, ptsXZ.map(([x, z]) => FP(x, z)));
      ctx.stroke();
    };
    const btn = (x, z, r, col) => {
      const [cx, cy] = FP(x, z);
      ctx.fillStyle = col; ctx.strokeStyle = PLUM_HEX; ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    };
    const grain = () => {
      for (let i = 0; i < 3200; i++) {
        const x = (i * 197) % W, y = (i * 313) % H;
        ctx.fillStyle = i % 2 ? 'rgba(255,255,255,0.045)' : 'rgba(0,0,0,0.055)';
        ctx.fillRect(x, y, 2, 2);
      }
    };

    ctx.fillStyle = spec.coat; ctx.fillRect(0, 0, W, H);
    grain();
    const tmpl = spec.costume;

    if (tmpl === 'hoodie') {
      // Coral-Orange Hoodie: 360° ribbed hem + 360° back hood drape + front drawstrings + kangaroo pocket!
      band(0.00, 0.14, '#CC4A2A', 5);
      // 360° back/shoulder hood rim so 180° back turnaround reads unmistakably as a hoodie!
      band(0.84, 1.00, '#D45434', 5);
      // Ribbed bottom vertical lines all 360°
      ctx.fillStyle = 'rgba(45,30,40,0.28)';
      for (let x = 0; x < W; x += 26) ctx.fillRect(x, H * 0.86, 3, H * 0.14);
      // Front hood V collar
      poly([[-0.42, 0.98], [0.42, 0.98], [0.28, 0.66], [0, 0.56], [-0.28, 0.66]], '#B83D22', 5);
      // Cream drawstrings + ink borders
      [-1, 1].forEach((sx) => {
        line([[sx * 0.16, 0.62], [sx * 0.18, 0.30], [sx * 0.15, 0.02]], PLUM_HEX, 9);
        line([[sx * 0.16, 0.62], [sx * 0.18, 0.30], [sx * 0.15, 0.02]], '#FAF5EA', 4.5);
      });
      // Front kangaroo pocket
      poly([[-0.56, -0.56], [0.56, -0.56], [0.42, -0.10], [-0.42, -0.10]], '#FA7A56', 5);
    } else if (tmpl === 'sweater') {
      // Soft Lavender Knit Sweater: 360° ribbed collar + cozy 360° knit stripes + gold star pin + ribbed hem!
      band(0.00, 0.14, '#7E64B5', 5);
      band(0.86, 1.00, '#AE98E0', 5);
      band(0.60, 0.67, '#B8A2E8', 3.5);
      band(0.49, 0.54, '#7C62B0', 3);
      // Gold star pin on left chest
      btn(0.34, 0.44, 11, '#F6CE58');
    } else if (tmpl === 'overcoat') {
      // Deep Calm Teal Overcoat over Warm Cream Crewneck + 360° back vent/belt + subtle gold lapel pin!
      band(0.00, 0.10, '#105A5E', 4);
      band(0.32, 0.40, '#105A5E', 4); // subtle 360° coat back waist seam!
      // Cream inner crewneck front panel
      poly([[-0.28, 0.98], [0.28, 0.98], [0.24, -1.0], [-0.24, -1.0]], '#FAF2E2', 5);
      line([[-0.22, 0.80], [0, 0.72], [0.22, 0.80]], PLUM_HEX, 4.5);
      // Clean overcoat lapels
      [-1, 1].forEach((sx) => {
        poly([[sx * 0.28, 0.98], [sx * 0.54, 0.58], [sx * 0.26, 0.14]], '#268C8E', 5);
        poly([[sx * 0.34, -0.34], [sx * 0.68, -0.34], [sx * 0.68, -0.60], [sx * 0.34, -0.60]], '#105A5E', 4.5);
      });
      btn(0.38, 0.46, 7.5, '#F2C14E'); // warm gold lapel pin
      btn(0.34, -0.10, 6.5, '#1D2830');
      btn(0.34, -0.44, 6.5, '#1D2830');
    } else if (tmpl === 'street_jacket') {
      // Mustard-Gold Street Jacket open over White Tee + 360° dark waist hem + dual chest pockets
      band(0.00, 0.13, '#B88212', 5);
      band(0.88, 1.00, '#C9921A', 5);
      poly([[-0.26, 0.98], [0.26, 0.98], [0.20, -1.0], [-0.20, -1.0]], '#FCF9F4', 5);
      line([[-0.20, 0.80], [0, 0.72], [0.20, 0.80]], PLUM_HEX, 4);
      [-1, 1].forEach((sx) => {
        poly([[sx * 0.34, 0.44], [sx * 0.68, 0.44], [sx * 0.68, 0.14], [sx * 0.34, 0.14]], '#D19A1C', 4.5);
        [0.62, -0.06, -0.48].forEach((z) => btn(sx * 0.30, z, 5.5, '#F2E8D2'));
      });
    } else if (tmpl === 'zip_hoodie') {
      // Crimson Red Zip-Hoodie + 360° dark crimson hem + bold zipper + bright yellow lightning emblem!
      band(0.00, 0.14, '#9E141C', 5);
      band(0.85, 1.00, '#A61822', 5);
      poly([[-0.28, 0.98], [0.28, 0.98], [0, 0.38]], '#FAF4EE', 5);
      line([[0, 0.38], [0, -1.0]], PLUM_HEX, 8);
      for (let z = 0.26; z >= -0.82; z -= 0.15) line([[-0.05, z], [0.05, z]], '#E4E2EC', 3);
      // Yellow lightning bolt badge
      poly([[0.34, 0.48], [0.52, 0.48], [0.42, 0.24], [0.55, 0.24], [0.28, -0.06], [0.38, 0.20], [0.26, 0.20]], '#FCD835', 4.5);
      [-1, 1].forEach((sx) => poly([[sx * 0.20, -0.32], [sx * 0.60, -0.32], [sx * 0.60, -0.62], [sx * 0.20, -0.62]], '#9E141C', 4.5));
    } else if (tmpl === 'exec_suit') {
      // Charcoal Executive Suit + Pinstripes + Crisp White Shirt + Red Striped Tie + Brass Buttons
      ctx.fillStyle = 'rgba(255,255,255,0.11)';
      for (let x = 0; x < W; x += 20) ctx.fillRect(x, 0, 2, H);
      band(0.00, 0.11, '#1C1E26', 4.5);
      poly([[-0.34, 0.98], [0.34, 0.98], [0, 0.12]], '#FCF9F4', 5);
      poly([[-0.09, 0.90], [0.09, 0.90], [0.13, 0.22], [0, 0.08], [-0.13, 0.22]], '#C92028', 4.5);
      for (let z = 0.72; z >= 0.22; z -= 0.16) line([[-0.08, z - 0.04], [0.08, z + 0.04]], 'rgba(255,255,255,0.55)', 3.5);
      [-1, 1].forEach((sx) => poly([[sx * 0.34, 0.98], [sx * 0.58, 0.72], [sx * 0.32, 0.40], [0, 0.10]], '#3E4250', 5));
      poly([[-0.56, 0.44], [-0.30, 0.44], [-0.42, 0.56]], '#FCF9F4', 3.5);
      btn(0.10, -0.18, 6.5, '#E6B230'); btn(0.10, -0.48, 6.5, '#E6B230');
    } else if (tmpl === 'security_vest') {
      // Deep Navy Security Vest + Pale Blue Shirt + Gold Shield + 360° Utility Belt + Brass Buckle!
      band(0.18, 0.30, '#181822', 5); // 360° black utility belt
      band(0.88, 1.00, '#142352', 4.5);
      poly([[-0.34, 0.98], [0.34, 0.98], [0, 0.42]], '#D6E9FC', 5);
      poly([[-0.07, 0.90], [0.07, 0.90], [0.09, 0.46], [0, 0.36], [-0.09, 0.46]], '#1C2236', 4);
      line([[0, 0.42], [0, -1.0]], PLUM_HEX, 5);
      [-1, 1].forEach((sx) => poly([[sx * 0.26, 0.38], [sx * 0.66, 0.38], [sx * 0.66, 0.06], [sx * 0.26, 0.06]], '#16275A', 4.5));
      poly([[0.32, 0.66], [0.58, 0.60], [0.58, 0.40], [0.45, 0.30], [0.32, 0.40]], '#E6B230', 4.5); // Gold shield
      poly([[-0.16, -0.38], [0.16, -0.38], [0.16, -0.64], [-0.16, -0.64]], '#E6B230', 4.5); // Brass buckle
    }
  }, true);

/** 3D Sculpted Hats & Modern Hair Silhouettes (High Bun w/ Scrunchie, Spiky Panic Tuft, Knit Beanie, Peaked Cap) */
const MindHeadgear = ({spec, W, HH, D, inkT}) => {
  const hat = spec.hat || 'none';
  if (hat === 'none') return null;
  const R = W * 0.5, RD = D * 0.5, dy = D / W;
  const geos = useMemo(() => {
    const sph = (rx, ry, rz) => { const g = new THREE.SphereGeometry(1, 32, 20); g.scale(rx, ry, rz); return g; };
    const cyl = (r1, r2, h, sy = 1) => { const g = new THREE.CylinderGeometry(r2, r1, h, 36); g.scale(1, 1, sy); return g; };
    const cone = (r1, h) => new THREE.ConeGeometry(r1, h, 18);
    return {
      beanieDome: sph(R * 1.03, HH * 0.33, RD * 1.04),
      beanieCuff: cyl(R * 1.05, R * 1.05, 0.060, dy * 1.02),
      beanieBob:  sph(R * 0.22, R * 0.20, R * 0.22),
      peakCrown:  cyl(R * 0.98, R * 1.18, 0.092, dy * 1.04),
      peakTop:    sph(R * 1.18, 0.028, RD * 1.20),
      peakBand:   cyl(R * 0.98, R * 0.98, 0.042, dy * 1.02),
      peakVisor:  cyl(R * 0.80, R * 0.80, 0.018, 0.56),
      badge:      cyl(0.036, 0.036, 0.012, 1),
      highBun:    sph(R * 0.44, R * 0.38, R * 0.40),
      scrunchie:  cyl(R * 0.32, R * 0.32, 0.030, 1.0),
      spikeBig:   cone(0.056, 0.165),
      spikeMid:   cone(0.048, 0.145),
      spikeSm:    cone(0.042, 0.125),
    };
  }, [W, HH, D]);

  const hc = useMemo(() => ricksToonMat(spec.hatCol || '#1A1822'), [spec.hatCol]);
  const bc = useMemo(() => ricksToonMat(spec.band || '#D9A62E'), [spec.band]);
  const pk = useMemo(() => ricksToonMat('#17141C', {tint: 0.15}), []);

  if (hat === 'high_bun') {
    return (
      <group>
        <RicksInked geo={geos.highBun} mat={hc} outline={inkT * 0.88} position={[0, HH * 0.58, -RD * 0.22]} />
        <RicksInked geo={geos.scrunchie} mat={bc} outline={inkT * 0.65} position={[0, HH * 0.44, -RD * 0.20]} />
      </group>
    );
  }
  if (hat === 'beanie') {
    return (
      <group>
        <RicksInked geo={geos.beanieDome} mat={hc} outline={inkT * 0.92} position={[0, HH * 0.34, 0]} />
        <RicksInked geo={geos.beanieCuff} mat={bc} outline={inkT * 0.78} position={[0, HH * 0.29, 0]} />
        <RicksInked geo={geos.beanieBob} mat={bc} outline={inkT * 0.75} position={[0, HH * 0.65, 0]} />
      </group>
    );
  }
  if (hat === 'spiky') {
    // 5 crisp comic panic spikes bursting off crown!
    return (
      <group>
        <RicksInked geo={geos.spikeSm}  mat={hc} outline={inkT * 0.85} position={[-R * 0.56, HH * 0.44, 0.02]} rotation={[0.10, 0,  0.58]} />
        <RicksInked geo={geos.spikeMid} mat={hc} outline={inkT * 0.85} position={[-R * 0.26, HH * 0.54, 0.03]} rotation={[0.08, 0,  0.24]} />
        <RicksInked geo={geos.spikeBig} mat={hc} outline={inkT * 0.85} position={[ 0.02,     HH * 0.57, 0.02]} rotation={[0.05, 0, -0.05]} />
        <RicksInked geo={geos.spikeMid} mat={hc} outline={inkT * 0.85} position={[ R * 0.30, HH * 0.53, 0.03]} rotation={[0.08, 0, -0.32]} />
        <RicksInked geo={geos.spikeSm}  mat={hc} outline={inkT * 0.85} position={[ R * 0.58, HH * 0.42, 0.01]} rotation={[0.10, 0, -0.60]} />
      </group>
    );
  }
  if (hat === 'peaked') {
    return (
      <group>
        <RicksInked geo={geos.peakCrown} mat={hc} outline={inkT * 0.90} position={[0, HH * 0.37, -0.01]} />
        <RicksInked geo={geos.peakTop}   mat={hc} outline={inkT * 0.85} position={[0, HH * 0.37 + 0.046, -0.01]} />
        <RicksInked geo={geos.peakBand}  mat={bc} outline={inkT * 0.65} position={[0, HH * 0.28, 0]} />
        <RicksInked geo={geos.peakVisor} mat={pk} outline={inkT * 0.72} position={[0, HH * 0.24, RD * 0.94]} rotation={[0.24, 0, 0]} />
        <RicksInked geo={geos.badge}     mat={bc} outline={inkT * 0.50} position={[0, HH * 0.40, RD * 1.05]} rotation={[Math.PI / 2 - 0.14, 0, 0]} />
      </group>
    );
  }
  return null;
};

// IK & Noodle Limb helpers (matching RicksThreeKit exactly)
const solveIK = (A, C, l1, l2, bend) => {
  const a = new THREE.Vector3(...A), c = new THREE.Vector3(...C), b = new THREE.Vector3(...bend);
  const d = c.clone().sub(a);
  const dist = Math.min(d.length(), l1 + l2 - 1e-4) || 1e-4;
  const u = d.clone().normalize();
  const aa = (l1 * l1 - l2 * l2 + dist * dist) / (2 * dist);
  const h = Math.sqrt(Math.max(0, l1 * l1 - aa * aa));
  const perp = b.sub(u.clone().multiplyScalar(b.dot(u)));
  if (perp.length() < 1e-6) perp.set(0, 0, 1);
  perp.normalize();
  return a.clone().add(u.multiplyScalar(aa)).add(perp.multiplyScalar(h));
};

const NoodleTube = ({pts, r}) => {
  const geo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
    return new THREE.TubeGeometry(curve, 24, r, 10, false);
  }, [JSON.stringify(pts), r]);
  return <mesh geometry={geo} material={PLUM_BASIC} castShadow />;
};

const armPoseTarget = (pose, sx, BW, BH, BD) => {
  const yc = BH * 0.5;
  const sideX = (yn) => sx * (bodyHalfW(BW, yn) + 0.044);
  if (pose === 'hips')    return [[sideX(-0.22), yc - BH * 0.14, 0.06], [sx * 1.0, -0.25, -0.05]];
  if (pose === 'belly')   return [[sx * BW * 0.24, yc - BH * 0.16, BD * 0.66], [sx * 0.9, -0.5, 0.15]];
  if (pose === 'hold')    return [[sx * BW * 0.36, yc + BH * 0.04, BD * 0.86], [sx * 0.9, -0.6, 0.10]];
  if (pose === 'show')    return [[sx * BW * 0.86, yc + BH * 0.22, BD * 0.62], [sx * 0.9, -0.75, 0.05]];
  if (pose === 'chin')    return [[sx * BW * 0.28, yc + BH * 0.36, BD * 0.72], [sx * 0.8, -0.7, 0.20]];
  // Neck pulse pose: curved cleanly outside shoulder then forward to front-side of throat (never sunk into jaw!)
  if (pose === 'neck')    return [[sx * BW * 0.26, BH - 0.01, BD * 0.64], [sx * 1.0, -0.35, 0.25]];
  // Point pose: clear outward-and-forward silhouette (never folded back onto chest!)
  if (pose === 'point')   return [[sx * BW * 1.14, yc + BH * 0.26, BD * 0.86], [sx * 0.95, -0.55, 0.10]];
  // Meditate pose: hands resting cleanly out on lotus knees, clear of torso & cushion
  if (pose === 'meditate')return [[sx * BW * 0.74, yc - BH * 0.26, BD * 0.68], [sx * 1.0, -0.35, 0.05]];
  // Up/panic pose: hands clearly outside and beside/above head (NEVER embedded inside cheeks/head outline!)
  if (pose === 'up')      return [[sx * BW * 1.18, yc + BH * 0.86, BD * 0.34], [sx * 1.0, -0.45, 0.05]];
  if (pose === 'fist')    return [[sx * BW * 0.92, yc + BH * 0.44, BD * 0.50], [sx, -0.65, -0.05]];
  if (pose === 'wave')    return [[sx * BW * 1.04, yc + BH * 0.70, BD * 0.26], [sx, -0.55, 0.05]];
  if (pose === 'behind')  return [[sx * BW * 0.24, yc - BH * 0.24, -BD * 0.54], [sx * 0.5, -0.25, -0.85]];
  return [[sideX(-0.38) + sx * 0.04, yc - BH * 0.30, 0.04], [sx * 0.8, 0.0, -0.4]];
};

export const MindPerson = ({
  role, spec, face = 'calm', position = [0, 0, 0], rotY = 0,
  armL = 'hips', armR = 'hips', legs = 'stand', lean = 0, headTilt = 0, headTurn = 0,
  propL = null, propR = null,
}) => {
  const W = spec.W || 0.45;
  const HH = W * (spec.hh || 0.96);
  const D = W * 0.88;
  const BW = W * (spec.bw || 0.72);
  const BH = W * (spec.bh || 1.02);
  const BD = BW * 0.84;
  const LEG = BH * (spec.leg || 1.14);
  const limbR = W * 0.036;
  const inkT = W * 0.034;

  const {headGeo, bodyGeo, headMat, bodyMat} = useMemo(() => {
    const hg = makeRicksHeadGeo(W, HH, D);
    const bg = makeRicksBeanGeo(BW, BH, BD);
    const hbb = hg.boundingBox;
    const hairTex = paintHair360Tex(spec.hair_style, spec.hair_col);
    const exprSpec = (spec.faces && spec.faces[face]) || Object.values(spec.faces || {})[0] || {eyes: 'dot', brows: 'flat', mouth: 'smile'};
    const faceTex = paintMindFaceTex(role, face, spec, exprSpec);
    const coatTex = paintMindCoat360Tex(role, spec);

    return {
      headGeo: hg,
      bodyGeo: bg,
      headMat: ricksToonMat('#FFF5E8', {
        tint: 0.48, shadowLo: 0.86, rim: '#F2D6C2',
        wrapMap: hairTex, frontMap: faceTex,
        bmin: hbb.min.toArray(), bsize: hbb.getSize(new THREE.Vector3()).toArray(),
      }),
      bodyMat: ricksToonMat(spec.coat || '#445566', {
        tint: 0.38, shadowLo: 0.78, rim: '#C4B8BE',
        wrapMap: coatTex,
      }),
    };
  }, [role, face, spec]);

  const la = BH * 0.48;
  const buildArm = (pose, sx) => {
    const sh = [sx * (bodyHalfW(BW, 0.52) - 0.008), BH * 0.76, 0.012];
    const [tgt, bend] = armPoseTarget(pose, sx, BW, BH, BD);
    const el = solveIK(sh, tgt, la, la, bend);
    return {pts: [sh, el.toArray(), tgt], hand: tgt};
  };
  const aL = buildArm(armL, -1);
  const aR = buildArm(armR, 1);

  const hipDx = BW * 0.24;
  const seg = (LEG + 0.025) * 0.502;
  const isSit = legs === 'meditate';
  const buildLeg = (sx) => {
    const hip = [sx * hipDx, isSit ? 0.16 : LEG + 0.025, 0];
    if (isSit) {
      // Cross-legged lotus meditation pose resting cleanly ON TOP of cushion!
      const knee = [sx * (hipDx + 0.22), 0.12, 0.15];
      const ank = [-sx * 0.05, 0.09, 0.24];
      const toe = [-sx * 0.11, 0.09, 0.25];
      return {legPts: [hip, knee, ank], footPts: [ank, [ank[0] * 0.5 + toe[0] * 0.5, 0.09, 0.245], toe], ank};
    }
    const ank = legs === 'wide' ? [sx * (hipDx + 0.055), 0.022, 0.01]
      : [sx * (hipDx + 0.022), 0.022, 0.01];
    const knee = solveIK(hip, ank, seg, seg, [sx * 0.12, 0, 1.0]);
    const toe = [ank[0] + sx * 0.036, 0.018, ank[2] + 0.088];
    return {legPts: [hip, knee.toArray(), ank], footPts: [ank, [(ank[0] + toe[0]) * 0.5, 0.019, (ank[2] + toe[2]) * 0.5], toe], ank};
  };
  const lL = buildLeg(-1);
  const lR = buildLeg(1);

  const d2r = THREE.MathUtils.degToRad;
  return (
    <group position={position} rotation={[0, d2r(rotY), 0]}>
      <NoodleTube pts={lL.legPts} r={limbR * 1.02} />
      <NoodleTube pts={lL.footPts} r={limbR * 1.04} />
      <mesh position={lL.ank} material={PLUM_BASIC}><sphereGeometry args={[limbR * 1.04, 12, 10]} /></mesh>
      <NoodleTube pts={lR.legPts} r={limbR * 1.02} />
      <NoodleTube pts={lR.footPts} r={limbR * 1.04} />
      <mesh position={lR.ank} material={PLUM_BASIC}><sphereGeometry args={[limbR * 1.04, 12, 10]} /></mesh>

      <group position={[0, isSit ? 0.10 : LEG, 0]} rotation={[d2r(lean), 0, 0]}>
        <RicksInked geo={bodyGeo} mat={bodyMat} outline={inkT} position={[0, BH * 0.5, 0]} />
        <NoodleTube pts={aL.pts} r={limbR} />
        <mesh position={aL.hand} material={PLUM_BASIC}><sphereGeometry args={[limbR * 1.72, 16, 12]} /></mesh>
        {propL && <group position={aL.hand}>{propL}</group>}
        <NoodleTube pts={aR.pts} r={limbR} />
        <mesh position={aR.hand} material={PLUM_BASIC}><sphereGeometry args={[limbR * 1.72, 16, 12]} /></mesh>
        {propR && <group position={aR.hand}>{propR}</group>}

        <group position={[0, BH + HH * 0.34, BD * 0.08]} rotation={[d2r(headTilt - lean * 0.7), d2r(headTurn), 0]}>
          <RicksInked geo={headGeo} mat={headMat} outline={inkT} />
          <MindHeadgear spec={spec} W={W} HH={HH} D={D} inkT={inkT} />
        </group>
      </group>
    </group>
  );
};

// Simple crisp held props for lineup storytelling
export const GlowPhoneProp = () => {
  const bodyGeo = useMemo(() => new THREE.BoxGeometry(0.10, 0.18, 0.018), []);
  const bodyMat = useMemo(() => ricksToonMat('#1A1A26'), []);
  return (
    <group position={[0, 0.05, 0.04]} rotation={[-0.25, -0.2, 0.08]}>
      <RicksInked geo={bodyGeo} mat={bodyMat} outline={0.008} />
      <mesh position={[0, 0, 0.011]}>
        <planeGeometry args={[0.082, 0.152]} />
        <meshBasicMaterial color="#9CD2FF" />
      </mesh>
    </group>
  );
};

export const WarmMugProp = () => {
  const mugGeo = useMemo(() => new THREE.CylinderGeometry(0.052, 0.046, 0.11, 20), []);
  const mugMat = useMemo(() => ricksToonMat('#F8F2E4'), []);
  return (
    <group position={[0, 0.03, 0.04]}>
      <RicksInked geo={mugGeo} mat={mugMat} outline={0.008} />
      <mesh position={[0, 0.052, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.042, 18]} />
        <meshBasicMaterial color="#4A2B18" />
      </mesh>
    </group>
  );
};

export const ClipboardProp = () => {
  const brdGeo = useMemo(() => new THREE.BoxGeometry(0.18, 0.24, 0.016), []);
  const brdMat = useMemo(() => ricksToonMat('#7C4E28'), []);
  return (
    <group position={[0.02, 0.04, 0.05]} rotation={[-0.22, -0.18, 0.06]}>
      <RicksInked geo={brdGeo} mat={brdMat} outline={0.008} />
      <mesh position={[0, -0.01, 0.010]}>
        <planeGeometry args={[0.14, 0.19]} />
        <meshBasicMaterial color="#FCF9F2" />
      </mesh>
      <mesh position={[0, 0.095, 0.014]}>
        <boxGeometry args={[0.075, 0.026, 0.012]} />
        <meshStandardMaterial color="#D8A838" />
      </mesh>
    </group>
  );
};

// ------------------------------------------------------------------ 7-Character Cast Table (Passes Ricks 4-of-6 Rule)
const E = (eyes, brows, mouth, extra = {}) => ({eyes, brows, mouth, ...extra});

export const MIND_CAST = {
  hero: {
    label: '1. Hero (Present You)',
    sub: 'Coral Hoodie · Messy Tufts',
    W: 0.45, hh: 0.96, bw: 0.72, bh: 1.00, leg: 1.12,
    coat: '#EC623B', costume: 'hoodie',
    hair_style: 'tufts', hair_col: '#261812', hat: 'none',
    faces: {
      spiral:   E('ring',  'worried', 'frown', {sweat: true, tired: true}),
      panic:    E('ring',  'raised',  'o',     {sweat: true, multi_sweat: true}),
      relieved: E('happy', 'raised',  'smile', {blush: true}),
      calm:     E('dot',   'flat',    'smile'),
    },
  },
  hero_f: {
    label: '2. Hero F (Manifest)',
    sub: 'Lavender Knit · High Bun',
    W: 0.43, hh: 0.96, bw: 0.65, bh: 0.96, leg: 1.10,
    coat: '#9474D6', costume: 'sweater',
    hair_style: 'swoop', hair_col: '#472818', hat: 'high_bun', hatCol: '#472818', band: '#F0C44A',
    blush: true,
    faces: {
      manifest: E('happy', 'raised',  'smile', {blush: true}),
      spiral:   E('ring',  'worried', 'frown', {sweat: true}),
      calm:     E('dot',   'flat',    'smile', {blush: true}),
    },
  },
  future_self: {
    label: '3. Future Self (5 Yrs)',
    sub: 'Teal Overcoat · Glasses',
    W: 0.44, hh: 0.98, bw: 0.68, bh: 1.10, leg: 1.22,
    coat: '#1A7C80', costume: 'overcoat',
    hair_style: 'part_classic', hair_col: '#342218', hat: 'none',
    glasses: true,
    faces: {
      knowing: E('sleepy', 'raised', 'smirk'),
      calm:    E('sleepy', 'flat',   'smile'),
      warm:    E('happy',  'raised', 'smile'),
    },
  },
  doubter: {
    label: '4. Doubter (Skeptic)',
    sub: 'Mustard Jacket · Beanie',
    W: 0.46, hh: 0.94, bw: 0.80, bh: 0.94, leg: 1.00,
    coat: '#EBAC24', costume: 'street_jacket',
    hair_style: 'sides', hair_col: '#6E3614', hat: 'beanie', hatCol: '#384632', band: '#546648',
    faces: {
      mock:  E('happy', 'raised', 'grin'),
      smirk: E('sleepy', 'raised', 'smirk'),
      shock: E('ring',  'raised', 'o', {sweat: true}),
    },
  },
  rage_brain: {
    label: '5. Rage Brain (Panic)',
    sub: 'Red Zip · Spiky + Vein',
    W: 0.47, hh: 0.94, bw: 0.79, bh: 0.86, leg: 0.94,
    coat: '#D41E2A', costume: 'zip_hoodie',
    hair_style: 'tufts', hair_col: '#18141C', hat: 'spiky', hatCol: '#18141C',
    faces: {
      gritted: E('ring', 'angry',   'gritted', {vein: true}),
      alarm:   E('ring', 'angry',   'o',       {vein: true, sweat: true}),
      calm:    E('dot',  'worried', 'frown'),
    },
  },
  boss: {
    label: '6. Boss (Pressure)',
    sub: 'Charcoal Suit · Red Tie',
    W: 0.43, hh: 1.00, bw: 0.65, bh: 1.14, leg: 1.24,
    coat: '#2E323E', costume: 'exec_suit',
    hair_style: 'part_classic', hair_col: '#5E626E', hat: 'none',
    tache: ['brush', '#4A4E58'],
    faces: {
      stern:   E('small', 'angry',  'flat'),
      annoyed: E('small', 'angry',  'frown'),
      shock:   E('ring',  'raised', 'o', {sweat: true}),
    },
  },
  bouncer: {
    label: '7. Bouncer (Brain RAS)',
    sub: 'Navy Vest · Peaked Cap',
    W: 0.46, hh: 0.94, bw: 0.84, bh: 1.08, leg: 1.02,
    coat: '#1D3270', costume: 'security_vest',
    hair_style: 'sides', hair_col: '#201A1C', hat: 'peaked', hatCol: '#142048', band: '#E6B230',
    faces: {
      deadpan: E('sleepy', 'flat',   'flat'),
      rule:    E('sleepy', 'angry',  'flat'),
      calm:    E('dot',    'raised', 'smile'),
    },
  },
};
