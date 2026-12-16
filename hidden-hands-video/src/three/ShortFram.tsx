// @ts-nocheck
// Episode 12 Short: the ship that wanted to get stuck (inspired by Nansen's Fram). Rebuilt 25 Nov 2026 in the
// channel's own kit (oilkit9 Person + painted faces), replacing the handoff's draft cast. Shot list and times from
// the handoff draft (episode-12-fram/assets/produce.py CUTS); models are the handoff's GLBs, converted to our toon
// shading. Narration: episode-12-fram/narration_v1 (script v7, 80.4 s).
// v4 (full self-review of v3, every 0.5 s + looks.py): textured snow, sea and sky (no flat areas, no burnt white),
// ships frozen IN the ice, jagged pressure ridges that close in, the cutaway sits in the water, two experts,
// animated drift maps, the crew cheers on "cheers", the sled is dragged, soap held in both hands.
import * as THREE from 'three';
import React, {useMemo, useState, useEffect} from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig, delayRender, continueRender} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {EffectComposer, Bloom, Vignette, N8AO, BrightnessContrast} from '@react-three/postprocessing';
import {ease, setLight, InkEdges, toon} from './oilkit';
import {Person, LOOKS9, ARMS9 as A, armAt, numAt, CameraRig9, pm} from './oilkit9';
import {ShadowRig, Clouds, d2r, gc, bright, canvasTex, rnd} from './lightsets10';
import {Glow} from './casinosets11';
import WORDS from './ep12_words.json';

export const FRAM_END = 80.45;
export const FRAM_FRAMES = Math.round(FRAM_END * 30);
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const lerp = (a, b, u) => a + (b - a) * u;
const camAt = (keys, t) => ({pos: numAt(keys.map((k) => [k[0], k[1]]), t), target: numAt(keys.map((k) => [k[0], k[2]]), t), lens: numAt(keys.map((k) => [k[0], k[3] || 24]), t)});
// word times (narration_v1.json) for the beats the picture must hit
const WT = {stuck: 3.844, cheers: 4.705, thinks: 24.569, laugh: 29.373, builds: 33.225, scream: 42.221, tilts: 46.827, turns: 52.824, rises: 57.098, squeeze: 61.803, pops: 64.686, lifts: 67.635, go: 75.123};

Object.assign(LOOKS9, {
  f_explorer: {coat: '#24508f', trousers: '#24508f', hair: '#ebcc85', base: 'f_explorer', hat: 'none'},
  f_deckhand: {coat: '#2e7a4c', trousers: '#2e7a4c', hair: '#4d2e14', base: 'f_deckhand', hat: 'peaked', hatCol: '#1c2a4a', band: '#e8c04d'},
  f_captain: {coat: '#1f2e66', trousers: '#1f2e66', hair: '#33210f', base: 'f_captain', hat: 'peaked', hatCol: '#141a33', band: '#e8c04d'},
  f_expert: {coat: '#7a5638', trousers: '#7a5638', hair: '#d1d1d6', base: 'f_expert', hat: 'none'},
  f_expert2: {coat: '#666b75', trousers: '#666b75', hair: '#2a1f1a', base: 'f_expert2', hat: 'bowler', hatCol: '#26221f', band: '#5a3a2a'},
});
const DAY = {dir: [0.45, -0.6, 0.75], key: '#fff1d8', keyI: 1.25, amb: '#c4d6ee', ambI: 0.8, post: -0.03};
const NIGHT = {dir: [-0.4, -0.5, 0.75], key: '#ffc27a', keyI: 1.15, amb: '#8ea2d8', ambI: 0.75, post: -0.03};
const CABIN = {dir: [0.35, -0.55, 0.85], key: '#ffd9a6', keyI: 1.3, amb: '#d8c8e8', ambI: 0.8, post: 0.03};
const STUDIO = {dir: [0.3, -0.6, 0.8], key: '#fff4e0', keyI: 1.25, amb: '#cfdcec', ambI: 0.8, post: -0.02};
const BEHIND = [[0.05, 0.16, -0.22], [1, 0.3, 0.4]];   // a hand pulling a rope behind the body

// ------------------------------------------------------------------ painted textures (no flat areas: looks.py)
const snowTex = () => canvasTex('snow12', 1024, (x, s) => {
  const r = rnd(12); x.fillStyle = '#ccd7e3'; x.fillRect(0, 0, s, s);
  for (let i = 0; i < 70; i++) { const cx = r() * s, cy = r() * s, R = 30 + r() * 120; const g = x.createRadialGradient(cx, cy, 0, cx, cy, R);
    g.addColorStop(0, r() > 0.5 ? 'rgba(196,212,230,0.55)' : 'rgba(240,245,250,0.6)'); g.addColorStop(1, 'rgba(220,230,240,0)'); x.fillStyle = g; x.fillRect(cx - R, cy - R, 2 * R, 2 * R); }
  for (let i = 0; i < 26; i++) { x.strokeStyle = 'rgba(150,172,198,0.25)'; x.lineWidth = 1 + r() * 0.8; x.beginPath(); let px = r() * s, py = r() * s; x.moveTo(px, py);
    for (let k = 0; k < 6; k++) { px += (r() - 0.5) * 90; py += (r() - 0.5) * 90; x.lineTo(px, py); } x.stroke(); }
  for (let i = 0; i < 60; i++) { x.strokeStyle = 'rgba(250,252,255,0.7)'; x.lineWidth = 2; x.beginPath(); const px = r() * s, py = r() * s; x.moveTo(px, py); x.quadraticCurveTo(px + 30, py - 8, px + 60 + r() * 40, py + 4); x.stroke(); }
  for (let i = 0; i < 9000; i++) { x.fillStyle = r() > 0.5 ? 'rgba(170,190,212,0.35)' : 'rgba(255,255,255,0.5)'; x.fillRect(r() * s, r() * s, 1 + r() * 2, 1 + r() * 2); }
});
const iceTex = () => canvasTex('ice12', 512, (x, s) => {
  const r = rnd(5); const g = x.createLinearGradient(0, 0, 0, s); g.addColorStop(0, '#e9f2f9'); g.addColorStop(1, '#a9c6df'); x.fillStyle = g; x.fillRect(0, 0, s, s);
  for (let i = 0; i < 14; i++) { x.strokeStyle = 'rgba(120,150,185,0.6)'; x.lineWidth = 1 + r() * 2.5; x.beginPath(); let px = r() * s, py = r() * s; x.moveTo(px, py);
    for (let k = 0; k < 4; k++) { px += (r() - 0.5) * 140; py += (r() - 0.3) * 90; x.lineTo(px, py); } x.stroke(); }
  for (let i = 0; i < 18; i++) { x.fillStyle = 'rgba(255,255,255,0.35)'; x.beginPath(); x.ellipse(r() * s, r() * s, 10 + r() * 40, 4 + r() * 12, r() * 3, 0, 7); x.fill(); }
  for (let i = 0; i < 3000; i++) { x.fillStyle = r() > 0.5 ? 'rgba(130,160,195,0.25)' : 'rgba(255,255,255,0.35)'; x.fillRect(r() * s, r() * s, 2, 2); }
});
const seaTex = () => canvasTex('sea12', 1024, (x, s) => {
  const r = rnd(9); x.fillStyle = '#4b89b6'; x.fillRect(0, 0, s, s);
  for (let i = 0; i < 40; i++) { const cx = r() * s, cy = r() * s, R = 60 + r() * 160; const g = x.createRadialGradient(cx, cy, 0, cx, cy, R);
    g.addColorStop(0, r() > 0.5 ? 'rgba(40,100,150,0.5)' : 'rgba(110,170,210,0.45)'); g.addColorStop(1, 'rgba(75,137,182,0)'); x.fillStyle = g; x.fillRect(cx - R, cy - R, 2 * R, 2 * R); }
  for (let i = 0; i < 700; i++) { const px = r() * s, py = r() * s, w = 14 + r() * 40; x.strokeStyle = r() > 0.45 ? 'rgba(160,205,235,0.75)' : 'rgba(35,85,130,0.6)'; x.lineWidth = 2 + r() * 2;
    x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + w / 2, py - 5, px + w, py); x.stroke(); }
});
const FramSky = ({storm = 0}) => {
  const m = gc('framsky', () => new THREE.ShaderMaterial({side: THREE.BackSide, depthWrite: false, uniforms: {storm: {value: 0}},
    vertexShader: 'varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `uniform float storm; varying vec3 p; void main(){
      float h = p.y;
      vec3 top = mix(vec3(0.36, 0.55, 0.84), vec3(0.20, 0.17, 0.38), storm), mid = mix(vec3(0.64, 0.77, 0.92), vec3(0.47, 0.34, 0.56), storm),
           band = mix(vec3(0.98, 0.86, 0.70), vec3(0.98, 0.66, 0.42), storm), low = mix(vec3(0.84, 0.89, 0.94), vec3(0.62, 0.66, 0.82), storm);
      vec3 c = h > 0.25 ? mix(mid, top, smoothstep(0.25, 0.75, h)) : (h > 0.03 ? mix(band, mid, smoothstep(0.03, 0.25, h)) : mix(low, band, smoothstep(-0.03, 0.03, h)));
      gl_FragColor = vec4(c, 1.0);
#include <colorspace_fragment>
}`}));
  m.uniforms.storm.value = storm;
  return <mesh material={m}><sphereGeometry args={[400, 32, 16]} /></mesh>;
};
const SNOW = (night) => pm('snowF' + night, night ? '#a9b6d6' : '#e6edf4', {tex: snowTex(), rep: [18, 18], tint: 0.3});
const ICE = (k, night) => pm('iceB' + k + night, night ? (k ? '#93a5cf' : '#8296c6') : (k ? '#e3ecf5' : '#c9dcee'), {tex: iceTex(), tint: 0.3});
const SEA = (rep = 30) => pm('sea' + rep, '#ffffff', {tex: seaTex(), rep: [rep, rep], tint: 0.3});
const WATER_GLASS = () => gc('waterglass12', () => new THREE.MeshLambertMaterial({color: '#3d84bd', transparent: true, opacity: 0.38, depthWrite: false}));
const ICE_GLASS = () => gc('iceglass12', () => new THREE.MeshLambertMaterial({color: '#d6eef9', transparent: true, opacity: 0.45, depthWrite: false}));

// ------------------------------------------------------------------ GLB props from the handoff, in our toon shading
const URLS = ['fram', 'jeannette', 'oilskin-trousers', 'polar-chart', 'rounded-hull-section', 'soap-bar', 'provisions-sled', 'chart-cabin', 'working-deck', 'ships-wheel', 'provisions-crate'].map((n) => `ep12/${n}.glb`);
const CACHE = {};
// every model is loaded before the first frame renders (a 5.7 MB ship loaded too late and left black frames)
const useModels = () => {
  const [ready, setReady] = useState(() => URLS.every((u) => CACHE[u]));
  const [h] = useState(() => (ready ? null : delayRender('ep12 models')));
  useEffect(() => {
    if (ready) return;
    const L = new GLTFLoader();
    Promise.all(URLS.map((u) => (CACHE[u] ? null : L.loadAsync(staticFile(u)).then((g) => { CACHE[u] = g; })))).then(() => { setReady(true); continueRender(h); });
  }, []);
  return ready;
};
const reddish = (m) => m && m.color && m.color.r > 0.3 && m.color.g < 0.12 && m.color.b < 0.08;   // linear: the baked route dots and pin
// raw = keep the model's own origin and scale (deck, cabin: their floors sit at 0); otherwise sit it on z = 0, centred,
// longest side = fit metres. drop(meshCentre, material) removes baked parts (the cutaway's own ice, the chart's route).
const GLB = ({url, pos = [0, 0, 0], rot = 0, fit = null, s = 1, tilt = [0, 0], spin = null, raw = false, drop = null}) => {
  const g = CACHE[url];
  const made = useMemo(() => {
    if (!g) return null;
    const c = g.scene.clone(true);
    const kill = [];
    c.updateMatrixWorld(true);
    c.traverse((o) => {
      if (o.isMesh && o.material) {
        const m = Array.isArray(o.material) ? o.material[0] : o.material;
        if (drop) { o.geometry.computeBoundingBox(); const ctr = o.geometry.boundingBox.getCenter(new THREE.Vector3()).applyMatrix4(o.matrixWorld); if (drop(ctr, m)) { kill.push(o); return; } }
        o.material = toon('#' + (m.color ? m.color.getHexString() : 'ffffff'), m.map ? {tex: m.map, tint: 0.4} : {tint: 0.4});
        o.castShadow = true;
      }
    });
    kill.forEach((o) => o.removeFromParent());
    const wrap = new THREE.Group(); wrap.add(c);
    if (raw) return {scene: wrap, k: 1};
    const box = new THREE.Box3().setFromObject(c); const size = box.getSize(new THREE.Vector3()); const ctr = box.getCenter(new THREE.Vector3());
    c.position.set(-ctr.x, -box.min.y, -ctr.z);
    return {scene: wrap, k: fit ? fit / Math.max(size.x, size.y, size.z) : 1};
  }, [g, fit, raw]);
  if (!made) return null;
  const sc = made.k * s;
  return (<group position={pos} rotation={[d2r(tilt[0]), d2r(tilt[1]), d2r(rot)]} scale={[sc, sc, sc]}>
    <group rotation={[Math.PI / 2, 0, 0]}><group rotation={spin ? [0, 0, spin] : [0, 0, 0]}><primitive object={made.scene} /></group></group>
  </group>);
};
const Rope = ({a, b, r = 0.012, col = '#c9a46a'}) => {
  const A3 = new THREE.Vector3(...a), B3 = new THREE.Vector3(...b); const d = B3.clone().sub(A3); const L = d.length();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  return <mesh position={A3.clone().add(B3).multiplyScalar(0.5).toArray()} quaternion={q} material={pm('rope' + col, col)}><cylinderGeometry args={[r, r, L, 8]} /></mesh>;
};

// ------------------------------------------------------------------ sets
// The horizon is a closed ring of distant ice ridges at about 70 m. Without it the ground ran out to 300 m and the
// ink-edge pass drew a thick black band where all that ground squeezed into a few pixels at the horizon.
const FAR = (() => { const r = rnd(31); return Array.from({length: 44}).map((_, i) => { const a = (i / 44) * Math.PI * 2 + r() * 0.05; return [a, 68 + r() * 6, 2.2 + r() * 4.5, r()]; }); })();
const FarIce = ({night}) => (<group>{FAR.map(([a, R, h, q], i) => (
  <mesh key={i} position={[Math.cos(a) * R, Math.sin(a) * R, h / 2 - 0.3]} rotation={[0.12 * (q - 0.5), 0.2 * (q - 0.5), a + Math.PI / 2]} material={ICE(i % 2, night)}><boxGeometry args={[14, 5, h]} /></mesh>))}</group>);
const IceField = ({night = false, water = false, blocks = true}) => (<group><FarIce night={night} />
  <mesh position={[0, 0, -0.02]} material={water ? SEA(18) : SNOW(night)}><circleGeometry args={[80, 48]} /></mesh>
  {blocks && [[-6, 8, 0.5, 2.2], [5, 9, 0.7, 2.6], [-2.5, 13, 0.6, 1.8], [9, 15, 0.9, 3.2], [-10, 16, 0.8, 2.8], [2, 19, 1.0, 3.6], [-5, 4, 0.4, 1.6], [7, 4.5, 0.5, 1.8]].map(([x, y, h, w], i) => (
    <mesh key={i} position={[x, y, h / 2 - 0.1]} rotation={[0.1 * i, 0.15, 0.4 * i]} material={ICE(i % 2, night)}><boxGeometry args={[w, w * 0.7, h]} /></mesh>))}
</group>);
const FLOES = [[-3.5, 0.5, 2.4], [2.6, 1.2, 2.0], [-1.6, 3.0, 1.6], [3.8, 4.0, 2.6], [-4.8, 4.5, 2.2], [1.2, -0.8, 1.4], [-2.5, -1.5, 1.8], [4.5, -1.0, 2.0], [-6, 9, 3], [6, 10, 2.6], [-2.8, 12, 2.2], [3, 14, 3.2], [0.5, 2.2, 1.2], [-0.8, -2.5, 1.5]];
const Floes = ({spread = 1, night = false, cx = 0, cy = 4, clear = 0}) => (<group>{FLOES.filter(([x, y]) => Math.hypot(x, y) > clear).map(([x, y, w], i) => (
  <mesh key={i} position={[cx + (x - cx) * spread, cy + (y - cy) * spread, 0.06 + 0.004 * i]} rotation={[0, 0, 0.7 * i]} material={ICE(i % 2, night)}><boxGeometry args={[w, w * 0.75, 0.22]} /></mesh>))}</group>);
// a pressure ridge on both sides of a ship lying along `axis`: jagged slabs that grow (0..1) and close in (push 0..1)
const Ridge = ({cx = 0, cy = 6, axis = 'y', len = 10, gap = 1.6, h1 = 1.6, grow = 1, push = 0, night = true, jitter = 0}) => {
  const N = Math.round(len / 0.75); const out = [];
  [-1, 1].forEach((sd) => { for (let k = 0; k < N; k++) {
    const al = -len / 2 + (k + 0.5) * (len / N), pp = sd * (gap + 0.45 * ((k * 5 + (sd > 0 ? 2 : 0)) % 3) - 0.6 * push);
    const w = 0.7 + 0.5 * (((k * 7) % 5) / 5), h = Math.max(0.05, h1 * grow * (0.55 + 0.45 * (((k * 3 + (sd > 0 ? 1 : 0)) % 4) / 3)));
    const tiltA = 0.32 + 0.12 * ((k % 3) - 1) + jitter * 0.05 * Math.sin(k * 1.7);
    const p = axis === 'y' ? [cx + pp, cy + al, h / 2 - 0.15] : [cx + al, cy + pp, h / 2 - 0.15];
    const rot = axis === 'y' ? [0.15 * ((k % 3) - 1), -sd * tiltA, 0.3 * k] : [sd * tiltA, 0.15 * ((k % 3) - 1), 0.3 * k];
    out.push(<mesh key={sd + '_' + k} position={p} rotation={rot} material={ICE(k % 2, night)}><boxGeometry args={[w, w * 0.6, h]} /></mesh>);
  } });
  return <group>{out}</group>;
};
const Snow = ({t}) => (<group>{Array.from({length: 120}).map((_, i) => {
  const x = ((i * 37) % 60) / 10 - 3, y = ((i * 53) % 50) / 10 - 1, z0 = ((i * 71) % 40) / 10; const z = ((z0 - t * 0.6) % 4 + 4) % 4;
  return <mesh key={i} position={[x + 0.2 * Math.sin(t + i), y, z]} material={bright('snow', '#ffffff')}><sphereGeometry args={[0.012, 5, 4]} /></mesh>;
})}</group>);
const Fram = ({y = 6, z = -0.8, tilt = [0, 0], x = 0, fit = 10}) => <GLB url="ep12/fram.glb" pos={[x, y, z]} rot={180} fit={fit} tilt={tilt} />;
const Barrel = ({pos, s = 1}) => (<group position={pos} scale={[s, s, s]}>
  <mesh position={[0, 0, 0.27]} rotation={[Math.PI / 2, 0, 0]} material={pm('barrel12', '#8a5530')}><cylinderGeometry args={[0.19, 0.17, 0.54, 20]} /></mesh>
  {[0.08, 0.46].map((z) => <mesh key={z} position={[0, 0, z]} material={pm('hoop12', '#3d3433')}><torusGeometry args={[0.185, 0.012, 6, 24]} /></mesh>)}</group>);
// a post lantern: the light source in frame (warm glow at night, unlit by day)
const Lantern = ({pos, on = true}) => (<group position={pos}>
  <mesh position={[0, 0, 0.55]} material={pm('lpost12', '#6b4026')}><boxGeometry args={[0.06, 0.06, 1.1]} /></mesh>
  <mesh position={[0, -0.06, 1.12]} material={pm('lcap12', '#2f2a2a')}><cylinderGeometry args={[0.075, 0.06, 0.05, 12]} /></mesh>
  <mesh position={[0, -0.06, 1.02]} material={on ? bright('lampF', '#ffd27a') : pm('lglass12', '#f3e7c2')}><sphereGeometry args={[0.065, 14, 10]} /></mesh>
  {on && <Glow pos={[0, -0.06, 1.02]} size={1.1} col="#ffb84a" op={0.6} />}</group>);
const Deck = ({t, night = false, tiltDeg = 0, lamp = false, spin = 0}) => (<group rotation={[0, d2r(tiltDeg), 0]}>
  <IceField night={night} />
  <GLB url="ep12/working-deck.glb" pos={[0, 2.4, 0]} raw />
  <group position={[0, 0.22, 0.6]} rotation={[0, spin, 0]}><GLB url="ep12/ships-wheel.glb" pos={[0, 0, -0.36]} fit={0.72} /></group>
  <mesh position={[0, 0.3, 0.3]} material={pm('wheelpost', '#8b542f')}><boxGeometry args={[0.1, 0.1, 0.6]} /></mesh>
  <GLB url="ep12/provisions-crate.glb" pos={[0.95, 1.1, 0]} rot={20} fit={0.48} />
  <Lantern pos={[-0.75, 0.75, 0]} on={night || lamp} />
  <Barrel pos={[-1.3, 1.6, 0]} /><Barrel pos={[-1.05, 1.85, 0]} s={0.9} /><Barrel pos={[1.4, 1.9, 0]} />
  <mesh position={[1.25, 0.55, 0.05]} material={pm('rope12', '#c9a46a')}><torusGeometry args={[0.16, 0.045, 10, 28]} /></mesh>
  <mesh position={[1.25, 0.55, 0.12]} material={pm('rope12', '#c9a46a')}><torusGeometry args={[0.11, 0.04, 10, 24]} /></mesh>
  <GLB url="ep12/provisions-crate.glb" pos={[1.25, 1.35, 0]} rot={-10} fit={0.48} /><GLB url="ep12/provisions-crate.glb" pos={[1.22, 1.33, 0.29]} rot={5} fit={0.42} />
  {night && <Snow t={t} />}
</group>);
const Cabin = () => (<group>
  <Lantern pos={[1.35, 0.05, 0]} on />
  <GLB url="ep12/chart-cabin.glb" pos={[0, 1.2, 0.02]} raw />
</group>);
const Pants = ({pos = [0, 0, 0.06], fit = 1.3, rot = 0}) => <group position={pos} rotation={[0, 0, d2r(rot)]}><GLB url="ep12/oilskin-trousers.glb" pos={[0, -fit / 2, 0]} fit={fit} tilt={[-90, 0]} /></group>;
const SnowGround = ({chunks = false}) => (<group>
  <mesh position={[0, 3, -0.01]} material={SNOW(false)}><planeGeometry args={[60, 60]} /></mesh>
  {chunks && [[-0.95, 0.5, 0.22], [1.0, -0.4, 0.18], [0.85, 0.9, 0.26], [-0.9, -0.75, 0.16], [0.2, 1.25, 0.2]].map(([x, y, w], i) => (
    <mesh key={i} position={[x, y, w * 0.3]} rotation={[0.3 * i, 0.2, i]} material={ICE(i % 2, false)}><boxGeometry args={[w, w * 0.8, w * 0.7]} /></mesh>))}
</group>);

// the chart on a board in the cabin; the drift route is drawn in as dots up to `prog`, with an icon at its head
const MAPK = 1.6 / 2.28;
const mapPt = (u, v) => [u * MAPK, 1.58, 1.3 + v * MAPK];
const PANTS_ROUTE = [[-0.54, 0.5], [-0.34, 0.25], [-0.09, 0.11], [0.15, 0.16], [0.40, 0.01], [0.62, -0.23]];
const FRAM_ROUTE = [[-0.58, 0.56], [-0.4, 0.46], [-0.2, 0.37], [0, 0.34], [0.2, 0.37], [0.4, 0.44], [0.6, 0.5]];
const MapBoard = ({route, prog = 1, icon, pole = false}) => {
  const curve = useMemo(() => new THREE.CatmullRomCurve3(route.map(([u, v]) => new THREE.Vector3(...mapPt(u, v)))), [route]);
  const N = 40; const dots = [];
  for (let i = 0; i <= N * prog; i++) dots.push(<mesh key={i} position={curve.getPoint(i / N).toArray()} material={pm('routeDot', '#b0402c')}><sphereGeometry args={[0.011, 8, 6]} /></mesh>);
  const head = curve.getPoint(Math.min(0.999, prog)).toArray();
  const P = mapPt(0.0, 0.016);
  return (<group>
    <mesh position={[0, 1.64, 1.3]} material={pm('mapboard', '#6b4026')}><boxGeometry args={[1.78, 0.05, 1.78]} /></mesh>
    <GLB url="ep12/polar-chart.glb" pos={[0, 1.6, 0.5]} fit={1.6} drop={(c, m) => reddish(m)} />
    {dots}
    {icon === 'pants' && <group position={[head[0], head[1] - 0.03, head[2] - 0.04]}><GLB url="ep12/oilskin-trousers.glb" fit={0.1} /></group>}
    {icon === 'ship' && <group position={[head[0], head[1] - 0.03, head[2] - 0.035]}><GLB url="ep12/fram.glb" fit={0.11} rot={90} /></group>}
    {pole && <group position={[P[0], P[1] - 0.02, P[2]]}>
      <mesh position={[0, 0, 0.06]} material={pm('flagpole', '#3a2a22')}><boxGeometry args={[0.006, 0.006, 0.13]} /></mesh>
      <mesh position={[0.03, -0.002, 0.11]} material={pm('flag', '#c0392b')}><boxGeometry args={[0.06, 0.004, 0.04]} /></mesh></group>}
  </group>);
};

// the hull cross-section IN the water, squeezed by ice plates at the waterline; push 0..1 closes the plates,
// lift 0..1 = the ice sliding under the round bottom and lifting it
const WL = 1.1;
const Cutaway = ({push = 0, lift = 0, arrows = false}) => {
  const u2 = clamp01(push * 0.6 + lift * 0.6);
  const hb = 0.0 + 0.95 * lift;
  return (<group>
    <mesh position={[0, 2.6, WL - 3]} material={SEA(3)}><boxGeometry args={[18, 0.05, 6]} /></mesh>
    <mesh position={[0, 2.55, WL + 0.02]} material={pm('foamline', '#eaf4fb')}><boxGeometry args={[18, 0.06, 0.05]} /></mesh>
    <GLB url="ep12/rounded-hull-section.glb" pos={[0, 0.3, hb]} fit={2.4} drop={(c) => Math.abs(c.x) > 0.55} />
    {(push > 0.01 || lift > 0) && [-1, 1].map((sd) => (<group key={sd}>
      <mesh position={[sd * lerp(3.4, 2.0, push), 0.3, WL]} rotation={[0, sd * d2r(-4 * push), 0]} material={ICE(sd > 0 ? 1 : 0, false)}><boxGeometry args={[2.2, 1.4, 0.45]} /></mesh>
      <mesh position={[sd * lerp(3.8, 2.6, push), 0.6, WL + 0.15]} rotation={[0.1, sd * d2r(10), 0.2]} material={ICE(sd > 0 ? 0 : 1, false)}><boxGeometry args={[1.4, 1.0, 0.5]} /></mesh>
      {u2 > 0.02 && <mesh position={[sd * lerp(1.25, 0.42, u2), 0.3, lerp(WL - 0.45, hb - 0.12, u2)]} rotation={[0, sd * d2r(-lerp(25, 12, u2)), 0]} material={ICE(1, false)}><boxGeometry args={[0.95, 1.2, 0.3]} /></mesh>}
      {arrows && push > 0.05 && push < 0.95 && <group position={[sd * lerp(4.0, 3.2, push), -0.4, WL + 0.6]}>
        <mesh rotation={[0, 0, Math.PI / 2]} material={pm('arrow', '#c0472d')}><cylinderGeometry args={[0.045, 0.045, 0.6, 10]} /></mesh>
        <mesh position={[-sd * 0.38, 0, 0]} rotation={[0, 0, sd * Math.PI / 2]} material={pm('arrow', '#c0472d')}><coneGeometry args={[0.11, 0.2, 14]} /></mesh></group>}
    </group>))}
    <mesh position={[0, -0.7, WL - 1.6]} material={WATER_GLASS()}><boxGeometry args={[18, 0.02, 3.2]} /></mesh>
  </group>);
};

// ------------------------------------------------------------------ the shots (start, end, light, sky, fn)
const W = WORDS;
const S = [
  // 1. He sails straight into the Arctic ice, on purpose.
  [0, 1.42, DAY, 'day', (t) => ({post: -0.06, cam: camAt([[0, [-6, -4, 1.9], [0, 6, 1.5], 22], [1.42, [-5.5, -3.2, 1.8], [0, 5, 1.5], 22]], t),
    scene: <><IceField water blocks={false} /><Floes /><Fram y={numAt([[0, 9], [1.42, 6.5]], t)} z={-0.3} /></>})],
  // 2. ...on purpose (the explorer at the wheel, steering in)
  [1.42, 2.65, DAY, 'day', (t) => ({cam: camAt([[0, [0.5, -1.3, 1.38], [0, 0.5, 0.92], 22], [1.23, [0.42, -1.15, 1.36], [0, 0.5, 0.92], 23]], t),
    scene: <><Deck t={t} spin={numAt([[0, 0], [1.23, -1.4]], t)} /><Person look="f_explorer" face="think" pos={[0, 0.52, 0]} rot={0} armR={A.grip_bar} armL={A.grip_bar} side={numAt([[0, 0], [1.23, -6]], t)} /></>})],
  // 3. When his ship gets stuck (jolt on "stuck"), the crew cheers (on "cheers").
  [2.65, 5.42, DAY, 'day', (t, T) => {
    const c = T >= WT.cheers - 0.1, jolt = T > WT.stuck && T < WT.stuck + 0.35;
    const hop = c ? 0.05 * Math.abs(Math.sin((T - WT.cheers) * 9)) : 0;
    return {cam: camAt([[0, [0.25, -1.25, 0.95], [0, 0.7, 0.82], 20], [2.77, [0.2, -1.1, 0.95], [0, 0.7, 0.82], 20]], t), shake: jolt ? 1.2 : 0,
      scene: <><Deck t={t} />
        <Person look="f_explorer" face={c ? 'happy' : 'think'} pos={[0, 0.52, 0]} rot={0} armR={c ? armAt([[0, A.grip_bar], [0.3, A.up]], T - WT.cheers) : A.grip_bar} armL={A.grip_bar} lean={jolt ? 10 : 0} />
        <Person look="f_deckhand" face={c ? 'happy' : 'calm'} pos={[-0.6, 0.9, 0]} rot={20} armR={c ? A.up : A.down} armL={c ? A.up : A.hips} lean={jolt ? 12 : 0} bob={hop} />
        <Person look="f_captain" face={c ? 'happy' : 'stern'} pos={[0.62, 0.95, 0]} rot={-20} armR={c ? A.up : A.hips} armL={A.hips} lean={jolt ? 12 : 0} bob={hop * 0.6} /></>};
  }],
  // 4. Why? Because of a pair of pants.
  [5.42, 7.64, STUDIO, 'day', (t) => ({post: -0.15, cam: camAt([[0, [0, -0.75, 2.0], [0, 0.0, 0], 26], [2.22, [0, -0.55, 1.65], [0, 0.05, 0], 26]], t),
    scene: <><SnowGround /><Pants /></>})],
  // 5. Another ship once got stuck in this same ice.
  [7.64, 10.09, NIGHT, 'grey', (t) => ({post: -0.1, cam: camAt([[0, [-5.5, -2.5, 2.6], [0, 6, 0.9], 22], [2.45, [-5.0, -1.8, 2.4], [0, 6, 0.9], 22]], t),
    scene: <><IceField night /><Ridge axis="x" cx={0} cy={6} len={8} gap={1.7} h1={1.4} grow={numAt([[0, 0.3], [2.45, 0.5]], t)} />
      <GLB url="ep12/jeannette.glb" pos={[0, 6, -0.5]} rot={90} fit={9} /></>})],
  // 6. It was crushed like a tin can, and most of its crew never came home.
  [10.09, 13.53, NIGHT, 'grey', (t) => {
    const k = ease(clamp01((t - 0.3) / 2.4));
    return {post: -0.1, cam: camAt([[0, [-5.0, -1.8, 2.4], [0, 6, 0.9], 22], [3.44, [-4.6, -1.4, 2.3], [0, 6, 0.6], 22]], t), shake: t > 0.3 && t < 1.6 ? 0.6 : 0,
      scene: <><IceField night /><Ridge axis="x" cx={0} cy={6} len={8} gap={1.7} h1={1.4} grow={lerp(0.5, 1.0, k)} push={k} jitter={1} />
        <GLB url="ep12/jeannette.glb" pos={[0, 6, -0.5 - 1.6 * k]} rot={90} fit={9} tilt={[22 * k, 6 * k]} /></>};
  }],
  // 7. Three years later, a sailor's pants from that ship are found frozen in a block of floating ice...
  [13.53, 17.25, DAY, 'day', (t) => ({cam: camAt([[0, [0.3, -2.2, 1.7], [0, 0.1, 0.1], 24], [3.72, [0.2, -1.8, 1.5], [0, 0.1, 0.1], 25]], t),
    scene: <><IceField water blocks={false} /><Floes clear={2.2} />
      <group position={[0, 0, 0.02 * Math.sin(t * 2)]} rotation={[0, 0, 0.05 * Math.sin(t * 1.3)]}>
        <Pants pos={[0, 0, 0.03]} fit={1.0} />
        <mesh position={[0, 0, 0.1]} material={ICE_GLASS()}><boxGeometry args={[1.5, 1.4, 0.42]} /></mesh>
      </group></>})],
  // 8. ...on the other side of the Arctic.
  [17.25, 19.48, DAY, 'day', (t) => {
    const x = numAt([[0, -0.6], [2.23, 0.4]], t);
    return {cam: camAt([[0, [0, -2.8, 1.5], [0, 2, 0.1], 24], [2.23, [0, -2.5, 1.4], [0.2, 2, 0.1], 24]], t),
      scene: <><IceField water blocks={false} /><Floes cy={8} spread={1.3} clear={2.0} />
        <mesh position={[x, 2, 0.05]} rotation={[0, 0, 0.2]} material={ICE(1, false)}><boxGeometry args={[2.2, 1.6, 0.3]} /></mesh>
        <Pants pos={[x, 2, 0.21]} fit={1.0} rot={20} /></>};
  }],
  // 9. A dead man's name, still stitched inside.
  [19.48, 21.98, STUDIO, 'day', (t) => ({post: -0.08, cam: camAt([[0, [0, 0.12, 0.7], [0, 0.45, 0.02], 28], [2.5, [0, 0.25, 0.5], [0, 0.45, 0.02], 30]], t),
    scene: <><SnowGround /><Pants /></>})],
  // 10. The ice had carried them across the top of the world.
  [21.98, 24.41, CABIN, 'none', (t) => ({post: -0.08, cam: camAt([[0, [0, -0.2, 1.35], [0, 1.6, 1.3], 24], [2.43, [0, 0.05, 1.33], [0, 1.6, 1.3], 24]], t),
    scene: <><Cabin /><MapBoard route={PANTS_ROUTE} prog={clamp01((t - 0.2) / 2.0)} icon="pants" /></>})],
  // 11. He thinks: if the ice can carry pants that far... it can carry a ship to the North Pole.
  [24.41, 28.82, CABIN, 'none', (t) => {
    const x = numAt([[0, -0.85], [1.4, -0.4]], t), walking = t < 1.4;
    return {cam: camAt([[0, [0.1, -1.75, 1.2], [0.05, 0.3, 0.85], 22], [4.41, [0.05, -1.5, 1.18], [0.05, 0.3, 0.85], 23]], t),
      scene: <><Cabin /><GLB url="ep12/polar-chart.glb" pos={[0.42, 0.62, 0.62]} fit={0.75} rot={-10} />
        <Person look="f_explorer" face={t > 2.4 ? 'happy' : 'think'} pos={[x, 0.05, 0]} rot={walking ? 70 : numAt([[1.4, 70], [1.8, -10]], t)} walk={walking ? t * 1.5 : null}
          armL={walking ? A.down : A.chin} armR={t > 2.4 ? armAt([[0, A.hips], [0.3, A.point]], t - 2.4) : A.hips} tilt={t > 2.4 ? -4 : 6} /></>};
  }],
  // 12. The experts laugh. "The ice will crush you, just like it crushed them."
  [28.82, 33.04, CABIN, 'none', (t) => ({cam: camAt([[0, [0.15, -1.6, 1.12], [0.05, 0.3, 0.85], 22], [4.22, [0.1, -1.4, 1.1], [0.05, 0.3, 0.85], 23]], t),
    scene: <><Cabin />
      <Person look="f_expert" face={t > 1.8 ? 'smug' : 'laugh'} pos={[-0.32, 0.05, 0]} rot={12} lean={t > 1.8 ? 4 : -9 + 3 * Math.sin(t * 6)} armR={A.hips} armL={t > 1.8 ? armAt([[0, A.hips], [0.3, A.point_fwd]], t - 1.8) : A.belly || A.hips} />
      <Person look="f_expert2" face={t > 2.6 ? 'smug' : 'laugh'} pos={[0.35, 0.12, 0]} rot={-15} lean={t > 2.6 ? 0 : -11 + 3 * Math.sin(t * 6 + 1)} armR={A.hips} armL={A.hips} /></>})],
  // 13. He builds a strange ship anyway. (he proudly holds up the finished model; the hammer lies on the bench)
  [33.04, 35.24, CABIN, 'none', (t) => {
    const up = 0.03 * Math.sin(t * 3);
    return {cam: camAt([[0, [0.12, -1.35, 1.05], [0, 0.1, 0.82], 22], [2.2, [0.08, -1.2, 1.04], [0, 0.1, 0.84], 23]], t),
      scene: <><Cabin />
        <mesh position={[0.62, 0.45, 0.2]} material={pm('bench12', '#7a4a2c')}><boxGeometry args={[0.5, 0.36, 0.4]} /></mesh>
        <mesh position={[0.6, 0.42, 0.41]} rotation={[0, 0, 0.5]} material={pm('hamH', '#8b5a2b')}><boxGeometry args={[0.2, 0.022, 0.022]} /></mesh>
        <mesh position={[0.69, 0.47, 0.42]} rotation={[0, 0, 0.5]} material={pm('hamM', '#3a3a40')}><boxGeometry args={[0.035, 0.08, 0.035]} /></mesh>
        <Person look="f_explorer" face="happy" pos={[0, 0.15, 0]} rot={-8} lean={-4} armR={A.hold} armL={A.hold} />
        <GLB url="ep12/fram.glb" pos={[-0.02, -0.12, 0.6 + up]} fit={0.44} rot={95} /></>};
  }],
  // 14. Short, fat, and round underneath, like a bowl.
  [35.24, 37.43, STUDIO, 'day', (t) => ({cam: camAt([[0, [0, -4.8, 1.3], [0, 0, 1.1], 24], [2.19, [0, -4.4, 1.3], [0, 0, 1.1], 24]], t),
    scene: <Cutaway push={0} lift={0} />})],
  // 15. The ice locks around it. And every night, it gets louder.
  [37.43, 40.58, NIGHT, 'night', (t) => ({cam: camAt([[0, [-7, -3, 2.6], [0, 6, 1.2], 22], [3.15, [-6, -4.2, 2.4], [0, 6, 1.2], 22]], t),
    scene: <><IceField night /><Ridge grow={numAt([[0, 0.15], [3.15, 0.45]], t)} push={numAt([[0, 0], [3.15, 0.3]], t)} /><Fram /></>})],
  // 16. Then one night, the ice starts to scream.
  [40.58, 43.02, NIGHT, 'night', (t, T) => {
    const s = T > WT.scream - 0.2;
    return {cam: camAt([[0, [0.45, -0.95, 1.32], [0, 0.6, 1.0], 24], [2.44, [0.4, -0.8, 1.3], [0, 0.6, 1.0], 26]], t), shake: s ? 0.3 : 0,
      scene: <><Deck t={t} night lamp /><Person look="f_explorer" face={s ? 'shock' : 'think'} pos={[0, 0.6, 0]} rot={0} armR={s ? A.chin : A.down} armL={A.down} side={s ? 2 * Math.sin(t * 8) : 0} /></>};
  }],
  // 17. Walls of ice, twice as tall as the ship, crash against its sides.
  [43.02, 46.48, NIGHT, 'night', (t) => ({post: -0.06, cam: camAt([[0, [-5.5, -3.8, 3.4], [0, 6, 1.2], 20], [3.46, [-5.0, -3.2, 3.2], [0, 6, 1.4], 20]], t), shake: 0.5,
    scene: <><IceField night /><Ridge h1={2.8} gap={1.8} grow={numAt([[0, 0.45], [3.46, 1]], t)} push={numAt([[0, 0.3], [3.46, 0.8]], t)} jitter={1} />
      <Fram tilt={[0, 4 * Math.sin(t * 2)]} /></>})],
  // 18. The deck tilts. The wood cracks like gunshots.
  [46.48, 49.29, NIGHT, 'night', (t, T) => {
    const k = ease(clamp01((T - WT.tilts + 0.15) / 0.8));
    return {cam: camAt([[0, [0.35, -1.25, 1.05], [-0.1, 0.7, 0.82], 20], [2.81, [0.3, -1.1, 1.05], [-0.1, 0.7, 0.82], 20]], t), roll: -10 * k,
      shake: t > 1.2 && (Math.floor(t * 3) % 2 === 0) ? 0.7 : 0.15,
      scene: <><Deck t={t} night lamp tiltDeg={10 * k} />
        <Person look="f_explorer" face="shock" pos={[0.2, 0.6, 0]} rot={-10} lean={-8 * k} armR={A.grip_bar} armL={k > 0.5 ? A.up : A.grip_bar} />
        <Person look="f_deckhand" face="scared" pos={[-0.55, 0.85, 0]} rot={20} lean={10 * k} armR={A.up} armL={A.up} side={3 * Math.sin(t * 7)} /></>};
  }],
  // 19. "Abandon ship!"
  [49.29, 50.36, NIGHT, 'night', (t) => ({cam: camAt([[0, [0.8, -0.1, 1.18], [0.6, 0.9, 1.02], 26], [1.07, [0.78, 0.0, 1.16], [0.6, 0.9, 1.02], 28]], t),
    scene: <><Deck t={t} night lamp /><Person look="f_captain" face="shout" pos={[0.6, 0.9, 0]} rot={-8} armR={A.point_fwd} armL={A.hips} lean={6} /></>, shake: 0.3})],
  // 20. The crew drags food and sleds onto the ice... (they pull the sled behind them on a rope)
  [50.36, 53.12, NIGHT, 'night', (t) => {
    const x = numAt([[0, 0.5], [2.76, -0.7]], t), sx = x + 1.35;
    const hand = (px, py) => [px + 0.12, py, 0.5];
    return {cam: {pos: [x + 0.75, -2.4, 1.1], target: [x + 0.7, 0.8, 0.7], lens: 22},
      scene: <><IceField night /><Snow t={t} /><Fram x={2.5} y={9} />
        <GLB url="ep12/provisions-sled.glb" pos={[sx, 0.85, 0]} rot={90} fit={1.2} />
        <Rope a={[sx - 0.62, 0.85, 0.2]} b={hand(x + 0.45, 0.95)} /><Rope a={hand(x + 0.45, 0.95)} b={hand(x, 0.75)} />
        <Person look="f_deckhand" face="scared" pos={[x, 0.75, 0]} rot={-90} lean={16} walk={t * 1.4} armR={BEHIND} armL={BEHIND} />
        <Person look="f_captain" face="stern" pos={[x + 0.45, 0.95, 0]} rot={-90} lean={16} walk={t * 1.4 + 0.3} armR={BEHIND} armL={BEHIND} /></>};
  }],
  // 21. ...and turns around to watch their ship die.
  [53.12, 54.6, NIGHT, 'night', (t) => {
    const r = (r0) => numAt([[0, r0], [0.5, 175]], t);
    return {cam: camAt([[0, [0.7, -3.2, 1.15], [0.4, 6, 1.5], 20], [1.48, [0.65, -2.95, 1.15], [0.4, 6, 1.5], 20]], t),
      scene: <><IceField night /><Snow t={t} /><Ridge h1={2.6} grow={1} push={0.9} /><Fram x={0.4} y={6.8} tilt={[0, 5]} />
        <GLB url="ep12/provisions-sled.glb" pos={[1.35, -1.9, 0]} rot={20} fit={1.2} /><Lantern pos={[-0.6, -1.6, 0]} on />
        <Person look="f_deckhand" face="scared" pos={[-0.35, -0.2, 0]} rot={r(-60)} armR={A.down} armL={A.chin} />
        <Person look="f_captain" face="scared" pos={[0.45, -0.1, 0]} rot={r(-80)} armR={A.down} armL={A.down} />
        <Person look="f_explorer" face="shock" pos={[1.1, 0.1, 0]} rot={r(-30)} armR={A.chin} armL={A.down} /></>};
  }],
  // 22. But the ship doesn't break. The whole ship rises up out of the ice... like an elevator.
  [54.6, 59.42, NIGHT, 'night', (t, T) => {
    const rise = ease(clamp01((T - WT.rises + 0.1) / 1.8));
    return {cam: camAt([[0, [-1.8, -4.4, 1.9], [0, 6, 1.2], 20], [4.82, [-1.6, -3.9, 1.9], [0, 6, 1.8], 20]], t),
      shake: rise > 0.02 && rise < 0.98 ? 0.35 : 0,
      scene: <><IceField night /><Ridge h1={2.2} grow={1} push={0.8} /><Fram z={-0.8 + 1.7 * rise} /></>};
  }],
  // 23. You see, its bottom is round, like that bowl. Squeeze something round from both sides, and it doesn't crack.
  [59.42, 64.6, STUDIO, 'day', (t, T) => ({cam: camAt([[0, [0, -4.6, 1.3], [0, 0, 1.15], 24], [5.18, [0, -4.2, 1.3], [0, 0, 1.15], 24]], t),
    scene: <Cutaway arrows push={ease(clamp01((T - WT.squeeze + 0.2) / 1.8))} lift={0.25 * ease(clamp01((T - 63.9) / 0.7))} />})],
  // 24. It pops up, like a wet bar of soap in your fist.
  [64.6, 67.1, CABIN, 'none', (t) => {
    const fly = (t > 0.15 && t < 1.45) ? Math.sin(Math.PI * (t - 0.15) / 1.3) : 0; const inHand = fly === 0;
    const sq = t < 0.15 ? 1 : (t > 1.9 && t < 2.2 ? 1 : 0);
    return {cam: camAt([[0, [0.2, -1.05, 1.0], [0.05, 0.05, 0.85], 22], [2.5, [0.15, -0.95, 1.0], [0.05, 0.05, 0.88], 23]], t),
      scene: <><Cabin />
        <Person look="f_explorer" face={t > 0.15 && t < 1.5 ? 'shock' : 'think'} pos={[0, 0.1, 0]} rot={0} armR={A.hold} armL={A.hold} lean={fly > 0 ? -6 : 5}
          propR={inHand ? <group position={[-0.035, -0.02, -0.035]} scale={[1, 1, 1 - 0.25 * sq]}><GLB url="ep12/soap-bar.glb" fit={0.17} /></group> : null} />
        {!inHand && <GLB url="ep12/soap-bar.glb" pos={[0, -0.16, 0.64 + 0.75 * fly]} fit={0.17} rot={260 * (t - 0.15)} tilt={[40 * fly, 0]} />}</>};
  }],
  // 25. So the ice lifts the ship right on top of itself. The ice can't crush what it can't hold.
  [67.1, 71.68, STUDIO, 'day', (t, T) => ({cam: camAt([[0, [0, -4.6, 1.5], [0, 0, 1.35], 24], [4.58, [0, -4.2, 1.6], [0, 0, 1.45], 24]], t),
    scene: <Cutaway push={1} lift={lerp(0.25, 1, ease(clamp01((T - WT.lifts + 0.1) / 2.0)))} />})],
  // 26. They never reach the North Pole.
  [71.68, 73.14, CABIN, 'none', (t) => ({post: -0.13, cam: camAt([[0, [0, 0.45, 1.45], [0, 1.6, 1.45], 26], [1.46, [0, 0.6, 1.45], [0, 1.6, 1.45], 26]], t),
    scene: <><Cabin /><MapBoard route={FRAM_ROUTE} prog={numAt([[0, 0.35], [1.0, 0.62]], t)} icon="ship" pole /></>})],
  // 27. But nearly three years later, the ice lets go on the other side of the Arctic...
  [73.14, 76.68, DAY, 'day', (t, T) => {
    const go = ease(clamp01((T - WT.go + 0.2) / 1.4));
    return {post: -0.05, cam: camAt([[0, [-6, -5, 2.0], [0, 4, 1.0], 22], [3.54, [-5.6, -4.4, 1.9], [0, 3, 1.0], 22]], t),
      scene: <><IceField water blocks={false} /><Floes spread={lerp(0.45, 1.3, go)} cy={5} /><Floes spread={lerp(0.3, 0.9, go)} cy={7} cx={1.5} />
        <Fram y={numAt([[0, 6], [WT.go - 73.14, 6], [3.54, 4.2]], t)} z={lerp(-0.6, -0.3, go)} /></>};
  }],
  // 28. ...and every man comes home alive.
  [76.68, 78.67, DAY, 'day', (t) => ({cam: camAt([[0, [-0.2, -1.25, 0.95], [0, 0.7, 0.82], 20], [1.99, [-0.15, -1.1, 0.95], [0, 0.7, 0.82], 20]], t),
    scene: <><Deck t={t} />
      <Person look="f_explorer" face="happy" pos={[0, 0.52, 0]} rot={0} armR={A.up} armL={A.grip_bar} />
      <Person look="f_deckhand" face="happy" pos={[-0.6, 0.9, 0]} rot={20} armR={A.up} armL={A.up} bob={0.05 * Math.abs(Math.sin(t * 9))} />
      <Person look="f_captain" face="happy" pos={[0.62, 0.95, 0]} rot={-20} armR={A.up} armL={A.hips} bob={0.04 * Math.abs(Math.sin(t * 9 + 1))} /></>})],
  // 29. All because of a pair of pants.
  [78.67, FRAM_END, STUDIO, 'day', (t) => ({post: -0.15, cam: camAt([[0, [0, -0.75, 2.0], [0, 0.0, 0], 26], [1.78, [0, -0.5, 1.6], [0, 0.05, 0], 26]], t),
    scene: <><SnowGround /><Pants /></>})],
];
// shot starts as literals, for the video-logic-check tools
const STARTS = [0, 1.42, 2.65, 5.42, 7.64, 10.09, 13.53, 17.25, 19.48, 21.98, 24.41, 28.82, 33.04, 35.24, 37.43, 40.58, 43.02, 46.48, 49.29, 50.36, 53.12, 54.6, 59.42, 64.6, 67.1, 71.68, 73.14, 76.68, 78.67];

// ------------------------------------------------------------------ captions: 1-2 words, white, very bold, thick outline
const CHUNKS = (() => {
  const out = []; let cur = [];
  W.forEach((w, i) => {
    cur.push(w); const end = /[.,?!:;…]["']?$/.test(w.w) || i === W.length - 1;
    if (cur.length === 2 || end) { out.push({t: cur[0].t, end: cur[cur.length - 1].end + 0.15, text: cur.map((x) => x.w).join(' ')}); cur = []; }
  });
  return out.map((c, i) => ({...c, end: Math.min(c.end, out[i + 1] ? out[i + 1].t : FRAM_END)}));
})();
const Caption = ({t}) => {
  const c = CHUNKS.find((x) => t >= x.t && t < x.end);
  if (!c) return null;
  return <div style={{position: 'absolute', left: 0, right: 0, top: 1320, textAlign: 'center', fontFamily: 'Arial Black, Arial', fontWeight: 900, fontSize: 96,
    color: 'white', WebkitTextStroke: '18px #111', paintOrder: 'stroke fill', letterSpacing: 1}}>{c.text.replace(/[.,:;…]+$/, '').replace(/^"|"$/g, '').replace(/"$/, '')}</div>;
};
const SKY = {day: 0.12, grey: 0.6, night: 1};

export const ShortFram = ({still = null, withCaptions = true, withAudio = true}) => {
  const f = useCurrentFrame(); const {width, height} = useVideoConfig();
  const ready = useModels();
  const T = still ?? f / 30;
  const shot = S.find((s) => T >= s[0] && T < s[1]) || S[S.length - 1];
  const t = T - shot[0];
  const r = shot[4](t, T);
  setLight(shot[2]);
  const sh = r.shake || 0;
  const cam = sh ? {...r.cam, pos: r.cam.pos.map((v, i) => v + sh * 0.03 * Math.sin(T * (13 + i * 5)))} : r.cam;
  const sky = shot[3];
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <ThreeCanvas width={width} height={height} gl={{antialias: true}} dpr={1} shadows>
        <CameraRig9 pos={cam.pos} target={cam.target} lens={cam.lens} roll={r.roll || 0} />
        {sky === 'none' ? <color attach="background" args={['#3a2a22']} /> : <FramSky storm={SKY[sky]} />}
        <group rotation={[-Math.PI / 2, 0, 0]}>
          <ShadowRig at={r.cam.target} dir={shot[2].dir} size={8} opacity={0.35} />
          {sky !== 'none' && <Clouds storm={sky === 'day' ? 0 : SKY[sky] * 0.7} />}
          {r.scene}
        </group>
        <EffectComposer multisampling={4}>
          <N8AO aoRadius={0.5} distanceFalloff={0.6} intensity={1.4} color="#2a3040" halfRes={false} />
          <InkEdges px={2.6} />
          <Bloom intensity={0.5} luminanceThreshold={0.9} mipmapBlur />
          <BrightnessContrast brightness={r.post ?? shot[2].post} contrast={0.06} />
          <Vignette darkness={0.3} offset={0.36} />
        </EffectComposer>
      </ThreeCanvas>
      {withCaptions && <Caption t={T} />}
      {still === null && withAudio && <Audio src={staticFile('ep12/narration_v1.mp3')} />}
    </AbsoluteFill>
  );
};
