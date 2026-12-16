// @ts-nocheck
/**
 * Hidden Hands — Clean Modular "Wearable" 3D Indian Mythology Engine (HiddenHandsMythKit.tsx · v4 Daily Production Kit)
 * Implements `.claude/skills/hidden-hands-indian-cast/SKILL.md` + `hidden-hands-indian-emotion/SKILL.md`.
 *
 * Built for fast, repeatable DAILY production — ZERO overpolished toy clutter, 100% separate from Panic Lab:
 *   - Modular Wearable Architecture: any new Indian Mythology character is a 6-field mix-and-match recipe
 *     (`faceShape`, `bodyShape`, `outfit` + colors, `headwear`, `beard3D`, `mark`)!
 *   - Authentic Tirumala Conical `kullayi` for Sri Krishnadevaraya (NO European chess-rook crown!)
 *   - Real 3D Sculpted Beards & 3D Tapered Mustaches (hugging the jaw at 0°/42°/90°/180° — ZERO flat black mask!)
 *   - Strong, Unmistakable Face-Shape Contrast (reads apart even without hats!)
 *   - Clean Smooth Handloom Silks (soft vertical drapery folds — ZERO noisy checkered/plaid grid!)
 *   - Dramatic Dark-vs-Light Key + Crisp Golden Rim Shader (matching user's moody torchlit references!)
 *   - Accurate Inside-the-Hand Prop Grips (ZERO floating props!)
 */
import * as THREE from 'three';
import React, {useEffect, useMemo} from 'react';
import {mergeVertices} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {makeSootPalmGeometry, paintSootPalm} from './soot-palm.mjs';

export const INK_HEX = '#0E0605';
export const INK_COL = new THREE.Color(INK_HEX);
const MYTH_DEFAULT_SKIN = '#B68169';

// Clean, normal directional warm lighting (NO shiny glowing Fresnel rim halo around clothes or skin!)
export const HH_MYTH_LIGHT = {
  keyDir:   {value: new THREE.Vector3(0.58, 0.62, 0.56).normalize()},
  shadTint: {value: new THREE.Color('#4A2920')},
  litTint:  {value: new THREE.Color('#FFF2E4')},
};

export const setMythLight = ({keyDir, shadTint} = {}) => {
  if (keyDir) HH_MYTH_LIGHT.keyDir.value.set(...keyDir).normalize();
  if (shadTint) HH_MYTH_LIGHT.shadTint.value.set(shadTint);
};

// ------------------------------------------------------------------ 1. Sleek Inverted-Hull Espresso-Black Outline
const _hullCache = new WeakMap();
export const getMythHullGeo = (g) => {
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
export const getMythInkMat = (t = 0.012) => {
  const k = t.toFixed(4);
  if (!_inkMatCache[k]) {
    _inkMatCache[k] = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      uniforms: {t: {value: t}, c: {value: INK_COL.clone()}},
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

export const HHInked = ({geo, mat, outline = 0.012, ...props}) => (
  <group {...props}>
    <mesh geometry={geo} material={mat} castShadow receiveShadow />
    {outline > 0 && <mesh geometry={getMythHullGeo(geo)} material={getMythInkMat(outline)} />}
  </group>
);

// ------------------------------------------------------------------ 2. High-Contrast Dramatic Key + Golden Rim Shader
const DUMMY_TEX = (() => {
  const t = new THREE.DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1, THREE.RGBAFormat);
  t.needsUpdate = true;
  return t;
})();

const MYTH_VS = `
  varying vec3 vN;
  varying vec3 vSkinN;
  varying vec3 vWorldPos;
  varying vec3 vObj;
  varying vec3 vObjN;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vObj = position;
    vObjN = normal;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    vN = normalize(mat3(modelMatrix) * normal);
    vSkinN = normalize((vec4(normalMatrix * normal, 0.0) * viewMatrix).xyz);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const MYTH_FS = `
  uniform vec3 baseCol;
  uniform vec3 keyDir;
  uniform vec3 shadTint;
  uniform vec3 litTint;
  uniform float metalGloss;
  uniform float specPow;
  uniform float shadowLift;
  uniform float sssWarmth;
  uniform float skinMode;
  uniform vec3 skinTone;
  uniform sampler2D wrapMap;
  uniform float useWrap;
  uniform sampler2D frontMap;
  uniform float useFront;
  uniform float frontIsFace;
  uniform vec3 bboxMin;
  uniform vec3 bboxSize;

  varying vec3 vN;
  varying vec3 vSkinN;
  varying vec3 vWorldPos;
  varying vec3 vObj;
  varying vec3 vObjN;
  varying vec2 vUv;

  void main() {
    vec3 col = baseCol;
    float isJewel = 0.0;
    float skinCoverage = skinMode == 1.0 ? 1.0 : 0.0;
    vec2 faceUV = vec2(0.0);
    float facePaint = 0.0;

    if (useWrap > 0.5) {
      vec4 w = texture2D(wrapMap, vUv);
      col = mix(col, w.rgb, w.a);
      if (skinMode == 1.0) skinCoverage *= 1.0 - w.a;
      if (skinMode == 2.0) skinCoverage = w.a * (1.0 - smoothstep(0.025, 0.085, distance(w.rgb, skinTone)));
    }

    if (useFront > 0.5) {
      vec3 g = (vObj - bboxMin) / max(bboxSize, vec3(1e-4));
      float frontMask = clamp((vObjN.z - 0.04) / 0.22, 0.0, 1.0);
      vec2 fuv = vec2(g.x, g.y);
      faceUV = fuv;
      if (fuv.x >= 0.0 && fuv.x <= 1.0 && fuv.y >= 0.0 && fuv.y <= 1.0) {
        vec4 f = texture2D(frontMap, fuv);
        float fm = f.a * frontMask;
        col = mix(col, f.rgb, fm);
        isJewel = fm * frontIsFace;
        facePaint = isJewel;
      }
    }

    vec3 N = normalize(vN) * (gl_FrontFacing ? 1.0 : -1.0);
    vec3 V = normalize(cameraPosition - vWorldPos);

    // Normal, clean, natural matte directional lighting (ZERO shiny yellow/gold Fresnel halo!)
    float ndl = dot(N, keyDir);
    float lit = smoothstep(-0.28, 0.65, ndl);
    vec3 lo = mix(shadTint, vec3(0.60, 0.44, 0.36), shadowLift);
    vec3 shade = mix(lo, litTint, lit);

    // Subtle soft warm skin transition (zero shine)
    float termBand = smoothstep(-0.20, 0.08, ndl) * (1.0 - smoothstep(0.08, 0.38, ndl));
    shade += vec3(0.07, 0.025, 0.01) * termBand * sssWarmth * (1.0 - isJewel);

    // Keep soulful jewel eyes, catchlights, tears & sacred marks clear and natural
    vec3 jewelShade = mix(vec3(0.76, 0.66, 0.60), vec3(1.02, 0.99, 0.96), smoothstep(-0.45, 0.65, ndl));
    vec3 effShade = mix(shade, jewelShade, isJewel * 0.82);

    vec3 finalCol = col * effShade;

    if (skinCoverage > 0.001) {
      vec3 skinNormal = normalize(vSkinN) * (gl_FrontFacing ? 1.0 : -1.0);
      float direct = smoothstep(-0.64, 0.96, dot(skinNormal, keyDir));
      float softFill = smoothstep(-0.33, 0.82, dot(skinNormal, vec3(-0.65, 0.38, 0.65)));
      vec3 skinLight = mix(vec3(0.38, 0.37, 0.43), vec3(1.02, 0.99, 0.96), direct);
      skinLight += softFill * vec3(0.075, 0.081, 0.090);
      vec3 skinAlbedo = col;
      if (frontIsFace > 0.5) {
        vec2 cheek = (vec2(abs(faceUV.x - 0.5), faceUV.y) - vec2(0.26, 0.43)) * vec2(9.0, 7.0);
        vec2 jaw = (faceUV - vec2(0.5, 0.23)) * vec2(3.9, 6.2);
        float warmth = exp(-dot(cheek, cheek)) * (1.0 - facePaint);
        float coolerJaw = exp(-dot(jaw, jaw)) * (1.0 - facePaint);
        skinAlbedo *= vec3(1.0) + vec3(0.035, -0.052, -0.010) * warmth
          + vec3(-0.055, -0.035, 0.020) * coolerJaw;
        skinLight = mix(skinLight, max(skinLight, vec3(0.64, 0.62, 0.65)), facePaint * 0.32);
      }
      float surfaceVariation = sin(vObj.x * 73.0 + vObj.y * 31.0) * sin(vObj.z * 59.0 - vObj.y * 43.0);
      skinAlbedo *= 1.0 + surfaceVariation * 0.014 * (1.0 - facePaint);
      finalCol = mix(finalCol, skinAlbedo * skinLight, skinCoverage);
    }

    // Restrained soft specular ONLY for explicit real metal/jewels (clothes, skin, hair, capes stay 100% matte!)
    if (metalGloss > 0.01) {
      vec3 H = normalize(keyDir + V);
      float sp = pow(max(dot(N, H), 0.0), specPow);
      float specBand = smoothstep(0.48, 0.68, sp) * metalGloss * (1.0 - isJewel);
      finalCol += vec3(1.0, 0.94, 0.84) * specBand * 0.24;
    }

    gl_FragColor = vec4(finalCol, 1.0);
#include <colorspace_fragment>
  }
`;

export const hhMythMat = (hex, opts = {}) =>
  new THREE.ShaderMaterial({
    vertexShader: MYTH_VS,
    fragmentShader: MYTH_FS,
    side: opts.doubleSide ? THREE.DoubleSide : THREE.FrontSide,
    uniforms: {
      baseCol:     {value: new THREE.Color(hex)},
      keyDir:      HH_MYTH_LIGHT.keyDir,
      shadTint:    HH_MYTH_LIGHT.shadTint,
      litTint:     HH_MYTH_LIGHT.litTint,
      // Only explicitly metallic surfaces (gloss >= 0.60) get a subtle metal highlight; all clothes/skin/hair are 0.0 matte!
      metalGloss:  {value: (opts.gloss ?? 0.0) >= 0.60 ? (opts.gloss - 0.35) : 0.0},
      specPow:     {value: opts.specPow ?? 28.0},
      shadowLift:  {value: opts.shadowLift ?? 0.24},
      sssWarmth:   {value: opts.sssWarmth ?? 0.0},
      skinMode:    {value: opts.skinTone ? (opts.skinFromWrap ? 2.0 : 1.0) : 0.0},
      skinTone:    {value: new THREE.Color(opts.skinTone ?? hex)},
      wrapMap:     {value: opts.wrapMap ?? DUMMY_TEX},
      useWrap:     {value: opts.wrapMap ? 1.0 : 0.0},
      frontMap:    {value: opts.frontMap ?? DUMMY_TEX},
      useFront:    {value: opts.frontMap ? 1.0 : 0.0},
      frontIsFace: {value: opts.frontIsFace ? 1.0 : 0.0},
      bboxMin:     {value: opts.bboxMin ?? new THREE.Vector3(-0.5, -0.5, -0.5)},
      bboxSize:    {value: opts.bboxSize ?? new THREE.Vector3(1, 1, 1)},
    },
  });

// ------------------------------------------------------------------ 3. Cached Canvas2D Helper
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

// ------------------------------------------------------------------ 4. Face Shapes
const featureForms = {
  oval_youth: {bridge: 0.050, tip: 0.084, width: 0.152, cheeks: 0.027, sockets: 0.010},
  royal_broad: {bridge: 0.075, tip: 0.100, width: 0.191, cheeks: 0.043, sockets: 0.016},
  soldier_square: {bridge: 0.065, tip: 0.077, width: 0.197, cheeks: 0.018, sockets: 0.027},
  heart_grace: {bridge: 0.041, tip: 0.074, width: 0.145, cheeks: 0.041, sockets: 0.011},
};
const defaultFeatures = {bridge: 0.031, tip: 0.052, width: 0.151, cheeks: 0.020, sockets: 0};

export const sculptFacePoint = (ox, oy, oz, W, HH, D, shape) => {
  const nx = ox * 2.0;
  const ny = oy * 2.0; // -1 (chin) .. +1 (crown)
  const nz = oz * 2.0;
  let sx = 1.0, sy = 1.0, sz = 1.0, dy = 0.0, dz = 0.0;

  if (shape === 'oval_youth') {
    const low = Math.max(0, -ny - 0.08) / 0.92;
    sx = 0.96 + 0.04 * Math.exp(-Math.pow((ny + 0.02) * 3.0, 2)) - 0.28 * Math.pow(low, 1.5);
    sz = 0.95 - 0.14 * Math.pow(low, 1.6);
    dy = -0.042 * low ** 1.5 - 0.016 * Math.exp(-(((ny + 0.34) / 0.32) ** 2));
  } else if (shape === 'royal_broad') {
    const cheek = Math.exp(-(((ny + 0.19) / 0.38) ** 2));
    const lower = Math.max(0, -ny - 0.44) / 0.56;
    sx = 1.02 + 0.12 * cheek - 0.12 * lower ** 1.4;
    sz = 0.98 + 0.055 * cheek;
    dy = 0.037 * lower ** 1.3;
    dz = 0.018 * Math.max(0, nz) * cheek;
  } else if (shape === 'soldier_square') {
    const brow = Math.exp(-(((ny - 0.23) / 0.28) ** 2));
    const jaw = Math.exp(-(((ny + 0.61) / 0.28) ** 2));
    const chin = Math.max(0, -ny - 0.70) / 0.30;
    sx = 0.98 + 0.075 * brow + 0.27 * jaw;
    sz = 0.96 + 0.053 * brow + 0.052 * jaw;
    dy = 0.098 * chin ** 1.42;
    dz = Math.max(0, nz) * (0.035 * brow + 0.024 * jaw);
  } else if (shape === 'long_gaunt') {
    // Rajaguru Tatacharya: DRAMATICALLY tall, narrow, pinched aristocratic skull & long stern chin!
    const pinch = Math.exp(-Math.pow((ny + 0.12) / 0.26, 2));
    const low   = Math.max(0, -ny - 0.12) / 0.88;
    sx = 0.86 - 0.14 * pinch - 0.30 * Math.pow(low, 1.45);
    sz = 0.88 - 0.14 * Math.pow(low, 1.5);
    dy = -0.11 * Math.pow(low, 1.35);
  } else if (shape === 'elder_diamond') {
    // Mahamantri Timmarusu: Broad wise brow tapering sharply to a narrow dignified sage chin!
    const brow = Math.exp(-Math.pow((ny - 0.34) / 0.30, 2));
    const low  = Math.max(0, -ny - 0.04) / 0.96;
    sx = 0.94 + 0.12 * brow - 0.36 * Math.pow(low, 1.4);
    sz = 0.94 - 0.15 * Math.pow(low, 1.5);
    dy = -0.06 * Math.pow(low, 1.4);
  } else if (shape === 'wide_jowl') {
    // Visiting Pandit: Narrow top brow exploding into huge boastful lower cheeks & jowls!
    const top  = Math.max(0, ny - 0.08) / 0.92;
    const jowl = Math.exp(-Math.pow((ny + 0.38) / 0.34, 2));
    const flat = Math.max(0, -ny - 0.78) / 0.22;
    sx = 0.92 - 0.18 * Math.pow(top, 1.25) + 0.32 * jowl;
    sz = 0.95 + 0.16 * jowl;
    dy = 0.05 * Math.pow(flat, 1.3);
  } else if (shape === 'heart_grace') {
    // Sarada: Petite smooth temples tapering clearly into a delicate feminine heart-chin!
    const temp = Math.exp(-Math.pow((ny - 0.22) / 0.32, 2));
    const low  = Math.max(0, -ny - 0.02) / 0.98;
    const cheek = Math.exp(-(((ny + 0.12) / 0.26) ** 2));
    sx = 0.96 + 0.07 * temp + 0.036 * cheek - 0.34 * low ** 1.42;
    sz = 0.92 - 0.16 * low ** 1.5;
    dy = -0.032 * low ** 1.5;
  } else if (shape === 'sharp_fox') {
    // Night Thief: Narrow sly cheeks + sharp jutting pointed fox chin!
    const low   = Math.max(0, -ny - 0.02) / 0.98;
    const pinch = Math.exp(-Math.pow((ny + 0.14) / 0.24, 2));
    sx = 0.88 - 0.12 * pinch - 0.48 * Math.pow(low, 1.32);
    sz = 0.90 - 0.14 * Math.pow(low, 1.4);
    dy = -0.09 * Math.pow(low, 1.3);
    dz = 0.11 * Math.max(0, nz) * Math.pow(low, 1.35);
  }

  const front = Math.max(0, nz) ** 3;
  const form = Object.hasOwn(featureForms, shape) ? featureForms[shape] : defaultFeatures;
  const noseWidth = shape === 'wide_jowl' ? 0.185 : form.width;
  const bridge = Math.exp(-((nx / (noseWidth * 0.72)) ** 2) - (((ny - 0.005) / 0.28) ** 2));
  const noseTip = Math.exp(-((nx / noseWidth) ** 2) - (((ny + 0.19) / 0.118) ** 2));
  const cheeks = Math.exp(-(((Math.abs(nx) - 0.53) / 0.29) ** 2) - (((ny + 0.21) / 0.205) ** 2));
  const sockets = Math.exp(-(((Math.abs(nx) - 0.32) / 0.19) ** 2) - (((ny - 0.10) / 0.17) ** 2));
  dz += front * (form.bridge * bridge + form.tip * noseTip + form.cheeks * cheeks - form.sockets * sockets);

  return [
    ox * W * sx,
    (oy + dy) * HH * sy,
    (oz + dz) * D * sz * (1.0 + 0.025 * Math.max(0, nz)),
  ];
};

const _headGeoCache = {};
export const makeMythHeadGeo = (W, HH, D, shape = 'oval_youth') => {
  const k = `v6_${shape}_${W.toFixed(3)}_${HH.toFixed(3)}_${D.toFixed(3)}`;
  if (_headGeoCache[k]) return _headGeoCache[k];
  const g = new THREE.SphereGeometry(0.5, 56, 40, -Math.PI * 0.5);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = sculptFacePoint(p.getX(i), p.getY(i), p.getZ(i), W, HH, D, shape);
    p.setXYZ(i, x, y, z);
  }
  g.computeVertexNormals();
  g.computeBoundingBox();
  _headGeoCache[k] = g;
  return g;
};

// ------------------------------------------------------------------ 5. Sculpted Facial Hair
const fittedBeardProfiles = {
  imperial_beard: {center: -0.660, sides: 0.46, sideburn: 0.15, cheekStart: 0.39, depth: 0.023, chin: 0.048},
  soldier_beard: {center: -0.711, sides: 0.36, sideburn: 0.16, cheekStart: 0.54, depth: 0.017, chin: 0.025},
  elder_beard: {center: -0.640, sides: 0.51, sideburn: 0.17, cheekStart: 0.44, depth: 0.027, chin: 0.079},
};

const makeFittedBeard = (W, HH, D, shape, profile) => {
  const columns = 64;
  const rows = 22;
  const limit = 2.12;
  const positions = [];
  const uvs = [];
  const indices = [];
  for (let column = 0; column <= columns; column++) {
    const u = column / columns;
    const angle = (u * 2 - 1) * limit;
    const side = Math.abs(angle);
    const cheek = THREE.MathUtils.smoothstep(side, profile.cheekStart, 1.30);
    const sideburn = Math.exp(-(((side - 1.47) / 0.34) ** 2));
    const falloff = THREE.MathUtils.smoothstep(side, 1.60, limit);
    const edgeTexture = (Math.cos(angle * 15) - Math.cos(angle * 23)) * 0.004;
    const hairline = THREE.MathUtils.lerp(
      profile.center + profile.sides * cheek + profile.sideburn * sideburn + edgeTexture,
      -0.974, falloff ** 2
    );
    for (let row = 0; row <= rows; row++) {
      const v = row / rows;
      const theta = THREE.MathUtils.lerp(Math.acos(hairline), Math.PI - 0.009, v);
      const oy = Math.cos(theta) * 0.5;
      const ox = Math.sin(theta) * Math.sin(angle) * 0.5;
      const oz = Math.sin(theta) * Math.cos(angle) * 0.5;
      const [x, y, z] = sculptFacePoint(ox, oy, oz, W, HH, D, shape);
      const room = Math.min(1, v * 7.5) * (1 - falloff);
      const rootLift = 0.004 + profile.depth * room;
      const chinWeight = THREE.MathUtils.smoothstep(v, 0.25, 0.95) * Math.exp(-((angle / 0.83) ** 2));
      const comb = Math.cos(angle * 25 + v * 2.3) * 0.0018 * room;
      positions.push(
        x + 2 * ox * W * rootLift,
        y - HH * profile.chin * chinWeight,
        z + 2 * oz * D * (rootLift + comb) + D * profile.chin * 0.30 * chinWeight
      );
      uvs.push(u, v);
      if (column > 0 && row > 0) {
        const current = column * (rows + 1) + row;
        const previousColumn = current - (rows + 1);
        indices.push(previousColumn - 1, previousColumn, current - 1, current - 1, previousColumn, current);
      }
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
};

const _beardGeoCache = {};
const makeSculptedBeard3DGeo = (W, HH, D, shape, beardStyle) => {
  const k = `b3d_v3_${beardStyle}_${shape}_${W.toFixed(3)}_${HH.toFixed(3)}_${D.toFixed(3)}`;
  if (_beardGeoCache[k]) return _beardGeoCache[k];
  if (Object.hasOwn(fittedBeardProfiles, beardStyle)) {
    const geometry = makeFittedBeard(W, HH, D, shape, fittedBeardProfiles[beardStyle]);
    _beardGeoCache[k] = geometry;
    return geometry;
  }

  // Start lower (theta = 0.63*PI -> below cheeks!) so upper cheeks, nose, mustache & mouth stay 100% OPEN!
  const segU = 38, segV = 18;
  const g = new THREE.SphereGeometry(0.5, segU, segV, -Math.PI * 0.08, Math.PI * 1.16, Math.PI * 0.63, Math.PI * 0.36);
  const p = g.attributes.position;
  const isLong   = beardStyle === 'rishi_long';
  const isScruff = beardStyle === 'scruff_beard';

  for (let i = 0; i < p.count; i++) {
    const ox = p.getX(i), oy = p.getY(i), oz = p.getZ(i);
    const [bx, by, bz] = sculptFacePoint(ox, oy, oz, W, HH, D, shape);
    const ang = Math.atan2(ox, oz); // 0 at +Z front, +-PI/2 at ears
    const absAng = Math.abs(ang);
    const ny = oy * 2.0; // -1 at chin .. ~-0.38 at top rim of beard shell

    // Deep, clean U-shaped mouth opening in front center so smile/mouth/frown is 100% unobstructed!
    const topRimFade = Math.max(0, (ny + 0.86) / 0.48); // 1 at top edge, 0 at chin tip
    const mouthWindow = Math.exp(-Math.pow(absAng / 0.56, 2));
    const upperDrop = mouthWindow * (isScruff ? 0.22 : 0.24) * topRimFade;

    // Sculpted sideburns rising slightly near ears (absAng ~ 1.1..1.5) while staying sleek along jaw
    const sideBurnRise = Math.exp(-Math.pow((absAng - 1.25) / 0.36, 2)) * 0.14 * topRimFade;

    // Refined sculpted 3D jaw & chin volume (NEVER a bloated puffy bubble!)
    const chinFactor = Math.max(0, (-ny - 0.42) / 0.58);
    const sideFade = Math.max(0, 1.0 - Math.pow(absAng / 1.80, 2.2));
    const thick = (isScruff ? 0.035 : 0.065) * (0.40 + 0.78 * chinFactor) * sideFade;
    const chinDrop = (isLong ? 0.44 : isScruff ? 0.06 : 0.095) * Math.pow(chinFactor, 1.35) * Math.exp(-Math.pow(absAng / 0.85, 2));
    const chinFwd  = (isLong ? 0.12 : 0.055) * Math.pow(chinFactor, 1.3) * Math.exp(-Math.pow(absAng / 0.80, 2));

    const rLen = Math.hypot(bx, bz) || 1e-4;
    const nxOut = bx / rLen, nzOut = bz / rLen;

    p.setXYZ(
      i,
      bx + nxOut * W * thick * 0.65,
      by - HH * (upperDrop + chinDrop) + HH * sideBurnRise,
      bz + nzOut * D * thick + D * chinFwd
    );
  }

  g.computeVertexNormals();
  _beardGeoCache[k] = g;
  return g;
};

const moustacheWings = {
  imperial: {radius: 0.047, wing: [[0.115, 0.008], [0.235, -0.014], [0.335, 0.034]]},
  pointed: {radius: 0.026, wing: [[0.084, -0.006], [0.157, -0.005], [0.238, 0.024]]},
  elder: {radius: 0.034, wing: [[0.092, -0.007], [0.171, -0.029], [0.217, -0.055]]},
  crooked: {radius: 0.029, wing: [[0.092, 0.013], [0.162, 0.020], [0.221, 0.032]]},
  soldier: {radius: 0.032, wing: [[0.092, -0.005], [0.174, -0.027], [0.221, -0.045]]},
};

const faceSurfaceDepth = (W, HH, D, shape, x, y) => {
  let bottom = -0.5;
  let top = 0.5;
  for (let i = 0; i < 16; i++) {
    const middle = (bottom + top) * 0.5;
    if (sculptFacePoint(0, middle, 0, W, HH, D, shape)[1] < y) bottom = middle;
    else top = middle;
  }
  const oy = (bottom + top) * 0.5;
  const width = sculptFacePoint(0.5, oy, 0, W, HH, D, shape)[0];
  const ox = (x * 0.5) / width;
  const oz = Math.sqrt(Math.max(0, 0.25 - ox * ox - oy * oy));
  return sculptFacePoint(ox, oy, oz, W, HH, D, shape)[2];
};

const makeFittedMoustache = (W, HH, D, shape, style) => {
  const form = Object.hasOwn(moustacheWings, style) ? moustacheWings[style] : moustacheWings.soldier;
  const yBase = -HH * (style === 'soldier' ? 0.116 : 0.150);
  const point = (xRatio, yRatio) => {
    const x = W * xRatio;
    const y = yBase + HH * yRatio;
    return new THREE.Vector3(x, y, faceSurfaceDepth(W, HH, D, shape, x, y) + W * 0.013);
  };
  const left = form.wing.map(([x, y]) => point(-x, style === 'crooked' ? -y * 0.8 : y)).reverse();
  const right = form.wing.map(([x, y]) => point(x, y));
  const curve = new THREE.CatmullRomCurve3([...left, point(0, 0.011), ...right]);
  const geometry = new THREE.TubeGeometry(curve, 46, W * form.radius, 14, false);
  const vertices = geometry.attributes.position;
  const uvs = geometry.attributes.uv;
  const center = new THREE.Vector3();
  for (let i = 0; i < vertices.count; i++) {
    const u = uvs.getX(i);
    curve.getPointAt(u, center);
    const side = Math.abs(2 * u - 1);
    const taper = (1 - side ** 2.1) * (1 - 0.12 * Math.exp(-((side / 0.18) ** 2)));
    vertices.setXYZ(
      i,
      center.x + (vertices.getX(i) - center.x) * taper,
      center.y + (vertices.getY(i) - center.y) * taper * 0.85,
      center.z + (vertices.getZ(i) - center.z) * taper * 0.79
    );
  }
  geometry.computeVertexNormals();
  return geometry;
};

const FacialHair3D = ({spec, W, HH, D, inkT}) => {
  const bStyle = spec.beard3D || 'none';
  const mStyle = spec.mustache3D || 'none';
  if (bStyle === 'none' && mStyle === 'none') return null;

  const hairCol = spec.beardCol || spec.hairCol || '#221412';
  const matBeard = useMemo(() => hhMythMat(hairCol, {gloss: 0.18, specPow: 24, rimStrength: 1.22, shadowLift: 0.22, doubleSide: true}), [hairCol]);

  const beardGeo = useMemo(() => {
    if (bStyle === 'none') return null;
    return makeSculptedBeard3DGeo(W, HH, D, spec.faceShape || 'royal_broad', bStyle);
  }, [bStyle, spec.faceShape, W, HH, D]);

  const moustache = useMemo(() => mStyle === 'none' ? null
    : makeFittedMoustache(W, HH, D, spec.faceShape || 'royal_broad', mStyle),
  [mStyle, spec.faceShape, W, HH, D]);
  const beardOutline = Object.hasOwn(fittedBeardProfiles, bStyle) ? inkT * 0.31 : inkT * 0.72;

  return (
    <group>
      {beardGeo && <HHInked geo={beardGeo} mat={matBeard} outline={beardOutline} />}
      {moustache && <HHInked geo={moustache} mat={matBeard} outline={inkT * 0.34} />}
    </group>
  );
};

// ------------------------------------------------------------------ 6. Clean Modular Body Silhouettes
// Widths are radii in units of body width, ordered from the hem up to the shoulder.
const torsoProfiles = {
  agile_dhoti:   {hem: 0.55, hip: 0.51, waist: 0.46, shoulder: 0.54, depth: 1.00, belly: 0.016},
  royal_heroic: {hem: 0.58, hip: 0.55, waist: 0.50, shoulder: 0.59, depth: 1.04, belly: 0.025},
  grace_saree:  {hem: 0.59, hip: 0.52, waist: 0.445, shoulder: 0.51, depth: 0.98, belly: 0.010},
  pompous_belly:{hem: 0.56, hip: 0.58, waist: 0.54, shoulder: 0.50, depth: 1.08, belly: 0.045},
  round_pandit: {hem: 0.59, hip: 0.64, waist: 0.60, shoulder: 0.55, depth: 1.06, belly: 0.050},
  armored_v:    {hem: 0.54, hip: 0.52, waist: 0.47, shoulder: 0.58, depth: 1.01, belly: 0.014},
  slim_elder:   {hem: 0.54, hip: 0.49, waist: 0.45, shoulder: 0.50, depth: 0.96, belly: 0.012},
  wiry_lean:    {hem: 0.51, hip: 0.48, waist: 0.44, shoulder: 0.49, depth: 0.96, belly: 0.012},
};

export const torsoProfileAt = (BW, BD, t, bodyShape = 'agile_dhoti') => {
  const profile = torsoProfiles[bodyShape] ?? torsoProfiles.agile_dhoti;
  const {hem, hip, waist, shoulder, depth, belly} = profile;
  const blend = THREE.MathUtils.smoothstep;
  // Flat enough at the ankle to read as hanging cloth, with a rounded lip and shoulder cap.
  const skirt = THREE.MathUtils.lerp(hem, hip, blend(t, 0.025, 0.42));
  const waistRadius = THREE.MathUtils.lerp(skirt, waist, blend(t, 0.40, 0.62));
  const radius = THREE.MathUtils.lerp(waistRadius, shoulder, blend(t, 0.61, 0.87));
  const cap = Math.min(t / 0.036, (1 - t) / 0.13, 1);
  const edge = Math.sqrt(Math.max(0, cap * (2 - cap)));
  const frontWeight = Math.sin(Math.PI * t) ** 2;
  return {
    rx: radius * edge * BW,
    rz: radius * edge * BD * depth,
    zOff: belly * BD * frontWeight,
  };
};

const smoothTorsoNormals = (geometry) => {
  geometry.computeVertexNormals();
  const {widthSegments: columns, heightSegments: rows} = geometry.parameters;
  const normal = geometry.attributes.normal;
  const seamNormal = new THREE.Vector3();
  const farNormal = new THREE.Vector3();
  for (let row = 1; row < rows; row++) {
    const first = row * (columns + 1);
    const last = first + columns;
    seamNormal.fromBufferAttribute(normal, first)
      .add(farNormal.fromBufferAttribute(normal, last)).normalize();
    normal.setXYZ(first, seamNormal.x, seamNormal.y, seamNormal.z);
    normal.setXYZ(last, seamNormal.x, seamNormal.y, seamNormal.z);
  }
  for (let i = 0; i <= columns; i++) {
    normal.setXYZ(i, 0, 1, 0);
    normal.setXYZ(rows * (columns + 1) + i, 0, -1, 0);
  }
};

const torsoGeometryCache = new Map();
export const makeMythTorsoGeo = (BW, BH, BD, bodyShape = 'agile_dhoti') => {
  const key = `${bodyShape}_${BW}_${BH}_${BD}`;
  const cached = torsoGeometryCache.get(key);
  if (cached) return cached;

  const columns = 64;
  const rows = 72;
  const geometry = new THREE.SphereGeometry(1, columns, rows, -Math.PI * 0.5);
  const position = geometry.attributes.position;
  const uv = geometry.attributes.uv;
  for (let i = 0; i < position.count; i++) {
    const v = uv.getY(i);
    // Place the sash around the waist while letting the lower fabric hang in a longer line.
    const t = v + 0.085 * Math.sin(Math.PI * v) ** 2;
    const angle = (i % (columns + 1)) / columns * 2 * Math.PI - Math.PI * 0.5;
    const {rx, rz, zOff} = torsoProfileAt(BW, BD, t, bodyShape);
    const cloth = 1 + 0.024 * (1 - t) ** 2 *
      (0.65 * Math.sin(3 * angle + 0.6) + 0.35 * Math.sin(5 * angle - 1.2));
    position.setXYZ(i, -Math.cos(angle) * rx * cloth, (t - 0.5) * BH, Math.sin(angle) * rz * cloth + zOff);
  }
  smoothTorsoNormals(geometry);
  geometry.computeBoundingBox();
  torsoGeometryCache.set(key, geometry);
  return geometry;
};

const drapeBentTorso = (base, height, lean, sway, drop) => {
  const geometry = base.clone();
  const position = geometry.attributes.position;
  const {widthSegments: columns, heightSegments: rows} = geometry.parameters;
  const waist = 0.64;
  const drapeHeight = waist * height;
  const torsoRotation = new THREE.Quaternion().setFromEuler(new THREE.Euler(lean, 0, sway));
  const inverseTorso = torsoRotation.clone().invert();
  const up = new THREE.Vector3(0, 1, 0);
  const hem = new THREE.Vector3(0, drop, 0);
  const upper = new THREE.Vector3(0, drapeHeight, 0).applyQuaternion(torsoRotation);
  const path = new THREE.CubicBezierCurve3(
    hem,
    hem.clone().addScaledVector(up, drapeHeight * 0.26),
    upper.clone().addScaledVector(up.clone().applyQuaternion(torsoRotation), -drapeHeight * 0.28),
    upper,
  );
  const ringRotation = new THREE.Quaternion();
  const center = new THREE.Vector3();
  const tangent = new THREE.Vector3();
  const point = new THREE.Vector3();
  for (let row = 0; row <= rows; row++) {
    const first = row * (columns + 1);
    const level = position.getY(first) / height + 0.5;
    if (level >= waist) continue;
    // Bend the skirt centerline while keeping the hem downward and each cross-section smooth.
    const along = Math.max(0, level / waist);
    path.getPoint(along, center);
    ringRotation.setFromUnitVectors(up, path.getTangent(along, tangent));
    for (let index = first; index <= first + columns; index++) {
      point.fromBufferAttribute(position, index);
      point.y = 0;
      point.applyQuaternion(ringRotation).add(center).applyQuaternion(inverseTorso);
      position.setXYZ(index, point.x, point.y - height * 0.5, point.z);
    }
  }
  smoothTorsoNormals(geometry);
  geometry.computeBoundingBox();
  return geometry;
};

// ------------------------------------------------------------------ 7. Subtle Sculpted 3D Ears & Tasteful Ear Ornaments
const MythEars = ({spec, W, HH, D, skinMat, inkT}) => {
  const earGeo  = useMemo(() => new THREE.SphereGeometry(W * 0.105, 16, 12), [W]);
  const studGeo = useMemo(() => new THREE.SphereGeometry(W * 0.040, 12, 10), [W]);
  const bellGeo = useMemo(() => new THREE.ConeGeometry(W * 0.056, W * 0.098, 14), [W]);
  const goldMat = useMemo(() => hhMythMat('#C8983E', {gloss: 0.72, specPow: 24, rimStrength: 1.05}), []);

  const earXMul = spec.faceShape === 'long_gaunt' || spec.faceShape === 'sharp_fox'
    ? 0.415
    : spec.faceShape === 'wide_jowl' || spec.faceShape === 'royal_broad' || spec.faceShape === 'soldier_square'
    ? 0.515
    : 0.470;
  const earY = -HH * 0.02;

  return (
    <group>
      {[-1, 1].map((sx) => (
        <group key={sx} position={[sx * W * earXMul, earY, -D * 0.04]} rotation={[0, -sx * 0.25, -sx * 0.12]}>
          <HHInked geo={earGeo} mat={skinMat} outline={inkT * 0.80} scale={[0.54, 1.10, 0.70]} />
          {spec.earring === 'kundala' && (
            <HHInked geo={studGeo} mat={goldMat} outline={inkT * 0.50} position={[sx * W * 0.022, -W * 0.088, W * 0.018]} />
          )}
          {spec.earring === 'jhumka' && (
            <group position={[sx * W * 0.018, -W * 0.10, W * 0.015]}>
              <HHInked geo={studGeo} mat={goldMat} outline={inkT * 0.48} scale={[0.78, 0.78, 0.78]} />
              <HHInked geo={bellGeo} mat={goldMat} outline={inkT * 0.52} position={[0, -W * 0.070, 0]} />
            </group>
          )}
        </group>
      ))}
    </group>
  );
};

// ------------------------------------------------------------------ 8. Clean 360° Hair Cap Painter (NO Flat Painted Beard Masks!)
export const paintMythHair360 = (spec) =>
  mkTex(`hh_v4_hair_${spec.key}`, 1024, 512, (ctx, W, H) => {
    const uv = (u, v) => [u * W, (1 - v) * H];
    const hCol = spec.hairCol || '#1B1110';

    const fillHairPoly = (ptsUV, col = hCol) => {
      const pts = ptsUV.map(([u, v]) => uv(u, v));
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = INK_HEX;
      ctx.lineWidth = 6;
      ctx.lineJoin = 'round';
      ctx.stroke();
    };

    const style = spec.hairStyle || 'none';
    if (style === 'shaved_sikha') {
      for (const cu of [0.0, 1.0]) {
        const [cx, cy] = uv(cu, 0.72);
        ctx.fillStyle = hCol;
        ctx.strokeStyle = INK_HEX;
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.ellipse(cx, cy, 80, 56, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    } else if (style === 'hat_sides' || style === 'graphic_cap') {
      const cap = [
        [0.00, 1.00], [1.00, 1.00],
        [1.00, 0.36], [0.85, 0.38], [0.76, 0.44], [0.70, 0.54],
        [0.66, 0.73], [0.60, 0.79], [0.50, 0.76], [0.40, 0.79],
        [0.34, 0.73], [0.30, 0.54], [0.24, 0.44], [0.15, 0.38], [0.00, 0.36],
      ];
      fillHairPoly(cap, hCol);
    } else if (style === 'woman_part') {
      const cap = [
        [0.00, 1.00], [1.00, 1.00],
        [1.00, 0.28], [0.85, 0.30], [0.75, 0.38], [0.68, 0.50],
        [0.63, 0.64], [0.57, 0.74], [0.50, 0.70], [0.43, 0.74],
        [0.37, 0.64], [0.32, 0.50], [0.25, 0.38], [0.15, 0.30], [0.00, 0.28],
      ];
      fillHairPoly(cap, hCol);
      ctx.strokeStyle = '#D69A72';
      ctx.lineWidth = 4;
      drawCurve(ctx, [uv(0.50, 0.70), uv(0.50, 0.90)]);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255, 228, 198, 0.22)';
      ctx.lineWidth = 8;
      ctx.lineCap = 'round';
      drawCurve(ctx, [uv(0.38, 0.70), uv(0.45, 0.78)]); ctx.stroke();
      drawCurve(ctx, [uv(0.62, 0.70), uv(0.55, 0.78)]); ctx.stroke();
    }
  }, true);

// ------------------------------------------------------------------ 9. Soulful Studio Jewel Eyes & Expressive Face Painter
const drawStudioEye = (ctx, cx, cy, rx, ry, opts) => {
  const {
    irisMain = '#A64A1E', irisInner = '#DF8B36', irisDark = '#381008',
    gazeX = 0, gazeY = 0, pupilScale = 1.0, irisScale = 1.0, teary = 0.0,
    topLid = 0.0, topTilt = 0.0, bottomLid = 0.0, catchlight = 1.0,
    skinHex = MYTH_DEFAULT_SKIN, lashes = false, sparkStar = false, side = 1,
  } = opts;

  ctx.save();
  const sock = ctx.createRadialGradient(cx, cy - ry * 0.08, rx * 0.72, cx, cy, rx * 1.24);
  sock.addColorStop(0.0, 'rgba(54, 18, 10, 0.26)');
  sock.addColorStop(1.0, 'rgba(54, 18, 10, 0.0)');
  ctx.fillStyle = sock;
  ctx.beginPath(); ctx.ellipse(cx, cy, rx * 1.24, ry * 1.24, 0, 0, Math.PI * 2); ctx.fill();

  ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); ctx.clip();

  const scGrad = ctx.createLinearGradient(cx, cy - ry, cx, cy + ry);
  scGrad.addColorStop(0.0, '#9D8177');
  scGrad.addColorStop(0.28, '#CDBDB1');
  scGrad.addColorStop(1.0, '#E7DDD2');
  ctx.fillStyle = scGrad;
  ctx.fillRect(cx - rx - 10, cy - ry - 10, rx * 2 + 20, ry * 2 + 20);

  const ir = Math.min(rx, ry) * 0.74 * irisScale;
  const ix = cx + gazeX * rx * 0.20;
  const iy = cy + gazeY * ry * 0.18;

  const iGrad = ctx.createRadialGradient(ix, iy + ir * 0.14, ir * 0.14, ix, iy, ir);
  iGrad.addColorStop(0.0, irisInner);
  iGrad.addColorStop(0.55, irisMain);
  iGrad.addColorStop(0.84, irisDark);
  iGrad.addColorStop(1.0, '#160605');
  ctx.fillStyle = iGrad;
  ctx.beginPath(); ctx.arc(ix, iy, ir, 0, Math.PI * 2); ctx.fill();

  ctx.save();
  ctx.beginPath(); ctx.arc(ix, iy, ir * 0.90, 0, Math.PI * 2); ctx.clip();
  for (let k = 0; k < 24; k++) {
    const a = (k / 24) * Math.PI * 2;
    const w = k % 2 === 0 ? 0.052 : 0.030;
    ctx.fillStyle = k % 2 === 0 ? 'rgba(229, 179, 118, 0.17)' : 'rgba(54, 12, 6, 0.26)';
    ctx.beginPath();
    ctx.moveTo(ix, iy);
    ctx.lineTo(ix + Math.cos(a - w) * ir, iy + Math.sin(a - w) * ir);
    ctx.lineTo(ix + Math.cos(a + w) * ir, iy + Math.sin(a + w) * ir);
    ctx.closePath(); ctx.fill();
  }
  const lowGlow = ctx.createRadialGradient(ix, iy + ir * 0.46, ir * 0.05, ix, iy + ir * 0.40, ir * 0.62);
  lowGlow.addColorStop(0.0, 'rgba(226, 174, 106, 0.46)');
  lowGlow.addColorStop(0.6, 'rgba(194, 115, 58, 0.17)');
  lowGlow.addColorStop(1.0, 'rgba(194, 115, 58, 0.0)');
  ctx.fillStyle = lowGlow;
  ctx.fillRect(ix - ir, iy - ir, ir * 2, ir * 2);
  ctx.restore();

  ctx.strokeStyle = '#160605';
  ctx.lineWidth = Math.max(7, rx * 0.075);
  ctx.beginPath(); ctx.arc(ix, iy, ir * 0.96, 0, Math.PI * 2); ctx.stroke();

  const pr = ir * 0.45 * pupilScale;
  ctx.fillStyle = '#0A0404';
  ctx.beginPath(); ctx.arc(ix, iy, pr, 0, Math.PI * 2); ctx.fill();

  const lidSh = ctx.createLinearGradient(cx, cy - ry, cx, cy - ry * 0.08);
  lidSh.addColorStop(0.0, 'rgba(30, 10, 6, 0.68)');
  lidSh.addColorStop(0.55, 'rgba(38, 14, 8, 0.20)');
  lidSh.addColorStop(1.0, 'rgba(38, 14, 8, 0.0)');
  ctx.fillStyle = lidSh;
  ctx.fillRect(cx - rx - 10, cy - ry - 10, rx * 2 + 20, ry * 1.15);

  if (teary > 0.05) {
    const tearTopY = cy + ry * (0.28 - teary * 0.16);
    const tGrad = ctx.createLinearGradient(cx, tearTopY, cx, cy + ry);
    tGrad.addColorStop(0.0, `rgba(182, 206, 224, ${0.38 * teary})`);
    tGrad.addColorStop(0.5, `rgba(164, 190, 212, ${0.46 * teary})`);
    tGrad.addColorStop(1.0, `rgba(218, 232, 244, ${0.58 * teary})`);
    ctx.fillStyle = tGrad;
    ctx.beginPath();
    ctx.moveTo(cx - rx - 10, tearTopY);
    ctx.quadraticCurveTo(cx, tearTopY + ry * 0.14, cx + rx + 10, tearTopY);
    ctx.lineTo(cx + rx + 10, cy + ry + 10);
    ctx.lineTo(cx - rx - 10, cy + ry + 10);
    ctx.closePath(); ctx.fill();

    ctx.fillStyle = `rgba(255, 226, 188, ${0.76 * teary})`;
    ctx.beginPath(); ctx.ellipse(cx - side * rx * 0.06, cy + ry * 0.56, rx * 0.28, ry * 0.095, -side * 0.06, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = `rgba(255, 246, 228, ${0.88 * teary})`;
    ctx.beginPath(); ctx.arc(cx + side * rx * 0.35, cy + ry * 0.62, rx * 0.09, 0, Math.PI * 2); ctx.fill();
  }

  const clX = ix + ir * 0.29;
  const clY = iy - ir * 0.43;
  ctx.fillStyle = 'rgba(252, 238, 222, 0.58)';
  ctx.beginPath(); ctx.ellipse(clX, clY, rx * 0.15 * catchlight, ry * 0.18 * catchlight, -0.27, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255, 250, 238, 0.88)';
  ctx.beginPath(); ctx.arc(clX + rx * 0.02, clY - ry * 0.02, rx * 0.085 * catchlight, 0, Math.PI * 2); ctx.fill();

  if (sparkStar) {
    ctx.fillStyle = '#FFF4BC';
    const sx = ix - ir * 0.36, sy = iy + ir * 0.34, sr = rx * 0.18;
    ctx.beginPath();
    for (let j = 0; j < 8; j++) {
      const a = (j / 8) * Math.PI * 2;
      const rad = j % 2 === 0 ? sr : sr * 0.34;
      const px = sx + Math.cos(a) * rad, py = sy + Math.sin(a) * rad;
      if (j === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill();
  } else {
    ctx.fillStyle = 'rgba(224, 198, 166, 0.36)';
    ctx.beginPath(); ctx.arc(ix - ir * 0.40, iy + ir * 0.32, rx * 0.058, 0, Math.PI * 2); ctx.fill();
  }

  if (topLid > 0.02) {
    ctx.save();
    ctx.translate(cx, cy - ry + ry * 2 * topLid * 0.54);
    ctx.rotate(topTilt);
    ctx.fillStyle = skinHex;
    ctx.fillRect(-rx * 1.6, -ry * 2.2, rx * 3.2, ry * 2.2);
    ctx.strokeStyle = INK_HEX;
    ctx.lineWidth = Math.max(14, rx * 0.115);
    ctx.beginPath(); ctx.moveTo(-rx * 1.5, 0); ctx.lineTo(rx * 1.5, 0); ctx.stroke();
    ctx.restore();
  }
  if (bottomLid > 0.02) {
    ctx.save();
    ctx.translate(cx, cy + ry - ry * 2 * bottomLid * 0.40);
    ctx.fillStyle = skinHex;
    ctx.fillRect(-rx * 1.6, 0, rx * 3.2, ry * 2.2);
    ctx.strokeStyle = 'rgba(30, 11, 8, 0.72)';
    ctx.lineWidth = Math.max(6, rx * 0.05);
    ctx.beginPath(); ctx.moveTo(-rx * 1.5, 0); ctx.lineTo(rx * 1.5, 0); ctx.stroke();
    ctx.restore();
  }

  ctx.restore();

  ctx.strokeStyle = 'rgba(28, 10, 8, 0.72)';
  ctx.lineWidth = Math.max(5.5, rx * 0.044);
  ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, Math.PI * 0.06, Math.PI * 0.94); ctx.stroke();

  ctx.strokeStyle = INK_HEX;
  ctx.lineWidth = Math.max(17, rx * 0.135);
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, Math.PI * 1.04, Math.PI * 1.96); ctx.stroke();

  ctx.strokeStyle = 'rgba(54, 20, 12, 0.34)';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.ellipse(cx, cy - ry * 0.14, rx * 0.88, ry * 0.96, 0, Math.PI * 1.18, Math.PI * 1.82); ctx.stroke();

  if (lashes) {
    ctx.strokeStyle = INK_HEX;
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    const lx = cx + side * rx * 0.92, ly = cy - ry * 0.28;
    ctx.beginPath(); ctx.moveTo(lx, ly); ctx.quadraticCurveTo(lx + side * 26, ly - 10, lx + side * 46, ly - 28); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx + side * rx * 0.97, cy - ry * 0.02); ctx.quadraticCurveTo(cx + side * (rx + 18), cy - ry * 0.08, cx + side * (rx + 32), cy - ry * 0.20); ctx.stroke();
  }
};

export const paintMythFace = (roleKey, faceKey, spec) =>
  mkTex(`hh_v6_face_${roleKey}_${faceKey}_${spec.skin}`, 2048, 2048, (ctx, S) => {
    const P = (x, y) => [(x + 1) * 0.5 * S, (1 - (y + 1) * 0.5) * S];
    const px = (v) => v * 0.5 * S;
    const strokePts = (pts, lw, col = INK_HEX) => {
      ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      drawCurve(ctx, pts.map(([x, y]) => P(x, y))); ctx.stroke();
    };
    const oval = (x, y, rx, ry, col) => {
      const [cx, cy] = P(x, y);
      ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(cx, cy, px(rx), px(ry), 0, 0, Math.PI * 2); ctx.fill();
    };

    const EX  = spec.eyeX  || 0.320;
    const EY  = spec.eyeY  || 0.05;
    const ERX = spec.eyeRX || 0.252;
    const ERY = spec.eyeRY || 0.238;
    const baseLid = spec.baseLid || 0.08;
    const BY = EY + ERY + (spec.browDrop ? 0.072 : 0.110);
    const MY = -0.445;
    const isFemale = !!spec.female;
    const irisMain  = spec.irisMain  || '#A64A1E';
    const irisInner = spec.irisInner || '#DF8B36';
    const irisDark  = spec.irisDark  || '#381008';

    // ---- A. Authentic Forehead Sacred Marks (strictly upper forehead, zero brow overlap)
    const mark = spec.mark || 'none';
    if (mark === 'namam_slim') {
      strokePts([[-0.095, 0.74], [-0.080, 0.53], [0.0, 0.48], [0.080, 0.53], [0.095, 0.74]], 38, INK_HEX);
      strokePts([[-0.095, 0.74], [-0.080, 0.53], [0.0, 0.48], [0.080, 0.53], [0.095, 0.74]], 24, '#F5EFE2');
      strokePts([[0.0, 0.74], [0.0, 0.53]], 15, '#B82226');
    } else if (mark === 'namam_bold') {
      strokePts([[-0.145, 0.78], [-0.125, 0.53], [0.0, 0.47], [0.125, 0.53], [0.145, 0.78]], 52, INK_HEX);
      strokePts([[-0.145, 0.78], [-0.125, 0.53], [0.0, 0.47], [0.125, 0.53], [0.145, 0.78]], 34, '#F5EFE2');
      strokePts([[0.0, 0.78], [0.0, 0.53]], 20, '#B81E24');
    } else if (mark === 'royal_tilak') {
      oval(0, 0.54, 0.046, 0.108, INK_HEX);
      oval(0, 0.54, 0.036, 0.092, '#D8A63C');
      oval(0, 0.54, 0.020, 0.066, '#B21C24');
    } else if (mark === 'sandal_tilak') {
      strokePts([[-0.14, 0.50], [0, 0.52], [0.14, 0.50]], 28, INK_HEX);
      strokePts([[-0.14, 0.50], [0, 0.52], [0.14, 0.50]], 18, '#DCC280');
      oval(0, 0.51, 0.032, 0.032, '#AC2224');
    } else if (mark === 'vibhuti') {
      for (const vy of [0.46, 0.53, 0.60]) {
        strokePts([[-0.20, vy], [0, vy + 0.016], [0.20, vy]], 20, INK_HEX);
        strokePts([[-0.20, vy], [0, vy + 0.016], [0.20, vy]], 12, '#EFECE2');
      }
      oval(0, 0.53, 0.040, 0.040, '#B22024');
    } else if (mark === 'red_tilak') {
      strokePts([[0, 0.62], [0, 0.46]], 30, INK_HEX);
      strokePts([[0, 0.62], [0, 0.46]], 18, '#A82024');
    } else if (mark === 'bottu') {
      oval(0, 0.46, 0.060, 0.060, INK_HEX);
      oval(0, 0.46, 0.046, 0.046, '#BA1E2E');
      oval(0.012, 0.472, 0.012, 0.012, 'rgba(255,220,210,0.65)');
    }

    // ---- B. Subtle Cheek Blush & Character-Specific Nose Bridge Shadow
    if (['pleading', 'innocent', 'laugh'].includes(faceKey) || isFemale) {
      for (const sx of [-1, 1]) {
        const [bx, by] = P(sx * 0.50, -0.20);
        const bg = ctx.createRadialGradient(bx, by, 10, bx, by, px(0.15));
        bg.addColorStop(0.0, 'rgba(164, 73, 62, 0.23)');
        bg.addColorStop(1.0, 'rgba(196, 66, 52, 0.0)');
        ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(bx, by, px(0.15), 0, Math.PI * 2); ctx.fill();
      }
    }
    if (spec.noseStyle === 'noble') {
      strokePts([[0.0, -0.02], [-0.015, -0.17], [0.025, -0.21]], 11, 'rgba(54, 20, 10, 0.44)');
      strokePts([[-0.055, -0.205], [0.0, -0.23], [0.055, -0.205]], 10, 'rgba(54, 20, 10, 0.36)');
    } else if (spec.noseStyle === 'straight') {
      strokePts([[-0.025, -0.05], [-0.027, -0.14], [-0.054, -0.198]], 12, 'rgba(54, 20, 10, 0.32)');
      strokePts([[-0.050, -0.199], [-0.008, -0.213], [0.046, -0.196]], 10, 'rgba(54, 20, 10, 0.37)');
    } else if (spec.noseStyle === 'rounded') {
      strokePts([[-0.045, -0.169], [-0.040, -0.200], [0.002, -0.218], [0.038, -0.194]], 10, 'rgba(58, 22, 12, 0.34)');
    } else {
      strokePts([[-0.032, -0.20], [0.0, -0.225], [0.036, -0.195]], 10, 'rgba(58, 22, 12, 0.40)');
    }

    // ---- C. Soulful Weighted Jewel Eyes
    const commonEye = {irisMain, irisInner, irisDark, skinHex: spec.skin || MYTH_DEFAULT_SKIN, lashes: isFemale};
    const drawBoth = (lOpts, rOpts = lOpts) => {
      const [lx, ly] = P(-EX, EY);
      const [rx, ry] = P(EX, EY);
      drawStudioEye(ctx, lx, ly, px(ERX), px(ERY), {...commonEye, side: -1, ...lOpts});
      drawStudioEye(ctx, rx, ry, px(ERX), px(ERY), {...commonEye, side: 1, ...rOpts});
    };

    if (faceKey === 'laugh') {
      for (const sx of [-1, 1]) {
        strokePts([[sx * (EX - 0.17), EY - 0.02], [sx * EX, EY + 0.12], [sx * (EX + 0.17), EY - 0.02]], 28, INK_HEX);
        strokePts([[sx * (EX - 0.13), EY - 0.10], [sx * EX, EY - 0.06], [sx * (EX + 0.13), EY - 0.10]], 11, 'rgba(72,24,14,0.30)');
      }
    } else if (faceKey === 'blink') {
      for (const sx of [-1, 1]) strokePts([[sx * (EX - 0.18), EY + 0.02], [sx * EX, EY - 0.04], [sx * (EX + 0.18), EY + 0.02]], 26, INK_HEX);
    } else if (faceKey === 'pleading') {
      drawBoth({teary: 1.0, irisScale: 1.08, pupilScale: 1.06, topLid: 0.14, topTilt: -0.18},
               {teary: 1.0, irisScale: 1.08, pupilScale: 1.06, topLid: 0.14, topTilt:  0.18});
    } else if (faceKey === 'innocent') {
      drawBoth({teary: 0.52, irisScale: 1.08, pupilScale: 1.06, gazeY: -0.08});
    } else if (faceKey === 'wit_smirk') {
      drawBoth({topLid: 0.34, topTilt: 0.14, gazeX: 0.18, bottomLid: 0.12},
               {topLid: 0.16, topTilt: -0.06, gazeX: 0.18, irisScale: 1.02});
    } else if (faceKey === 'idea') {
      drawBoth({irisScale: 1.04, sparkStar: true, gazeY: -0.06});
    } else if (faceKey === 'shock') {
      drawBoth({irisScale: 0.58, pupilScale: 0.62, teary: 0.14, topLid: 0.02});
    } else if (faceKey === 'furious') {
      drawBoth({topLid: 0.44, topTilt: 0.32, bottomLid: 0.15, irisScale: 0.90},
               {topLid: 0.44, topTilt: -0.32, bottomLid: 0.15, irisScale: 0.90});
    } else if (faceKey === 'smug') {
      drawBoth({topLid: 0.44, topTilt: -0.08, gazeX: -0.14, bottomLid: 0.10},
               {topLid: 0.44, topTilt: 0.08, gazeX: -0.14, bottomLid: 0.10});
    } else if (faceKey === 'royal') {
      drawBoth({topLid: Math.max(0.32, baseLid), topTilt: 0.08, irisScale: 0.96, bottomLid: 0.09},
               {topLid: Math.max(0.32, baseLid), topTilt: -0.08, irisScale: 0.96, bottomLid: 0.09});
    } else if (faceKey === 'warning') {
      drawBoth({topLid: 0.43, topTilt: 0.15, irisScale: 0.94, catchlight: 0.80},
               {topLid: 0.38, topTilt: -0.15, irisScale: 0.94, catchlight: 0.80});
    } else if (faceKey === 'hesitate') {
      drawBoth({topLid: 0.13, topTilt: -0.12, gazeX: -0.85, gazeY: 0.36, irisScale: 0.76, catchlight: 0.76},
               {topLid: 0.20, topTilt: 0.12, gazeX: -0.85, gazeY: 0.36, irisScale: 0.76, catchlight: 0.76});
    } else if (faceKey === 'resolve') {
      drawBoth({topLid: 0.22, gazeY: 0.32, irisScale: 0.96, catchlight: 0.80});
    } else if (faceKey === 'worried') {
      drawBoth({teary: 0.62, irisScale: 0.94, topLid: 0.20, topTilt: -0.22},
               {teary: 0.62, irisScale: 0.94, topLid: 0.20, topTilt:  0.22});
    } else {
      drawBoth({irisScale: 1.00, topLid: baseLid, bottomLid: spec.baseBotLid || 0.0});
    }

    // ---- D. Expressive Eyebrows
    const bw = spec.thickBrows ? 40 : (isFemale ? 17 : 25);
    const bCol = spec.browCol || INK_HEX;
    if (faceKey === 'pleading' || faceKey === 'worried') {
      strokePts([[-EX - 0.16, BY - 0.05], [-EX + 0.02, BY + 0.01], [-EX + 0.15, BY + 0.06]], bw, bCol);
      strokePts([[ EX - 0.15, BY + 0.06], [ EX - 0.02, BY + 0.01], [ EX + 0.16, BY - 0.05]], bw, bCol);
    } else if (faceKey === 'wit_smirk') {
      strokePts([[-EX - 0.15, BY - 0.01], [-EX, BY + 0.03], [-EX + 0.14, BY - 0.02]], bw, bCol);
      strokePts([[ EX - 0.14, BY + 0.03], [ EX, BY + 0.10], [ EX + 0.16, BY + 0.04]], bw, bCol);
    } else if (faceKey === 'idea' || faceKey === 'innocent') {
      for (const sx of [-1, 1]) strokePts([[sx * (EX - 0.15), BY + 0.03], [sx * EX, BY + 0.10], [sx * (EX + 0.15), BY + 0.03]], bw, bCol);
    } else if (faceKey === 'shock') {
      strokePts([[-EX - 0.16, BY + 0.02], [-EX, BY + 0.09], [-EX + 0.14, BY + 0.11]], bw, bCol);
      strokePts([[ EX - 0.14, BY + 0.11], [ EX, BY + 0.09], [ EX + 0.16, BY + 0.02]], bw, bCol);
    } else if (faceKey === 'furious') {
      strokePts([[-EX - 0.17, BY + 0.05], [-EX + 0.02, BY - 0.02], [-EX + 0.16, BY - 0.09]], bw + 4, bCol);
      strokePts([[ EX - 0.16, BY - 0.09], [ EX - 0.02, BY - 0.02], [ EX + 0.17, BY + 0.05]], bw + 4, bCol);
    } else if (faceKey === 'royal' || faceKey === 'warning') {
      strokePts([[-EX - 0.18, BY - 0.01], [-EX - 0.01, BY + 0.04], [-EX + 0.16, BY - 0.02]], bw, bCol);
      strokePts([[ EX - 0.16, BY - 0.02], [ EX + 0.01, BY + 0.04], [ EX + 0.18, BY - 0.01]], bw, bCol);
    } else if (faceKey === 'hesitate') {
      strokePts([[-EX - 0.15, BY - 0.02], [-EX, BY + 0.06], [-EX + 0.16, BY + 0.07]], bw, bCol);
      strokePts([[ EX - 0.16, BY + 0.06], [ EX, BY + 0.02], [ EX + 0.15, BY - 0.04]], bw, bCol);
    } else if (faceKey === 'smug') {
      strokePts([[-EX - 0.15, BY + 0.02], [-EX, BY + 0.05], [-EX + 0.14, BY - 0.01]], bw, bCol);
      strokePts([[ EX - 0.14, BY - 0.01], [ EX, BY + 0.05], [ EX + 0.15, BY + 0.02]], bw, bCol);
    } else {
      for (const sx of [-1, 1]) strokePts([[sx * (EX - 0.15), BY - 0.01], [sx * EX, BY + 0.04], [sx * (EX + 0.15), BY - 0.01]], bw, bCol);
    }

    // ---- E. Crisp Expressive Mouths (Positioned cleanly beneath 3D mustaches!)
    const mouthY = spec.mustache3D && spec.mustache3D !== 'none' ? MY - 0.035 : MY;
    if (faceKey === 'pleading') {
      strokePts([
        [-0.20, mouthY - 0.02], [-0.13, mouthY + 0.042], [-0.065, mouthY - 0.032],
        [ 0.00, mouthY + 0.042], [ 0.065, mouthY - 0.032], [ 0.13, mouthY + 0.042], [0.20, mouthY - 0.02],
      ], 28, INK_HEX);
    } else if (faceKey === 'wit_smirk') {
      strokePts([[-0.16, mouthY - 0.02], [0.02, mouthY - 0.045], [0.18, mouthY + 0.045], [0.24, mouthY + 0.095]], 26, INK_HEX);
      strokePts([[0.21, mouthY + 0.12], [0.27, mouthY + 0.065]], 14, INK_HEX);
    } else if (faceKey === 'innocent') {
      const [mx, my] = P(0, mouthY + 0.01);
      ctx.fillStyle = '#6C1A1E'; ctx.strokeStyle = INK_HEX; ctx.lineWidth = 20;
      ctx.beginPath(); ctx.ellipse(mx, my, px(0.058), px(0.046), 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (faceKey === 'idea') {
      const [mx, my] = P(0, mouthY);
      ctx.fillStyle = '#6A161C'; ctx.strokeStyle = INK_HEX; ctx.lineWidth = 22;
      ctx.beginPath(); ctx.arc(mx, my - px(0.02), px(0.155), 0.05 * Math.PI, 0.95 * Math.PI); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#C95452'; ctx.beginPath(); ctx.ellipse(mx, my + px(0.07), px(0.082), px(0.042), 0, 0, Math.PI * 2); ctx.fill();
    } else if (faceKey === 'laugh') {
      const [mx, my] = P(0, mouthY + 0.04);
      ctx.save();
      ctx.beginPath(); ctx.arc(mx, my, px(0.215), 0.02 * Math.PI, 0.98 * Math.PI); ctx.closePath();
      ctx.fillStyle = '#5E1218'; ctx.fill(); ctx.clip();
      ctx.fillStyle = '#F6ECDC'; ctx.fillRect(mx - px(0.22), my, px(0.44), px(0.062));
      ctx.fillStyle = '#CE5A56'; ctx.beginPath(); ctx.ellipse(mx, my + px(0.18), px(0.14), px(0.08), 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      ctx.strokeStyle = INK_HEX; ctx.lineWidth = 22;
      ctx.beginPath(); ctx.arc(mx, my, px(0.215), 0.02 * Math.PI, 0.98 * Math.PI); ctx.closePath(); ctx.stroke();
    } else if (faceKey === 'shock') {
      const [mx, my] = P(0, mouthY - 0.01);
      ctx.fillStyle = '#521218'; ctx.strokeStyle = INK_HEX; ctx.lineWidth = 22;
      ctx.beginPath(); ctx.ellipse(mx, my, px(0.095), px(0.12), 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (faceKey === 'furious') {
      const [mx, my] = P(0, mouthY);
      const rw = px(0.29), rh = px(0.092);
      ctx.fillStyle = '#F5EBDC'; ctx.strokeStyle = INK_HEX; ctx.lineWidth = 20;
      ctx.beginPath(); ctx.roundRect(mx - rw * 0.5, my - rh * 0.5, rw, rh, 22); ctx.fill(); ctx.stroke();
      ctx.lineWidth = 11;
      for (const dx of [-0.09, 0, 0.09]) {
        const [tx] = P(dx, 0);
        ctx.beginPath(); ctx.moveTo(tx, my - rh * 0.44); ctx.lineTo(tx, my + rh * 0.44); ctx.stroke();
      }
    } else if (faceKey === 'smug') {
      strokePts([[-0.13, mouthY - 0.01], [0.04, mouthY + 0.01], [0.20, mouthY + 0.065]], 24, INK_HEX);
    } else if (faceKey === 'warning') {
      strokePts([[-0.16, mouthY - 0.005], [0, mouthY + 0.005], [0.15, mouthY - 0.012]], 25, INK_HEX);
    } else if (faceKey === 'hesitate') {
      strokePts([[-0.11, mouthY - 0.048], [-0.02, mouthY - 0.015], [0.12, mouthY - 0.048]], 24, INK_HEX);
    } else if (faceKey === 'resolve') {
      strokePts([[-0.13, mouthY + 0.01], [0, mouthY - 0.015], [0.14, mouthY + 0.026]], 23, INK_HEX);
    } else if (faceKey === 'worried') {
      strokePts([[-0.16, mouthY - 0.035], [-0.05, mouthY + 0.018], [0.05, mouthY - 0.018], [0.16, mouthY - 0.045]], 24, INK_HEX);
    } else {
      if (isFemale) oval(0, mouthY - 0.036, 0.085, 0.030, 'rgba(176, 56, 52, 0.48)');
      strokePts([[-0.14, mouthY + 0.018], [0, mouthY - 0.042], [0.14, mouthY + 0.018]], 24, INK_HEX);
    }

    if (faceKey === 'shock' || faceKey === 'worried') {
      const [sx, sy] = P(0.64, 0.36);
      ctx.fillStyle = '#AEDCF0'; ctx.strokeStyle = INK_HEX; ctx.lineWidth = 12;
      ctx.beginPath();
      ctx.moveTo(sx, sy - 58); ctx.quadraticCurveTo(sx + 40, sy + 8, sx, sy + 36); ctx.quadraticCurveTo(sx - 40, sy + 8, sx, sy - 58);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.ellipse(sx - 8, sy + 5, 7, 14, -0.3, 0, Math.PI * 2); ctx.fill();
    }
  }, false);

// ------------------------------------------------------------------ 10. MODULAR "WEARABLE" 360° INDIAN OUTFIT PAINTER (CLEAN Smooth Silk — ZERO Plaid Grid Noise!)
export const paintWearableOutfit360 = (spec) => {
  const oType = spec.outfit || 'pancha_angavastram';
  const c = spec.colors || {primary: '#D8C4A2', drape: '#B45A22', trim: '#C69642', border: '#682220'};
  const skin = spec.skin || MYTH_DEFAULT_SKIN;
  const cacheKey = `hh_wear_soft_fold_${oType}_${c.primary}_${c.drape}_${c.trim}_${c.border || ''}_${skin}`;

  return mkTex(cacheKey, 1024, 512, (ctx, W, H) => {
    const uv = (u, v) => [u * W, (1 - v) * H];
    const fillRectUV = (u0, v0, u1, v1, col) => {
      const [x0, y1] = uv(u0, v0);
      const [x1, y0] = uv(u1, v1);
      ctx.fillStyle = col;
      ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
    };

    // CLEAN, SMOOTH, LUXURY SILK VERTICAL DRAPERY FOLDS ONLY (NO noisy horizontal plaid tablecloth grid!)
    const paintSmoothSilkFolds = (v0, v1, folds = 9, depth = 1.0) => {
      const [, yTop] = uv(0, v1);
      const [, yBot] = uv(0, v0);
      const h = yBot - yTop;
      for (let i = 0; i < folds; i++) {
        const x = (i + 0.5 + 0.095 * Math.sin(i * 1.7)) * (W / folds);
        const w = W / folds * (0.83 + 0.13 * Math.cos(i * 1.4));
        const fg = ctx.createLinearGradient(x - w * 0.5, 0, x + w * 0.5, 0);
        fg.addColorStop(0.0, 'rgba(18, 6, 4, 0.0)');
        fg.addColorStop(0.38, `rgba(18, 6, 4, ${0.067 * depth})`);
        fg.addColorStop(0.68, `rgba(255, 228, 190, ${0.039 * depth})`);
        fg.addColorStop(1.0, 'rgba(18, 6, 4, 0.0)');
        ctx.fillStyle = fg;
        ctx.fillRect(x - w * 0.5, yTop, w, h);
      }
      // Gentle vertical richness fade toward hem
      const vg = ctx.createLinearGradient(0, yTop, 0, yBot);
      vg.addColorStop(0.0, 'rgba(255, 232, 198, 0.05)');
      vg.addColorStop(0.65, 'rgba(0, 0, 0, 0.0)');
      vg.addColorStop(1.0, 'rgba(16, 6, 4, 0.24)');
      ctx.fillStyle = vg;
      ctx.fillRect(0, yTop, W, h);
    };

    // Crisp, tasteful woven antique-gold zari hem/waist band
    const zariBand = (v0, v1, bgCol, goldCol, castShadow = false) => {
      const [, yTop] = uv(0, v1);
      const [, yBot] = uv(0, v0);
      if (castShadow) {
        ctx.save();
        ctx.shadowColor = 'rgba(12, 4, 2, 0.52)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 5;
        ctx.fillStyle = bgCol; ctx.fillRect(0, yTop, W, yBot - yTop);
        ctx.restore();
      } else {
        ctx.fillStyle = bgCol; ctx.fillRect(0, yTop, W, yBot - yTop);
      }
      ctx.strokeStyle = 'rgba(18, 6, 4, 0.85)'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(0, yTop); ctx.lineTo(W, yTop); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, yBot); ctx.lineTo(W, yBot); ctx.stroke();
      ctx.strokeStyle = goldCol; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.moveTo(0, yTop + 6); ctx.lineTo(W, yTop + 6); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, yBot - 6); ctx.lineTo(W, yBot - 6); ctx.stroke();
    };

    const diagDrape = (col, borderCol, thickness = 86, slope = 0.20, yOff = 0.74) => {
      for (const shift of [-1, 0, 1]) {
        const pts = [];
        for (let i = 0; i <= 28; i++) {
          const u = i / 28 + shift;
          const v = yOff - Math.sin((u - 0.50) * Math.PI * 2) * slope;
          pts.push(uv(u, v));
        }
        ctx.lineCap = 'butt'; ctx.lineJoin = 'round';
        ctx.save();
        ctx.shadowColor = 'rgba(12, 4, 2, 0.58)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 7;
        ctx.strokeStyle = 'rgba(16, 6, 4, 0.88)'; ctx.lineWidth = thickness + 9;
        drawCurve(ctx, pts); ctx.stroke();
        ctx.restore();
        ctx.strokeStyle = borderCol; ctx.lineWidth = thickness; drawCurve(ctx, pts); ctx.stroke();
        ctx.strokeStyle = col; ctx.lineWidth = Math.max(4, thickness - 13); drawCurve(ctx, pts); ctx.stroke();
      }
    };

    if (oType === 'pancha_angavastram') {
      fillRectUV(0, 0.55, 1, 1.0, skin);
      fillRectUV(0, 0.0, 1, 0.55, c.primary);
      paintSmoothSilkFolds(0.0, 0.55, 10, 1.0);
      zariBand(0.045, 0.115, c.border || c.drape, c.trim, false);
      zariBand(0.50, 0.56, c.border || c.drape, c.trim, true);
      diagDrape('#ECE2CE', '#ECE2CE', 11, -0.18, 0.78); // Sacred jandhyam
      diagDrape(c.drape, c.trim, 88, 0.20, 0.74);
    } else if (oType === 'royal_angarkha') {
      fillRectUV(0, 0.0, 1, 1.0, c.primary);
      paintSmoothSilkFolds(0.0, 1.0, 12, 1.05);
      zariBand(0.045, 0.125, c.border || '#380B12', c.trim, false);
      // Clean gold brocade front placket
      fillRectUV(0.478, 0.49, 0.522, 0.92, c.trim);
      ctx.strokeStyle = 'rgba(18,6,4,0.8)'; ctx.lineWidth = 4;
      const [px0, py0] = uv(0.478, 0.92); const [px1, py1] = uv(0.522, 0.49);
      ctx.strokeRect(px0, py0, px1 - px0, py1 - py0);
      diagDrape(c.drape, c.trim, 76, 0.19, 0.73);
      // Sleek integrated royal gold & ruby waist sash (NO bulky protruding donut belt!)
      zariBand(0.475, 0.55, c.border || '#80541E', c.trim, true);
      // Subtle painted antique-gold pearl haram arcs right on upper collar
      for (const [vArc, col, lw] of [[0.89, c.trim, 12], [0.83, '#EFE3CC', 9]]) {
        const pts = [];
        for (let i = 0; i <= 20; i++) {
          const u = 0.28 + (i / 20) * 0.44;
          const v = vArc - Math.sin((i / 20) * Math.PI) * 0.095;
          pts.push(uv(u, v));
        }
        ctx.save(); ctx.shadowColor = 'rgba(10,3,2,0.5)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 4;
        ctx.strokeStyle = 'rgba(18,6,4,0.85)'; ctx.lineWidth = lw + 6; drawCurve(ctx, pts); ctx.stroke();
        ctx.restore();
        ctx.strokeStyle = col; ctx.lineWidth = lw; drawCurve(ctx, pts); ctx.stroke();
      }
    } else if (oType === 'minister_coat') {
      fillRectUV(0, 0.0, 1, 1.0, c.primary);
      paintSmoothSilkFolds(0.0, 1.0, 10, 1.0);
      zariBand(0.045, 0.115, c.border || '#162820', c.trim, false);
      fillRectUV(0.48, 0.50, 0.52, 0.92, c.trim);
      diagDrape(c.drape, '#E4D6BC', 74, -0.18, 0.74);
      zariBand(0.48, 0.545, '#C8B494', c.trim, true);
    } else if (oType === 'scholar_robe') {
      fillRectUV(0, 0.0, 1, 1.0, c.primary);
      paintSmoothSilkFolds(0.0, 1.0, 10, 1.0);
      zariBand(0.045, 0.115, c.border || '#4A1518', c.trim, false);
      diagDrape(c.drape, c.trim, 80, 0.19, 0.73);
      zariBand(0.485, 0.545, c.border || '#4A1518', c.trim, true);
      // Clean painted rudraksha bead garland
      for (let i = 0; i <= 12; i++) {
        const u = 0.31 + (i / 12) * 0.38;
        const v = 0.89 - Math.sin((i / 12) * Math.PI) * 0.11;
        const [bx, by] = uv(u, v);
        ctx.fillStyle = '#4B2212'; ctx.strokeStyle = INK_HEX; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(bx, by, 10.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
    } else if (oType === 'warrior_tunic') {
      fillRectUV(0, 0.0, 1, 1.0, c.primary);
      paintSmoothSilkFolds(0.0, 1.0, 10, 0.95);
      zariBand(0.045, 0.11, c.border || '#481814', c.trim, false);
      diagDrape(c.drape, c.trim, 52, 0.20, 0.74);
      diagDrape(c.drape, c.trim, 52, -0.20, 0.74);
      zariBand(0.48, 0.545, c.drape, c.trim, true);
    } else if (oType === 'saree') {
      fillRectUV(0, 0.0, 1, 1.0, c.primary);
      fillRectUV(0, 0.75, 1, 1.0, c.drape);
      paintSmoothSilkFolds(0.0, 1.0, 14, 1.05);
      zariBand(0.04, 0.115, c.drape, c.trim, false);
      diagDrape(c.drape, c.trim, 90, 0.21, 0.70);
      // Delicate gold mangalsutra/necklace + subtle gold waist line
      zariBand(0.535, 0.568, c.trim, '#E8C66E', true);
      const pts = [];
      for (let i = 0; i <= 18; i++) {
        const u = 0.31 + (i / 18) * 0.38;
        const v = 0.90 - Math.sin((i / 18) * Math.PI) * 0.085;
        pts.push(uv(u, v));
      }
      ctx.strokeStyle = 'rgba(18,6,4,0.8)'; ctx.lineWidth = 14; drawCurve(ctx, pts); ctx.stroke();
      ctx.strokeStyle = c.trim; ctx.lineWidth = 8; drawCurve(ctx, pts); ctx.stroke();
    } else {
      // `villager_wrap` / `rishi_kashaya`
      fillRectUV(0, 0.0, 1, 1.0, c.primary);
      paintSmoothSilkFolds(0.0, 1.0, 9, 1.05);
      zariBand(0.045, 0.10, c.border || '#221A18', c.trim, false);
      diagDrape(c.drape, c.trim, 64, 0.20, 0.74);
      zariBand(0.485, 0.54, c.trim, c.border || '#4A3824', true);
    }
  }, true);
};

// ------------------------------------------------------------------ 11. AUTHENTIC HEADWEAR (Sleek Tirumala Conical KULLAYI for Sri Krishnadevaraya!)
const makeKullayiTex = () =>
  mkTex('hh_v4_kullayi_brocade_v2', 512, 512, (ctx, W, H) => {
    // Rich deep imperial oxblood-burgundy & antique temple-gold silk brocade (harmonized with King's angarkha!)
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0.0, '#A87C32');
    g.addColorStop(0.22, '#6A1C24');
    g.addColorStop(0.82, '#4C1119');
    g.addColorStop(1.0, '#B88A36');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    // Subtle delicate antique-gold damask motif (refined, NEVER loud orange diamonds!)
    ctx.strokeStyle = 'rgba(214, 170, 76, 0.30)';
    ctx.lineWidth = 2.5;
    for (let y = 85; y < 420; y += 52) {
      for (let x = 0; x < W; x += 52) {
        const ox = (Math.floor(y / 52) % 2) * 26;
        ctx.beginPath();
        ctx.moveTo(x + ox, y - 12); ctx.lineTo(x + ox + 12, y); ctx.lineTo(x + ox, y + 12); ctx.lineTo(x + ox - 12, y);
        ctx.closePath(); ctx.stroke();
      }
    }
    // Crisp antique-gold lower brow trim band
    ctx.fillStyle = '#C4963E';
    ctx.fillRect(0, H - 68, W, 68);
    ctx.strokeStyle = INK_HEX; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(0, H - 68); ctx.lineTo(W, H - 68); ctx.stroke();
    ctx.fillStyle = '#52121A';
    ctx.fillRect(0, H - 44, W, 16);
  }, true);

const turbanBandHeight = (u, isPandit) =>
  (isPandit ? 0.344 : 0.335) + Math.sin(u * Math.PI * 2 + (isPandit ? -0.53 : 0.65)) * 0.047;

const makeWrappedTurban = (W, isPandit) => {
  const geometry = new THREE.SphereGeometry(1, 64, 40);
  const positions = geometry.attributes.position;
  const uvs = geometry.attributes.uv;
  for (let i = 0; i < positions.count; i++) {
    const height = uvs.getY(i);
    const wrap = turbanBandHeight(uvs.getX(i), isPandit);
    const lowerFold = Math.exp(-(((height - wrap + 0.043) / 0.055) ** 2));
    const upperFold = Math.exp(-(((height - wrap - 0.105) / 0.078) ** 2));
    const radius = W * (0.478 + lowerFold * 0.074 + upperFold * 0.032);
    positions.setXYZ(
      i,
      positions.getX(i) * radius,
      W * (0.12 + positions.getY(i) * (isPandit ? 0.342 : 0.313)),
      positions.getZ(i) * radius * 1.01
    );
  }
  geometry.computeVertexNormals();
  return geometry;
};

const paintTurbanWrap = (cloth, trim, isPandit) =>
  mkTex(`hh_v6_turban_${cloth}_${trim}_${isPandit}`, 1024, 512, (ctx, width, height) => {
    ctx.fillStyle = cloth;
    ctx.fillRect(0, 0, width, height);
    const wrapLine = (offset, color, lineWidth) => {
      ctx.lineWidth = lineWidth;
      ctx.strokeStyle = color;
      const path = Array.from({length: 91}, (_, index) => {
        const u = (index - 1) / 88;
        return [width * u, height * (1 - turbanBandHeight(u, isPandit) - offset)];
      });
      drawCurve(ctx, path);
      ctx.stroke();
    };
    wrapLine(0.088, 'rgba(32, 14, 16, 0.18)', 28);
    wrapLine(0.115, 'rgba(255, 235, 211, 0.13)', 14);
    wrapLine(-0.065, 'rgba(30, 15, 18, 0.26)', 18);
    wrapLine(0, 'rgba(34, 15, 13, 0.48)', 21);
    wrapLine(0, trim, 15);
    wrapLine(0.009, 'rgba(255, 231, 174, 0.46)', 2.7);
  }, true);

const IndianMythHeadwear = ({spec, W, HH, D, inkT}) => {
  const hw = spec.headwear || 'none';
  const matGold   = useMemo(() => hhMythMat('#C8983E', {gloss: 0.72, specPow: 24, rimStrength: 1.12}), []);
  const matRuby   = useMemo(() => hhMythMat('#A81A28', {gloss: 0.86, specPow: 16, rimStrength: 1.05}), []);
  const matPearl  = useMemo(() => hhMythMat('#EFE4CC', {gloss: 0.48, shadowLift: 0.30, rimStrength: 1.0}), []);
  const matBronze = useMemo(() => hhMythMat('#8C6630', {gloss: 0.68, specPow: 22, rimStrength: 1.1}), []);
  const matHair   = useMemo(() => hhMythMat(spec.hairCol || '#1B1110', {gloss: 0.22, specPow: 28, rimStrength: 1.05}), [spec.hairCol]);
  const matTurb   = useMemo(() => hhMythMat(spec.turbanCol || '#C7B394', {gloss: 0.08, rimStrength: 1.0}), [spec.turbanCol]);
  const matBand   = useMemo(() => hhMythMat(spec.bandCol || '#BE9240', {gloss: 0.42, rimStrength: 1.08}), [spec.bandCol]);
  const matWhite  = useMemo(() => hhMythMat('#ECE4D4', {gloss: 0.14, shadowLift: 0.32, rimStrength: 0.95}), []);

  const sikhaGeo = useMemo(() => {
    if (hw !== 'sikha' && hw !== 'sikha_elder') return null;
    const isElder = hw === 'sikha_elder';
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, HH * 0.41, -D * 0.18),
      new THREE.Vector3(0, HH * (isElder ? 0.54 : 0.53), -D * 0.44),
      new THREE.Vector3(isElder ? 0.030 : 0.042, HH * (isElder ? 0.42 : 0.44), -D * 0.65),
      new THREE.Vector3(isElder ? 0.022 : 0.078, HH * (isElder ? 0.29 : 0.33), -D * 0.74),
    ]);
    return new THREE.TubeGeometry(curve, 18, W * (isElder ? 0.076 : 0.066), 14, false);
  }, [hw, W, HH, D]);

  const knotGeo = useMemo(() => new THREE.SphereGeometry(W * 0.084, 16, 12), [W]);
  const tieGeo  = useMemo(() => new THREE.TorusGeometry(W * 0.074, W * 0.020, 10, 18), [W]);

  if (hw === 'sikha' || hw === 'sikha_elder') {
    const isElder = hw === 'sikha_elder';
    return (
      <group>
        <HHInked geo={sikhaGeo} mat={matHair} outline={inkT * 0.85} />
        <HHInked geo={tieGeo}   mat={isElder ? matGold : matRuby} outline={inkT * 0.52}
                 position={[isElder ? 0.026 : 0.062, HH * (isElder ? 0.36 : 0.39), -D * 0.70]} rotation={[0.8, 0.2, 0]} />
        <HHInked geo={knotGeo}  mat={matHair} outline={inkT * 0.85}
                 position={[isElder ? 0.022 : 0.078, HH * (isElder ? 0.29 : 0.33), -D * 0.74]} />
      </group>
    );
  }

  if (hw === 'kullayi') {
    // SLEEK, SNUG AUTHENTIC TIRUMALA BRONZE KULLAYI (Sri Krishnadevaraya's real Vijayanagara tall brocade cap!)
    // Hugs the crown snugly with ZERO side/rear gap, tapering gracefully upward into an aristocratic rounded peak!
    const kullayiGeo = useMemo(() => {
      const pts = [
        new THREE.Vector2(W * 0.455, -HH * 0.04),
        new THREE.Vector2(W * 0.465,  HH * 0.06),
        new THREE.Vector2(W * 0.405,  HH * 0.22),
        new THREE.Vector2(W * 0.320,  HH * 0.46),
        new THREE.Vector2(W * 0.225,  HH * 0.68),
        new THREE.Vector2(W * 0.130,  HH * 0.84),
        new THREE.Vector2(W * 0.055,  HH * 0.90),
        new THREE.Vector2(0.001,      HH * 0.92),
      ];
      const g = new THREE.LatheGeometry(pts, 36);
      const pos = g.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const y = pos.getY(i);
        const t = Math.max(0, y / (HH * 0.92));
        pos.setZ(i, pos.getZ(i) - D * 0.14 * Math.pow(t, 1.55));
      }
      g.computeVertexNormals();
      return g;
    }, [W, HH, D]);

    const kullayiMat = useMemo(() => hhMythMat('#FFFFFF', {
      wrapMap: makeKullayiTex(),
      gloss: 0.22,
      specPow: 24,
      rimStrength: 1.15,
    }), []);

    const rimGeo   = useMemo(() => new THREE.TorusGeometry(W * 0.46, W * 0.036, 12, 32), [W]);
    const tipGeo   = useMemo(() => new THREE.SphereGeometry(W * 0.060, 14, 12), [W]);
    const claspGeo = useMemo(() => new THREE.OctahedronGeometry(W * 0.075, 0), [W]);
    const goldArc  = useMemo(() => new THREE.TorusGeometry(W * 0.088, W * 0.018, 10, 18), [W]);

    return (
      <group position={[0, HH * 0.31, -D * 0.03]} rotation={[-0.08, 0, 0]}>
        <HHInked geo={kullayiGeo} mat={kullayiMat} outline={inkT * 0.88} />
        <HHInked geo={rimGeo}     mat={matGold}    outline={inkT * 0.62} position={[0, HH * 0.02, 0]} rotation={[Math.PI / 2, 0, 0]} />
        <HHInked geo={tipGeo}     mat={matGold}    outline={inkT * 0.58} position={[0, HH * 0.94, -D * 0.14]} />
        {/* Refined antique-gold & ruby Sarpech medallion brooch on front brow rim */}
        <HHInked geo={goldArc}    mat={matGold}    outline={inkT * 0.45} position={[0, HH * 0.08, W * 0.45]} />
        <HHInked geo={claspGeo}   mat={matRuby}    outline={inkT * 0.48} position={[0, HH * 0.08, W * 0.465]} scale={[0.82, 1.20, 0.38]} />
      </group>
    );
  }

  if (hw === 'minister_turban' || hw === 'pandit_turban') {
    const isPandit = hw === 'pandit_turban';
    const wrapGeo = useMemo(() => makeWrappedTurban(W, isPandit), [W, isPandit]);
    const wrapMat = useMemo(() => hhMythMat('#FFFFFF', {
      wrapMap: paintTurbanWrap(spec.turbanCol ?? '#C7A991', spec.bandCol ?? '#BE9240', isPandit),
      shadowLift: 0.26,
    }), [spec.turbanCol, spec.bandCol, isPandit]);
    const crest   = useMemo(() => new THREE.OctahedronGeometry(W * 0.078, 0), [W]);
    const tailG   = useMemo(() => new THREE.BoxGeometry(W * 0.14, HH * 0.32, W * 0.035), [W, HH]);
    return (
      <group position={[0, HH * (isPandit ? 0.42 : 0.40), -D * 0.03]} rotation={[0.04, 0, isPandit ? -0.05 : 0]}>
        <HHInked geo={wrapGeo} mat={wrapMat} outline={inkT * 0.75} />
        <HHInked geo={crest} mat={isPandit ? matGold : matRuby} outline={inkT * 0.45} position={[0, HH * 0.068, W * 0.497]} scale={[0.62, 0.90, 0.37]} />
        <HHInked geo={tailG}   mat={matBand} outline={inkT * 0.66} position={[-W * 0.40, -HH * 0.14, -D * 0.24]} rotation={[0.14, 0.3, -0.18]} />
      </group>
    );
  }

  if (hw === 'guard_helmet') {
    const bowlGeo  = useMemo(() => new THREE.SphereGeometry(W * 0.52, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.52), [W]);
    const rimGeo   = useMemo(() => new THREE.TorusGeometry(W * 0.51, W * 0.048, 12, 28), [W]);
    const spikeGeo = useMemo(() => new THREE.ConeGeometry(W * 0.080, HH * 0.30, 14), [W, HH]);
    const plumeGeo = useMemo(() => new THREE.SphereGeometry(W * 0.10, 12, 10), [W]);
    return (
      <group position={[0, HH * 0.30, -D * 0.01]}>
        <HHInked geo={bowlGeo}  mat={matBronze} outline={inkT * 0.88} scale={[1.02, 0.88, 1.02]} />
        <HHInked geo={rimGeo}   mat={matGold}   outline={inkT * 0.78} rotation={[Math.PI / 2, 0, 0]} />
        <HHInked geo={spikeGeo} mat={matGold}   outline={inkT * 0.72} position={[0, HH * 0.52, 0]} />
        <HHInked geo={plumeGeo} mat={matRuby}   outline={inkT * 0.68} position={[0, HH * 0.40, -W * 0.18]} scale={[0.75, 1.32, 1.22]} />
      </group>
    );
  }

  if (hw === 'jasmine_bun') {
    const bunGeo = useMemo(() => new THREE.SphereGeometry(W * 0.26, 20, 16), [W]);
    const flwGeo = useMemo(() => new THREE.SphereGeometry(W * 0.068, 12, 10), [W]);
    const petals = Array.from({length: 10}, (_, i) => {
      const a = (i / 10) * Math.PI * 2;
      return [Math.cos(a) * W * 0.27, Math.sin(a) * W * 0.24, W * 0.06];
    });
    return (
      <group position={[0, HH * 0.02, -D * 0.48]}>
        <HHInked geo={bunGeo} mat={matHair} outline={inkT * 0.86} />
        {petals.map(([x, y, z], i) => (
          <HHInked key={i} geo={flwGeo} mat={matWhite} outline={inkT * 0.48} position={[x, y, z]} />
        ))}
      </group>
    );
  }

  if (hw === 'thief_cloth') {
    const wrapGeo = useMemo(() => new THREE.TorusGeometry(W * 0.44, W * 0.10, 14, 28), [W]);
    const capGeo  = useMemo(() => new THREE.SphereGeometry(W * 0.45, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.46), [W]);
    const knotG   = useMemo(() => new THREE.SphereGeometry(W * 0.10, 14, 12), [W]);
    return (
      <group position={[0, HH * 0.34, -D * 0.02]}>
        <HHInked geo={capGeo}  mat={matTurb} outline={inkT * 0.84} scale={[1.02, 0.76, 1.02]} />
        <HHInked geo={wrapGeo} mat={matTurb} outline={inkT * 0.84} rotation={[Math.PI / 2 - 0.10, 0, 0.12]} />
        <HHInked geo={knotG}   mat={matBand} outline={inkT * 0.68} position={[W * 0.43, 0.03, -W * 0.06]} scale={[1.3, 0.85, 0.85]} />
      </group>
    );
  }

  return null;
};

// ------------------------------------------------------------------ 12. Clean Minimal 3D Garment Layers (Anti-Overpolish — ZERO Clunky Trinkets!)
const CleanWearableLayers = ({spec, W, BW, BH, BD, inkT}) => {
  const matCape   = useMemo(() => hhMythMat(spec.capeCol || '#4A101A', {gloss: 0.12, rimStrength: 1.05, doubleSide: true}), [spec.capeCol]);
  const matBronze = useMemo(() => hhMythMat('#8C6630', {gloss: 0.65, specPow: 22, rimStrength: 1.08}), []);
  const matSleeve = useMemo(() => hhMythMat(spec.puffSleeveCol || '#6E1C28', {gloss: 0.10, rimStrength: 1.0}), [spec.puffSleeveCol]);
  const capGeo    = useMemo(() => new THREE.SphereGeometry(W * 0.125, 16, 12), [W]);
  const capeGeo   = useMemo(() => {
    if (!spec.hasCape) return null;
    return new THREE.CylinderGeometry(BW * 0.52, BW * 0.74, BH * 0.80, 20, 6, true, Math.PI * 0.62, Math.PI * 0.76);
  }, [spec.hasCape, BW, BH]);

  return (
    <group>
      {spec.hasCape && capeGeo && (
        <HHInked geo={capeGeo} mat={matCape} outline={inkT * 0.80} position={[0, BH * 0.48, -BD * 0.04]} />
      )}
      {spec.hasPauldrons && [-1, 1].map((sx) => (
        <HHInked key={`p_${sx}`} geo={capGeo} mat={matBronze} outline={inkT * 0.74}
                 position={[sx * BW * 0.53, BH * 0.865, 0.0]} scale={[1.10, 0.82, 1.0]} />
      ))}
      {spec.puffSleeveCol && [-1, 1].map((sx) => (
        <HHInked key={`s_${sx}`} geo={capGeo} mat={matSleeve} outline={inkT * 0.72}
                 position={[sx * BW * 0.44, BH * 0.86, 0.0]} scale={[0.88, 0.92, 0.90]} />
      ))}
    </group>
  );
};

// ------------------------------------------------------------------ 13. Properly Held Props (Handle Centered at Hand Origin [0,0,0] — ZERO Floating!)
export const PalmLeafProp = () => {
  const leafM = useMemo(() => hhMythMat('#D2BC8E', {gloss: 0.10, rimStrength: 0.85}), []);
  const cordM = useMemo(() => hhMythMat('#7E2022', {gloss: 0.20, rimStrength: 0.9}), []);
  const g1 = useMemo(() => new THREE.BoxGeometry(0.30, 0.028, 0.092), []);
  const g2 = useMemo(() => new THREE.BoxGeometry(0.032, 0.038, 0.104), []);
  return (
    <group position={[0.0, 0.0, 0.02]} rotation={[0.18, -0.30, 0.14]}>
      <HHInked geo={g1} mat={leafM} outline={0.008} />
      <HHInked geo={g2} mat={cordM} outline={0.006} />
    </group>
  );
};

export const RoyalScrollProp = () => {
  const papM = useMemo(() => hhMythMat('#DFCCA4', {gloss: 0.10, rimStrength: 0.85}), []);
  const rodM = useMemo(() => hhMythMat('#C2923A', {gloss: 0.72, rimStrength: 1.1}), []);
  const cyl  = useMemo(() => new THREE.CylinderGeometry(0.034, 0.034, 0.28, 14), []);
  const cap  = useMemo(() => new THREE.SphereGeometry(0.044, 12, 10), []);
  return (
    <group position={[0.0, 0.0, 0.015]} rotation={[0.20, 0.12, -0.36]}>
      <HHInked geo={cyl} mat={papM} outline={0.008} />
      <HHInked geo={cap} mat={rodM} outline={0.007} position={[0,  0.15, 0]} />
      <HHInked geo={cap} mat={rodM} outline={0.007} position={[0, -0.15, 0]} />
    </group>
  );
};

export const IvoryStaffProp = () => {
  const rodM  = useMemo(() => hhMythMat('#D4C4A8', {gloss: 0.26, rimStrength: 0.9}), []);
  const goldM = useMemo(() => hhMythMat('#C4953C', {gloss: 0.76, rimStrength: 1.1}), []);
  const shaft = useMemo(() => new THREE.CylinderGeometry(0.022, 0.019, 1.04, 12), []);
  const knob  = useMemo(() => new THREE.SphereGeometry(0.052, 14, 12), []);
  return (
    <group position={[0.0, -0.10, 0.0]}>
      <HHInked geo={shaft} mat={rodM} outline={0.008} />
      <HHInked geo={knob}  mat={goldM} outline={0.007} position={[0, 0.55, 0]} />
    </group>
  );
};

export const ScriptureStackProp = () => {
  const redM  = useMemo(() => hhMythMat('#6E1F22', {gloss: 0.14, rimStrength: 0.88}), []);
  const goldM = useMemo(() => hhMythMat('#C0923E', {gloss: 0.52, rimStrength: 1.0}), []);
  const b1 = useMemo(() => new THREE.BoxGeometry(0.28, 0.068, 0.13), []);
  const b2 = useMemo(() => new THREE.BoxGeometry(0.26, 0.064, 0.12), []);
  const s1 = useMemo(() => new THREE.BoxGeometry(0.038, 0.145, 0.142), []);
  return (
    <group position={[0.0, 0.02, 0.03]} rotation={[0.10, -0.18, 0.06]}>
      <HHInked geo={b1} mat={redM}  outline={0.008} position={[0, -0.035, 0]} />
      <HHInked geo={b2} mat={redM}  outline={0.008} position={[0,  0.035, 0]} />
      <HHInked geo={s1} mat={goldM} outline={0.006} />
    </group>
  );
};

export const RoyalSpearProp = () => {
  const woodM = useMemo(() => hhMythMat('#56301B', {gloss: 0.14, rimStrength: 0.85}), []);
  const tipM  = useMemo(() => hhMythMat('#BA8D3A', {gloss: 0.78, rimStrength: 1.15}), []);
  const shaft = useMemo(() => new THREE.CylinderGeometry(0.020, 0.020, 1.40, 12), []);
  const tip   = useMemo(() => new THREE.ConeGeometry(0.052, 0.22, 12), []);
  return (
    <group position={[0.0, 0.06, 0.0]}>
      <HHInked geo={shaft} mat={woodM} outline={0.008} />
      <HHInked geo={tip}   mat={tipM}  outline={0.007} position={[0, 0.79, 0]} />
    </group>
  );
};

export const BrassPotProp = () => {
  const brassM = useMemo(() => hhMythMat('#BC8B34', {gloss: 0.76, specPow: 22, rimStrength: 1.15}), []);
  const belly  = useMemo(() => new THREE.SphereGeometry(0.120, 18, 14), []);
  const neck   = useMemo(() => new THREE.CylinderGeometry(0.062, 0.050, 0.080, 14), []);
  // Neck sits right inside the hand at [0, 0, 0], belly hanging cleanly below!
  return (
    <group position={[0.0, -0.125, 0.01]}>
      <HHInked geo={belly} mat={brassM} outline={0.008} scale={[1.05, 0.94, 1.05]} />
      <HHInked geo={neck}  mat={brassM} outline={0.007} position={[0, 0.125, 0]} />
    </group>
  );
};

export const CoinSackProp = () => {
  const clothM = useMemo(() => hhMythMat('#9C7E54', {gloss: 0.08, rimStrength: 0.85}), []);
  const ropeM  = useMemo(() => hhMythMat('#6B4426', {gloss: 0.14, rimStrength: 0.85}), []);
  const bag    = useMemo(() => new THREE.SphereGeometry(0.128, 16, 14), []);
  const tie    = useMemo(() => new THREE.TorusGeometry(0.052, 0.016, 10, 16), []);
  const top    = useMemo(() => new THREE.ConeGeometry(0.072, 0.084, 12), []);
  // Rope knot sits right inside the hand grip at [0, 0, 0]!
  return (
    <group position={[0.0, -0.115, 0.015]}>
      <HHInked geo={bag} mat={clothM} outline={0.008} scale={[1.02, 1.14, 0.98]} />
      <HHInked geo={tie} mat={ropeM}  outline={0.006} rotation={[Math.PI / 2, 0, 0]} position={[0, 0.118, 0]} />
      <HHInked geo={top} mat={clothM} outline={0.007} rotation={[Math.PI, 0, 0]} position={[0, 0.155, 0]} />
    </group>
  );
};

// ------------------------------------------------------------------ 14. Arms, Hands & Authentic Footwear
const solveIK = (a, b, L1, L2, bend) => {
  const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b);
  const d = vb.clone().sub(va);
  const dist = Math.max(1e-4, Math.min(d.length(), (L1 + L2) * 0.996));
  const dir = d.clone().normalize();
  const bn = new THREE.Vector3(...bend).sub(dir.clone().multiplyScalar(new THREE.Vector3(...bend).dot(dir)));
  if (bn.lengthSq() < 1e-6) bn.set(0, 0, 1); else bn.normalize();
  const x = (L1 * L1 - L2 * L2 + dist * dist) / (2 * dist);
  const h = Math.sqrt(Math.max(0, L1 * L1 - x * x));
  return va.clone().addScaledVector(dir, x).addScaledVector(bn, h);
};

const PresentedPalm = ({radius, side, inkT, skin, stained}) => {
  const geometry = useMemo(() => makeSootPalmGeometry(radius, side), [radius, side]);
  const material = useMemo(() => {
    const bounds = geometry.boundingBox;
    return hhMythMat(skin, {
      skinTone: skin,
      frontMap: paintSootPalm(side, stained),
      bboxMin: bounds.min,
      bboxSize: bounds.getSize(new THREE.Vector3()),
      shadowLift: 0.23,
      sssWarmth: 0.8,
    });
  }, [geometry, side, skin, stained]);

  return <HHInked geo={geometry} mat={material} outline={inkT * 0.31} rotation={[0.04, side * 0.12, -side * 0.11]} />;
};

const OutlinedCapsuleLimb = ({pts, r, mat, inkT, capMat, handScale = 1.42, showThumb = false, wristBangle = null, sx = 1, palm = null, skin}) => {
  const tubeGeo  = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
    const segments = 16;
    const sides = 14;
    const geometry = new THREE.TubeGeometry(curve, segments, r, sides, false);
    const positions = geometry.attributes.position;
    const point = new THREE.Vector3();
    for (let ring = 0; ring <= segments; ring++) {
      const along = ring / segments;
      const center = curve.getPointAt(along);
      const taper = THREE.MathUtils.lerp(1.05, 0.72, THREE.MathUtils.smoothstep(along, 0.10, 0.98));
      for (let side = 0; side <= sides; side++) {
        const index = ring * (sides + 1) + side;
        point.fromBufferAttribute(positions, index).lerp(center, 1 - taper);
        positions.setXYZ(index, point.x, point.y, point.z);
      }
    }
    geometry.computeVertexNormals();
    return geometry;
  }, [JSON.stringify(pts), r]);
  const tubeOutline = getMythHullGeo(tubeGeo);
  useEffect(() => () => {
    tubeGeo.dispose();
    tubeOutline.dispose();
  }, [tubeGeo, tubeOutline]);
  const capGeo   = useMemo(() => new THREE.SphereGeometry(r * 1.04, 14, 12), [r]);
  const endGeo   = useMemo(() => new THREE.SphereGeometry(r * handScale, 16, 12), [r, handScale]);
  const thumbGeo = useMemo(() => new THREE.SphereGeometry(r * 0.72, 10, 8), [r]);
  const cuffGeo  = useMemo(() => new THREE.TorusGeometry(r * 1.14, r * 0.30, 10, 18), [r]);
  const goldMat  = useMemo(() => hhMythMat('#C8983E', {gloss: 0.72, specPow: 24, rimStrength: 1.08}), []);

  const wristPos = useMemo(() => {
    const p1 = new THREE.Vector3(...pts[pts.length - 2]);
    const p2 = new THREE.Vector3(...pts[pts.length - 1]);
    return p2.clone().lerp(p1, 0.16).toArray();
  }, [JSON.stringify(pts)]);

  const endP = pts[pts.length - 1];
  return (
    <group>
      <HHInked geo={tubeGeo} mat={mat} outline={inkT} />
      <HHInked geo={capGeo}  mat={mat} outline={inkT * 0.85} position={pts[0]} />
      <group position={endP}>
        {palm ? (
          <PresentedPalm radius={r * 1.32} side={sx} inkT={inkT} skin={skin} stained={palm === 'soot'} />
        ) : (
          <>
            <HHInked geo={endGeo} mat={capMat || mat} outline={inkT * 0.88} scale={[0.94, 1.10, 0.88]} />
            {showThumb && (
              <HHInked geo={thumbGeo} mat={capMat || mat} outline={inkT * 0.65} position={[-sx * r * 0.96, r * 0.26, r * 0.45]} />
            )}
          </>
        )}
      </group>
      {wristBangle && (
        <HHInked geo={cuffGeo} mat={goldMat} outline={inkT * 0.50} position={wristPos} rotation={[Math.PI / 2, 0, 0]} />
      )}
    </group>
  );
};

const IndianFoot = ({pos, footR, footMat, inkT, side, mojri = false}) => {
  const footGeo = useMemo(() => {
    const geometry = new THREE.SphereGeometry(footR, 20, 16);
    const position = geometry.attributes.position;
    for (let i = 0; i < position.count; i++) {
      const along = position.getZ(i) / footR;
      const toes = THREE.MathUtils.smoothstep(along, -0.52, 0.60);
      position.setXYZ(i, position.getX(i) * (0.77 + 0.29 * toes),
        position.getY(i), position.getZ(i) * (0.93 + 0.16 * toes));
    }
    geometry.computeVertexNormals();
    return geometry;
  }, [footR]);
  const tipGeo  = useMemo(() => new THREE.ConeGeometry(footR * 0.38, footR * 0.88, 12), [footR]);
  const goldMat = useMemo(() => hhMythMat('#C4953C', {gloss: 0.68, rimStrength: 1.05}), []);

  return (
    <group position={pos} rotation={[0, side * 0.10, 0]}>
      <HHInked geo={footGeo} mat={footMat} outline={inkT * 0.80} scale={[0.92, 0.55, 1.40]} />
      {mojri && (
        <HHInked geo={tipGeo} mat={goldMat} outline={inkT * 0.58} position={[0, footR * 0.32, footR * 1.28]} rotation={[0.45, 0, 0]} />
      )}
    </group>
  );
};

const armPose = (pose, sx, BW, BH, BD) => {
  const rx = BW * 0.55;
  if (pose === 'hips')  return [[sx * (rx + 0.03), BH * 0.54, BD * 0.14], [sx * 0.55, 0, -0.22]];
  if (pose === 'belly') return [[sx * (rx * 0.46), BH * 0.57, BD * 0.58], [sx * 0.55, -0.1, 0.35]];
  if (pose === 'hold')  return [[sx * (rx + 0.06), BH * 0.60, BD * 0.52], [sx * 0.4, -0.45, 0.25]];
  if (pose === 'show')  return [[sx * (rx + 0.13), BH * 0.68, BD * 0.38], [sx * 0.35, -0.50, 0.18]];
  if (pose === 'staff') return [[sx * (rx + 0.12), BH * 0.60, BD * 0.26], [sx * 0.35, -0.42, 0.16]];
  if (pose === 'up')    return [[sx * (rx + 0.12), BH * 0.94, BD * 0.24], [sx * 0.4, -0.3, 0.35]];
  if (pose === 'pray')  return [[sx * 0.055, BH * 0.70, BD * 0.62], [sx * 0.7, -0.3, 0.25]];
  if (pose === 'palms') return [[sx * (rx + 0.08), BH * 0.82, BD * 0.93], [sx * 0.60, -0.67, 0.06]];
  if (pose === 'reach') return [[sx * rx * 0.78, BH * 0.63, BD * 1.03], [sx * 0.48, -0.54, 0.08]];
  const nearSide = sx > 0;
  return [[sx * BW * (nearSide ? 0.625 : 0.610), BH * (nearSide ? 0.423 : 0.420), BD * (nearSide ? 0.09 : 0.14)],
    [sx * 0.12, 0, -0.68]];
};

// ------------------------------------------------------------------ 15. Main Modular Wearable Character Component (Daily Production API!)
export const HiddenHandsMythPerson = ({
  role = 'tenali',
  customSpec = null, // Pass ANY modular recipe to create new mythology characters in 5 lines!
  face = 'calm',
  position = [0, 0, 0],
  rotY = 0,
  armL = 'rest',
  armR = 'rest',
  propL = null,
  propR = null,
  palmL = null,
  palmR = null,
  headPitch = 0,
  headYaw = 0,
  headRoll = 0,
  motion = null,
}) => {
  const spec = customSpec || VIJAYANAGARA_CAST[role] || VIJAYANAGARA_CAST.tenali;
  const W  = spec.W;
  const HH = W * (spec.hh || 1.06);
  const D  = W * 0.90;
  const BW = W * (spec.bw || 0.84);
  const BH = W * (spec.bh || 1.88);
  const BD = BW * 0.84;
  const legLen = W * (spec.leg || 0.24);
  const inkT = W * 0.026;
  const complexion = spec.skin || MYTH_DEFAULT_SKIN;
  const sleeveColor = spec.sleeveCol || complexion;
  const lean = motion?.lean ?? 0;
  const sway = motion?.sway ?? 0;
  const drop = motion?.drop ?? 0;

  const headGeo  = useMemo(() => makeMythHeadGeo(W, HH, D, spec.faceShape || 'oval_youth'), [W, HH, D, spec.faceShape]);
  const baseTorsoGeo = useMemo(() => makeMythTorsoGeo(BW, BH, BD, spec.bodyShape || 'agile_dhoti'),
    [BW, BH, BD, spec.bodyShape]);
  const torsoGeo = useMemo(() => drop > 0
    ? drapeBentTorso(baseTorsoGeo, BH, lean, sway, drop)
    : baseTorsoGeo, [baseTorsoGeo, BH, lean, sway, drop]);
  useEffect(() => {
    if (torsoGeo === baseTorsoGeo) return;
    return () => {
      torsoGeo.dispose();
      getMythHullGeo(torsoGeo).dispose();
    };
  }, [baseTorsoGeo, torsoGeo]);
  const neckGeo  = useMemo(() => new THREE.CylinderGeometry(W * 0.17, W * 0.20, HH * 0.18, 16), [W, HH]);

  const headMat = useMemo(() => {
    const bb = headGeo.boundingBox;
    const sz = bb.max.clone().sub(bb.min);
    return hhMythMat(complexion, {
      skinTone:    complexion,
      wrapMap:     paintMythHair360(spec),
      frontMap:    paintMythFace(spec.key || role, face, spec),
      frontIsFace: true,
      bboxMin:     bb.min.clone(),
      bboxSize:    sz,
      rimStrength: 1.15,
      gloss:       0.09,
      specPow:     28,
      shadowLift:  0.14,
      sssWarmth:   1.0,
    });
  }, [headGeo, role, face, spec, complexion]);

  const torsoMat = useMemo(() => hhMythMat('#FFFFFF', {
    wrapMap:     paintWearableOutfit360(spec),
    skinTone:    (spec.outfit || 'pancha_angavastram') === 'pancha_angavastram' ? complexion : undefined,
    skinFromWrap: true,
    rimStrength: 1.02,
    gloss:       0.07,
    specPow:     24,
    shadowLift:  0.14,
    sssWarmth:   0.22,
  }), [spec, complexion]);

  const armMat = useMemo(() => hhMythMat(sleeveColor, {
    skinTone:    sleeveColor === complexion ? complexion : undefined,
    rimStrength: 1.10,
    gloss:       0.09,
    shadowLift:  0.14,
    sssWarmth:   sleeveColor === complexion ? 0.85 : 0.2,
  }), [sleeveColor, complexion]);

  const skinHandMat = useMemo(() => hhMythMat(complexion, {
    skinTone:    complexion,
    rimStrength: 1.08,
    gloss:       0.09,
    shadowLift:  0.14,
    sssWarmth:   0.95,
  }), [complexion]);

  const footMat = useMemo(() => hhMythMat(spec.shoeCol || complexion, {
    skinTone:    spec.bareFeet ? complexion : undefined,
    rimStrength: 0.92,
    gloss:       spec.mojri ? 0.34 : 0.14,
    shadowLift:  0.16,
  }), [spec.shoeCol, spec.bareFeet, spec.mojri, complexion]);

  const footR = W * 0.090;
  const legR  = W * 0.055;
  const armR_ = W * 0.056;
  const hipY  = legLen + footR * 0.45;
  const hipDx = BW * 0.21;

  const shXMul = spec.bodyShape === 'royal_heroic' || spec.bodyShape === 'armored_v'
    ? 0.54
    : spec.bodyShape === 'grace_saree'
    ? 0.44
    : 0.48;

  const la = BH * 0.232;
  const mkArm = (pose, sx, target) => {
    const sh = [sx * (BW * shXMul), BH * 0.865, BD * 0.02];
    const [rest, bend] = armPose(pose, sx, BW, BH, BD);
    const t = target ?? rest;
    const el = solveIK(sh, t, la, la, bend).toArray();
    return {pts: [sh, el, t], hand: t};
  };
  const aL = mkArm(armL, -1, motion?.leftHand);
  const aR = mkArm(armR,  1, motion?.rightHand);

  return (
    <group position={position} rotation={[0, THREE.MathUtils.degToRad(rotY), 0]}>
      {[-1, 1].map((sx) => {
        const [dx, dy, dz] = (sx < 0 ? motion?.leftFoot : motion?.rightFoot) ?? [0, 0, 0];
        return (
        <group key={sx}>
          <OutlinedCapsuleLimb
            pts={[[sx * hipDx, hipY + 0.06 - drop, 0], [sx * hipDx + dx, footR * 0.82 + dy, 0.01 + dz]]}
            r={legR}
            mat={skinHandMat}
            capMat={skinHandMat}
            handScale={1.08}
            inkT={inkT * 0.84}
          />
          <IndianFoot
            pos={[sx * (hipDx + 0.012) + dx, footR * 0.58 + dy, 0.048 + dz]}
            footR={footR}
            footMat={footMat}
            inkT={inkT}
            side={sx}
            mojri={!!spec.mojri}
          />
        </group>
        );
      })}

      <group position={[0, hipY - 0.03 - drop, 0]} rotation={[lean, 0, sway]}>
        <HHInked geo={torsoGeo} mat={torsoMat} outline={inkT} position={[0, BH * 0.50, 0]} />
        <CleanWearableLayers spec={spec} W={W} BW={BW} BH={BH} BD={BD} inkT={inkT} />
        <HHInked geo={neckGeo} mat={skinHandMat} outline={inkT * 0.70} position={[0, BH + HH * 0.02, BD * 0.03]} />

        <OutlinedCapsuleLimb pts={aL.pts} r={armR_} mat={armMat} capMat={skinHandMat} inkT={inkT * 0.84} showThumb={armL !== 'rest' || Boolean(propL || motion?.leftHand)} wristBangle={spec.bangles} sx={-1} palm={palmL} skin={complexion} />
        {propL && <group position={aL.hand}>{propL}</group>}

        <OutlinedCapsuleLimb pts={aR.pts} r={armR_} mat={armMat} capMat={skinHandMat} inkT={inkT * 0.84} showThumb={armR !== 'rest' || Boolean(propR || motion?.rightHand)} wristBangle={spec.bangles} sx={1} palm={palmR} skin={complexion} />
        {propR && <group position={aR.hand}>{propR}</group>}

        {/* Bespoke Sculpted 3D Head + 3D Ears + Real 3D Sculpted Beards & Mustaches + Authentic Headwear */}
        <group position={[0, BH + HH * 0.44, BD * 0.05]} rotation={[headPitch, headYaw, headRoll].map(THREE.MathUtils.degToRad)}>
          <HHInked geo={headGeo} mat={headMat} outline={inkT} />
          <MythEars spec={spec} W={W} HH={HH} D={D} skinMat={skinHandMat} inkT={inkT} />
          <FacialHair3D spec={spec} W={W} HH={HH} D={D} inkT={inkT} />
          <IndianMythHeadwear spec={spec} W={W} HH={HH} D={D} inkT={inkT} />
        </group>
      </group>
    </group>
  );
};

// ------------------------------------------------------------------ 16. Modular Vijayanagara Starter Cast (Mix-and-Match Recipes!)
export const VIJAYANAGARA_CAST = {
  tenali: {
    key: 'tenali',
    label: 'Tenali Ramakrishna',
    teLabel: 'తెనాలి రామకృష్ణుడు',
    faceShape: 'oval_youth', bodyShape: 'agile_dhoti',
    outfit: 'pancha_angavastram',
    colors: {primary: '#D8C4A2', drape: '#B45A22', trim: '#C69642', border: '#682220'},
    W: 0.44, hh: 1.04, bw: 0.80, bh: 1.86, leg: 0.24,
    eyeX: 0.322, eyeY: 0.067, eyeRX: 0.249, eyeRY: 0.228, baseLid: 0.08, noseStyle: 'rounded',
    skin: '#BF896F', sleeveCol: '#BF896F', shoeCol: '#B27D65', bareFeet: true,
    irisMain: '#A6461A', irisInner: '#E49038', irisDark: '#360F08',
    hairStyle: 'shaved_sikha', hairCol: '#1D1211', headwear: 'sikha',
    beard3D: 'none', mustache3D: 'none',
    earring: 'kundala', mark: 'namam_slim',
  },
  krishnadevaraya: {
    key: 'krishnadevaraya',
    label: 'Sri Krishnadevaraya',
    teLabel: 'శ్రీకృష్ణదేవరాయలు',
    faceShape: 'royal_broad', bodyShape: 'royal_heroic',
    outfit: 'royal_angarkha',
    colors: {primary: '#581520', drape: '#1E4B40', trim: '#C69840', border: '#380B12'},
    hasCape: true, capeCol: '#4A101A',
    W: 0.48, hh: 1.04, bw: 0.90, bh: 1.94, leg: 0.24,
    eyeX: 0.293, eyeY: 0.062, eyeRX: 0.227, eyeRY: 0.187, baseLid: 0.27, browDrop: true, noseStyle: 'noble',
    skin: '#A9765D', sleeveCol: '#581520', shoeCol: '#7E1A24', mojri: true, bangles: true,
    irisMain: '#9C5618', irisInner: '#DF983C', irisDark: '#301206',
    hairStyle: 'hat_sides', hairCol: '#19100F', headwear: 'kullayi',
    beard3D: 'imperial_beard', mustache3D: 'imperial',
    earring: 'kundala', mark: 'royal_tilak', thickBrows: true,
  },
  tatacharya: {
    key: 'tatacharya',
    label: 'Rajaguru Tatacharya',
    teLabel: 'రాజగురు తాతాచార్యులు',
    faceShape: 'long_gaunt', bodyShape: 'pompous_belly',
    outfit: 'pancha_angavastram',
    colors: {primary: '#D0BA98', drape: '#3E1C38', trim: '#C0943E', border: '#3E1C38'},
    W: 0.37, hh: 1.34, bw: 0.96, bh: 2.26, leg: 0.27,
    eyeX: 0.300, eyeY: 0.06, eyeRX: 0.232, eyeRY: 0.186, baseLid: 0.34, noseStyle: 'noble',
    skin: '#B1816D', sleeveCol: '#B1816D', shoeCol: '#A67561', bareFeet: true, bangles: true,
    irisMain: '#983B1A', irisInner: '#D87E34', irisDark: '#320C06',
    hairStyle: 'shaved_sikha', hairCol: '#5E5860', headwear: 'sikha_elder',
    beard3D: 'none', mustache3D: 'none',
    earring: 'kundala', mark: 'namam_bold', thickBrows: true,
  },
  timmarusu: {
    key: 'timmarusu',
    label: 'Mahamantri Timmarusu',
    teLabel: 'మహామంత్రి తిమ్మరుసు',
    faceShape: 'elder_diamond', bodyShape: 'slim_elder',
    outfit: 'minister_coat',
    colors: {primary: '#243F34', drape: '#A87E3A', trim: '#BE9240', border: '#182B23'},
    W: 0.43, hh: 1.16, bw: 0.84, bh: 1.98, leg: 0.25,
    eyeX: 0.305, eyeY: 0.06, eyeRX: 0.230, eyeRY: 0.198, baseLid: 0.22,
    skin: '#B18165', sleeveCol: '#243F34', shoeCol: '#6C4528', mojri: true,
    irisMain: '#8A5226', irisInner: '#CE8A3E', irisDark: '#2E1508',
    hairStyle: 'hat_sides', hairCol: '#C8CCD4', beardCol: '#D2D6DE', headwear: 'minister_turban',
    turbanCol: '#C7B394', bandCol: '#BE9240',
    beard3D: 'elder_beard', mustache3D: 'elder',
    earring: 'kundala', mark: 'sandal_tilak', browCol: '#4E494F',
  },
  pandit: {
    key: 'pandit',
    label: 'Visiting Pandit',
    teLabel: 'గర్విష్టి పండితుడు',
    faceShape: 'wide_jowl', bodyShape: 'round_pandit',
    outfit: 'scholar_robe',
    colors: {primary: '#8A3B22', drape: '#58191E', trim: '#C49642', border: '#4C161A'},
    W: 0.49, hh: 0.96, bw: 0.88, bh: 1.66, leg: 0.22,
    eyeX: 0.305, eyeY: 0.06, eyeRX: 0.235, eyeRY: 0.208, baseLid: 0.18,
    skin: '#A56C52', sleeveCol: '#8A3B22', shoeCol: '#744424', mojri: true,
    irisMain: '#A63E16', irisInner: '#E08432', irisDark: '#340C06',
    hairStyle: 'hat_sides', hairCol: '#1C1110', headwear: 'pandit_turban',
    turbanCol: '#963820', bandCol: '#C0923E',
    beard3D: 'none', mustache3D: 'pointed',
    earring: 'kundala', mark: 'vibhuti', thickBrows: true,
  },
  guard: {
    key: 'guard',
    label: 'Palace Guard',
    teLabel: 'రాజభటుడు',
    faceShape: 'soldier_square', bodyShape: 'armored_v',
    outfit: 'warrior_tunic',
    colors: {primary: '#6C241E', drape: '#3E2416', trim: '#9E783A', border: '#4A1814'},
    hasPauldrons: true,
    W: 0.46, hh: 1.05, bw: 0.88, bh: 1.88, leg: 0.24,
    eyeX: 0.328, eyeY: 0.077, eyeRX: 0.221, eyeRY: 0.168, baseLid: 0.34, browDrop: true, noseStyle: 'straight',
    skin: '#905941', sleeveCol: '#6C241E', shoeCol: '#482918', mojri: true,
    irisMain: '#8E441A', irisInner: '#D48234', irisDark: '#300E06',
    hairStyle: 'hat_sides', hairCol: '#1A100F', headwear: 'guard_helmet',
    beard3D: 'soldier_beard', mustache3D: 'soldier',
    earring: 'none', mark: 'red_tilak', thickBrows: true,
  },
  sarada: {
    key: 'sarada',
    label: 'Sarada (Wife)',
    teLabel: 'శారద (భార్య)',
    faceShape: 'heart_grace', bodyShape: 'grace_saree',
    outfit: 'saree',
    colors: {primary: '#1D4B52', drape: '#741C28', trim: '#C69842', border: '#681924'},
    puffSleeveCol: '#6E1C28',
    W: 0.41, hh: 1.04, bw: 0.82, bh: 1.94, leg: 0.22,
    eyeX: 0.310, eyeY: 0.061, eyeRX: 0.241, eyeRY: 0.217, baseLid: 0.14,
    skin: '#C7957E', sleeveCol: '#C7957E', shoeCol: '#B98671', bareFeet: true, bangles: true,
    irisMain: '#943F1C', irisInner: '#DD863A', irisDark: '#320C06',
    hairStyle: 'woman_part', hairCol: '#181010', headwear: 'jasmine_bun',
    beard3D: 'none', mustache3D: 'none',
    earring: 'jhumka', mark: 'bottu', female: true,
  },
  thief: {
    key: 'thief',
    label: 'Night Thief / Merchant',
    teLabel: 'దొంగ / వర్తకుడు',
    faceShape: 'sharp_fox', bodyShape: 'wiry_lean',
    outfit: 'villager_wrap',
    colors: {primary: '#352A25', drape: '#253042', trim: '#6B553C', border: '#201918'},
    W: 0.38, hh: 1.18, bw: 0.84, bh: 2.04, leg: 0.26,
    eyeX: 0.295, eyeY: 0.06, eyeRX: 0.232, eyeRY: 0.200, baseLid: 0.14,
    skin: '#97604D', sleeveCol: '#97604D', shoeCol: '#442E22',
    irisMain: '#A45E1C', irisInner: '#E29E40', irisDark: '#321606',
    hairStyle: 'graphic_cap', hairCol: '#1B1110', headwear: 'thief_cloth',
    turbanCol: '#253042', bandCol: '#6B553C',
    beard3D: 'scruff_beard', mustache3D: 'crooked',
    earring: 'none', mark: 'none',
  },
};
