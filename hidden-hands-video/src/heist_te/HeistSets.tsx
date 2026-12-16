// @ts-nocheck
// Grass-shop tunnel heist (Telugu Short, 7 Dec 2026): background sets. y up, 1 unit ~ 1.15 m (people are ~1.5 tall).
// Ricks Mode B (outlined) for the bank / vault / shop / car lot; Mode A (no outline on earth) for the tunnel cutaway.
import React, {useMemo, useLayoutEffect} from 'react';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {PoliceCar} from '../railway_bridge/BridgeValley';

const INK = '#1E1418';
const TAU = Math.PI * 2;
const G = {};
const gc = (k, f) => (G[k] = G[k] || f());
const rnd = (seed) => { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
const T = {};
export const canvasTex = (key, w, h, draw, rep = [1, 1]) => {
  if (T[key]) return T[key];
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.anisotropy = 8;
  return (T[key] = t);
};
const M = {};
const mat = (key, opts) => M[key] || (M[key] = new THREE.MeshStandardMaterial({roughness: 0.85, metalness: 0, ...opts}));
const glow = (c) => M['g' + c] || (M['g' + c] = new THREE.MeshBasicMaterial({color: c, toneMapped: false}));
const inkM = gc('inkM', () => new THREE.MeshBasicMaterial({color: INK, side: THREE.BackSide}));

// scene background / fog must be set on the SCENE (attach="background" inside a group did nothing: v1 sheets were grey)
export const SceneBg = ({c, fog = null}) => {
  const {scene} = useThree();
  useLayoutEffect(() => { scene.background = new THREE.Color(c); scene.fog = fog ? new THREE.Fog(c, fog[0], fog[1]) : null; }, [scene, c, fog && fog[0]]);
  return null;
};
// warm painted sky dome (Ricks: saturated blue top, warm haze at the horizon, soft clouds)
export const SkyDome = ({top = '#5FA8E0', mid = '#A8D4EE', low = '#FFE2B8', clouds = true, R = 120}) => {
  const t = canvasTex(`sky_${top}_${low}`, 1024, 512, (g, W, H) => {
    const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, top); gr.addColorStop(0.36, mid); gr.addColorStop(0.5, low); gr.addColorStop(1, low);
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    if (clouds) { const r = rnd(8); for (let i = 0; i < 14; i++) { const x = r() * W, y = H * (0.18 + r() * 0.22), w = 60 + r() * 120;
      for (let k = 0; k < 5; k++) { g.fillStyle = 'rgba(255,255,255,0.75)'; g.beginPath(); g.ellipse(x + (k - 2) * w * 0.35, y - Math.sin(k) * 8, w * 0.32, w * 0.16, 0, 0, TAU); g.fill(); } } }
  });
  t.wrapT = THREE.ClampToEdgeWrapping;
  return <mesh scale={R}><sphereGeometry args={[1, 32, 16]} /><meshBasicMaterial map={t} side={THREE.BackSide} fog={false} toneMapped={false} depthWrite={false} /></mesh>;
};

// a rounded box with an ink outline (Mode B). s = size [w,h,d]
export const Box = ({s, p = [0, 0, 0], r = [0, 0, 0], m, c = '#cccccc', rad = 0.04, ink = 0.022, cast = true}) => {
  const geo = gc(`rb${s.join('_')}_${rad}`, () => new RoundedBoxGeometry(s[0], s[1], s[2], 3, Math.min(rad, Math.min(...s) * 0.45)));
  const material = m || mat('c' + c, {color: c});
  return (
    <group position={p} rotation={r}>
      <mesh geometry={geo} material={material} castShadow={cast} receiveShadow />
      {ink > 0 && <mesh geometry={geo} material={inkM} scale={[1 + (2 * ink) / s[0], 1 + (2 * ink) / s[1], 1 + (2 * ink) / s[2]]} />}
    </group>
  );
};
const Cyl = ({rt, rb = rt, h, p = [0, 0, 0], r = [0, 0, 0], m, c = '#ccc', ink = 0.02, seg = 24}) => {
  const geo = gc(`cy${rt}_${rb}_${h}_${seg}`, () => new THREE.CylinderGeometry(rt, rb, h, seg));
  return (
    <group position={p} rotation={r}>
      <mesh geometry={geo} material={m || mat('c' + c, {color: c})} castShadow receiveShadow />
      {ink > 0 && <mesh geometry={geo} material={inkM} scale={[1 + ink / rt, 1 + ink / h, 1 + ink / rt]} />}
    </group>
  );
};
// text sign (Telugu-capable font), drawn on canvas
const signTex = (key, text, {bg = '#1E5E3A', fg = '#FFF6DC', w = 1024, h = 256, size = 120, border = '#F2C84A', font = 'sans'} = {}) => { const opt_font = font === 'serif' ? 'Georgia, "Times New Roman", serif' : '"Segoe UI Black", "Arial Black", sans-serif'; return (
  canvasTex('sign_' + key + text, w, h, (g) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.strokeStyle = border; g.lineWidth = 14; g.strokeRect(16, 16, w - 32, h - 32);
    g.fillStyle = fg; let fs = size; g.font = `bold ${fs}px ${opt_font}`; while (g.measureText(text).width > w - 90 && fs > 30) { fs -= 4; g.font = `bold ${fs}px ${opt_font}`; } g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(text, w / 2, h / 2 + 6);
  })); };
export const Sign = ({k, text, w, h, p, r = [0, 0, 0], opt = {}}) => (
  <group position={p} rotation={r}>
    <Box s={[w + 0.08, h + 0.08, 0.06]} c="#2A2024" rad={0.02} />
    <mesh position={[0, 0, 0.035]}><planeGeometry args={[w, h]} /><meshBasicMaterial map={signTex(k, text, opt)} toneMapped={false} /></mesh>
  </group>
);

// ------------------------------------------------------------------ textures
const stoneTex = () => canvasTex('stone', 512, 512, (g, W) => {
  g.fillStyle = '#D9CBB0'; g.fillRect(0, 0, W, W); const r = rnd(3);
  for (let y = 0; y < W; y += 64) for (let x = ((y / 64) % 2) * 64 - 64; x < W; x += 128) {
    g.fillStyle = `hsl(38, ${18 + r() * 10}%, ${74 + r() * 8}%)`; g.fillRect(x + 3, y + 3, 122, 58);
  }
  g.strokeStyle = 'rgba(90,70,50,0.45)'; g.lineWidth = 4;
  for (let y = 0; y <= W; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
}, [3, 2]);
const asphaltTex = () => canvasTex('asph', 512, 512, (g, W) => {
  g.fillStyle = '#4C4E54'; g.fillRect(0, 0, W, W); const r = rnd(9);
  for (let i = 0; i < 5000; i++) { g.fillStyle = r() > 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.09)'; g.fillRect(r() * W, r() * W, 2, 2); }
  for (let i = 0; i < 6; i++) { g.strokeStyle = 'rgba(30,30,34,0.35)'; g.lineWidth = 3; g.beginPath(); let x = r() * W, y = r() * W; g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (r() - 0.5) * 80; y += r() * 40; g.lineTo(x, y); } g.stroke(); }
}, [6, 2]);
const earthTex = () => canvasTex('earth', 512, 1024, (g, W, H) => {   // layered soil cross-section, top = surface
  const bands = [['#7A5A3A', 0.08], ['#8E6A44', 0.22], ['#A47A4C', 0.38], ['#946E46', 0.55], ['#B48A58', 0.72], ['#8A6440', 1.0]];
  let y0 = 0; for (const [c, e] of bands) { g.fillStyle = c; g.fillRect(0, y0 * H, W, (e - y0) * H); y0 = e; }
  const r = rnd(21);
  for (let i = 0; i < 260; i++) { const x = r() * W, y = r() * H, rr = 4 + r() * 16; g.fillStyle = `rgba(${60 + r() * 60},${46 + r() * 40},${30 + r() * 20},0.55)`; g.beginPath(); g.ellipse(x, y, rr, rr * 0.7, r() * 3, 0, TAU); g.fill(); }
  for (let i = 0; i < 900; i++) { g.fillStyle = 'rgba(40,26,14,0.25)'; g.fillRect(r() * W, r() * H, 3, 3); }
});
const plasticTex = () => canvasTex('plastic', 512, 256, (g, W, H) => {
  g.fillStyle = '#C9D6D2'; g.fillRect(0, 0, W, H); const r = rnd(5);
  for (let i = 0; i < 40; i++) { const x = r() * W; const gr = g.createLinearGradient(x - 20, 0, x + 20, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, `rgba(255,255,255,${0.2 + r() * 0.3})`); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(x - 20, 0, 40, H); }
  for (let i = 0; i < 30; i++) { g.strokeStyle = 'rgba(80,100,96,0.25)'; g.lineWidth = 2; g.beginPath(); g.moveTo(r() * W, 0); g.lineTo(r() * W, H); g.stroke(); }
}, [4, 1]);
const tileTex = () => canvasTex('vtile', 512, 512, (g, W) => {
  g.fillStyle = '#9AA4A8'; g.fillRect(0, 0, W, W);
  for (let y = 0; y < W; y += 128) for (let x = 0; x < W; x += 128) { g.fillStyle = (x + y) / 128 % 2 ? '#A8B2B6' : '#929CA0'; g.fillRect(x + 2, y + 2, 124, 124); }
}, [4, 4]);
const turfTex = () => canvasTex('turf2', 256, 256, (g, W) => { g.fillStyle = '#4FAE52'; g.fillRect(0, 0, W, W); const r = rnd(2);
  for (let i = 0; i < 1500; i++) { const x = r() * W, y = r() * W; g.strokeStyle = r() > 0.5 ? '#3E9442' : '#6CC86A'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 2, y - 8); g.stroke(); } }, [2, 2]);
const burlapTex = () => canvasTex('burlap2', 128, 128, (g, W) => { g.fillStyle = '#B8935E'; g.fillRect(0, 0, W, W);
  for (let i = 0; i < W; i += 6) { g.strokeStyle = 'rgba(90,62,30,0.35)'; g.lineWidth = 2; g.beginPath(); g.moveTo(i, 0); g.lineTo(i, W); g.moveTo(0, i); g.lineTo(W, i); g.stroke(); } });
const noteTex = () => canvasTex('notes', 256, 128, (g, W, H) => {   // side of a bundle: many note edges + a paper band
  for (let y = 0; y < H; y += 4) { g.fillStyle = y % 8 ? '#7FA98A' : '#93BD9C'; g.fillRect(0, y, W, 4); }
  g.fillStyle = '#F2E8CE'; g.fillRect(W * 0.42, 0, W * 0.16, H); g.strokeStyle = '#8A7A5A'; g.lineWidth = 3; g.strokeRect(W * 0.42, 1, W * 0.16, H - 2);
});
const noteTopTex = () => canvasTex('notetop', 256, 128, (g, W, H) => {
  g.fillStyle = '#8DB898'; g.fillRect(0, 0, W, H); g.strokeStyle = '#4E7A5C'; g.lineWidth = 6; g.strokeRect(10, 10, W - 20, H - 20);
  g.fillStyle = '#4E7A5C'; g.beginPath(); g.arc(W * 0.25, H / 2, 26, 0, TAU); g.fill(); g.font = 'bold 54px sans-serif'; g.fillText('50', W * 0.62, H * 0.68);
  g.fillStyle = '#F2E8CE'; g.fillRect(W * 0.42, 0, W * 0.16, H);
});

// ------------------------------------------------------------------ props
const SACK_GEO = gc('sackg', () => { const g = new THREE.SphereGeometry(0.22, 18, 12); g.scale(1, 0.72, 0.85); return g; });
export const Sack = ({p, r = 0}) => (
  <group position={p} rotation={[0, r, 0]}>
    <mesh geometry={SACK_GEO} material={mat('sack', {map: burlapTex(), roughness: 1})} castShadow receiveShadow position={[0, 0.15, 0]} />
    <mesh geometry={SACK_GEO} material={inkM} position={[0, 0.15, 0]} scale={1.07} />
    <Cyl rt={0.03} rb={0.06} h={0.07} p={[0, 0.33, 0]} c="#A07E4C" ink={0.01} />
  </group>
);
export const SackPile = ({p, n = 9, seed = 1}) => {
  const r = rnd(seed); const items = [];
  for (let i = 0; i < n; i++) { const row = Math.floor(i / 4), col = i % 4; items.push([col * 0.42 - 0.63 + (r() - 0.5) * 0.06 + row * 0.2, row * 0.28, (r() - 0.5) * 0.3, r() * 3]); }
  return <group position={p}>{items.map(([x, y, z, a], i) => <Sack key={i} p={[x, y, z]} r={a} />)}</group>;
};
export const TurfRoll = ({p, r = [0, 0, 0], len = 1.2}) => (
  <group position={p} rotation={r}>
    <Cyl rt={0.16} h={len} r={[0, 0, Math.PI / 2]} m={mat('turf', {map: turfTex(), roughness: 1})} ink={0.016} />
    {[-1, 1].map((s) => <mesh key={s} position={[s * (len / 2 + 0.002), 0, 0]} rotation={[0, s * Math.PI / 2, 0]}><ringGeometry args={[0.03, 0.16, 24]} /><meshBasicMaterial color="#2F7A34" side={THREE.DoubleSide} /></mesh>)}
  </group>
);
export const Bulb = ({p, wire = 0.4, on = true, I = 1.6}) => (
  <group position={p}>
    <mesh position={[0, wire / 2, 0]} material={mat('wire', {color: '#1A1A1A'})}><cylinderGeometry args={[0.006, 0.006, wire, 6]} /></mesh>
    <Cyl rt={0.035} h={0.06} p={[0, 0.02, 0]} c="#2A2A2E" ink={0.008} />
    <mesh position={[0, -0.05, 0]} material={on ? glow('#FFE7A0') : mat('bulboff', {color: '#DDD'})}><sphereGeometry args={[0.055, 14, 10]} /></mesh>
    {on && <pointLight position={[0, -0.1, 0]} color="#FFC870" intensity={I} distance={3.2} decay={2} />}
  </group>
);
// a bundle stack of notes on a pallet
export const MoneyPallet = ({p, h = 4, r = 0}) => {
  const side = mat('noteSide', {map: noteTex(), roughness: 0.9}), top = mat('noteTop', {map: noteTopTex(), roughness: 0.9});
  const mats = [side, side, top, side, side, side];
  const g = gc('bundle', () => new THREE.BoxGeometry(0.34, 0.12, 0.17));
  const items = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < 3; x++) for (let z = 0; z < 4; z++) items.push([(x - 1) * 0.35, 0.18 + y * 0.125, (z - 1.5) * 0.18]);
  return (
    <group position={p} rotation={[0, r, 0]}>
      <Box s={[1.15, 0.12, 0.8]} p={[0, 0.06, 0]} c="#A87A4A" rad={0.01} ink={0.012} />
      {items.map((q, i) => <mesh key={i} geometry={g} material={mats} position={q} castShadow />)}
      <mesh position={[0, 0.12 + h * 0.0625, 0]} material={inkM} scale={[1.08, 1.02, 1.06]}><boxGeometry args={[1.05, h * 0.125, 0.72]} /></mesh>
    </group>
  );
};
const Notes = ({p, n = 8, seed = 4, spread = 1.2}) => { const r = rnd(seed);
  return <group position={p}>{Array.from({length: n}, (_, i) => <mesh key={i} position={[(r() - 0.5) * spread, 0.004 + i * 0.001, (r() - 0.5) * spread]} rotation={[-Math.PI / 2, 0, r() * 3]} material={mat('loose', {color: '#93BD9C', side: THREE.DoubleSide})}><planeGeometry args={[0.24, 0.11]} /></mesh>)}</group>; };
// broken concrete hole: dark pit, jagged chunks, rebar ends
export const FloorHole = ({p, R = 0.55, glowUp = true}) => { const r = rnd(12);
  return (
    <group position={p}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, 0]}><circleGeometry args={[R, 28]} /><meshBasicMaterial color="#140C08" /></mesh>
      {Array.from({length: 14}, (_, i) => { const a = (i / 14) * TAU + r() * 0.2, d = R + 0.02 + r() * 0.12, s = 0.1 + r() * 0.12;
        return <Box key={i} s={[s, 0.06 + r() * 0.08, s * (0.7 + r() * 0.5)]} p={[Math.cos(a) * d, 0.03, Math.sin(a) * d]} r={[r() * 0.5, a, r() * 0.4]} c="#A4A6A2" rad={0.015} ink={0.012} />; })}
      {Array.from({length: 6}, (_, i) => { const a = (i / 6) * TAU + 0.3; return <mesh key={'rb' + i} position={[Math.cos(a) * R * 0.92, 0.02, Math.sin(a) * R * 0.92]} rotation={[0, -a, 0.9]} material={mat('rebar', {color: '#6A4A36', metalness: 0.4})}><cylinderGeometry args={[0.012, 0.012, 0.32, 6]} /></mesh>; })}
      {glowUp && <pointLight position={[0, -0.3, 0]} color="#FFB45A" intensity={2.2} distance={2.6} decay={2} />}
    </group>
  );
};
export const VaultDoor = ({p, r = [0, 0, 0], R = 1.15}) => (
  <group position={p} rotation={r}>
    <Cyl rt={R + 0.18} h={0.16} r={[Math.PI / 2, 0, 0]} c="#6E767C" ink={0.025} seg={40} />
    <Cyl rt={R} h={0.26} p={[0, 0, 0.08]} r={[Math.PI / 2, 0, 0]} m={mat('vsteel', {color: '#B5BDC2', metalness: 0.65, roughness: 0.35})} ink={0.02} seg={40} />
    {Array.from({length: 12}, (_, i) => { const a = (i / 12) * TAU; return <Cyl key={i} rt={0.05} h={0.06} p={[Math.cos(a) * (R - 0.12), Math.sin(a) * (R - 0.12), 0.23]} r={[Math.PI / 2, 0, 0]} c="#8A9298" ink={0.008} />; })}
    <mesh position={[0, 0, 0.215]}><torusGeometry args={[R * 0.62, 0.025, 8, 40]} /><meshStandardMaterial color="#7C848A" metalness={0.6} roughness={0.4} /></mesh>
    {/* the wheel handle, still locked */}
    <group position={[0, 0, 0.32]}>
      <mesh material={mat('wheel', {color: '#C9A44A', metalness: 0.7, roughness: 0.3})}><torusGeometry args={[0.36, 0.035, 10, 32]} /></mesh>
      {[0, 1, 2].map((k) => <mesh key={k} rotation={[0, 0, (k * Math.PI) / 3]} material={mat('wheel', {})}><cylinderGeometry args={[0.025, 0.025, 0.72, 8]} /></mesh>)}
      <Cyl rt={0.09} h={0.08} r={[Math.PI / 2, 0, 0]} c="#C9A44A" ink={0.01} />
    </group>
    {/* padlock on the clasp: the lock is untouched */}
    <Box s={[0.34, 0.12, 0.08]} p={[R + 0.05, 0, 0.26]} c="#8A9298" rad={0.02} ink={0.01} />
    <group position={[R + 0.2, -0.14, 0.3]}>
      <Box s={[0.2, 0.2, 0.08]} c="#C9A44A" rad={0.03} ink={0.012} />
      <mesh position={[0, 0.14, 0]}><torusGeometry args={[0.065, 0.018, 8, 16, Math.PI]} /><meshStandardMaterial color="#9AA2A8" metalness={0.7} /></mesh>
    </group>
  </group>
);
// small open-bed pickup truck (dirt sacks on the back)
export const Pickup = ({p, r = 0, color = '#E0E0D6', load = true}) => (
  <group position={p} rotation={[0, r, 0]} scale={0.78}>
    <Box s={[1.5, 0.9, 1.7]} p={[1.15, 0.95, 0]} c={color} rad={0.18} />
    <Box s={[1.2, 0.5, 1.58]} p={[1.15, 1.25, 0]} m={mat('pglass', {color: '#3E5A72', roughness: 0.2, metalness: 0.2})} rad={0.12} ink={0.012} />
    <Box s={[4.0, 0.42, 1.8]} p={[0.0, 0.55, 0]} c={color} rad={0.1} />
    {[[-1.9, 0.82, 0, [0.08, 0.5, 1.8]], [-0.2, 0.82, 0.86, [3.4, 0.5, 0.08]], [-0.2, 0.82, -0.86, [3.4, 0.5, 0.08]]].map(([x, y, z, s], i) => <Box key={i} s={s} p={[x, y, z]} c={color} rad={0.03} ink={0.015} />)}
    {[[1.3, 0.85], [1.3, -0.85], [-1.2, 0.85], [-1.2, -0.85]].map(([x, z], i) => <group key={i} position={[x, 0.34, z]}><Cyl rt={0.34} h={0.24} r={[Math.PI / 2, 0, 0]} c="#202024" ink={0.02} /><Cyl rt={0.16} h={0.26} r={[Math.PI / 2, 0, 0]} c="#B8BCC0" ink={0} /></group>)}
    {load && <SackPile p={[-0.7, 0.85, 0]} n={8} seed={7} />}
  </group>
);
const Lamp = ({p}) => (<group position={p}>
  <Cyl rt={0.05} rb={0.07} h={3.2} p={[0, 1.6, 0]} c="#3A4048" ink={0.012} />
  <Box s={[0.7, 0.08, 0.08]} p={[0.3, 3.2, 0]} c="#3A4048" rad={0.02} ink={0.012} />
  <Box s={[0.3, 0.1, 0.18]} p={[0.62, 3.13, 0]} c="#3A4048" rad={0.03} ink={0.012} />
</group>);
const Planter = ({p}) => (<group position={p}>
  <Cyl rt={0.26} rb={0.2} h={0.4} p={[0, 0.2, 0]} c="#B86A44" ink={0.014} />
  {[0, 1, 2, 3, 4].map((i) => <mesh key={i} position={[Math.cos(i * 1.3) * 0.1, 0.55 + (i % 2) * 0.1, Math.sin(i * 1.3) * 0.1]} castShadow><sphereGeometry args={[0.17, 12, 10]} /><meshStandardMaterial color={i % 2 ? '#4E9A44' : '#5FAE50'} roughness={0.9} /></mesh>)}
</group>);

// ------------------------------------------------------------------ SET 1: the vault room (bank basement)
export const VaultRoom = ({full = false, hole = true}) => (
  <group>
    <SceneBg c="#1A2430" />
    <hemisphereLight args={['#CFE6F4', '#4A4038', 1.05]} />
    <directionalLight position={[2, 6, 4]} intensity={0.7} color="#D8ECFF" castShadow shadow-mapSize={[2048, 2048]} />
    <pointLight position={[-2.5, 3.0, 1.5]} color="#FFC27A" intensity={7} distance={10} decay={2} />
    <pointLight position={[3.3, 2.9, -1.6]} color="#FFB05A" intensity={6} distance={6} decay={2} />
    <mesh position={[0, 4, 0]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[10, 8]} /><meshStandardMaterial color="#26343E" side={THREE.DoubleSide} /></mesh>
    {/* floor and walls */}
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={mat('vfloor', {map: tileTex(), roughness: 0.7})}><planeGeometry args={[10, 8]} /></mesh>
    <Box s={[10, 4, 0.3]} p={[0, 2, -3.6]} c="#4E7486" rad={0.02} ink={0.02} />
    <Box s={[0.3, 4, 8]} p={[-4.9, 2, 0]} c="#36505E" rad={0.02} ink={0.02} />
    <Box s={[0.3, 4, 8]} p={[4.9, 2, 0]} c="#36505E" rad={0.02} ink={0.02} />
    {/* wall trim and steel panels */}
    {[-3, -1, 1, 3].map((x) => <Box key={x} s={[1.7, 2.6, 0.06]} p={[x, 1.7, -3.42]} c="#4A6A78" rad={0.03} ink={0.012} />)}
    <Box s={[10, 0.25, 0.1]} p={[0, 0.12, -3.42]} c="#2A3A44" rad={0.02} ink={0.012} />
    <VaultDoor p={[3.3, 1.45, -3.38]} />
    {/* deposit shelves on the left wall */}
    {[0, 1, 2].map((y) => <Box key={y} s={[0.5, 0.06, 3.4]} p={[-4.5, 0.55 + y * 0.9, -1.0]} c="#8A949A" rad={0.01} ink={0.012} />)}
    {[-2.6, 0.6].map((z) => <Box key={z} s={[0.06, 2.4, 0.06]} p={[-4.3, 1.2, z]} c="#6A747A" rad={0.01} ink={0.01} />)}
    {/* money: full pallets before, empty pallets + loose notes after */}
    {full
      ? [[-1.8, -2.0], [-0.4, -2.0], [1.0, -2.0], [-1.8, -0.8], [-0.4, -0.8]].map(([x, z], i) => <MoneyPallet key={i} p={[x, 0, z]} h={5 - (i % 2)} />)
      : <>{[[-1.8, -2.0], [-0.4, -2.0], [1.0, -2.0], [-1.8, -0.8], [-0.4, -0.8]].map(([x, z], i) => <Box key={i} s={[1.15, 0.12, 0.8]} p={[x, 0.06, z]} c="#A87A4A" rad={0.01} ink={0.012} />)}
          <Notes p={[-0.8, 0.12, -1.0]} n={10} spread={2.2} /></>}
    {full && [[-4.5, 0.62, -2.2], [-4.5, 1.52, -1.4], [-4.5, 0.62, -0.2]].map((q, i) => <MoneyPallet key={'s' + i} p={q} h={2} r={Math.PI / 2} />)}
    {hole && <FloorHole p={[1.2, 0, 0.4]} />}
    {hole && !full && <>{[0, 1, 2].map((i) => <mesh key={i} position={[1.2 + (i - 1) * 0.7, 0.01, 0.4 + (i % 2) * 0.5 - 0.8]} rotation={[-Math.PI / 2, 0, i]}><circleGeometry args={[0.35, 16]} /><meshStandardMaterial color="#7A5A3A" roughness={1} transparent opacity={0.65} /></mesh>)}</>}
    {/* ceiling lamp cage + camera */}
    <Box s={[1.6, 0.08, 0.3]} p={[-1, 3.9, -1]} c="#2A3238" rad={0.02} ink={0.01} />
    <mesh position={[-1, 3.84, -1]} material={glow('#FFF1D0')}><boxGeometry args={[1.4, 0.03, 0.2]} /></mesh>
    <group position={[4.6, 3.5, -3.2]} rotation={[0.4, -0.7, 0]}><Box s={[0.3, 0.18, 0.18]} c="#E8E8E2" rad={0.04} ink={0.012} /><mesh position={[0, 0, 0.1]} material={glow('#FF3A3A')}><sphereGeometry args={[0.02, 8, 8]} /></mesh></group>
  </group>
);

// ------------------------------------------------------------------ SET 2: the street (bank across from the grass shop)
export const StreetSet = ({truck = true, shopOpen = true}) => (
  <group>
    <SceneBg c="#8EC8E8" /><SkyDome />
    <hemisphereLight args={['#FFF6E6', '#7A6A58', 1.0]} />
    <directionalLight position={[6, 10, 6]} intensity={1.3} color="#FFF0D6" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-16} shadow-camera-right={16} shadow-camera-top={16} shadow-camera-bottom={-16} />
    {/* road (along x), curbs, pavements */}
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={mat('asph', {map: asphaltTex(), roughness: 0.95})}><planeGeometry args={[40, 7]} /></mesh>
    {Array.from({length: 12}, (_, i) => <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[-16 + i * 3, 0.005, 0]} material={glow('#F2EEE0')}><planeGeometry args={[1.4, 0.14]} /></mesh>)}
    {[-1, 1].map((s) => <group key={s}>
      <Box s={[40, 0.18, 0.25]} p={[0, 0.09, s * 3.6]} c="#BEB8AC" rad={0.03} ink={0.012} />
      <Box s={[40, 0.16, 3.2]} p={[0, 0.08, s * 5.3]} c="#D0C8B8" rad={0.02} ink={0} />
    </group>)}
    {Array.from({length: 26}, (_, i) => <mesh key={'pv' + i} rotation={[-Math.PI / 2, 0, 0]} position={[-19.5 + i * 1.6, 0.165, -5.3]}><planeGeometry args={[0.02, 3.2]} /><meshBasicMaterial color="#A89E8C" /></mesh>)}
    {/* the BANK (far side, z < 0) */}
    <group position={[2.5, 0.16, -8.4]}>
      <Box s={[11, 5.2, 3.5]} p={[0, 2.6, 0]} m={mat('stone', {map: stoneTex(), roughness: 0.9})} rad={0.05} ink={0.03} />
      <Box s={[11.6, 0.5, 3.9]} p={[0, 5.35, 0.1]} c="#CDBE9E" rad={0.06} ink={0.025} />
      <Box s={[11.2, 0.3, 0.5]} p={[0, 0.15, 2.0]} c="#BFB298" rad={0.03} ink={0.015} />
      <Box s={[10.8, 0.3, 0.5]} p={[0, 0.45, 2.3]} c="#C8BCA2" rad={0.03} ink={0.015} />
      {[-4, -2.4, 2.4, 4].map((x) => <group key={x}><Cyl rt={0.28} h={4.2} p={[x, 2.7, 2.0]} c="#EDE4D0" ink={0.02} /><Box s={[0.8, 0.22, 0.8]} p={[x, 4.9, 2.0]} c="#E2D8C0" rad={0.03} ink={0.015} /></group>)}
      <Box s={[2.2, 3.0, 0.2]} p={[0, 1.95, 1.82]} c="#3A2A20" rad={0.04} ink={0.02} />
      <Box s={[0.06, 2.9, 0.06]} p={[0, 1.95, 1.94]} c="#C9A44A" rad={0.01} ink={0} />
      {[-3.2, 3.2].map((x) => <group key={'w' + x}><Box s={[1.2, 1.7, 0.12]} p={[x, 2.6, 1.8]} m={mat('bwin', {color: '#5E7E96', roughness: 0.25, metalness: 0.2})} rad={0.03} ink={0.02} />
        {[0, 1, 2, 3].map((k) => <Box key={k} s={[0.04, 1.6, 0.04]} p={[x - 0.45 + k * 0.3, 2.6, 1.88]} c="#2E3238" rad={0.01} ink={0} />)}</group>)}
      <Sign k="bank" text="BANK" w={4.2} h={0.9} p={[0, 4.25, 1.9]} opt={{bg: '#1E3A6A', border: '#E2B456', size: 150, font: 'serif'}} />
      <Box s={[0.8, 0.5, 0.12]} p={[-1.7, 1.3, 1.95]} c="#2E3E62" rad={0.03} ink={0.012} />
    </group>
    {/* the GRASS SHOP (near side, z > 0): small house with green awning */}
    <group position={[-3.6, 0.16, 8.6]} rotation={[0, Math.PI, 0]}>
      <Box s={[5.4, 3.3, 3.2]} p={[0, 1.65, 0]} c="#F0D7A6" rad={0.05} ink={0.03} />
      <Box s={[5.8, 0.35, 3.6]} p={[0, 3.45, 0]} c="#B4553A" rad={0.06} ink={0.025} />
      {/* awning stripes */}
      {Array.from({length: 9}, (_, i) => <Box key={i} s={[0.6, 0.06, 1.2]} p={[-2.4 + i * 0.6, 2.7, 2.1]} r={[0.38, 0, 0]} c={i % 2 ? '#F4F0E2' : '#3E9A4A'} rad={0.01} ink={0.012} />)}
      <Box s={[2.3, 1.5, 0.1]} p={[-1.1, 1.25, 1.62]} m={mat('swin', {color: '#7AA0B0', roughness: 0.2, metalness: 0.15})} rad={0.03} ink={0.02} />
      <Box s={[1.0, 2.2, 0.1]} p={[1.5, 1.1, 1.62]} c={shopOpen ? '#2A2420' : '#6A4A32'} rad={0.03} ink={0.02} />
      <Sign k="grass" text="PLASTIC GRASS" w={4.4} h={0.75} p={[0, 3.05, 1.82]} opt={{bg: '#2E8A3E', border: '#F6E9B0', size: 108}} />
      {/* turf rolls in the window and outside */}
      {[0, 1, 2].map((i) => <TurfRoll key={i} p={[-1.6 + i * 0.25, 0.16 + (i % 2) * 0.33, 2.2 + (i % 2) * 0.05]} r={[0, 0.1, 0]} len={1.3} />)}
      {[0, 1].map((i) => <TurfRoll key={'u' + i} p={[-2.6, 0.75, 1.9 + i * 0.4]} r={[0, Math.PI / 2, Math.PI / 2]} len={1.4} />)}
      <SackPile p={[0.4, 0.0, 2.3]} n={6} seed={3} />
      <Planter p={[2.4, 0, 2.0]} />
    </group>
    {truck && <Pickup p={[-0.2, 0, 3.0]} r={Math.PI} color="#E6E2D4" />}
    <PoliceCar p={[6.5, 0, -2.0]} rotY={0} civil color="#D24A36" />
    <group scale={0.82}><PoliceCar p={[-10, 0, -1.6]} rotY={0} civil color="#3C7AC0" /></group>
    {[-9, 8.6].map((x) => <Lamp key={x} p={[x, 0.16, -4.4]} />)}
    {[-7, 5].map((x) => <Planter key={x} p={[x, 0.16, -4.6]} />)}
    {/* far buildings to close the frame */}
    {[[-12, '#E8C8A0', 6], [12.5, '#C8D8C0', 5]].map(([x, c, h]) => <Box key={x} s={[7, h, 3]} p={[x, h / 2 + 0.16, -9]} c={c} rad={0.05} ink={0.025} />)}
  </group>
);

// ------------------------------------------------------------------ SET 3: underground cutaway (master explainer image)
// shop (left) -> road (middle) -> bank (right). One soil face (z = 0) with real openings: the shop shaft, the tunnel,
// the break-through hole in the 1 m concrete slab, and the vault room. Rooms are built behind the openings.
const earthFaceTex = () => { const base = earthTex(); const t = base.clone(); t.needsUpdate = true; t.repeat.set(1 / 6, 1 / 6); t.offset.set(0, 1); return t; };
export const CutawaySet = ({dug = 1}) => {
  const TY0 = -3.35, TY1 = -2.25, SL = -1.65, VC = -0.25;   // tunnel floor / ceiling, vault floor (slab top), vault ceiling
  const sx0 = -7.9, sx1 = -6.7, vx0 = 5.2, vx1 = 8.8, hx0 = 6.75, hx1 = 7.25;
  const through = dug >= 1;
  const xE = through ? hx1 : sx1 + (hx0 - 0.2 - sx1) * dug;
  const face = useMemo(() => {
    const sh = new THREE.Shape(); sh.moveTo(-11, -6); sh.lineTo(11, -6); sh.lineTo(11, 0); sh.lineTo(-11, 0); sh.closePath();
    const h = new THREE.Path(); const P = (x, y) => h.lineTo(x, y);
    h.moveTo(sx0, 0); P(sx0, TY0); P(xE, TY0); P(xE, TY1);
    if (through) { P(hx1, SL); P(vx1, SL); P(vx1, VC); P(vx0, VC); P(vx0, SL); P(hx0, SL); P(hx0, TY1); }
    P(sx1, TY1); P(sx1, 0); h.closePath(); sh.holes.push(h);
    if (!through) { const v = new THREE.Path(); v.moveTo(vx0, VC); v.lineTo(vx0, SL); v.lineTo(vx1, SL); v.lineTo(vx1, VC); v.closePath(); sh.holes.push(v); }
    return new THREE.ShapeGeometry(sh, 4);
  }, [xE, through]);
  const earthM = gc('earthFaceM', () => new THREE.MeshStandardMaterial({map: earthFaceTex(), roughness: 1}));
  const cutM = mat('cutEarth', {color: '#5E4430', roughness: 1});
  const conc = mat('slab', {color: '#A9ABA6', roughness: 0.9});
  const D = 1.2;   // tunnel depth into the face
  return (
    <group>
      <SceneBg c="#9CCDE6" /><SkyDome />
      <hemisphereLight args={['#FFF6E6', '#5A4632', 0.95]} />
      <directionalLight position={[4, 12, 9]} intensity={1.15} color="#FFF0D6" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-14} shadow-camera-right={14} shadow-camera-top={10} shadow-camera-bottom={-10} />
      {/* soil face + its outline on the outer edge */}
      <mesh geometry={face} material={earthM} receiveShadow />
      {[[0, -6, 22.12, 0.06], [-11, -3, 0.06, 6.06], [11, -3, 0.06, 6.06]].map(([x, y, w, h], i) => <Box key={'fr' + i} s={[w, h, 0.03]} p={[x, y, 0.005]} c={INK} rad={0.005} ink={0} />)}
      {[-11, 11].map((x) => <mesh key={x} position={[x, -3, -2.15]} rotation={[0, x < 0 ? -Math.PI / 2 : Math.PI / 2, 0]} material={cutM}><planeGeometry args={[4.3, 6]} /></mesh>)}
      {/* concrete slab under the vault (1 m of iron and concrete) */}
      {(through ? [[vx0, hx0], [hx1, vx1]] : [[vx0, vx1]]).map(([x0, x1], i) => <mesh key={i} position={[(x0 + x1) / 2, (TY1 + SL) / 2, 0.006]} material={conc}><planeGeometry args={[x1 - x0, SL - TY1]} /></mesh>)}
      {Array.from({length: 9}, (_, i) => <mesh key={'rb' + i} position={[vx0 + 0.2 + i * 0.4, (TY1 + SL) / 2, 0.01]} material={mat('rebar', {color: '#6A4A36'})}><circleGeometry args={[0.03, 8]} /></mesh>)}
      {/* tunnel interior: lit back wall with plastic, floor, ceiling, props, bulbs */}
      <group>
        <mesh position={[(sx1 + xE) / 2, (TY0 + TY1) / 2, -D]} material={mat('tback', {color: '#4A3626', roughness: 1})}><planeGeometry args={[xE - sx1 + 0.2, TY1 - TY0]} /></mesh>
        <mesh position={[(sx1 + xE) / 2, (TY0 + TY1) / 2, -D + 0.04]} material={mat('plastic', {map: plasticTex(), transparent: true, opacity: 0.5, roughness: 0.3})}><planeGeometry args={[xE - sx1, TY1 - TY0 - 0.04]} /></mesh>
        <mesh position={[(sx1 + xE) / 2, TY0, -D / 2]} rotation={[-Math.PI / 2, 0, 0]} material={mat('tfloor', {color: '#6A4E34', roughness: 1})}><planeGeometry args={[xE - sx1 + 0.2, D]} /></mesh>
        <mesh position={[(sx1 + xE) / 2, TY1, -D / 2]} rotation={[Math.PI / 2, 0, 0]} material={cutM}><planeGeometry args={[xE - sx1 + 0.2, D]} /></mesh>
        {!through && <mesh position={[xE, (TY0 + TY1) / 2, -D / 2]} rotation={[0, -Math.PI / 2, 0]} material={cutM}><planeGeometry args={[D, TY1 - TY0]} /></mesh>}
        {Array.from({length: Math.max(0, Math.floor((xE - sx1 - 0.4) / 1.5))}, (_, i) => { const x = sx1 + 0.7 + i * 1.5; return <group key={i}>
          <Box s={[0.09, TY1 - TY0, 0.09]} p={[x, (TY0 + TY1) / 2, -D + 0.1]} c="#A0784A" rad={0.01} ink={0.008} />
          <Box s={[0.1, 0.09, D]} p={[x, TY1 - 0.045, -D / 2]} c="#A0784A" rad={0.01} ink={0.008} />
          {i % 2 === 0 && <Bulb p={[x + 0.75, TY1 - 0.18, -D + 0.25]} wire={0.1} I={0.75} />}
        </group>; })}
        <mesh position={[(sx1 + xE) / 2, TY1 - 0.08, -D / 2]} rotation={[0, 0, Math.PI / 2]} material={mat('wire', {color: '#1A1A1A'})}><cylinderGeometry args={[0.008, 0.008, xE - sx1, 6]} /></mesh>
        {!through && <SackPile p={[xE - 0.7, TY0, -0.5]} n={4} seed={4} />}
      </group>
      {/* shop shaft with ladder */}
      <mesh position={[(sx0 + sx1) / 2, TY0 / 2, -D]} material={mat('tback', {})}><planeGeometry args={[sx1 - sx0, -TY0]} /></mesh>
      {[sx0, sx1].map((x, i) => <mesh key={i} position={[x, TY0 / 2, -D / 2]} rotation={[0, i ? -Math.PI / 2 : Math.PI / 2, 0]} material={cutM}><planeGeometry args={[D, -TY0]} /></mesh>)}
      {[-0.32, 0.28].map((dx) => <Box key={dx} s={[0.06, -TY0 + 0.4, 0.06]} p={[(sx0 + sx1) / 2 + dx, TY0 / 2 + 0.2, -0.5]} c="#B08A52" rad={0.01} ink={0.008} />)}
      {Array.from({length: 7}, (_, i) => <Box key={'r' + i} s={[0.62, 0.04, 0.05]} p={[(sx0 + sx1) / 2 - 0.02, TY0 + 0.4 + i * 0.45, -0.5]} c="#B08A52" rad={0.01} ink={0.006} />)}
      <Bulb p={[(sx0 + sx1) / 2, -1.2, -0.7]} wire={0.2} />
      {/* vault room behind its opening */}
      <group>
        <mesh position={[(vx0 + vx1) / 2, (SL + VC) / 2, -2.4]} material={mat('vwall2', {color: '#56788A'})}><planeGeometry args={[vx1 - vx0, VC - SL]} /></mesh>
        {[[vx0, hx0], [hx1, vx1]].map(([x0, x1], i) => <mesh key={i} position={[(x0 + x1) / 2, SL, -1.2]} rotation={[-Math.PI / 2, 0, 0]} material={mat('vfloor', {map: tileTex(), roughness: 0.7})}><planeGeometry args={[x1 - x0, 2.4]} /></mesh>)}
        {through && <mesh position={[7, SL, -1.65]} rotation={[-Math.PI / 2, 0, 0]} material={mat('vfloor', {})}><planeGeometry args={[0.5, 1.5]} /></mesh>}
        <mesh position={[(vx0 + vx1) / 2, VC, -1.2]} rotation={[Math.PI / 2, 0, 0]} material={mat('vceil', {color: '#2A3A44'})}><planeGeometry args={[vx1 - vx0, 2.4]} /></mesh>
        {[vx0, vx1].map((x, i) => <mesh key={i} position={[x, (SL + VC) / 2, -1.2]} rotation={[0, i ? -Math.PI / 2 : Math.PI / 2, 0]} material={mat('vside', {color: '#3E5A68'})}><planeGeometry args={[2.4, VC - SL]} /></mesh>)}
        <MoneyPallet p={[5.9, SL, -1.7]} h={4} />
        <MoneyPallet p={[8.1, SL, -1.7]} h={4} />
        <VaultDoor p={[7.0, (SL + VC) / 2, -2.36]} R={0.52} />
        <pointLight position={[7, VC - 0.2, -0.8]} color="#FFE2B0" intensity={2.5} distance={4} decay={2} />
        {through && <FloorHole p={[7, SL, -0.4]} R={0.26} glowUp />}
      </group>
      {/* surface: pavement, road with cars */}
      <Box s={[22, 0.18, 4.3]} p={[0, -0.09, -2.15]} c="#B8B0A2" rad={0.02} ink={0.015} />
      <mesh position={[0, 0.005, -2.15]} rotation={[-Math.PI / 2, 0, 0]} material={mat('asph', {map: asphaltTex()})}><planeGeometry args={[6.4, 4.3]} /></mesh>
      {[-2, 0, 2].map((x) => <mesh key={x} position={[x, 0.01, -2.15]} rotation={[-Math.PI / 2, 0, 0]} material={glow('#F2EEE0')}><planeGeometry args={[1.0, 0.1]} /></mesh>)}
      <group scale={0.62}><PoliceCar p={[-1.6, 0.02, -2.2]} rotY={0} civil color="#D24A36" /><PoliceCar p={[2.6, 0.02, -4.8]} rotY={Math.PI} civil color="#3C7AC0" /></group>
      {/* the grass shop (left) and the bank (right) on the surface */}
      <group position={[-7.4, 0, -2.2]}>
        <Box s={[3.8, 2.8, 3.0]} p={[0, 1.4, 0]} c="#F0D7A6" rad={0.04} ink={0.025} />
        <Box s={[4.1, 0.3, 3.3]} p={[0, 2.95, 0]} c="#B4553A" rad={0.05} ink={0.02} />
        <Sign k="grass" text="PLASTIC GRASS" w={3.2} h={0.56} p={[0, 2.45, 1.56]} opt={{bg: '#2E8A3E', border: '#F6E9B0', size: 108}} />
        {[0, 1].map((i) => <TurfRoll key={i} p={[-1.0 + i * 0.35, 0.17, 1.8]} len={1.0} />)}
        <SackPile p={[0.9, 0, 1.9]} n={5} seed={9} />
      </group>
      <group position={[7.0, 0, -2.4]}>
        <Box s={[4.6, 3.6, 3.2]} p={[0, 1.8, 0]} m={mat('stone', {map: stoneTex()})} rad={0.04} ink={0.025} />
        <Box s={[4.9, 0.35, 3.5]} p={[0, 3.75, 0]} c="#CDBE9E" rad={0.05} ink={0.02} />
        {[-1.6, 1.6].map((x) => <Cyl key={x} rt={0.18} h={2.9} p={[x, 1.6, 1.7]} c="#EDE4D0" ink={0.015} />)}
        <Sign k="bank" text="BANK" w={2.6} h={0.6} p={[0, 3.05, 1.65]} opt={{bg: '#1E3A6A', border: '#E2B456', size: 150, font: 'serif'}} />
      </group>
    </group>
  );
};

// ------------------------------------------------------------------ SET 4: shop back room (dirt sacks, the tunnel opening)
export const ShopBackroom = () => (
  <group>
    <SceneBg c="#2A2018" />
    <hemisphereLight args={['#FFE6C2', '#3A2A1E', 0.55]} />
    <directionalLight position={[3, 5, 3]} intensity={0.35} color="#FFE2B0" castShadow shadow-mapSize={[2048, 2048]} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={mat('shopfloor', {color: '#8A7A64', roughness: 1})}><planeGeometry args={[9, 8]} /></mesh>
    <Box s={[9, 3.4, 0.25]} p={[0, 1.7, -3.2]} c="#C9A878" rad={0.02} ink={0.02} />
    <Box s={[0.25, 3.4, 7]} p={[-4.4, 1.7, 0]} c="#BC9A6C" rad={0.02} ink={0.02} />
    {/* stacked grass rolls (the cover) and the real cargo: dirt sacks */}
    {[0, 1, 2, 3].map((i) => <TurfRoll key={i} p={[-3.6, 0.16 + i * 0.32, -2.2 + (i % 2) * 0.1]} r={[0, Math.PI / 2, 0]} len={1.6} />)}
    <SackPile p={[1.6, 0, -2.4]} n={12} seed={5} />
    <SackPile p={[2.8, 0, -1.2]} n={8} seed={6} />
    {/* tunnel opening in the floor: hole + ladder + dirt mound */}
    <FloorHole p={[-0.6, 0, 0.2]} R={0.6} />
    <group position={[-0.6, 0, 0.2]} rotation={[0.18, 0, 0]}>
      {[-0.22, 0.22].map((x) => <Box key={x} s={[0.05, 1.4, 0.05]} p={[x, 0.2, -0.3]} c="#B08A52" rad={0.01} ink={0.008} />)}
      {[0, 1, 2].map((i) => <Box key={i} s={[0.48, 0.035, 0.04]} p={[0, -0.2 + i * 0.35, -0.3]} c="#B08A52" rad={0.01} ink={0.006} />)}
    </group>
    <mesh position={[0.5, 0.0, -0.4]} scale={[0.75, 0.32, 0.55]} castShadow><sphereGeometry args={[0.6, 18, 12, 0, TAU, 0, Math.PI / 2]} /><meshStandardMaterial color="#7A5A3A" roughness={1} /></mesh>
    <Bulb p={[-0.4, 2.7, -0.2]} wire={0.6} />
    <Box s={[1.4, 0.8, 0.7]} p={[3.3, 0.4, 1.4]} c="#8A6A44" rad={0.03} ink={0.015} />
    <mesh position={[3.3, 0.82, 1.4]} rotation={[-Math.PI / 2, 0, 0.3]}><planeGeometry args={[0.9, 0.6]} /><meshStandardMaterial color="#EEE3C6" /></mesh>
  </group>
);

// ------------------------------------------------------------------ SET 5: the car lot (flags, cars with price boards)
const Bunting = ({a, b, n = 14}) => {
  const items = [];
  for (let i = 0; i <= n; i++) { const t = i / n; const x = a[0] + (b[0] - a[0]) * t, z = a[2] + (b[2] - a[2]) * t, y = a[1] + (b[1] - a[1]) * t - Math.sin(t * Math.PI) * 0.35; items.push([x, y, z]); }
  const cols = ['#E2463A', '#F2C84A', '#3E9A4A', '#3C7AC0', '#F4F0E2'];
  return <group>{items.map(([x, y, z], i) => <mesh key={i} position={[x, y - 0.12, z]} rotation={[0, Math.atan2(b[0] - a[0], b[2] - a[2]) + Math.PI / 2, 0]}><coneGeometry args={[0.1, 0.24, 3]} /><meshStandardMaterial color={cols[i % 5]} side={THREE.DoubleSide} /></mesh>)}</group>;
};
export const CarLot = () => (
  <group>
    <SceneBg c="#9CCDE6" /><SkyDome />
    <hemisphereLight args={['#FFF6E6', '#7A6A58', 1.0]} />
    <directionalLight position={[5, 10, 6]} intensity={1.25} color="#FFF0D6" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-12} shadow-camera-right={12} shadow-camera-top={12} shadow-camera-bottom={-12} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={mat('asph', {map: asphaltTex()})}><planeGeometry args={[30, 20]} /></mesh>
    {Array.from({length: 6}, (_, i) => <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[-6.25 + i * 2.5, 0.006, -1.5]} material={glow('#F2EEE0')}><planeGeometry args={[0.08, 4]} /></mesh>)}
    <group scale={0.62}>
      {[['#D24A36', -8.0], ['#F2F0E8', -4.0], ['#3C7AC0', 0.0], ['#2A2A30', 4.0], ['#E8B83A', 8.0]].map(([c, x], i) => <group key={i} position={[x, 0, -2.4]} rotation={[0, Math.PI / 2, 0]}>
        <PoliceCar p={[0, 0, 0]} civil color={c} />
        <Box s={[0.05, 0.36, 0.5]} p={[0.55, 1.22, 0]} c="#FFF6DC" rad={0.01} ink={0.012} r={[0, 0, -0.71]} />
      </group>)}
    </group>
    {/* office cabin + big sign */}
    <group position={[-6.5, 0, -7.5]}>
      <Box s={[4, 2.6, 2.6]} p={[0, 1.3, 0]} c="#F4F0E6" rad={0.04} ink={0.025} />
      <Box s={[4.3, 0.25, 2.9]} p={[0, 2.72, 0]} c="#D24A36" rad={0.04} ink={0.02} />
      <Box s={[1.8, 1.1, 0.1]} p={[-0.6, 1.4, 1.32]} m={mat('swin', {color: '#7AA0B0', roughness: 0.2})} rad={0.02} ink={0.015} />
      <Box s={[0.9, 2.0, 0.1]} p={[1.2, 1.0, 1.32]} c="#5A3A28" rad={0.02} ink={0.015} />
    </group>
    <group position={[3.5, 0, -7.8]}>
      {[-2, 2].map((x) => <Cyl key={x} rt={0.07} h={3.8} p={[x, 1.9, 0]} c="#3A4048" ink={0.012} />)}
      <Sign k="cars" text="CARS FOR SALE" w={4.6} h={1.1} p={[0, 3.6, 0.05]} opt={{bg: '#D24A36', border: '#FFF2C2', fg: '#FFFFFF', size: 104}} />
    </group>
    {[[-11, 3, -5], [11, 3, -5]].map((q, i) => <Cyl key={i} rt={0.06} h={3} p={[q[0], 1.5, q[2]]} c="#3A4048" ink={0.01} />)}
    <Bunting a={[-11, 3, -5]} b={[-6.5, 2.9, -6.2]} n={8} /><Bunting a={[-1, 3.9, -7.8]} b={[11, 3, -5]} n={16} />
    <Bunting a={[-11, 3, -5]} b={[11, 3, -5]} n={30} />
  </group>
);

// ------------------------------------------------------------------ SET 6: highway stop (car-carrier truck + police)
const Hill = ({p, s, c}) => <mesh position={p} scale={s} receiveShadow><sphereGeometry args={[1, 24, 12, 0, TAU, 0, Math.PI / 2]} /><meshStandardMaterial color={c} roughness={1} /></mesh>;
export const CarCarrier = ({p, r = 0}) => (
  <group position={p} rotation={[0, r, 0]}>
    {/* cab */}
    <Box s={[2.0, 2.2, 2.2]} p={[6.2, 1.55, 0]} c="#D8462E" rad={0.2} />
    <Box s={[0.1, 0.9, 1.9]} p={[7.22, 1.95, 0]} m={mat('pglass', {color: '#3E5A72', roughness: 0.2, metalness: 0.2})} rad={0.03} ink={0.012} />
    <Box s={[0.12, 0.5, 2.0]} p={[7.24, 0.85, 0]} c="#C9CDD2" rad={0.04} ink={0.012} />
    {/* trailer: two decks */}
    <Box s={[11.5, 0.22, 2.2]} p={[-0.6, 0.75, 0]} c="#5A6068" rad={0.04} />
    <Box s={[11.0, 0.14, 2.2]} p={[-0.6, 2.35, 0]} c="#5A6068" rad={0.03} />
    {Array.from({length: 8}, (_, i) => [-1, 1].map((s) => <Box key={i + '_' + s} s={[0.1, 1.6, 0.1]} p={[-6 + i * 1.5, 1.55, s * 1.05]} c="#5A6068" rad={0.01} ink={0.012} />))}
    {[[-5.4, 0.86], [-3.6, 0.86], [-1.4, 0.86], [0.4, 0.86], [3.4, 0.86], [5.0, 0.86], [6.2, 0.86]].concat([]).slice(0, 7).map(([x], i) => <group key={'w' + i} position={[x, 0.45, 0]}>
      {[-1, 1].map((z) => <group key={z} position={[0, 0, z * 1.1]}><Cyl rt={0.45} h={0.36} r={[Math.PI / 2, 0, 0]} c="#1E1E22" ink={0.02} /><Cyl rt={0.2} h={0.38} r={[Math.PI / 2, 0, 0]} c="#B8BCC0" ink={0} /></group>)}
    </group>)}
    {/* cars on both decks (scaled sedans) */}
    <group scale={0.48}>
      {[-10.5, -5.6, -0.7, 4.2].map((x, i) => <PoliceCar key={'l' + i} p={[x, 1.85, 0]} civil color={['#3C7AC0', '#F2F0E8', '#2A2A30', '#E8B83A'][i]} />)}
      {[-10.0, -5.0, 0.0].map((x, i) => <PoliceCar key={'u' + i} p={[x, 5.2, 0]} civil color={['#D24A36', '#4E9A6A', '#B8BCC4'][i]} />)}
    </group>
  </group>
);
export const HighwaySet = ({lights = 0}) => (
  <group>
    <SceneBg c="#F2C89A" fog={[40, 110]} /><SkyDome top="#6AA6D8" mid="#F0C89A" low="#F6D8B0" R={100} />
    <hemisphereLight args={['#FFE6C8', '#6A5A48', 1.0]} />
    <directionalLight position={[-8, 7, 5]} intensity={1.3} color="#FFD8A8" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-16} shadow-camera-right={16} shadow-camera-top={12} shadow-camera-bottom={-12} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[160, 120]} /><meshStandardMaterial color="#C8A868" roughness={1} /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} receiveShadow material={mat('asph', {map: asphaltTex()})}><planeGeometry args={[160, 7]} /></mesh>
    {Array.from({length: 30}, (_, i) => <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[-60 + i * 4, 0.02, 0]} material={glow('#F2EEE0')}><planeGeometry args={[2, 0.15]} /></mesh>)}
    {[-1, 1].map((s) => <mesh key={s} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, s * 3.3]} material={glow('#F2D24A')}><planeGeometry args={[160, 0.12]} /></mesh>)}
    {[[-30, -40, [26, 9, 12], '#B89060'], [10, -48, [34, 12, 14], '#A88458'], [45, -38, [22, 7, 10], '#C09A68'], [-55, -30, [20, 6, 8], '#B08A5A']].map(([x, z, s, c], i) => <Hill key={i} p={[x, 0, z]} s={s} c={c} />)}
    {[-24, -8, 14, 30].map((x, i) => <group key={i} position={[x, 0, -6 - (i % 2) * 3]}>
      <Cyl rt={0.12} rb={0.18} h={1.4} p={[0, 0.7, 0]} c="#7A5A3A" ink={0.012} />
      {[0, 1, 2].map((k) => <mesh key={k} position={[Math.cos(k * 2.1) * 0.4, 1.7 + k * 0.15, Math.sin(k * 2.1) * 0.3]} castShadow><dodecahedronGeometry args={[0.7, 1]} /><meshStandardMaterial color={['#6A8A3A', '#7A9A44', '#5E7E34'][k]} roughness={0.95} flatShading /></mesh>)}
    </group>)}
    <CarCarrier p={[0, 0, -1.5]} />
    <PoliceCar p={[-11.5, 0, 1.4]} rotY={0} light={lights} />
    <Box s={[0.5, 0.7, 0.5]} p={[-8.2, 0.35, 2.9]} c="#F28A2E" rad={0.08} ink={0.015} />
  </group>
);
