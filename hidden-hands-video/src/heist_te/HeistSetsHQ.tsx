// @ts-nocheck
// Grass-shop heist: the extra sets in the realistic look (7 Dec 2026): boss hideout, car lot, highway stop, police room.
// Same kit as HeistCutawayHQ (no ink, PBR + bump, soft shadows; post FX in the shot wrapper).
import React from 'react';
import * as THREE from 'three';
import {tex, std, emis, gc, rnd, noise, RB, WBox, Cyl, Car, Vehicle, Wheel, PickupHQ, Tree, Lamp, TimeLight, SceneEnv, signTex, woodT, plankT, plasterT, notesT, Bundle, MoneyPallet,
  asphaltT, pavingT, windowsT, Bulb} from './HeistCutawayHQ';

const TAU = Math.PI * 2;
const cashStack = (n, seed = 1) => { const r = rnd(seed); return Array.from({length: n}, (_, i) => [(r() - 0.5) * 0.5, Math.floor(i / 5) * 0.09, (r() - 0.5) * 0.3, r() * 0.6]); };
export const Cash = ({p, n = 15, seed = 1}) => <group position={p}>{cashStack(n, seed).map(([x, y, z, a], i) => <RB key={i} s={[0.3, 0.085, 0.16]} p={[x, y + 0.045, z]} r={[0, a, 0]} m={std('note', {map: notesT(), roughness: 0.8})} rad={0.01} />)}</group>;
const Room = ({w, d, h, wall, floor, ceil = '#D9D3C6', open = 'front'}) => <group>
  <WBox s={[w, 0.1, d]} p={[0, -0.05, 0]} m={floor} cast={false} />
  <WBox s={[w, h, 0.15]} p={[0, h / 2, -d / 2]} m={wall} />
  <WBox s={[0.15, h, d]} p={[-w / 2, h / 2, 0]} m={wall} />
  <WBox s={[0.15, h, d]} p={[w / 2, h / 2, 0]} m={wall} />
  <WBox s={[w, 0.12, d]} p={[0, h + 0.06, 0]} m={std('ceil' + ceil, {color: ceil, roughness: 0.95})} cast={false} />
</group>;

// ------------------------------------------------------------------ boss hideout (cheap room, cash everywhere)
export const Hideout = () => {
  const wall = std('hideWall', {map: plasterT('#B9A98C', 5), roughness: 0.95});
  const floor = gc('hideFloor', () => new THREE.MeshStandardMaterial({map: plankT(), roughness: 0.8, color: '#9A8A7A'}));
  return <group>
    <SceneEnv bg="#2A2430" fog={null} />
    <hemisphereLight args={['#FFE2C0', '#2A2026', 0.35]} />
    <Room w={6} d={5} h={3} wall={wall} floor={floor} />
    {/* window with blinds, dusk light leaking in */}
    <group position={[-1.2, 1.7, -2.42]}>
      <mesh material={emis('#FFB070', 1.4)}><planeGeometry args={[1.6, 1.2]} /></mesh>
      {Array.from({length: 9}, (_, i) => <RB key={i} s={[1.7, 0.06, 0.02]} p={[0, -0.55 + i * 0.135, 0.04]} r={[0.5, 0, 0]} m={std('blind', {color: '#D8CDB8'})} rad={0.005} />)}
    </group>
    <spotLight position={[-1.2, 2.0, -2.2]} angle={0.7} penumbra={0.8} intensity={14} distance={9} color="#FF9C5A" target-position={[0.4, 0, 0.6]} castShadow />
    {/* hanging bulb */}
    <Bulb p={[0.6, 2.7, 0.2]} I={4.5} d={7} />
    {/* sofa */}
    <group position={[0.8, 0, -1.4]}>
      <RB s={[2.4, 0.45, 0.95]} p={[0, 0.3, 0]} m={std('sofa', {color: '#5A3C34', roughness: 0.9})} rad={0.12} />
      <RB s={[2.4, 0.6, 0.25]} p={[0, 0.75, -0.4]} m={std('sofa', {})} rad={0.1} />
      {[-1.15, 1.15].map((x) => <RB key={x} s={[0.25, 0.65, 0.95]} p={[x, 0.45, 0]} m={std('sofa', {})} rad={0.1} />)}
      <RB s={[0.5, 0.3, 0.12]} p={[-0.7, 0.68, -0.22]} r={[0.2, 0.3, 0.1]} m={std('pillow', {color: '#C9A24A'})} rad={0.06} />
    </group>
    {/* rug, coffee table covered in cash, open duffel full of notes */}
    <mesh position={[0.6, 0.006, 0.3]} rotation={[-Math.PI / 2, 0, 0]} material={std('rug', {color: '#7A2E2A', roughness: 1})} receiveShadow><planeGeometry args={[3, 2]} /></mesh>
    <RB s={[1.5, 0.08, 0.8]} p={[0.7, 0.45, 0.3]} m={std('ctable', {map: woodT(), color: '#7A5434'})} rad={0.02} />
    {[[-0.65, -0.35], [0.65, -0.35], [-0.65, 0.35], [0.65, 0.35]].map(([x, z], i) => <Cyl key={i} rt={0.03} h={0.42} p={[0.7 + x * 0.95, 0.2, 0.3 + z * 0.9]} m={std('ctable', {})} seg={8} />)}
    <Cash p={[0.6, 0.49, 0.3]} n={22} seed={3} />
    <group position={[-1.3, 0, 0.6]} rotation={[0, 0.5, 0]}>
      <RB s={[0.9, 0.42, 0.45]} p={[0, 0.21, 0]} m={std('duffel', {color: '#1E2A3A', roughness: 0.8})} rad={0.15} />
      <Cash p={[0, 0.4, 0]} n={12} seed={5} />
    </group>
    {/* side details: a calendar, a bottle, a phone */}
    <mesh position={[2.2, 1.7, -2.42]} material={std('cal', {color: '#F4F0E6'})}><planeGeometry args={[0.5, 0.65]} /></mesh>
    <mesh position={[2.2, 1.9, -2.41]} material={std('calTop', {color: '#C0302A'})}><planeGeometry args={[0.5, 0.18]} /></mesh>
    <Cyl rt={0.04} h={0.28} p={[1.2, 0.63, 0.5]} m={gc('bottle', () => new THREE.MeshPhysicalMaterial({color: '#2E6A3A', roughness: 0.1, transmission: 0.5, transparent: true, opacity: 0.8}))} seg={14} />
  </group>;
};

// ------------------------------------------------------------------ car lot (day): bays, price tags, bunting, office, outdoor desk
const priceTag = (k, t) => tex('price' + k, 256, 128, (g, W, H) => { g.fillStyle = '#FFE14A'; g.fillRect(0, 0, W, H); g.strokeStyle = '#C0302A'; g.lineWidth = 8; g.strokeRect(6, 6, W - 12, H - 12);
  g.fillStyle = '#C0302A'; g.font = '900 64px "Arial Black", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, W / 2, H / 2 + 4); });
export const CarLotHQ = ({time = 'day', sold = 0, deskCash = 12}) => {
  const cars = [['#C0392B', 'SALE'], ['#2F5E9E', 'SALE'], ['#E8E6E0', 'NEW'], ['#2C2C30', 'SALE'], ['#D9A03A', 'NEW'], ['#3A7A54', 'SALE']];
  return <group>
    <TimeLight time={time} fog={[30, 120]} shadow={[16, 14, 12]} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} material={gc('lotAsph', () => new THREE.MeshStandardMaterial({map: asphaltT(), roughness: 0.92}))} receiveShadow><planeGeometry args={[40, 30]} /></mesh>
    <mesh position={[0, -0.02, -30]} rotation={[-Math.PI / 2, 0, 0]} material={std('lawn', {color: '#7E9A5A', roughness: 1})} receiveShadow><planeGeometry args={[200, 60]} /></mesh>
    {Array.from({length: 7}, (_, i) => <mesh key={i} position={[-7.5 + i * 2.6, 0.004, -1.0]} rotation={[-Math.PI / 2, 0, 0]} material={std('mark', {color: '#ECE8DA', roughness: 0.7})}><planeGeometry args={[0.1, 4.6]} /></mesh>)}
    {cars.map(([c, t], i) => <group key={i}>
      <Car p={[-6.2 + i * 2.6, 0, -1.0]} rotY={-Math.PI / 2} color={c} s={0.82} kind={i % 2 ? 'suv' : 'sedan'} />
      <mesh position={[-6.2 + i * 2.6, 1.02, 0.55]} rotation={[-0.5, 0, 0]} material={gc('pt' + i + (i < sold), () => new THREE.MeshBasicMaterial({map: i < sold ? priceTag('SOLD', 'SOLD') : priceTag(t, t)}))}><planeGeometry args={[0.5, 0.25]} /></mesh>
    </group>)}
    {/* bunting: two strings of triangle flags */}
    {[[-9, 3.4, -3.8, 9, 3.4, -3.8], [-9, 3.2, 2.6, 9, 3.2, 2.6]].map(([x0, y0, z0, x1], k) => { const sag = (x) => -0.35 * Math.sin(((x - x0) / (x1 - x0)) * Math.PI);
      return <group key={k}>
      {/* the wire sags with the flags (a straight wire left the flags hanging in the air) and is thick enough not to shimmer */}
      <mesh material={std('wire', {color: '#222'})}><tubeGeometry args={[new THREE.CatmullRomCurve3(Array.from({length: 25}, (_, j) => { const x = x0 + (j / 24) * (x1 - x0); return new THREE.Vector3(x, y0 + sag(x), z0); })), 96, 0.014, 5, false]} /></mesh>
      {Array.from({length: 30}, (_, i) => { const x = x0 + 0.3 + i * 0.6; return <mesh key={i} position={[x, y0 + sag(x) - 0.1, z0]} rotation={[0, 0, Math.PI]}
        material={std('flag' + (i % 4), {color: ['#D43A2E', '#F2C230', '#2E7AD4', '#3EA04A'][i % 4], side: THREE.DoubleSide, roughness: 0.8})}><circleGeometry args={[0.18, 3]} /></mesh>; })}
    </group>; })}
    {[-9, 9].map((x) => <Cyl key={x} rt={0.05} h={3.6} p={[x, 1.8, -3.8]} m={std('lampm', {color: '#2E3438', metalness: 0.6, roughness: 0.4})} seg={10} />)}
    {/* office cabin with the sign */}
    <group position={[2.0, 0, -6.6]}>
      <WBox s={[6, 2.8, 3]} p={[0, 1.4, 0]} m={std('cabin', {map: plasterT('#E9E4DA', 6), roughness: 0.9})} />
      <WBox s={[6.3, 0.2, 3.3]} p={[0, 2.9, 0]} m={std('roof', {color: '#6E6A64', roughness: 0.95})} />
      <mesh position={[-0.8, 1.3, 1.51]} material={gc('cabinGlass', () => new THREE.MeshPhysicalMaterial({color: '#7FA6BC', roughness: 0.05, metalness: 0.3}))}><planeGeometry args={[3.2, 1.6]} /></mesh>
      <mesh position={[1.9, 1.05, 1.51]} material={std('bdoor', {})}><planeGeometry args={[0.9, 2.1]} /></mesh>
      <group position={[0, 3.55, 0.9]}>
        <RB s={[5.0, 1.0, 0.16]} p={[0, 0, -0.1]} m={std('lotsign', {color: '#B02A20'})} rad={0.04} />
        <mesh position={[0, 0, 0.0]} material={gc('slot', () => new THREE.MeshBasicMaterial({map: signTex('lotHQ', 'CARS FOR SALE', {bg: ['#D8382A', '#A4221A'], fg: '#FFF4D6', font: '900 $px "Arial Black", "Segoe UI Black", sans-serif', size: 120, border: '#FFD24A'})}))}><planeGeometry args={[4.8, 0.88]} /></mesh>
      </group>
    </group>
    {/* outdoor dealer desk under a canopy */}
    <group position={[6.4, 0, 1.6]} rotation={[0, -0.5, 0]}>
      {[[-1.2, -0.9], [1.2, -0.9], [-1.2, 0.9], [1.2, 0.9]].map(([x, z], i) => <Cyl key={i} rt={0.03} h={2.6} p={[x, 1.3, z]} m={std('lampm', {})} seg={8} />)}
      <mesh position={[0, 2.62, 0]} rotation={[-Math.PI / 2, 0, 0]} material={gc('canopy', () => new THREE.MeshStandardMaterial({map: tex('canopyT', 256, 64, (g, W, H) => { for (let x = 0; x < W; x += 32) { g.fillStyle = (x / 32) % 2 ? '#F4F0E6' : '#C0302A'; g.fillRect(x, 0, 32, H); } }, [2, 4]), side: THREE.DoubleSide, roughness: 0.8}))}><planeGeometry args={[2.8, 2.2]} /></mesh>
      <RB s={[1.6, 0.06, 0.8]} p={[0, 0.76, 0]} m={std('desk', {map: woodT(), color: '#8A6A4A'})} rad={0.02} />
      <RB s={[1.5, 0.7, 0.05]} p={[0, 0.4, -0.36]} m={std('desk', {})} rad={0.01} />
      <RB s={[0.5, 0.5, 0.5]} p={[0, 0.25, -0.8]} m={std('chair', {color: '#2A2A2E'})} rad={0.05} />
      {deskCash > 0 && <Cash p={[-0.2, 0.79, 0.25]} n={deskCash} seed={8} />}
    </group>
    <Tree p={[-11, 0, -6]} s={1.2} seed={2} /><Tree p={[11.5, 0, -8]} s={1.1} seed={4} /><Tree p={[-4, 0, -10]} s={1.0} seed={5} />
  </group>;
};

// ------------------------------------------------------------------ highway: car carrier stopped by a police car
export const PoliceCarHQ = ({p, rotY = 0, flash = 0}) => (
  <group position={p} rotation={[0, rotY, 0]}>
    <Car p={[0, 0, 0]} color="#F2F2EE" livery="police" lights />
    <group position={[-0.3, 1.18, 0]}>
      <RB s={[0.3, 0.1, 1.1]} m={std('lbar', {color: '#222'})} rad={0.03} />
      <mesh position={[0, 0.06, -0.3]} material={emis('#2E6BFF', flash % 1 < 0.5 ? 4 : 0.6)}><boxGeometry args={[0.24, 0.08, 0.4]} /></mesh>
      <mesh position={[0, 0.06, 0.3]} material={emis('#FF2A2A', flash % 1 < 0.5 ? 0.6 : 4)}><boxGeometry args={[0.24, 0.08, 0.4]} /></mesh>
      <pointLight position={[0, 0.3, 0]} color={flash % 1 < 0.5 ? '#3E7BFF' : '#FF3A3A'} intensity={5} distance={7} decay={2} />
    </group>
  </group>
);
export const CarCarrierHQ = ({p, rotY = 0}) => {
  const red = gc('ccred', () => new THREE.MeshPhysicalMaterial({color: '#C8341F', roughness: 0.35, metalness: 0.3, clearcoat: 0.8}));
  const steel = std('ccsteel', {color: '#5A6064', metalness: 0.7, roughness: 0.45});
  const cars = ['#2F5E9E', '#E8E6E0', '#C0392B', '#2C2C30', '#D9A03A', '#3A7A54'];
  return <group position={p} rotation={[0, rotY, 0]}>
    {/* cab (front at +x) */}
    <group position={[6.6, 0, 0]}><Vehicle kind="cab" color="#C8341F">
      <RB s={[0.3, 0.42, 2.38]} p={[1.24, 0.78, 0]} m={std('cabBump', {color: '#2A2C2E', roughness: 0.55, metalness: 0.3})} rad={0.06} />
      {[-1, 1].map((z) => <mesh key={'fog' + z} position={[1.395, 0.8, z * 0.85]} rotation={[0, Math.PI / 2, 0]} material={emis('#FFF4DC', 1.0)}><circleGeometry args={[0.07, 16]} /></mesh>)}
      <RB s={[0.4, 0.06, 2.3]} p={[1.18, 2.64, 0]} r={[0, 0, -0.22]} m={std('visor', {color: '#1E1F21', roughness: 0.5})} rad={0.02} />
      {[-0.5, 0, 0.5].map((z) => <mesh key={'mk' + z} position={[1.36, 2.69, z]} material={emis('#FFB030', 1.6)}><boxGeometry args={[0.04, 0.04, 0.12]} /></mesh>)}
      <RB s={[0.04, 0.66, 0.06]} p={[1.255, 2.22, 0]} m={std('visor', {})} rad={0.01} />
      {[-1, 1].map((z) => <group key={'sd' + z}>
        <RB s={[2.3, 0.07, 0.02]} p={[-0.05, 1.55, z * 1.185]} m={std('chromeB', {color: '#C8CDD0', metalness: 0.6, roughness: 0.25})} rad={0.01} />
        <RB s={[0.55, 0.05, 0.28]} p={[0.62, 0.56, z * 1.12]} m={std('stepP', {color: '#8A9094', metalness: 0.6, roughness: 0.4})} rad={0.01} />
        {[0, 1, 2].map((k) => <RB key={k} s={[0.5, 0.025, 0.012]} p={[-0.7, 2.2 + k * 0.1, z * 1.17]} m={std('vent', {color: '#1A1A1C'})} rad={0.005} />)}
      </group>)}
      <RB s={[1.1, 0.5, 2.0]} p={[-0.45, 3.0, 0]} r={[0, 0, 0.32]} m={gc('ccred2', () => new THREE.MeshPhysicalMaterial({color: '#C8341F', roughness: 0.35, metalness: 0.2, clearcoat: 0.8}))} rad={0.12} />
    </Vehicle></group>
    <RB s={[2.6, 0.3, 1.7]} p={[6.4, 0.62, 0]} m={std('chassis', {color: '#1E1F21', roughness: 0.7})} rad={0.04} />
    <RB s={[0.14, 0.22, 2.3]} p={[7.88, 0.72, 0]} m={std('chassis', {})} rad={0.05} />
    {[-1, 1].map((z) => <RB key={'tank' + z} s={[0.9, 0.42, 0.3]} p={[5.3, 0.72, z * 0.98]} m={std('tank', {color: '#B8BEC2', metalness: 0.85, roughness: 0.3})} rad={0.14} />)}
    {[-1, 1].map((z) => <Cyl key={'ex' + z} rt={0.07} h={1.6} p={[5.45, 2.3, z * 1.05]} m={std('tank', {})} seg={14} />)}
    {/* trailer frame, two decks */}
    <RB s={[12, 0.25, 2.3]} p={[-0.4, 0.95, 0]} m={steel} rad={0.04} />
    <RB s={[11, 0.15, 2.3]} p={[-0.9, 2.55, 0]} m={steel} rad={0.04} />
    {Array.from({length: 7}, (_, i) => [-1.1, 1.1].map((z) => <RB key={i + '' + z} s={[0.12, 2.4, 0.12]} p={[-6 + i * 1.8, 2.0, z]} m={steel} rad={0.02} />))}
    {/* wheels */}
    {[1.8, 0.6, -4.6, -5.8].map((x) => [-1.0, 1.0].map((z) => <Wheel key={x + '' + z} p={[x, 0.5, z * 1.0]} r={0.5} w={0.4} side={z} dark />))}
    {cars.map((c, i) => <Car key={i} p={[-4.2 + (i % 3) * 3.6, i < 3 ? 1.08 : 2.63, 0]} color={c} s={0.72} />)}
  </group>;
};
export const HighwayHQ = ({time = 'day', flash = 0, carrierX = 0, police = [11.2, 0, 1.4], policeRot = 0.35}) => (
  <group>
    <TimeLight time={time} fog={[40, 160]} shadow={[22, 14, 14]} />
    <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} material={gc('hwAsph', () => new THREE.MeshStandardMaterial({map: asphaltT(), roughness: 0.9}))} receiveShadow><planeGeometry args={[400, 9]} /></mesh>
    {Array.from({length: 60}, (_, i) => <mesh key={i} position={[-150 + i * 5, 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]} material={std('markY', {color: '#E2C04A', roughness: 0.7})}><planeGeometry args={[2.6, 0.14]} /></mesh>)}
    {[-4.2, 4.2].map((z) => <mesh key={z} position={[0, 0.004, z]} rotation={[-Math.PI / 2, 0, 0]} material={std('mark', {color: '#ECE8DA', roughness: 0.7})}><planeGeometry args={[400, 0.12]} /></mesh>)}
    {/* dry scrub land and low hills */}
    <mesh position={[0, -0.03, 0]} rotation={[-Math.PI / 2, 0, 0]} material={std('scrub', {map: tex('scrubT', 512, 512, (g, W) => { g.fillStyle = '#B89A6A'; g.fillRect(0, 0, W, W); noise(g, W, W, 40000, 0.25, 51, 3);
      const r = rnd(52); for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(${90 + r() * 30},${110 + r() * 30},${60},0.6)`; g.beginPath(); g.arc(r() * W, r() * W, 3 + r() * 8, 0, TAU); g.fill(); } }, [40, 40]), roughness: 1})} receiveShadow><planeGeometry args={[600, 600]} /></mesh>
    {[[-60, -70, 26, 9], [10, -90, 34, 13], [70, -75, 24, 8], [-20, 80, 30, 10]].map(([x, z, r, h], i) => <mesh key={i} position={[x, -0.5, z]} scale={[r, h, r * 0.7]} material={std('hill' + i, {color: ['#A88A5E', '#9C845C', '#B09068', '#A08660'][i], roughness: 1, flatShading: true})} receiveShadow>
      <sphereGeometry args={[1, 18, 10, 0, TAU, 0, Math.PI / 2]} /></mesh>)}
    {Array.from({length: 18}, (_, i) => { const r = rnd(60 + i); return <mesh key={'b' + i} position={[-40 + r() * 80, 0.25, (r() > 0.5 ? 1 : -1) * (6 + r() * 14)]} scale={0.4 + r() * 0.5} material={std('bush', {color: '#6E7A44', roughness: 1, flatShading: true})} castShadow>
      <icosahedronGeometry args={[0.8, 0]} /></mesh>; })}
    {Array.from({length: 8}, (_, i) => <group key={'g' + i}><Cyl rt={0.04} h={0.8} p={[-30 + i * 8, 0.4, 4.9]} m={std('gpost', {color: '#8A8E90', metalness: 0.5})} seg={6} /></group>)}
    <RB s={[64, 0.25, 0.06]} p={[-2, 0.62, 4.95]} m={std('rail', {color: '#B4B8BA', metalness: 0.7, roughness: 0.35})} rad={0.02} />
    <CarCarrierHQ p={[carrierX, 0, 1.9]} />
    <PoliceCarHQ p={police} rotY={policeRot} flash={flash} />
  </group>
);

// ------------------------------------------------------------------ police room: evidence table under a lamp
export const PoliceRoom = () => {
  const wall = std('polWall', {map: plasterT('#AEB8B4', 7), roughness: 0.95});
  const floor = std('polFloor', {map: tex('lino', 512, 512, (g, W) => { for (let y = 0; y < W; y += 64) for (let x = 0; x < W; x += 64) { g.fillStyle = ((x + y) / 64) % 2 ? '#8C9290' : '#7A807E'; g.fillRect(x, y, 64, 64); } noise(g, W, W, 9000, 0.12, 61, 2); }, [3, 3]), roughness: 0.6});
  return <group>
    <SceneEnv bg="#1E2224" fog={null} />
    <hemisphereLight args={['#DDE8F0', '#202426', 0.35]} />
    <Room w={7} d={6} h={3.1} wall={wall} floor={floor} ceil="#C8CCC8" />
    {/* hanging lamp over the table */}
    <group position={[0, 2.4, 0]}>
      <Cyl rt={0.005} h={0.7} p={[0, 0.35, 0]} m={std('wire', {color: '#111'})} seg={6} />
      <mesh material={std('shade', {color: '#2E3A3A', metalness: 0.6, roughness: 0.4, side: THREE.DoubleSide})}><coneGeometry args={[0.38, 0.3, 24, 1, true]} /></mesh>
      <mesh position={[0, -0.1, 0]} material={emis('#FFF1D2', 3)}><sphereGeometry args={[0.07, 12, 10]} /></mesh>
    </group>
    <spotLight position={[0, 2.3, 0]} angle={0.75} penumbra={0.6} intensity={12} distance={8} color="#FFF0D4" target-position={[0, 0, 0]} castShadow />
    <pointLight position={[1.6, 1.6, 2.2]} intensity={3} distance={7} color="#C8D8E8" />
    <pointLight position={[0, 1.5, 0.4]} intensity={2.2} distance={3} color="#FFE6C8" />
    <RB s={[2.8, 0.08, 1.3]} p={[0, 0.78, 0]} m={std('mtable', {color: '#7C8286', metalness: 0.5, roughness: 0.4})} rad={0.02} />
    {[[-1.3, -0.55], [1.3, -0.55], [-1.3, 0.55], [1.3, 0.55]].map(([x, z], i) => <Cyl key={i} rt={0.03} h={0.76} p={[x, 0.38, z]} m={std('mtable', {})} seg={8} />)}
    <Cash p={[-0.2, 0.82, 0.05]} n={9} seed={11} />
    {/* evidence tag + notebook + a cap */}
    <mesh position={[0.6, 0.825, 0.3]} rotation={[-Math.PI / 2, 0, 0.3]} material={std('tag', {color: '#F2D54A'})}><planeGeometry args={[0.22, 0.12]} /></mesh>
    <RB s={[0.3, 0.02, 0.4]} p={[0.9, 0.83, -0.2]} r={[0, 0.4, 0]} m={std('nb', {color: '#22303E'})} rad={0.005} />
    {/* wall: board with photos and a string map */}
    <group position={[0, 1.8, -2.92]}>
      <RB s={[3.2, 1.6, 0.05]} m={std('cork', {color: '#B48A5A', roughness: 1})} rad={0.02} />
      {[[-1.1, 0.4], [-0.3, -0.2], [0.6, 0.45], [1.2, -0.3]].map(([x, y], i) => <mesh key={i} position={[x, y, 0.03]} rotation={[0, 0, (i - 1.5) * 0.08]} material={std('photo' + i, {color: ['#E8E2D2', '#D8E0E2', '#E2DCCC', '#DCD8D0'][i]})}><planeGeometry args={[0.5, 0.38]} /></mesh>)}
    </group>
  </group>;
};
