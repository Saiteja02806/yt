// @ts-nocheck
// Episode 10 Short (Hidden Hands view experiment, 23 Nov 2026): "Why lightning can't hurt you in a car".
// Script v4 written the Ricks way; voice voiced the Ricks way (one take, 222 wpm). Built with the Episode 9
// Three.js Ricks kit (toon shading tinted by the light, ink hulls, GPU ink edges). Blender coords: z up, front -y.
import * as THREE from 'three';
import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {EffectComposer, Bloom, Vignette} from '@react-three/postprocessing';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {toon, Inked, cylZ, sphereZ, inkBasic, ease, lerp, setLight, InkEdges} from './oilkit';
import {Person, LOOKS9, ARMS9 as A, armAt, numAt, CameraRig9, Sky9, pm} from './oilkit9';
import WORDS from './ep10_words.json';

export const LIGHT_END = 64.4;
export const LIGHT_FRAMES = Math.round(LIGHT_END * 30);
const d2r = THREE.MathUtils.degToRad;
const clamp01 = (x) => Math.max(0, Math.min(1, x));

// the two characters (painted by blender/hh_paint.py: hero, buddy)
Object.assign(LOOKS9, {
  hero: {coat: '#dc9e29', trousers: '#34344a', hair: '#66391f', base: 'hero', hat: 'none'},
  buddy: {coat: '#b82924', trousers: '#4a3626', hair: '#cc5c1a', base: 'buddy', hat: 'none'},
});
const ARM = {...A, lap: [[-0.04, -0.2, -0.27], [1, 0, -0.3]], cheeks: [[-0.13, -0.17, 0.2], [0.6, 0, -1]], run: [[0.06, -0.12, -0.12], [1, 0.4, -0.4]],
  runb: [[0.05, 0.1, -0.2], [1, 0.4, 0.2]], jeer: [[0.30, -0.18, 0.12], [0, 0, -1]], door: [[0.08, -0.3, 0.0], [1, 0, -0.5]]};

// ------------------------------------------------------------------ light and sky
const STORM = {dir: [-0.4, -0.6, 0.7], key: '#d4defa', keyI: 0.95, amb: '#6d7fa6', ambI: 0.62};
const GREY = {dir: [-0.5, -0.6, 0.7], key: '#fff0d8', keyI: 1.0, amb: '#97a8c8', ambI: 0.62};
const FLASH = {dir: [0.1, -0.4, 0.9], key: '#ffffff', keyI: 1.4, amb: '#e8efff', ambI: 1.0};
const XRAY = {dir: [-0.4, -0.6, 0.7], key: '#bcd0ff', keyI: 0.8, amb: '#5a6a92', ambI: 0.6};
const SKY_GREY = {top: [0.22, 0.27, 0.36], hor: [0.58, 0.62, 0.64]};
const SKY_STORM = {top: [0.05, 0.06, 0.09], hor: [0.24, 0.28, 0.32]};
const skyMix = (a, b, u) => ({top: a.top.map((v, i) => lerp(v, b.top[i], u)), hor: a.hor.map((v, i) => lerp(v, b.hor[i], u))});

// ------------------------------------------------------------------ cached geometry and drawn textures
const G = {}; const gc = (k, f) => (G[k] = G[k] || f());
const rbox = (k, w, d, h, r = 0.12) => gc('rb' + k, () => new RoundedBoxGeometry(w, d, h, 3, r));
const TX = {};
const canvasTex = (key, size, draw) => {
  if (TX[key]) return TX[key];
  const c = document.createElement('canvas'); c.width = c.height = size; const x = c.getContext('2d'); draw(x, size);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
  return (TX[key] = t);
};
const rnd = (seed) => { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
const grassTex = () => canvasTex('grass', 512, (x, S) => {
  const r = rnd(21); x.fillStyle = '#5f8a3c'; x.fillRect(0, 0, S, S);
  for (let k = 0; k < 2600; k++) { const px = r() * S, py = r() * S, l = 6 + r() * 12; x.strokeStyle = ['#4d7631', '#6e9c45', '#557f36', '#7aa94f'][k % 4]; x.lineWidth = 2;
    x.beginPath(); x.moveTo(px, py); x.lineTo(px + (r() - 0.5) * 6, py - l); x.stroke(); }
});
const rustTex = () => canvasTex('rust', 512, (x, S) => {
  const r = rnd(5); x.fillStyle = '#4f8f86'; x.fillRect(0, 0, S, S);
  for (let k = 0; k < 26; k++) { const px = r() * S, py = r() * S, rr = 10 + r() * 46; const g = x.createRadialGradient(px, py, 0, px, py, rr);
    g.addColorStop(0, 'rgba(150,70,30,0.95)'); g.addColorStop(0.6, 'rgba(170,90,40,0.6)'); g.addColorStop(1, 'rgba(170,90,40,0)'); x.fillStyle = g; x.beginPath(); x.arc(px, py, rr, 0, 7); x.fill(); }
  x.strokeStyle = 'rgba(30,50,48,0.5)'; x.lineWidth = 4; for (let k = 0; k < 3; k++) { x.beginPath(); x.moveTo(0, S * (0.3 + k * 0.25)); x.lineTo(S, S * (0.3 + k * 0.25)); x.stroke(); }
});
const barkTex = () => canvasTex('bark', 256, (x, S) => {
  const r = rnd(9); x.fillStyle = '#5a3d27'; x.fillRect(0, 0, S, S);
  x.strokeStyle = '#3b271a'; x.lineWidth = 4; for (let k = 0; k < 22; k++) { const px = r() * S; x.beginPath(); x.moveTo(px, 0); x.bezierCurveTo(px + 10, S * 0.3, px - 10, S * 0.6, px + 4, S); x.stroke(); }
});
const bright = (k, hex) => gc('bm' + k + hex, () => new THREE.MeshBasicMaterial({color: hex, toneMapped: false}));
const glass = gc('glass', () => new THREE.MeshBasicMaterial({color: '#9fb6c8', transparent: true, opacity: 0.18, depthWrite: false}));

// ------------------------------------------------------------------ the field: grass, hills, the giant tree, rocks, a fence, rain
const TREE = [-9.0, 11.0];
const CAR = [6.0, 8.0];
const Field = ({treeHit = 0}) => (
  <group>
    <mesh material={pm('grassG', '#ffffff', {tex: grassTex(), rep: [90, 90], tint: 0.45})} position={[0, 0, -0.01]}><planeGeometry args={[400, 400]} /></mesh>
    {[[-60, 120, 30, 9], [40, 140, 40, 12], [100, 90, 26, 8], [-120, 70, 34, 10]].map(([x, y, r, h], i) => (
      <mesh key={i} position={[x, y, 0]} scale={[1, 0.6, h / r]} material={pm('hill', '#3f6b39', {tint: 0.5})}><sphereGeometry args={[r, 24, 12]} /></mesh>))}
    <Tree pos={TREE} hit={treeHit} />
    {[[-3, -4, 0.5], [3.5, -2, 0.35], [-12, 4, 0.6], [11, 15, 0.45]].map(([x, y, s], i) => (
      <Inked key={i} geo={gc('rock', () => sphereZ(1, 1, 0.8, 0.55))} mat={pm('rock', '#8b8a84')} position={[x, y, s * 0.3]} scale={[s, s, s]} t={0.02} />))}
    {Array.from({length: 9}).map((_, i) => <Inked key={i} geo={gc('fpost', () => cylZ(0.06, 1.2, 8))} mat={pm('post', '#6a4a2e')} position={[-16 + i * 4, 22, 0.6]} t={0.008} />)}
    <Inked geo={gc('frail', () => cylZ(0.035, 32, 6))} mat={pm('post', '#6a4a2e')} position={[0, 22, 0.95]} rotation={[0, Math.PI / 2, 0]} t={0.006} />
  </group>
);
const Tree = ({pos, hit = 0}) => {
  const canopy = hit > 0.5 ? '#46523a' : '#3d6b2f';
  return (
    <group position={[pos[0], pos[1], 0]}>
      <Inked geo={gc('trunk', () => cylZ(0.55, 5.2, 16, 0.32))} mat={pm('bark', '#ffffff', {tex: barkTex(), rep: [2, 3], tint: 0.4})} position={[0, 0, 2.6]} t={0.03} />
      {[[-1.2, 0.2, 4.6, 0.6], [1.3, -0.1, 4.9, -0.7]].map(([x, y, z, a], i) => (
        <Inked key={i} geo={gc('branch', () => cylZ(0.16, 2.6, 8, 0.08))} mat={pm('barkd', '#4a3020')} position={[x * 0.6, y, z]} rotation={[0, a, 0]} t={0.015} />))}
      {[[0, 0, 7.2, 3.1], [-2.2, 0.3, 6.2, 2.2], [2.3, -0.2, 6.4, 2.3], [0.6, 0.8, 8.4, 2.0], [-1, -0.9, 7.9, 1.8]].map(([x, y, z, r], i) => (
        <Inked key={'c' + i} geo={gc('can' + r, () => sphereZ(r, 1, 1, 0.82))} mat={pm('canopy' + canopy, canopy, {tint: 0.5})} position={[x, y, z]} t={0.04} />))}
    </group>
  );
};
const Rain = ({t, center = [0, 0, 0], n = 380, area = 26}) => {
  const r = rnd(33);
  return (<group position={center}>{Array.from({length: n}).map((_, i) => {
    const x = (r() - 0.5) * area, y = (r() - 0.5) * area, z0 = r() * 14; const z = ((z0 - t * 16) % 14 + 14) % 14;
    return <mesh key={i} position={[x, y, z]} material={bright('rain', '#c9d6ea')}><boxGeometry args={[0.012, 0.012, 0.55]} /></mesh>;
  })}</group>);
};
// a jagged lightning bolt from the sky to a point, with two side branches; bright core + soft glow
const boltGeo = (key, to, seed) => gc('bolt' + key, () => {
  const r = rnd(seed); const pts = []; const top = [to[0] + 6, to[1] + 14, 46];
  for (let i = 0; i <= 14; i++) { const u = i / 14; pts.push(new THREE.Vector3(lerp(top[0], to[0], u) + (i && i < 14 ? (r() - 0.5) * 2.4 : 0), lerp(top[1], to[1], u) + (i && i < 14 ? (r() - 0.5) * 2.4 : 0), lerp(top[2], to[2], u))); }
  const curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.1);
  return {core: new THREE.TubeGeometry(curve, 120, 0.09, 6), glow: new THREE.TubeGeometry(curve, 120, 0.32, 8), pts};
});
const Bolt = ({to, seed = 3, on = 1}) => {
  if (on <= 0.01) return null; const g = boltGeo(to.join() + seed, to, seed);
  return (<group>
    <mesh geometry={g.core} material={bright('boltcore', '#ffffff')} />
    <mesh geometry={g.glow}><meshBasicMaterial color={'#9ec4ff'} transparent opacity={0.45 * on} toneMapped={false} depthWrite={false} /></mesh>
  </group>);
};

// ------------------------------------------------------------------ the rusty old car (hollow, so we can look inside and X-ray it)
// local coords: front +x, left side (the driver's door) -y
const Car = ({pos = CAR, rot = 0, door = 0, rear = 0, flat = 0, radio = 1, spark = 0, xray = 0, smoke = 0, children, cut = false}) => {
  const body = xray > 0.5 ? pm('xbody', '#38507a', {tint: 0.2}) : pm('rustG', '#ffffff', {tex: rustTex(), rep: [2, 1], tint: 0.45});
  const chrome = pm('chrome', '#c9c9c2', {tint: 0.3});
  const dark = pm('cardark', '#1c1c20');
  const seat = pm('seat', '#7a3b22');
  return (
    <group position={[pos[0], pos[1], 0]} rotation={[0, 0, d2r(rot)]}>
      {/* lower body: floor, engine hood, trunk, the two sides (the near side is left out in cutaway shots) */}
      <Inked geo={rbox('floor', 3.9, 1.7, 0.22, 0.08)} mat={body} position={[0, 0, 0.42]} t={0.02} />
      <Inked geo={rbox('hood', 1.05, 1.7, 0.62, 0.22)} mat={body} position={[1.42, 0, 0.78]} t={0.02} />
      <Inked geo={rbox('trunk', 0.95, 1.7, 0.6, 0.22)} mat={body} position={[-1.47, 0, 0.77]} t={0.02} />
      <Inked geo={rbox('side', 1.95, 0.1, 0.55, 0.05)} mat={body} position={[0, 0.8, 0.78]} t={0.015} />
      {!cut && <group position={[0.92, -0.8, 0]} rotation={[0, 0, d2r(-75 * door)]}>
        <Inked geo={rbox('door', 0.98, 0.1, 0.55, 0.05)} mat={body} position={[-0.49, 0, 0.78]} t={0.015} />
      </group>}
      {!cut && <group position={[-0.06, -0.8, 0]} rotation={[0, 0, d2r(-75 * rear)]}>
        <Inked geo={rbox('door', 0.98, 0.1, 0.55, 0.05)} mat={body} position={[-0.49, 0, 0.78]} t={0.015} />
      </group>}
      {/* cabin: roof, four pillars, glass */}
      <Inked geo={rbox('roof', 2.1, 1.62, 0.16, 0.08)} mat={body} position={[-0.1, 0, 1.7]} t={0.02} />
      {[[1.3, 0.86], [1.3, -0.86], [-1.3, 0.86], [-1.3, -0.86]].map(([x, y], i) => (
        <Inked key={'fd' + i} geo={gc('fender2', () => new THREE.CylinderGeometry(0.5, 0.5, 0.28, 28, 1, false, -Math.PI / 2, Math.PI))} mat={body} position={[x, y, 0.5]} rotation={[0, 0, 0]} t={0.015} />))}
      {[-0.3, -0.15, 0, 0.15, 0.3].map((y, i) => <Inked key={'gr' + i} geo={gc('grille', () => cylZ(0.025, 0.4, 8))} mat={chrome} position={[1.96, y, 0.8]} t={0.004} />)}
      {[[0.82, 0.72], [0.82, -0.72], [-1.02, 0.72], [-1.02, -0.72]].map(([x, y], i) => (
        <Inked key={i} geo={gc('pillar', () => cylZ(0.05, 0.62, 8))} mat={body} position={[x, y, 1.36]} t={0.01} />))}
      <mesh position={[0.86, 0, 1.36]} rotation={[0, d2r(-20), 0]} material={glass}><planeGeometry args={[0.02, 1.4]} /></mesh>
      {/* dashboard and radio, seats */}
      <Inked geo={rbox('dash', 0.25, 1.5, 0.28, 0.05)} mat={dark} position={[0.75, 0, 1.0]} t={0.01} />
      <Inked geo={rbox('radio', 0.06, 0.34, 0.16, 0.02)} mat={pm('radiobox', '#6b4a2b')} position={[0.6, 0.12, 1.06]} t={0.006} />
      <mesh position={[0.566, 0.08, 1.07]} rotation={[0, d2r(-90), 0]} material={radio > 0.5 ? bright('radioOn', '#ffcf6a') : pm('radioOff', '#2a2a2a')}><planeGeometry args={[0.2, 0.08]} /></mesh>
      {[0.24, 0.3].map((y, i) => <mesh key={'kn' + i} position={[0.565, y, 1.06]} rotation={[0, 0, Math.PI / 2]} material={pm('knob', '#e8e0c8')}><cylinderGeometry args={[0.022, 0.022, 0.02, 12]} /></mesh>)}
      <Inked geo={rbox('seatbase', 0.55, 1.4, 0.16, 0.06)} mat={seat} position={[-0.25, 0, 0.62]} t={0.012} />
      <Inked geo={rbox('seatback', 0.14, 1.4, 0.62, 0.06)} mat={seat} position={[-0.6, 0, 0.98]} rotation={[0, d2r(-10), 0]} t={0.012} />
      <Inked geo={rbox('seatbase', 0.55, 1.4, 0.16, 0.06)} mat={seat} position={[-1.12, 0, 0.62]} t={0.012} />
      <Inked geo={rbox('seatback', 0.14, 1.4, 0.62, 0.06)} mat={seat} position={[-1.45, 0, 0.98]} rotation={[0, d2r(-10), 0]} t={0.012} />
      {/* wheels (bald: no tread), hubcaps, bumpers, lamps, the antenna */}
      {[[1.3, 0.82], [1.3, -0.82], [-1.3, 0.82], [-1.3, -0.82]].map(([x, y], i) => (
        <group key={i} position={[x, y, 0.38 - (i === 1 ? 0.12 * flat : 0)]} scale={[1, 1, i === 1 ? 1 - 0.32 * flat : 1]}>
          <Inked geo={gc('tyre', () => { const g = new THREE.CylinderGeometry(0.38, 0.38, 0.26, 28); return g; })} mat={pm('tyre', '#1f1f22')} t={0.015} />
          <mesh position={[0, y > 0 ? 0.135 : -0.135, 0]} material={chrome}><cylinderGeometry args={[0.18, 0.18, 0.02, 20]} /></mesh>
        </group>))}
      {[2.0, -1.98].map((x, i) => <Inked key={i} geo={rbox('bump', 0.12, 1.8, 0.16, 0.06)} mat={chrome} position={[x, 0, 0.52]} t={0.01} />)}
      {[0.55, -0.55].map((y, i) => <mesh key={i} position={[1.96, y, 0.86]} material={bright('lamp', '#fff3c4')}><sphereGeometry args={[0.12, 14, 10]} /></mesh>)}
      <Inked geo={gc('antenna', () => cylZ(0.012, 1.1, 6))} mat={chrome} position={[1.75, 0.65, 1.62]} t={0.004} />
      {spark > 0.01 && <group position={[1.75, 0.65, 2.18]}>
        <mesh material={bright('spark', '#e6f1ff')}><sphereGeometry args={[0.035, 10, 8]} /></mesh>
        {[0, 1, 2, 3, 4].map((k) => <mesh key={k} position={[0.06 * Math.cos(k * 1.3 + spark * 9), 0.06 * Math.sin(k * 2.1 + spark * 7), 0.04 * Math.sin(k + spark * 11)]} rotation={[k, k * 0.7, spark * 5]} material={bright('spark', '#e6f1ff')}><boxGeometry args={[0.008, 0.008, 0.12]} /></mesh>)}
      </group>}
      {smoke > 0.01 && [0, 1, 2].map((k) => <mesh key={k} position={[1.6 + 0.1 * k, 0.6, 2.2 + smoke * (0.4 + k * 0.3)]} material={pm('smoke', '#8b8f96', {tint: 0.3})}><sphereGeometry args={[0.12 + 0.06 * k, 10, 8]} /></mesh>)}
      {children}
    </group>
  );
};
// X-ray: glowing current running over the roof and doors, down the pillars and wheels, into the ground
const CURRENT = [[[-0.1, 0, 1.75], [0.82, 0.72, 1.7], [0.82, 0.72, 1.05], [1.3, 0.82, 0.38], [1.4, 0.9, 0.0], [2.2, 1.4, 0.0]],
                 [[-0.1, 0, 1.75], [-1.02, -0.72, 1.7], [-1.02, -0.72, 1.05], [-1.3, -0.82, 0.38], [-1.4, -0.9, 0.0], [-2.3, -1.5, 0.0]],
                 [[-0.1, 0, 1.75], [0.82, -0.72, 1.7], [0.82, -0.82, 1.05], [1.3, -0.82, 0.38], [1.4, -1.0, 0.0], [2.3, -1.7, 0.0]],
                 [[-0.1, 0, 1.75], [-1.02, 0.72, 1.7], [-1.02, 0.82, 1.05], [-1.3, 0.82, 0.38], [-1.5, 0.95, 0.0], [-2.4, 1.6, 0.0]]];
const Current = ({t}) => (<group>{CURRENT.map((path, i) => {
  const c = gc('cur' + i, () => new THREE.CatmullRomCurve3(path.map((p) => new THREE.Vector3(...p))));
  const g = gc('curtube' + i, () => new THREE.TubeGeometry(c, 60, 0.025, 6));
  return (<group key={i}>
    <mesh geometry={g}><meshBasicMaterial color={'#7fb8ff'} transparent opacity={0.55} toneMapped={false} depthWrite={false} /></mesh>
    {[0, 1, 2, 3].map((k) => { const u = ((t * 0.9 + k / 4 + i * 0.07) % 1); const p = c.getPointAt(u); return <mesh key={k} position={p.toArray()} material={bright('pulse', '#ffffff')}><sphereGeometry args={[0.07, 10, 8]} /></mesh>; })}
  </group>);
})}</group>);

// hero seated in the car (legs hidden in the footwell): base lowered so the head is at roof-window height
const seated = (car = CAR) => [car[0] - 0.22, car[1] - 0.35, 0.26];

// ------------------------------------------------------------------ word times (for cutting on words)
const W = WORDS;
const at = (i) => W[Math.min(i, W.length - 1)].t;
const camAt = (keys, t) => ({pos: numAt(keys.map((k) => [k[0], k[1]]), t), target: numAt(keys.map((k) => [k[0], k[2]]), t), lens: numAt(keys.map((k) => [k[0], k[3] || 24]), t)});
const runPos = (from, to, t, dur) => numAt([[0, from], [dur, to]], t);

// ------------------------------------------------------------------ the shots: [start, end, light, sky, (t) => {cam, scene, flash}]
const S = [
  // 1. In the middle of a lightning storm, you run straight toward the biggest piece of metal in the field.
  [0.0, 4.5, STORM, SKY_STORM, (t) => ({
    cam: camAt([[0, [-1.4, -6.2, 0.9], [2.2, 1.0, 1.0], 22], [4.5, [2.0, 0.6, 1.0], [5.6, 7.6, 1.1], 24]], t),
    scene: <><Field /><Car /><Rain t={t} center={[1, 0, 0]} />
      <Bolt to={[-30, 60, 0]} seed={7} on={t > 1.2 && t < 1.45 ? 1 : 0} />
      <Person look="hero" face="calm" pos={runPos([0, -3.5, 0], [3.8, 4.2, 0], t, 4.5)} rot={154} lean={14} armR={t * 6 % 2 < 1 ? ARM.run : ARM.runb} armL={t * 6 % 2 < 1 ? ARM.runb : ARM.run} walk={t * 2.6} />
    </>, flash: t > 1.2 && t < 1.32 ? 0.35 : 0})],
  // 2. You see, you and your buddy are halfway across an open field when the sky turns black,
  [4.5, 9.1, GREY, null, (t) => ({
    cam: camAt([[0, [0, -22, 9], [0, 4, 0.5], 24], [4.6, [0, -17, 6.5], [0, 4, 0.6], 24]], t),
    sky: skyMix(SKY_GREY, SKY_STORM, ease((t - 1.6) / 2.5)),
    scene: <><Field /><Car />
      <Person look="hero" face="calm" pos={[0.4, 0, 0]} rot={-10} walk={t * 1.8} armR={ARM.down} armL={ARM.down} />
      <Person look="buddy" face="grin" pos={[-0.5, 0.2, 0]} rot={10} walk={t * 1.8 + 0.25} armR={ARM.down} armL={ARM.down} />
    </>})],
  // 3a. ...a giant old tree,
  [9.1, at(48), STORM, SKY_STORM, (t) => ({
    cam: camAt([[0, [-7.5, 2.0, 1.4], [-9, 11, 6.0], 20], [2.2, [-7.9, 3.5, 1.4], [-9, 11, 6.5], 20]], t),
    scene: <><Field /><Rain t={t} center={[-8, 6, 0]} /></>})],
  // 3b. ...or your rusty old car.
  [at(48), 13.55, STORM, SKY_STORM, (t) => ({
    cam: camAt([[0, [9.5, 3.4, 1.0], [6, 8, 0.9], 24], [2.0, [8.8, 4.4, 1.0], [6, 8, 0.9], 26]], t),
    scene: <><Field /><Car /><Rain t={t} center={[7, 6, 0]} /></>})],
  // 4. Your buddy sprints for the tree. "Metal attracts lightning, genius!"
  [13.55, 17.2, STORM, SKY_STORM, (t) => ({
    cam: camAt([[0, [-6.4, 6.6, 1.3], [-8.6, 10.0, 1.2], 24], [3.6, [-6.9, 7.6, 1.3], [-8.6, 10.2, 1.25], 26]], t),
    scene: <><Field /><Rain t={t} center={[-8, 8, 0]} />
      <Person look="buddy" face="grin" pos={runPos([-6.8, 7.0, 0], [-8.2, 9.5, 0], t, 1.3)} rot={t < 1.3 ? 150 : 25} lean={t < 1.3 ? 12 : -4} walk={t < 1.3 ? t * 2.8 : null}
        armR={armAt([[1.3, ARM.down], [1.7, ARM.jeer]], t)} armL={ARM.hips} tilt={-6} />
    </>})],
  // 5. But you climb into the car, shut the door, and sit with your hands in your lap like you're waiting for a bus.
  [17.2, 19.4, STORM, SKY_STORM, (t) => ({
    cam: camAt([[0, [5.0, 4.6, 1.3], [6.0, 7.9, 1.1], 24], [2.2, [5.2, 5.0, 1.3], [6.0, 7.9, 1.1], 24]], t),
    scene: <><Field /><Rain t={t} center={[6, 6, 0]} />
      <Car door={numAt([[0, 0.9], [1.4, 0.9], [1.9, 0]], t)} />
      <Person look="hero" face="calm" pos={numAt([[0, [5.9, 6.6, 0]], [0.9, [5.75, 7.4, 0.1]], [1.4, seated()]], t)} rot={numAt([[0, 30], [1.0, 60], [1.4, 90]], t)} walk={t < 0.9 ? t * 2 : null} armR={ARM.door} armL={ARM.down} />
    </>})],
  // 5b. hands in your lap... like you're waiting for a bus (inside: the near side cut away)
  [19.4, 21.85, STORM, SKY_STORM, (t) => ({
    cam: camAt([[0, [6.55, 7.85, 1.28], [5.78, 7.65, 0.98], 20], [2.4, [6.5, 7.8, 1.26], [5.78, 7.65, 0.98], 21]], t),
    scene: <><Field /><Car cut /><Rain t={t} center={[6, 6, 0]} />
      <Person look="hero" face="smirk" pos={seated()} rot={90} armR={ARM.lap} armL={ARM.lap} tilt={numAt([[0, 0], [1.2, 6], [2.0, 0]], t)} turn={numAt([[0, -10], [1.5, 20]], t)} />
    </>})],
  // 6. "And look at those tyres! They're bald!"
  [21.85, 23.0, STORM, SKY_STORM, (t) => ({
    cam: camAt([[0, [-7.3, 7.2, 1.35], [-8.5, 10.0, 1.25], 26], [1.15, [-7.5, 7.6, 1.35], [-8.5, 10.0, 1.3], 28]], t),
    scene: <><Field /><Rain t={t} center={[-8, 8, 0]} />
      <Person look="buddy" face="grin" pos={[-8.2, 9.5, 0]} rot={25} armR={ARM.jeer} armL={ARM.hips} side={4 * Math.sin(t * 12)} />
    </>})],
  [23.0, 24.1, STORM, SKY_STORM, (t) => ({
    cam: camAt([[0, [7.85, 6.35, 0.28], [7.3, 7.15, 0.34], 26], [1.1, [7.8, 6.42, 0.28], [7.3, 7.15, 0.34], 28]], t),
    scene: <><Field /><Car /></>})],
  // 7. Then the air starts to hum, and the hair on your buddy's arms stands straight up.
  [24.1, 28.4, STORM, SKY_STORM, (t) => {
    const up = ease((t - 1.6) / 1.2);
    return {
      cam: camAt([[0, [-7.6, 8.6, 1.5], [-8.4, 9.9, 1.25], 28], [4.3, [-7.9, 9.1, 1.45], [-8.4, 9.9, 1.2], 34]], t),
      scene: <><Field /><Rain t={t} center={[-8, 8, 0]} n={200} area={12} />
        <Person look="buddy" face={up > 0.5 ? 'scared' : 'grin'} pos={[-8.2, 9.5, 0]} rot={25} armR={ARM.chest} armL={ARM.hips} tilt={4 * Math.sin(t * 40) * up * 0.3}>
          {/* hair standing up: little ink strands rising along his forearm */}
          {Array.from({length: 9}).map((_, k) => <mesh key={k} position={[0.05 - k * 0.018, -0.12 + k * 0.012, 0.42 + k * 0.006]} rotation={[0, d2r(-60 + 60 * up), 0]} material={inkBasic}><boxGeometry args={[0.004, 0.004, 0.05]} /></mesh>)}
        </Person>
      </>};
  }],
  // 8. And the sky goes white.
  [28.4, 30.0, FLASH, {top: [0.7, 0.75, 0.85], hor: [1, 1, 1]}, (t) => ({
    cam: camAt([[0, [0, -10, 2.0], [0, 8, 4.0], 22], [1.6, [0, -9.4, 2.0], [0, 8, 4.0], 22]], t),
    scene: <><Field /><Car /><Person look="buddy" face="scared" pos={[-8.2, 9.5, 0]} rot={25} armR={ARM.cheeks} armL={ARM.cheeks} /></>,
    flash: 0.85 * (1 - ease(t / 1.6)) + 0.1})],
  // 9. Lightning five times hotter than the surface of the sun slams into your roof.
  [30.0, 33.85, STORM, SKY_STORM, (t) => ({
    cam: camAt([[0, [9.5, -0.5, 2.2], [6, 8, 2.0], 22], [3.85, [8.6, 1.2, 1.9], [6, 8, 1.8], 24]], t),
    scene: <><Field /><Car spark={t > 2.6 && t < 3.3 ? 1 : 0} smoke={clamp01((t - 2.8) / 1.0)} /><Rain t={t} center={[6, 6, 0]} />
      <Bolt to={[5.9, 8, 1.75]} seed={11} on={t > 2.55 && t < 3.15 ? 1 : 0} />
    </>, flash: t > 2.55 && t < 2.75 ? 0.75 : 0, shake: t > 2.55 && t < 3.4 ? 1 - (t - 2.55) / 0.85 : 0})],
  // 10. The radio dies. The antenna sparks. A tyre bangs flat.
  [33.85, at(131), STORM, SKY_STORM, (t) => ({
    cam: camAt([[0, [6.05, 7.3, 1.2], [6.62, 8.15, 1.02], 30], [1.2, [6.1, 7.35, 1.18], [6.62, 8.15, 1.02], 34]], t),
    scene: <><Field /><Car cut radio={t < 0.45 ? 1 : (t < 0.6 ? (Math.floor(t * 40) % 2) : 0)} /></>})],
  [at(131), at(134), STORM, SKY_STORM, (t) => ({
    cam: camAt([[0, [8.9, 10.0, 2.5], [7.75, 8.65, 1.9], 26], [1.0, [8.8, 9.9, 2.45], [7.75, 8.65, 1.92], 28]], t),
    scene: <><Field /><Car spark={t > 0.15 && t < 0.75 ? 1 + 0.5 * Math.sin(t * 60) : 0} smoke={1} /></>})],
  [at(134), 37.4, STORM, SKY_STORM, (t) => ({
    cam: camAt([[0, [7.9, 5.9, 0.55], [7.3, 7.2, 0.35], 26], [1.3, [7.95, 5.8, 0.6], [7.3, 7.2, 0.3], 28]], t),
    scene: <><Field /><Car flat={clamp01((t - 0.55) / 0.12)} smoke={1} />
      {t > 0.55 && t < 1.0 && [0, 1, 2, 3].map((k) => <mesh key={k} position={[7.3 + 0.2 * Math.cos(k * 1.6), 7.18 - 0.2 * (t - 0.55) * 4, 0.3 + 0.12 * k]} material={pm('puff', '#c9c7bf', {tint: 0.3})}><sphereGeometry args={[0.03 + 0.06 * (t - 0.55), 10, 8]} /></mesh>)}
    </>, shake: t > 0.55 && t < 0.85 ? 0.5 : 0})],
  // 11. Your buddy is screaming your name from under the tree.
  [37.4, 39.9, STORM, SKY_STORM, (t) => ({
    cam: camAt([[0, [-7.2, 7.4, 1.25], [-8.4, 9.9, 1.25], 26], [2.5, [-7.5, 8.2, 1.25], [-8.4, 9.9, 1.25], 30]], t),
    scene: <><Field /><Rain t={t} center={[-8, 8, 0]} n={220} area={12} />
      <Person look="buddy" face="scared" pos={[-8.2, 9.5, 0]} rot={25} armR={ARM.cheeks} armL={ARM.cheeks} lean={-6} side={3 * Math.sin(t * 18)} />
    </>})],
  // 12. Then your door creaks open, and you step out without a single scratch.
  [39.9, 43.9, STORM, SKY_STORM, (t) => ({
    cam: camAt([[0, [4.4, 4.2, 1.2], [5.8, 7.6, 1.1], 24], [4.0, [4.7, 4.9, 1.25], [5.6, 7.2, 1.2], 26]], t),
    scene: <><Field /><Car door={numAt([[0.2, 0], [1.2, 0.95]], t)} smoke={1} flat={1} /><Rain t={t} center={[6, 6, 0]} />
      <Person look="hero" face={t > 2.3 ? 'happy' : 'calm'} pos={numAt([[0, seated()], [1.3, seated()], [2.0, [5.8, 7.0, 0]], [3.0, [5.6, 6.5, 0]]], t)} rot={numAt([[1.3, 90], [2.0, 30]], t)}
        walk={t > 1.4 && t < 3.0 ? t * 2 : null} armR={armAt([[2.6, ARM.down], [3.2, ARM.shrug]], t)} armL={armAt([[2.6, ARM.down], [3.2, ARM.shrug]], t)} />
    </>})],
  // 13. You see, the metal never pulled the lightning in, and the rubber never mattered. The lightning raced around
  //     the outside of the metal shell and into the ground. Around you, not through you.
  [43.9, 53.2, XRAY, SKY_STORM, (t) => ({
    cam: camAt([[0, [10.5, 2.0, 3.8], [6, 8, 1.0], 22], [4.5, [9.4, 4.0, 2.8], [6, 8, 1.1], 24], [9.3, [8.6, 5.2, 2.2], [6, 8, 1.2], 26]], t),
    scene: <><Field /><Car xray={1}>
      {t > 1.0 && <Current t={t} />}
    </Car>
      <Person look="hero" face="smirk" pos={seated()} rot={90} armR={ARM.lap} armL={ARM.lap} />
      <Bolt to={[5.9, 8, 1.75]} seed={11} on={t > 0.6 && t < 1.2 ? 1 : 0} />
    </>})],
  // 14. But lightning loves the tallest thing around.
  [53.2, 55.35, STORM, SKY_STORM, (t) => ({
    cam: camAt([[0, [-7.0, 4.0, 1.0], [-9, 11, 1.5], 20], [2.15, [-7.0, 4.0, 1.0], [-9, 11, 8.5], 20]], t),
    scene: <><Field /><Rain t={t} center={[-8, 6, 0]} />
      <Person look="buddy" face="sulk" pos={[-8.2, 9.5, 0]} rot={25} armR={ARM.hips} armL={ARM.hips} />
    </>})],
  // 15. Right on cue, the next lightning strike hits the tree, and your buddy lands in the mud with his hair smoking.
  [55.35, 60.4, STORM, SKY_STORM, (t) => {
    const hit = 0.5, land = 1.4;
    return {
      cam: camAt([[0, [-4.5, 1.5, 3.0], [-9, 11, 5.0], 20], [land, [-5.5, 4.5, 2.0], [-8.6, 9.0, 1.0], 22], [5.0, [-7.3, 7.5, 0.95], [-8.2, 8.6, 0.3], 30]], t),
      scene: <><Field treeHit={t > hit ? 1 : 0} /><Rain t={t} center={[-8, 6, 0]} />
        <Bolt to={[-9, 11, 9]} seed={21} on={t > hit && t < hit + 0.45 ? 1 : 0} />
        <mesh position={[-8.2, 8.6, 0.012]} material={pm('mud', '#7a5638', {tint: 0.35})}><circleGeometry args={[0.9, 28]} /></mesh>
        <Person look="buddy" face={t > land ? 'dazed' : 'scared'} pos={numAt([[hit, [-8.2, 9.5, 0]], [land, [-8.2, 8.6, -0.55]]], t)}
          rot={-40} lean={numAt([[hit, 0], [land, -70]], t)} armR={ARM.up} armL={ARM.up} tilt={t > land ? 10 * Math.sin(t * 3) : 0}>
          {t > land && [0, 1, 2].map((k) => { const u = ((t - land) * 0.5 + k / 3) % 1; return <mesh key={k} position={[0.02 * k, -0.05, 1.45 + u * 0.6]} material={pm('hsmoke', '#9a9ca3', {tint: 0.3})}><sphereGeometry args={[0.05 + 0.08 * u, 10, 8]} /></mesh>; })}
        </Person>
      </>, flash: t > hit && t < hit + 0.15 ? 0.7 : 0, shake: t > hit && t < hit + 0.6 ? 0.8 : 0};
  }],
  // 16. He picks himself up, walks over without a word, and climbs into your back seat.
  [60.4, LIGHT_END, STORM, SKY_STORM, (t) => ({
    cam: camAt([[0, [3.6, 3.8, 1.5], [4.8, 7.4, 1.1], 22], [4.0, [3.9, 4.4, 1.5], [5.2, 7.6, 1.15], 24]], t),
    scene: <><Field treeHit={1} /><Car rear={numAt([[1.6, 0], [2.2, 0.9]], t)} flat={1} smoke={1} /><Rain t={t} center={[5, 6, 0]} />
      <Person look="hero" face="happy" pos={[5.2, 6.6, 0]} rot={-120} armR={ARM.hips} armL={ARM.hips} />
      <Person look="buddy" face="sulk" pos={numAt([[0, [3.4, 7.4, 0]], [2.2, [5.15, 7.25, 0]], [3.0, [5.4, 7.75, 0.3]]], t)} rot={numAt([[0, -60], [2.2, -90], [2.6, 0]], t)}
        walk={t < 2.2 ? t * 1.6 : null} armR={ARM.down} armL={ARM.down}>
        {[0, 1].map((k) => { const u = (t * 0.5 + k / 2) % 1; return <mesh key={k} position={[0, 0, 1.45 + u * 0.5]} material={pm('hsmoke', '#9a9ca3', {tint: 0.3})}><sphereGeometry args={[0.04 + 0.06 * u, 10, 8]} /></mesh>; })}
      </Person>
    </>})],
];
export const LIGHT_SHOT_STARTS = S.map((s) => s[0]);

// ------------------------------------------------------------------ captions: 1-2 words, white, very bold, thick outline
const CHUNKS = (() => {
  const out = []; let cur = [];
  W.forEach((w, i) => {
    cur.push(w); const end = /[.,?!:;]["']?$/.test(w.w) || i === W.length - 1;
    if (cur.length === 2 || end) { out.push({t: cur[0].t, end: cur[cur.length - 1].end + 0.15, text: cur.map((x) => x.w).join(' ')}); cur = []; }
  });
  return out.map((c, i) => ({...c, end: Math.min(c.end, out[i + 1] ? out[i + 1].t : LIGHT_END)}));
})();
const Caption = ({t}) => {
  const c = CHUNKS.find((x) => t >= x.t && t < x.end);
  if (!c) return null;
  return <div style={{position: 'absolute', left: 0, right: 0, top: 1320, textAlign: 'center', fontFamily: 'Arial Black, Arial', fontWeight: 900, fontSize: 96,
    color: 'white', WebkitTextStroke: '18px #111', paintOrder: 'stroke fill', letterSpacing: 1}}>{c.text.replace(/[.,:;]$/, '').replace(/^"|"$/g, '')}</div>;
};

export const ShortLightning = ({still = null}) => {
  const f = useCurrentFrame(); const {width, height} = useVideoConfig();
  const T = still ?? f / 30;
  const shot = S.find((s) => T >= s[0] && T < s[1]) || S[S.length - 1];
  const t = T - shot[0];
  setLight(shot[2]);
  const r = shot[4](t, T);
  const sky = r.sky || shot[3];
  const sh = r.shake || 0;
  const cam = sh ? {...r.cam, pos: r.cam.pos.map((v, i) => v + sh * 0.05 * Math.sin(T * (37 + i * 11)))} : r.cam;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <ThreeCanvas width={width} height={height} gl={{antialias: true}} dpr={1}>
        <CameraRig9 pos={cam.pos} target={cam.target} lens={cam.lens} />
        <Sky9 top={sky.top} hor={sky.hor} />
        <group rotation={[-Math.PI / 2, 0, 0]}>{r.scene}</group>
        <EffectComposer multisampling={4}>
          <InkEdges px={2.2} />
          <Bloom intensity={0.6} luminanceThreshold={0.8} mipmapBlur />
          <Vignette darkness={0.5} offset={0.3} />
        </EffectComposer>
      </ThreeCanvas>
      {(r.flash || 0) > 0 && <AbsoluteFill style={{background: '#f4f8ff', opacity: r.flash}} />}
      <Caption t={T} />
      {still === null && <Audio src={staticFile('ep10/narration_ricks_v1.mp3')} />}
    </AbsoluteFill>
  );
};
