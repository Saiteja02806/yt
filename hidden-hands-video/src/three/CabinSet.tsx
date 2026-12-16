// @ts-nocheck
// Episode 5: the 1971 727 cabin, in METRES inside <group scale={S}> (characters in world units outside).
// Layout (m): cabin along x (nose +x), floor y = 0, centre line z = 0; inner width ~3.5 m, ceiling 2.1 m.
// Rows 1..20 from x = +12 to x = -4.3 (pitch 0.86 m); 3+3 seats: ABC at z -1.45/-0.95/-0.45 (left), aisle,
// DEF at z 0.45/0.95/1.45 (right). Cooper sits in 18E (x = -2.62, z = 0.95). Galley and jump seat behind row 20
// (x -5..-7.5); the rear bulkhead door to the aft airstair at x = -8.
import * as THREE from 'three';
import React, {useMemo, useState, useLayoutEffect, useRef} from 'react';
import {AbsoluteFill, continueRender, delayRender} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useFrame, useThree} from '@react-three/fiber';
import {Part, ToonCtx, canvasTex} from './toon3d';
import {Box, tex, rng, signTex} from './BrazilSets';
import {PROP_SCALE} from './ATMProps';
import {Briefcase} from './CooperProps';
import {Toon4, LOOKS4} from './toon4';

const S = PROP_SCALE;
export const ROW_X = (row) => 12 - (row - 1) * 0.86;
export const SEAT_Z = {A: -1.45, B: -0.95, C: -0.45, D: 0.45, E: 0.95, F: 1.45};

// ---------------- textures ----------------
const seatTex = () =>
  tex('seat1971', 256, 256, (c, w, h) => {
    c.fillStyle = '#C8642A';
    c.fillRect(0, 0, w, h);
    // 1970s plaid: brown and mustard bands
    c.fillStyle = 'rgba(110,52,24,0.55)';
    for (let x = 0; x < w; x += 64) c.fillRect(x, 0, 18, h);
    for (let y = 0; y < h; y += 64) c.fillRect(0, y, w, 18);
    c.fillStyle = 'rgba(232,180,60,0.45)';
    for (let x = 30; x < w; x += 64) c.fillRect(x, 0, 6, h);
    for (let y = 30; y < h; y += 64) c.fillRect(0, y, w, 6);
  });
const carpetTex = (rep) =>
  tex('carpet', 256, 256, (c, w, h) => {
    const r = rng(3);
    c.fillStyle = '#5A3A6E';
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) {
      c.fillStyle = r() > 0.5 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.12)';
      c.fillRect(r() * w, r() * h, 2, 2);
    }
    c.strokeStyle = 'rgba(232,180,60,0.35)';
    c.lineWidth = 3;
    for (let i = 0; i < w; i += 32) {
      c.beginPath();
      c.moveTo(i, 0);
      c.lineTo(i + 32, h);
      c.stroke();
    }
  }, rep);
const wallTex = (rep) =>
  tex('cabinwall', 256, 256, (c, w, h) => {
    c.fillStyle = '#E9DFC8';
    c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(160,140,110,0.18)';
    for (let x = 0; x < w; x += 8) c.fillRect(x, 0, 2, h);
  }, rep);
const nightWinTex = () =>
  tex('nightwin', 128, 128, (c, w, h) => {
    const gr = c.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#1A2550');
    gr.addColorStop(1, '#3A3060');
    c.fillStyle = gr;
    c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(255,210,140,0.9)';
    const r = rng(5);
    for (let i = 0; i < 9; i++) c.fillRect(r() * w, h * 0.65 + r() * h * 0.3, 2, 2);
    c.fillStyle = 'rgba(255,255,255,0.25)';
    c.fillRect(10, 8, 6, h - 20);
  });

// ---------------- pieces ----------------
// one 3-seat block (seats face +x); `side` = -1 left (ABC) or +1 right (DEF)
const SeatBlock = ({x, side, row}) => {
  const zs = side < 0 ? [SEAT_Z.A, SEAT_Z.B, SEAT_Z.C] : [SEAT_Z.D, SEAT_Z.E, SEAT_Z.F];
  const st = seatTex();
  return (
    <group position={[x, 0, 0]} userData={{solid: 'seat row ' + row}}>
      {zs.map((z, i) => (
        <group key={i} position={[0, 0, z]}>
          <Box size={[0.48, 0.14, 0.46]} position={[0.02, 0.44, 0]} color="#ffffff" map={st} line={0.008} />
          <Box size={[0.12, 0.72, 0.46]} position={[-0.24, 0.84, 0]} rotation={[0, 0, -0.08]} color="#ffffff" map={st} line={0.008} />
          {/* white headrest cover */}
          <Box size={[0.13, 0.2, 0.36]} position={[-0.27, 1.08, 0]} rotation={[0, 0, -0.08]} color="#F4F1E8" line={0.004} />
        </group>
      ))}
      {/* frame, armrests with ashtrays, the row's tray backs */}
      <Box size={[0.42, 0.3, 1.5]} position={[0.02, 0.2, side * 0.95]} color="#3A3D45" line={0.006} />
      {[0, 1, 2, 3].map((i) => (
        <group key={'a' + i} position={[0.02, 0.6, side * 0.2 + side * i * 0.5]}>
          <Box size={[0.42, 0.06, 0.06]} color="#5A4A3A" line={0.003} />
          <Box size={[0.06, 0.02, 0.05]} position={[0.12, 0.04, 0]} color="#C9CED6" line={0} />
        </group>
      ))}
      {zs.map((z, i) => (
        <Box key={'tray' + i} size={[0.02, 0.24, 0.32]} position={[-0.31, 0.78, z]} rotation={[0, 0, -0.08]} color="#B8A88C" line={0.003} />
      ))}
      {/* row number on the hat-rack edge above */}
      {row % 2 === 0 && (
        <mesh position={[0, 1.72, side * 1.12]} rotation={[0, side > 0 ? Math.PI : 0, 0]}>
          <planeGeometry args={[0.18, 0.09]} />
          <meshBasicMaterial map={signTex(String(row), '#E9DFC8', '#3A2E28', 128, 64, 52)} />
        </mesh>
      )}
    </group>
  );
};

// cabin shell: curved walls (seen from inside), floor and carpet, ceiling with light strips, open hat racks,
// window row with frames and pull-down shades, passenger service units, signs
const Shell = ({x0 = -8.2, x1 = 13.5}) => {
  const L = x1 - x0, cx = (x0 + x1) / 2;
  const g = useMemo(() => {
    const wall = new THREE.CylinderGeometry(1.95, 1.95, L, 48, 1, true, Math.PI * 0.08, Math.PI * 1.84);
    wall.rotateZ(Math.PI / 2);
    return {wall};
  }, [L]);
  const win = nightWinTex();
  const nWin = Math.floor(L / 0.52);
  return (
    <group>
      <mesh geometry={g.wall} position={[cx, 0.95, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <meshToonMaterial map={wallTex([L / 1.5, 4])} side={THREE.BackSide} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[cx, 0.005, 0]} receiveShadow>
        <planeGeometry args={[L, 3.4]} />
        <meshToonMaterial map={carpetTex([L / 1.2, 2])} />
      </mesh>
      {/* ceiling panel with two warm light strips */}
      <Box size={[L, 0.06, 1.8]} position={[cx, 2.12, 0]} color="#EFE6D2" line={0.01} />
      {[-0.55, 0.55].map((z) => (
        <Box key={z} size={[L - 0.4, 0.04, 0.14]} position={[cx, 2.08, z]} color="#FFF0C8" glow={1.1} emissive="#FFE2A0" line={0} />
      ))}
      {[-1, 1].map((sd) => (
        <group key={sd}>
          {/* open hat rack with luggage on it */}
          <Box size={[L, 0.05, 0.55]} position={[cx, 1.78, sd * 1.32]} color="#D9CDB4" line={0.012} />
          <Box size={[L, 0.16, 0.04]} position={[cx, 1.72, sd * 1.06]} color="#C9BCA2" line={0.008} />
          {Array.from({length: 14}).map((_, i) => (
            <Box key={i} size={[0.42, 0.22 + (i % 3) * 0.06, 0.36]} position={[x0 + 1 + i * 1.5 + (sd > 0 ? 0.5 : 0), 1.92, sd * 1.36]} color={['#6E3A2A', '#2F4E7A', '#3C3D44', '#8C6A2A', '#5A3A6E'][(i + (sd > 0 ? 2 : 0)) % 5]} line={0.006} />
          ))}
          {/* passenger service units under the rack: reading lights and call buttons */}
          {Array.from({length: 20}).map((_, i) => (
            <group key={'psu' + i} position={[ROW_X(i + 1), 1.68, sd * 0.95]}>
              <Box size={[0.4, 0.04, 0.5]} color="#BDB09A" line={0.004} />
              {[-0.15, 0, 0.15].map((z) => (
                <Box key={z} size={[0.06, 0.02, 0.06]} position={[0, -0.03, z]} color={(i * 3 + z * 10) % 4 < 1 ? '#FFF2C0' : '#8A8070'} glow={(i * 3 + z * 10) % 4 < 1 ? 1.2 : 0} emissive="#FFE8A0" line={0} />
              ))}
            </group>
          ))}
          {/* windows: frame, night glass, half-pulled shades */}
          {Array.from({length: nWin}).map((_, i) => {
            const x = x1 - 0.6 - i * 0.52;
            return (
              <group key={'w' + i} position={[x, 1.18, sd * 1.72]} rotation={[0, sd > 0 ? Math.PI : 0, sd * 0.18]}>
                <Box size={[0.3, 0.38, 0.03]} color="#D9CDB4" line={0.005} />
                <mesh position={[0, 0, 0.02]}>
                  <planeGeometry args={[0.22, 0.3]} />
                  <meshBasicMaterial map={win} toneMapped={false} />
                </mesh>
                {i % 4 === 1 && <Box size={[0.24, 0.13, 0.01]} position={[0, 0.09, 0.03]} color="#F4F1E8" line={0} />}
              </group>
            );
          })}
        </group>
      ))}
      {/* lit signs at the front bulkhead: FASTEN SEAT BELT / NO SMOKING */}
      <Box size={[0.08, 2.1, 3.4]} position={[x1, 1.05, 0]} color="#C9BCA2" line={0.02} />
      <Box size={[0.04, 1.9, 1.2]} position={[x1 - 0.05, 0.95, 0]} color="#7A2E2E" line={0.01} />
      {[-0.7, 0.7].map((z, i) => (
        <mesh key={z} position={[x1 - 0.1, 1.95, z]} rotation={[0, -Math.PI / 2, 0]}>
          <planeGeometry args={[0.5, 0.14]} />
          <meshBasicMaterial map={signTex(i ? 'NO SMOKING' : 'FASTEN SEAT BELT', '#2A2A30', '#FFD27A', 512, 128, 56)} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
};

// rear galley, jump seat, and the bulkhead door that leads down to the aft airstair
const Galley = () => (
  <group>
    <Box size={[0.08, 2.1, 1.2]} position={[-5.0, 1.05, -1.1]} color="#C9BCA2" line={0.015} />
    <Box size={[2.2, 1.0, 0.7]} position={[-6.2, 0.5, -1.25]} color="#B9BFC8" line={0.015} />
    <Box size={[2.2, 0.8, 0.5]} position={[-6.2, 1.6, -1.35]} color="#C9CED6" line={0.015} />
    {[0, 1, 2, 3].map((i) => (
      <Box key={i} size={[0.42, 0.34, 0.02]} position={[-7.0 + i * 0.52, 0.55, -0.89]} color="#9AA2AC" line={0.005} />
    ))}
    <Box size={[0.4, 0.04, 0.4]} position={[-5.9, 1.02, -1.0]} color="#E9E3D3" line={0.004} />
    <mesh position={[-5.75, 1.1, -1.0]}>
      <cylinderGeometry args={[0.07, 0.06, 0.14, 12]} />
      <meshToonMaterial color="#E8C33A" />
    </mesh>
    {/* bar cart with bottles and glasses */}
    <group position={[-5.6, 0, 0.9]}>
      <Box size={[0.6, 0.85, 0.4]} position={[0, 0.45, 0]} color="#B9BFC8" line={0.01} />
      {[-0.18, -0.06, 0.06, 0.18].map((x, i) => (
        <mesh key={x} position={[x, 1.0, 0]}>
          <cylinderGeometry args={[0.035, 0.04, 0.22, 10]} />
          <meshToonMaterial color={['#6E3A1E', '#2F7A4A', '#C9A24A', '#8A2A2A'][i]} />
        </mesh>
      ))}
    </group>
    {/* fold-down jump seat on the bulkhead */}
    <Box size={[0.1, 0.5, 0.45]} position={[-7.3, 0.9, 0.9]} color="#3A3D45" line={0.006} />
    <Box size={[0.42, 0.06, 0.45]} position={[-7.1, 0.55, 0.9]} color="#3A3D45" line={0.006} />
    {/* rear bulkhead and the door to the aft stairs */}
    <Box size={[0.08, 2.1, 3.4]} position={[-8.1, 1.05, 0]} color="#C9BCA2" line={0.02} />
    <Box size={[0.06, 1.85, 0.8]} position={[-8.05, 0.93, 0]} color="#8A929C" line={0.012} />
    <Box size={[0.04, 0.06, 0.2]} position={[-8.0, 0.95, 0.25]} color="#E8ECF0" line={0} />
    <mesh position={[-8.0, 1.95, 0]} rotation={[0, Math.PI / 2, 0]}>
      <planeGeometry args={[0.7, 0.14]} />
      <meshBasicMaterial map={signTex('EXIT', '#8A1E1E', '#FFFFFF', 256, 64, 48)} toneMapped={false} />
    </mesh>
  </group>
);

export const CabinSet = ({children = null, extra = null, glow = 1, skip = []}) => (
  <group>
    <color attach="background" args={['#0E1430']} />
    <hemisphereLight args={['#FFE8C8', '#3A2E40', 0.55]} />
    <group scale={S}>
      <Shell />
      {Array.from({length: 20}).map((_, i) =>
        [-1, 1].map((sd) => (skip.includes(i + 1 + '_' + sd) ? null : <SeatBlock key={i + '_' + sd} x={ROW_X(i + 1)} side={sd} row={i + 1} />))
      )}
      <Galley />
      {extra}
    </group>
    {/* warm cabin practicals (world units) down the ceiling, a cooler glow from the windows */}
    {[10, 5, 0, -5].map((x) => (
      <pointLight key={x} position={[x * S, 2.0 * S, 0]} color="#FFDDA0" intensity={34 * glow} distance={22} decay={1.4} />
    ))}
    <pointLight position={[-6.2 * S, 1.9 * S, 0]} color="#FFF0D0" intensity={22 * glow} distance={14} decay={1.4} />
    {[-1, 1].map((sd) => (
      <pointLight key={sd} position={[2 * S, 1.2 * S, sd * 1.4 * S]} color="#6A80D0" intensity={10} distance={30} decay={1.5} />
    ))}
    {children}
  </group>
);

// ---------------- review stills ----------------
const Gate = () => {
  const [h] = useState(() => delayRender('cabin draw'));
  const n = useRef(0);
  useFrame(() => {
    n.current += 1;
    if (n.current === 4) continueRender(h);
  });
  return null;
};
const Cam = ({pos, tgt, fov}) => {
  const {camera} = useThree();
  useLayoutEffect(() => {
    camera.position.set(...pos.map((v) => v * S));
    camera.fov = fov;
    camera.near = 0.3;
    camera.far = 500;
    camera.lookAt(...tgt.map((v) => v * S));
    camera.updateProjectionMatrix();
  });
  return null;
};
const CAB_VIEWS = {
  aisle: {pos: [10.5, 1.55, 0.05], tgt: [-6, 1.05, 0.15], fov: 52},
  cooper: {pos: [-0.95, 1.5, -0.05], tgt: [-2.7, 1.25, 0.95], fov: 46},
  galley: {pos: [-4.85, 1.75, 1.05], tgt: [-7.6, 1.1, -0.5], fov: 58},
  window: {pos: [-3.05, 1.25, 1.05], tgt: [-3.0, 1.18, 1.75], fov: 56},
};
const SITTERS = ['dealer', 'neighbour', 'recruiter', 'engineerA', 'engineerC', 'fakeboss', 'owner', 'judge', 'fbi', 'pilot'];
export const SetCabin = ({view = 'aisle'}) => {
  const seats = useMemo(() => {
    const r = rng(12);
    const out = [];
    for (let row = 2; row <= 20; row++)
      for (const L of ['A', 'C', 'D', 'F']) if (r() < 0.38 && !(row >= 15 && row <= 20 && 'DF'.includes(L)) && !(row >= 15 && row <= 17 && 'C'.includes(L)) && row !== 18) out.push([row, L, SITTERS[Math.floor(r() * SITTERS.length)]]);
    return out;
  }, []);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <ThreeCanvas width={1080} height={1920} shadows gl={{antialias: true, preserveDrawingBuffer: true}} dpr={1.5}>
        <Gate />
        <Cam {...CAB_VIEWS[view]} />
        <ToonCtx.Provider value={true}>
          <CabinSet>
            {seats.map(([row, L, look], i) => (
              <Toon4 key={i} look={LOOKS4[look]} expr={i % 4 ? 'neutral' : 'happy'} seated position={[(ROW_X(row) - 0.05) * S, 0, SEAT_Z[L] * S]} rotation={[0, Math.PI / 2, 0]} scale={0.92} t={i * 13} />
            ))}
            {/* Cooper in 18E with his briefcase on his lap and a drink; the attendant in the aisle */}
            <Toon4 look={LOOKS4.cooper} expr="neutral" seated position={[(ROW_X(18) - 0.05) * S, 0, SEAT_Z.E * S]} rotation={[0, Math.PI / 2, 0]} scale={0.92} armR="desk" armL="desk" t={5} />
            <group scale={S} position={[(ROW_X(18) + 0.25) * S, 0.62 * S, SEAT_Z.E * S]} rotation={[0, Math.PI / 2, 0]}>
              <Briefcase />
            </group>
            <Toon4 look={LOOKS4.attendant} expr="neutral" position={[(ROW_X(19) - 0.1) * S, 0, 0.05 * S]} rotation={[0, 1.1, 0]} armR="hold" t={9} />
          </CabinSet>
        </ToonCtx.Provider>
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
