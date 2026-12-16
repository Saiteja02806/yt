// @ts-nocheck
// Episode 10 v2 sets (23 Nov 2026), redesigned after the Ricks side-by-side (episode-10-lightning/review/ricks-gap-v1.md):
// a stylised storm (indigo sky, warm sunset band, lit clouds), a DRESSED field (dirt road, foreground grass and
// flowers, haystacks, a barn, a windmill, puddles, a gnarled tree), a rounded 1950s sedan, bold lightning.
// Blender coords (z up, front -y), inside the scene's rotated root.
import * as THREE from 'three';
import React, {useMemo, useLayoutEffect} from 'react';
import {useThree} from '@react-three/fiber';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {Inked, cylZ, sphereZ, inkBasic, lerp} from './oilkit';
import {pm} from './oilkit9';

export const d2r = THREE.MathUtils.degToRad;
const G = {}; export const gc = (k, f) => (G[k] = G[k] || f());
const rbox = (k, w, d, h, r = 0.12) => gc('rb' + k, () => new RoundedBoxGeometry(w, d, h, 4, r));
export const bright = (k, hex) => gc('bm' + k + hex, () => new THREE.MeshBasicMaterial({color: hex, toneMapped: false}));
const TX = {};
export const canvasTex = (key, size, draw) => {
  if (TX[key]) return TX[key];
  const c = document.createElement('canvas'); c.width = c.height = size; const x = c.getContext('2d'); draw(x, size);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
  return (TX[key] = t);
};
export const rnd = (seed) => { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
// painted-style grass: big soft clumps of light and dark green (the v1 noise read as static)
const grassTex = () => canvasTex('grass2', 512, (x, S) => {
  const r = rnd(4); x.fillStyle = '#7fb24c'; x.fillRect(0, 0, S, S);
  for (let k = 0; k < 90; k++) { const px = r() * S, py = r() * S, rr = 20 + r() * 50; const g = x.createRadialGradient(px, py, 0, px, py, rr);
    const c = ['rgba(98,150,58,0.55)', 'rgba(150,196,92,0.5)', 'rgba(110,165,64,0.5)'][k % 3]; g.addColorStop(0, c); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(px - rr, py - rr, rr * 2, rr * 2); }
  for (let k = 0; k < 700; k++) { const px = r() * S, py = r() * S; x.strokeStyle = 'rgba(70,120,40,0.6)'; x.lineWidth = 2.5; x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + 3, py - 7, px + 1, py - 13); x.stroke(); }
  for (let k = 0; k < 160; k++) { const px = r() * S, py = r() * S; for (let b = -2; b <= 2; b++) { x.strokeStyle = b % 2 ? 'rgba(176,214,104,0.85)' : 'rgba(92,146,52,0.85)'; x.lineWidth = 3; x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + b * 3, py - 8, px + b * 6, py - 18); x.stroke(); } }
  for (let k = 0; k < 40; k++) { const px = r() * S, py = r() * S; x.fillStyle = ['#f4e04d', '#ffffff', '#e86a9a'][k % 3]; x.beginPath(); x.arc(px, py, 3, 0, 7); x.fill(); }
});
const dirtTex = () => canvasTex('dirt', 512, (x, S) => {
  const r = rnd(8); x.fillStyle = '#b48a5c'; x.fillRect(0, 0, S, S);
  for (let k = 0; k < 900; k++) { const px = r() * S, py = r() * S, rr = 2 + r() * 6; x.fillStyle = ['#9c7650', '#c79e6e', '#8a6644'][k % 3]; x.beginPath(); x.ellipse(px, py, rr, rr * 0.7, r() * 3, 0, 7); x.fill(); }
  for (let k = 0; k < 220; k++) { const px = r() * S, py = r() * S, rr = 4 + r() * 9;
    x.fillStyle = 'rgba(70,50,30,0.5)'; x.beginPath(); x.ellipse(px + 2, py + 3, rr, rr * 0.7, 0, 0, 7); x.fill();
    x.fillStyle = ['#c9bfae', '#a59c8c', '#d8cfbd', '#8e8576'][k % 4]; x.beginPath(); x.ellipse(px, py, rr, rr * 0.7, r() * 3, 0, 7); x.fill();
    x.fillStyle = 'rgba(255,255,255,0.45)'; x.beginPath(); x.ellipse(px - rr * 0.3, py - rr * 0.25, rr * 0.35, rr * 0.2, 0, 0, 7); x.fill(); }
  x.strokeStyle = 'rgba(110,80,50,0.55)'; x.lineWidth = 18; [0.3, 0.7].forEach((u) => { x.beginPath(); x.moveTo(u * S, 0); x.lineTo(u * S, S); x.stroke(); });
});
const rustTex = () => canvasTex('rust2', 512, (x, S) => {
  const r = rnd(5); x.fillStyle = '#4c9a92'; x.fillRect(0, 0, S, S);
  for (let k = 0; k < 18; k++) { const px = r() * S, py = r() * S, rr = 12 + r() * 40; const g = x.createRadialGradient(px, py, 0, px, py, rr);
    g.addColorStop(0, 'rgba(160,78,34,0.95)'); g.addColorStop(0.6, 'rgba(180,96,44,0.55)'); g.addColorStop(1, 'rgba(180,96,44,0)'); x.fillStyle = g; x.beginPath(); x.arc(px, py, rr, 0, 7); x.fill(); }
});
const barkTex = () => canvasTex('bark3', 512, (x, S) => {
  const r = rnd(9); x.fillStyle = '#7a5434'; x.fillRect(0, 0, S, S);
  let px = 0; while (px < S) { const w = 14 + r() * 26; const sh = ['#86603c', '#6e4a2c', '#7c5636', '#694428'][Math.floor(r() * 4)];
    x.fillStyle = sh; x.fillRect(px, 0, w, S);
    x.fillStyle = 'rgba(255,220,170,0.18)'; x.fillRect(px + 2, 0, 3, S);
    x.strokeStyle = '#3a2414'; x.lineWidth = 3.5; x.beginPath(); x.moveTo(px, 0); for (let y = 0; y <= S; y += 32) x.lineTo(px + Math.sin(y * 0.05 + px) * 3, y); x.stroke();
    for (let k = 0; k < 4; k++) { x.strokeStyle = 'rgba(60,36,20,0.45)'; x.lineWidth = 1.5; const lx = px + 4 + r() * (w - 8); x.beginPath(); x.moveTo(lx, r() * S); x.lineTo(lx + (r() - 0.5) * 4, r() * S); x.stroke(); }
    px += w; }
  for (let k = 0; k < 5; k++) { const kx = r() * S, ky = r() * S; [16, 11, 6].forEach((rr, q) => { x.strokeStyle = q ? '#4a2e18' : '#3a2414'; x.lineWidth = 3; x.beginPath(); x.ellipse(kx, ky, rr * 0.7, rr * 1.2, 0, 0, 7); x.stroke(); }); x.fillStyle = '#2e1c10'; x.beginPath(); x.ellipse(kx, ky, 3, 5, 0, 0, 7); x.fill(); }
});
const plankTex = () => canvasTex('plank', 512, (x, S) => {
  const r = rnd(12); const n = 6, w = S / n;
  for (let i = 0; i < n; i++) { x.fillStyle = ['#a87a4c', '#94683e', '#b48452', '#8c6038'][i % 4]; x.fillRect(i * w, 0, w, S);
    for (let k = 0; k < 7; k++) { x.strokeStyle = 'rgba(70,44,24,0.4)'; x.lineWidth = 2; const lx = i * w + 6 + r() * (w - 12); x.beginPath(); x.moveTo(lx, 0); x.bezierCurveTo(lx + 6, S * 0.3, lx - 6, S * 0.7, lx + 2, S); x.stroke(); }
    x.fillStyle = 'rgba(255,230,190,0.22)'; x.fillRect(i * w + 3, 0, 4, S);
    x.fillStyle = '#3a2414'; x.fillRect(i * w, 0, 4, S);
    [0.18, 0.8].forEach((u) => { x.fillStyle = '#4a4a4a'; x.beginPath(); x.arc(i * w + w / 2, u * S, 5, 0, 7); x.fill(); });
    const kx = i * w + w * (0.3 + r() * 0.4), ky = r() * S; x.strokeStyle = '#5a3a20'; x.lineWidth = 3; x.beginPath(); x.ellipse(kx, ky, 7, 12, 0, 0, 7); x.stroke(); }
});
const signTex = () => canvasTex('signtx', 256, (x, S) => {
  x.fillStyle = '#efe3c2'; x.fillRect(0, 0, S, S); x.strokeStyle = '#7a2a1e'; x.lineWidth = 8; x.strokeRect(10, 50, S - 20, S - 100);
  x.fillStyle = '#7a2a1e'; x.textAlign = 'center'; x.font = 'bold 50px Arial Black'; x.fillText('PRIVATE', S / 2, S / 2 - 2); x.font = 'bold 40px Arial'; x.fillText('FIELD', S / 2, S / 2 + 44);
});
const strawTex = () => canvasTex('straw', 256, (x, S) => {
  const r = rnd(3); x.fillStyle = '#e2b24a'; x.fillRect(0, 0, S, S);
  x.strokeStyle = 'rgba(150,100,30,0.6)'; x.lineWidth = 2; for (let k = 0; k < 300; k++) { const px = r() * S, py = r() * S; x.beginPath(); x.moveTo(px, py); x.lineTo(px + (r() - 0.5) * 20, py + 6); x.stroke(); }
});
const barnTex = () => canvasTex('barn', 256, (x, S) => {
  x.fillStyle = '#b8352c'; x.fillRect(0, 0, S, S); x.strokeStyle = '#8a2420'; x.lineWidth = 4; for (let i = 0; i < 12; i++) { x.beginPath(); x.moveTo(i * S / 12, 0); x.lineTo(i * S / 12, S); x.stroke(); }
});

// ------------------------------------------------------------------ the stylised storm sky and lit clouds
export const STORM_LIGHT = {dir: [0.75, -0.5, 0.35], key: '#ffb27a', keyI: 1.05, amb: '#7a86d0', ambI: 0.66};
export const FLASH_LIGHT = {dir: [0.1, -0.3, 0.95], key: '#eef4ff', keyI: 1.5, amb: '#d6e2ff', ambI: 1.05};
export const XRAY_LIGHT = {dir: [0.5, -0.6, 0.6], key: '#a9c4ff', keyI: 0.9, amb: '#55629c', ambI: 0.6};
export const StormSky = ({flash = 0, storm = 1}) => {
  const m = gc('stormsky', () => new THREE.ShaderMaterial({side: THREE.BackSide, depthWrite: false, uniforms: {flash: {value: 0}, storm: {value: 1}},
    vertexShader: 'varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `uniform float flash; uniform float storm; varying vec3 p; void main(){
      float h = p.y;
      vec3 top = mix(vec3(0.30, 0.50, 0.82), vec3(0.14, 0.12, 0.30), storm), mid = mix(vec3(0.62, 0.76, 0.94), vec3(0.42, 0.28, 0.50), storm),
           band = mix(vec3(1.0, 0.82, 0.62), vec3(1.0, 0.58, 0.32), storm), low = mix(vec3(0.78, 0.74, 0.70), vec3(0.55, 0.36, 0.40), storm);
      vec3 c = h > 0.25 ? mix(mid, top, smoothstep(0.25, 0.75, h)) : (h > 0.05 ? mix(band, mid, smoothstep(0.05, 0.25, h)) : mix(low, band, smoothstep(-0.05, 0.05, h)));
      c = mix(c, vec3(0.92, 0.95, 1.0), flash);
      gl_FragColor = vec4(c, 1.0);
#include <colorspace_fragment>
}`}));
  m.uniforms.flash.value = flash; m.uniforms.storm.value = storm;
  return <mesh material={m}><sphereGeometry args={[400, 32, 16]} /></mesh>;
};
const mixHex = (a, b, u) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), u).getHexString();
export const Clouds = ({storm = 1}) => {
  const q = Math.round(Math.max(0, Math.min(1, storm)) * 10) / 10;
  const r = rnd(17); const items = [];
  for (let k = 0; k < 18; k++) { const a = (k / 18) * Math.PI * 1.4 + 0.5, R = 70 + r() * 40; items.push([Math.cos(a) * R, Math.sin(a) * R + 40, 30 + r() * 14, 7 + r() * 8]); }
  const lobes = [[0, 0, 0.2, 1.3, 0], [1.2, 0.2, 0.05, 1.0, 0], [-1.2, -0.1, 0.0, 1.0, 0], [0.4, 0.3, 0.7, 0.95, 0], [-0.5, 0.1, 0.55, 0.85, 0],
                 [0.2, -0.2, -0.45, 1.05, 1], [1.0, -0.1, -0.4, 0.8, 1], [-1.0, -0.15, -0.42, 0.8, 1]];
  return (<group>{items.map(([x, y, z, s], i) => (
    <group key={i} position={[x, y, z]} scale={[s, s * 0.7, s * 0.45]}>
      {lobes.map(([cx, cy, cz, cr, under], j) => (
        <mesh key={j} position={[cx, cy, cz]} material={under ? pm('cldU' + q, mixHex('#c9c5d0', '#8c8998', q), {tint: 0.3}) : (j === 3 || j === 4) ? pm('cldT' + q, mixHex('#f6f4f8', '#b6b3c0', q), {tint: 0.35}) : pm('cldM' + q, mixHex('#e6e3ec', '#a19eac', q), {tint: 0.35})}><sphereGeometry args={[cr, 18, 12]} /></mesh>))}
    </group>))}</group>);
};


// ------------------------------------------------------------------ cast shadows (sun follows the shot, low and warm)
export const ShadowRig = ({at = [0, 0, 0], dir = [0.75, -0.5, 0.35], size = 12, opacity = 0.38}) => {
  const tgt = useMemo(() => new THREE.Object3D(), []);
  // every solid toon mesh near the ground casts (people too); not the sky, clouds, rain, glass, glows or ink shells
  const {scene} = useThree();
  useLayoutEffect(() => { const v = new THREE.Vector3(); scene.traverse((o) => { if (!o.isMesh) return; const m = o.material;
    const solid = m && m.isShaderMaterial && m.side !== THREE.BackSide && !m.transparent && m.uniforms && m.uniforms.keyDir;
    o.getWorldPosition(v); o.castShadow = !!solid && v.y < 15; }); });
  const n = Math.hypot(...dir); const pos = [at[0] + dir[0] / n * 30, at[1] + dir[1] / n * 30, Math.max(at[2] + dir[2] / n * 30, 6)];
  const mat = gc('shadowcatch', () => new THREE.ShadowMaterial({color: '#24183e', transparent: true, depthWrite: false}));
  mat.opacity = opacity;
  return (<group>
    <primitive object={tgt} position={at} />
    <directionalLight castShadow position={pos} target={tgt} intensity={1}
      shadow-mapSize-width={4096} shadow-mapSize-height={4096} shadow-bias={-0.0004} shadow-normalBias={0.02}
      shadow-camera-left={-size} shadow-camera-right={size} shadow-camera-top={size} shadow-camera-bottom={-size} shadow-camera-near={1} shadow-camera-far={80} />
    <mesh position={[at[0], at[1], 0.02]} material={mat} receiveShadow renderOrder={2}><planeGeometry args={[size * 3, size * 3]} /></mesh>
  </group>);
};

// ------------------------------------------------------------------ the dressed field
export const TREE = [-9.0, 11.0];
export const CAR = [6.0, 8.0];
const GrassClump = ({pos, s = 1, seed = 1}) => {
  const r = rnd(seed); const cols = ['#5e9a3a', '#78b44a', '#4f8a32'];
  return (<group position={pos} scale={[s, s, s]}>{Array.from({length: 7}).map((_, i) => {
    const a = r() * 6.28, rr = r() * 0.18, h = 0.35 + r() * 0.35;
    return <mesh key={i} position={[Math.cos(a) * rr, Math.sin(a) * rr, h / 2]} rotation={[(r() - 0.5) * 0.5, (r() - 0.5) * 0.5, 0]} material={pm('blade' + (i % 3), cols[i % 3], {tint: 0.45})}>
      <coneGeometry args={[0.045, h, 4]} /></mesh>;
  })}</group>);
};
const Flower = ({pos, col}) => (<group position={pos}>
  <mesh position={[0, 0, 0.16]} material={pm('stem', '#4f8a32')}><cylinderGeometry args={[0.008, 0.008, 0.32, 5]} /></mesh>
  <mesh position={[0, 0, 0.34]} material={pm('petal' + col, col, {tint: 0.4})}><sphereGeometry args={[0.045, 10, 8]} /></mesh>
</group>);
const Haystack = ({pos, s = 1}) => (<group position={pos} scale={[s, s, s]}>
  <Inked geo={gc('hay', () => sphereZ(1.2, 1, 1, 0.9))} mat={pm('straw', '#ffffff', {tex: strawTex(), rep: [3, 3], tint: 0.45})} position={[0, 0, 0.6]} t={0.03} />
</group>);
const Barn = ({pos}) => (<group position={pos}>
  <Inked geo={gc('barnbody', () => new THREE.BoxGeometry(8, 6, 5))} mat={pm('barnw', '#ffffff', {tex: barnTex(), rep: [2, 1], tint: 0.45})} position={[0, 0, 2.5]} t={0.06} />
  <Inked geo={gc('barnroof', () => { const g = new THREE.CylinderGeometry(4.6, 4.6, 6.4, 3, 1); g.rotateX(Math.PI / 2); g.rotateY(Math.PI / 2); g.scale(1, 1, 0.55); return g; })} mat={pm('barnroof', '#5a4038')} position={[0, 0, 5.2]} t={0.06} />
  <mesh position={[0, -3.02, 1.6]} material={pm('barntrim', '#f4ecd6')}><boxGeometry args={[2.4, 0.05, 3.2]} /></mesh>
</group>);
const Windmill = ({pos, t = 0}) => (<group position={pos}>
  <Inked geo={gc('wmtower', () => cylZ(0.7, 10, 6, 0.3))} mat={pm('wmtower', '#c9c2b2')} position={[0, 0, 5]} t={0.05} />
  <group position={[0, -0.6, 10]} rotation={[0, t * 0.8, 0]}>
    {[0, 1, 2, 3].map((k) => <Inked key={k} geo={gc('wmblade', () => new THREE.BoxGeometry(0.5, 0.06, 4))} mat={pm('wmblade', '#efe6d0')} position={[Math.sin(k * Math.PI / 2) * 2, 0, Math.cos(k * Math.PI / 2) * 2]} rotation={[0, k * Math.PI / 2, 0]} t={0.03} />)}
  </group>
</group>);
export const Tree = ({pos = TREE, hit = 0}) => {
  const canopy = hit > 0.5 ? '#5a6044' : '#4c8a3a';
  return (<group position={[pos[0], pos[1], 0]}>
    <Inked geo={gc('trunk2', () => cylZ(0.75, 5.4, 18, 0.42))} mat={pm('bark3', '#ffffff', {tex: barkTex(), rep: [2, 2], tint: 0.4})} position={[0, 0, 2.7]} t={0.05} />
    {[0, 1, 2, 3].map((k) => <Inked key={'r' + k} geo={gc('root2', () => { const g = new THREE.ConeGeometry(0.26, 1.3, 8); g.rotateZ(Math.PI / 2); return g; })} mat={pm('bark3r', '#ffffff', {tex: barkTex(), rep: [1, 1], tint: 0.4})} position={[Math.cos(k * 1.7) * 0.95, Math.sin(k * 1.7) * 0.95, 0.1]} rotation={[0, 0, k * 1.7]} t={0.02} />)}
    {[[-1.3, 0.2, 4.9, 0.7], [1.4, -0.1, 5.1, -0.75], [0.2, 0.9, 5.3, 0.3]].map(([x, y, z, a], i) => (
      <Inked key={i} geo={gc('branch2', () => cylZ(0.2, 3.0, 8, 0.09))} mat={pm('barkd2', '#58402a')} position={[x * 0.6, y, z]} rotation={[a * 0.4, a, 0]} t={0.02} />))}
    {[[0, 0, 7.6, 3.3], [-2.4, 0.3, 6.6, 2.4], [2.5, -0.2, 6.8, 2.5], [0.7, 0.9, 8.9, 2.2], [-1.1, -0.9, 8.3, 2.0], [1.6, 1.0, 7.3, 1.8], [-1.6, 1.2, 7.6, 1.7]].map(([x, y, z, r], i) => (
      <Inked key={'c' + i} geo={gc('can2' + r, () => sphereZ(r, 1, 1, 0.82))} mat={pm('canopy' + canopy, canopy, {tint: 0.5})} position={[x, y, z]} t={0.05} />))}
    {hit > 0.5 && <Puffs at={[0, 0, 9.2]} t={0} n={3} s={2.2} />}
  </group>);
};
const PlankFence = ({pos}) => (<group position={pos}>
  {[-3.6, -1.2, 1.2].map((x, i) => <Inked key={'pf' + i} geo={gc('pfence', () => new THREE.BoxGeometry(2.3, 0.1, 1.5))} mat={pm('plank', '#ffffff', {tex: plankTex(), rep: [1, 1], tint: 0.45})} position={[x, 0, 0.8 - (i === 3 ? 0.12 : 0)]} rotation={[0, i === 3 ? d2r(-6) : 0, 0]} t={0.02} />)}
  {[-4.8, -2.4, 0, 2.4].map((x, i) => <Inked key={'pp' + i} geo={gc('ppost', () => new THREE.BoxGeometry(0.16, 0.16, 1.8))} mat={pm('ppost', '#6e4a2c')} position={[x, -0.08, 0.9]} t={0.015} />)}
  <group position={[-1.6, -0.1, 1.05]} rotation={[0, d2r(4), 0]}>
    <Inked geo={gc('sign', () => new THREE.BoxGeometry(0.9, 0.04, 0.42))} mat={pm('signb', '#efe3c2')} t={0.012} />
    <mesh position={[0, -0.03, 0]} rotation={[Math.PI / 2, 0, 0]} material={gc('signm', () => new THREE.MeshBasicMaterial({map: signTex()}))}><planeGeometry args={[0.86, 0.4]} /></mesh>
  </group>
</group>);
export const Field = ({t = 0, treeHit = 0, near = []}) => {
  const r = rnd(29);
  const clumps = Array.from({length: 90}).map((_, i) => [(r() - 0.5) * 40, (r() - 0.5) * 34 + 6, 0.6 + r() * 0.9, i]);
  const flowers = Array.from({length: 70}).map((_, i) => [(r() - 0.5) * 36, (r() - 0.5) * 30 + 6, ['#f4e04d', '#ffffff', '#e86a9a', '#f29a3a'][i % 4]]);
  return (<group>
    <mesh material={pm('grass2', '#ffffff', {tex: grassTex(), rep: [70, 70], tint: 0.45})} position={[0, 0, -0.01]}><planeGeometry args={[400, 400]} /></mesh>
    {/* the dirt road: from behind the camera, past the car, away to the barn */}
    <mesh material={pm('dirt', '#ffffff', {tex: dirtTex(), rep: [1, 18], tint: 0.45})} position={[4.0, 10, 0.005]} rotation={[0, 0, d2r(-8)]}><planeGeometry args={[3.2, 90]} /></mesh>
    {[[2.6, 2.0, 1.1], [4.9, 13, 0.8], [3.2, -6, 0.9]].map(([x, y, s], i) => <mesh key={'pd' + i} position={[x, y, 0.012]} scale={[s * 1.4, s, 1]} material={pm('puddle', '#9fb0d8', {tint: 0.25})}><circleGeometry args={[0.8, 24]} /></mesh>)}
    {[[-60, 120, 30, 9], [40, 140, 40, 12], [100, 90, 26, 8], [-120, 70, 34, 10]].map(([x, y, rr, h], i) => (
      <mesh key={'h' + i} position={[x, y, 0]} scale={[1, 0.6, h / rr]} material={pm('hill2', '#4d7a48', {tint: 0.5})}><sphereGeometry args={[rr, 24, 12]} /></mesh>))}
    <Barn pos={[26, 58, 0]} /><Windmill pos={[-30, 66, 0]} t={t} />
    <Haystack pos={[14, 30, 0]} /><Haystack pos={[18, 34, 0]} s={0.8} /><Haystack pos={[-18, 38, 0]} s={1.1} />
    <Tree hit={treeHit} />
    {[[-3, -4, 0.5], [9.5, 3, 0.35], [-12, 4, 0.6], [11, 15, 0.45]].map(([x, y, s], i) => (
      <Inked key={'rk' + i} geo={gc('rock2', () => sphereZ(1, 1, 0.8, 0.55))} mat={pm('rock2', '#9c968c')} position={[x, y, s * 0.3]} scale={[s, s, s]} t={0.03} />))}
    {Array.from({length: 11}).map((_, i) => <Inked key={'fp' + i} geo={gc('fpost2', () => cylZ(0.07, 1.3, 8))} mat={pm('post2', '#7a5634')} position={[-18 + i * 4, 21, 0.65]} t={0.012} />)}
    {[0.6, 1.05].map((z, i) => <Inked key={'fr' + i} geo={gc('frail2', () => cylZ(0.045, 40, 6))} mat={pm('post2', '#7a5634')} position={[2, 21, z]} rotation={[0, Math.PI / 2, 0]} t={0.008} />)}
    <PlankFence pos={[0, 2.6, 0]} />
    {clumps.map(([x, y, s, i]) => <GrassClump key={'g' + i} pos={[x, y, 0]} s={s} seed={i + 3} />)}
    {flowers.map(([x, y, c], i) => <Flower key={'f' + i} pos={[x, y, 0]} col={c} />)}
    {near.map(([x, y, s], i) => <GrassClump key={'n' + i} pos={[x, y, 0]} s={s} seed={i + 101} />)}
  </group>);
};
// the camera position (Blender coords), set by the shot file each frame, so no drop falls right in front of the lens
export const rainCam = {p: null};
export const Rain = ({t, center = [0, 0, 0], n = 380, area = 26}) => {
  const r = rnd(33);
  return (<group position={center}>{Array.from({length: n}).map((_, i) => {
    const x = (r() - 0.5) * area, y = (r() - 0.5) * area, z0 = r() * 14; const z = ((z0 - t * 16) % 14 + 14) % 14;
    const c = rainCam.p; if (c && Math.hypot(center[0] + x - c[0], center[1] + y - c[1]) < 3.5) return null;
    return <mesh key={i} position={[x, y, z]} rotation={[0.15, 0, 0]} material={bright('rain2', '#d7e2f5')}><boxGeometry args={[0.014, 0.014, 0.6]} /></mesh>;
  })}</group>);
};

// ------------------------------------------------------------------ bold lightning: thick core, glow, side branches
const boltGeo = (key, to, seed) => gc('bolt2' + key, () => {
  const r = rnd(seed); const top = [to[0] + 6, to[1] + 14, 46]; const pts = [];
  for (let i = 0; i <= 16; i++) { const u = i / 16; pts.push(new THREE.Vector3(lerp(top[0], to[0], u) + (i && i < 16 ? (r() - 0.5) * 2.8 : 0), lerp(top[1], to[1], u) + (i && i < 16 ? (r() - 0.5) * 2.8 : 0), lerp(top[2], to[2], u))); }
  const main = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.05);
  const branches = [4, 8, 11].map((k) => { const p0 = pts[k]; const bp = [p0]; for (let j = 1; j <= 4; j++) bp.push(new THREE.Vector3(p0.x + j * (r() - 0.3) * 1.6, p0.y + j * (r() - 0.5) * 1.6, p0.z - j * 2.0)); return new THREE.CatmullRomCurve3(bp); });
  return {core: new THREE.TubeGeometry(main, 160, 0.16, 6), glow: new THREE.TubeGeometry(main, 160, 0.6, 8),
          bcore: branches.map((b) => new THREE.TubeGeometry(b, 40, 0.07, 5)), bglow: branches.map((b) => new THREE.TubeGeometry(b, 40, 0.3, 6))};
});
export const Bolt = ({to, seed = 3, on = 1}) => {
  if (on <= 0.01) return null; const g = boltGeo(to.join() + seed, to, seed);
  const glowM = gc('boltglow', () => new THREE.MeshBasicMaterial({color: '#a8c8ff', transparent: true, opacity: 0.5, toneMapped: false, depthWrite: false}));
  return (<group>
    <mesh geometry={g.core} material={bright('boltcore2', '#ffffff')} /><mesh geometry={g.glow} material={glowM} />
    {g.bcore.map((b, i) => <mesh key={i} geometry={b} material={bright('boltcore2', '#ffffff')} />)}
    {g.bglow.map((b, i) => <mesh key={'g' + i} geometry={b} material={glowM} />)}
    <mesh position={to}><sphereGeometry args={[0.5, 16, 12]} /><meshBasicMaterial color={'#ffffff'} transparent opacity={0.8} toneMapped={false} /></mesh>
  </group>);
};
export const Sparks = ({at, t, n = 14, seed = 5}) => {
  const r = rnd(seed);
  return (<group position={at}>{Array.from({length: n}).map((_, i) => {
    const a = r() * 6.28, up = 0.5 + r(), sp = 1.5 + r() * 2.5; const x = Math.cos(a) * sp * t, y = Math.sin(a) * sp * t, z = up * sp * t - 4.9 * t * t;
    return <mesh key={i} position={[x, y, z]} material={bright('sparkc', '#fff2b0')}><sphereGeometry args={[0.025, 6, 5]} /></mesh>;
  })}</group>);
};
export const Puffs = ({at, t, n = 4, s = 1}) => (<group position={at}>{Array.from({length: n}).map((_, k) => {
  const u = ((t * 0.45 + k / n) % 1); const sc = (0.16 + 0.22 * u) * s;
  return <group key={k} position={[0.18 * Math.sin(k * 2.1) * s, 0.1 * Math.cos(k) * s, u * 1.4 * s]} scale={[sc, sc, sc]}>
    {[[0, 0, 0, 1], [0.8, 0.1, -0.2, 0.75], [-0.8, -0.1, -0.15, 0.72], [0.1, 0.2, 0.7, 0.7]].map(([x, y, z, r], q) => (
      <Inked key={q} geo={gc('puffL', () => new THREE.SphereGeometry(1, 16, 12))} mat={pm('puff3', '#f6f3f8', {tint: 0.3})} position={[x, y, z]} scale={[r, r, r]} t={0.08} />))}
  </group>;
})}</group>);

// side-view shapes (x along the car, z up): extruded across the car (y), or flat glass
const xzShape = (pts) => { const sh = new THREE.Shape(); pts.forEach(([x, z], i) => (i ? sh.lineTo(x, z) : sh.moveTo(x, z))); sh.closePath(); return sh; };
const extrXZ = (k, pts, depth, bevel = 0.015) => gc('ex' + k, () => { const g = new THREE.ExtrudeGeometry(xzShape(pts), {depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2}); g.rotateX(Math.PI / 2); g.translate(0, depth / 2, 0); return g; });
const winGeo = (k, pts) => gc('win' + k, () => { const g = new THREE.ShapeGeometry(xzShape(pts)); g.rotateX(Math.PI / 2); return g; });
const frameGeo = (k, pts) => gc('wfr' + k, () => { const sh = xzShape(pts); const inner = pts.map(([x, z]) => [x, z]); const cx = inner.reduce((a, p) => a + p[0], 0) / inner.length, cz = inner.reduce((a, p) => a + p[1], 0) / inner.length;
  sh.holes.push(new THREE.Path(inner.map(([x, z]) => new THREE.Vector2(cx + (x - cx) * 0.9, cz + (z - cz) * 0.86)))); const g = new THREE.ExtrudeGeometry(sh, {depth: 0.03, bevelEnabled: false}); g.rotateX(Math.PI / 2); return g; });
// a raked glass pane from bottom edge (x0, z0) to top edge (x1, z1), w wide across the car
const rakeGeo = (k, a, b, w) => gc('rk' + k, () => { const g = new THREE.BufferGeometry(); const h = w / 2;
  g.setAttribute('position', new THREE.Float32BufferAttribute([a[0], -h, a[1], a[0], h, a[1], b[0], h, b[1], b[0], -h, b[1]], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.computeVertexNormals(); return g; });
// the crowned roof: a curved band in side view, extruded across the car with round bevelled edges
const roofGeo = () => gc('roof3', () => { const sh = new THREE.Shape(); sh.moveTo(0.6, 1.74); sh.quadraticCurveTo(-0.15, 1.9, -0.96, 1.76); sh.lineTo(-0.9, 1.7); sh.quadraticCurveTo(-0.15, 1.82, 0.54, 1.68); sh.closePath();
  const g = new THREE.ExtrudeGeometry(sh, {depth: 1.34, bevelEnabled: true, bevelThickness: 0.1, bevelSize: 0.06, bevelSegments: 5, curveSegments: 16}); g.rotateX(Math.PI / 2); g.translate(0, 0.67, 0); return g; });

// ------------------------------------------------------------------ the 1950s sedan (rounded; hollow so we can see inside and X-ray it)
// local: front +x, the driver's (left) side -y. cut = leave out the near (-y) side panels and glass for inside shots
export const Car = ({pos = CAR, rot = 0, door = 0, rear = 0, flat = 0, radio = 1, spark = 0, lights = 1, xray = 0, children, cut = false}) => {
  // one clean blue paint in EVERY shot, the X-ray too (user, 23 Nov 2026: a colour change reads as a different car; no rust needed)
  const paint = pm('carBlue2', '#62b6cc', {tint: 0.45});
  const cream = pm('cream', '#f1e6c8');
  const chrome = pm('chrome2', '#dcdcd4', {tint: 0.25});
  const dark = pm('dark2', '#23232a');
  const seat = pm('seat2', '#8a3e24');
  const glass = gc('glass2', () => new THREE.MeshBasicMaterial({color: '#3b5a7a', transparent: true, opacity: 0.62, depthWrite: false, side: THREE.DoubleSide}));
  const doorPanel = (k) => (<group>
    <Inked geo={rbox('door2', 0.98, 0.12, 0.58, 0.06)} mat={paint} position={[-0.49, 0, 0.82]} t={0.02} />
    <mesh position={[-0.2, -0.07, 0.95]} material={chrome}><boxGeometry args={[0.14, 0.02, 0.03]} /></mesh>
    <mesh position={[-0.49, -0.062, 0.98]} rotation={[0, 0, Math.PI / 2]} material={chrome}><cylinderGeometry args={[0.018, 0.018, 0.94, 6]} /></mesh>
    {!cut && <mesh geometry={k === 0 ? winGeo('wf', [[-0.03, 1.14], [-0.44, 1.74], [-1.0, 1.75], [-1.0, 1.14]]) : winGeo('wr', [[-0.1, 1.14], [-0.1, 1.75], [-0.56, 1.77], [-0.86, 1.14]])} position={[0, -0.02, 0]} material={glass} />}
    {!cut && <Inked geo={k === 0 ? frameGeo('ff', [[-0.03, 1.12], [-0.44, 1.76], [-1.0, 1.77], [-1.0, 1.12]]) : frameGeo('fr', [[-0.1, 1.12], [-0.1, 1.77], [-0.56, 1.79], [-0.86, 1.12]])} mat={paint} position={[0, -0.03, 0]} t={0.006} />}
  </group>);
  return (
    <group position={[pos[0], pos[1], 0]} rotation={[0, 0, d2r(rot)]}>
      <Inked geo={rbox('floor2', 3.9, 1.72, 0.24, 0.1)} mat={paint} position={[0, 0, 0.46]} t={0.025} />
      <Inked geo={rbox('hood2', 1.2, 1.72, 0.62, 0.3)} mat={paint} position={[1.42, 0, 0.82]} t={0.03} />
      <Inked geo={rbox('trunk2', 1.02, 1.72, 0.6, 0.28)} mat={paint} position={[-1.48, 0, 0.8]} t={0.03} />
      <Inked geo={rbox('side2', 1.95, 0.12, 0.58, 0.06)} mat={paint} position={[0, 0.82, 0.82]} t={0.02} />
      {!cut && <group position={[0.92, -0.82, 0]} rotation={[0, 0, d2r(75 * door)]}>{doorPanel(0)}</group>}
      {!cut && <group position={[-0.06, -0.82, 0]} rotation={[0, 0, d2r(75 * rear)]}>{doorPanel(1)}</group>}
      {/* round fenders bulging over the wheels */}
      {[[1.3, 0.86], [1.3, -0.86], [-1.3, 0.86], [-1.3, -0.86]].map(([x, y], i) => (
        <Inked key={'fd' + i} geo={gc('fender4', () => new THREE.CylinderGeometry(0.47, 0.47, 0.26, 28, 1, false, -Math.PI / 2, Math.PI))} mat={paint} position={[x, y * 0.965, 0.56]} t={0.02} />))}
      {/* cabin: cream domed roof on slanted pillars, tinted glass */}
      <Inked geo={roofGeo()} mat={cream} t={0.025} />
      {(cut ? [0.74] : [0.74, -0.74]).map((y, i) => (<group key={'pil' + i}>
        <Inked geo={extrXZ('apil', [[0.98, 1.1], [0.9, 1.1], [0.46, 1.76], [0.56, 1.78]], 0.07)} mat={cream} position={[0, y, 0]} t={0.01} />
        <Inked geo={extrXZ('bpil', [[-0.06, 1.1], [-0.14, 1.1], [-0.14, 1.77], [-0.06, 1.77]], 0.07)} mat={cream} position={[0, y, 0]} t={0.01} />
        <Inked geo={extrXZ('cpil', [[-0.95, 1.1], [-1.34, 1.1], [-0.9, 1.8], [-0.6, 1.8]], 0.07)} mat={cream} position={[0, y, 0]} t={0.012} />
      </group>))}
      <mesh geometry={rakeGeo('wind', [0.94, 1.12], [0.5, 1.77], 1.46)} material={glass} />
      <mesh geometry={rakeGeo('rearw', [-1.3, 1.12], [-0.88, 1.79], 1.46)} material={glass} />
      {[0.92, -0.92].map((y, i) => <mesh key={'hl' + i} geometry={rakeGeo('windhl', [0.84, 1.3], [0.66, 1.57], 0.06)} position={[0.01, y * 0.25, 0]} material={bright('glint', '#e8f6ff')} />)}
      <mesh geometry={winGeo('wfar', [[0.89, 1.14], [0.48, 1.74], [-0.62, 1.77], [-0.98, 1.14]])} position={[0, 0.8, 0]} material={glass} />
      {/* chrome trim, bumpers, oval grille, round headlights, hood ornament */}
      <mesh position={[0.1, 0.875, 0.98]} rotation={[0, 0, Math.PI / 2]} material={chrome}><cylinderGeometry args={[0.018, 0.018, 3.4, 6]} /></mesh>
      {[[1.42, 1.0], [-1.47, 0.86]].map(([x, l], i) => <mesh key={'trn' + i} position={[x, -0.875, 0.98]} rotation={[0, 0, Math.PI / 2]} material={chrome}><cylinderGeometry args={[0.018, 0.018, l, 6]} /></mesh>)}
      {[2.05, -2.02].map((x, i) => <Inked key={'bp' + i} geo={rbox('bump2', 0.2, 1.86, 0.2, 0.09)} mat={chrome} position={[x, 0, 0.5]} t={0.015} />)}
      <Inked geo={rbox('grille2', 0.08, 0.86, 0.3, 0.13)} mat={dark} position={[2.0, 0, 0.8]} t={0.01} />
      {[-0.28, -0.14, 0, 0.14, 0.28].map((y, i) => <mesh key={'gb' + i} position={[2.05, y, 0.8]} material={chrome}><boxGeometry args={[0.02, 0.03, 0.26]} /></mesh>)}
      {[0.58, -0.58].map((y, i) => (<group key={'hl' + i} position={[1.98, y, 0.92]}>
        <mesh material={lights > 1.5 ? bright('lampFlash', '#ffffff') : lights > 0.5 ? bright('lamp2', '#fff3c4') : pm('lampDead', '#3b414d', {tint: 0.3})} scale={lights > 1.5 ? 1.15 : 1}><sphereGeometry args={[0.13, 16, 12]} /></mesh>
        {lights > 1.5 && <mesh material={gc('lampGlow', () => new THREE.MeshBasicMaterial({color: '#dfeaff', transparent: true, opacity: 0.55, toneMapped: false, depthWrite: false}))}><sphereGeometry args={[0.42, 16, 12]} /></mesh>}
        {lights < 0.5 && <mesh position={[0.11, 0, 0.02]} rotation={[0, Math.PI / 2, 0.6]} material={inkBasic}><boxGeometry args={[0.012, 0.2, 0.006]} /></mesh>}
        <mesh rotation={[0, Math.PI / 2, 0]} material={chrome}><torusGeometry args={[0.13, 0.025, 8, 20]} /></mesh>
      </group>))}
      <mesh position={[1.95, 0, 1.15]} material={chrome}><coneGeometry args={[0.04, 0.16, 6]} /></mesh>
      {/* inside: dashboard, radio, steering wheel, gauges, seats */}
      <Inked geo={rbox('dash2', 0.25, 1.5, 0.28, 0.06)} mat={dark} position={[0.75, 0, 1.0]} t={0.01} />
      <Inked geo={rbox('radio2', 0.06, 0.34, 0.16, 0.02)} mat={pm('radiobox2', '#b98a4e')} position={[0.6, 0.12, 1.06]} t={0.006} />
      <mesh position={[0.566, 0.08, 1.07]} rotation={[0, d2r(-90), 0]} material={radio > 0.5 ? bright('radioOn2', '#ffb347') : pm('radioOff2', '#4a3e34')}><planeGeometry args={[0.08, 0.2]} /></mesh>
      {[0.24, 0.3].map((y, i) => <mesh key={'kn' + i} position={[0.565, y, 1.06]} rotation={[0, 0, Math.PI / 2]} material={pm('knob2', '#e8e0c8')}><cylinderGeometry args={[0.022, 0.022, 0.02, 12]} /></mesh>)}
      {[-0.42, -0.24].map((y, i) => <mesh key={'gg' + i} position={[0.615, y, 1.12]} rotation={[0, d2r(-90), 0]} material={bright('gauge', '#f6eed8')}><circleGeometry args={[0.05, 16]} /></mesh>)}
      <group position={[0.42, -0.35, 1.12]} rotation={[0, d2r(-60), 0]}>
        <mesh material={dark}><torusGeometry args={[0.17, 0.018, 8, 28]} /></mesh>
        <mesh position={[0, 0, -0.1]} material={dark}><cylinderGeometry args={[0.02, 0.02, 0.2, 6]} /></mesh>
      </group>
      {[[-0.25, -0.6], [-1.12, -1.45]].map(([b, k], i) => (<group key={'st' + i}>
        <Inked geo={rbox('seatbase2', 0.55, 1.4, 0.16, 0.06)} mat={seat} position={[b, 0, 0.64]} t={0.012} />
        <Inked geo={rbox('seatback2', 0.14, 1.4, 0.62, 0.06)} mat={seat} position={[k, 0, 1.0]} rotation={[0, d2r(-10), 0]} t={0.012} />
      </group>))}
      {/* wheels: bald black tyres with white walls and chrome hubcaps */}
      {[[1.3, 0.82], [1.3, -0.82], [-1.3, 0.82], [-1.3, -0.82]].map(([x, y], i) => (
        <group key={'wh' + i} position={[x, y, 0.38 - (i === 1 ? 0.12 * flat : 0)]} scale={[1, 1, i === 1 ? 1 - 0.32 * flat : 1]}>
          <Inked geo={gc('tyre2', () => new THREE.CylinderGeometry(0.38, 0.38, 0.26, 32))} mat={pm('tyre2', '#1d1d20')} t={0.018} />
          <mesh position={[0, y > 0 ? 0.132 : -0.132, 0]} rotation={[Math.PI / 2, 0, 0]} material={pm('wall', '#f2efe6')}><ringGeometry args={[0.2, 0.3, 28]} /></mesh>
          <mesh position={[0, y > 0 ? 0.136 : -0.136, 0]} material={chrome}><cylinderGeometry args={[0.17, 0.17, 0.02, 20]} /></mesh>
        </group>))}
      {spark > 0.01 && <group position={[-0.15, 0, 1.98]}>
        <mesh material={bright('spark2', '#e6f1ff')}><sphereGeometry args={[0.06, 10, 8]} /></mesh>
        {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => <mesh key={k} position={[0.12 * Math.cos(k * 1.3 + spark * 9), 0.12 * Math.sin(k * 2.1 + spark * 7), 0.05 * Math.abs(Math.sin(k + spark * 11))]} rotation={[k, k * 0.7, spark * 5]} material={bright('spark2', '#e6f1ff')}><boxGeometry args={[0.014, 0.014, 0.24]} /></mesh>)}
      </group>}
      {children}
    </group>
  );
};
const CURRENT = [[[-0.1, 0, 1.85], [0.84, 0.74, 1.72], [0.84, 0.84, 1.0], [1.3, 0.9, 0.6], [1.3, 0.9, 0.02], [2.4, 1.5, 0.0]],
                 [[-0.1, 0, 1.85], [-1.05, -0.74, 1.72], [-1.05, -0.84, 1.0], [-1.3, -0.9, 0.6], [-1.3, -0.9, 0.02], [-2.5, -1.6, 0.0]],
                 [[-0.1, 0, 1.85], [0.84, -0.74, 1.72], [0.84, -0.84, 1.0], [1.3, -0.9, 0.6], [1.3, -0.95, 0.02], [2.4, -1.8, 0.0]],
                 [[-0.1, 0, 1.85], [-1.05, 0.74, 1.72], [-1.05, 0.84, 1.0], [-1.3, 0.9, 0.6], [-1.35, 0.95, 0.02], [-2.6, 1.7, 0.0]]];
export const Current = ({t}) => (<group>{CURRENT.map((path, i) => {
  const c = gc('cur2' + i, () => new THREE.CatmullRomCurve3(path.map((p) => new THREE.Vector3(...p))));
  const g = gc('curtube2' + i, () => new THREE.TubeGeometry(c, 70, 0.04, 6));
  return (<group key={i}>
    <mesh geometry={g}><meshBasicMaterial color={'#fff3a0'} transparent opacity={0.9} toneMapped={false} depthWrite={false} /></mesh>
    {[0, 1, 2, 3, 4].map((k) => { const u = ((t * 0.8 + k / 5 + i * 0.07) % 1); const p = c.getPointAt(u); return <mesh key={k} position={p.toArray()} material={bright('pulse3', '#fffbe0')}><sphereGeometry args={[0.09, 10, 8]} /></mesh>; })}
  </group>);
})}</group>);
