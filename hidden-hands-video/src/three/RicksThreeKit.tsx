// @ts-nocheck
/**
 * True-Ricks 360° Three.js Character Engine (RicksThreeKit.tsx)
 * Ported directly from our verified Blender True-Ricks skills (.agents/skills/ricks-character-generator):
 *   - Plump cheek-wide 3D pillow-oval head (D = 0.88 * W, cheek swell + soft chin taper)
 *   - Sleek tapered 3D capsule bean body (BW = 0.62..0.80 * W, BD = 0.84 * BW, zero neck)
 *   - Seam-safe 360° UV360 CanvasTextures for BOTH hair (zero temple bald gap + back highlight arcs!)
 *     AND costumes (360° aprons, belts, stripes, pinstripes, lapels, ties, buttons, hems!)
 *   - Warm peach-ivory Ricks head shading + uniform plum ink #2D1E28 inverted-hull outlines
 *   - Sleek plum wire-noodle arms/legs (r = 0.036 * W), compact ball hands (1.72 * r), crisp bent L-stroke feet!
 * Coordinate system: Three.js standard Y-up, front = +Z (so every standard Three.js camera/light works naturally!).
 */
import * as THREE from 'three';
import React, {useMemo} from 'react';
import {mergeVertices} from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export const PLUM_HEX = '#2D1E28';
export const PLUM_COL = new THREE.Color(PLUM_HEX);

// Shared dual-tone Ricks light uniforms (warm amber key + cool blue fill; Three.js r170 ColorManagement auto-converts hex -> linear!)
export const RICKS_LU = {
  keyDir: {value: new THREE.Vector3(-0.52, 0.68, 0.52).normalize()},
  keyCol: {value: new THREE.Color('#FFCA8E')},
  keyI: {value: 1.05},
  ambCol: {value: new THREE.Color('#6F96E8')},
  ambI: {value: 0.42},
};

export const setRicksLight = ({dir, key, keyI = 1.05, amb, ambI = 0.42} = {}) => {
  if (dir) RICKS_LU.keyDir.value.set(dir[0], dir[1], dir[2]).normalize();
  if (key) RICKS_LU.keyCol.value.set(key);
  if (amb) RICKS_LU.ambCol.value.set(amb);
  RICKS_LU.keyI.value = keyI;
  RICKS_LU.ambI.value = ambI;
};

// ------------------------------------------------------------------ 1. Welded Inverted-Hull Plum Outline
const _hullCache = new WeakMap();
export const getHullGeo = (g) => {
  if (!_hullCache.has(g)) {
    const c = g.clone();
    for (const k of Object.keys(c.attributes)) if (k !== 'position') c.deleteAttribute(k);
    const m = mergeVertices(c, 1e-4);
    m.computeVertexNormals();
    _hullCache.set(g, m);
  }
  return _hullCache.get(g);
};

const _inkMatCache = {};
export const getInkMat = (t = 0.015) => {
  const k = t.toFixed(4);
  if (!_inkMatCache[k]) {
    _inkMatCache[k] = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      uniforms: {t: {value: t}, c: {value: PLUM_COL.clone()}},
      vertexShader: `uniform float t;
void main() {
  vec3 p = position + normalize(normal) * t;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}`,
      fragmentShader: `uniform vec3 c;
void main() {
  gl_FragColor = vec4(c, 1.0);
#include <colorspace_fragment>
}`,
    });
  }
  return _inkMatCache[k];
};

export const PLUM_BASIC = new THREE.MeshBasicMaterial({color: PLUM_HEX});

export const RicksInked = ({geo, mat, outline = 0.015, ...props}) => (
  <group {...props}>
    <mesh geometry={geo} material={mat} castShadow receiveShadow />
    {outline > 0 && <mesh geometry={getHullGeo(geo)} material={getInkMat(outline)} />}
  </group>
);

// ------------------------------------------------------------------ 2. Warm Peach-Ivory Ricks Toon Shader
const TOON_VS = `
  varying vec3 vN;
  varying vec3 vObj;
  varying vec3 vObjN;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vObj = position;
    vObjN = normal;
    vN = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const TOON_FS = `
  uniform vec3 baseCol;
  uniform vec3 keyDir;
  uniform vec3 keyCol;
  uniform float keyI;
  uniform vec3 ambCol;
  uniform float ambI;
  uniform float tint;
  uniform float shadowLo;
  uniform vec3 rimRgb;
  uniform sampler2D wrapMap;
  uniform float useWrap;
  uniform sampler2D frontMap;
  uniform float useFront;
  uniform vec3 bboxMin;
  uniform vec3 bboxSize;
  varying vec3 vN;
  varying vec3 vObj;
  varying vec3 vObjN;
  varying vec2 vUv;

  void main() {
    vec3 col = baseCol;
    if (useWrap > 0.5) {
      vec4 w = texture2D(wrapMap, vUv);
      col = mix(col, w.rgb, w.a);
    }
    if (useFront > 0.5) {
      vec3 g = (vObj - bboxMin) / max(bboxSize, vec3(1e-4));
      float frontMask = clamp((vObjN.z - 0.06) / 0.28, 0.0, 1.0);
      vec2 fuv = vec2(g.x, g.y);
      if (fuv.x >= 0.0 && fuv.x <= 1.0 && fuv.y >= 0.0 && fuv.y <= 1.0) {
        vec4 f = texture2D(frontMap, fuv);
        col = mix(col, f.rgb, f.a * frontMask);
      }
    }
    vec3 nn = normalize(vN) * (gl_FrontFacing ? 1.0 : -1.0);
    float d = max(dot(nn, keyDir), 0.0);
    float b = keyI * d + ambI * 0.45;
    float ramp = smoothstep(0.06, 0.46, b);
    vec3 shCol = vec3(min(1.0, shadowLo * 1.02), shadowLo * 0.99, shadowLo * 0.95);
    vec3 shade = mix(shCol, vec3(1.0), ramp);

    vec3 lc = keyCol * (keyI * d) + ambCol * ambI;
    float m = max(max(lc.r, lc.g), max(lc.b, 0.05));
    vec3 lt = mix(vec3(1.0), min(lc / m, vec3(1.0)), tint);

    // Subtle side wrap + warm rim
    float sideW = smoothstep(-0.15, 0.95, nn.x);
    vec3 finalCol = col * lt * shade * mix(vec3(1.0), rimRgb, sideW * 0.35);
    gl_FragColor = vec4(finalCol, 1.0);
#include <colorspace_fragment>
  }
`;

const DUMMY_TEX = (() => {
  const t = new THREE.DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1, THREE.RGBAFormat);
  t.needsUpdate = true;
  return t;
})();

export const ricksToonMat = (hex, opts = {}) =>
  new THREE.ShaderMaterial({
    vertexShader: TOON_VS,
    fragmentShader: TOON_FS,
    uniforms: {
      baseCol: {value: new THREE.Color(hex)},
      keyDir: RICKS_LU.keyDir,
      keyCol: RICKS_LU.keyCol,
      keyI: RICKS_LU.keyI,
      ambCol: RICKS_LU.ambCol,
      ambI: RICKS_LU.ambI,
      tint: {value: opts.tint ?? 0.36},
      shadowLo: {value: opts.shadowLo ?? 0.80},
      rimRgb: {value: new THREE.Color(opts.rim ?? '#E6D6D2')},
      wrapMap: {value: opts.wrapMap || DUMMY_TEX},
      useWrap: {value: opts.wrapMap ? 1.0 : 0.0},
      frontMap: {value: opts.frontMap || DUMMY_TEX},
      useFront: {value: opts.frontMap ? 1.0 : 0.0},
      bboxMin: {value: new THREE.Vector3(...(opts.bmin || [-1, -1, -1]))},
      bboxSize: {value: new THREE.Vector3(...(opts.bsize || [2, 2, 2]))},
    },
  });

// ------------------------------------------------------------------ 3. True-Ricks 3D Geometry (Y-up, Front=+Z!)
const BODY_PROF = [
  [0.00, 0.00], [0.03, 0.34], [0.08, 0.62], [0.15, 0.76], [0.24, 0.85],
  [0.36, 0.92], [0.50, 0.97], [0.64, 1.00], [0.76, 0.98], [0.85, 0.91],
  [0.92, 0.77], [0.96, 0.54], [0.99, 0.26], [1.00, 0.00],
];

const sampleProf = (t) => {
  const tc = Math.max(0, Math.min(1, t));
  for (let i = 0; i < BODY_PROF.length - 1; i++) {
    const [t0, w0] = BODY_PROF[i], [t1, w1] = BODY_PROF[i + 1];
    if (tc <= t1) return w0 + (w1 - w0) * (tc - t0) / Math.max(t1 - t0, 1e-6);
  }
  return 0;
};

export const bodyHalfW = (bw, yn) => sampleProf((1.0 - yn) * 0.5) * bw * 0.5;

/**
 * Seam-safe 360° UV sphere builder (u=0.50 -> front +Z, u=0.25 -> left -X, u=0.75 -> right +X, u=0/1 -> back -Z)
 * Standard Three.js SphereGeometry places u=0.25 at +Z, u=0.5 at -X... so we rotate phiStart = -PI/2 so u=0.50 is dead-front +Z!
 */
export const makeRicksHeadGeo = (W, HH, D) => {
  // phiStart = -PI/2 puts seam (u=0/1) cleanly at dead-back (-Z) and u=0.50 at dead-front (+Z)!
  const g = new THREE.SphereGeometry(1, 64, 40, -Math.PI / 2, Math.PI * 2);
  const p = g.attributes.position;
  const uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const cheek = 1.0 + 0.045 * Math.exp(-Math.pow((y - 0.16) / 0.36, 2));
    const chin = 1.0 - 0.145 * Math.pow(Math.max(0, -y), 1.65);
    const k = cheek * chin;
    p.setXYZ(i, x * W * 0.5 * k, y * HH * 0.5, z * D * 0.5 * k);
    // Linear v in height (0 bottom .. 1 top) so hairlines & stripes stay ruler-straight!
    uv.setY(i, (y + 1.0) * 0.5);
  }
  g.computeVertexNormals();
  g.computeBoundingBox();
  return g;
};

export const makeRicksBeanGeo = (BW, BH, BD) => {
  const g = new THREE.SphereGeometry(1, 64, 44, -Math.PI / 2, Math.PI * 2);
  const p = g.attributes.position;
  const uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const t = (1.0 - y) * 0.5;
    const r = Math.hypot(x, z);
    const k = r > 1e-6 ? sampleProf(t) / r : 0;
    p.setXYZ(i, x * k * BW * 0.5, (0.5 - t) * BH, z * k * BD * 0.5);
    uv.setY(i, (y + 1.0) * 0.5);
  }
  g.computeVertexNormals();
  g.computeBoundingBox();
  return g;
};

// ------------------------------------------------------------------ 4. Supersampled Canvas2D Painters (360° Hair, 360° Costumes, Front Faces)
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

/** 360° Seamless Spherical Hair Texture (u=0.50 front, u=0.25/0.75 sides, u=0/1 back — ZERO temple gap!) */
export const paintHair360Tex = (style, hexCol) =>
  makeCanvasTex(`hair360_${style}_${hexCol}`, 1024, 512, (ctx, W, H) => {
    if (!style || style === 'none' || style === 'bald') return;
    const uv = (u, v) => [u * W, (1 - v) * H];
    const base = new THREE.Color(hexCol);
    const hi = base.clone().lerp(new THREE.Color('#FFFFFF'), 0.38).convertLinearToSRGB();
    const hiCss = `rgba(${Math.round(hi.r * 255)},${Math.round(hi.g * 255)},${Math.round(hi.b * 255)},0.58)`;

    const fillHair = (lineUV) => {
      const pts = lineUV.map(([u, v]) => uv(u, v));
      ctx.fillStyle = hexCol;
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(W, 0);
      for (let i = pts.length - 1; i >= 0; i--) ctx.lineTo(pts[i][0], pts[i][1]);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = PLUM_HEX;
      ctx.lineWidth = 8.5;
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      drawSmoothCurve(ctx, pts);
      ctx.stroke();
    };

    const streak = (ptsUV, lw = 7) => {
      ctx.strokeStyle = hiCss;
      ctx.lineWidth = lw;
      ctx.lineCap = 'round';
      drawSmoothCurve(ctx, ptsUV.map(([u, v]) => uv(u, v)));
      ctx.stroke();
    };

    if (style === 'tufts') {
      fillHair([
        [0.00, 0.42], [0.14, 0.42], [0.22, 0.45], [0.27, 0.52],
        [0.31, 0.62], [0.35, 0.67], [0.39, 0.60], [0.43, 0.69],
        [0.47, 0.61], [0.50, 0.69], [0.54, 0.62], [0.58, 0.68],
        [0.62, 0.60], [0.66, 0.66], [0.70, 0.62], [0.74, 0.51],
        [0.80, 0.45], [0.88, 0.42], [1.00, 0.42],
      ]);
      streak([[0.36, 0.74], [0.46, 0.83], [0.59, 0.80]], 7.5);
      streak([[0.54, 0.88], [0.62, 0.86], [0.67, 0.79]], 5);
      streak([[0.88, 0.72], [0.98, 0.78], [1.04, 0.76]], 6.5);
      streak([[0.00, 0.77], [0.08, 0.74]], 6.5);
    } else if (style === 'part_classic') {
      fillHair([
        [0.00, 0.42], [0.15, 0.42], [0.24, 0.48], [0.30, 0.58],
        [0.36, 0.72], [0.41, 0.79], [0.46, 0.73], [0.56, 0.76],
        [0.64, 0.70], [0.70, 0.58], [0.76, 0.48], [0.85, 0.42], [1.00, 0.42],
      ]);
      ctx.strokeStyle = PLUM_HEX; ctx.lineWidth = 6;
      drawSmoothCurve(ctx, [uv(0.41, 0.79), uv(0.43, 0.90)]); ctx.stroke();
      streak([[0.45, 0.82], [0.55, 0.87], [0.65, 0.80]], 7);
      streak([[0.90, 0.74], [1.00, 0.80]], 6); streak([[0.00, 0.80], [0.09, 0.75]], 6);
    } else if (style === 'swoop') {
      fillHair([
        [0.00, 0.36], [0.14, 0.36], [0.22, 0.42], [0.28, 0.52],
        [0.33, 0.64], [0.40, 0.72], [0.45, 0.77], [0.50, 0.70],
        [0.58, 0.72], [0.66, 0.66], [0.72, 0.54], [0.78, 0.42],
        [0.86, 0.36], [1.00, 0.36],
      ]);
      ctx.strokeStyle = PLUM_HEX; ctx.lineWidth = 6;
      drawSmoothCurve(ctx, [uv(0.45, 0.77), uv(0.47, 0.89)]); ctx.stroke();
      streak([[0.48, 0.79], [0.57, 0.85], [0.66, 0.76]], 7);
      streak([[0.88, 0.71], [1.00, 0.77]], 6); streak([[0.00, 0.77], [0.10, 0.72]], 6);
    } else if (style === 'sides') {
      // Seamless 360° hatted hair: clean open forehead (v=0.84 hidden under brim), rounded temple sideburns & straight back!
      fillHair([
        [0.00, 0.42], [0.15, 0.42], [0.24, 0.44], [0.29, 0.48],
        [0.32, 0.56], [0.34, 0.73], [0.37, 0.83], [0.50, 0.85],
        [0.63, 0.83], [0.66, 0.73], [0.68, 0.56], [0.71, 0.48],
        [0.76, 0.44], [0.85, 0.42], [1.00, 0.42],
      ]);
      streak([[0.27, 0.55], [0.31, 0.65]], 5);
      streak([[0.73, 0.55], [0.69, 0.65]], 5);
      streak([[0.90, 0.66], [1.00, 0.70]], 6); streak([[0.00, 0.70], [0.10, 0.66]], 6);
    }
  }, true);

/** Front Facial Expression Texture (transparent RGBA, projected cleanly on front +Z hemisphere!) */
export const paintFaceTex = (roleKey, exprKey, roleSpec, exprSpec) =>
  makeCanvasTex(`face_${roleKey}_${exprKey}`, 1024, 1024, (ctx, S) => {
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

    // Blush
    if (exprSpec.blush || roleSpec.blush) {
      [-1, 1].forEach((sx) => {
        const [cx, cy] = P(sx * 0.46, -0.20);
        const gr = ctx.createRadialGradient(cx, cy, 2, cx, cy, px(0.14));
        gr.addColorStop(0, 'rgba(242,140,148,0.45)');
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
      else if (ek === 'small') oval(x, EY, 0.065, 0.095, PLUM_HEX);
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
      } else if (ek === 'ring' || ek === 'beg') {
        oval(x, EY, 0.165, 0.170, PLUM_HEX);
        oval(x, EY, 0.118, 0.124, '#FCF9F4');
        oval(x + look * 0.4, EY - (ek === 'beg' ? 0.008 : 0), ek === 'beg' ? 0.072 : 0.052, ek === 'beg' ? 0.080 : 0.058, PLUM_HEX);
        if (ek === 'beg') oval(x + look * 0.4 - 0.026, EY + 0.034, 0.025, 0.028, '#FCF9F4');
      } else if (ek === 'shades') {
        // Cool VIP dark sunglasses!
        const [cx, cy] = P(x, EY + 0.01);
        ctx.fillStyle = '#14121A'; ctx.strokeStyle = PLUM_HEX; ctx.lineWidth = px(0.036);
        ctx.beginPath(); ctx.roundRect(cx - px(0.21), cy - px(0.13), px(0.42), px(0.25), px(0.07)); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,0.42)'; ctx.lineWidth = px(0.025);
        ctx.beginPath(); ctx.moveTo(cx - px(0.12), cy - px(0.08)); ctx.lineTo(cx - px(0.03), cy + px(0.05)); ctx.stroke();
      } else if (ek === 'blink') {
        stroke([[x - 0.115, EY], [x, EY - 0.018], [x + 0.115, EY]], 0.052);
      }
    });
    if (ek === 'shades') {
      stroke([[-EX + 0.19, EY + 0.04], [0, EY + 0.06], [EX - 0.19, EY + 0.04]], 0.042);
    }

    // Brows
    const bk = exprSpec.brows || 'flat';
    const bz = BY + (roleSpec.glasses || ek === 'shades' ? 0.04 : 0);
    [-1, 1].forEach((sx) => {
      const x = sx * EX;
      if (bk === 'flat') stroke([[x - 0.125, bz], [x, bz + 0.022], [x + 0.125, bz]], 0.064);
      else if (bk === 'raised') stroke(arcPts(x, bz - 0.01, 0.125, 0.08, 158, 22), 0.060);
      else if (bk === 'angry') {
        const inn = [x - sx * 0.115, bz - 0.055], out = [x + sx * 0.130, bz + 0.055];
        ctx.fillStyle = PLUM_HEX;
        ctx.beginPath();
        [P(out[0], out[1] + 0.022), P(inn[0], inn[1] + 0.055), P(inn[0] - sx * 0.012, inn[1] - 0.028), P(out[0], out[1] - 0.025)].forEach(([px0, py0], idx) => idx === 0 ? ctx.moveTo(px0, py0) : ctx.lineTo(px0, py0));
        ctx.closePath(); ctx.fill();
      } else if (bk === 'worried') {
        const inn = [x - sx * 0.115, bz + 0.072], out = [x + sx * 0.130, bz - 0.035];
        stroke([out, [(inn[0] + out[0]) * 0.5, (inn[1] + out[1]) * 0.5 + 0.02], inn], 0.058);
      }
    });

    // Glasses
    if (roleSpec.glasses) {
      [-1, 1].forEach((sx) => {
        const [cx, cy] = P(sx * EX, EY);
        ctx.strokeStyle = PLUM_HEX; ctx.lineWidth = px(0.036);
        ctx.beginPath(); ctx.arc(cx, cy, px(0.165), 0, Math.PI * 2); ctx.stroke();
      });
      stroke([[-EX + 0.165, EY + 0.02], [0, EY + 0.055], [EX - 0.165, EY + 0.02]], 0.030);
      [-1, 1].forEach((sx) => stroke([[sx * (EX + 0.165), EY + 0.03], [sx * 0.86, EY + 0.08]], 0.026));
    }

    // Mustache
    let zm = MY;
    if (roleSpec.tache) {
      const [tk, tcol] = roleSpec.tache;
      const tz = tk === 'curly' ? MY + 0.05 : MY + 0.10;
      zm = MY - (tk === 'curly' ? 0.14 : 0.11);
      ctx.fillStyle = tcol; ctx.strokeStyle = PLUM_HEX; ctx.lineWidth = px(0.026);
      if (tk === 'curly') {
        [-1, 1].forEach((sx) => {
          const pts = [[0, tz + 0.05], [sx * 0.14, tz + 0.045], [sx * 0.27, tz - 0.015], [sx * 0.35, tz + 0.055],
                       [sx * 0.31, tz - 0.06], [sx * 0.16, tz - 0.055], [0, tz - 0.025]].map(([x, y]) => P(x, y));
          drawSmoothCurve(ctx, pts, true); ctx.fill(); ctx.stroke();
        });
      } else {
        const pts = [[-0.22, tz + 0.01], [-0.09, tz + 0.065], [0, tz + 0.045], [0.09, tz + 0.065],
                     [0.22, tz + 0.01], [0.17, tz - 0.055], [0, tz - 0.032], [-0.17, tz - 0.055]].map(([x, y]) => P(x, y));
        drawSmoothCurve(ctx, pts, true); ctx.fill(); ctx.stroke();
      }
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

    // Sweat drops
    if (exprSpec.sweat) {
      const drops = exprSpec.multi_sweat ? [[0.58, 0.34, 1.0], [-0.56, 0.36, 0.85], [0.02, 0.48, 0.78]] : [[0.58, 0.34, 1.0]];
      drops.forEach(([dx, dy, sc]) => {
        const pts = [[dx, dy + 0.12 * sc], [dx + 0.06 * sc, dy - 0.03 * sc], [dx, dy - 0.09 * sc], [dx - 0.06 * sc, dy - 0.03 * sc]].map(([x, y]) => P(x, y));
        ctx.fillStyle = '#7EC4FC'; ctx.strokeStyle = PLUM_HEX; ctx.lineWidth = px(0.022 * sc);
        drawSmoothCurve(ctx, pts, true); ctx.fill(); ctx.stroke();
      });
    }
  });

/** 360° Seamless Costume Texture (all belts, aprons, pinstripes, epaulets, hems wrap cleanly 360°!) */
export const paintCoat360Tex = (roleKey, spec) =>
  makeCanvasTex(`coat360_${roleKey}`, 1024, 512, (ctx, W, H) => {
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
      if (lw > 0) { ctx.strokeStyle = PLUM_HEX; ctx.lineWidth = lw; ctx.stroke(); }
    };
    const btn = (x, z, r, col) => {
      const [cx, cy] = FP(x, z);
      ctx.fillStyle = col; ctx.strokeStyle = PLUM_HEX; ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    };
    const grain = (mode = 'weave') => {
      if (mode === 'pinstripe') {
        ctx.fillStyle = 'rgba(255,255,255,0.14)';
        for (let x = 0; x < W; x += 18) ctx.fillRect(x, 0, 2, H);
      } else if (mode === 'plaid') {
        ctx.fillStyle = 'rgba(30,18,14,0.22)';
        for (let x = 0; x < W; x += 36) ctx.fillRect(x, 0, 5, H);
        for (let y = 0; y < H; y += 36) ctx.fillRect(0, y, W, 5);
      }
      for (let i = 0; i < 3200; i++) {
        const x = (i * 197) % W, y = (i * 313) % H;
        ctx.fillStyle = i % 2 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.05)';
        ctx.fillRect(x, y, 2, 2);
      }
    };

    ctx.fillStyle = spec.coat; ctx.fillRect(0, 0, W, H);
    const tmpl = spec.costume;

    if (tmpl === 'bartender') {
      // Crisp shirt + 360° burgundy waist apron tied in back + front pub pocket + black bow tie!
      grain('weave');
      band(0.00, 0.56, '#6E1E2B', 5); // 360° burgundy bartender apron
      band(0.54, 0.61, '#4A121C', 5); // 360° apron waist tie wrapping around back!
      band(0.91, 1.00, '#FCF9F4', 4); // crisp white collar
      poly([[-0.22, 0.94], [0.22, 0.94], [0, 0.58]], '#FCF9F4', 4);
      // Bow tie
      poly([[-0.20, 0.86], [0, 0.78], [-0.20, 0.70]], '#1F1A22', 4);
      poly([[0.20, 0.86], [0, 0.78], [0.20, 0.70]], '#1F1A22', 4);
      btn(0, 0.78, 6, '#1F1A22');
      // Apron front pocket + name tag + back tie bow at seam u=0/1!
      poly([[-0.42, -0.10], [0.42, -0.10], [0.42, -0.50], [-0.42, -0.50]], '#581520', 5);
      // Back apron tie bow & trailing ribbons (u wraps cleanly at 0.0 and 1.0)
      ctx.strokeStyle = PLUM_HEX; ctx.lineWidth = 5; ctx.fillStyle = '#521520';
      for (const bu of [0.0, 1.0]) {
        const [bx, by] = uv(bu, 0.57);
        ctx.beginPath(); ctx.ellipse(bx - 22, by, 20, 12, -0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(bx + 22, by, 20, 12, 0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(bx - 6, by + 6); ctx.lineTo(bx - 18, by + 54); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(bx + 6, by + 6); ctx.lineTo(bx + 18, by + 54); ctx.stroke();
        ctx.beginPath(); ctx.arc(bx, by, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      poly([[0.18, 0.56], [0.56, 0.56], [0.56, 0.36], [0.18, 0.36]], '#E6B230', 4);
    } else if (tmpl === 'vip_tux') {
      // Luxury cream VIP blazer + 360° black satin waistband + dark shirt + crimson pocket square & gold chain!
      grain('weave');
      band(0.00, 0.16, '#1C1B22', 5);
      poly([[-0.34, 0.98], [0.34, 0.98], [0, 0.16]], '#1B1B24', 5);
      poly([[-0.18, 0.86], [0, 0.78], [-0.18, 0.70]], '#C8222B', 4);
      poly([[0.18, 0.86], [0, 0.78], [0.18, 0.70]], '#C8222B', 4);
      [-1, 1].forEach((sx) => poly([[sx * 0.34, 0.98], [sx * 0.58, 0.76], [sx * 0.36, 0.44], [0, 0.14]], '#EAE0CC', 5));
      poly([[0.24, 0.28], [0.52, 0.28], [0.38, 0.44]], '#C8222B', 4);
      btn(0, -0.12, 7, '#E6B230'); btn(0, -0.40, 7, '#E6B230');
    } else if (tmpl === 'flannel') {
      grain('plaid');
      band(0.08, 0.19, '#3E2820', 5); // 360° leather belt
      band(0.90, 1.00, '#3C462A', 4);
      poly([[-0.15, -0.60], [0.15, -0.60], [0.15, -0.84], [-0.15, -0.84]], '#E6B230', 4);
      poly([[-0.22, 0.96], [0.22, 0.96], [0, 0.58]], '#F4EFE4', 4);
      [-0.25, 0.15, -0.45].forEach((z) => btn(0, z, 5, '#E8DFCC'));
    } else if (tmpl === 'pinstripe_suit') {
      grain('pinstripe');
      band(0.00, 0.12, '#1E2028', 4);
      poly([[-0.34, 0.98], [0.34, 0.98], [0, 0.18]], '#FCF9F4', 5);
      poly([[-0.09, 0.90], [0.09, 0.90], [0.13, 0.30], [0, 0.16], [-0.13, 0.30]], spec.tie || '#1F7A4C', 5);
      [-1, 1].forEach((sx) => poly([[sx * 0.34, 0.98], [sx * 0.58, 0.78], [sx * 0.34, 0.46], [0, 0.14]], '#232630', 5));
      ctx.strokeStyle = '#E6B230'; ctx.lineWidth = 5;
      drawSmoothCurve(ctx, [FP(0, -0.22), FP(0.20, -0.40), FP(0.42, -0.24)]); ctx.stroke();
      btn(0, -0.10, 6, '#E6B230'); btn(0, -0.36, 6, '#E6B230');
    } else if (tmpl === 'pilot') {
      grain('weave');
      band(0.18, 0.28, '#141722', 5); // 360° uniform belt
      band(0.06, 0.11, '#E6B230', 3); // 360° gold braid stripe
      poly([[-0.30, 0.98], [0.30, 0.98], [0, 0.28]], '#FCF9F4', 5);
      poly([[-0.08, 0.90], [0.08, 0.90], [0.11, 0.34], [0, 0.24], [-0.11, 0.34]], '#121520', 4);
      [-0.24, 0.24].forEach((sx) => [0.04, -0.20].forEach((z) => btn(sx, z, 6.5, '#E6B230')));
      poly([[0.20, 0.56], [0.56, 0.56], [0.46, 0.42], [0.30, 0.42]], '#E6B230', 4); // Gold wings badge
      poly([[-0.15, -0.42], [0.15, -0.42], [0.15, -0.66], [-0.15, -0.66]], '#E6B230', 4);
    } else if (tmpl === 'reporter') {
      grain('weave');
      band(0.06, 0.18, '#261C24', 5); // 360° tailored waist
      poly([[-0.32, 0.98], [0.32, 0.98], [0, 0.22]], '#FCF9F4', 5);
      [-1, 1].forEach((sx) => poly([[sx * 0.32, 0.98], [sx * 0.56, 0.76], [sx * 0.34, 0.44], [0, 0.18]], '#A31D2B', 5));
      poly([[0.22, 0.30], [0.52, 0.30], [0.52, 0.06], [0.22, 0.06]], '#FCF9F4', 4); // Press badge
      btn(0, -0.14, 6.5, '#E6B230'); btn(0, -0.42, 6.5, '#E6B230');
    } else if (tmpl === 'cardigan') {
      grain('weave');
      band(0.10, 0.20, '#8A6438', 5); // 360° knit belt
      poly([[-0.30, 0.98], [0.30, 0.98], [0, 0.22]], '#F8F3E8', 5);
      poly([[-0.08, 0.88], [0.08, 0.88], [0.10, 0.30], [0, 0.20], [-0.10, 0.30]], '#2D6B4A', 4);
      [-0.08, -0.34, -0.60].forEach((z) => btn(0, z, 6, '#5C3A20'));
    } else if (tmpl === 'police') {
      grain('weave');
      band(0.18, 0.29, '#1A1A22', 5); // 360° black duty belt
      band(0.90, 1.00, '#1B2D5E', 4);
      poly([[-0.08, 0.88], [0.08, 0.88], [0.11, -0.14], [0, -0.30], [-0.11, -0.14]], '#121C3D', 4);
      poly([[-0.56, 0.36], [-0.16, 0.36], [-0.16, 0.02], [-0.56, 0.02]], '#1D336E', 4);
      poly([[0.16, 0.36], [0.56, 0.36], [0.56, 0.02], [0.16, 0.02]], '#1D336E', 4);
      poly([[0.22, 0.64], [0.50, 0.64], [0.52, 0.44], [0.36, 0.34], [0.20, 0.44]], '#D8DEE8', 4); // Silver shield
      poly([[-0.15, -0.40], [0.15, -0.40], [0.15, -0.64], [-0.15, -0.64]], '#D8DEE8', 4);
    }
  }, true);

// ------------------------------------------------------------------ 5. 3D Sculpted Hats (360°-Snug on Plump D=0.88W Head!)
export const RicksHat = ({spec, W, HH, D, inkT}) => {
  const hat = spec.hat || 'none';
  if (hat === 'none') return null;
  const R = W * 0.5, RD = D * 0.5, dy = D / W;
  const geos = useMemo(() => {
    const sph = (rx, ry, rz) => { const g = new THREE.SphereGeometry(1, 32, 20); g.scale(rx, ry, rz); return g; };
    const cyl = (r1, r2, h, sy = 1) => { const g = new THREE.CylinderGeometry(r2, r1, h, 36); g.scale(1, 1, sy); return g; };
    return {
      beanieDome: sph(R * 1.03, HH * 0.32, RD * 1.04),
      beanieCuff: cyl(R * 1.04, R * 1.04, 0.056, dy * 1.02),
      bowlerCrown: sph(R * 0.99, HH * 0.35, RD * 1.02),
      bowlerBrim: cyl(R * 1.34, R * 1.34, 0.020, dy * 1.02),
      bowlerBand: cyl(R * 0.97, R * 0.97, 0.042, dy * 1.02),
      bowlerGleam: sph(R * 0.32, 0.028, 0.018),
      peakCrown: cyl(R * 0.98, R * 1.20, 0.092, dy * 1.04),
      peakTop: sph(R * 1.20, 0.028, RD * 1.22),
      peakBand: cyl(R * 0.98, R * 0.98, 0.042, dy * 1.02),
      peakVisor: cyl(R * 0.80, R * 0.80, 0.018, 0.56),
      badge: cyl(0.036, 0.036, 0.012, 1),
      bun: sph(R * 0.38, R * 0.36, R * 0.36),
    };
  }, [W, HH, D]);

  const hc = useMemo(() => ricksToonMat(spec.hatCol || '#1A1822'), [spec.hatCol]);
  const bc = useMemo(() => ricksToonMat(spec.band || '#D9A62E'), [spec.band]);
  const pk = useMemo(() => ricksToonMat('#17141C', {tint: 0.15}), []);
  const gl = useMemo(() => ricksToonMat('#B8B8C2', {tint: 0.05, shadowLo: 0.95}), []);

  if (hat === 'beanie') return (
    <group>
      <RicksInked geo={geos.beanieDome} mat={hc} outline={inkT * 0.9} position={[0, HH * 0.34, 0]} />
      <RicksInked geo={geos.beanieCuff} mat={bc} outline={inkT * 0.78} position={[0, HH * 0.29, 0]} />
    </group>
  );
  if (hat === 'bowler') return (
    <group>
      <RicksInked geo={geos.bowlerCrown} mat={hc} outline={inkT * 0.92} position={[0, HH * 0.36, 0]} />
      <RicksInked geo={geos.bowlerBrim} mat={hc} outline={inkT * 0.90} position={[0, HH * 0.27, 0]} />
      <RicksInked geo={geos.bowlerBand} mat={bc} outline={inkT * 0.55} position={[0, HH * 0.32, 0]} />
      <mesh geometry={geos.bowlerGleam} material={gl} position={[-R * 0.28, HH * 0.51, RD * 0.76]} />
    </group>
  );
  if (hat === 'peaked' || hat === 'police_cap') return (
    <group>
      <RicksInked geo={geos.peakCrown} mat={hc} outline={inkT * 0.90} position={[0, HH * 0.37, -0.01]} />
      <RicksInked geo={geos.peakTop} mat={hc} outline={inkT * 0.85} position={[0, HH * 0.37 + 0.046, -0.01]} />
      <RicksInked geo={geos.peakBand} mat={bc} outline={inkT * 0.65} position={[0, HH * 0.28, 0]} />
      <RicksInked geo={geos.peakVisor} mat={pk} outline={inkT * 0.72} position={[0, HH * 0.24, RD * 0.94]} rotation={[0.24, 0, 0]} />
      <RicksInked geo={geos.badge} mat={bc} outline={inkT * 0.50} position={[0, HH * 0.40, RD * 1.05]} rotation={[Math.PI / 2 - 0.14, 0, 0]} />
    </group>
  );
  if (hat === 'bun') return (
    <RicksInked geo={geos.bun} mat={hc} outline={inkT * 0.82} position={[0, HH * 0.42, -RD * 0.88]} />
  );
  return null;
};

// ------------------------------------------------------------------ 6. IK + Wire-Noodle Limbs + Crisp L-Feet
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
  React.useEffect(() => () => geo.dispose(), [geo]);
  return <mesh geometry={geo} material={PLUM_BASIC} castShadow />;
};

const armPoseTarget = (pose, sx, BW, BH, BD) => {
  const yc = BH * 0.5;
  const sideX = (yn) => sx * (bodyHalfW(BW, yn) + 0.014);
  if (pose === 'hips') return [[sideX(-0.28), yc - BH * 0.14, 0.02], [sx, -0.3, -0.1]];
  if (pose === 'belly') return [[sx * BW * 0.14, yc - BH * 0.18, BD * 0.52], [sx * 0.9, -0.5, 0.0]];
  if (pose === 'hold') return [[sx * BW * 0.28, yc - BH * 0.02, BD * 0.78], [sx * 0.9, -0.6, 0.0]];
  if (pose === 'show') return [[sx * BW * 0.54, yc + BH * 0.12, BD * 0.74], [sx * 0.8, -0.8, -0.1]];
  if (pose === 'up') return [[sx * BW * 0.72, yc + BH * 0.84, BD * 0.22], [sx, -0.25, -0.15]];
  if (pose === 'wave') return [[sx * BW * 0.92, yc + BH * 0.62, BD * 0.20], [sx, -0.6, 0.0]];
  return [[sideX(-0.42) + sx * 0.05, yc - BH * 0.32, 0.01], [sx * 0.7, 0.0, -0.5]];
};

// ------------------------------------------------------------------ 7. Complete True-Ricks 360° Character Component
export const RicksPerson = ({
  role, spec, face = 'calm', position = [0, 0, 0], rotY = 0,
  armL = 'hips', armR = 'hips', legs = 'stand', lean = 0, headTilt = 0, headTurn = 0,
  propL = null, propR = null, reachL, reachR, weightShift = 0,
}) => {
  const W = spec.W || 0.45;
  const HH = W * (spec.hh || 0.96);
  const D = W * 0.88;
  const BW = W * (spec.bw || 0.72);
  const BH = W * (spec.bh || 1.02);
  const BD = BW * 0.84;
  const LEG = BH * (spec.leg || 1.16);
  const limbR = W * 0.036;
  const inkT = W * 0.034;

  const {headGeo, bodyGeo, headMat, bodyMat} = useMemo(() => {
    const hg = makeRicksHeadGeo(W, HH, D);
    const bg = makeRicksBeanGeo(BW, BH, BD);
    const hbb = hg.boundingBox;
    const hairTex = paintHair360Tex(spec.hair_style, spec.hair_col);
    const exprSpec = (spec.faces && spec.faces[face]) || Object.values(spec.faces || {})[0] || {eyes: 'dot', brows: 'flat', mouth: 'smile'};
    const faceTex = paintFaceTex(role, face, spec, exprSpec);
    const coatTex = paintCoat360Tex(role, spec);

    return {
      headGeo: hg,
      bodyGeo: bg,
      headMat: ricksToonMat('#FFF2DF', {
        tint: 0.28, shadowLo: 0.88, rim: '#F6DFCC',
        wrapMap: hairTex, frontMap: faceTex,
        bmin: hbb.min.toArray(), bsize: hbb.getSize(new THREE.Vector3()).toArray(),
      }),
      bodyMat: ricksToonMat(spec.coat || '#445566', {
        tint: 0.36, shadowLo: 0.78, rim: '#C2B8BE',
        wrapMap: coatTex,
      }),
    };
  }, [role, face, spec]);

  const la = BH * 0.44;
  const buildArm = (pose, sx, reach) => {
    const sh = [sx * (bodyHalfW(BW, 0.52) - 0.012), BH * 0.76, 0.008];
    const [rest, bend] = armPoseTarget(pose, sx, BW, BH, BD);
    const target = new THREE.Vector3(...rest);
    if (reach) {
      target.add(new THREE.Vector3(...reach));
      const shoulder = new THREE.Vector3(...sh);
      target.sub(shoulder).clampLength(0.035, la * 1.95).add(shoulder);
    }
    const tgt = target.toArray();
    const el = solveIK(sh, tgt, la, la, bend);
    return {pts: [sh, el.toArray(), tgt], hand: tgt};
  };
  const aL = buildArm(armL, -1, reachL);
  const aR = buildArm(armR, 1, reachR);

  const hipDx = BW * 0.24;
  const seg = (LEG + 0.025) * 0.502;
  const buildLeg = (sx) => {
    const hip = [sx * hipDx + weightShift, LEG + 0.025, 0];
    const ank = legs === 'wide' ? [sx * (hipDx + 0.055), 0.022, 0.01]
      : legs === 'step' ? [sx * (hipDx + 0.02), 0.022, sx === 1 ? 0.08 : -0.06]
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
      {/* Crisp Plum Noodle Legs + Bent L-Stroke Feet */}
      <NoodleTube pts={lL.legPts} r={limbR * 1.02} />
      <NoodleTube pts={lL.footPts} r={limbR * 1.04} />
      <mesh position={lL.ank} material={PLUM_BASIC}><sphereGeometry args={[limbR * 1.04, 12, 10]} /></mesh>
      <NoodleTube pts={lR.legPts} r={limbR * 1.02} />
      <NoodleTube pts={lR.footPts} r={limbR * 1.04} />
      <mesh position={lR.ank} material={PLUM_BASIC}><sphereGeometry args={[limbR * 1.04, 12, 10]} /></mesh>

      {/* Hips + Body Bean + Arms + Head */}
      <group position={[weightShift, LEG, 0]} rotation={[d2r(lean), 0, -weightShift * 1.4]}>
        <RicksInked geo={bodyGeo} mat={bodyMat} outline={inkT} position={[0, BH * 0.5, 0]} />
        <NoodleTube pts={aL.pts} r={limbR} />
        <mesh position={aL.hand} material={PLUM_BASIC}><sphereGeometry args={[limbR * 1.72, 16, 12]} /></mesh>
        {propL && <group position={aL.hand}>{propL}</group>}
        <NoodleTube pts={aR.pts} r={limbR} />
        <mesh position={aR.hand} material={PLUM_BASIC}><sphereGeometry args={[limbR * 1.72, 16, 12]} /></mesh>
        {propR && <group position={aR.hand}>{propR}</group>}

        {/* Plump Head (Zero Neck, Centered Over Shoulders!) */}
        <group position={[0, BH + HH * 0.34, BD * 0.08]} rotation={[d2r(headTilt - lean * 0.7), d2r(headTurn), 0]}>
          <RicksInked geo={headGeo} mat={headMat} outline={inkT} />
          <RicksHat spec={spec} W={W} HH={HH} D={D} inkT={inkT} />
        </group>
      </group>
    </group>
  );
};

// ------------------------------------------------------------------ 8. Complete 8-Character Cast for Dan Saunders (The Midnight ATM Bug)
const E = (eyes, brows, mouth, extra = {}) => ({eyes, brows, mouth, ...extra});

export const DAN_CAST = {
  dan_bar: {
    label: 'Dan (Bartender)',
    W: 0.45, hh: 0.96, bw: 0.72, bh: 1.02, leg: 1.16,
    coat: '#3A4A63', costume: 'bartender',
    hair_style: 'tufts', hair_col: '#472B1C', hat: 'none',
    faces: {
      broke:   E('dot', 'worried', 'wavy', {sweat: true}),
      shock:   E('ring', 'raised', 'o', {sweat: true}),
      scheme:  E('sleepy', 'angry', 'grin'),
      smug:    E('sleepy', 'raised', 'smirk'),
      happy:   E('happy', 'raised', 'grin', {blush: true}),
      gritted: E('dot', 'worried', 'gritted'),
      panic:   E('ring', 'worried', 'wavy', {sweat: true, multi_sweat: true}),
      guilt:   E('beg', 'worried', 'frown', {sweat: true}),
    },
  },
  dan_vip: {
    label: 'Dan (VIP Millionaire)',
    W: 0.45, hh: 0.96, bw: 0.72, bh: 1.02, leg: 1.16,
    coat: '#F2E9D5', costume: 'vip_tux',
    hair_style: 'part_classic', hair_col: '#472B1C', hat: 'none',
    faces: {
      vip_cool: E('shades', 'raised', 'smirk'),
      happy:    E('happy', 'raised', 'grin', {blush: true}),
      sweat:    E('ring', 'worried', 'frown', {sweat: true, multi_sweat: true}),
    },
  },
  pub_mate: {
    label: 'Pub Mate (Liam)',
    W: 0.46, hh: 0.95, bw: 0.79, bh: 1.00, leg: 1.06,
    coat: '#5E7238', costume: 'flannel',
    hair_style: 'sides', hair_col: '#2D1D14', hat: 'beanie', hatCol: '#D49A28', band: '#9E6D18',
    blush: true,
    faces: {
      amazed: E('ring', 'raised', 'o'),
      laugh:  E('happy', 'raised', 'grin', {blush: true}),
      calm:   E('dot', 'flat', 'smile'),
    },
  },
  bank_exec: {
    label: 'NAB Bank Auditor',
    W: 0.46, hh: 0.95, bw: 0.78, bh: 1.06, leg: 1.04,
    coat: '#343844', costume: 'pinstripe_suit', tie: '#1F7A4C',
    hair_style: 'sides', hair_col: '#1E1A22', hat: 'bowler', hatCol: '#1C1A24', band: '#100F14',
    glasses: true, tache: ['brush', '#2D1E28'],
    faces: {
      sweat: E('ring', 'worried', 'frown', {sweat: true, multi_sweat: true}),
      angry: E('dot', 'angry', 'gritted'),
      calm:  E('dot', 'flat', 'flat'),
    },
  },
  pilot: {
    label: 'Private Jet Pilot',
    W: 0.43, hh: 0.99, bw: 0.64, bh: 1.12, leg: 1.26,
    coat: '#1E2C54', costume: 'pilot',
    hair_style: 'sides', hair_col: '#382315', hat: 'peaked', hatCol: '#162040', band: '#E6B230',
    faces: {
      cool: E('sleepy', 'flat', 'smirk'),
      calm: E('dot', 'flat', 'smile'),
    },
  },
  reporter: {
    label: 'TV News Reporter',
    W: 0.43, hh: 0.96, bw: 0.68, bh: 1.00, leg: 1.14,
    coat: '#C62839', costume: 'reporter',
    hair_style: 'swoop', hair_col: '#2B1B18', hat: 'bun', hatCol: '#2B1B18',
    blush: true,
    faces: {
      news:  E('dot', 'raised', 'grin', {blush: true}),
      shock: E('ring', 'raised', 'o'),
    },
  },
  therapist: {
    label: 'Psychiatrist',
    W: 0.44, hh: 0.97, bw: 0.66, bh: 1.08, leg: 1.18,
    coat: '#B88E56', costume: 'cardigan',
    hair_style: 'part_classic', hair_col: '#9E9BA4', hat: 'none',
    glasses: true, tache: ['curly', '#C8C4CE'],
    faces: {
      listen: E('dot', 'flat', 'smile'),
      shock:  E('ring', 'raised', 'o'),
    },
  },
  detective: {
    label: 'AFP Detective',
    W: 0.45, hh: 0.96, bw: 0.74, bh: 1.08, leg: 1.16,
    coat: '#223E80', costume: 'police',
    hair_style: 'sides', hair_col: '#20191C', hat: 'police_cap', hatCol: '#172959', band: '#D4DCE8',
    faces: {
      confused: E('dot', 'worried', 'wavy'),
      stern:    E('dot', 'angry', 'flat'),
    },
  },
};
