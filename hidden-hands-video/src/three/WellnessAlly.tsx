// @ts-nocheck
/**
 * WellnessAlly.tsx — Ultra-Cute Pocket-Sized Fluffy Cloud Companion (v3 Cute Redesign)
 * Faithful to Sketch #1 (clean floating cloud, zero torso/scarf), engineered for maximum appeal/cuteness:
 *   - Plump, chubby marshmallow-fluffy cloud silhouette (compact ~1.28:1 ratio — NOT a wide thought bubble!)
 *   - Baby-schema cute face: BIG round glossy eyes placed lower & wider with dual catchlights + soft lower iris sheen,
 *     warm peach-pink rosy blush ovals right under eyes, ultra-dainty mini eyebrows, and a TINY sweet mouth
 *     tucked high right between the lower eyes!
 *   - Zero thought-bubble dots — instead, 2 adorable tiny stubby inked cloud-paws tucked gently at its lower sides
 *     so it immediately reads as an irresistibly cute living buddy!
 *   - Matched bold #2D1E28 MindCastKit ink outlines + soft creamy-white & pastel sky-mint cel glow.
 */
import * as THREE from 'three';
import React, {useMemo} from 'react';
import {PLUM_HEX, RicksInked, ricksToonMat} from './RicksThreeKit';

const _cloudTexCache = {};
const makeCanvasTex = (key, w, h, drawFn) => {
  if (_cloudTexCache[key]) return _cloudTexCache[key];
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  drawFn(cv.getContext('2d'), w, h);
  const tx = new THREE.CanvasTexture(cv);
  tx.colorSpace = THREE.SRGBColorSpace;
  tx.anisotropy = 8;
  tx.needsUpdate = true;
  _cloudTexCache[key] = tx;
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

/**
 * 1024x1024 Ultra-Cute Baby-Schema Face Texture (Kirby x Sanrio x Ghibli x MindCastKit ink!)
 * Big glossy soulful eyes lower & wider, warm peachy blush, tiny sweet mouth nestled between eyes, dainty brows!
 */
const paintCuteCloudFaceTex = (exprKey, lookX = 0, lookY = 0, talkStage = 0, blink = false) => {
  const lkX = Math.round(lookX * 10);
  const lkY = Math.round(lookY * 10);
  const key = `cute_cloud_face_v3_${exprKey}_${lkX}_${lkY}_${talkStage}_${blink ? 1 : 0}`;
  return makeCanvasTex(key, 1024, 1024, (ctx, S) => {
    const P = (x, y) => [(x + 1) * 0.5 * S, (1 - (y + 1) * 0.5) * S];
    const px = (v) => v * 0.5 * S;

    // Baby-schema proportions: eyes WIDER & LOWER, mouth TINY & HIGH right between lower eyes!
    const EX = 0.34, EY = -0.02, BY = 0.24, MY = -0.11;

    const oval = (x, y, rx, ry, col) => {
      const [cx, cy] = P(x, y);
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.ellipse(cx, cy, px(rx), px(ry), 0, 0, Math.PI * 2);
      ctx.fill();
    };
    const stroke = (pts, w, col = PLUM_HEX) => {
      ctx.strokeStyle = col;
      ctx.lineWidth = px(w);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      drawSmoothCurve(ctx, pts.map(([x, y]) => P(x, y)));
      ctx.stroke();
    };
    const arcPts = (cx, cy, rx, ry, a0, a1, n = 18) =>
      Array.from({length: n + 1}, (_, k) => {
        const a = (a0 + (a1 - a0) * k / n) * Math.PI / 180;
        return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)];
      });

    // 1. Warm peachy-pink rosy blush ovals sitting sweetly right below outer eyes!
    [-1, 1].forEach((sx) => {
      const [cx, cy] = P(sx * 0.53, -0.17);
      const gr = ctx.createRadialGradient(cx, cy, 4, cx, cy, px(0.165));
      gr.addColorStop(0.0, 'rgba(255, 142, 156, 0.68)');
      gr.addColorStop(0.55, 'rgba(255, 160, 170, 0.36)');
      gr.addColorStop(1.0, 'rgba(255, 168, 176, 0.0)');
      ctx.fillStyle = gr;
      ctx.beginPath();
      ctx.ellipse(cx, cy, px(0.165), px(0.112), 0, 0, Math.PI * 2);
      ctx.fill();
    });

    // 2. BIG, ROUND, GLOSSY SOULFUL EYES (instantly 10x cuter than small dot eyes!)
    const ox = lookX * 0.055;
    const oy = lookY * 0.040;
    [-1, 1].forEach((sx) => {
      const x = sx * EX + ox;
      const y = EY + oy;
      if (blink || exprKey === 'happy') {
        // Joyful warm happy curved eyes (used on celebratory relief hop!) or blink
        stroke(arcPts(x, y - 0.04, 0.125, 0.105, 162, 18), 0.054);
      } else {
        const rx = exprKey === 'startled' ? 0.132 : 0.122;
        const ry = exprKey === 'startled' ? 0.156 : exprKey === 'listening' ? 0.146 : exprKey === 'empathetic' ? 0.132 : 0.138;
        const [cx, cy] = P(x, y);

        // Deep glossy plum-ink eye body
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(cx, cy, px(rx), px(ry), 0, 0, Math.PI * 2);
        ctx.fillStyle = '#261822';
        ctx.fill();
        ctx.clip();

        // Soft warm luminous lower-iris sheen (makes eyes look huge, warm & alive like Pixar/Kirby!)
        const sheenG = ctx.createRadialGradient(cx, cy + px(ry * 0.68), 2, cx, cy + px(ry * 0.55), px(rx * 1.05));
        sheenG.addColorStop(0.0, 'rgba(138, 198, 212, 0.72)');
        sheenG.addColorStop(0.55, 'rgba(92, 132, 152, 0.30)');
        sheenG.addColorStop(1.0, 'rgba(38, 24, 34, 0.0)');
        ctx.fillStyle = sheenG;
        ctx.fillRect(cx - px(rx * 1.2), cy - px(ry * 1.2), px(rx * 2.4), px(ry * 2.4));
        ctx.restore();

        // Big juicy upper-left highlight sparkle + sweet lower-right mini sparkle!
        oval(x - 0.036 + ox * 0.2, y + 0.048 + oy * 0.2, 0.044, 0.048, '#FFFFFF');
        oval(x + 0.040 + ox * 0.2, y - 0.042 + oy * 0.2, 0.020, 0.022, 'rgba(255, 255, 255, 0.92)');
        oval(x - 0.048 + ox * 0.2, y - 0.015 + oy * 0.2, 0.012, 0.013, 'rgba(255, 255, 255, 0.65)');
      }
    });

    // 3. ULTRA-DAINTY, SHORT, SOFT MINI-EYEBROWS (zero harsh thick angry bars!)
    [-1, 1].forEach((sx) => {
      const x = sx * EX;
      if (exprKey === 'empathetic') {
        const inn = [x - sx * 0.068, BY + 0.042];
        const out = [x + sx * 0.075, BY - 0.022];
        stroke([out, [(inn[0] + out[0]) * 0.5, (inn[1] + out[1]) * 0.5 + 0.012], inn], 0.034);
      } else if (exprKey === 'startled') {
        // High surprised lifted mini arches during pillow slams!
        stroke(arcPts(x, BY + 0.040, 0.082, 0.056, 152, 28), 0.034);
      } else if (exprKey === 'speaking' || exprKey === 'happy') {
        stroke(arcPts(x, BY - 0.008, 0.078, 0.046, 152, 28), 0.034);
      } else if (exprKey === 'listening') {
        const lift = sx > 0 ? 0.028 : -0.004;
        stroke(arcPts(x, BY - 0.012 + lift, 0.072, 0.040, 152, 28), 0.034);
      } else {
        stroke(arcPts(x, BY - 0.022, 0.074, 0.034, 150, 30), 0.032);
      }
    });

    // 4. TINY SWEET MOUTH TUCKED HIGH RIGHT BETWEEN THE EYES (4 crisp lip-sync stages: 0 closed -> 1/2/3 open!)
    if (talkStage > 0) {
      const w = talkStage === 1 ? 0.072 : talkStage === 2 ? 0.106 : 0.132;
      const dep = talkStage === 1 ? 0.062 : talkStage === 2 ? 0.105 : 0.145;
      const top = [[-w, MY + 0.022], [0, MY + 0.010], [w, MY + 0.022]];
      const bot = [
        [w, MY + 0.022],
        [w * 0.72, MY - dep * 0.82],
        [0, MY - dep],
        [-w * 0.72, MY - dep * 0.82],
        [-w, MY + 0.022],
      ];
      ctx.save();
      drawSmoothCurve(ctx, [...top, ...bot.slice(1)].map(([x, y]) => P(x, y)), true);
      ctx.fillStyle = '#6E2534';
      ctx.fill();
      ctx.clip();
      oval(0, MY - dep * 0.72, w * 0.74, dep * 0.56, '#FF8E9B');
      ctx.restore();
      stroke(top, 0.036);
      stroke(bot, 0.038);
    } else if (exprKey === 'startled') {
      // Cute surprised round "O" mouth during pillow slam flinch!
      oval(0, MY - 0.022, 0.064, 0.076, PLUM_HEX);
      oval(0, MY - 0.030, 0.038, 0.044, '#FF8E9B');
    } else if (exprKey === 'listening') {
      oval(0, MY - 0.018, 0.042, 0.048, PLUM_HEX);
      oval(0, MY - 0.024, 0.022, 0.026, '#FF8E9B');
    } else if (exprKey === 'empathetic') {
      stroke(arcPts(0, MY - 0.052, 0.072, 0.044, 34, 146), 0.038);
    } else {
      stroke(arcPts(0, MY + 0.048, 0.095, 0.072, 205, 335), 0.040);
    }
  });
};

/**
 * Classic super-cute fluffy baby-cloud silhouette:
 * Plump flat-cozy base + 4 bouncy distinct rounded cumulus puffs (faithful to Sketch #1!).
 */
const makeCuteCloudGeo = () => {
  const puffs = [
    {cx: -0.40, cy: -0.06, r: 0.27}, // plump left side puff
    {cx: -0.18, cy:  0.17, r: 0.27}, // bouncy upper-left puff
    {cx:  0.17, cy:  0.22, r: 0.31}, // iconic taller upper-right cloud puff (Sketch #1!)
    {cx:  0.42, cy: -0.05, r: 0.27}, // plump right side puff
    {cx:  0.18, cy: -0.16, r: 0.24}, // cozy flat-rounded lower right
    {cx: -0.18, cy: -0.16, r: 0.24}, // cozy flat-rounded lower left
  ];

  const N = 144;
  const rawPts = [];
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2;
    const dx = Math.cos(a), dy = Math.sin(a);
    let maxT = 0;
    for (const p of puffs) {
      const b = dx * p.cx + dy * p.cy;
      const c = p.cx * p.cx + p.cy * p.cy - p.r * p.r;
      const disc = b * b - c;
      if (disc >= 0) {
        const t = b + Math.sqrt(disc);
        if (t > maxT) maxT = t;
      }
    }
    rawPts.push([dx * maxT, dy * maxT]);
  }

  // Gentle 3-pass smoothing keeps fluffy cloud scallops bouncy while preventing bevel self-intersection!
  let pts = rawPts;
  for (let pass = 0; pass < 3; pass++) {
    pts = pts.map((_, i) => {
      const prev = pts[(i - 1 + N) % N];
      const curr = pts[i];
      const next = pts[(i + 1) % N];
      return [
        prev[0] * 0.22 + curr[0] * 0.56 + next[0] * 0.22,
        prev[1] * 0.22 + curr[1] * 0.56 + next[1] * 0.22,
      ];
    });
  }

  const shape = new THREE.Shape();
  shape.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) shape.lineTo(pts[i][0], pts[i][1]);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.22,
    bevelEnabled: true,
    bevelThickness: 0.18,
    bevelSize: 0.042,
    bevelSegments: 14,
    curveSegments: 24,
  });
  geo.center();
  geo.computeVertexNormals();
  return geo;
};

/** Soft dreamy pastel cream-sky glow aura behind the tiny cute cloud */
const makeCloudGlowTex = () =>
  makeCanvasTex('cute_cloud_aura_v3', 256, 256, (ctx, S) => {
    const g = ctx.createRadialGradient(S * 0.5, S * 0.5, S * 0.08, S * 0.5, S * 0.5, S * 0.48);
    g.addColorStop(0.0, 'rgba(255, 248, 224, 0.72)');
    g.addColorStop(0.45, 'rgba(182, 240, 236, 0.36)');
    g.addColorStop(1.0, 'rgba(182, 240, 236, 0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, S, S);
  });

/** Soft radial floating ground shadow */
const makeShadowTex = () =>
  makeCanvasTex('cute_cloud_shadow_v3', 256, 256, (ctx, S) => {
    const g = ctx.createRadialGradient(S * 0.5, S * 0.5, 4, S * 0.5, S * 0.5, S * 0.48);
    g.addColorStop(0, 'rgba(45, 30, 40, 0.24)');
    g.addColorStop(0.6, 'rgba(45, 30, 40, 0.09)');
    g.addColorStop(1, 'rgba(45, 30, 40, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, S, S);
  });

export const WellnessAlly = ({
  position = [0, 0, 0],
  rotY = 0,
  scale = 1,
  expr = 'calm',
  talkOpen = 0,
  breath = 0.45,
  t = 0,
  lookX = 0,
  lookY = 0,
  headTilt = 0,
  headTurn = 0,
  headNod = 0,
  blink = 0,
  showShadow = true,
  shadowY = -0.62,
}) => {
  const {cloudGeo, cloudMat, shadowTex} = useMemo(() => ({
    cloudGeo: makeCuteCloudGeo(),
    // Soft warm marshmallow-cream white with gentle cool cel underside
    cloudMat: ricksToonMat('#FFFDF9'),
    shadowTex: makeShadowTex(),
  }), []);

  // True waveform lip-sync: NEVER force mouth open during silent pauses!
  const openAmt = Math.max(0, Math.min(1, talkOpen));
  const talkStage = openAmt > 0.68 ? 3 : openAmt > 0.34 ? 2 : openAmt > 0.08 ? 1 : 0;
  const faceTex = useMemo(
    () => paintCuteCloudFaceTex(expr, lookX, lookY, talkStage, blink > 0.5),
    [expr, lookX, lookY, talkStage, blink],
  );

  const d2r = THREE.MathUtils.degToRad;
  // Calm anchored cloud: ultra-gentle purely vertical float + tiny speech lift, ZERO side-to-side sway/rock!
  const speechBounce = openAmt * 0.018;
  const hoverY = Math.sin(t * 1.6) * 0.014 + speechBounce;
  const hoverRoll = 0;
  const bScaleX = 1.0 + breath * 0.045 - openAmt * 0.020;
  const bScaleY = 1.0 + breath * 0.040 + openAmt * 0.032;
  const inkT = 0.030;

  return (
    <group position={position} rotation={[0, d2r(rotY), 0]} scale={scale}>
      {showShadow && (
        <mesh position={[0, shadowY, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[1.05 - hoverY * 1.3, 0.46 - hoverY * 0.7]} />
          <meshBasicMaterial map={shadowTex} transparent depthWrite={false} opacity={0.85} />
        </mesh>
      )}

      <group
        position={[0, hoverY, 0]}
        rotation={[d2r(headNod), d2r(headTurn), d2r(headTilt) + hoverRoll]}
        scale={[bScaleX, bScaleY, 1.0]}
      >
        {/* Plump chubby seamless bold-outlined marshmallow cloud (pure Sketch #1 — no glow, no hands!) */}
        <RicksInked geo={cloudGeo} mat={cloudMat} outline={inkT} />

        {/* Big adorable baby-schema face (~22% larger so sparkly eyes & blush pop on phone screens!) */}
        <mesh position={[0.0, -0.04, 0.302]}>
          <planeGeometry args={[1.00, 1.00]} />
          <meshBasicMaterial map={faceTex} transparent depthWrite={false} />
        </mesh>
      </group>
    </group>
  );
};
