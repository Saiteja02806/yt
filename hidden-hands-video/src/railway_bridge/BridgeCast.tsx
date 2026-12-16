// @ts-nocheck
/**
 * Panic Lab — Tungsten Gold Bars 3D Character & Held-Prop Kit (TungstenCast.tsx)
 * Built on True-Ricks 360° geometry (RicksThreeKit) with:
 *   - Clean matte normal clothing (NO glossy Fresnel glare!)
 *   - 3D Role Traits visible at a glance (jeweler's loupe, shades, workshop goggles, bow tie, badge, headset)
 *   - Story-specific 3D held props (XRF scanner gun, bullion briefcase, power drill, tungsten rod, assay card, ultrasound probe, gold bar)
 */
import * as THREE from 'three';
import React, {useMemo} from 'react';
import {
  RicksInked, RicksHat, RICKS_LU, PLUM_HEX, PLUM_BASIC,
  makeRicksHeadGeo, makeRicksBeanGeo, bodyHalfW,
  paintHair360Tex, paintFaceTex, paintCoat360Tex,
  getHullGeo, getInkMat,
} from '../three/RicksThreeKit';
import {BRIDGE_CAST as TUNGSTEN_CAST} from './castSpec';
import {goldMetal} from './goldMetal';

// Short hatted hair (2 Dec 2026 fix): the kit's 'sides' sideburns reached down beside the eyes (u .32/.68, v .56) and read
// as black eye patches on turned heads. Here hair stays behind the face: temples end at u .26/.74 and v .68; back to v .5.
const HAIR_CACHE = {};
const bridgeHairTex = (style, col) => {
  if (style !== 'sides') return paintHair360Tex(style, col);
  const k = col; if (HAIR_CACHE[k]) return HAIR_CACHE[k];
  const W = 1024, H = 512, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
  const line = [[0, 0.5], [0.1, 0.53], [0.16, 0.62], [0.2, 0.76], [0.26, 0.9], [0.5, 0.94], [0.74, 0.9], [0.8, 0.76], [0.84, 0.62], [0.9, 0.53], [1, 0.5]]
    .map(([u, v]) => [u * W, (1 - v) * H]);
  g.fillStyle = col; g.beginPath(); g.moveTo(0, 0); g.lineTo(W, 0);
  for (let i = line.length - 1; i >= 0; i--) g.lineTo(line[i][0], line[i][1]);
  g.closePath(); g.fill();
  g.strokeStyle = PLUM_HEX; g.lineWidth = 8.5; g.lineJoin = 'round'; g.beginPath(); line.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke();
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; HAIR_CACHE[k] = t; return t;
};


// ------------------------------------------------------------------ Matte Normal Toon Shader (Zero Shiny Rim Glare!)
const MATTE_VS = `
  varying vec3 vN;
  varying vec3 vObj;
  varying vec3 vObjN;
  varying vec2 vUv;
  void main() {
    vUv = uv; vObj = position; vObjN = normal;
    vN = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const MATTE_FS = `
  uniform vec3 baseCol;
  uniform vec3 keyDir;
  uniform vec3 keyCol;
  uniform float keyI;
  uniform vec3 ambCol;
  uniform float ambI;
  uniform float tint;
  uniform float shadowLo;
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
    float ramp = smoothstep(0.08, 0.48, b);
    vec3 shCol = vec3(min(1.0, shadowLo * 1.01), shadowLo * 0.98, shadowLo * 0.94);
    vec3 shade = mix(shCol, vec3(1.0), ramp);

    vec3 lc = keyCol * (keyI * d) + ambCol * ambI;
    float m = max(max(lc.r, lc.g), max(lc.b, 0.05));
    vec3 lt = mix(vec3(1.0), min(lc / m, vec3(1.0)), tint);

    // Pure normal matte cloth/skin: NO synthetic glossy rim halo!
    gl_FragColor = vec4(col * lt * shade, 1.0);
#include <colorspace_fragment>
  }
`;

const DUMMY = (() => {
  const t = new THREE.DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1, THREE.RGBAFormat);
  t.needsUpdate = true;
  return t;
})();

export const matteToon = (hex, opts = {}) =>
  new THREE.ShaderMaterial({
    vertexShader: MATTE_VS,
    fragmentShader: MATTE_FS,
    uniforms: {
      baseCol: {value: new THREE.Color(hex)},
      keyDir: RICKS_LU.keyDir,
      keyCol: RICKS_LU.keyCol,
      keyI: RICKS_LU.keyI,
      ambCol: RICKS_LU.ambCol,
      ambI: RICKS_LU.ambI,
      tint: {value: opts.tint ?? 0.30},
      shadowLo: {value: opts.shadowLo ?? 0.78},
      wrapMap: {value: opts.wrapMap || DUMMY},
      useWrap: {value: opts.wrapMap ? 1 : 0},
      frontMap: {value: opts.frontMap || DUMMY},
      useFront: {value: opts.frontMap ? 1 : 0},
      bboxMin: {value: new THREE.Vector3(...(opts.bmin || [-1, -1, -1]))},
      bboxSize: {value: new THREE.Vector3(...(opts.bsize || [2, 2, 2]))},
    },
  });

// ------------------------------------------------------------------ 3D Role Traits (Job Visible at a Glance!)
const TraitPart = ({geo, mat, pos = [0, 0, 0], rot = [0, 0, 0], scale = [1, 1, 1], ink = 0.008}) => (
  <group position={pos} rotation={rot} scale={scale}>
    <mesh geometry={geo} material={mat} castShadow />
    {ink > 0 && <mesh geometry={getHullGeo(geo)} material={getInkMat(ink)} />}
  </group>
);

const HeadTraits3D = ({traits = [], W, HH, D, inkT}) => {
  const geos = useMemo(() => ({
    band: new THREE.CylinderGeometry(W * 0.515, W * 0.515, W * 0.065, 36, 1, true),
    loupeBarrel: new THREE.CylinderGeometry(W * 0.088, W * 0.115, W * 0.13, 24),
    loupeLens: new THREE.CylinderGeometry(W * 0.072, W * 0.072, W * 0.02, 24),
    goggleCup: new THREE.CylinderGeometry(W * 0.105, W * 0.105, W * 0.075, 24),
    goggleLens: new THREE.CylinderGeometry(W * 0.082, W * 0.082, W * 0.025, 24),
    shadeLens: (() => {
      const g = new THREE.CapsuleGeometry(W * 0.105, W * 0.075, 6, 18);
      g.rotateZ(Math.PI / 2); g.scale(1, 0.88, 0.28); return g;
    })(),
    bar: new THREE.BoxGeometry(W * 0.13, W * 0.024, W * 0.02),
    earCup: new THREE.CylinderGeometry(W * 0.085, W * 0.085, W * 0.045, 20),
    micBoom: new THREE.BoxGeometry(W * 0.18, W * 0.018, W * 0.018),
    micTip: new THREE.SphereGeometry(W * 0.032, 12, 10),
    hhDome: (() => { const g = new THREE.SphereGeometry(W * 0.56, 32, 18, 0, Math.PI * 2, 0, Math.PI / 2); g.scale(1, 0.78, D / W * 1.02); return g; })(),
    hhBrim: (() => { const g = new THREE.CylinderGeometry(W * 0.66, W * 0.66, W * 0.035, 36); g.scale(1, 1, D / W * 1.05); return g; })(),
    hhRidge: new THREE.BoxGeometry(W * 0.09, W * 0.06, D * 1.02),
    visor: (() => { const g = new THREE.BoxGeometry(W * 0.72, W * 0.42, W * 0.05); return g; })(),
    visorGlass: new THREE.PlaneGeometry(W * 0.42, W * 0.13),
    muff: new THREE.CylinderGeometry(W * 0.13, W * 0.13, W * 0.09, 20),
    muffBand: new THREE.TorusGeometry(W * 0.56, W * 0.03, 8, 24, Math.PI),
  }), [W]);

  const mats = useMemo(() => ({
    darkStrap: matteToon('#231E26', {tint: 0.15}),
    brass: new THREE.MeshStandardMaterial({color: '#D8A236', metalness: 0.65, roughness: 0.35}),
    cyanGlass: new THREE.MeshStandardMaterial({color: '#7CE4F5', metalness: 0.2, roughness: 0.2}),
    amberGlass: new THREE.MeshStandardMaterial({color: '#E8A838', metalness: 0.15, roughness: 0.25}),
    shadeDark: matteToon('#15151E', {tint: 0.10, shadowLo: 0.72}),
    goggleRim: matteToon('#6B6F78', {tint: 0.18}),
    cyanMic: new THREE.MeshBasicMaterial({color: '#46F2FF'}),
    hardWhite: matteToon('#F4F1E6', {tint: 0.2, shadowLo: 0.8}),
    hardYellow: matteToon('#F2C230', {tint: 0.22}),
    visorGrey: matteToon('#3E4450', {tint: 0.15}),
    visorGlass: new THREE.MeshStandardMaterial({color: '#2E6B3A', metalness: 0.3, roughness: 0.2}),
    muffRed: matteToon('#D23A2E', {tint: 0.2}),
  }), []);

  const zf = D * 0.5;
  return (
    <group>
      {/* Jeweler's Loupe mounted on black forehead headband */}
      {traits.includes('loupe') && (
        <group>
          <TraitPart geo={geos.band} mat={mats.darkStrap} pos={[0, HH * 0.22, 0]} scale={[1, 1, D / W]} ink={inkT * 0.45} />
          <group position={[W * 0.18, HH * 0.22, zf * 0.92]} rotation={[Math.PI / 2 - 0.15, 0.18, 0]}>
            <TraitPart geo={geos.loupeBarrel} mat={mats.brass} ink={inkT * 0.55} />
            <mesh geometry={geos.loupeLens} material={mats.cyanGlass} position={[0, W * 0.068, 0]} />
          </group>
        </group>
      )}
      {/* Dark Slick Shades (Supplier) */}
      {traits.includes('shades') && (
        <group>
          {[-1, 1].map((sx) => (
            <TraitPart key={sx} geo={geos.shadeLens} mat={mats.shadeDark}
              pos={[sx * W * 0.165, HH * 0.005, zf * 1.03]} rot={[0, sx * 0.34, 0]} ink={inkT * 0.45} />
          ))}
          <mesh geometry={geos.bar} material={mats.shadeDark} position={[0, HH * 0.03, zf * 1.07]} />
        </group>
      )}
      {/* Workshop Safety Goggles pushed up on forehead (Forger) */}
      {traits.includes('goggles') && (
        <group position={[0, HH * 0.25, 0]}>
          <TraitPart geo={geos.band} mat={mats.darkStrap} scale={[1.04, 1.1, (D / W) * 1.04]} ink={inkT * 0.45} />
          {[-1, 1].map((sx) => (
            <group key={sx} position={[sx * W * 0.16, 0.01, zf * 0.96]} rotation={[Math.PI / 2 - 0.18, sx * 0.22, 0]}>
              <TraitPart geo={geos.goggleCup} mat={mats.goggleRim} ink={inkT * 0.48} />
              <mesh geometry={geos.goggleLens} material={mats.amberGlass} position={[0, W * 0.038, 0]} />
            </group>
          ))}
        </group>
      )}
      {/* Construction hard hat (crew) */}
      {(traits.includes('hardhat') || traits.includes('hardhat_y')) && (() => { const m = traits.includes('hardhat_y') ? mats.hardYellow : mats.hardWhite; return (
        <group position={[0, HH * 0.22, -0.005]}>
          <TraitPart geo={geos.hhDome} mat={m} ink={inkT * 0.8} />
          <TraitPart geo={geos.hhBrim} mat={m} pos={[0, 0.0, 0.012]} ink={inkT * 0.6} />
          <mesh geometry={geos.hhRidge} material={m} position={[0, W * 0.40, 0]} />
        </group>); })()}
      {/* Welding visor flipped UP on top of the head (torch man) */}
      {traits.includes('visor') && (
        <group position={[0, HH * 0.42, zf * 0.35]} rotation={[-1.05, 0, 0]}>
          <TraitPart geo={geos.visor} mat={mats.visorGrey} ink={inkT * 0.6} />
          <mesh geometry={geos.visorGlass} material={mats.visorGlass} position={[0, W * 0.02, W * 0.027]} />
          <TraitPart geo={geos.band} mat={mats.darkStrap} pos={[0, -W * 0.05, -zf * 0.4]} rot={[1.05, 0, 0]} scale={[1.02, 1, D / W]} ink={inkT * 0.4} />
        </group>
      )}
      {/* Red ear defenders (crane driver) */}
      {traits.includes('earmuffs') && (
        <group>
          {[-1, 1].map((sx) => <TraitPart key={sx} geo={geos.muff} mat={mats.muffRed} pos={[sx * W * 0.52, -HH * 0.02, 0]} rot={[0, 0, Math.PI / 2]} ink={inkT * 0.5} />)}
          <mesh geometry={geos.muffBand} material={mats.darkStrap} position={[0, -HH * 0.02, 0]} />
        </group>
      )}
      {/* Bank Security Comms Headset (Vault Inspector) */}
      {traits.includes('headset') && (
        <group>
          <TraitPart geo={geos.earCup} mat={mats.darkStrap} pos={[W * 0.51, -HH * 0.04, 0]} rot={[0, 0, Math.PI / 2]} ink={inkT * 0.45} />
          <TraitPart geo={geos.micBoom} mat={mats.darkStrap} pos={[W * 0.42, -HH * 0.14, zf * 0.45]} rot={[0, -0.65, -0.22]} ink={inkT * 0.3} />
          <mesh geometry={geos.micTip} material={mats.cyanMic} position={[W * 0.24, -HH * 0.19, zf * 0.88]} />
        </group>
      )}
    </group>
  );
};

const BodyTraits3D = ({traits = [], BW, BH, BD, inkT}) => {
  const zAt = (yn) => bodyHalfW(BW, yn) * (BD / BW);
  const geos = useMemo(() => ({
    wing: new THREE.ConeGeometry(BW * 0.095, BW * 0.165, 4),
    knot: new THREE.SphereGeometry(BW * 0.042, 14, 10),
    badge: new THREE.BoxGeometry(BW * 0.16, BW * 0.20, BW * 0.03),
    pin: new THREE.BoxGeometry(BW * 0.12, BW * 0.055, BW * 0.035),
  }), [BW]);
  const mats = useMemo(() => ({
    crimson: matteToon('#9E2430', {tint: 0.22}),
    gold: new THREE.MeshStandardMaterial({color: '#E8B230', metalness: 0.70, roughness: 0.30}),
    badgeWhite: matteToon('#F2F6FA', {tint: 0.15}),
    cyanStrip: new THREE.MeshBasicMaterial({color: '#2AD4E8'}),
  }), []);

  return (
    <group>
      {traits.includes('bowtie') && (() => {
        const y = BH * 0.88, z = zAt(0.78) + 0.014;
        return (
          <group>
            {[-1, 1].map((sx) => (
              <TraitPart key={sx} geo={geos.wing} mat={mats.crimson}
                pos={[sx * BW * 0.085, y, z]} rot={[0, 0, sx * Math.PI / 2]} ink={inkT * 0.4} />
            ))}
            <TraitPart geo={geos.knot} mat={mats.crimson} pos={[0, y, z + 0.006]} ink={inkT * 0.4} />
          </group>
        );
      })()}
      {traits.includes('gold_pin') && (
        <TraitPart geo={geos.pin} mat={mats.gold} pos={[BW * 0.22, BH * 0.68, zAt(0.36) + 0.012]} rot={[-0.22, 0.2, 0]} ink={inkT * 0.35} />
      )}
      {traits.includes('badge') && (
        <group position={[-BW * 0.20, BH * 0.66, zAt(0.34) + 0.012]} rotation={[-0.22, -0.18, 0]}>
          <TraitPart geo={geos.badge} mat={mats.badgeWhite} ink={inkT * 0.4} />
          <mesh position={[0, BW * 0.055, BW * 0.018]} material={mats.cyanStrip}>
            <planeGeometry args={[BW * 0.13, BW * 0.04]} />
          </mesh>
        </group>
      )}
    </group>
  );
};

// ------------------------------------------------------------------ Bridge-story held props (shared geometry)
const BOARD_GEO = new THREE.BoxGeometry(0.2, 0.27, 0.012);
const BOARD_MAT = matteToon('#8A5A2E', {tint: 0.2});
const PAPER_GEO = new THREE.PlaneGeometry(0.17, 0.23);
const PAPER_MAT = new THREE.MeshStandardMaterial({color: '#F6F1E2', roughness: 0.9, side: THREE.DoubleSide});
const LINE_GEO = new THREE.PlaneGeometry(0.12, 0.008);
const LINE_MAT = new THREE.MeshBasicMaterial({color: '#4A4250'});
const STAMP_DOT = new THREE.CircleGeometry(0.025, 20);
const STAMP_RED = new THREE.MeshBasicMaterial({color: '#C8283A'});
const CLIP_GEO = new THREE.BoxGeometry(0.07, 0.03, 0.016);
const CUT_HANDLE = new THREE.CylinderGeometry(0.034, 0.04, 0.24, 16);   // v5: chunkier oxy-fuel cutting torch (was a thin stick)
const CUT_TUBE = new THREE.CylinderGeometry(0.016, 0.016, 0.24, 12);
const CUT_HEAD = new THREE.CylinderGeometry(0.014, 0.026, 0.1, 14);
const CUT_KNOB = new THREE.CylinderGeometry(0.026, 0.026, 0.022, 14);
const CUT_LEVER = new THREE.BoxGeometry(0.018, 0.014, 0.16);
const HOSE_GEO = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, 0, -0.12], [0.02, -0.08, -0.2], [0.06, -0.4, -0.2], [0.1, -0.75, -0.08]].map((q) => new THREE.Vector3(...q))), 24, 0.014, 8);
const KNOB_R = new THREE.MeshStandardMaterial({color: '#C8282A', roughness: 0.5});
const KNOB_B = new THREE.MeshStandardMaterial({color: '#2A5AC8', roughness: 0.5});
const HOSE_M = new THREE.MeshStandardMaterial({color: '#B8302A', roughness: 0.7});
const BRASS_M = new THREE.MeshStandardMaterial({color: '#C9963A', metalness: 0.8, roughness: 0.3});
const BAR_GEO = new THREE.CylinderGeometry(0.014, 0.014, 0.75, 10);
const HOOK_GEO = new THREE.TorusGeometry(0.035, 0.013, 8, 14, Math.PI);
const CROW_MAT = matteToon('#C2302A', {tint: 0.2});
const NOTE_GEO = new THREE.BoxGeometry(0.11, 0.15, 0.012);
const NOTE_MAT = matteToon('#1F2A44', {tint: 0.2});
const NOTE_PAGE = new THREE.PlaneGeometry(0.095, 0.13);
const STAMP_KNOB = new THREE.SphereGeometry(0.03, 14, 10);
const STAMP_BASE = new THREE.CylinderGeometry(0.018, 0.04, 0.05, 18);
const STAMP_PAD = new THREE.CylinderGeometry(0.042, 0.042, 0.006, 20);
const WOOD_M = matteToon('#7A4A26', {tint: 0.2});

// ------------------------------------------------------------------ Story-Specific 3D Held Props
export const StoryProp = ({kind, scale = 1}) => {
  const mats = useMemo(() => ({
    xrfBody: matteToon('#E8A628', {tint: 0.25}),
    xrfGrip: matteToon('#2B2E36', {tint: 0.15}),
    greenScreen: new THREE.MeshBasicMaterial({color: '#2BF57E'}),
    cyanGlow: new THREE.MeshBasicMaterial({color: '#3CF0FF'}),
    gold: goldMetal('polished'),
    tungsten: new THREE.MeshStandardMaterial({color: '#828B9C', metalness: 0.65, roughness: 0.30}),
    silver: new THREE.MeshStandardMaterial({color: '#B6C0CC', metalness: 0.68, roughness: 0.32}),
    card: matteToon('#F6F2E8', {tint: 0.15}),
    tealBody: matteToon('#1E4E6E', {tint: 0.22}),
    drillRed: matteToon('#C8342A', {tint: 0.25}),
  }), []);

  const geos = useMemo(() => ({
    // XRF Scanner Gun
    xrfTop: new THREE.BoxGeometry(0.11, 0.11, 0.24),
    xrfNose: new THREE.CylinderGeometry(0.032, 0.048, 0.08, 16),
    xrfGrip: new THREE.BoxGeometry(0.068, 0.16, 0.075),
    // Bullion Briefcase
    caseBody: new THREE.BoxGeometry(0.34, 0.24, 0.095),
    caseHandle: new THREE.TorusGeometry(0.05, 0.012, 8, 16, Math.PI),
    // Tungsten Rod
    rod: new THREE.CylinderGeometry(0.032, 0.032, 0.32, 20),
    // Gold Bar
    bar: new THREE.BoxGeometry(0.16, 0.06, 0.095),
    // Assay Card
    card: new THREE.BoxGeometry(0.18, 0.22, 0.012),
    // Ultrasound Probe
    probeBody: new THREE.BoxGeometry(0.11, 0.18, 0.05),
    probeTip: new THREE.CylinderGeometry(0.025, 0.034, 0.10, 16),
    // Power Drill
    drillBody: new THREE.CylinderGeometry(0.052, 0.052, 0.24, 18),
    drillBit: new THREE.CylinderGeometry(0.008, 0.012, 0.16, 12),
  }), []);

  if (!kind) return null;
  // clipboard_side (v9, user 3 Dec 2026: the left arm cut through the board at 0:29): the hand grips the clip and the board
  // hangs BELOW the hand, outside the leg, turned out-and-forward, so the forearm and body never cross it.
  if (kind === 'clipboard' || kind === 'papers' || kind === 'clipboard_side') return (
    <group scale={scale} position={kind === 'clipboard_side' ? [-0.01, -0.118, 0.0] : [0, 0.05, 0.07]} rotation={kind === 'clipboard_side' ? [0.04, -0.96, 0.03] : [-0.35, 0, 0.1]}>
      {kind !== 'papers' && <TraitPart geo={BOARD_GEO} mat={BOARD_MAT} ink={0.006} />}
      <mesh geometry={PAPER_GEO} material={PAPER_MAT} position={[0, -0.005, 0.007]} />
      {[0, 1, 2, 3].map((k) => <mesh key={k} geometry={LINE_GEO} material={LINE_MAT} position={[0, 0.06 - k * 0.035, 0.011]} />)}
      <mesh geometry={STAMP_DOT} material={STAMP_RED} position={[0.045, -0.085, 0.011]} />
      {kind !== 'papers' && <TraitPart geo={CLIP_GEO} mat={mats.silver} pos={[0, 0.125, 0.01]} ink={0.004} />}
    </group>
  );
  if (kind === 'gas_cutter') return (
    <group scale={scale} position={[0, 0.02, 0.06]} rotation={[0.2, 0, 0]}>
      <TraitPart geo={CUT_HANDLE} mat={mats.xrfGrip} rot={[Math.PI / 2, 0, 0]} ink={0.006} />
      <TraitPart geo={CUT_TUBE} mat={BRASS_M} pos={[0, 0.0, 0.2]} rot={[Math.PI / 2, 0, 0]} ink={0.005} />
      <TraitPart geo={CUT_HEAD} mat={BRASS_M} pos={[0, -0.035, 0.34]} rot={[Math.PI / 2 + 0.9, 0, 0]} ink={0.006} />
      <TraitPart geo={CUT_LEVER} mat={BRASS_M} pos={[0, 0.035, 0.12]} rot={[-0.12, 0, 0]} ink={0.004} />
      <TraitPart geo={CUT_KNOB} mat={KNOB_R} pos={[0.04, 0, -0.08]} rot={[0, 0, Math.PI / 2]} ink={0.004} />
      <TraitPart geo={CUT_KNOB} mat={KNOB_B} pos={[-0.04, 0, -0.08]} rot={[0, 0, Math.PI / 2]} ink={0.004} />
    </group>
  );
  if (kind === 'crowbar') return (
    <group scale={scale} position={[0, -0.02, 0.05]} rotation={[0.9, 0, 0.15]}>
      <TraitPart geo={BAR_GEO} mat={CROW_MAT} ink={0.006} />
      <TraitPart geo={HOOK_GEO} mat={CROW_MAT} pos={[0, -0.36, 0.03]} rot={[0, Math.PI / 2, 0]} ink={0.005} />
    </group>
  );
  if (kind === 'notebook') return (
    <group scale={scale} position={[0, 0.04, 0.06]} rotation={[-0.5, 0, 0]}>
      <TraitPart geo={NOTE_GEO} mat={NOTE_MAT} ink={0.005} />
      <mesh geometry={NOTE_PAGE} material={PAPER_MAT} position={[0, 0, 0.008]} />
    </group>
  );
  if (kind === 'stamp') return (
    <group scale={scale} position={[0, 0.0, 0.05]}>
      <TraitPart geo={STAMP_KNOB} mat={WOOD_M} pos={[0, 0.06, 0]} ink={0.005} />
      <TraitPart geo={STAMP_BASE} mat={WOOD_M} pos={[0, 0.0, 0]} ink={0.005} />
      <mesh geometry={STAMP_PAD} material={STAMP_RED} position={[0, -0.026, 0]} />
    </group>
  );
  if (kind === 'xrf_gun') return (
    <group scale={scale} position={[0, 0.04, 0.08]}>
      <TraitPart geo={geos.xrfGrip} mat={mats.xrfGrip} pos={[0, -0.04, -0.02]} rot={[0.25, 0, 0]} ink={0.007} />
      <TraitPart geo={geos.xrfTop} mat={mats.xrfBody} pos={[0, 0.06, 0.03]} ink={0.008} />
      <TraitPart geo={geos.xrfNose} mat={mats.xrfGrip} pos={[0, 0.06, 0.17]} rot={[Math.PI / 2, 0, 0]} ink={0.007} />
      <mesh position={[0, 0.065, -0.092]} material={mats.greenScreen}>
        <planeGeometry args={[0.075, 0.062]} />
      </mesh>
    </group>
  );
  if (kind === 'briefcase') return (
    <group scale={scale} position={[0, -0.15, 0.02]} rotation={[0, Math.PI / 2, 0]}>
      <TraitPart geo={geos.caseBody} mat={mats.silver} ink={0.008} />
      <TraitPart geo={geos.caseHandle} mat={mats.xrfGrip} pos={[0, 0.12, 0]} ink={0.006} />
    </group>
  );
  if (kind === 'tungsten_rod') return (
    <group scale={scale} position={[0, 0.04, 0.04]} rotation={[0.4, 0, -0.35]}>
      <TraitPart geo={geos.rod} mat={mats.tungsten} ink={0.007} />
    </group>
  );
  if (kind === 'gold_bar') return (
    <group scale={scale} position={[0, 0.03, 0.06]}>
      <TraitPart geo={geos.bar} mat={mats.gold} ink={0.007} />
    </group>
  );
  if (kind === 'assay_card') return (
    <group scale={scale} position={[0, 0.05, 0.05]} rotation={[-0.25, 0, 0.12]}>
      <TraitPart geo={geos.card} mat={mats.card} ink={0.006} />
      <mesh position={[0, 0.02, 0.008]} material={mats.gold}>
        <boxGeometry args={[0.07, 0.045, 0.006]} />
      </mesh>
    </group>
  );
  if (kind === 'ultrasound_probe') return (
    <group scale={scale} position={[0, 0.03, 0.06]} rotation={[0.35, 0, 0]}>
      <TraitPart geo={geos.probeBody} mat={mats.tealBody} ink={0.008} />
      <mesh position={[0, 0.03, 0.028]} material={mats.cyanGlow}>
        <planeGeometry args={[0.075, 0.07]} />
      </mesh>
      <TraitPart geo={geos.probeTip} mat={mats.silver} pos={[0, -0.12, 0.03]} rot={[0.4, 0, 0]} ink={0.006} />
    </group>
  );
  if (kind === 'magnet') return (
    <group scale={scale * 1.15} position={[0, -0.06, 0.14]} rotation={[0.15, 0, 0]}>
      {[[-0.055, 0], [0.055, 0]].map(([x], i) => (
        <mesh key={i} position={[x, 0.05, 0]}><boxGeometry args={[0.036, 0.13, 0.045]} /><meshStandardMaterial color="#D62E2E" roughness={0.4} /></mesh>
      ))}
      <mesh position={[0, 0.12, 0]}><boxGeometry args={[0.146, 0.038, 0.045]} /><meshStandardMaterial color="#D62E2E" roughness={0.4} /></mesh>
      {[-0.055, 0.055].map((x, i) => (
        <mesh key={'t' + i} position={[x, -0.022, 0]}><boxGeometry args={[0.038, 0.028, 0.047]} /><meshStandardMaterial color="#C8D2DE" metalness={0.75} roughness={0.25} /></mesh>
      ))}
    </group>
  );
  if (kind === 'drill') return (
    <group scale={scale} position={[0, 0.04, 0.08]}>
      <TraitPart geo={geos.xrfGrip} mat={mats.xrfGrip} pos={[0, -0.04, -0.03]} rot={[0.22, 0, 0]} ink={0.007} />
      <TraitPart geo={geos.drillBody} mat={mats.drillRed} pos={[0, 0.06, 0.02]} rot={[Math.PI / 2, 0, 0]} ink={0.008} />
      <TraitPart geo={geos.drillBit} mat={mats.silver} pos={[0, 0.06, 0.21]} rot={[Math.PI / 2, 0, 0]} ink={0.005} />
    </group>
  );
  return null;
};

// hi-vis vest painted over the base costume: open front (shirt shows), two silver reflective bands, ink seams
const VEST = {};
const vestTex = (role, spec, base) => {
  if (VEST[role]) return VEST[role];
  const img = base.image, W = img.width, H = img.height;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
  g.drawImage(img, 0, 0);
  const y0 = (1 - 0.97) * H, y1 = (1 - 0.30) * H, fu0 = (0.5 - 0.024) * W, fu1 = (0.5 + 0.024) * W;
  g.fillStyle = spec.vest; g.fillRect(0, y0, fu0, y1 - y0); g.fillRect(fu1, y0, W - fu1, y1 - y0);
  for (const v of [0.44, 0.60]) { const yy = (1 - v) * H; g.fillStyle = '#E8ECF0'; g.fillRect(0, yy - 9, fu0, 18); g.fillRect(fu1, yy - 9, W - fu1, 18);
    g.fillStyle = 'rgba(40,30,50,0.55)'; g.fillRect(0, yy - 10, W, 2); g.fillRect(0, yy + 8, W, 2); }
  g.fillStyle = '#2A2030'; g.fillRect(fu0 - 3, y0, 5, y1 - y0); g.fillRect(fu1 - 2, y0, 5, y1 - y0); g.fillRect(0, y1 - 3, W, 6);
  for (let i = 0; i < 1800; i++) { g.fillStyle = i % 2 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.06)'; g.fillRect((i * 197) % W, y0 + ((i * 313) % (y1 - y0)), 2, 2); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; VEST[role] = t; return t;
};

// ------------------------------------------------------------------ IK + Complete Matte True-Ricks Actor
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

const Limb = ({pts, r}) => {
  const geo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
    return new THREE.TubeGeometry(curve, 20, r, 10, false);
  }, [JSON.stringify(pts), r]);
  return <mesh geometry={geo} material={PLUM_BASIC} castShadow />;
};

const armTarget = (pose, sx, BW, BH, BD) => {
  if (Array.isArray(pose)) {
    const [a, b, k] = pose; const A = armTarget(a, sx, BW, BH, BD), B = armTarget(b, sx, BW, BH, BD);
    const L = (u, v) => u.map((x, i) => x + (v[i] - x) * k);
    return [L(A[0], B[0]), L(A[1], B[1])];
  }
  if (pose && typeof pose === 'object' && Array.isArray(pose.at)) return [pose.at, pose.bend || [sx * 0.8, 0.0, -0.3]];   // explicit hand target (body-local), e.g. gripping a carried rail
  const yc = BH * 0.5;
  const sideX = (yn) => sx * (bodyHalfW(BW, yn) + 0.014);
  if (pose === 'hips')  return [[sideX(-0.28), yc - BH * 0.14, 0.02], [sx, -0.3, -0.1]];
  if (pose === 'hold')  return [[sx * BW * 0.34, yc + BH * 0.02, BD * 0.88], [sx * 0.9, -0.6, 0.0]];
  if (pose === 'show')  return [[sx * BW * 0.62, yc + BH * 0.14, BD * 0.72], [sx * 0.8, -0.8, -0.1]];
  if (pose === 'point') return [[sx * BW * 0.45, yc + BH * 0.14, BD * 1.15], [sx * 0.8, -0.7, 0.0]];
  if (pose === 'tap')   return [[sx * BW * 0.25, yc - BH * 0.10, BD * 1.18], [sx * 0.85, -0.4, 0.2]];
  if (pose === 'reach') return [[sx * BW * 0.50, yc + BH * 0.38, BD * 1.25], [sx * 0.85, -0.5, 0.1]];
  if (pose === 'pull')  return [[sx * BW * 0.48, yc - BH * 0.08, BD * 1.15], [sx * 0.9, -0.6, 0.0]];
  if (pose === 'chin')  return [[sx * BW * 0.18, yc + BH * 0.52, BD * 0.72], [sx * 0.9, -0.8, 0.1]];
  if (pose === 'up')    return [[sx * BW * 0.76, yc + BH * 0.82, BD * 0.22], [sx, -0.25, -0.15]];
  if (pose === 'wave')  return [[sx * BW * 0.90, yc + BH * 0.58, BD * 0.22], [sx, -0.6, 0.0]];
  if (pose === 'carry') return [[sideX(-0.46) + sx * 0.09, yc - BH * 0.36, 0.04], [sx * 0.8, 0.0, -0.3]];
  return [[sideX(-0.42) + sx * 0.05, yc - BH * 0.32, 0.01], [sx * 0.7, 0.0, -0.5]];
};

export const BridgeActor = ({
  role, face, position = [0, 0, 0], rotY = 0,
  armL = 'hips', armR = 'hold', legs = 'stand',
  lean = 0, headTilt = 0, headTurn = 0,
  propL = null, propR = undefined, scale = 1, walk = null,
}) => {
  const spec = TUNGSTEN_CAST[role];
  const W = spec.W, HH = W * spec.hh, D = W * 0.88;
  const BW = W * spec.bw, BH = W * spec.bh, BD = BW * 0.84, LEG = BH * spec.leg;
  const limbR = W * 0.036, inkT = W * 0.042;
  const fname = face || Object.keys(spec.faces)[0];
  const exprSpec = spec.faces[fname] || Object.values(spec.faces)[0];
  const activePropR = propR === undefined ? spec.defaultProp : propR;

  const {headGeo, bodyGeo, headMat, bodyMat} = useMemo(() => {
    const hg = makeRicksHeadGeo(W, HH, D);
    const bg = makeRicksBeanGeo(BW, BH, BD);
    const hbb = hg.boundingBox;
    const hairTex = bridgeHairTex(spec.hair_style, spec.hair_col);
    const faceTex = paintFaceTex(role, fname, spec, exprSpec);
    const coatTex = spec.vest ? vestTex(role, spec, paintCoat360Tex(role, spec)) : paintCoat360Tex(role, spec);
    return {
      headGeo: hg,
      bodyGeo: bg,
      headMat: matteToon('#FFFFFF', {
        tint: 0.26, shadowLo: 0.88, wrapMap: hairTex, frontMap: faceTex,
        bmin: hbb.min.toArray(), bsize: hbb.getSize(new THREE.Vector3()).toArray(),
      }),
      bodyMat: matteToon(spec.coat, {
        tint: 0.32, shadowLo: 0.78, wrapMap: coatTex,
      }),
    };
  }, [role, fname]);

  const la = BH * 0.44;
  const buildArm = (pose, sx) => {
    const sh = [sx * (bodyHalfW(BW, 0.62) - 0.008), BH * 0.81, 0.0];
    const [tgt, bend] = armTarget(pose, sx, BW, BH, BD);
    const elb = solveIK(sh, tgt, la, la, bend);
    return {pts: [sh, elb.toArray(), tgt], hand: tgt};
  };
  const clipSide = propL === 'clipboard' && armL === 'hips';   // clipboard hand on the hip let the arm cut through the board
  const aL = buildArm(clipSide ? 'carry' : armL, -1);
  const aR = buildArm(armR, 1);

  const hipY = LEG + 0.025;
  const hipDx = BW * 0.24;
  const seg = hipY * 0.502;
  const buildLeg = (sx) => {
    const hip = [sx * hipDx, hipY, 0];
    const spread = legs === 'wide' ? 1.38 : 1.06;
    const ph = walk === null ? 0 : Math.sin(walk + (sx > 0 ? 0 : Math.PI));
    const zOff = walk !== null ? ph * 0.13 : legs === 'step' ? (sx > 0 ? 0.14 : -0.10) : 0;
    const lift = walk !== null ? Math.max(0, Math.cos(walk + (sx > 0 ? 0 : Math.PI))) * 0.045 : 0;
    const ank = [sx * hipDx * spread, 0.024 + lift, zOff];
    const knee = solveIK(hip, ank, seg, seg, [sx * 0.05, 0.0, 1.0]);
    const foot = [ank[0] + sx * 0.045, 0.016 + lift, ank[2] + 0.088];
    return [hip, knee.toArray(), ank, foot];
  };

  const d2r = (deg) => (deg * Math.PI) / 180;
  return (
    <group position={position} rotation={[0, d2r(rotY), 0]} scale={scale}>
      <Limb pts={buildLeg(-1)} r={limbR} />
      <Limb pts={buildLeg(1)} r={limbR} />

      <group position={[0, hipY - 0.025 + (walk === null ? 0 : Math.abs(Math.sin(walk)) * 0.018), 0]} rotation={[d2r(lean), 0, walk === null ? 0 : Math.sin(walk) * 0.04]}>
        <RicksInked geo={bodyGeo} mat={bodyMat} outline={inkT} position={[0, BH * 0.5, 0]} />
        <BodyTraits3D traits={spec.traits} BW={BW} BH={BH} BD={BD} inkT={inkT} />

        {[aL, aR].map((a, idx) => (
          <group key={idx}>
            <Limb pts={a.pts} r={limbR} />
            <mesh position={a.hand} material={PLUM_BASIC} castShadow>
              <sphereGeometry args={[limbR * 1.72, 16, 12]} />
            </mesh>
            {idx === 0 && propL && <group position={a.hand}><StoryProp kind={clipSide ? 'clipboard_side' : propL} /></group>}
            {idx === 1 && activePropR && <group position={a.hand}><StoryProp kind={activePropR} /></group>}
          </group>
        ))}

        <group position={[0, BH + HH * 0.34, BD * 0.08]} rotation={[d2r(headTilt - lean * 0.7), d2r(headTurn), 0]}>
          <RicksInked geo={headGeo} mat={headMat} outline={inkT} />
          <RicksHat spec={spec} W={W} HH={HH} D={D} inkT={inkT} />
          <HeadTraits3D traits={spec.traits} W={W} HH={HH} D={D} inkT={inkT} />
        </group>
      </group>
    </group>
  );
};
