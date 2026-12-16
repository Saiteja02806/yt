// @ts-nocheck
// Episode 9 sets, v2 look (23 Nov 2026). User on v1: "the visuals were poor". Side-by-side with Ricks showed:
// our rooms were 3-4x darker (brightness 30-41 vs 132-165), every surface was a flat colour, there were no light
// shapes, the rooms were empty, and the dealer's black suit read as a silhouette. Here:
//  - every surface carries a DRAWN pattern (tiles, brick, gravel, planks, steel seams) in light, clean colours;
//  - visible light shapes: window light shafts, ceiling light panels, the sun with a glow, clouds;
//  - dressed rooms: clock, cork board, cabinet, plant, cooler, coat stand, money bags; fences, drums, crates outside.
import * as THREE from 'three';
import React from 'react';
import {toon, Inked, cylZ, inkBasic, Tank as TankOld} from './oilkit';
import {Card, pm} from './oilkit9';

// ------------------------------------------------------------------ drawn pattern textures (canvas, tiled)
const TX = {};
const canvasTex = (key, size, draw) => {
  if (TX[key]) return TX[key];
  const c = document.createElement('canvas'); c.width = c.height = size; const x = c.getContext('2d'); draw(x, size);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
  return (TX[key] = t);
};
const rnd = (seed) => { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
const shade = (hex, k) => { const c = new THREE.Color(hex); c.multiplyScalar(k); return '#' + c.getHexString(); };
export const P = {
  tiles: (base, grout = '#2a2a2a', n = 4) => canvasTex('tiles' + base + n, 512, (x, S) => {
    const r = rnd(7); const w = S / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { x.fillStyle = shade(base, 0.94 + r() * 0.1); x.fillRect(i * w, j * w, w, w); }
    x.strokeStyle = grout; x.lineWidth = 5; for (let i = 0; i <= n; i++) { x.beginPath(); x.moveTo(i * w, 0); x.lineTo(i * w, S); x.stroke(); x.beginPath(); x.moveTo(0, i * w); x.lineTo(S, i * w); x.stroke(); }
    x.strokeStyle = 'rgba(255,255,255,0.35)'; x.lineWidth = 4; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { x.beginPath(); x.moveTo(i * w + 8, j * w + 8); x.lineTo(i * w + w * 0.45, j * w + 8); x.stroke(); }
  }),
  brick: (base, mortar = '#3a2c26') => canvasTex('brick' + base, 512, (x, S) => {
    const r = rnd(3); const rows = 8, bw = S / 4, bh = S / rows; x.fillStyle = mortar; x.fillRect(0, 0, S, S);
    for (let j = 0; j < rows; j++) for (let i = -1; i < 5; i++) { const off = (j % 2) * bw / 2; x.fillStyle = shade(base, 0.9 + r() * 0.15); x.fillRect(i * bw + off + 3, j * bh + 3, bw - 6, bh - 6);
      x.fillStyle = 'rgba(255,255,255,0.18)'; x.fillRect(i * bw + off + 6, j * bh + 6, bw - 18, 5); }
  }),
  gravel: (base) => canvasTex('gravel' + base, 512, (x, S) => {
    const r = rnd(11); x.fillStyle = base; x.fillRect(0, 0, S, S);
    for (let k = 0; k < 2600; k++) { const px = r() * S, py = r() * S, rr = 2 + r() * 6; x.fillStyle = shade(base, 0.78 + r() * 0.36); x.beginPath(); x.ellipse(px, py, rr, rr * (0.6 + r() * 0.4), r() * 3, 0, 7); x.fill();
      if (rr > 6.5) { x.strokeStyle = 'rgba(70,50,35,0.25)'; x.lineWidth = 1.5; x.stroke(); } }
  }),
  planks: (base) => canvasTex('planks' + base, 512, (x, S) => {
    const r = rnd(5); const n = 6, h = S / n;
    for (let j = 0; j < n; j++) { x.fillStyle = shade(base, 0.9 + r() * 0.16); x.fillRect(0, j * h, S, h);
      x.strokeStyle = 'rgba(60,30,10,0.35)'; x.lineWidth = 2; for (let g = 0; g < 4; g++) { x.beginPath(); const y = j * h + 10 + r() * (h - 20); x.moveTo(0, y); x.bezierCurveTo(S * 0.3, y + 6, S * 0.6, y - 6, S, y + 3); x.stroke(); }
      x.fillStyle = '#2a1a10'; x.fillRect(0, j * h, S, 4); x.beginPath(); x.arc(S * 0.08, j * h + h / 2, 4, 0, 7); x.arc(S * 0.92, j * h + h / 2, 4, 0, 7); x.fill(); }
  }),
  steel: (base) => canvasTex('steel' + base, 512, (x, S) => {
    const r = rnd(13); x.fillStyle = base; x.fillRect(0, 0, S, S);
    for (let k = 0; k < 6; k++) { const px = r() * S; const g = x.createLinearGradient(px, 0, px + 30, 0); g.addColorStop(0, 'rgba(140,90,50,0)'); g.addColorStop(0.5, 'rgba(150,95,55,0.22)'); g.addColorStop(1, 'rgba(140,90,50,0)'); x.fillStyle = g; x.fillRect(px, S * r() * 0.5, 30, S * 0.6); }
    // bold, soft seams and rivets (thin dark ones twinkled on distant tanks)
    x.strokeStyle = '#8a8378'; x.lineWidth = 9; for (let i = 0; i < 4; i++) { x.beginPath(); x.moveTo(i * S / 4, 0); x.lineTo(i * S / 4, S); x.stroke(); }
    x.fillStyle = '#9c9589'; for (let i = 0; i < 4; i++) for (let j = 0; j < 10; j++) { x.beginPath(); x.arc(i * S / 4 + 14, j * S / 10 + 12, 6, 0, 7); x.fill(); }
  }),
  ceiling: () => canvasTex('ceiling', 512, (x, S) => {
    x.fillStyle = '#f2f0ea'; x.fillRect(0, 0, S, S); x.strokeStyle = '#b9b6ad'; x.lineWidth = 6;
    for (let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(i * S / 4, 0); x.lineTo(i * S / 4, S); x.stroke(); x.beginPath(); x.moveTo(0, i * S / 4); x.lineTo(S, i * S / 4); x.stroke(); }
  }),
  shaft: () => canvasTex('shaft', 256, (x, S) => {
    const g = x.createLinearGradient(0, 0, 0, S); g.addColorStop(0, 'rgba(255,236,150,0.75)'); g.addColorStop(1, 'rgba(255,236,150,0)'); x.fillStyle = g; x.fillRect(0, 0, S, S);
  }),
};
export const pt = (key, tex, rep, o = {}) => pm('pt' + key + rep.join(), '#ffffff', {tex, rep, tint: o.tint ?? 0.35});

// a soft additive beam of light (window shaft, lamp cone)
export const Shaft = ({w = 1.2, h = 3, opacity = 0.5, ...p}) => (
  <mesh {...p}><planeGeometry args={[w, h]} />
    <meshBasicMaterial map={P.shaft()} transparent opacity={opacity} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} toneMapped={false} /></mesh>
);
const Glow = ({r = 0.3, color = '#fff2c0', ...p}) => (
  <mesh {...p}><sphereGeometry args={[r, 16, 12]} /><meshBasicMaterial color={color} toneMapped={false} /></mesh>
);
const G = {}; const geo = (k, f) => (G[k] = G[k] || f());
const box = (k, w, d, h) => geo('box' + k, () => new THREE.BoxGeometry(w, d, h));

// ------------------------------------------------------------------ outdoors: the tank farm
export const TANK_WHITE = '#ebe5d6';
export const Tank2 = ({pos, r = 3, h = 6, label, band = '#b3332b'}) => (
  <group position={pos}>
    <Inked geo={geo('tb' + r + h, () => cylZ(r, h, 64))} mat={pt('steel', P.steel(TANK_WHITE), [6, 1.5], {tint: 0.4})} position={[0, 0, h / 2]} t={0.03} />
    <Inked geo={geo('tr' + r, () => { const g = new THREE.ConeGeometry(r * 1.02, r * 0.32, 64); g.rotateX(Math.PI / 2); return g; })} mat={pm('tankroof', '#d9d3c4', {tint: 0.4})} position={[0, 0, h + r * 0.16]} t={0.03} />
    <Inked geo={geo('tband' + r, () => cylZ(r * 1.012, 0.42, 64))} mat={pm('tankband' + band, band, {tint: 0.4})} position={[0, 0, h * 0.86]} t={0.012} />
    <Inked geo={geo('tfoot' + r, () => cylZ(r * 1.04, 0.3, 64))} mat={pm('tankfoot', '#8d877b')} position={[0, 0, 0.15]} t={0.012} />
    {label && <Card txt={[label]} opts={{font: 'bold 150px Arial Black, Arial', bg: '#f4ecd6', fg: '#9a1c1c'}} size={[r * 1.3, r * 0.32]} position={[0, -r * 1.016, h * 0.6]} />}
    {Array.from({length: Math.floor(h / 0.45)}).map((_, i) => (
      <mesh key={i} geometry={box('rung', 0.55, 0.07, 0.07)} position={[r * 0.72, -r * 0.7 - 0.06, 0.3 + i * 0.45]} rotation={[0, 0, Math.PI / 4]} material={pm('rung', '#5c5850')} />))}
    {[-1, 1].map((s) => <mesh key={s} geometry={box('rail' + h, 0.06, 0.06, h)} position={[r * 0.72 + s * 0.19, -r * 0.7 - 0.06, h / 2]} rotation={[0, 0, Math.PI / 4]} material={inkBasic} />)}
  </group>
);
export const Drum = ({pos, col = '#2f6fbf', rot = 0}) => (
  <group position={pos} rotation={[0, 0, rot]}>
    <Inked geo={geo('drum', () => cylZ(0.3, 0.9, 24))} mat={pm('drum' + col, col, {tint: 0.4})} position={[0, 0, 0.45]} t={0.012} />
    {[0.2, 0.7].map((z, i) => <Inked key={i} geo={geo('drumring', () => cylZ(0.31, 0.04, 24))} mat={pm('drumring', '#3a3a3a')} position={[0, 0, z]} t={0} />)}
  </group>
);
export const Crate = ({pos, s = 0.6, rot = 0}) => (
  <Inked geo={geo('crate' + s, () => new THREE.BoxGeometry(s, s, s))} mat={pt('crate', P.planks('#c98a4a'), [1, 1])} position={[pos[0], pos[1], pos[2] + s / 2]} rotation={[0, 0, rot]} t={0.012} />
);
export const Fence = ({from, to, h = 1.3}) => {
  const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to); const d = b.clone().sub(a); const n = Math.max(2, Math.round(d.length() / 1.6));
  return (<group>
    {Array.from({length: n + 1}).map((_, i) => { const p = a.clone().add(d.clone().multiplyScalar(i / n)); return <Inked key={i} geo={geo('post' + h, () => cylZ(0.05, h, 8))} mat={pm('fencepost', '#6d6a63')} position={[p.x, p.y, h / 2]} t={0.006} />; })}
    {[0.45, 1.15].map((z, i) => { const m = a.clone().add(b).multiplyScalar(0.5); return <Inked key={'w' + i} geo={geo('wire' + d.length().toFixed(1), () => cylZ(0.015, d.length(), 6))} mat={pm('wire', '#4a4844')} position={[m.x, m.y, z * h / 1.3]} rotation={[0, Math.PI / 2, Math.atan2(d.y, d.x)]} t={0} />; })}
  </group>);
};
export const Cloud = ({pos, s = 1}) => (
  <group position={pos} scale={[s, s, s * 0.6]}>
    {[[0, 0, 0, 1.6], [1.5, 0.2, -0.2, 1.2], [-1.4, -0.1, -0.3, 1.1], [0.6, 0.3, 0.7, 1.0]].map(([x, y, z, r], i) => (
      <mesh key={i} position={[x, y, z]} material={pm('cloud', '#fff6ea', {tint: 0.5})}><sphereGeometry args={[r, 20, 14]} /></mesh>))}
  </group>
);
export const Sun = ({pos = [-60, 160, 40]}) => (
  <group position={pos}><Glow r={7} color={'#fff1c4'} /><mesh><sphereGeometry args={[11, 20, 14]} /><meshBasicMaterial color={'#ffd89a'} transparent opacity={0.35} toneMapped={false} /></mesh></group>
);
export const LampPost2 = ({pos}) => (
  <group position={pos}>
    <Inked geo={geo('lp', () => cylZ(0.06, 4.2, 10))} mat={pm('lpiron', '#2a2a2e')} position={[0, 0, 2.1]} t={0.01} />
    <Inked geo={geo('lphead', () => { const g = new THREE.ConeGeometry(0.28, 0.25, 6); g.rotateX(-Math.PI / 2); return g; })} mat={pm('lpiron', '#2a2a2e')} position={[0, 0, 4.4]} t={0.01} />
    <Glow r={0.16} color={'#ffe6a8'} position={[0, 0, 4.25]} />
  </group>
);
// the whole farm, bright: gravel ground, white tanks with red bands, fences, drums, crates, lamps, clouds, sun
export const FARM2 = [
  [-8.5, 12, 3.2, 6.5, 'No. 2'], [8.0, 14, 2.8, 5.5, 'No. 3'], [-2.5, 24, 3.5, 7, 'No. 4'],
  [14, 30, 3.5, 7, null], [-16, 26, 3.0, 6, null], [6, 40, 3.6, 7.5, null],
];
export const Farm2 = ({hero = true, pop = null}) => (
  <group>
    <mesh position={[0, 0, -0.01]} material={pt('gravel', P.gravel('#d8c3a0'), [170, 170], {tint: 0.45})}><planeGeometry args={[400, 400]} /></mesh>
    {hero && <Tank2 pos={[0, 4.2, 0]} label="COOKING OIL" />}
    {FARM2.map(([x, y, r, h, l], i) => <Tank2 key={i} pos={[x, y, 0]} r={r} h={h} label={l} band={['#b3332b', '#2f6fbf', '#b3332b'][i % 3]} />)}
    {pop && pop.map(([x, y, s], i) => s > 0.01 && <group key={'p' + i} position={[x, y, 0]} scale={[1, 1, s]}><Tank2 pos={[0, 0, 0]} r={2.6} h={5.5} band={['#b3332b', '#2f6fbf'][i % 2]} /></group>)}
    {[[-4, 8, 0.4, 9, 0.6], [4, 9, 0.4, 8, -0.7]].map(([x, y, z, L, a], i) => (
      <group key={i} position={[x, y, z]} rotation={[0, 0, a]}><Inked geo={geo('pipe' + L, () => cylZ(0.18, L, 24))} mat={pm('pipe2', '#c9b25a', {tint: 0.4})} rotation={[0, Math.PI / 2, 0]} t={0.015} /></group>))}
    <Fence from={[-11, -4, 0]} to={[11, -4, 0]} />
    <Drum pos={[-2.4, -1.6, 0]} /><Drum pos={[-1.8, -2.1, 0]} col="#c0392b" /><Drum pos={[-2.9, -2.3, 0]} col="#2f8f5a" />
    <Crate pos={[6.8, -2.6, 0]} rot={0.3} /><Crate pos={[7.3, -2.0, 0]} s={0.5} rot={-0.2} /><Crate pos={[7.0, -2.3, 0.6]} s={0.45} rot={0.5} />
    <LampPost2 pos={[-4.2, -1.5, 0]} /><LampPost2 pos={[5.5, 6, 0]} />
    <Cloud pos={[-30, 120, 40]} s={6} /><Cloud pos={[40, 140, 55]} s={8} /><Cloud pos={[5, 160, 30]} s={5} />
    <Sun />
  </group>
);
export const SKY_DAY = {top: [0.30, 0.52, 0.88], hor: [1.0, 0.84, 0.60]};

// ------------------------------------------------------------------ the bank office (bright, dressed, a window light shaft)
export const Bank2 = ({children}) => (
  <group>
    <mesh material={pt('bankfloor', P.tiles('#3b78d4', '#24477e', 4), [8, 8], {tint: 0.3})}><planeGeometry args={[20, 20]} /></mesh>
    <Inked geo={box('bwall', 9, 0.1, 3.4)} mat={pt('bankwall', P.tiles('#a9dcb9', '#5f8f6f', 3), [9, 3.4], {tint: 0.3})} position={[0, 2.6, 1.7]} t={0} />
    <Inked geo={box('bwall2', 0.1, 9, 3.4)} mat={pt('bankwall', P.tiles('#a9dcb9', '#5f8f6f', 3), [9, 3.4], {tint: 0.3})} position={[-3.2, 0, 1.7]} t={0} />
    <mesh position={[0, 0, 3.35]} rotation={[Math.PI, 0, 0]} material={pt('ceil', P.ceiling(), [6, 6], {tint: 0.2})}><planeGeometry args={[20, 20]} /></mesh>
    {[[-1.2, 0.6], [1.4, 0.6], [0.1, -1.6]].map(([x, y], i) => <mesh key={i} position={[x, y, 3.33]}><boxGeometry args={[1.1, 0.5, 0.02]} /><meshBasicMaterial color={'#fffaf0'} toneMapped={false} /></mesh>)}
    {/* the window and its sunbeam across the wall */}
    <mesh position={[-1.9, 2.53, 1.95]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[1.1, 1.4]} /><meshBasicMaterial color={'#ffd890'} toneMapped={false} /></mesh>
    {[[-1.9, 2.5, 1.95, 1.25, 0.07, 0.08], [-1.9, 2.5, 1.95, 0.07, 0.07, 1.5]].map(([x, y, z, w, d, h], i) => <Inked key={i} geo={box('wf' + i, w, d, h)} mat={pm('wframe', '#f4efe2')} position={[x, y, z]} t={0.008} />)}
    <Shaft w={1.6} h={3.2} opacity={0.42} position={[-1.2, 2.4, 1.2]} rotation={[Math.PI / 2, 0, -0.5]} />
    {/* wall clock, cork board with notes, the bank sign */}
    <group position={[0.9, 2.52, 2.55]}>
      <Inked geo={geo('clk', () => cylZ(0.22, 0.05, 32))} mat={pm('clockrim', '#b8322b')} rotation={[Math.PI / 2, 0, 0]} t={0.01} />
      <Card txt={['12', '', '6']} opts={{font: 'bold 120px Arial', bg: '#fbf8f0', border: false}} size={[0.36, 0.36]} position={[0, -0.03, 0]} />
    </group>
    <group position={[1.9, 2.53, 1.75]}>
      <Inked geo={box('cork', 1.0, 0.04, 0.7)} mat={pm('cork', '#c98a4a')} t={0.01} />
      {[[-0.28, 0.12, '#fff07a'], [0.1, 0.16, '#ffffff'], [0.3, -0.12, '#9be0ff'], [-0.12, -0.15, '#ffc0d0']].map(([x, z, c], i) => (
        <mesh key={i} position={[x, -0.025, z]} rotation={[Math.PI / 2, 0, (i - 1.5) * 0.1]}><planeGeometry args={[0.24, 0.2]} /><meshBasicMaterial color={c} /></mesh>))}
    </group>
    <Card txt={['FIRST CITY', 'BANK']} opts={{font: 'bold 120px Georgia', bg: '#fff4dc', fg: '#3a2412'}} size={[1.1, 0.5]} position={[-0.3, 2.53, 2.65]} />
    {/* the safe, a filing cabinet, a plant, a water cooler, a coat stand, money bags */}
    <Inked geo={box('safe', 0.9, 0.8, 1.2)} mat={pm('safe2', '#5d6e7a', {tint: 0.4})} position={[2.4, 2.0, 0.6]} t={0.012} />
    <Inked geo={geo('safedial', () => cylZ(0.16, 0.05, 24))} mat={pm('brass', '#e0b040')} position={[2.4, 1.58, 0.7]} rotation={[Math.PI / 2, 0, 0]} t={0.006} />
    <Inked geo={box('cab', 0.55, 0.6, 1.3)} mat={pm('cabinet', '#9aa3ab', {tint: 0.4})} position={[-2.6, 1.9, 0.65]} t={0.012} />
    {[0.35, 0.75, 1.15].map((z, i) => <Inked key={i} geo={box('cabd', 0.45, 0.02, 0.3)} mat={pm('cabdraw', '#b6bec5')} position={[-2.6, 1.59, z]} t={0.006} />)}
    <group position={[1.3, 1.9, 0]}>
      <Inked geo={geo('pot', () => cylZ(0.2, 0.32, 20, 0.15))} mat={pm('pot', '#c0582f')} position={[0, 0, 0.16]} t={0.01} />
      <Inked geo={geo('cact', () => cylZ(0.09, 0.6, 14))} mat={pm('cactus', '#3f9a4a')} position={[0, 0, 0.6]} t={0.01} />
    </group>
    <group position={[-2.3, 0.6, 0]}>
      <Inked geo={box('coolb', 0.4, 0.4, 0.9)} mat={pm('cooler', '#e9eef2')} position={[0, 0, 0.45]} t={0.01} />
      <Inked geo={geo('jug', () => cylZ(0.17, 0.45, 20))} mat={pm('jug', '#7cc4f0', {tint: 0.3})} position={[0, 0, 1.13]} t={0.01} />
    </group>
    {children}
  </group>
);
// the desk (light wood top, red front) with the green lamp; stands at the origin
export const Desk2 = ({pos = [0, 1.2, 0]}) => (
  <group position={pos}>
    <Inked geo={box('dtop', 1.8, 0.85, 0.08)} mat={pt('desktop', P.planks('#d9a066'), [2, 1])} position={[0, -0.05, 0.78]} t={0.012} />
    <Inked geo={box('dbody', 1.7, 0.75, 0.7)} mat={pm('deskfront', '#c0453a', {tint: 0.4})} position={[0, 0, 0.37]} t={0.012} />
    <Inked geo={geo('lampstem', () => cylZ(0.02, 0.3, 8))} mat={pm('brass', '#e0b040')} position={[-0.62, 0.15, 0.97]} t={0.004} />
    <Inked geo={geo('lampshade', () => { const g = new THREE.CylinderGeometry(0.03, 0.15, 0.13, 24, 1, true); g.rotateX(Math.PI / 2); return g; })} mat={pm('greenshade', '#2f9a55')} position={[-0.62, 0.15, 1.14]} t={0.006} />
    <Glow r={0.05} color={'#fff2c0'} position={[-0.62, 0.15, 1.08]} />
    {/* an ink pot and a stack of papers */}
    <Inked geo={box('papers', 0.32, 0.24, 0.06)} mat={pm('papers', '#fbf7ec')} position={[0.55, 0.1, 0.85]} t={0.005} />
  </group>
);

// ------------------------------------------------------------------ the cell (light brick, cold shaft from the window)
export const Cell2 = ({door = 0, lerp}) => (
  <group>
    <mesh material={pt('cellfloor', P.tiles('#9aa0aa', '#5e636c', 3), [6, 6], {tint: 0.3})}><planeGeometry args={[20, 20]} /></mesh>
    <Inked geo={box('cwall', 5, 0.2, 3.2)} mat={pt('cellwall', P.brick('#b8bcc6', '#6a6e78'), [3, 2.4], {tint: 0.3})} position={[0, 1.6, 1.6]} t={0} />
    <mesh position={[0.6, 1.49, 2.4]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[0.7, 0.45]} /><meshBasicMaterial color={'#e6f1ff'} toneMapped={false} /></mesh>
    {[-0.2, 0, 0.2].map((x, i) => <Inked key={i} geo={geo('wbar', () => cylZ(0.022, 0.5, 8))} mat={pm('bars', '#25262b')} position={[0.6 + x, 1.47, 2.4]} t={0.004} />)}
    <Shaft w={0.9} h={2.6} opacity={0.35} position={[0.4, 1.0, 1.3]} rotation={[Math.PI / 2 + 0.5, 0, 0]} />
    <Inked geo={box('bench', 1.4, 0.5, 0.12)} mat={pt('bench', P.planks('#a0703c'), [1, 1])} position={[-0.9, 1.2, 0.45]} t={0.01} />
    <Inked geo={box('bucket', 0.3, 0.3, 0.32)} mat={pm('bucket', '#7d8590')} position={[1.4, 1.1, 0.16]} t={0.008} />
    <group position={[lerp(-1.9, 0, door), -0.6, 0]}>
      {Array.from({length: 9}).map((_, i) => <Inked key={i} geo={geo('cbar', () => cylZ(0.035, 2.4, 10))} mat={pm('bars', '#25262b')} position={[-0.8 + i * 0.2, 0, 1.2]} t={0.008} />)}
      {[0.15, 2.25].map((z, i) => <Inked key={'h' + i} geo={box('cbarh', 1.8, 0.06, 0.08)} mat={pm('bars', '#25262b')} position={[0, 0, z]} t={0.008} />)}
    </group>
  </group>
);
