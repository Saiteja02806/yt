// @ts-nocheck
// 1971 727 economy seat rows, rebuilt to skill hidden-hands-asset-design (17 Nov 2026). PROTOTYPE for LookLab.
// Same footprint as CabinSet's SeatBlock (metres; rows along x, passengers face +x; cushion top 0.51 m), so the
// Episode 5 passengers and Cooper sit in them unchanged. CabinSet is told to skip these rows.
//
// Asset spec (signature features -> parts -> material -> value)
//   seat (x3 per block): rounded cushion with a front roll | 1971 plaid at real scale (one repeat ~15 cm), fabric
//     sheen, mid value | tapered back with a rounded top | cream linen headrest cover, NOT white (#DCD3BF)
//   back of each seat: stowed tray with a latch (tan plastic), seat pocket with a magazine and a sick bag
//   armrests (x4): dark brown plastic, rounded | chrome-grey ashtray lid with a hinge and a dark slot, mid value
//     (the plain white boxes in CabinSet read as "a white thing" next to Cooper's face; user, 17 Nov 2026)
//   frame: brushed-metal cross tube and two legs with feet on a floor track, so the floor shows under the seats
//   seat belts on empty seats: two fabric straps with a chrome buckle
//   row number on the hat-rack edge (as CabinSet)
import * as THREE from 'three';
import React from 'react';
import {canvasTex} from './toon3d';
import {signTex} from './BrazilSets';
import {SEAT_Z} from './CabinSet';
import {M, RBox, canvasLabel} from './materials4';

// ---------- textures ----------
let _plaid = null;
const plaid = () => {
  if (_plaid) return _plaid;
  // one repeat = 256 px = ~15 cm of fabric; muted 1971 rust, brown and mustard (less saturated than CabinSet's)
  _plaid = canvasTex(256, 256, (c, w, h) => {
    c.fillStyle = '#A65530';
    c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(78,38,20,0.55)';
    c.fillRect(0, 0, 70, h);
    c.fillRect(0, 0, w, 70);
    c.fillStyle = 'rgba(78,38,20,0.3)';
    c.fillRect(150, 0, 22, h);
    c.fillRect(0, 150, w, 22);
    c.fillStyle = 'rgba(214,164,70,0.55)';
    c.fillRect(100, 0, 7, h);
    c.fillRect(0, 100, w, 7);
    c.fillStyle = 'rgba(240,226,200,0.18)';
    c.fillRect(210, 0, 3, h);
    c.fillRect(0, 210, w, 3);
    // weave ticks
    for (let y = 0; y < h; y += 3)
      for (let x = (y / 3) % 2; x < w; x += 3) {
        c.fillStyle = 'rgba(0,0,0,0.07)';
        c.fillRect(x, y, 1, 1);
      }
  });
  _plaid.wrapS = _plaid.wrapT = THREE.RepeatWrapping;
  _plaid.repeat.set(3, 3); // a 0.46 m face shows ~3 repeats
  return _plaid;
};

// ---------- parts ----------
const fab = () => M.fabric('#FFFFFF', plaid());
const linen = () => M.fabric('#DCD3BF');
const darkFab = () => M.fabric('#5A3422');
const armPl = () => M.plastic('#4A3A2E');
const trayPl = () => M.plastic('#BBA98A');
const metal = () => M.brushed('#9AA0A8');
const lidMetal = () => M.brushed('#6E737A');
const slot = () => M.rubber();

const Seat = ({belt = false, tray = true}) => (
  <group>
    {/* cushion + front roll */}
    <RBox size={[0.46, 0.13, 0.44]} radius={0.045} material={fab()} position={[0.02, 0.445, 0]} />
    <mesh material={fab()} position={[0.24, 0.43, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[0.06, 0.06, 0.42, 20]} />
    </mesh>
    {/* back, pivoting at the cushion's rear edge, reclined 0.08 */}
    <group position={[-0.24, 0.5, 0]} rotation={[0, 0, -0.08]}>
      <RBox size={[0.12, 0.66, 0.44]} radius={0.045} material={fab()} position={[0, 0.33, 0]} />
      <mesh material={fab()} position={[0, 0.66, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.06, 0.06, 0.42, 20]} />
      </mesh>
      {/* linen headrest cover over the top, both faces */}
      <RBox size={[0.135, 0.2, 0.34]} radius={0.03} material={linen()} position={[0.004, 0.6, 0]} />
      {/* rear: stowed tray with latch, seat pocket with magazine + sick bag */}
      {tray && (
        <group position={[-0.066, 0.42, 0]}>
          <RBox size={[0.018, 0.22, 0.3]} radius={0.006} material={trayPl()} />
          <RBox size={[0.012, 0.025, 0.04]} radius={0.004} material={metal()} position={[-0.012, 0.1, 0]} />
        </group>
      )}
      <group position={[-0.066, 0.13, 0]}>
        <RBox size={[0.02, 0.18, 0.36]} radius={0.008} material={darkFab()} />
        <RBox size={[0.006, 0.17, 0.14]} radius={0.002} material={M.paper(canvasLabel('SKYWAYS', '#2E5C8A', '#F4EFE2'))} position={[-0.008, 0.05, -0.08]} />
        <RBox size={[0.006, 0.12, 0.09]} radius={0.002} material={M.paper(null, '#EDE6D2')} position={[-0.009, 0.035, 0.09]} />
      </group>
    </group>
    {belt && (
      <group position={[0.06, 0.515, 0]}>
        {/* webbing straps from each side meeting at the buckle in the middle of the cushion */}
        <RBox size={[0.035, 0.005, 0.17]} radius={0.002} material={M.fabric('#4C4F57')} position={[0.02, 0, -0.1]} rotation={[0, 0.25, 0]} />
        <RBox size={[0.035, 0.005, 0.17]} radius={0.002} material={M.fabric('#4C4F57')} position={[0.02, 0, 0.1]} rotation={[0, -0.25, 0]} />
        <RBox size={[0.045, 0.01, 0.06]} radius={0.004} material={M.brushed('#8C9198')} position={[0.04, 0.003, 0.0]} />
      </group>
    )}
  </group>
);

const Armrest = () => (
  <group>
    <RBox size={[0.4, 0.06, 0.06]} radius={0.022} material={armPl()} />
    {/* ashtray: lid flush in the armrest top, hinge at the back, dark slot at the front */}
    <RBox size={[0.07, 0.008, 0.044]} radius={0.003} material={lidMetal()} position={[0.12, 0.031, 0]} />
    <mesh material={metal()} position={[0.085, 0.033, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[0.004, 0.004, 0.044, 8]} />
    </mesh>
    <RBox size={[0.012, 0.004, 0.03]} radius={0.0015} material={slot()} position={[0.148, 0.036, 0]} />
  </group>
);

const Frame = ({side}) => (
  <group>
    <mesh material={metal()} position={[0.02, 0.33, side * 0.95]} rotation={[Math.PI / 2, 0, 0]} castShadow>
      <cylinderGeometry args={[0.02, 0.02, 1.42, 12]} />
    </mesh>
    {[0.55, 1.35].map((z) => (
      <group key={z} position={[0.02, 0, side * z]}>
        <RBox size={[0.04, 0.32, 0.04]} radius={0.008} material={metal()} position={[0, 0.17, 0]} />
        <RBox size={[0.34, 0.025, 0.05]} radius={0.008} material={metal()} position={[0, 0.015, 0]} />
      </group>
    ))}
    <RBox size={[0.42, 0.04, 1.44]} radius={0.01} material={darkFab()} position={[0.02, 0.36, side * 0.95]} />
  </group>
);

// one 3-seat block. side -1 = ABC (left), +1 = DEF (right). trayDown: seat letters whose stowed tray is folded down
// (drawn by the scene instead). belts: empty seats that show a belt.
export const SeatBlock4 = ({x, side, row, trayDown = [], belts = []}) => {
  const L = side < 0 ? ['A', 'B', 'C'] : ['D', 'E', 'F'];
  return (
    <group position={[x, 0, 0]} userData={{solid: 'seat row ' + row}}>
      <Frame side={side} />
      {L.map((l) => (
        <group key={l} position={[0, 0, SEAT_Z[l]]}>
          <Seat tray={!trayDown.includes(l)} belt={belts.includes(l)} />
        </group>
      ))}
      {[0, 1, 2, 3].map((i) => (
        <group key={i} position={[0.02, 0.6, side * 0.2 + side * i * 0.5]}>
          <Armrest />
        </group>
      ))}
      {row % 2 === 0 && (
        <mesh position={[0, 1.72, side * 1.12]} rotation={[0, side > 0 ? Math.PI : 0, 0]}>
          <planeGeometry args={[0.18, 0.09]} />
          <meshBasicMaterial map={signTex(String(row), '#E9DFC8', '#3A2E28', 128, 64, 52)} />
        </mesh>
      )}
    </group>
  );
};
