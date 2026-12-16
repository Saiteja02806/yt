// @ts-nocheck
// Episode 6 cast (the stolen bridge, Czech Republic 2012), built to hidden-hands-character-design §5b + §6:
// Toon4 body = inner layer (plain fill in the garment colour), a 3D outer shell (vest / jacket / bib overalls) with a
// painted canvas surface and real cut-outs, and 3D details. Plugs into Toon4's `tool` slot; toon4.tsx only gained
// two hat kinds ('site' construction helmet, 'peaked' police cap).
//
// Role spec (colour by side: the crew loud orange/yellow, the law navy, the railway blue + red)
//   foreman   : short and wide; dark hoodie + ORANGE hi-vis vest; WHITE helmet; moustache; signature: clipboard
//   torchman  : tall and thin; grey-blue hoodie + YELLOW hi-vis vest; yellow helmet with goggles; cutting torch
//   lifter    : very big; red work shirt + DENIM bib overalls; orange helmet; stubble
//   officer1  : older, stocky; light-blue shirt + navy POLICIE jacket (reflective band); peaked cap; moustache; glasses
//   officer2  : young, slim; same uniform; peaked cap; shoulder radio
//   inspector : railway; white shirt + dark-blue jacket with red piping; cap with a red band
import * as THREE from 'three';
import React, {useMemo, useLayoutEffect, useRef, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useFrame, useThree} from '@react-three/fiber';
import {EffectComposer, Bloom, N8AO, Vignette, HueSaturation, BrightnessContrast} from '@react-three/postprocessing';
import {Part, ToonCtx, canvasTex, toonRamp, INK} from './toon3d';
import {Toon4, LOOKS4} from './toon4';
import {EnvLight, LitWorld, M, RBox} from './materials4';
import {Knee} from './ShortEngine';

// ---------- Toon4 body numbers (read-only copy, as in CooperOutfit4) ----------
const BODY_H = 1.5;
const bellR = (t) => {
  let r = 0.66 - 0.16 * Math.pow(t, 1.4);
  if (t < 0.08) r *= 0.9 + 0.1 * Math.sin((t / 0.08) * Math.PI * 0.5);
  if (t > 0.8) r *= Math.sqrt(Math.max(0, 1 - Math.pow((t - 0.8) / 0.2, 2) * 0.85));
  return r;
};
// a shell of the body from t0 to t1 (fraction of body height), k times the body radius
const shellGeo = (t0, t1, k) => {
  const pts = [];
  for (let j = 0; j <= 30; j++) {
    const t = t0 + ((t1 - t0) * j) / 30;
    pts.push(new THREE.Vector2(Math.max(0.0001, bellR(t) * k), t * BODY_H));
  }
  if (t1 >= 0.999) pts.push(new THREE.Vector2(0.0001, BODY_H + 0.02));
  const g = new THREE.LatheGeometry(pts, 64, Math.PI, Math.PI * 2);
  // remap v so the canvas spans only this band (top of the canvas = t1)
  const uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setY(i, Math.min(1, Math.max(0, uv.getY(i))));
  return g;
};
const onBody = (t, ang, bw, bh, k = 1.03, lift = 0) => {
  const rr = bellR(t) * bw * k + lift;
  return [Math.sin(ang) * rr, t * BODY_H * bh, Math.cos(ang) * rr];
};
const tilt = (t, bw, bh) => Math.atan2(bellR(t + 0.02) * bw - bellR(t - 0.02) * bw, 0.04 * BODY_H * bh);
const toonMat = (color) => new THREE.MeshToonMaterial({color, gradientMap: toonRamp()});

// ---------- painted garment surfaces (1024 x 512; front centre x = 512; top of the canvas = top of the shell) ----------
const noise = (c, W, H, seed, a = 0.05) => {
  let s = seed;
  const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  for (let i = 0; i < 9000; i++) {
    c.fillStyle = r() > 0.5 ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${a * 1.4})`;
    c.fillRect(r() * W, r() * H, 2, 2);
  }
};
const reflective = (c, x, y, w, h) => {
  c.fillStyle = '#C9CED4';
  c.fillRect(x, y, w, h);
  c.fillStyle = 'rgba(255,255,255,0.35)';
  c.fillRect(x, y + 2, w, h * 0.3);
  c.strokeStyle = 'rgba(0,0,0,0.35)';
  c.lineWidth = 2;
  c.strokeRect(x, y, w, h);
};
const cutFront = (c, W, H, half) => {
  c.globalCompositeOperation = 'destination-out';
  c.fillRect(W / 2 - half, -2, half * 2, H + 4);
  c.globalCompositeOperation = 'source-over';
};
// Ricks garments read hand-drawn: dark ink fold strokes, side seams and stitch dashes over the cloth
const inkDetail = (c, W, H, seed) => {
  let q = seed;
  const r = () => ((q = (q * 1664525 + 1013904223) >>> 0) / 4294967296);
  c.lineCap = 'round';
  c.strokeStyle = 'rgba(20,16,14,0.55)';
  c.lineWidth = 4;
  [W * 0.25, W * 0.75].forEach((x) => { c.beginPath(); c.moveTo(x, 10); c.lineTo(x + 6, H); c.stroke(); });
  for (let i = 0; i < 14; i++) {
    const x = W * 0.3 + r() * W * 0.4 + (r() > 0.5 ? W * 0.5 : 0);
    const y = H * 0.35 + r() * H * 0.6;
    c.lineWidth = 3 + r() * 3;
    c.beginPath();
    c.moveTo(x, y);
    c.quadraticCurveTo(x + 18 - r() * 36, y + 20, x + 10 - r() * 20, y + 40 + r() * 30);
    c.stroke();
  }
  c.setLineDash([7, 7]);
  c.strokeStyle = 'rgba(20,16,14,0.35)';
  c.lineWidth = 2;
  c.beginPath(); c.moveTo(0, H - 30); c.lineTo(W, H - 30); c.stroke();
  c.setLineDash([]);
};
const TEX = {};
const vestTex = (col) =>
  TEX['vest' + col] ||
  (TEX['vest' + col] = canvasTex(1024, 512, (c, W, H) => {
    const fx = W / 2;
    c.fillStyle = col;
    c.fillRect(0, 0, W, H);
    // open mesh weave
    c.fillStyle = 'rgba(0,0,0,0.07)';
    for (let y = 0; y < H; y += 6) for (let x = (y / 6) % 2 ? 3 : 0; x < W; x += 6) c.fillRect(x, y, 2, 2);
    noise(c, W, H, 3, 0.04);
    // two reflective bands round the body, and two up over the shoulders (front and back)
    reflective(c, 0, H * 0.52, W, 34);
    reflective(c, 0, H * 0.78, W, 34);
    [fx - 130, fx + 100, 0 + 120, W - 150].forEach((x) => reflective(c, x, 0, 30, H * 0.52));
    // edge binding at the opening and the hem
    c.fillStyle = 'rgba(0,0,0,0.25)';
    c.fillRect(0, H - 14, W, 14);
    c.fillStyle = col;
    inkDetail(c, W, H, 5);
    // front opening: the vest hangs open, the hoodie shows
    cutFront(c, W, H, 46);
    c.strokeStyle = INK;
    c.lineWidth = 5;
    c.beginPath();
    c.moveTo(fx - 46, 0); c.lineTo(fx - 46, H);
    c.moveTo(fx + 46, 0); c.lineTo(fx + 46, H);
    c.stroke();
  }));
const policeTex = (col, trim, text) =>
  TEX['pol' + col + trim + text] ||
  (TEX['pol' + col + trim + text] = canvasTex(1024, 512, (c, W, H) => {
    const fx = W / 2;
    c.fillStyle = col;
    c.fillRect(0, 0, W, H);
    noise(c, W, H, 9, 0.035);
    // shoulder yoke a shade darker, epaulettes
    c.fillStyle = 'rgba(0,0,0,0.18)';
    c.fillRect(0, 0, W, 46);
    [fx - 200, fx + 150, 90, W - 140].forEach((x) => {
      c.fillStyle = 'rgba(255,255,255,0.08)';
      c.fillRect(x, 6, 50, 34);
      c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(x, 6, 50, 34);
    });
    if (trim) {
      // railway piping: thin red lines along the front edges and the hem
      c.fillStyle = trim;
      c.fillRect(fx - 40, 0, 6, H); c.fillRect(fx + 34, 0, 6, H);
      c.fillRect(0, H - 30, W, 8);
    } else {
      // police: a reflective band at the chest and the POLICIE patches (chest and back)
      c.fillStyle = '#D8E24A';
      c.fillRect(0, H * 0.4, W, 30);
      reflective(c, 0, H * 0.4 + 30, W, 16);
    }
    if (text) {
      const patch = (x, y, w, h, size) => {
        c.fillStyle = '#F4F1E8'; c.fillRect(x - w / 2, y - h / 2, w, h);
        c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(x - w / 2, y - h / 2, w, h);
        c.fillStyle = col; c.font = `bold ${size}px Arial`; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillText(text, x, y + 2);
      };
      patch(fx + 104, 125, 168, 48, 34);
      patch(0, 150, 300, 70, 52); patch(W, 150, 300, 70, 52); // the back (the canvas wraps at x = 0 / W)
    }
    // breast pockets with flaps, zip line, darker hem
    [[-1, 0.32], [1, 0.32]].forEach(([sd, y]) => {
      if (text && sd > 0) return;
      c.fillStyle = 'rgba(0,0,0,0.2)'; c.fillRect(fx + sd * 150 - 55, H * y, 110, 70);
      c.strokeStyle = INK; c.lineWidth = 4; c.strokeRect(fx + sd * 150 - 55, H * y, 110, 22);
    });
    c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(0, H - 22, W, 22);
    inkDetail(c, W, H, 11);
    // collar V cut out so the shirt shows
    c.globalCompositeOperation = 'destination-out';
    c.beginPath(); c.moveTo(fx - 70, -2); c.lineTo(fx, 110); c.lineTo(fx + 70, -2); c.closePath(); c.fill();
    c.globalCompositeOperation = 'source-over';
    c.strokeStyle = INK; c.lineWidth = 5;
    c.beginPath(); c.moveTo(fx - 70, 0); c.lineTo(fx, 110); c.lineTo(fx + 70, 0); c.moveTo(fx, 110); c.lineTo(fx, H); c.stroke();
  }));
const bibTex = () =>
  TEX.bib ||
  (TEX.bib = canvasTex(1024, 512, (c, W, H) => {
    const fx = W / 2;
    c.fillStyle = '#3B5D9A';
    c.fillRect(0, 0, W, H);
    // denim twill
    c.strokeStyle = 'rgba(255,255,255,0.06)';
    c.lineWidth = 2;
    for (let x = -H; x < W; x += 7) { c.beginPath(); c.moveTo(x, H); c.lineTo(x + H, 0); c.stroke(); }
    noise(c, W, H, 21, 0.04);
    // above the waist only the bib (front) and two straps (front and back) remain
    const waist = H * 0.46;
    c.globalCompositeOperation = 'destination-out';
    c.fillRect(0, -2, fx - 120, waist + 2);
    c.fillRect(fx + 120, -2, W - fx - 120, waist + 2);
    c.globalCompositeOperation = 'source-over';
    // straps over the shoulders: painted again on top of the cleared area
    [fx - 110, fx + 80, 120, W - 150].forEach((x) => { c.fillStyle = '#3B5D9A'; c.fillRect(x, 0, 30, waist); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(x, 0, 30, waist); });
    // bib pocket and orange top-stitching
    c.setLineDash([8, 6]); c.strokeStyle = '#E8A23A'; c.lineWidth = 3;
    c.strokeRect(fx - 112, 8, 224, waist - 10);
    c.strokeRect(fx - 60, 70, 120, 80);
    c.beginPath(); c.moveTo(0, waist + 6); c.lineTo(W, waist + 6); c.stroke();
    c.setLineDash([]);
    c.strokeStyle = INK; c.lineWidth = 5;
    c.strokeRect(fx - 120, 0, 240, waist);
    inkDetail(c, W, H, 17);
    // knee wear and dirt
    c.fillStyle = 'rgba(255,255,255,0.12)';
    [[-90, 0.86], [90, 0.86]].forEach(([dx, y]) => { c.beginPath(); c.ellipse(fx + dx, H * y, 50, 30, 0, 0, Math.PI * 2); c.fill(); });
    c.fillStyle = 'rgba(92,60,34,0.25)';
    for (let i = 0; i < 10; i++) { c.beginPath(); c.ellipse(fx - 300 + ((i * 137) % 600), 300 + ((i * 71) % 180), 14, 9, i, 0, Math.PI * 2); c.fill(); }
  }));

// ---------- shell + details ----------
const Shell = ({tex, t0 = 0.0, t1 = 1, k = 1.03, bw, bh}) => {
  const geo = useMemo(() => shellGeo(t0, t1, k), [t0, t1, k]);
  const mat = useMemo(() => new THREE.MeshToonMaterial({map: tex, gradientMap: toonRamp(), alphaTest: 0.5, side: THREE.DoubleSide}), [tex]);
  const ink = useMemo(() => new THREE.MeshBasicMaterial({color: INK, side: THREE.BackSide}), []);
  return (
    <group scale={[bw, bh, bw]}>
      <mesh geometry={geo} material={mat} castShadow />
      <mesh geometry={geo} material={ink} scale={[1.012, 1.004, 1.012]} />
    </group>
  );
};
// a curved panel lying on the body (a bib, a strap, a pocket): part of a lathe from t0 to t1, `phi` wide round `center`
const Panel = ({t0, t1, phi, center = 0, k = 1.034, bw, bh, color}) => {
  const geo = useMemo(() => {
    const pts = [];
    for (let j = 0; j <= 12; j++) {
      const t = t0 + ((t1 - t0) * j) / 12;
      pts.push(new THREE.Vector2(bellR(t) * k, t * BODY_H));
    }
    return new THREE.LatheGeometry(pts, 16, center - phi, phi * 2);
  }, [t0, t1, phi, center, k]);
  return (
    <group scale={[bw, bh, bw]}>
      <Part geo={geo} color={color} line={0.012} side={THREE.DoubleSide} />
    </group>
  );
};
const Buttons = ({ts, bw, bh, color = '#C9A24A', ang = 0, k = 1.035}) => (
  <>
    {ts.map((t, i) => {
      const p = onBody(t, ang, bw, bh, k, 0.004);
      return (
        <group key={i} position={p} rotation={[Math.PI / 2 - tilt(t, bw, bh), ang, 0]}>
          <Part geo={new THREE.CylinderGeometry(0.035, 0.035, 0.016, 18)} color={color} line={0.005} />
        </group>
      );
    })}
  </>
);
// a shoulder radio (police): body, antenna, coiled lead
const Radio = ({bw, bh}) => {
  const p = onBody(0.9, 0.55, bw, bh, 1.03, 0.03);
  return (
    <group position={p} rotation={[-0.2, 0.55, 0]}>
      <RBox size={[0.09, 0.15, 0.05]} radius={0.012} material={toonMat('#1E1F24')} />
      <mesh position={[0.025, 0.12, 0]}><cylinderGeometry args={[0.008, 0.008, 0.12, 8]} /><meshToonMaterial color="#141414" /></mesh>
      <mesh position={[0, -0.06, 0.03]}><boxGeometry args={[0.06, 0.03, 0.01]} /><meshBasicMaterial color="#5AE07A" toneMapped={false} /></mesh>
    </group>
  );
};
// duty belt (police) / tool belt (crew): a band with pouches round the hips
const Belt = ({bw, bh, color = '#1A1A1E', pouches = '#2A2A30', t = 0.2}) => {
  const geo = useMemo(() => new THREE.CylinderGeometry(1, 1, 0.08, 48, 1, true), []);
  const r = bellR(t) * bw * 1.06;
  return (
    <group>
      <mesh geometry={geo} position={[0, t * BODY_H * bh, 0]} scale={[r, 1, r]}><meshToonMaterial color={color} side={THREE.DoubleSide} /></mesh>
      {[-0.9, -0.45, 0.6, 1.1].map((a, i) => {
        const p = onBody(t, a, bw, bh, 1.08);
        return (
          <group key={i} position={[p[0], p[1] - 0.03, p[2]]} rotation={[0, a, 0]}>
            <RBox size={[0.1, 0.12, 0.05]} radius={0.01} material={toonMat(pouches)} />
          </group>
        );
      })}
      <mesh position={onBody(t, 0, bw, bh, 1.08)}><boxGeometry args={[0.08, 0.06, 0.02]} /><meshStandardMaterial color="#C9CED6" metalness={0.8} roughness={0.3} /></mesh>
    </group>
  );
};

// ---------- props for the hands ----------
// the fake papers: a hardboard clipboard, a steel clip, a "cycle path" plan with a red official stamp (made-up text)
const planTex = () =>
  TEX.plan ||
  (TEX.plan = canvasTex(256, 340, (c, w, h) => {
    c.fillStyle = '#F6F2E6'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#2A2A30'; c.font = 'bold 20px Arial'; c.fillText('CYKLOSTEZKA', 20, 40);
    c.font = '12px Arial'; c.fillText('Demontáž mostu / bridge removal', 20, 60);
    c.strokeStyle = '#2F64B5'; c.lineWidth = 3; c.beginPath(); c.moveTo(20, 200); c.bezierCurveTo(80, 120, 160, 260, 236, 160); c.stroke();
    c.strokeStyle = '#2A2A30'; c.lineWidth = 2; c.strokeRect(20, 90, 216, 150);
    for (let y = 260; y < 320; y += 12) { c.fillStyle = 'rgba(40,40,48,0.5)'; c.fillRect(20, y, 150 - (y % 30), 3); }
    c.strokeStyle = '#C8323A'; c.lineWidth = 4; c.beginPath(); c.arc(196, 290, 30, 0, Math.PI * 2); c.stroke();
    c.beginPath(); c.arc(196, 290, 22, 0, Math.PI * 2); c.stroke();
    c.fillStyle = '#C8323A'; c.font = 'bold 10px Arial'; c.textAlign = 'center'; c.fillText('SCHVÁLENO', 196, 294);
  }));
export const Clipboard = () => (
  <group rotation={[-0.35, 0, 0]} userData={{name: 'clipboard'}}>
    <RBox size={[0.24, 0.32, 0.012]} radius={0.006} material={M.plastic('#8A5A2A')} position={[0, 0.16, 0]} />
    <mesh position={[0, 0.155, 0.008]}><planeGeometry args={[0.21, 0.28]} /><meshStandardMaterial map={planTex()} roughness={0.9} /></mesh>
    <RBox size={[0.12, 0.035, 0.025]} radius={0.006} material={M.brushed()} position={[0, 0.3, 0.012]} />
  </group>
);
// oxy-fuel cutting torch: brass handle, two valves, a long angled nozzle, red and blue hoses
export const CuttingTorch = ({flame = 0}) => (
  <group rotation={[0, 0, -0.3]} userData={{name: 'cutting torch'}}>
    <mesh position={[0, 0.1, 0]}><cylinderGeometry args={[0.022, 0.022, 0.24, 14]} /><meshStandardMaterial color="#B88A3A" metalness={0.8} roughness={0.35} /></mesh>
    {[-1, 1].map((sd) => <mesh key={sd} position={[sd * 0.03, 0.05, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.012, 0.012, 0.04, 10]} /><meshToonMaterial color={sd > 0 ? '#C8323A' : '#2F64B5'} /></mesh>)}
    <mesh position={[0, 0.25, 0.03]} rotation={[0.6, 0, 0]}><cylinderGeometry args={[0.008, 0.01, 0.12, 10]} /><meshStandardMaterial color="#C9A24A" metalness={0.8} roughness={0.3} /></mesh>
    {[-1, 1].map((sd) => <mesh key={'h' + sd} position={[sd * 0.012, -0.12, 0]}><cylinderGeometry args={[0.01, 0.01, 0.22, 8]} /><meshToonMaterial color={sd > 0 ? '#C8323A' : '#2F64B5'} /></mesh>)}
    {flame > 0 && <mesh position={[0, 0.33, 0.08]} rotation={[0.6, 0, 0]}><coneGeometry args={[0.012, 0.07 * flame, 10]} /><meshBasicMaterial color="#9AD8FF" toneMapped={false} /></mesh>}
  </group>
);

// ---------- the looks (Toon4 overrides: the body is the inner garment, plain fill) ----------
export const LOOKS_BRIDGE = {
  // Ricks build (17 Nov 2026 study): pure white heads (skin), narrow bean torso (bw 0.78-0.98, bh 0.86),
  // long thin legs (lh 1.15-1.3), small black hands; sideburns show under the hats
  foreman: {outfit: 'inner', skin: '#F2F1ED', coat: '#3A3D45', sleeve: '#3A3D45', cuff: '#2A2D33', glove: '#141414', hat: 'site', hatColor: '#F4F2EA', hair: 'sideburn', hairColor: '#4A3A2E', beard: 'mustache', bw: 0.98, bh: 0.86, lh: 1.12, headShape: [1.12, 0.94, 1.06], face: {eyes: 'small', brow: 'bushy', nose: 'big', mouth: 'smirk', blush: false, extras: ['cheekline', 'jowls']}},
  torchman: {outfit: 'inner', skin: '#F2F1ED', coat: '#55616E', sleeve: '#55616E', cuff: '#3E4852', glove: '#141414', hat: 'sitegoggles', hatColor: '#F2C230', hair: 'sideburn', hairColor: '#2A2420', beard: 'stubble', bw: 0.76, bh: 0.9, lh: 1.32, headShape: [0.88, 1.12, 0.94], face: {eyes: 'tall', eyeGap: 0.82, brow: 'angled', nose: 'dot', mouth: 'flat', blush: false, extras: ['scar']}},
  lifter: {outfit: 'inner', skin: '#F2F1ED', coat: '#A8352A', sleeve: '#A8352A', cuff: '#7E241C', glove: '#141414', hat: 'site', hatColor: '#F07A20', hair: 'sideburn', hairColor: '#1E1A16', beard: 'stubble', bw: 1.08, bh: 0.92, lh: 1.08, headShape: [1.14, 1.02, 1.1], face: {eyes: 'beady', eyeGap: 1.25, brow: 'unibrow', nose: 'curve', mouth: 'buck', blush: false, extras: ['freckles']}},
  officer1: {outfit: 'inner', skin: '#F2F1ED', coat: '#9EC3E6', sleeve: '#1E2A44', cuff: '#16203A', glove: '#141414', hat: 'peaked', hatColor: '#1E2A44', hair: 'sideburn', hairColor: '#8A8078', beard: 'mustache', glasses: true, bw: 0.96, bh: 0.88, lh: 1.14, headShape: [1.06, 0.94, 1.02], face: {eyes: 'sleepy', brow: 'thin', nose: 'big', mouth: 'frown', blush: false, extras: ['bags', 'wrinkles']}},
  officer2: {outfit: 'inner', skin: '#F2F1ED', coat: '#9EC3E6', sleeve: '#1E2A44', cuff: '#16203A', glove: '#141414', hat: 'peaked', hatColor: '#1E2A44', hair: 'sideburn', hairColor: '#2A2420', bw: 0.8, bh: 0.88, lh: 1.26, headShape: [0.95, 1.05, 0.97], face: {eyes: 'shiny', eyeSize: 1.08, brow: 'arch', nose: 'none', mouth: 'pout', blush: true}},
  inspector: {outfit: 'inner', skin: '#F2F1ED', coat: '#F2EFE8', sleeve: '#22305A', cuff: '#C8323A', glove: '#141414', hat: 'peaked', hatColor: '#22305A', capBand: true, hair: 'sideburn', hairColor: '#4A3424', beard: 'goatee', bw: 0.88, bh: 0.88, lh: 1.18, headShape: [0.9, 1.1, 0.93], face: {eyes: 'small', eyeSize: 1.15, eyeGap: 0.74, eyeY: -0.02, brow: 'thin', nose: 'long', mouth: 'pinched', blush: false, extras: ['wrinkles']}},
};
// the outer layers, passed through Toon4's `tool` slot (body space)
export const BridgeLayers = ({role}) => {
  const L = LOOKS_BRIDGE[role];
  const bw = L.bw || 1, bh = L.bh || 1;
  if (role === 'foreman' || role === 'torchman')
    return (
      <group>
        <Shell tex={vestTex(role === 'foreman' ? '#F26B1D' : '#D7E33A')} t0={0.22} t1={0.98} k={1.035} bw={bw} bh={bh} />
        <Belt bw={bw} bh={bh} color="#5A3A22" pouches="#6E4A2A" t={0.18} />
      </group>
    );
  if (role === 'lifter')
    return (
      <group>
        <Shell tex={bibTex()} t0={0.0} t1={0.52} k={1.03} bw={bw} bh={bh} />
        <Panel t0={0.5} t1={0.86} phi={0.62} k={1.034} bw={bw} bh={bh} color="#3B5D9A" />
        {[-1, 1].map((sd) => <Panel key={sd} t0={0.84} t1={0.995} phi={0.1} center={sd * 0.5} k={1.036} bw={bw} bh={bh} color="#3B5D9A" />)}
        {[-1, 1].map((sd) => <Panel key={'b' + sd} t0={0.5} t1={0.995} phi={0.1} center={Math.PI + sd * 0.5} k={1.036} bw={bw} bh={bh} color="#3B5D9A" />)}
        <Buttons ts={[0.84]} bw={bw} bh={bh} ang={-0.5} color="#C9A24A" k={1.045} />
        <Buttons ts={[0.84]} bw={bw} bh={bh} ang={0.5} color="#C9A24A" k={1.045} />
        <Panel t0={0.6} t1={0.74} phi={0.3} k={1.04} bw={bw} bh={bh} color="#34548C" />
      </group>
    );
  if (role === 'officer1' || role === 'officer2')
    return (
      <group>
        <Shell tex={policeTex('#1E2A44', null, 'POLICIE')} t0={0.0} t1={1} k={1.03} bw={bw} bh={bh} />
        <Belt bw={bw} bh={bh} t={0.14} />
        {role === 'officer2' && <Radio bw={bw} bh={bh} />}
      </group>
    );
  if (role === 'inspector')
    return (
      <group>
        <Shell tex={policeTex('#22305A', '#C8323A', null)} t0={0.0} t1={1} k={1.03} bw={bw} bh={bh} />
        <Buttons ts={[0.55, 0.4, 0.25]} bw={bw} bh={bh} ang={0.04} color="#C9A24A" />
      </group>
    );
  return null;
};
// a cast member: the look + the layers, with optional props
export const BridgePerson = ({role, ...rest}) => <Toon4 look={LOOKS_BRIDGE[role]} tool={<BridgeLayers role={role} />} {...rest} />;

// ---------- cast sheet (lit world, the approved post with the highlight roll-off) ----------
const Gate = () => {
  const [h] = useState(() => delayRender('cast draw'));
  const n = useRef(0);
  useFrame(() => {
    n.current += 1;
    if (n.current === 6) continueRender(h);
  });
  return null;
};
const Cam = ({pos, tgt, fov}) => {
  const {camera} = useThree();
  useLayoutEffect(() => {
    camera.position.set(...pos);
    camera.fov = fov;
    camera.near = 0.3;
    camera.far = 400;
    camera.lookAt(...tgt);
    camera.updateProjectionMatrix();
  });
  return null;
};
const ROLES = [
  ['foreman', 'The foreman', 'grin', 'present', 'hips', <Clipboard />],
  ['torchman', 'The torch man', 'focused', 'hold', 'down', <CuttingTorch flame={1} />],
  ['lifter', 'The lifter', 'neutral', 'hips', 'hips', null],
  ['officer1', 'Officer 1', 'neutral', 'hold', 'down', null],
  ['officer2', 'Officer 2', 'worried', 'down', 'down', null],
  ['inspector', 'Railway inspector', 'shocked', 'down', 'down', null],
];
export const CastBridge = ({view = 'front'}) => {
  const side = view === 'side';
  const faces = view === 'faces';
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <ThreeCanvas width={1920} height={1080} shadows gl={{antialias: true, preserveDrawingBuffer: true}} dpr={1.25}>
        <Gate />
        <Cam pos={side ? [11, 3.0, 13] : faces ? [0, 4.2, 16] : [0, 3.0, 19]} tgt={faces ? [0, 4.0, 0] : [0, 2.5, 0]} fov={side ? 36 : faces ? 31 : 33} />
        <EnvLight intensity={0.35} />
        <color attach="background" args={['#B9C6D4']} />
        <hemisphereLight args={['#E8EEF6', '#6A5A4A', 0.9]} />
        <directionalLight position={[-8, 14, 10]} intensity={2.2} color="#FFF0DC" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-14} shadow-camera-right={14} shadow-camera-top={10} shadow-camera-bottom={-4} />
        <ToonCtx.Provider value={false}>
          <LitWorld>
            <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
              <planeGeometry args={[60, 30]} />
              <meshStandardMaterial color="#9A9488" roughness={0.9} />
            </mesh>
            <mesh position={[0, 6, -8]}>
              <planeGeometry args={[60, 14]} />
              <meshStandardMaterial color="#C9D2DC" roughness={1} />
            </mesh>
          </LitWorld>
        </ToonCtx.Provider>
        <ToonCtx.Provider value={true}>
          {ROLES.map(([role, , expr, armR, armL, prop], i) => (
            <BridgePerson key={role} role={role} expr={faces ? 'neutral' : expr} armR={faces ? 'down' : armR} armL={faces ? 'down' : armL} position={[(i - 2.5) * 2.6, 0, 0]} rotation={[0, side ? 0.6 : 0, 0]} t={i * 17} gripR={prop ? 'front' : null} propR={prop && !faces ? <group scale={2.4}>{prop}</group> : null} who={role} />
          ))}
        </ToonCtx.Provider>
        <EffectComposer multisampling={0}>
          <N8AO aoRadius={1.1} intensity={3} distanceFalloff={0.6} halfRes quality="high" color="#2A1C18" />
          <Bloom intensity={0.5} luminanceThreshold={0.9} luminanceSmoothing={0.15} mipmapBlur />
          <HueSaturation saturation={0.1} />
          <BrightnessContrast brightness={0} contrast={0} />
          <Knee />
          <Vignette offset={0.3} darkness={0.35} />
        </EffectComposer>
      </ThreeCanvas>
      {!side && !faces &&
        ROLES.map(([role, label], i) => (
          <div key={role} style={{position: 'absolute', top: 960, left: 960 + (i - 2.5) * 2.6 * 97 - 140, width: 280, textAlign: 'center', fontFamily: 'Arial', fontWeight: 700, fontSize: 30, color: '#1A1A1A'}}>
            {label}
          </div>
        ))}
    </AbsoluteFill>
  );
};
