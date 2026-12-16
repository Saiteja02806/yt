// @ts-nocheck
// The robots-video sets, ported from robots-what-if/design/sets.py. Numbers are BLENDER coords (x, y, z), converted by BBox / B().
// Animated parts take props (meter, lights-out, prices, clock...), so shots drive them per frame.
import * as THREE from 'three';
import React, {useMemo} from 'react';
import {B} from './Stage';
import {BBox, Box, Cyl, Sph, Floor, Wall, Sign, flat, emit, brickTex} from './SetKit';
import {getInkMat, getHullGeo, PLUM_HEX} from '../three/RicksThreeKit';

const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// ------------------------------------------------------------------ building with windows (front face toward -Y blender)
export const Building = ({x, y, w, d, h, wall, lit = 0, out = 0, seed = 1, winCol = '#B4D2F0', night = false}) => {
  const floors = Math.max(2, Math.floor(h / 1.25)); const cols = Math.max(1, Math.floor(w / 0.9));
  const wins = [];
  for (let f = 0; f < floors; f++) for (let k = 0; k < cols; k++) {
    const z = 0.9 + f * (h - 1.0) / floors; const xo = -w / 2 + (k + 0.5) * w / cols;
    const on = rnd(seed * 31 + f * 7 + k) < lit && rnd(seed * 17 + f * 3 + k * 5) >= out;
    wins.push(<BBox key={`${f}_${k}`} loc={[x + xo, y - d / 2 - 0.02, z]} size={[w / cols * 0.55, 0.04, 0.55]}
      m={on ? emit('#FFC864', 1.0) : flat(night ? '#1A2238' : winCol, 0.3)} ink={0.008} />);
  }
  const roof = new THREE.Color(wall).multiplyScalar(0.7).getStyle();
  return (
    <group>
      <BBox loc={[x, y, h / 2]} size={[w, d, h]} c={wall} />
      <BBox loc={[x, y, h + 0.06]} size={[w + 0.12, d + 0.12, 0.12]} c={roof} />
      {wins}
    </group>
  );
};

export const StreetLamp = ({x, y, on = false, h = 2.6}) => (
  <group>
    <Cyl p={B(x, y, h / 2)} r={0.035} h={h} c="#24283A" />
    <BBox loc={[x + 0.22, y, h]} size={[0.48, 0.05, 0.05]} c="#24283A" />
    <Sph p={B(x + 0.42, y, h - 0.08)} r={0.09} m={on ? emit('#FFE2A0', 1.2) : flat('#EDEEDC')} />
  </group>
);

export const Bush = ({x, y, s = 1, col = '#3F8F52'}) => (
  <group>
    <BBox loc={[x, y, 0.18 * s]} size={[0.6 * s, 0.6 * s, 0.36 * s]} c="#A3664A" />
    {[[0, 0, 0.55, 0.30], [-0.16, 0.05, 0.48, 0.22], [0.17, -0.04, 0.50, 0.21], [0.02, 0.1, 0.74, 0.18]].map(([dx, dy, dz, r], i) => (
      <Sph key={i} p={B(x + dx * s, y + dy * s, dz * s)} r={r * s} c={col} scale={[1, 0.85, 1]} />
    ))}
  </group>
);

export const Bench = ({x, y, rz = 0}) => (
  <group position={B(x, y, 0)} rotation={[0, rz, 0]}>
    <Box p={[0, 0.44, 0]} s={[1.6, 0.06, 0.45]} c="#B86A3A" />
    <Box p={[0, 0.72, -0.2]} s={[1.6, 0.36, 0.05]} c="#B86A3A" />
    {[-0.7, 0.7].map((sx) => <Box key={sx} p={[sx, 0.22, 0]} s={[0.06, 0.44, 0.4]} c="#33384A" />)}
  </group>
);

// ------------------------------------------------------------------ STREET (L1-4, L13 idle dressing)
const WALLS = ['#EDB98F', '#A9C9DE', '#F3E3B4', '#B9D8B5', '#E7B5C3', '#C9C1EC'];
const AWN = ['#D9473F', '#2A9C8F', '#F2B630'];
export const StreetSet = ({idle = false, lamps = true}) => {
  const blds = []; let x = -12;
  for (let i = 0; i < 12; i++) {
    const w = 2.4 + (i % 3) * 0.6; const h = 4.5 + ((i * 37) % 5) * 1.1;
    blds.push(<Building key={i} x={x + w / 2} y={4.0} w={w} d={2.6} h={h} wall={WALLS[i % 6]} seed={i} />);
    blds.push(<BBox key={'a' + i} loc={[x + w / 2, 2.55, 2.3]} size={[w * 0.9, 0.7, 0.08]} c={AWN[i % 3]} rx={THREE.MathUtils.degToRad(-14)} />);
    blds.push(<BBox key={'d' + i} loc={[x + w / 2, 2.63, 0.75]} size={[0.8, 0.04, 1.5]} c="#6B4A34" ink={0.008} />);
    x += w + 0.1;
  }
  return (
    <group>
      <Floor size={80} plain color="#565964" />
      <BBox loc={[6, 0.6, 0.06]} size={[46, 4.2, 0.12]} m={useMemo(() => {
        const m = new THREE.MeshStandardMaterial({roughness: 0.9}); const cv = document.createElement('canvas'); cv.width = cv.height = 256;
        const c = cv.getContext('2d'); c.fillStyle = '#9C9287'; c.fillRect(0, 0, 256, 256);
        for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { c.fillStyle = (i + j) % 2 ? '#D9CFC2' : '#CFC4B6'; c.fillRect(i * 128 + 3, j * 128 + 3, 122, 122); }
        const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(46, 4.2); m.map = t; return m;
      }, [])} ink={0} />
      <BBox loc={[6, -1.55, 0.07]} size={[46, 0.14, 0.14]} c="#E6E2D6" />
      <BBox loc={[6, -4.5, 0.005]} size={[46, 5.8, 0.02]} c="#3A3D46" ink={0} />
      {Array.from({length: 14}, (_, i) => <BBox key={i} loc={[-16 + i * 3.2, -4.5, 0.02]} size={[1.6, 0.14, 0.01]} c="#F5EFD6" ink={0} />)}
      {blds}
      {lamps && [-8, -3, 2, 7, 12].map((lx, i) => <StreetLamp key={i} x={lx} y={-1.3} />)}
      {[-6.0, 0.6, 5.6, 10.4].map((bx, i) => <Bush key={i} x={bx} y={2.3} s={0.9} />)}
      {idle && [-5.0, -1.2, 3.0, 8.0].map((bx, i) => <Bench key={i} x={bx} y={1.6} />)}
      {/* far end of the street so the vista is never empty */}
      {Array.from({length: 6}, (_, i) => <Building key={'f' + i} x={-14 - i * 0.1} y={-6 - i * 3.2} w={3} d={3} h={5 + (i % 3) * 2} wall={WALLS[(i + 2) % 6]} seed={50 + i} />)}
    </group>
  );
};

// ------------------------------------------------------------------ crowd plaza (L2): giant crowd to the horizon + two counters
export const CrowdField = ({rows = 60, cols = 60, gap = 0.75, x0 = -22, y0 = 4, skipNear = 0}) => {
  // instanced far crowd: body bean + head per person; every 2nd one a robot (silver, glowing eyes)
  const data = useMemo(() => {
    const H = [], R = [];
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      if (r < skipNear) continue;
      const x = x0 + c * gap + (rnd(r * 91 + c) - 0.5) * 0.3, y = y0 + r * gap + (rnd(r * 13 + c * 7) - 0.5) * 0.3;
      ((r + c) % 2 ? R : H).push([x, y, rnd(r * 3 + c * 11)]);
    }
    return {H, R};
  }, [rows, cols]);
  const geo = useMemo(() => ({body: new THREE.CapsuleGeometry(0.15, 0.26, 4, 10), head: new THREE.SphereGeometry(0.2, 14, 10), eye: new THREE.BoxGeometry(0.22, 0.07, 0.02)}), []);
  const COATS = ['#2B7BB8', '#C33A4A', '#E39A2E', '#3E9A6A', '#7A4BA8', '#D6C08A', '#355070'];
  const mk = (list, kind) => {
    const n = list.length;
    const body = new THREE.InstancedMesh(geo.body, new THREE.MeshLambertMaterial(), n);
    const head = new THREE.InstancedMesh(geo.head, new THREE.MeshLambertMaterial({color: kind === 'r' ? '#DCE3EC' : '#FFF4E6'}), n);
    const eye = kind === 'r' ? new THREE.InstancedMesh(geo.eye, new THREE.MeshBasicMaterial({color: '#5FE6FF'}), n) : null;
    const m = new THREE.Matrix4(); const col = new THREE.Color();
    list.forEach(([x, y, s], i) => {
      m.makeTranslation(x, 0.62, -y); body.setMatrixAt(i, m);
      col.set(kind === 'r' ? '#C9D2DE' : COATS[Math.floor(s * COATS.length)]); body.setColorAt(i, col);
      m.makeTranslation(x, 1.02, -y); head.setMatrixAt(i, m);
      if (eye) { m.makeTranslation(x, 1.03, -y + 0.19); eye.setMatrixAt(i, m); }
    });
    return [body, head, eye].filter(Boolean);
  };
  const meshes = useMemo(() => [...mk(data.H, 'h'), ...mk(data.R, 'r')], [data]);
  return <group>{meshes.map((m, i) => <primitive key={i} object={m} />)}</group>;
};

const fmtIN = (n) => { // Indian grouping 8,00,00,00,000
  const s = Math.floor(n).toString(); if (s.length <= 3) return s;
  const last3 = s.slice(-3); let rest = s.slice(0, -3); const parts = [];
  while (rest.length > 2) { parts.unshift(rest.slice(-2)); rest = rest.slice(0, -2); }
  if (rest) parts.unshift(rest); return parts.join(',') + ',' + last3;
};
export const Counter = ({p, rot = [0, 0, 0], value, label, icon = 'robot', w = 5.2, h = 1.7, show = 1, text = null, dim = false}) => (
  <group position={p} rotation={rot} scale={[show, show, show]}>
    <Box p={[0, 0, -0.06]} s={[w + 0.2, h + 0.2, 0.1]} c="#14182A" />
    <Sign p={[0.0, 0.0, 0.0]} w={w} h={h} text={text ?? fmtIN(value)} fg={dim ? '#4A5578' : icon === 'robot' ? '#5FE6FF' : '#FFD27A'} bg={dim ? '#121624' : '#1C2236'} size={118} />
    <Sign p={[-w / 2 + 1.35, h / 2 - 0.02, 0.12]} w={2.6} h={0.72} text={label} fg="#FFFFFF" bg={icon === 'robot' ? '#2E5BD6' : '#C2413A'} size={150} />
  </group>
);

export const Billboard = ({robots, humans, humanOn}) => (
  <group>
    {/* steel frame holding both screens */}
    <BBox loc={[0, 24.35, 9.55]} size={[8.4, 0.35, 6.3]} c="#2B3142" />
    <BBox loc={[0, 24.2, 12.78]} size={[8.6, 0.6, 0.18]} c="#3A4156" />
    <BBox loc={[0, 24.2, 6.33]} size={[8.6, 0.6, 0.18]} c="#3A4156" />
    {/* two solid legs down to the ground + braces */}
    {[-3.4, 3.4].map((x) => <BBox key={x} loc={[x, 24.45, 3.2]} size={[0.45, 0.45, 6.4]} c="#3A4156" />)}
    {[-3.4, 3.4].map((x) => <BBox key={'f' + x} loc={[x, 24.45, 0.15]} size={[1.2, 1.2, 0.3]} c="#4A5068" />)}
    <BBox loc={[0, 24.45, 3.3]} size={[6.8, 0.25, 0.25]} c="#3A4156" />
    {[-1, 1].map((sx) => <BBox key={'d' + sx} loc={[sx * 1.7, 24.45, 4.7]} size={[3.9, 0.2, 0.2]} c="#3A4156" ry={sx * 0.62} />)}
    <Counter p={B(0, 24, 11.2)} value={robots} label="రోబోలు" icon="robot" w={7.5} h={2.2} />
    <Counter p={B(0, 24, 7.9)} value={humans} label="మనుషులు" icon="human" w={7.5} h={2.2} text={humanOn ? null : '?'} dim={!humanOn} />
  </group>
);

// ------------------------------------------------------------------ POWER hub + town (L4-6)
const ringTex = (lit) => {
  const cv = document.createElement('canvas'); cv.width = cv.height = 512; const c = cv.getContext('2d');
  c.fillStyle = '#EDEDE4'; c.beginPath(); c.arc(256, 256, 250, 0, Math.PI * 2); c.fill();
  for (let i = 0; i < 5; i++) {
    const a0 = -Math.PI / 2 + i * Math.PI * 2 / 5, a1 = a0 + Math.PI * 2 / 5 - 0.06;
    c.fillStyle = i === 0 && lit ? '#E8352B' : '#8FB4C9';
    c.beginPath(); c.moveTo(256, 256); c.arc(256, 256, 230, a0, a1); c.closePath(); c.fill();
  }
  c.fillStyle = '#EDEDE4'; c.beginPath(); c.arc(256, 256, 150, 0, Math.PI * 2); c.fill();
  c.strokeStyle = PLUM_HEX; c.lineWidth = 14; c.beginPath(); c.arc(256, 256, 246, 0, Math.PI * 2); c.stroke();
  // gauge ticks green->yellow->red on the inner dial
  for (let k = 0; k < 9; k++) {
    const a = THREE.MathUtils.degToRad(210 - k * 30);
    c.strokeStyle = k < 4 ? '#3AAA4A' : k < 7 ? '#E8B21C' : '#E0332A'; c.lineWidth = 18;
    c.beginPath(); c.moveTo(256 + Math.cos(a) * 100, 256 - Math.sin(a) * 100); c.lineTo(256 + Math.cos(a) * 140, 256 - Math.sin(a) * 140); c.stroke();
  }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
};
const RING = {};
export const Meter = ({needle = -60, slice = false, flash = 0}) => {
  const k = slice ? 1 : 0; RING[k] ||= new THREE.MeshBasicMaterial({map: ringTex(slice)});
  return (
    <group>
      <BBox loc={[0, 2.6, 2.0]} size={[2.6, 0.5, 4.0]} c="#343A4A" />
      <mesh position={B(0, 2.33, 2.9)} material={RING[k]}><circleGeometry args={[1.0, 64]} /></mesh>
      <group position={B(0, 2.30, 2.9)} rotation={[0, 0, THREE.MathUtils.degToRad(-needle)]}>
        <Box p={[0, 0.36, 0]} s={[0.06, 0.72, 0.03]} c="#D11A1A" ink={0.006} />
        <Cyl p={[0, 0, 0]} r={0.07} h={0.04} c="#22222A" rot={[Math.PI / 2, 0, 0]} />
      </group>
      <BBox loc={[0, 2.32, 1.4]} size={[1.6, 0.06, 0.3]} m={emit(flash > 0.5 ? '#FF3B2E' : '#7A1A14', 1)} />
    </group>
  );
};
export const ChargeHub = ({f = 0}) => {
  const pulse = 0.65 + 0.35 * Math.sin(f * 0.35);
  const cab = emit('#2FC8FF', pulse);
  const cables = useMemo(() => {
    const out = [];
    for (let r = 0; r < 2; r++) for (let c = 0; c < 6; c++) {
      const x = -2.8 + c * 1.12, y = -0.6 + r * 1.3;
      const curve = new THREE.CatmullRomCurve3([B(x, y + 0.2, 0.9), B(x * 0.6, (y + 2.4) / 2, 0.12), B(x * 0.35, 2.32, 1.2)].map((p) => new THREE.Vector3(...p)));
      out.push(new THREE.TubeGeometry(curve, 24, 0.025, 8, false));
    }
    return out;
  }, []);
  return (
    <group>
      <Floor size={60} colA="#2A3352" colB="#253048" grout="#10162A" cells={4} tile={0.6} />
      {cables.map((g, i) => <mesh key={i} geometry={g} material={cab} />)}
      {Array.from({length: 12}, (_, i) => {
        const r = Math.floor(i / 6), c = i % 6;
        return <Cyl key={i} p={B(-2.8 + c * 1.12, -0.6 + r * 1.3, 0.04)} r={0.36} h={0.06} m={emit('#3CC8FF', 0.6 + 0.4 * pulse)} ink={0} />;
      })}
    </group>
  );
};
export const Town = ({out = 0, y0 = 12, eyes = 0}) => (
  <group>
    {Array.from({length: 18}, (_, i) => {
      const x = -16 + i * 1.9; const h = 3 + ((i * 53) % 7);
      // blackout sweeps left to right: building i goes dark when out passes its slot
      const o = out >= (i + 1) / 18 ? 1 : 0;
      return <Building key={i} x={x} y={y0 + (i % 3) * 1.5} w={1.6} d={1.4} h={h} wall="#1E2440" lit={0.78} out={o} seed={i + 40} night />;
    })}
    {[0, 1].map((t) => <Cyl key={t} p={B(9 + t * 2.4, 20, 3)} r={1.0} h={6} c="#4A5068" />)}
    {eyes > 0 && Array.from({length: 18}, (_, i) => {
      const x = -16 + i * 1.9; const h = 3 + ((i * 53) % 7); const y = y0 + (i % 3) * 1.5;
      return (
        <group key={'e' + i}>
          {[-0.14, 0.14].map((dx) => <mesh key={dx} position={B(x + dx + 0.2 * (i % 2 ? 1 : -1), y - 0.3, h + 0.35)}><sphereGeometry args={[0.09 * eyes, 10, 8]} /><meshBasicMaterial color="#5FE6FF" /></mesh>)}
        </group>
      );
    })}
  </group>
);

// ------------------------------------------------------------------ FACTORY (L7-9)
export const Clock = ({p, r = 0.55, hourAngle = 0, minAngle = 0}) => (
  <group position={p}>
    <Cyl p={[0, 0, 0]} r={r} h={0.08} c="#D9473F" rot={[Math.PI / 2, 0, 0]} />
    <mesh position={[0, 0, 0.045]}><circleGeometry args={[r * 0.86, 48]} /><meshBasicMaterial color="#FBF6EA" /></mesh>
    {Array.from({length: 12}, (_, i) => (
      <mesh key={i} position={[Math.sin(i * Math.PI / 6) * r * 0.74, Math.cos(i * Math.PI / 6) * r * 0.74, 0.05]}><circleGeometry args={[r * 0.04, 10]} /><meshBasicMaterial color={PLUM_HEX} /></mesh>
    ))}
    <group position={[0, 0, 0.06]} rotation={[0, 0, -hourAngle]}><mesh position={[0, r * 0.22, 0]}><planeGeometry args={[r * 0.08, r * 0.46]} /><meshBasicMaterial color={PLUM_HEX} /></mesh></group>
    <group position={[0, 0, 0.065]} rotation={[0, 0, -minAngle]}><mesh position={[0, r * 0.32, 0]}><planeGeometry args={[r * 0.05, r * 0.66]} /><meshBasicMaterial color={PLUM_HEX} /></mesh></group>
  </group>
);
export const FactorySet = ({f = 0, beltSpeed = 0.012, day = 1}) => {
  const wall = useMemo(() => brickTex('#5E7488', '#2A3442', [8, 4]), []);
  const shift = (f * beltSpeed) % 1.4;
  const skyCol = new THREE.Color('#1B2340').lerp(new THREE.Color('#9FD0FF'), day);
  return (
    <group>
      <Floor size={50} colA="#8C8478" colB="#857D71" grout="#5E574D" />
      <BBox loc={[0, -1.4, 0.005]} size={[16, 0.22, 0.02]} c="#F2C230" ink={0} />
      <Wall pos={B(0, 4.2, 3.0)} size={[24, 6]} map={wall} />
      {/* high window shows day / night */}
      <BBox loc={[-5.2, 4.08, 3.6]} size={[2.2, 0.06, 1.3]} m={emit('#' + skyCol.getHexString(), 1)} />
      <BBox loc={[-5.2, 4.1, 3.6]} size={[2.36, 0.04, 1.46]} c="#E6E6E0" />
      <BBox loc={[0, 0.8, 0.70]} size={[12, 1.0, 0.12]} c="#26262C" />
      {Array.from({length: 24}, (_, i) => <BBox key={i} loc={[-5.8 + i * 0.5, 0.8, 0.62]} size={[0.08, 1.04, 0.08]} c="#9095A0" ink={0.006} />)}
      {[-5.8, 5.8].map((sx) => <BBox key={sx} loc={[sx, 0.8, 0.32]} size={[0.16, 0.9, 0.64]} c="#F2C230" />)}
      {/* parts ride the belt: heads then bodies */}
      {Array.from({length: 8}, (_, i) => {
        const x = -5.4 + ((i * 1.4 + shift * 1.0) % 11.2);
        return i % 2 ? <Sph key={i} p={B(x, 0.8, 0.98)} r={0.21} c="#E6EAF0" scale={[1, 0.9, 0.88]} />
          : <Sph key={i} p={B(x, 0.8, 1.0)} r={0.24} c="#DDE3EA" scale={[0.9, 1.15, 0.8]} />;
      })}
      {[-2.5, 0.3].map((x, i) => (
        <group key={i}>
          <Cyl p={B(x, 0.8, 3.3)} r={0.08} h={1.6} c="#F2C230" />
          <BBox loc={[x, 0.8, 2.4]} size={[0.18, 0.18, 0.5]} c="#3A3D48" />
          {Array.from({length: 7}, (_, k) => {
            const a = k * 0.9 + f * 0.7; const on = Math.sin(f * 0.9 + k * 2 + i) > 0.2;
            return on ? <mesh key={k} position={B(x + Math.cos(a) * 0.18, 0.8 + Math.sin(a) * 0.12, 1.15 + rnd(k + f) * 0.2)}><sphereGeometry args={[0.025, 6, 4]} /><meshBasicMaterial color="#FFE9A0" /></mesh> : null;
          })}
        </group>
      ))}
      {[-4, 0, 4].map((x, i) => (
        <group key={i}>
          <Cyl p={B(x, 0.4, 4.2)} r={0.02} h={1.2} c="#22242C" ink={0} />
          <mesh position={B(x, 0.4, 3.55)}><coneGeometry args={[0.28, 0.25, 24, 1, true]} /><meshStandardMaterial color="#2C3040" side={THREE.DoubleSide} /></mesh>
          <mesh position={B(x, 0.4, 3.45)}><sphereGeometry args={[0.1, 12, 8]} /><meshBasicMaterial color="#FFE6A8" /></mesh>
        </group>
      ))}
      <BBox loc={[-2.0, 4.05, 3.7]} size={[2.0, 0.06, 0.9]} c="#D9473F" />
      <Sign p={B(-2.0, 3.99, 3.7)} w={1.9} h={0.8} text="24 / 7" fg="#FFFFFF" size={300} />
    </group>
  );
};

// ------------------------------------------------------------------ SHOP (L10)
export const ShopSet = ({tags = [0, 0, 0]}) => {
  const tees = ['#E2504A', '#3B78D0', '#F6C23A', '#3FA066'];
  const T = [[-0.9, '50,00,000', '5,000'], [0.6, '20,000', '200'], [1.5, '999', '9']];
  return (
    <group>
      <Floor size={30} colA="#E8D9C2" colB="#DCCDB4" grout="#B8A88E" />
      <Wall pos={B(0, 2.3, 2.0)} size={[12, 4]} color="#5FA8A0" />
      <BBox loc={[0, 0.2, 0.5]} size={[3.6, 0.8, 1.0]} c="#A8663A" />
      <BBox loc={[0, 0.2, 1.02]} size={[3.8, 0.9, 0.06]} c="#F1DFBF" />
      {[1.4, 2.2, 3.0].map((z) => <BBox key={z} loc={[0, 2.0, z]} size={[6, 0.4, 0.06]} c="#D49A63" />)}
      {Array.from({length: 6}, (_, i) => <BBox key={i} loc={[-2.6 + i * 0.6, 1.95, 1.65]} size={[0.44, 0.08, 0.42]} c={tees[i % 4]} />)}
      {Array.from({length: 7}, (_, i) => (
        <group key={i}>
          <BBox loc={[-2.4 + i * 0.6, 1.95, 2.45]} size={[0.22, 0.06, 0.40]} c="#1E1E26" />
          <BBox loc={[-2.4 + i * 0.6, 1.91, 2.46]} size={[0.18, 0.01, 0.32]} m={emit('#7DBEFF', 1)} ink={0} />
        </group>
      ))}
      <BBox loc={[-0.9, 0.15, 1.30]} size={[0.6, 0.5, 0.5]} c="#F6E4BC" />
      <mesh position={B(-0.9, 0.15, 1.72)} rotation={[0, Math.PI / 4, 0]} castShadow><coneGeometry args={[0.52, 0.34, 4]} /><meshStandardMaterial color="#D9473F" /></mesh>
      <BBox loc={[-0.9, -0.11, 1.18]} size={[0.14, 0.02, 0.24]} c="#7A4A26" ink={0.006} />
      <BBox loc={[0.6, 0.15, 1.24]} size={[0.2, 0.05, 0.38]} c="#1E1E26" />
      <BBox loc={[1.5, 0.15, 1.10]} size={[0.5, 0.3, 0.12]} c="#3B78D0" />
      {T.map(([x, o, n], i) => {
        const t = tags[i];
        return (
          <group key={i}>
            <BBox loc={[x, -0.25, 1.30]} size={[0.62, 0.03, 0.40]} c="#FFF7DE" />
            <Sign p={B(x, -0.27, 1.40)} w={0.58} h={0.16} text={o} fg="#4A4048" size={150} strike={t > 0 ? '#E0262A' : null} />
            {t > 0 && <group position={B(x, -0.27, 1.20)} scale={[Math.min(1, t * 1.3), Math.min(1, t * 1.3), 1]}><Sign p={[0, 0, 0]} w={0.58} h={0.2} text={n} fg="#E0262A" size={190} /></group>}
          </group>
        );
      })}
      <BBox loc={[-0.2, 1.0, 0.22]} size={[1.0, 0.7, 0.45]} c="#7A4A2C" ink={0} />
    </group>
  );
};

// ------------------------------------------------------------------ OFFICE (L11-12, L14)
export const Desk = ({x, y, flip = true, on = true, chair = false}) => {
  const s = flip ? -1 : 1;
  return (
    <group>
      <BBox loc={[x, y, 0.74]} size={[1.1, 0.6, 0.05]} c="#D29B63" />
      {[-0.5, 0.5].map((sx) => <BBox key={sx} loc={[x + sx, y, 0.37]} size={[0.05, 0.55, 0.72]} c="#4A4D58" />)}
      <BBox loc={[x, y + 0.14 * s, 1.02]} size={[0.62, 0.05, 0.42]} c="#22232A" />
      <BBox loc={[x, y + 0.11 * s, 1.02]} size={[0.56, 0.04, 0.36]} m={on ? emit('#7CC4FF', 1) : flat('#15161C')} ink={0} />
      {chair && <Chair x={x} y={y - 0.75 * s} />}
    </group>
  );
};
export const Chair = ({x, y}) => (
  <group>
    <BBox loc={[x, y, 0.46]} size={[0.5, 0.5, 0.07]} c="#2F4A7A" />
    <BBox loc={[x, y + 0.24, 0.78]} size={[0.5, 0.06, 0.6]} c="#2F4A7A" />
    <Cyl p={B(x, y, 0.22)} r={0.04} h={0.44} c="#3A3D48" ink={0} />
  </group>
);
export const OfficeSet = () => {
  const wall = useMemo(() => brickTex('#4E9A78', '#2A5642', [7, 3]), []);
  return (
    <group>
      <Floor size={40} colA="#C9CED6" colB="#BEC4CD" grout="#9AA0AA" />
      <Wall pos={B(0, 3.2, 2.0)} size={[16, 4]} map={wall} />
    </group>
  );
};

// ------------------------------------------------------------------ HOME (L13)
export const HomeSet = ({f = 0}) => (
  <group>
    <Floor size={30} colA="#B98A5E" colB="#AF8156" grout="#8A6442" cells={2} />
    <BBox loc={[0, -0.3, 0.012]} size={[2.8, 1.8, 0.02]} c="#C74A3E" ink={0} />
    <Wall pos={B(0, 2.6, 2.0)} size={[12, 4]} color="#F2D9A6" />
    <Wall pos={B(-3.6, 0, 2.0)} size={[8, 4]} color="#E8C694" rotY={Math.PI / 2} />
    <BBox loc={[-1.6, 2.53, 2.2]} size={[1.62, 0.04, 1.42]} c="#F4F4F0" />
    <BBox loc={[-1.6, 2.48, 2.2]} size={[1.5, 0.06, 1.3]} m={emit('#A8D4FF', 1)} ink={0.008} />
    <BBox loc={[-0.6, 0.3, 0.25]} size={[2.4, 0.9, 0.5]} c="#3F6FA0" />
    <BBox loc={[-0.6, 0.72, 0.72]} size={[2.4, 0.22, 0.9]} c="#386492" />
    {[-1, 1].map((sx) => <BBox key={sx} loc={[-0.6 + sx * 1.22, 0.3, 0.55]} size={[0.22, 0.9, 0.5]} c="#386492" />)}
    <BBox loc={[2.3, 1.2, 0.48]} size={[0.7, 2.4, 0.96]} c="#EEF1F4" />
    <BBox loc={[2.3, 1.2, 0.98]} size={[0.8, 2.5, 0.06]} c="#4A4C55" />
    {[0, 1, 2].map((i) => <BBox key={i} loc={[1.94, 0.4 + i * 0.75, 0.48]} size={[0.02, 0.66, 0.80]} c="#D6DCE3" ink={0.006} />)}
    <Cyl p={B(2.25, 0.75, 1.08)} r={0.22} h={0.08} c="#2A2A30" />
    <Cyl p={B(2.25, 0.75, 1.02)} r={0.16} h={0.02} m={emit('#FF7A2A', 1)} ink={0} />
    {[0, 1, 2].map((i) => {
      const k = ((f * 0.02 + i / 3) % 1);
      return <Sph key={i} p={B(2.25 + Math.sin(f * 0.1 + i) * 0.05, 0.75, 1.25 + k * 0.7)} r={0.08 + k * 0.08} c="#FAFAFA" ink={0.006} />;
    })}
  </group>
);

// ------------------------------------------------------------------ SCHOOL (L14)
export const SchoolSet = ({bookOpen = 1}) => (
  <group>
    <Floor size={30} colA="#B88A60" colB="#AE8058" grout="#8A6644" cells={2} />
    <Wall pos={B(0, 3.0, 2.0)} size={[12, 4]} color="#76B094" />
    <BBox loc={[0, 2.88, 2.0]} size={[3.56, 0.05, 1.66]} c="#A8683A" />
    <BBox loc={[0, 2.86, 2.0]} size={[3.4, 0.06, 1.5]} c="#24503A" />
    <Sign p={B(0, 2.82, 2.1)} w={2.6} h={0.6} text="2 + 2 = 4" fg="#F2F2EA" size={260} />
    {[-1.6, 0.4].map((x, i) => (
      <group key={i}>
        <BBox loc={[x, -0.3, 0.62]} size={[1.0, 0.6, 0.05]} c="#D29B63" />
        {[-0.45, 0.45].map((sx) => <BBox key={sx} loc={[x + sx, -0.3, 0.31]} size={[0.05, 0.5, 0.6]} c="#4A4D58" />)}
        <BBox loc={[x + 0.2, -0.35, 0.665]} size={[0.36, 0.26, 0.03]} c="#F4F0E4" ink={0.006} />
        <group position={B(x + 0.02, -0.35, 0.68)} rotation={[0, 0, (i === 0 ? bookOpen : 0) * Math.PI * 0.98]}>
          <Box p={[0.18, 0.005, 0]} s={[0.36, 0.02, 0.26]} c="#D9473F" ink={0.006} />
        </group>
        <Chair x={x} y={0.3} />
      </group>
    ))}
  </group>
);
