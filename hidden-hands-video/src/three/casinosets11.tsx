// @ts-nocheck
// Episode 11 sets (24 Nov 2026): the casino's private salon, the baccarat table, chips, purple cards (with the
// edge flaw), the briefcase, the security room and the court. Look B: ink-lined, saturated, a warm chandelier
// key against a cool purple fill, light sources in frame. Blender coords (z up, front -y) inside the rotated root.
import * as THREE from 'three';
import React from 'react';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {Inked, cylZ, sphereZ, inkBasic, lerp} from './oilkit';
import {pm} from './oilkit9';
import {gc, bright, rnd, d2r, canvasTex} from './lightsets10';

const rbox = (k, w, d, h, r = 0.04) => gc('crb' + k, () => new RoundedBoxGeometry(w, d, h, 4, r));
const texM = (k, tex, rep = [1, 1], tint = 0.45) => pm(k, '#ffffff', {tex, rep, tint});
const flatM = (k, tex) => gc('fm' + k, () => new THREE.MeshBasicMaterial({map: tex, toneMapped: false}));

export const CASINO_LIGHT = {dir: [0.35, -0.55, 0.9], key: '#ffdcae', keyI: 1.3, amb: '#cdbff2', ambI: 0.8};
export const SECURITY_LIGHT = {dir: [-0.4, -0.8, 0.45], key: '#d8eeff', keyI: 1.2, amb: '#aab6ea', ambI: 0.8};
export const COURT_LIGHT = {dir: [0.5, -0.6, 0.8], key: '#ffe6bf', keyI: 1.3, amb: '#dcd0ea', ambI: 0.8};
export const TABLE = [0.6, 2.3];
export const TZ = 0.62;   // the felt height: our people are about 1.3 m tall, so the table is scaled to them

// ------------------------------------------------------------------ painted textures
const carpetTex = () => canvasTex('carpet11', 512, (x, S) => {
  x.fillStyle = '#a8343e'; x.fillRect(0, 0, S, S);
  const r = rnd(3);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    const cx = i * S / 4 + S / 8, cy = j * S / 4 + S / 8;
    x.strokeStyle = '#d8a63c'; x.lineWidth = 5; x.beginPath(); x.ellipse(cx, cy, 44, 44, 0, 0, 7); x.stroke();
    x.fillStyle = '#2c5a9c'; x.beginPath(); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; x.lineTo(cx + Math.cos(a) * (k % 2 ? 16 : 34), cy + Math.sin(a) * (k % 2 ? 16 : 34)); } x.closePath(); x.fill();
    x.fillStyle = '#e9b84a'; x.beginPath(); x.arc(cx, cy, 8, 0, 7); x.fill();
    x.strokeStyle = 'rgba(233,184,74,0.55)'; x.lineWidth = 3; x.beginPath(); x.moveTo(cx + 64, cy); x.quadraticCurveTo(cx + 64, cy + 64, cx, cy + 64); x.stroke();
  }
  x.strokeStyle = 'rgba(233,184,74,0.7)'; x.lineWidth = 4;
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const cx = i * S / 4, cy = j * S / 4;
    x.beginPath(); x.moveTo(cx, cy); x.bezierCurveTo(cx + 20, cy + 30, cx + 44, cy + 10, cx + 64, cy + 34); x.stroke();
    x.fillStyle = '#e9b84a'; x.beginPath(); x.ellipse(cx + 32, cy + 22, 7, 4, 0.6, 0, 7); x.fill(); }
  for (let k = 0; k < 1400; k++) { x.fillStyle = `rgba(0,0,0,${0.04 + r() * 0.08})`; x.fillRect(r() * S, r() * S, 2, 2); }
});
const wallTex = () => canvasTex('damask11c', 512, (x, S) => {
  const g = x.createLinearGradient(0, 0, 0, S); g.addColorStop(0, '#b23a3c'); g.addColorStop(1, '#a3322f'); x.fillStyle = g; x.fillRect(0, 0, S, S);
  const gold = '#e2b25a', goldD = '#b9863a', light = '#c5504a';
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
    const cx = i * S / 2 + S / 4 + (j % 2) * 0, cy = j * S / 2 + S / 4;
    // the medallion: a lighter red lozenge with gold scroll leaves around it
    x.fillStyle = light; x.beginPath(); x.moveTo(cx, cy - 92); x.quadraticCurveTo(cx + 70, cy - 30, cx, cy + 92); x.quadraticCurveTo(cx - 70, cy - 30, cx, cy - 92); x.fill();
    x.strokeStyle = gold; x.lineWidth = 5; x.stroke();
    for (const sx of [-1, 1]) {
      x.beginPath(); x.moveTo(cx, cy + 40); x.bezierCurveTo(cx + sx * 40, cy + 20, cx + sx * 60, cy - 30, cx + sx * 26, cy - 50); x.stroke();
      x.beginPath(); x.arc(cx + sx * 26, cy - 40, 10, 0, 7); x.stroke();
      x.fillStyle = gold; x.beginPath(); x.ellipse(cx + sx * 44, cy + 6, 9, 18, sx * 0.6, 0, 7); x.fill();
      x.beginPath(); x.moveTo(cx + sx * 74, cy - 70); x.bezierCurveTo(cx + sx * 110, cy - 40, cx + sx * 110, cy + 40, cx + sx * 74, cy + 70); x.strokeStyle = goldD; x.lineWidth = 4; x.stroke();
    }
    x.fillStyle = gold; x.beginPath(); x.moveTo(cx, cy - 24); x.lineTo(cx + 12, cy); x.lineTo(cx, cy + 24); x.lineTo(cx - 12, cy); x.fill();
    x.fillStyle = goldD; x.beginPath(); x.arc(cx, cy, 5, 0, 7); x.fill();
  }
  x.fillStyle = 'rgba(226,178,90,0.55)'; for (let k = 0; k < 8; k++) x.fillRect(k * S / 8 + S / 16 - 1, 0, 2, S);
  const r = rnd(12); for (let k = 0; k < 900; k++) { x.fillStyle = `rgba(50,10,10,${r() * 0.08})`; x.fillRect(r() * S, r() * S, 2, 3 + r() * 12); }
});
const feltTex = () => canvasTex('felt11', 1024, (x, S) => {
  x.fillStyle = '#2f9e64'; x.fillRect(0, 0, S, S);
  const r = rnd(5); for (let k = 0; k < 3000; k++) { x.fillStyle = `rgba(0,40,20,${r() * 0.12})`; x.fillRect(r() * S, r() * S, 3, 3); }
  x.strokeStyle = '#e9c35a'; x.lineWidth = 7; x.fillStyle = '#e9c35a'; x.textAlign = 'center'; x.textBaseline = 'middle';
  [['BANKER', 0.36], ['PLAYER', 0.64]].forEach(([t, v]) => { x.beginPath(); x.ellipse(S * 0.5, S * v, S * 0.36, S * 0.1, 0, 0, 7); x.stroke(); x.font = 'bold 74px Georgia'; x.fillText(t, S * 0.5, S * v); });
  x.beginPath(); x.ellipse(S * 0.5, S * 0.84, S * 0.16, S * 0.055, 0, 0, 7); x.stroke(); x.font = 'bold 48px Georgia'; x.fillText('TIE 8 TO 1', S * 0.5, S * 0.84);
  x.font = 'italic bold 44px Georgia'; x.fillText('Baccarat', S * 0.5, S * 0.14);
});
// the purple card back: rows of white diamonds; flaw > 0 draws ONE long edge's border thinner (the real defect, made visible)
export const cardBackTex = (flaw = 0) => canvasTex('cardback' + flaw, 512, (x, S) => {
  const W = S * 0.7, H = S; x.clearRect(0, 0, S, S);
  x.fillStyle = '#ffffff'; x.fillRect(0, 0, W, H);
  const thick = 40, thin = flaw ? 8 : 40;
  const L = thick, Rr = W - thin, T = 34, B = H - 34;
  x.fillStyle = '#5b2a91'; x.fillRect(L, T, Rr - L, B - T);
  x.fillStyle = '#efe6ff';
  for (let i = 0; i < 9; i++) for (let j = 0; j < 14; j++) { const cx = L + 12 + i * 34 + (j % 2) * 17, cy = T + 18 + j * 32; if (cx > Rr - 8) continue; x.beginPath(); x.moveTo(cx, cy - 9); x.lineTo(cx + 9, cy); x.lineTo(cx, cy + 9); x.lineTo(cx - 9, cy); x.closePath(); x.fill(); }
  x.strokeStyle = '#2a1640'; x.lineWidth = 3; x.strokeRect(L, T, Rr - L, B - T);
});
const cardFaceTex = (rank, suit) => canvasTex('cardface' + rank + suit, 512, (x, S) => {
  const W = S * 0.7; x.clearRect(0, 0, S, S); x.fillStyle = '#fffdf6'; x.fillRect(0, 0, W, S);
  const red = suit === '♥' || suit === '♦'; x.fillStyle = red ? '#c4162a' : '#16121a';
  x.font = 'bold 88px Georgia'; x.textAlign = 'left'; x.textBaseline = 'top'; x.fillText(rank, 20, 16); x.font = '80px Georgia'; x.fillText(suit, 22, 104);
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '220px Georgia'; x.fillText(suit, W / 2, S / 2);
});
const signTex = (txt, w = 1024, h = 256, bg = '#2a0e18', fg = '#f2c75c', font = 'bold 130px Georgia') => canvasTex('sign' + txt + bg, w, (x, S) => {
  x.fillStyle = bg; x.fillRect(0, 0, S, S); x.strokeStyle = fg; x.lineWidth = 14; x.strokeRect(20, S / 2 - S * 0.2, S - 40, S * 0.4);
  x.fillStyle = fg; x.font = font; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, S / 2, S / 2);
});
const chipTex = (col) => canvasTex('chip' + col, 256, (x, S) => {
  x.fillStyle = col; x.fillRect(0, 0, S, S); x.fillStyle = '#ffffff'; for (let k = 0; k < 8; k++) x.fillRect(k * 32 + 6, 0, 14, S);
});
const cashTex = () => canvasTex('cash11', 256, (x, S) => {
  x.fillStyle = '#9fc48f'; x.fillRect(0, 0, S, S); x.strokeStyle = '#3e6b3a'; x.lineWidth = 6; x.strokeRect(10, 40, S - 20, S - 80);
  x.fillStyle = '#3e6b3a'; x.font = 'bold 70px Georgia'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('100', S / 2, S / 2);
  x.fillStyle = '#d9c27a'; x.fillRect(S / 2 - 24, 0, 48, S);
});

export const woodTex = (base = '#b07a48', key = 'w') => canvasTex('wood11' + key + base, 512, (x, S) => {
  const r = rnd(21); const n = 7, h = S / n; const c = new THREE.Color(base);
  for (let i = 0; i < n; i++) { const k = 0.88 + r() * 0.24; x.fillStyle = '#' + c.clone().multiplyScalar(k).getHexString(); x.fillRect(0, i * h, S, h);
    for (let g = 0; g < 6; g++) { x.strokeStyle = 'rgba(70,40,20,0.28)'; x.lineWidth = 2; const y0 = i * h + 6 + r() * (h - 12); x.beginPath(); x.moveTo(0, y0); x.bezierCurveTo(S * 0.3, y0 + 6, S * 0.6, y0 - 6, S, y0 + 2); x.stroke(); }
    x.fillStyle = 'rgba(255,235,200,0.25)'; x.fillRect(0, i * h + 2, S, 3); x.fillStyle = '#3a2414'; x.fillRect(0, i * h, S, 3);
    const jx = r() * S; x.fillRect(jx, i * h, 3, h);
    if (r() < 0.5) { x.strokeStyle = 'rgba(70,40,20,0.5)'; x.lineWidth = 2.5; x.beginPath(); x.ellipse(r() * S, i * h + h / 2, 9, 4, 0, 0, 7); x.stroke(); } }
});
const tileTex = (base = '#8a94b8', key = 't') => canvasTex('tile11' + key + base, 512, (x, S) => {
  const r = rnd(8); const n = 4, w = S / n; const c = new THREE.Color(base);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { x.fillStyle = '#' + c.clone().multiplyScalar(0.92 + r() * 0.16).getHexString(); x.fillRect(i * w, j * w, w, w);
    x.fillStyle = 'rgba(255,255,255,0.12)'; x.fillRect(i * w + 4, j * w + 4, w - 8, 5); }
  x.strokeStyle = '#3a3f52'; x.lineWidth = 6; for (let k = 0; k <= n; k++) { x.beginPath(); x.moveTo(k * w, 0); x.lineTo(k * w, S); x.stroke(); x.beginPath(); x.moveTo(0, k * w); x.lineTo(S, k * w); x.stroke(); }
  for (let k = 0; k < 300; k++) { x.fillStyle = `rgba(0,0,0,${r() * 0.08})`; x.fillRect(r() * S, r() * S, 3, 3); }
});
const panelTex = (base = '#c99a68', key = 'p') => canvasTex('panel11' + key + base, 512, (x, S) => {
  const c = new THREE.Color(base); x.fillStyle = base; x.fillRect(0, 0, S, S);
  [[0.08, 0.06, 0.38, 0.4], [0.54, 0.06, 0.38, 0.4], [0.08, 0.54, 0.38, 0.4], [0.54, 0.54, 0.38, 0.4]].forEach(([a, b, w, h]) => {
    x.fillStyle = '#' + c.clone().multiplyScalar(0.86).getHexString(); x.fillRect(a * S, b * S, w * S, h * S);
    x.strokeStyle = '#4a2c18'; x.lineWidth = 6; x.strokeRect(a * S, b * S, w * S, h * S);
    x.strokeStyle = 'rgba(255,236,200,0.4)'; x.lineWidth = 4; x.beginPath(); x.moveTo(a * S + 6, (b + h) * S - 6); x.lineTo(a * S + 6, b * S + 6); x.lineTo((a + w) * S - 6, b * S + 6); x.stroke(); });
});

// ------------------------------------------------------------------ props
export const Card = ({pos = [0, 0, 0], rot = 0, flip = 0, rank = '9', suit = '♥', flaw = 0, s = 1, tilt = 0}) => {
  // a card lying on the felt (z up). flip 0 = back up, 1 = face up. rot turns it on the table.
  const back = flatM('cb' + flaw, cardBackTex(flaw)), face = flatM('cf' + rank + suit, cardFaceTex(rank, suit));
  const geo = gc('cardplane', () => { const g = new THREE.PlaneGeometry(0.063, 0.09); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * 0.7); return g; });
  return (<group position={pos} rotation={[0, 0, d2r(rot)]} scale={[s, s, s]}>
    <group rotation={[d2r(tilt), d2r(180 * flip), 0]} position={[0, 0, 0.002 + Math.sin(Math.PI * flip) * 0.03]}>
      <mesh geometry={geo} material={back} position={[0, 0, 0.0006]} />
      <mesh geometry={geo} material={face} rotation={[0, Math.PI, 0]} position={[0, 0, -0.0006]} />
      <mesh position={[0, 0, 0]}><boxGeometry args={[0.065, 0.092, 0.0008]} /><meshBasicMaterial color="#2a1640" /></mesh>
    </group>
  </group>);
};
export const ChipStack = ({pos, n = 8, col = '#c8202c'}) => (<group position={pos}>
  <Inked geo={gc('chipcyl' + n, () => { const g = cylZ(0.04, 0.008 * n, 24); return g; })} mat={texM('chipm' + col, chipTex(col), [1, n / 4], 0.4)} position={[0, 0, 0.004 * n]} t={0.003} />
</group>);
export const ChipTower = ({pos, rows = 3, cols = 3, h = 10, seed = 1}) => {
  const r = rnd(seed); const cs = ['#c8202c', '#1d3f9e', '#151515', '#e2b23a', '#2f8a4e'];
  return (<group position={pos}>{Array.from({length: rows * cols}).map((_, k) => <ChipStack key={k} pos={[(k % cols) * 0.085, Math.floor(k / cols) * 0.085, 0]} n={Math.max(2, Math.round(h * (0.6 + r() * 0.6)))} col={cs[Math.floor(r() * cs.length)]} />)}</group>);
};
export const Briefcase = ({pos = [0, 0, 0], rot = 0, open = 0}) => (<group position={pos} rotation={[0, 0, d2r(rot)]}>
  <Inked geo={rbox('bcbase', 0.46, 0.32, 0.09, 0.02)} mat={pm('bcleather', '#4a2a18')} position={[0, 0, 0.045]} t={0.006} />
  <mesh position={[0, 0, 0.0905]} material={pm('satin', '#c8303e', {tint: 0.3})}><planeGeometry args={[0.42, 0.28]} /></mesh>
  {open > 0.3 && Array.from({length: 8}).map((_, k) => <Inked key={k} geo={rbox('cash', 0.1, 0.13, 0.05, 0.005)} mat={texM('cashm', cashTex())} position={[-0.165 + (k % 4) * 0.11, -0.07 + Math.floor(k / 4) * 0.14, 0.085]} t={0.003} />)}
  <group position={[0, 0.16, 0.09]} rotation={[d2r(-105 * open), 0, 0]}>
    <Inked geo={rbox('bclid', 0.46, 0.32, 0.05, 0.02)} mat={pm('bcleather', '#4a2a18')} position={[0, -0.16, 0.025]} t={0.006} />
    <mesh position={[0, -0.16, -0.0015]} rotation={[Math.PI, 0, 0]} material={pm('satin', '#c8303e', {tint: 0.3})}><planeGeometry args={[0.42, 0.28]} /></mesh>
  </group>
  <Inked geo={gc('bchandle', () => { const g = new THREE.TorusGeometry(0.05, 0.012, 8, 20, Math.PI); return g; })} mat={pm('brass', '#d4a83c')} position={[0, -0.165, 0.09]} rotation={[d2r(90), 0, 0]} t={0.003} />
  {[-0.15, 0.15].map((x, i) => <mesh key={i} position={[x, -0.162, 0.075]} material={pm('brass', '#d4a83c')}><boxGeometry args={[0.04, 0.01, 0.025]} /></mesh>)}
</group>);
export const CardShoe = ({pos}) => (<group position={pos}>
  <Inked geo={rbox('shoe', 0.14, 0.3, 0.12, 0.015)} mat={pm('shoewood', '#5a3420')} position={[0, 0, 0.06]} t={0.005} />
  <mesh position={[0, -0.152, 0.07]} rotation={[d2r(90), 0, 0]} material={flatM('cb0', cardBackTex(0))}><planeGeometry args={[0.1, 0.08]} /></mesh>
</group>);
export const Shuffler = ({pos, on = 1, t = 0}) => (<group position={pos}>
  <Inked geo={rbox('shuf', 0.26, 0.2, 0.2, 0.02)} mat={pm('shufbody', '#2a2a31')} position={[0, 0, 0.1]} t={0.006} />
  <mesh position={[0, 0, 0.202]} material={pm('shufslot', '#0d0d10')}><boxGeometry args={[0.12, 0.05, 0.004]} /></mesh>
  <mesh position={[0.08, -0.101, 0.15]} material={on ? bright('shufled' + (Math.floor(t * 4) % 2), Math.floor(t * 4) % 2 ? '#39ff7a' : '#1bbf52') : pm('ledoff', '#244')}><sphereGeometry args={[0.012, 10, 8]} /></mesh>
  <mesh position={[-0.04, -0.101, 0.14]} material={signM('SHUFFLE', '#111', '#e6e6e6')}><planeGeometry args={[0.12, 0.03]} /></mesh>
</group>);
export const SIGN_TEXT = {};  // language override, filled by the Telugu build
// translated text: drawn with a Telugu font and squeezed so it looks right on the long, thin board (the square texture is stretched across it)
const signTexLocal = (txt, aspect, bg, fg) => canvasTex('signL' + txt + bg + aspect.toFixed(3), 1024, (x, S) => {
  x.fillStyle = bg; x.fillRect(0, 0, S, S); x.strokeStyle = fg; x.lineWidth = 14; x.strokeRect(20, 40, S - 40, S - 80);
  x.save(); x.translate(S / 2, S / 2); x.scale(aspect, 1);
  let px = S * 0.62; x.font = `bold ${px}px Nirmala UI, Gautami, sans-serif`;
  const wmax = (S * 0.86) / aspect; const tw = x.measureText(txt).width; if (tw > wmax) { px *= wmax / tw; x.font = `bold ${px}px Nirmala UI, Gautami, sans-serif`; }
  x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, 0, S * 0.03); x.restore();
});
const signM = (txt0, bg = '#2a0e18', fg = '#f2c75c', aspect = 0.2) => {
  const loc = SIGN_TEXT[txt0];
  if (loc) return gc('smL' + loc + bg + aspect.toFixed(3), () => new THREE.MeshBasicMaterial({map: signTexLocal(loc, aspect, bg, fg), toneMapped: false}));
  return gc('sm' + txt0 + bg, () => new THREE.MeshBasicMaterial({map: signTex(txt0, 1024, 256, bg, fg), toneMapped: false}));
};
export const SignPlate = ({pos, rot = 0, w = 1.6, h = 0.4, txt, bg, fg}) => (<group position={pos} rotation={[0, 0, d2r(rot)]}>
  <Inked geo={rbox('sp' + w + h, w, 0.04, h, 0.02)} mat={pm('signframe', '#c99a3a')} t={0.008} />
  <mesh position={[0, -0.022, 0]} rotation={[d2r(90), 0, 0]} material={signM(txt, bg, fg, (h * 0.84) / (w * 0.94))} scale={[1, 1, 1]}><planeGeometry args={[w * 0.94, h * 0.84]} /></mesh>
</group>);
export const Paper = ({pos, rot = [0, 0, 0], w = 0.22, h = 0.3, txt = [], unroll = 1}) => {
  const tex = canvasTex('paper' + txt.join('|'), 512, (x, S) => {
    x.fillStyle = '#fbf5e4'; x.fillRect(0, 0, S, S); x.fillStyle = '#2a1a14'; x.font = 'bold 40px Georgia'; x.textAlign = 'left';
    txt.forEach((l, i) => x.fillText(l, 30, 70 + i * 62));
  });
  return (<mesh position={pos} rotation={rot.map(d2r)} material={gc('papm' + txt.join('|'), () => new THREE.MeshBasicMaterial({map: tex, side: THREE.DoubleSide, toneMapped: false}))}><planeGeometry args={[w, h * unroll]} /></mesh>);
};

const paintingTex = (kind) => canvasTex('painting' + kind, 512, (x, S) => {
  const g = x.createLinearGradient(0, 0, 0, S);
  if (kind === 'sea') { g.addColorStop(0, '#f6c87a'); g.addColorStop(0.55, '#e88a5a'); g.addColorStop(0.56, '#3a6aa8'); g.addColorStop(1, '#1d3a6e'); }
  else { g.addColorStop(0, '#9fc8e8'); g.addColorStop(0.6, '#e8d8a8'); g.addColorStop(1, '#6a8a3a'); }
  x.fillStyle = g; x.fillRect(0, 0, S, S);
  if (kind === 'sea') { x.fillStyle = '#ffe0a0'; x.beginPath(); x.arc(S * 0.62, S * 0.5, 50, Math.PI, 0); x.fill(); x.fillStyle = '#2a1a14'; x.beginPath(); x.moveTo(S * 0.2, S * 0.72); x.lineTo(S * 0.42, S * 0.72); x.lineTo(S * 0.38, S * 0.78); x.lineTo(S * 0.24, S * 0.78); x.fill(); x.fillRect(S * 0.3, S * 0.5, 5, S * 0.22); x.fillStyle = '#f4ead8'; x.beginPath(); x.moveTo(S * 0.31, S * 0.5); x.lineTo(S * 0.42, S * 0.68); x.lineTo(S * 0.31, S * 0.68); x.fill(); }
  else { x.fillStyle = '#5a7a3a'; x.beginPath(); x.moveTo(0, S * 0.7); x.quadraticCurveTo(S * 0.3, S * 0.45, S * 0.6, S * 0.65); x.quadraticCurveTo(S * 0.8, S * 0.5, S, S * 0.62); x.lineTo(S, S); x.lineTo(0, S); x.fill(); x.fillStyle = '#c83a3a'; x.fillRect(S * 0.55, S * 0.58, 50, 40); x.fillStyle = '#7a2a1a'; x.beginPath(); x.moveTo(S * 0.53, S * 0.58); x.lineTo(S * 0.6, S * 0.52); x.lineTo(S * 0.67, S * 0.58); x.fill(); }
  const r = rnd(kind.length); for (let k = 0; k < 400; k++) { x.fillStyle = `rgba(0,0,0,${r() * 0.05})`; x.fillRect(r() * S, r() * S, 6, 2); }
});
export const Painting = ({pos, kind = 'sea', w = 0.9, h = 0.7}) => (<group position={pos}>
  <Inked geo={rbox('frame' + w + h, w + 0.14, 0.06, h + 0.14, 0.02)} mat={pm('brass', '#d4a83c')} t={0.008} />
  <mesh position={[0, -0.032, 0]} rotation={[d2r(90), 0, 0]} material={texM('paint' + kind, paintingTex(kind), [1, 1], 0.3)}><planeGeometry args={[w, h]} /></mesh>
</group>);
export const PottedPalm = ({pos, s = 1}) => (<group position={pos} scale={[s, s, s]}>
  <Inked geo={gc('pot', () => { const g = new THREE.CylinderGeometry(0.22, 0.16, 0.42, 20); g.rotateX(Math.PI / 2); g.translate(0, 0, 0.21); return g; })} mat={pm('pot', '#c99a3a')} t={0.01} />
  <mesh position={[0, 0, 0.75]} material={pm('trunk', '#7a5a34')}><cylinderGeometry args={[0.035, 0.05, 0.7, 8]} /></mesh>
  {Array.from({length: 7}).map((_, k) => { const a = k / 7 * Math.PI * 2; return <Inked key={k} geo={gc('frond', () => { const g = new THREE.SphereGeometry(1, 12, 8); g.scale(0.42, 0.11, 0.04); g.translate(0.36, 0, 0); return g; })} mat={pm('frond', '#3f9a4a')} position={[0, 0, 1.1]} rotation={[0, d2r(28), a]} t={0.008} />; })}
</group>);
export const Cocktail = ({pos, col = '#ff7a3a'}) => (<group position={pos}>
  <mesh position={[0, 0, 0.004]} material={pm('glassbase', '#e8f4ff', {tint: 0.2})}><cylinderGeometry args={[0.025, 0.025, 0.008, 16]} /></mesh>
  <mesh position={[0, 0, 0.04]} material={pm('glassbase', '#e8f4ff', {tint: 0.2})}><cylinderGeometry args={[0.004, 0.004, 0.07, 6]} /></mesh>
  <mesh position={[0, 0, 0.1]} rotation={[d2r(90), 0, 0]} material={bright('drink' + col, col)}><coneGeometry args={[0.045, 0.06, 18]} /></mesh>
  <mesh position={[0.03, 0, 0.13]} material={bright('cherry', '#e0203a')}><sphereGeometry args={[0.012, 8, 6]} /></mesh>
</group>);
export const Placard = ({pos, rot = 0, txt = 'MIN BET $50,000'}) => (<group position={pos} rotation={[0, 0, d2r(rot)]}>
  <Inked geo={rbox('placard', 0.26, 0.04, 0.12, 0.01)} mat={pm('brass', '#d4a83c')} position={[0, 0, 0.06]} rotation={[d2r(-15), 0, 0]} t={0.004} />
  <mesh position={[0, -0.03, 0.065]} rotation={[d2r(75), 0, 0]} material={signM(txt, '#1a0e12', '#f2c75c')}><planeGeometry args={[0.24, 0.07]} /></mesh>
</group>);
// a soft cone of light under a lamp (the haze Ricks has around every light)
export const LightCone = ({pos, r = 1.2, h = 2.6, op = 0.07, col = '#ffd896'}) => (<mesh position={[pos[0], pos[1], pos[2] - h / 2]} rotation={[d2r(90), 0, 0]}
  material={gc('cone' + op + col, () => new THREE.MeshBasicMaterial({color: col, transparent: true, opacity: op, depthWrite: false, toneMapped: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending}))}>
  <cylinderGeometry args={[0.08, r, h, 32, 1, true]} /></mesh>);

const glowTex = () => canvasTex('glowsoft', 256, (x, S) => {
  const g = x.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  g.addColorStop(0, 'rgba(255,255,255,0.9)'); g.addColorStop(0.25, 'rgba(255,255,255,0.45)'); g.addColorStop(0.6, 'rgba(255,255,255,0.12)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.clearRect(0, 0, S, S); x.fillStyle = g; x.fillRect(0, 0, S, S);
});
// glows replace the old glow spheres and the light cone: those cut into walls and floors and left hard edges (user, 25 Nov 2026: "the screen shatters")
export const Glow = ({pos, size = 0.6, col = '#ffd896', op = 0.55}) => (<sprite position={pos} scale={[size, size, size]}
  material={gc('glowm' + col + op, () => new THREE.SpriteMaterial({map: glowTex(), color: col, transparent: true, opacity: op, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending}))} />);

// ------------------------------------------------------------------ the chandelier (a light source in frame)
export const Chandelier = ({pos}) => (<group position={pos}>
  <mesh position={[0, 0, 0.6]} material={pm('brass', '#d4a83c')}><cylinderGeometry args={[0.015, 0.015, 1.2, 6]} /></mesh>
  <Inked geo={gc('chring', () => { const g = new THREE.TorusGeometry(0.55, 0.035, 8, 40); return g; })} mat={pm('brass', '#d4a83c')} t={0.006} />
  {Array.from({length: 10}).map((_, k) => { const a = k / 10 * Math.PI * 2; return (<group key={k} position={[Math.cos(a) * 0.55, Math.sin(a) * 0.55, 0]}>
    <mesh position={[0, 0, 0.09]} material={bright('flame', '#fff1c4')}><sphereGeometry args={[0.05, 10, 8]} /></mesh>
    <mesh position={[0, 0, -0.1]} material={bright('crystal', '#e8f2ff')}><octahedronGeometry args={[0.05]} /></mesh>
  </group>); })}
  <Glow pos={[0, 0, 0.05]} size={2.0} op={0.35} />
</group>);
const Sconce = ({pos}) => (<group position={pos}>
  <Inked geo={rbox('sconceb', 0.12, 0.06, 0.22, 0.02)} mat={pm('brass', '#d4a83c')} t={0.006} />
  <mesh position={[0, -0.08, 0.16]} material={bright('sconce', '#ffe2a6')}><sphereGeometry args={[0.07, 12, 10]} /></mesh>
  <Glow pos={[0, -0.3, 0.16]} size={0.75} col="#ffcf80" op={0.5} />
</group>);
const SlotMachine = ({pos, rot = 0, t = 0, seed = 1}) => {
  const lit = (Math.floor(t * 3 + seed) % 3);
  return (<group position={pos} rotation={[0, 0, d2r(rot)]}>
    <Inked geo={rbox('slot', 0.7, 0.6, 1.6, 0.06)} mat={pm('slotbody', '#3b2a6e')} position={[0, 0, 0.8]} t={0.01} />
    <mesh position={[0, -0.31, 1.05]} rotation={[d2r(90), 0, 0]} material={bright('slotscr' + lit, ['#ff4fd8', '#41e8ff', '#ffd24a'][lit])}><planeGeometry args={[0.5, 0.36]} /></mesh>
    <Inked geo={rbox('slottop', 0.74, 0.64, 0.18, 0.06)} mat={pm('slottop', '#d4a83c')} position={[0, 0, 1.68]} t={0.01} />
    <mesh position={[0, -0.33, 1.68]} rotation={[d2r(90), 0, 0]} material={signM('777', '#1a0a2a', '#ff4fd8')}><planeGeometry args={[0.6, 0.14]} /></mesh>
  </group>);
};
export const BaccaratTable = ({pos = TABLE}) => (<group position={[pos[0], pos[1], 0]}>
  <Inked geo={rbox('tbase', 0.6, 0.5, 0.54, 0.05)} mat={pm('tablewood', '#4a2414')} position={[0, 0, 0.27]} t={0.012} />
  <Inked geo={rbox('ttop', 2.6, 1.5, 0.1, 0.05)} mat={pm('tablewood2', '#6a3318')} position={[0, 0, 0.56]} t={0.012} />
  <mesh position={[0, 0, 0.612]} material={texM('felt', feltTex(), [1, 1], 0.4)}><planeGeometry args={[2.4, 1.3]} /></mesh>
  <Inked geo={gc('rail', () => { const sh = new THREE.Shape(); const w = 1.25, h = 0.7, r = 0.3; sh.moveTo(-w + r, -h); sh.lineTo(w - r, -h); sh.quadraticCurveTo(w, -h, w, -h + r); sh.lineTo(w, h - r); sh.quadraticCurveTo(w, h, w - r, h); sh.lineTo(-w + r, h); sh.quadraticCurveTo(-w, h, -w, h - r); sh.lineTo(-w, -h + r); sh.quadraticCurveTo(-w, -h, -w + r, -h);
    const hole = new THREE.Path(); const w2 = 1.13, h2 = 0.58; hole.moveTo(-w2 + r, -h2); hole.lineTo(w2 - r, -h2); hole.quadraticCurveTo(w2, -h2, w2, -h2 + r); hole.lineTo(w2, h2 - r); hole.quadraticCurveTo(w2, h2, w2 - r, h2); hole.lineTo(-w2 + r, h2); hole.quadraticCurveTo(-w2, h2, -w2, h2 - r); hole.lineTo(-w2, -h2 + r); hole.quadraticCurveTo(-w2, -h2, -w2 + r, -h2); sh.holes.push(hole);
    return new THREE.ExtrudeGeometry(sh, {depth: 0.05, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 3}); })} mat={pm('railleather', '#2a1410')} position={[0, 0, 0.6]} t={0.008} />
</group>);

// ------------------------------------------------------------------ the private salon
export const Salon = ({t = 0, rope = 0}) => (<group>
  <mesh position={[0, 2, 0]} material={texM('carpet', carpetTex(), [10, 10], 0.45)}><planeGeometry args={[14, 14]} /></mesh>
  {/* back wall: damask, gold wainscot, sconces, the PRIVATE SALON sign, double doors */}
  <mesh position={[0, 5.5, 2]} rotation={[d2r(90), 0, 0]} material={texM('damask', wallTex(), [5, 2], 0.4)}><planeGeometry args={[14, 4]} /></mesh>
  {/* the front and side walls, so shots looking back across the room see wallpaper, not empty space */}
  <mesh position={[0, -1.9, 2]} rotation={[d2r(-90), 0, 0]} material={texM('damask', wallTex(), [5, 2], 0.4)}><planeGeometry args={[14, 4]} /></mesh>
  <Inked geo={rbox('wainsF', 14, 0.12, 1.0, 0.02)} mat={texM('wainscot', woodTex('#8a4a2c', 'wa'), [6, 1], 0.4)} position={[0, -1.82, 0.5]} t={0.01} />
  {[-5.3, 5.4].map((x, i) => <mesh key={'sw' + i} position={[x, 2, 2]} rotation={[d2r(90), d2r(i ? -90 : 90), 0]} material={texM('damask', wallTex(), [5, 2], 0.4)}><planeGeometry args={[14, 4]} /></mesh>)}
  <group position={[1.3, -1.84, 1.95]} rotation={[0, 0, Math.PI]}><Painting pos={[0, 0, 0]} kind="farm" w={0.7} h={0.9} /></group>
  <Inked geo={rbox('wains', 14, 0.12, 1.0, 0.02)} mat={texM('wainscot', woodTex('#8a4a2c', 'wa'), [6, 1], 0.4)} position={[0, 5.42, 0.5]} t={0.01} />
  <Inked geo={rbox('wainrail', 14, 0.16, 0.08, 0.02)} mat={pm('brass', '#d4a83c')} position={[0, 5.4, 1.02]} t={0.008} />
  {[-4.5, -1.8, 3.0, 5.6].map((x, i) => <Sconce key={i} pos={[x, 5.38, 2.2]} />)}
  <SignPlate pos={[0.6, 5.36, 3.0]} w={2.4} h={0.5} txt="PRIVATE SALON" />
  <group position={[-2.9, 5.4, 0]}>
    <Inked geo={rbox('doorframe', 1.8, 0.16, 2.5, 0.04)} mat={pm('brass', '#d4a83c')} position={[0, 0, 1.25]} t={0.01} />
    {[-0.43, 0.43].map((x, i) => <Inked key={i} geo={rbox('door', 0.82, 0.12, 2.36, 0.03)} mat={pm('doorred', '#c23b32')} position={[x, -0.06, 1.2]} t={0.01} />)}
  </group>
  {/* left wall: a row of slot machines glowing purple and cyan */}
  {[0, 1, 2, 3].map((k) => <SlotMachine key={k} pos={[-4.6, 4.4 - k * 1.0, 0]} rot={-90} t={t} seed={k} />)}
  {/* right: the cashier cage */}
  <group position={[4.8, 3.6, 0]}>
    <Inked geo={rbox('cage', 0.6, 2.4, 1.1, 0.03)} mat={pm('cagewood', '#4a2414')} position={[0, 0, 0.55]} t={0.01} />
    {Array.from({length: 9}).map((_, k) => <mesh key={k} position={[-0.25, -1.1 + k * 0.27, 1.6]} material={pm('brass', '#d4a83c')}><cylinderGeometry args={[0.012, 0.012, 1.0, 6]} /></mesh>)}
    <SignPlate pos={[-0.32, 0, 2.3]} rot={-90} w={1.5} h={0.36} txt="CASHIER" />
  </group>
  {/* the velvet rope: two brass posts; it unhooks (rope 1) */}
  {[[-1.6, 0.6], [-0.4, 0.6]].map(([x, y], i) => (<group key={i} position={[x, y, 0]}>
    <Inked geo={gc('post', () => cylZ(0.04, 0.95, 12))} mat={pm('brass', '#d4a83c')} position={[0, 0, 0.475]} t={0.006} />
    <mesh position={[0, 0, 0.97]} material={pm('brass', '#d4a83c')}><sphereGeometry args={[0.07, 12, 10]} /></mesh>
    <mesh position={[0, 0, 0.02]} material={pm('brass', '#d4a83c')}><cylinderGeometry args={[0.16, 0.16, 0.04, 20]} /></mesh>
  </group>))}
  <mesh material={pm('velvet', '#9c1426')} geometry={gc('rope' + Math.round(rope * 10), () => { const a = new THREE.Vector3(-1.6, 0.6, 0.92), b = new THREE.Vector3(-0.4, 0.6, 0.92);
    const end = rope > 0.5 ? new THREE.Vector3(-1.5, 0.45, 0.25) : b; const mid = rope > 0.5 ? new THREE.Vector3(-1.58, 0.55, 0.45) : new THREE.Vector3(-1.0, 0.6, 0.7);
    return new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, mid, end), 24, 0.03, 8); })} />
  <mesh position={[0, 2, 3.9]} rotation={[d2r(180), 0, 0]} material={pm('ceiling', '#e2b07a')}><planeGeometry args={[14, 14]} /></mesh>
  {Array.from({length: 4}).map((_, i) => <Inked key={'cb' + i} geo={rbox('beam', 14, 0.25, 0.18, 0.02)} mat={pm('brass', '#d4a83c')} position={[0, -1.0 + i * 2.0, 3.8]} t={0.008} />)}
  {Array.from({length: 12}).map((_, k) => <mesh key={'cl' + k} position={[-4.5 + (k % 4) * 3, 0 + Math.floor(k / 4) * 2, 3.86]} material={bright('ceillamp', '#ffe7b0')}><cylinderGeometry args={[0.12, 0.12, 0.02, 16]} /></mesh>)}
  <BaccaratTable />
  <Chandelier pos={[TABLE[0], TABLE[1], 3.1]} />
  <Painting pos={[-0.55, 5.36, 1.95]} kind="sea" /><Painting pos={[4.3, 5.36, 1.95]} kind="farm" w={0.7} h={0.9} />
  <PottedPalm pos={[-3.7, 1.7, 0]} /><PottedPalm pos={[2.75, 0.75, 0]} s={0.9} /><PottedPalm pos={[-4.0, 0.2, 0]} s={1.1} />
  <Cocktail pos={[-0.15, 1.75, TZ]} /><Cocktail pos={[1.55, 1.78, TZ]} col="#7ad8ff" />
  <Placard pos={[1.35, 2.95, TZ]} rot={180} />
</group>);

// ------------------------------------------------------------------ the security room
export const SecurityRoom = ({t = 0, on = 1, playback = null}) => (<group>
  <mesh position={[0, 2, 0]} material={texM('secfloor', tileTex('#7d85a2', 'sf'), [8, 8], 0.35)}><planeGeometry args={[10, 10]} /></mesh>
  <mesh position={[0, 4.2, 2]} rotation={[d2r(90), 0, 0]} material={texM('secwall', tileTex('#9aa6c8', 'sw'), [8, 3], 0.35)}><planeGeometry args={[10, 4]} /></mesh>
  {Array.from({length: 12}).map((_, k) => { const x = -1.65 + (k % 4) * 1.1, z = 1.0 + Math.floor(k / 4) * 0.82; const flick = on && (Math.floor(t * 8 + k) % 7 !== 0);
    return (<group key={k} position={[x, 4.05, z]}>
      <Inked geo={rbox('tv', 1.0, 0.5, 0.74, 0.06)} mat={pm('tvbody', '#1c1c22')} t={0.008} />
      <mesh position={[0, -0.26, 0]} rotation={[d2r(90), 0, 0]} material={on ? (k === 5 && playback ? playback : bright('tvscr' + (flick ? 1 : 0), flick ? '#7fd0ff' : '#4a8fc0')) : pm('tvoff', '#101418')}><planeGeometry args={[0.84, 0.6]} /></mesh>
    </group>); })}
  <Inked geo={rbox('desk', 3.6, 0.9, 0.08, 0.03)} mat={texM('desk', woodTex('#9a6a44', 'dk'), [2, 1], 0.4)} position={[0.0, 3.1, 0.58]} t={0.01} />
  <Inked geo={rbox('desklegs', 3.4, 0.8, 0.54, 0.03)} mat={texM('desk2', woodTex('#7a5234', 'd2'), [2, 1], 0.4)} position={[0.0, 3.15, 0.27]} t={0.01} />
  <Inked geo={rbox('vcr', 0.5, 0.36, 0.12, 0.02)} mat={pm('vcr', '#16161a')} position={[-0.6, 3.0, 0.68]} t={0.006} />
  <mesh position={[-0.72, 2.81, 0.69]} material={bright('vcrled', '#ff3b3b')}><sphereGeometry args={[0.012, 8, 6]} /></mesh>
  {[0, 1, 2].map((k) => <group key={k} position={[-1.4 + k * 0.22, 3.0, 0.64]}><Inked geo={rbox('tape', 0.19, 0.11, 0.03, 0.005)} mat={pm('tape', '#141414')} t={0.004} /><mesh position={[0, 0, 0.0162]} material={signM('SALON ' + (k + 3), '#f0e8d0', '#1a1a1a')}><planeGeometry args={[0.15, 0.05]} /></mesh></group>)}
  <mesh position={[-2.2, 3.9, 2.6]} material={bright('seclamp', '#cfe8ff')}><sphereGeometry args={[0.08, 10, 8]} /></mesh>
</group>);

// ------------------------------------------------------------------ the court
export const Court = () => (<group>
  <mesh position={[0, 2, 0]} material={texM('courtfloor', woodTex('#b98250', 'cf'), [6, 12], 0.4)}><planeGeometry args={[12, 12]} /></mesh>
  <mesh position={[0, 5.0, 2]} rotation={[d2r(90), 0, 0]} material={texM('courtwall', panelTex('#d2a26c', 'cw'), [6, 2], 0.4)}><planeGeometry args={[12, 4]} /></mesh>
  {/* front and side walls: shots looking back from the bench saw an empty void */}
  <mesh position={[0, -1.6, 2]} rotation={[d2r(-90), 0, 0]} material={texM('courtwall', panelTex('#d2a26c', 'cw'), [6, 2], 0.4)}><planeGeometry args={[12, 4]} /></mesh>
  {[-4.5, 4.5].map((x, i) => <mesh key={'cws' + i} position={[x, 2, 2]} rotation={[d2r(90), d2r(i ? -90 : 90), 0]} material={texM('courtwall', panelTex('#d2a26c', 'cw'), [6, 2], 0.4)}><planeGeometry args={[12, 4]} /></mesh>)}
  <mesh position={[0, 2, 3.9]} rotation={[d2r(180), 0, 0]} material={pm('courtceil', '#e6c08a')}><planeGeometry args={[12, 12]} /></mesh>
  {[-3, -1.5, 1.5, 3].map((x, i) => <Inked key={i} geo={rbox('pilaster', 0.4, 0.2, 3.6, 0.03)} mat={pm('pil', '#e0b07a')} position={[x, 4.9, 1.8]} t={0.01} />)}
  <Inked geo={rbox('bench', 3.0, 0.9, 1.25, 0.04)} mat={texM('benchwood', panelTex('#a8683a', 'bw'), [3, 1], 0.4)} position={[0, 3.2, 0.62]} t={0.012} />
  <Inked geo={rbox('benchtop', 3.2, 1.0, 0.08, 0.03)} mat={texM('benchtop', woodTex('#7a4424', 'bt'), [3, 1], 0.4)} position={[0, 3.2, 1.28]} t={0.01} />
  {false && <Inked geo={gc('seal', () => cylZ(0.24, 0.04, 32))} mat={pm('seal', '#d4a83c')} position={[0, 2.74, 0.88]} rotation={[d2r(90), 0, 0]} t={0.008} />}
  {/* the judge's tall chair: he sits high, so his chest shows above the bench (he looked sunk into it) */}
  <Inked geo={rbox('jchair', 0.8, 0.16, 1.5, 0.08)} mat={pm('jchair', '#7a1e24')} position={[0, 4.3, 1.55]} t={0.01} />
  <Inked geo={rbox('jchairtop', 0.9, 0.2, 0.12, 0.05)} mat={pm('brass', '#d4a83c')} position={[0, 4.3, 2.33]} t={0.006} />
  <SignPlate pos={[0, 4.88, 3.2]} w={2.2} h={0.45} txt="COURT" bg="#3a2414" fg="#f2d38a" />
  <mesh position={[1.9, 4.85, 3.1]} material={bright('courtlamp', '#fff0c8')}><sphereGeometry args={[0.13, 12, 10]} /></mesh>
  <mesh position={[-1.9, 4.85, 3.1]} material={bright('courtlamp', '#fff0c8')}><sphereGeometry args={[0.13, 12, 10]} /></mesh>
  <Inked geo={rbox('desk2c', 2.2, 0.7, 0.52, 0.03)} mat={texM('desk2c', panelTex('#a8683a', 'd2c'), [2, 1], 0.4)} position={[0, 1.2, 0.26]} t={0.01} />   {/* scaled to the 1.3 m cast: at 0.8 m only heads showed over it */}
</group>);
export const Gavel = ({pos, a = 0}) => (<group position={pos} rotation={[0, d2r(a), 0]}>
  <Inked geo={gc('gavelhead', () => { const g = cylZ(0.04, 0.16, 16); g.rotateY(Math.PI / 2); return g; })} mat={pm('gavel', '#4a2414')} position={[0, 0, 0.18]} t={0.005} />
  <Inked geo={gc('gavelhandle', () => cylZ(0.012, 0.2, 8))} mat={pm('gavel2', '#6a3a1e')} position={[0, 0, 0.08]} t={0.003} />
</group>);
export const CardCarton = ({pos, rot = 0}) => (<group position={pos} rotation={[0, 0, d2r(rot)]}>
  <Inked geo={rbox('carton', 0.5, 0.3, 0.3, 0.02)} mat={pm('carton', '#c8a46e')} position={[0, 0, 0.15]} t={0.008} />
  <mesh position={[0, -0.152, 0.17]} rotation={[d2r(90), 0, 0]} material={signM('PURPLE CARDS', '#5b2a91', '#f2e6ff')}><planeGeometry args={[0.44, 0.12]} /></mesh>
</group>);
