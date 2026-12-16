// @ts-nocheck
/**
 * Hidden Hands — Indian Mythology & Vijayanagara Court 360° Three.js Character Engine (IndianMythKit.tsx)
 * Implements `.claude/skills/hidden-hands-indian-cast/SKILL.md` in an isolated folder (`src/hh_myth/`),
 * keeping Panic Lab (`PanicCast.tsx`, `panic-lab/`) and existing modern casts 100% untouched.
 *
 * Authentic details built in 360°:
 *   - Sculpted 3D Indian headwear: braided rear `sikha` (pilaka), golden Vijayanagara `kirita` crown,
 *     folded silk `minister_turban` (peta), proud `pandit_turban`, bronze `guard_helmet`,
 *     `jasmine_bun` (koppu + mallepulu), and knotted `thief_cloth` (talapaga).
 *   - Upper-forehead sacred marks cleanly ABOVE brows: Vaishnava `namam` (Tenali slim / Tatacharya bold),
 *     `royal_tilak`, `sandal_tilak`, triple `vibhuti` + kumkum, `red_tilak`, and crimson `bottu`.
 *   - 360° seamless handloom costumes: ivory pancha/dhoti w/ zari borders, diagonal saffron/emerald/purple
 *     angavastrams, jandhyam sacred thread, royal crimson brocade angarkha + pearl haram, peacock-teal saree!
 */
import * as THREE from 'three';
import React, {useMemo} from 'react';
import {
  RicksInked, ricksToonMat, makeRicksHeadGeo, makeRicksBeanGeo,
  bodyHalfW, PLUM_HEX, PLUM_BASIC,
} from '../three/RicksThreeKit';

// ------------------------------------------------------------------ 1. Cached Canvas2D Helper
const _texCache = {};
const mkTex = (key, w, h, fn, repeatX = false) => {
  if (_texCache[key]) return _texCache[key];
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  fn(cv.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeatX) { t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.ClampToEdgeWrapping; }
  t.needsUpdate = true;
  _texCache[key] = t;
  return t;
};

const drawCurve = (ctx, pts) => {
  if (pts.length < 2) return;
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length - 1; i++) {
    ctx.quadraticCurveTo(pts[i][0], pts[i][1], (pts[i][0] + pts[i + 1][0]) * 0.5, (pts[i][1] + pts[i + 1][1]) * 0.5);
  }
  ctx.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]);
};

// ------------------------------------------------------------------ 2. 360° Hair Painter (Shaved + Sikha Patch, Royal Sides, Saree Parting)
export const paintIndianHair360 = (style, hexCol) =>
  mkTex(`ihair_${style}_${hexCol}`, 1024, 512, (ctx, W, H) => {
    if (!style || style === 'none') return;
    const uv = (u, v) => [u * W, (1 - v) * H];
    const base = new THREE.Color(hexCol);
    const hi = base.clone().lerp(new THREE.Color('#FFFFFF'), 0.36).convertLinearToSRGB();
    const hiCss = `rgba(${Math.round(hi.r * 255)},${Math.round(hi.g * 255)},${Math.round(hi.b * 255)},0.55)`;

    const fillCap = (lineUV) => {
      const pts = lineUV.map(([u, v]) => uv(u, v));
      ctx.fillStyle = hexCol;
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(W, 0);
      for (let i = pts.length - 1; i >= 0; i--) ctx.lineTo(pts[i][0], pts[i][1]);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = PLUM_HEX; ctx.lineWidth = 8; ctx.lineCap = 'round';
      drawCurve(ctx, pts); ctx.stroke();
    };

    if (style === 'shaved_sikha') {
      // Clean-shaven orthodox Telugu scholar head with subtle circular rear-crown tuft root patch at u=0/1!
      for (const cu of [0.0, 1.0]) {
        const [cx, cy] = uv(cu, 0.72);
        ctx.fillStyle = hexCol;
        ctx.strokeStyle = PLUM_HEX;
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.ellipse(cx, cy, 86, 62, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    } else if (style === 'hat_sides') {
      // Seamless 360° dark/silver hair peeking cleanly beneath crown, royal turban, or helmet!
      fillCap([
        [0.00, 0.42], [0.15, 0.42], [0.24, 0.45], [0.30, 0.50],
        [0.33, 0.62], [0.36, 0.78], [0.50, 0.84], [0.64, 0.78],
        [0.67, 0.62], [0.70, 0.50], [0.76, 0.45], [0.85, 0.42], [1.00, 0.42],
      ]);
      ctx.strokeStyle = hiCss; ctx.lineWidth = 6;
      drawCurve(ctx, [[0.90, 0.62], [1.00, 0.66]].map(([u, v]) => uv(u, v))); ctx.stroke();
      drawCurve(ctx, [[0.00, 0.66], [0.10, 0.62]].map(([u, v]) => uv(u, v))); ctx.stroke();
    } else if (style === 'woman_part') {
      // Graceful traditional Telugu center-parted glossy hair sweeping seamlessly to the rear jasmine bun!
      fillCap([
        [0.00, 0.34], [0.14, 0.35], [0.23, 0.40], [0.30, 0.48],
        [0.35, 0.60], [0.42, 0.72], [0.50, 0.80], [0.58, 0.72],
        [0.65, 0.60], [0.70, 0.48], [0.77, 0.40], [0.86, 0.35], [1.00, 0.34],
      ]);
      // Crisp center parting line + subtle sheen arcs
      ctx.strokeStyle = '#E8C5AA'; ctx.lineWidth = 5;
      drawCurve(ctx, [uv(0.50, 0.79), uv(0.50, 0.94)]); ctx.stroke();
      ctx.strokeStyle = hiCss; ctx.lineWidth = 7;
      drawCurve(ctx, [uv(0.36, 0.78), uv(0.44, 0.86)]); ctx.stroke();
      drawCurve(ctx, [uv(0.64, 0.78), uv(0.56, 0.86)]); ctx.stroke();
    }
  }, true);

// ------------------------------------------------------------------ 3. Authentic Indian Face & Sacred Forehead Marks Painter
export const paintIndianFace = (roleKey, faceKey, spec) =>
  mkTex(`iface_${roleKey}_${faceKey}`, 1024, 1024, (ctx, S) => {
    const P = (x, y) => [(x + 1) * 0.5 * S, (1 - (y + 1) * 0.5) * S];
    const px = (v) => v * 0.5 * S;
    const EX = 0.27, EY = -0.04, BY = 0.20, MY = -0.35;

    const oval = (x, y, rx, ry, col) => {
      const [cx, cy] = P(x, y);
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.ellipse(cx, cy, px(rx), px(ry), 0, 0, Math.PI * 2); ctx.fill();
    };
    const strokePts = (pts, lw, col = PLUM_HEX) => {
      ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      drawCurve(ctx, pts.map(([x, y]) => P(x, y))); ctx.stroke();
    };

    // ---- A. Authentic Forehead Mark (strictly ABOVE brows at y = +0.34..+0.64 so zero brow clash!)
    const mark = spec.mark || 'none';
    if (mark === 'namam_slim') {
      // Tenali Ramakrishna's iconic crisp slim Vaishnava Namam (white U-fork + crimson srichurnam!)
      strokePts([[-0.11, 0.62], [-0.09, 0.42], [0.0, 0.36], [0.09, 0.42], [0.11, 0.62]], 26, PLUM_HEX);
      strokePts([[-0.11, 0.62], [-0.09, 0.42], [0.0, 0.36], [0.09, 0.42], [0.11, 0.62]], 18, '#FFFFFF');
      strokePts([[0.0, 0.63], [0.0, 0.42]], 12, '#D8202A');
    } else if (mark === 'namam_bold') {
      // Rajaguru Tatacharya's large pompous orthodox Sri Vaishnava Urdhva Pundra!
      strokePts([[-0.16, 0.68], [-0.14, 0.42], [0.0, 0.35], [0.14, 0.42], [0.16, 0.68]], 36, PLUM_HEX);
      strokePts([[-0.16, 0.68], [-0.14, 0.42], [0.0, 0.35], [0.14, 0.42], [0.16, 0.68]], 26, '#FFFFFF');
      strokePts([[0.0, 0.68], [0.0, 0.41]], 17, '#D8202A');
    } else if (mark === 'royal_tilak') {
      // Emperor Sri Krishnadevaraya's refined royal vermilion-gold tilak
      oval(0, 0.46, 0.042, 0.11, '#E6B230');
      oval(0, 0.46, 0.025, 0.082, '#D81E2B');
    } else if (mark === 'sandal_tilak') {
      // Minister Timmarusu's calm sandalwood horizontal mark + tiny kumkum dot cleanly visible below turban
      strokePts([[-0.15, 0.35], [0, 0.37], [0.15, 0.35]], 15, '#E2BE68');
      oval(0, 0.36, 0.032, 0.032, '#C8222A');
    } else if (mark === 'vibhuti') {
      // Visiting Pandit's proud triple white vibhuti stripes + bold red kumkum dot cleanly visible below turban
      for (const vy of [0.32, 0.40, 0.48]) {
        strokePts([[-0.22, vy], [0, vy + 0.02], [0.22, vy]], 14, PLUM_HEX);
        strokePts([[-0.22, vy], [0, vy + 0.02], [0.22, vy]], 9.5, '#FAF8F0');
      }
      oval(0, 0.40, 0.044, 0.044, '#D81E2A');
    } else if (mark === 'red_tilak') {
      // Soldier bold crimson vertical tilak
      strokePts([[0, 0.56], [0, 0.38]], 16, '#C82028');
    } else if (mark === 'bottu') {
      // Sarada's graceful round crimson bottu (bindi) cleanly above brows
      oval(0, 0.34, 0.056, 0.056, PLUM_HEX);
      oval(0, 0.34, 0.045, 0.045, '#D81E32');
    }

    // ---- B. Eyes (role signature + expression state)
    const drawEyes = (mode) => {
      if (mode === 'blink') {
        for (const s of [-1, 1]) strokePts([[s * (EX - 0.10), EY], [s * EX, EY - 0.015], [s * (EX + 0.10), EY]], 14);
      } else if (mode === 'happy_arc') {
        for (const s of [-1, 1]) strokePts([[s * (EX - 0.10), EY - 0.02], [s * EX, EY + 0.09], [s * (EX + 0.10), EY - 0.02]], 15);
      } else if (mode === 'ring') {
        for (const s of [-1, 1]) {
          oval(s * EX, EY, 0.115, 0.125, PLUM_HEX);
          oval(s * EX, EY, 0.092, 0.102, '#FFFFFF');
          oval(s * EX, EY, 0.042, 0.046, PLUM_HEX);
        }
      } else if (mode === 'wit_smirk' || mode === 'smug') {
        for (const s of [-1, 1]) {
          oval(s * EX, EY - 0.01, 0.078, 0.088, PLUM_HEX);
          // Warm skin-tinted upper eyelid slash giving clever Vikatakavi / smug glint!
          const [cx, cy] = P(s * EX, EY + 0.055);
          ctx.fillStyle = '#FFF2DF';
          ctx.fillRect(cx - px(0.11), cy - px(0.065), px(0.22), px(0.09));
          strokePts([[s * (EX - 0.10), EY + 0.035], [s * (EX + 0.10), EY + 0.035]], 12);
          if (mode === 'wit_smirk') oval(s * EX + 0.02, EY - 0.02, 0.022, 0.022, '#FFFFFF');
        }
      } else if (mode === 'idea') {
        for (const s of [-1, 1]) {
          oval(s * EX, EY, 0.088, 0.105, PLUM_HEX);
          oval(s * EX + 0.025, EY + 0.035, 0.026, 0.026, '#FFFFFF');
          oval(s * EX - 0.022, EY - 0.025, 0.015, 0.015, '#FFFFFF');
        }
      } else if (mode === 'narrow') {
        for (const s of [-1, 1]) oval(s * EX, EY, 0.082, 0.055, PLUM_HEX);
      } else {
        for (const s of [-1, 1]) {
          oval(s * EX, EY, 0.076, 0.095, PLUM_HEX);
          if (spec.female) {
            // Subtle graceful eyelash flicks for Sarada
            strokePts([[s * (EX + 0.06), EY + 0.05], [s * (EX + 0.12), EY + 0.09]], 10);
          }
        }
      }
    };

    // ---- C. Brows (carry 70% of emotion!)
    const drawBrows = (mode) => {
      const lw = spec.thickBrows ? 20 : 15;
      if (mode === 'wit') {
        strokePts([[-EX - 0.11, BY - 0.02], [-EX, BY + 0.04], [-EX + 0.10, BY]], lw);
        strokePts([[EX - 0.10, BY + 0.05], [EX, BY + 0.11], [EX + 0.11, BY + 0.04]], lw);
      } else if (mode === 'high') {
        for (const s of [-1, 1]) strokePts([[s * (EX - 0.11), BY + 0.03], [s * EX, BY + 0.11], [s * (EX + 0.11), BY + 0.04]], lw);
      } else if (mode === 'worried') {
        strokePts([[-EX - 0.11, BY - 0.03], [-EX + 0.09, BY + 0.09]], lw);
        strokePts([[EX + 0.11, BY - 0.03], [EX - 0.09, BY + 0.09]], lw);
      } else if (mode === 'angry') {
        strokePts([[-EX - 0.11, BY + 0.09], [-EX + 0.10, BY - 0.05]], lw + 3);
        strokePts([[EX + 0.11, BY + 0.09], [EX - 0.10, BY - 0.05]], lw + 3);
      } else if (mode === 'smug') {
        strokePts([[-EX - 0.11, BY + 0.05], [-EX + 0.10, BY - 0.01]], lw);
        strokePts([[EX - 0.10, BY + 0.03], [EX + 0.11, BY + 0.09]], lw);
      } else {
        for (const s of [-1, 1]) strokePts([[s * (EX - 0.10), BY], [s * EX, BY + 0.04], [s * (EX + 0.10), BY]], lw);
      }
    };

    // ---- D. Mouth
    const drawMouth = (mode) => {
      if (mode === 'smile') {
        strokePts([[-0.13, MY + 0.02], [0, MY - 0.05], [0.13, MY + 0.02]], 14);
      } else if (mode === 'smirk') {
        strokePts([[-0.12, MY - 0.01], [0.03, MY - 0.02], [0.16, MY + 0.06]], 14);
      } else if (mode === 'sweet_o') {
        oval(0, MY - 0.01, 0.055, 0.055, PLUM_HEX);
        oval(0, MY - 0.01, 0.034, 0.034, '#D8666E');
      } else if (mode === 'shock_o') {
        oval(0, MY - 0.02, 0.095, 0.115, PLUM_HEX);
        oval(0, MY - 0.02, 0.068, 0.088, '#9A2E3A');
      } else if (mode === 'laugh') {
        const [lx, ly] = P(-0.19, MY + 0.05), [rx, ry] = P(0.19, MY + 0.05), [bx, by] = P(0, MY - 0.18);
        ctx.fillStyle = '#521A24'; ctx.strokeStyle = PLUM_HEX; ctx.lineWidth = 14;
        ctx.beginPath(); ctx.moveTo(lx, ly); ctx.quadraticCurveTo(bx, by, rx, ry); ctx.closePath(); ctx.fill(); ctx.stroke();
        // Crisp upper teeth band
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath(); ctx.moveTo(lx + 14, ly + 4); ctx.lineTo(rx - 14, ry + 4); ctx.lineTo(rx - 22, ry + 34); ctx.lineTo(lx + 22, ly + 34); ctx.closePath(); ctx.fill();
      } else if (mode === 'gritted') {
        const [x0, y0] = P(-0.18, MY + 0.06), [x1, y1] = P(0.18, MY - 0.10);
        ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = PLUM_HEX; ctx.lineWidth = 12;
        ctx.beginPath(); ctx.roundRect(x0, y0, x1 - x0, y1 - y0, 22); ctx.fill(); ctx.stroke();
        ctx.lineWidth = 6;
        const ym = (y0 + y1) * 0.5;
        ctx.beginPath(); ctx.moveTo(x0, ym); ctx.lineTo(x1, ym);
        for (let k = 1; k <= 3; k++) { const xk = x0 + (x1 - x0) * (k / 4); ctx.moveTo(xk, y0); ctx.lineTo(xk, y1); }
        ctx.stroke();
      } else if (mode === 'wavy') {
        strokePts([[-0.15, MY - 0.02], [-0.05, MY + 0.03], [0.05, MY - 0.04], [0.15, MY + 0.01]], 14);
      } else if (mode === 'frown') {
        strokePts([[-0.14, MY - 0.05], [0, MY + 0.03], [0.14, MY - 0.05]], 15);
      }
    };

    // Map face keys cleanly
    const MAP = {
      calm:      {e: 'dot',       b: 'flat',    m: 'smile'},
      wit_smirk: {e: 'wit_smirk', b: 'wit',     m: 'smirk'},
      innocent:  {e: 'dot',       b: 'high',    m: 'sweet_o', blush: true},
      idea:      {e: 'idea',      b: 'high',    m: 'laugh'},
      laugh:     {e: 'happy_arc', b: 'high',    m: 'laugh',   blush: true},
      shock:     {e: 'ring',      b: 'worried', m: 'shock_o', sweat: true},
      worried:   {e: 'dot',       b: 'worried', m: 'wavy',    sweat: true},
      furious:   {e: 'narrow',    b: 'angry',   m: 'gritted'},
      smug:      {e: 'smug',      b: 'smug',    m: 'smirk'},
      royal:     {e: 'wit_smirk', b: 'flat',    m: 'smile'},
      blink:     {e: 'blink',     b: 'flat',    m: 'smile'},
    };
    const cfg = MAP[faceKey] || MAP.calm;

    if (cfg.blush || spec.female) {
      oval(-0.36, -0.18, 0.11, 0.06, 'rgba(242, 130, 125, 0.42)');
      oval( 0.36, -0.18, 0.11, 0.06, 'rgba(242, 130, 125, 0.42)');
    }
    drawEyes(cfg.e);
    drawBrows(cfg.b);

    // ---- E. Authentic Royal / Scholar Mustache & Goatee (cleanly ABOVE mouth — never touches teeth!)
    if (spec.mustache === 'royal') {
      strokePts([[-0.22, -0.17], [-0.10, -0.22], [0, -0.19], [0.10, -0.22], [0.22, -0.17]], 22, '#24181E');
    } else if (spec.mustache === 'elder') {
      // Distinguished curved silver statesman mustache (cleanly above mouth; no confusing chin-dot!)
      strokePts([[-0.24, -0.17], [-0.11, -0.22], [0, -0.19], [0.11, -0.22], [0.24, -0.17]], 24, PLUM_HEX);
      strokePts([[-0.24, -0.17], [-0.11, -0.22], [0, -0.19], [0.11, -0.22], [0.24, -0.17]], 16, '#E8ECF4');
    } else if (spec.mustache === 'pointed') {
      strokePts([[-0.25, -0.15], [-0.11, -0.22], [0, -0.18], [0.11, -0.22], [0.25, -0.15]], 18, '#20151C');
    } else if (spec.mustache === 'crooked') {
      strokePts([[-0.18, -0.22], [0, -0.19], [0.20, -0.16]], 14, '#24181E');
    }

    drawMouth(cfg.m);

    if (cfg.sweat) {
      const [sx, sy] = P(0.46, 0.24);
      ctx.fillStyle = '#7CE0FF'; ctx.strokeStyle = PLUM_HEX; ctx.lineWidth = 8;
      ctx.beginPath(); ctx.moveTo(sx, sy - 42); ctx.quadraticCurveTo(sx + 26, sy + 12, sx, sy + 28);
      ctx.quadraticCurveTo(sx - 26, sy + 12, sx, sy - 42); ctx.fill(); ctx.stroke();
    }
  });

// ------------------------------------------------------------------ 4. 360° Seamless Authentic Indian Costumes Painter
export const paintIndianCoat360 = (roleKey, spec) =>
  mkTex(`icoat_${roleKey}`, 1024, 512, (ctx, W, H) => {
    const uv = (u, v) => [u * W, (1 - v) * H];
    const band = (v0, v1, col, lw = 0) => {
      const y0 = (1 - v1) * H, y1 = (1 - v0) * H;
      ctx.fillStyle = col; ctx.fillRect(0, y0, W, y1 - y0);
      if (lw > 0) {
        ctx.fillStyle = PLUM_HEX;
        ctx.fillRect(0, y0 - lw * 0.5, W, lw);
        ctx.fillRect(0, y1 - lw * 0.5, W, lw);
      }
    };
    const zariBorder = (v0, v1, gold = '#F0B82E', accent = '#B81C2C') => {
      band(v0, v1, accent, 5);
      band(v0 + 0.025, v1 - 0.025, gold, 3);
      // Classic South Indian temple-triangle zari motif repeating cleanly 360°!
      ctx.fillStyle = accent;
      const yTop = (1 - v1 + 0.025) * H, yBot = (1 - v0 - 0.025) * H;
      for (let x = 0; x < W; x += 32) {
        ctx.beginPath(); ctx.moveTo(x, yBot); ctx.lineTo(x + 16, yTop + 4); ctx.lineTo(x + 32, yBot); ctx.closePath(); ctx.fill();
      }
    };
    const weave = () => {
      for (let i = 0; i < 2800; i++) {
        const x = (i * 197) % W, y = (i * 313) % H;
        ctx.fillStyle = i % 2 ? 'rgba(255,255,255,0.045)' : 'rgba(20,10,12,0.045)';
        ctx.fillRect(x, y, 3, 2);
      }
    };
    // Diagonal 360° shawl / angavastram / saree pallu wrapping front & back seamlessly!
    const diagDrape = (col, borderCol = '#F2BD38', widthPx = 110) => {
      // Front diagonal (u=0.35..0.65) + continuous back diagonal (u=0.85..1.15 / -0.15..0.15)
      const drawStrip = (u0, v0, u1, v1) => {
        const [x0, y0] = uv(u0, v0), [x1, y1] = uv(u1, v1);
        ctx.lineCap = 'butt';
        ctx.strokeStyle = PLUM_HEX; ctx.lineWidth = widthPx + 14;
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
        ctx.strokeStyle = borderCol; ctx.lineWidth = widthPx + 4;
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
        ctx.strokeStyle = col; ctx.lineWidth = widthPx - 18;
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
      };
      drawStrip(0.32, 0.96, 0.68, 0.16);
      drawStrip(0.84, 0.96, 1.18, 0.16);
      drawStrip(-0.16, 0.96, 0.18, 0.16);
    };
    const necklace = (yNorm, rSpan, beadCol = '#F4C43A', gemCol = '#20B86A', strands = 2) => {
      for (let st = 0; st < strands; st++) {
        const pts = [];
        const yOff = st * 0.07;
        for (let k = -6; k <= 6; k++) {
          const t = k / 6;
          pts.push(uv(0.50 + t * rSpan, yNorm - yOff - (1 - t * t) * (0.14 + st * 0.04)));
        }
        ctx.strokeStyle = PLUM_HEX; ctx.lineWidth = 14; drawCurve(ctx, pts); ctx.stroke();
        ctx.strokeStyle = beadCol; ctx.lineWidth = 8; drawCurve(ctx, pts); ctx.stroke();
      }
      const [gx, gy] = uv(0.50, yNorm - (strands - 1) * 0.07 - 0.18);
      ctx.fillStyle = gemCol; ctx.strokeStyle = PLUM_HEX; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.ellipse(gx, gy, 14, 18, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    };

    const tmpl = spec.costume;
    ctx.fillStyle = spec.baseSilk || '#FAF1DD';
    ctx.fillRect(0, 0, W, H);
    weave();

    if (tmpl === 'tenali') {
      // Ivory handloom pancha + crimson/gold zari lower border + crisp sacred thread + warm saffron angavastram!
      band(0.00, 0.56, '#FAF1DD', 0);
      // Subtle traditional pancha front pleat lines
      ctx.strokeStyle = 'rgba(130, 96, 66, 0.35)'; ctx.lineWidth = 4;
      for (const pu of [0.46, 0.50, 0.54]) {
        const [x0, y0] = uv(pu, 0.52), [x1, y1] = uv(pu, 0.14);
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
      }
      zariBorder(0.08, 0.21, '#F2BE36', '#B8222E');
      band(0.50, 0.57, '#C42832', 4); // Waist dhoti fold band
      band(0.52, 0.55, '#F2BE36', 0);
      // Warm peach upper torso skin + sacred thread (jandhyam) cleanly visible!
      band(0.57, 1.00, '#F5CEAA', 0);
      const [jx0, jy0] = uv(0.40, 0.94), [jx1, jy1] = uv(0.60, 0.55);
      ctx.strokeStyle = PLUM_HEX; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(jx0, jy0); ctx.lineTo(jx1, jy1); ctx.stroke();
      ctx.strokeStyle = '#FFFDF5'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(jx0, jy0); ctx.lineTo(jx1, jy1); ctx.stroke();
      // Signature saffron-gold Telugu scholar angavastram draped diagonally 360°!
      diagDrape('#EC8B18', '#F8D050', 96);
    } else if (tmpl === 'emperor') {
      // Emperor Sri Krishnadevaraya: Deep royal crimson brocade angarkha + gold motifs + vaddanam belt + emerald stole + pearl haram!
      band(0.00, 0.28, '#FAF0DA', 4);
      zariBorder(0.06, 0.18, '#F2BE36', '#8C1426');
      band(0.28, 1.00, '#9E182D', 5);
      // Subtle golden brocade lotus diamond motifs across 360°
      ctx.fillStyle = 'rgba(248, 206, 86, 0.30)';
      for (let r = 0; r < 5; r++) for (let c = 0; c < 14; c++) {
        const x = c * 74 + (r % 2) * 37, y = 45 + r * 62;
        ctx.beginPath(); ctx.moveTo(x, y - 10); ctx.lineTo(x + 9, y); ctx.lineTo(x, y + 10); ctx.lineTo(x - 9, y); ctx.closePath(); ctx.fill();
      }
      // Ornate golden royal waistband (vaddanam) 360°
      band(0.32, 0.43, '#E8AE26', 6);
      // Emerald silk royal shoulder stole + grand layered gold/pearl haram!
      diagDrape('#187A52', '#F4C642', 72);
      necklace(0.92, 0.14, '#FFF8E2', '#1EB86C', 2);
      necklace(0.90, 0.18, '#F4C43A', '#E02438', 1);
    } else if (tmpl === 'tatacharya') {
      // Rajaguru Tatacharya: Immaculate silk pancha + grand pompous royal purple-maroon double-zari shawl!
      band(0.00, 0.56, '#FBF3E2', 0);
      zariBorder(0.08, 0.22, '#F4C238', '#5E1A58');
      band(0.56, 1.00, '#F4C9A4', 0);
      band(0.49, 0.58, '#5E1A58', 5);
      band(0.51, 0.56, '#F4C238', 0);
      diagDrape('#621B5C', '#F4C43A', 124);
      necklace(0.92, 0.11, '#8C5228', '#F4C43A', 1); // Rudraksha/gold beads
    } else if (tmpl === 'minister') {
      // Mahamantri Timmarusu: Deep forest-emerald silk angarkha + gold placket + cream cummerbund + ochre shawl
      band(0.00, 0.25, '#F6ECD4', 4);
      band(0.25, 1.00, '#1D5E44', 5);
      band(0.36, 0.46, '#F4E8CA', 5);
      band(0.39, 0.43, '#E8B230', 0);
      // Center placket & gold buttons on front
      const [px0, py0] = uv(0.50, 0.94), [px1, py1] = uv(0.50, 0.46);
      ctx.strokeStyle = '#F2C038'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(px0, py0); ctx.lineTo(px1, py1); ctx.stroke();
      for (const bv of [0.80, 0.68, 0.56]) {
        const [bx, by] = uv(0.50, bv);
        ctx.fillStyle = '#F4C43A'; ctx.strokeStyle = PLUM_HEX; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(bx, by, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      diagDrape('#D49228', '#FFF2C2', 64);
    } else if (tmpl === 'pandit') {
      // Arrogant Visiting Pandit: Bright saffron-ochre silk robe + thick maroon zari + heavy rudraksha mala
      band(0.00, 1.00, '#DC7E1C', 0);
      zariBorder(0.08, 0.24, '#F4C842', '#7C1A22');
      band(0.46, 0.55, '#7C1A22', 5);
      band(0.48, 0.53, '#F4C842', 0);
      necklace(0.90, 0.15, '#6B3418', '#F2BE36', 2);
    } else if (tmpl === 'guard') {
      // Vijayanagara Palace Guard: Terracotta tunic + brass-studded cross-straps + heavy brass waist belt
      band(0.00, 0.22, '#7C2018', 5);
      band(0.18, 0.25, '#E6B02E', 4);
      band(0.25, 1.00, '#B53426', 0);
      band(0.42, 0.53, '#3E2418', 6);
      // Brass buckle front
      const [bx, by] = uv(0.50, 0.475);
      ctx.fillStyle = '#F2BE36'; ctx.strokeStyle = PLUM_HEX; ctx.lineWidth = 4;
      ctx.fillRect(bx - 22, by - 18, 44, 36); ctx.strokeRect(bx - 22, by - 18, 44, 36);
      // Crisscrossed leather harness straps front & back
      for (const [u0, u1] of [[0.38, 0.62], [0.62, 0.38], [0.88, 1.12], [-0.12, 0.12]]) {
        const [x0, y0] = uv(u0, 0.96), [x1, y1] = uv(u1, 0.48);
        ctx.strokeStyle = PLUM_HEX; ctx.lineWidth = 26; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
        ctx.strokeStyle = '#5C321C'; ctx.lineWidth = 18; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
      }
    } else if (tmpl === 'sarada') {
      // Sarada / Telugu Village Woman: Peacock-teal Kanjeevaram silk saree + gold zari + crimson pallu + gold necklace!
      band(0.00, 1.00, '#16808C', 0);
      // Subtle woven gold silk checks
      ctx.strokeStyle = 'rgba(248, 208, 92, 0.24)'; ctx.lineWidth = 3;
      for (let x = 0; x < W; x += 48) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
      for (let y = 0; y < H; y += 48) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
      zariBorder(0.07, 0.22, '#F4C640', '#B61E34');
      // Crimson blouse sleeve edge top + crimson-gold saree pallu drape 360°!
      band(0.76, 1.00, '#B81E34', 4);
      diagDrape('#C42038', '#F6C844', 102);
      necklace(0.92, 0.13, '#F4C43A', '#D81E32', 1);
    } else if (tmpl === 'thief') {
      // Night Thief / Greedy Merchant: Earthy coarse striped dhoti + indigo waist tie + cloth loot sling
      band(0.00, 0.56, '#6E503B', 0);
      ctx.fillStyle = 'rgba(30,22,18,0.22)';
      for (let x = 0; x < W; x += 28) ctx.fillRect(x, H * 0.44, 6, H * 0.56);
      band(0.56, 1.00, '#3C4662', 5);
      band(0.49, 0.58, '#262C3E', 5);
      diagDrape('#8C6B48', '#4A3622', 42);
    }
  }, true);

// ------------------------------------------------------------------ 5. Authentic 3D Indian Headwear (Snug 360° on Plump Head!)
const IndianHeadwear = ({spec, W, HH, D, inkT}) => {
  const hw = spec.headwear || 'none';
  if (hw === 'none') return null;
  const R = W * 0.5, RD = D * 0.5, dy = D / W;

  const geos = useMemo(() => {
    const sph = (rx, ry, rz) => { const g = new THREE.SphereGeometry(1, 28, 18); g.scale(rx, ry, rz); return g; };
    const cyl = (r1, r2, h, sy = 1) => { const g = new THREE.CylinderGeometry(r2, r1, h, 36); g.scale(1, 1, sy); return g; };
    // Curved braided Sikha (pilaka) curving cleanly back-and-up from rear crown (subtle iconic peek even from 0° front!)
    const sikhaCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, HH * 0.42, -RD * 0.72),
      new THREE.Vector3(0.02, HH * 0.54, -RD * 0.96),
      new THREE.Vector3(0.05, HH * 0.46, -RD * 1.15),
      new THREE.Vector3(0.07, HH * 0.30, -RD * 1.22),
    ]);
    const sikhaTube = new THREE.TubeGeometry(sikhaCurve, 18, W * 0.048, 10, false);
    const sikhaKnot = sph(W * 0.088, W * 0.082, W * 0.088);
    // Crown tiers (Vijayanagara Kirita)
    const crownBase = cyl(R * 1.02, R * 0.96, 0.085, dy * 1.02);
    const crownMid  = cyl(R * 0.86, R * 0.66, 0.145, dy * 0.98);
    const crownTop  = cyl(R * 0.58, R * 0.24, 0.125, dy * 0.95);
    const kalasha   = sph(W * 0.08, W * 0.11, W * 0.08);
    const gem       = sph(W * 0.075, W * 0.095, W * 0.045);
    // Folded Silk Turban (Peta / Talapaga)
    const turbRing1 = new THREE.TorusGeometry(R * 0.86, W * 0.115, 14, 34); turbRing1.rotateX(Math.PI / 2); turbRing1.scale(1.06, 1.0, dy * 1.06);
    const turbRing2 = new THREE.TorusGeometry(R * 0.72, W * 0.105, 14, 34); turbRing2.rotateX(Math.PI / 2); turbRing2.scale(1.04, 1.0, dy * 1.04);
    const turbCrown = sph(R * 0.88, HH * 0.26, RD * 0.90);
    // Palace Guard Conical Bronze Helmet
    const helmRim   = cyl(R * 1.06, R * 1.02, 0.06, dy * 1.03);
    const helmCone  = new THREE.ConeGeometry(R * 0.98, HH * 0.56, 32); helmCone.scale(1, 1, dy);
    const plume     = sph(W * 0.07, W * 0.18, W * 0.14);
    // Woman's Jasmine Hair Bun (Koppu + Mallepulu)
    const bun       = sph(R * 0.40, R * 0.36, R * 0.36);
    const flower    = sph(W * 0.055, W * 0.055, W * 0.055);
    return {sikhaTube, sikhaKnot, crownBase, crownMid, crownTop, kalasha, gem, turbRing1, turbRing2, turbCrown, helmRim, helmCone, plume, bun, flower};
  }, [W, HH, D]);

  const darkM = useMemo(() => ricksToonMat(spec.hairCol || '#1D1419'), [spec.hairCol]);
  const goldM = useMemo(() => ricksToonMat('#F2B828', {tint: 0.22, shadowLo: 0.84}), []);
  const crimM = useMemo(() => ricksToonMat('#B81B30'), []);
  const emerM = useMemo(() => ricksToonMat('#1EB86C', {tint: 0.15}), []);
  const clothM = useMemo(() => ricksToonMat(spec.turbanCol || '#F6EBD4'), [spec.turbanCol]);
  const bandM = useMemo(() => ricksToonMat(spec.bandCol || '#E6A826'), [spec.bandCol]);
  const whiteM = useMemo(() => ricksToonMat('#FFFDF6', {tint: 0.15, shadowLo: 0.90}), []);

  if (hw === 'sikha' || hw === 'sikha_elder') {
    const sc = hw === 'sikha_elder' ? 1.15 : 1.0;
    return (
      <group scale={sc}>
        <RicksInked geo={geos.sikhaTube} mat={darkM} outline={inkT * 0.72} />
        <RicksInked geo={geos.sikhaKnot} mat={darkM} outline={inkT * 0.72} position={[0.02, HH * 0.50, -RD * 0.90]} />
      </group>
    );
  }
  if (hw === 'kirita') {
    return (
      <group position={[0, HH * 0.06, 0]}>
        <RicksInked geo={geos.crownBase} mat={crimM} outline={inkT * 0.85} position={[0, HH * 0.34, 0]} />
        <RicksInked geo={geos.crownMid}  mat={goldM} outline={inkT * 0.88} position={[0, HH * 0.45, 0]} />
        <RicksInked geo={geos.crownTop}  mat={goldM} outline={inkT * 0.85} position={[0, HH * 0.58, 0]} />
        <RicksInked geo={geos.kalasha}   mat={goldM} outline={inkT * 0.70} position={[0, HH * 0.69, 0]} />
        <RicksInked geo={geos.gem}       mat={emerM} outline={inkT * 0.55} position={[0, HH * 0.46, RD * 0.86]} />
        {/* Golden royal ear-studs (kundalas) */}
        {[-1, 1].map((s) => (
          <RicksInked key={s} geo={geos.flower} mat={goldM} outline={inkT * 0.5} position={[s * R * 1.04, -HH * 0.14, 0.02]} />
        ))}
      </group>
    );
  }
  if (hw === 'minister_turban' || hw === 'pandit_turban' || hw === 'thief_cloth') {
    const tiltZ = hw === 'pandit_turban' ? 0.08 : hw === 'thief_cloth' ? -0.07 : 0.0;
    const liftY = hw === 'pandit_turban' ? HH * 0.10 : hw === 'minister_turban' ? HH * 0.07 : HH * 0.03;
    return (
      <group position={[0, liftY, 0]} rotation={[0, 0, tiltZ]}>
        <RicksInked geo={geos.turbCrown} mat={clothM} outline={inkT * 0.85} position={[0, HH * 0.42, 0]} />
        <RicksInked geo={geos.turbRing1} mat={clothM} outline={inkT * 0.88} position={[0, HH * 0.32, 0]} />
        <RicksInked geo={geos.turbRing2} mat={bandM}  outline={inkT * 0.78} position={[0, HH * 0.42, 0]} />
        {hw !== 'thief_cloth' && (
          <RicksInked geo={geos.gem} mat={hw === 'pandit_turban' ? goldM : crimM} outline={inkT * 0.55} position={[0, HH * 0.42, RD * 1.04]} />
        )}
        {hw === 'thief_cloth' && (
          <RicksInked geo={geos.sikhaKnot} mat={clothM} outline={inkT * 0.70} position={[R * 0.96, HH * 0.34, 0.02]} />
        )}
      </group>
    );
  }
  if (hw === 'guard_helmet') {
    return (
      <group>
        <RicksInked geo={geos.helmRim}  mat={goldM} outline={inkT * 0.85} position={[0, HH * 0.31, 0]} />
        <RicksInked geo={geos.helmCone} mat={goldM} outline={inkT * 0.88} position={[0, HH * 0.57, 0]} />
        <RicksInked geo={geos.plume}    mat={crimM} outline={inkT * 0.72} position={[0, HH * 0.82, -0.02]} rotation={[-0.35, 0, 0]} />
      </group>
    );
  }
  if (hw === 'jasmine_bun') {
    return (
      <group>
        <RicksInked geo={geos.bun} mat={darkM} outline={inkT * 0.82} position={[0, HH * 0.14, -RD * 1.04]} />
        {/* Ring of crisp white Telugu mallepulu (jasmine flowers) circling the rear bun! */}
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
          const a = (i / 8) * Math.PI * 2;
          return (
            <RicksInked
              key={i}
              geo={geos.flower}
              mat={whiteM}
              outline={inkT * 0.45}
              position={[Math.cos(a) * R * 0.40, HH * 0.14 + Math.sin(a) * R * 0.36, -RD * 0.94]}
            />
          );
        })}
        {/* Delicate gold jhumka earrings */}
        {[-1, 1].map((s) => (
          <RicksInked key={s} geo={geos.flower} mat={goldM} outline={inkT * 0.45} position={[s * R * 1.02, -HH * 0.10, 0.02]} />
        ))}
      </group>
    );
  }
  return null;
};

// ------------------------------------------------------------------ 6. Authentic Indian Hand Props
const PBox = ({size, color, outline = 0.006, ...p}) => {
  const g = useMemo(() => new THREE.BoxGeometry(...size), [size.join()]);
  const m = useMemo(() => ricksToonMat(color), [color]);
  return <RicksInked geo={g} mat={m} outline={outline} {...p} />;
};
const PCyl = ({args, color, outline = 0.006, ...p}) => {
  const g = useMemo(() => new THREE.CylinderGeometry(...args), [args.join()]);
  const m = useMemo(() => ricksToonMat(color), [color]);
  return <RicksInked geo={g} mat={m} outline={outline} {...p} />;
};

export const PalmLeafProp = () => (
  <group position={[0, 0.04, 0.05]} rotation={[0.25, 0.18, -0.18]}>
    <PBox size={[0.24, 0.065, 0.042]} color="#D6B06C" outline={0.006} />
    <PBox size={[0.024, 0.072, 0.048]} color="#B8222E" outline={0.004} position={[0, 0, 0]} />
  </group>
);
export const RoyalScrollProp = () => (
  <group position={[0, 0.05, 0.05]} rotation={[0.20, 0.10, 0.35]}>
    <PCyl args={[0.028, 0.028, 0.26, 18]} color="#F8EED4" outline={0.006} />
    <PCyl args={[0.032, 0.032, 0.04, 18]} color="#E6AE26" outline={0.005} position={[0, 0.13, 0]} />
    <PCyl args={[0.032, 0.032, 0.04, 18]} color="#E6AE26" outline={0.005} position={[0, -0.13, 0]} />
    <PCyl args={[0.031, 0.031, 0.038, 18]} color="#B81E30" outline={0.004} position={[0, 0, 0]} />
  </group>
);
export const IvoryStaffProp = () => (
  <group position={[0.02, -0.10, 0.04]}>
    <PCyl args={[0.016, 0.014, 0.92, 14]} color="#EADEC8" outline={0.005} />
    <PCyl args={[0.026, 0.020, 0.08, 14]} color="#F0B828" outline={0.005} position={[0, 0.46, 0]} />
  </group>
);
export const ScriptureStackProp = () => (
  <group position={[0, 0.06, 0.06]} rotation={[0.18, 0, 0]}>
    <PBox size={[0.24, 0.14, 0.16]} color="#C8302A" outline={0.007} />
    <PBox size={[0.25, 0.026, 0.17]} color="#F4C438" outline={0.004} position={[0, 0, 0]} />
    <PBox size={[0.03, 0.15, 0.17]} color="#F4C438" outline={0.004} position={[0, 0, 0]} />
  </group>
);
export const RoyalSpearProp = () => (
  <group position={[0.03, 0.12, 0.04]}>
    <PCyl args={[0.015, 0.015, 1.38, 12]} color="#6E3B1E" outline={0.005} />
    <PCyl args={[0.002, 0.048, 0.22, 12]} color="#E8B838" outline={0.006} position={[0, 0.78, 0]} />
    <PCyl args={[0.032, 0.024, 0.06, 12]} color="#C8202E" outline={0.005} position={[0, 0.64, 0]} />
  </group>
);
export const BrassPotProp = () => {
  const g = useMemo(() => new THREE.SphereGeometry(0.11, 20, 16), []);
  const m = useMemo(() => ricksToonMat('#E6A828'), []);
  return (
    <group position={[0, 0.05, 0.06]}>
      <RicksInked geo={g} mat={m} outline={0.007} />
      <PCyl args={[0.068, 0.052, 0.06, 18]} color="#F2C038" outline={0.005} position={[0, 0.11, 0]} />
    </group>
  );
};
export const CoinSackProp = () => {
  const g = useMemo(() => { const s = new THREE.SphereGeometry(0.11, 18, 14); s.scale(1, 1.15, 0.92); return s; }, []);
  const m = useMemo(() => ricksToonMat('#B8925A'), []);
  return (
    <group position={[0, -0.02, 0.05]}>
      <RicksInked geo={g} mat={m} outline={0.007} />
      <PCyl args={[0.045, 0.055, 0.05, 14]} color="#8C2A24" outline={0.005} position={[0, 0.12, 0]} />
    </group>
  );
};

// ------------------------------------------------------------------ 7. IK Limbs + Complete 360° Indian Character Component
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
const Noodle = ({pts, r}) => {
  const geo = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), 20, r, 10, false), [JSON.stringify(pts), r]);
  return <mesh geometry={geo} material={PLUM_BASIC} castShadow />;
};
const armPose = (pose, sx, BW, BH, BD) => {
  const yc = BH * 0.5;
  const side = (yn) => sx * (bodyHalfW(BW, yn) + 0.014);
  if (pose === 'hips')  return [[side(-0.28), yc - BH * 0.14, 0.02], [sx, -0.3, -0.1]];
  if (pose === 'belly') return [[sx * BW * 0.15, yc - BH * 0.16, BD * 0.54], [sx * 0.9, -0.5, 0.0]];
  if (pose === 'hold')  return [[sx * BW * 0.36, yc - BH * 0.02, BD * 0.78], [sx * 0.9, -0.6, 0.0]];
  if (pose === 'show')  return [[sx * BW * 0.62, yc + BH * 0.12, BD * 0.72], [sx * 0.8, -0.8, -0.1]];
  if (pose === 'namaste') return [[sx * BW * 0.10, yc + BH * 0.18, BD * 0.72], [sx * 0.9, -0.5, -0.1]];
  if (pose === 'staff') return [[sx * BW * 0.68, yc + BH * 0.04, BD * 0.58], [sx * 0.7, -0.4, -0.2]];
  if (pose === 'up')    return [[sx * BW * 0.72, yc + BH * 0.84, BD * 0.22], [sx, -0.25, -0.15]];
  return [[side(-0.42) + sx * 0.05, yc - BH * 0.32, 0.01], [sx * 0.7, 0.0, -0.5]];
};

export const IndianPerson = ({
  role, face = 'calm', position = [0, 0, 0], rotY = 0,
  armL = 'hips', armR = 'hips', propL = null, propR = null,
}) => {
  const spec = VIJAYANAGARA_CAST[role];
  const W = spec.W || 0.45, HH = W * (spec.hh || 0.96), D = W * 0.88;
  const BW = W * (spec.bw || 0.72), BH = W * (spec.bh || 1.02), BD = BW * 0.84;
  const LEG = BH * (spec.leg || 1.14), limbR = W * 0.036, inkT = W * 0.034;

  const {headGeo, bodyGeo, headMat, bodyMat} = useMemo(() => {
    const hg = makeRicksHeadGeo(W, HH, D);
    const bg = makeRicksBeanGeo(BW, BH, BD);
    const hbb = hg.boundingBox;
    return {
      headGeo: hg,
      bodyGeo: bg,
      headMat: ricksToonMat('#FFF2DF', {
        tint: 0.28, shadowLo: 0.88, rim: '#F6DFCC',
        wrapMap: paintIndianHair360(spec.hairStyle, spec.hairCol || '#1D1419'),
        frontMap: paintIndianFace(role, face, spec),
        bmin: hbb.min.toArray(), bsize: hbb.getSize(new THREE.Vector3()).toArray(),
      }),
      bodyMat: ricksToonMat('#FFFFFF', {
        tint: 0.34, shadowLo: 0.80, rim: '#D8C8BC',
        wrapMap: paintIndianCoat360(role, spec),
      }),
    };
  }, [role, face]);

  const hipY = LEG + 0.022;
  const hipDx = BW * 0.23;
  const seg = (LEG + 0.022) * 0.502;
  const mkLeg = (sx) => {
    const hip = [sx * hipDx, hipY, 0];
    const ank = [sx * (hipDx + 0.020), 0.020, 0.01];
    const knee = solveIK(hip, ank, seg, seg, [sx * 0.12, 0, 1]).toArray();
    const toe = [ank[0] + sx * 0.032, 0.018, ank[2] + 0.088];
    return {pts: [hip, knee, ank], foot: [ank, [ank[0] + sx * 0.016, 0.019, ank[2] + 0.044], toe], ank};
  };
  const la = BH * 0.44;
  const mkArm = (pose, sx) => {
    const sh = [sx * (bodyHalfW(BW, 0.52) - 0.012), BH * 0.76, 0.008];
    const [t, bend] = armPose(pose, sx, BW, BH, BD);
    const el = solveIK(sh, t, la, la, bend).toArray();
    return {pts: [sh, el, t], hand: t};
  };

  const L = mkLeg(-1), R = mkLeg(1);
  const aL = mkArm(armL, -1), aR = mkArm(armR, 1);

  return (
    <group position={position} rotation={[0, THREE.MathUtils.degToRad(rotY), 0]}>
      {[L, R].map((l, i) => (
        <group key={i}>
          <Noodle pts={l.pts} r={limbR * 1.02} />
          <Noodle pts={l.foot} r={limbR * 1.04} />
          <mesh position={l.ank} material={PLUM_BASIC}><sphereGeometry args={[limbR * 1.04, 10, 8]} /></mesh>
        </group>
      ))}
      <group position={[0, hipY - 0.024, 0]}>
        <RicksInked geo={bodyGeo} mat={bodyMat} outline={inkT} position={[0, BH * 0.5, 0]} />
        {[aL, aR].map((a, i) => (
          <group key={i}>
            <Noodle pts={a.pts} r={limbR} />
            <mesh position={a.hand} material={PLUM_BASIC} castShadow><sphereGeometry args={[limbR * 1.72, 14, 12]} /></mesh>
            {i === 0 && propL && <group position={a.hand}>{propL}</group>}
            {i === 1 && propR && <group position={a.hand}>{propR}</group>}
          </group>
        ))}
        <group position={[0, BH + HH * 0.34, BD * 0.08]}>
          <RicksInked geo={headGeo} mat={headMat} outline={inkT} />
          <IndianHeadwear spec={spec} W={W} HH={HH} D={D} inkT={inkT} />
        </group>
      </group>
    </group>
  );
};

// ------------------------------------------------------------------ 8. Official 8-Role Vijayanagara / Tenali Cast Registry
export const VIJAYANAGARA_CAST = {
  tenali: {
    label: 'Tenali Ramakrishna',
    teLabel: 'తెనాలి రామకృష్ణుడు',
    W: 0.45, hh: 0.96, bw: 0.70, bh: 1.02, leg: 1.16,
    hairStyle: 'shaved_sikha', hairCol: '#1D1419', headwear: 'sikha',
    mark: 'namam_slim', costume: 'tenali',
  },
  krishnadevaraya: {
    label: 'Sri Krishnadevaraya',
    teLabel: 'శ్రీకృష్ణదేవరాయలు',
    W: 0.47, hh: 0.96, bw: 0.80, bh: 1.08, leg: 1.12,
    hairStyle: 'hat_sides', hairCol: '#1C141A', headwear: 'kirita',
    mark: 'royal_tilak', mustache: 'royal', thickBrows: true, costume: 'emperor',
  },
  tatacharya: {
    label: 'Rajaguru Tatacharya',
    teLabel: 'రాజగురు తాతాచార్యులు',
    W: 0.45, hh: 0.97, bw: 0.76, bh: 1.10, leg: 1.18,
    hairStyle: 'shaved_sikha', hairCol: '#5B5660', headwear: 'sikha_elder',
    mark: 'namam_bold', thickBrows: true, costume: 'tatacharya',
  },
  timmarusu: {
    label: 'Mahamantri Timmarusu',
    teLabel: 'మహామంత్రి తిమ్మరుసు',
    W: 0.44, hh: 0.97, bw: 0.68, bh: 1.08, leg: 1.22,
    hairStyle: 'hat_sides', hairCol: '#C8CCD6', headwear: 'minister_turban',
    turbanCol: '#F6EBD4', bandCol: '#E6A826',
    mark: 'sandal_tilak', mustache: 'elder', costume: 'minister',
  },
  pandit: {
    label: 'Visiting Pandit',
    teLabel: 'గర్విష్టి పండితుడు',
    W: 0.46, hh: 0.94, bw: 0.82, bh: 1.00, leg: 1.06,
    hairStyle: 'hat_sides', hairCol: '#1D151B', headwear: 'pandit_turban',
    turbanCol: '#D44820', bandCol: '#F2BE36',
    mark: 'vibhuti', mustache: 'pointed', thickBrows: true, costume: 'pandit',
  },
  guard: {
    label: 'Palace Guard',
    teLabel: 'రాజభటుడు',
    W: 0.44, hh: 0.96, bw: 0.72, bh: 1.08, leg: 1.20,
    hairStyle: 'hat_sides', hairCol: '#1C1418', headwear: 'guard_helmet',
    mark: 'red_tilak', mustache: 'royal', thickBrows: true, costume: 'guard',
  },
  sarada: {
    label: 'Sarada (Wife)',
    teLabel: 'శారద (భార్య)',
    W: 0.43, hh: 0.95, bw: 0.68, bh: 1.00, leg: 1.12,
    hairStyle: 'woman_part', hairCol: '#181116', headwear: 'jasmine_bun',
    mark: 'bottu', female: true, costume: 'sarada',
  },
  thief: {
    label: 'Night Thief / Merchant',
    teLabel: 'దొంగ / వర్తకుడు',
    W: 0.43, hh: 0.96, bw: 0.64, bh: 1.02, leg: 1.18,
    hairStyle: 'hat_sides', hairCol: '#1C161C', headwear: 'thief_cloth',
    turbanCol: '#2B3654', bandCol: '#5E4B38',
    mark: 'none', mustache: 'crooked', costume: 'thief',
  },
};
