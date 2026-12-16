// @ts-nocheck
// Episode 4 Short (9:16): "Three thieves stole an entire ATM. And didn't get a single dollar."
// Shot plan: episode-04-atm/ep04-assets-and-shots.md (each shot starts on its cue word, from ep04-captions.json).
// One world (ATMSets StreetSet), modelled in METRES; characters stand in world units (1 m = S units).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {makeShort} from './ShortEngine';
import {StreetSet, ATM_SPOT} from './ATMSets';
import {Cadillac, ATM, PROP_SCALE, Flashlight, Crowbar, TapeMeasure} from './ATMProps';
import {Toon4, LOOKS4} from './toon4';
import {Box, signTex} from './BrazilSets';
import {canvasTex} from './toon3d';
import CAPTIONS from './atm_captions.json';

const S = PROP_SCALE;
const c01 = (x) => Math.max(0, Math.min(1, x));
const sm = (x) => x * x * (3 - 2 * x);
const lerp = (a, b, k) => a + (b - a) * k;
const L3 = (A, B, k) => A.map((v, i) => lerp(v, B[i], k));
const face = (dx, dz) => Math.atan2(dx, dz); // Toon4 faces +z; rotation y that faces direction (dx, dz)
// camera key in METRES -> world units
const K = (u, p, t, fov) => [u, p.map((v) => v * S), t.map((v) => v * S), fov];

// ---------- extra props for this episode ----------
const napkinTex = (kind) =>
  canvasTex(256, 200, (c, w, h) => {
    c.fillStyle = '#F7F3E8';
    c.fillRect(0, 0, w, h);
    c.strokeStyle = '#2B2B33';
    c.lineWidth = 6;
    c.lineCap = 'round';
    // stick ATM
    c.strokeRect(24, 60, 46, 80);
    c.font = 'bold 22px Arial';
    c.fillStyle = '#2B2B33';
    c.fillText('ATM', 24, 52);
    // arrow
    c.beginPath();
    c.moveTo(84, 100);
    c.lineTo(150, 100);
    c.moveTo(136, 86);
    c.lineTo(150, 100);
    c.lineTo(136, 114);
    c.stroke();
    if (kind === 'car') {
      c.strokeRect(160, 92, 80, 34);
      c.strokeRect(176, 72, 44, 22);
      c.beginPath();
      c.arc(178, 130, 8, 0, Math.PI * 2);
      c.arc(224, 130, 8, 0, Math.PI * 2);
      c.stroke();
    } else {
      c.strokeRect(170, 92, 60, 50);
      c.beginPath();
      c.moveTo(162, 94);
      c.lineTo(200, 60);
      c.lineTo(238, 94);
      c.stroke();
      c.fillStyle = '#C8323A';
      c.font = 'bold 30px Arial';
      c.fillText('$$$', 172, 186);
    }
  });
const Napkin = ({kind = 'car'}) => {
  const t = useMemo(() => napkinTex(kind), [kind]);
  return (
    <mesh position={[0, 0.12, 0.18]} rotation={[-0.25, 0, 0]}>
      <planeGeometry args={[0.62, 0.48]} />
      <meshBasicMaterial map={t} side={THREE.DoubleSide} />
    </mesh>
  );
};

// 2002-style Chicago patrol car: white sedan, blue-and-white checker band, red/blue light bar
const checkerBand = () =>
  canvasTex(1024, 64, (c, w, h) => {
    for (let i = 0; i < 64; i++)
      for (let j = 0; j < 2; j++) {
        c.fillStyle = (i + j) % 2 ? '#F4F1E8' : '#1E3A7A';
        c.fillRect(i * 16, j * 32, 16, 32);
      }
  });
const PoliceCar = ({position, rotation, flash = 0, spin = 0}) => {
  const band = useMemo(checkerBand, []);
  const word = useMemo(() => signTex('POLICE', '#F4F1E8', '#1E3A7A', 512, 120, 90), []);
  const red = flash % 2 === 0;
  return (
    <group position={position} rotation={rotation}>
      <Cadillac color="#F1F1EE" vinyl={false} lights={1} spin={spin} />
      {[1, -1].map((s) => (
        <group key={s}>
          <mesh position={[0, 0.5, s * 1.04]} rotation={[0, s > 0 ? 0 : Math.PI, 0]}>
            <planeGeometry args={[5.0, 0.14]} />
            <meshBasicMaterial map={band} />
          </mesh>
          <mesh position={[0.2, 0.78, s * 1.04]} rotation={[0, s > 0 ? 0 : Math.PI, 0]}>
            <planeGeometry args={[1.4, 0.3]} />
            <meshBasicMaterial map={word} />
          </mesh>
        </group>
      ))}
      <Box size={[0.4, 0.14, 1.3]} position={[-0.3, 1.58, 0]} color="#22252C" line={0.01} />
      <Box size={[0.36, 0.12, 0.6]} position={[-0.3, 1.66, 0.33]} color={red ? '#FF3030' : '#5A1010'} glow={red ? 2.5 : 0.2} emissive="#FF2020" line={0} />
      <Box size={[0.36, 0.12, 0.6]} position={[-0.3, 1.66, -0.33]} color={!red ? '#3070FF' : '#10205A'} glow={!red ? 2.5 : 0.2} emissive="#2060FF" line={0} />
    </group>
  );
};

// ---------- one scene renders every shot from a state object ----------
// person: {look, x, z, y?, rot, expr, armR, armL, walk, lean, head:[x,y,z], prop, aim, hide}
const Person = ({p, t}) => {
  if (!p || p.hide) return null;
  const prop =
    p.prop === 'crowbar' ? <Crowbar rotation={p.propRot || [0.2, 0, -0.5]} /> :
    p.prop === 'flash' ? <Flashlight aim={p.aim ? p.aim.map((v) => v * S) : null} rotation={[0, 0, 0]} power={45} /> :
    p.prop === 'tape' ? <TapeMeasure rotation={[0, -0.6, 0]} out={0.2} /> :
    p.prop === 'napkin' ? <Napkin kind={p.napkin || 'car'} /> : null;
  return (
    <Toon4
      look={LOOKS4[p.look]}
      expr={p.expr || 'neutral'}
      armR={p.armR || 'down'}
      armL={p.armL || 'down'}
      position={[p.x * S, (p.y ?? 0.02) * S, p.z * S]}
      rotation={[0, p.rot || 0, 0]}
      walk={p.walk ?? null}
      lean={p.lean || 0}
      headTurn={p.head || [0, 0, 0]}
      t={t + (p.seed || 0)}
      propR={prop}
    />
  );
};
const ATMScene = ({f, dur, people = [], atm = null, cad = {}, police = null, dawn = false, redblue = false, extra = null}) => {
  const flash = Math.floor(f / 6);
  return (
    <StreetSet
      dawn={dawn}
      atmIn={null}
      cadillac={cad === null ? null : {...cad}}
      cadPos={cad && cad.pos ? cad.pos : [2.6, 0, 1.25]}
      extra={
        <>
          {atm && (
            <group position={atm.pos} rotation={atm.rot || [0, 0, 0]}>
              {/* tilt: tips the machine about its own base, forward (+) or back (-) */}
              <group rotation={[atm.tilt || 0, 0, 0]}>
                <ATM bolts={atm.bolts || [0, 0, 0, 0]} door={atm.door || 0} cord={atm.cord !== false} />
              </group>
            </group>
          )}
          {police && <PoliceCar position={police.pos} rotation={police.rot || [0, 0, 0]} flash={police.flash ? flash : 1} spin={police.spin || 0} />}
          {extra}
        </>
      }
    >
      {people.map((p, i) => (
        <Person key={i} p={p} t={f} />
      ))}
      {redblue && (
        <>
          <pointLight position={[3 * S, 2.2 * S, 5.6 * S]} color={flash % 2 ? '#3A78FF' : '#FF3A3A'} intensity={110} distance={60} decay={1.5} />
        </>
      )}
    </StreetSet>
  );
};

// ---------- the cast's standard places ----------
const AX = ATM_SPOT.x, AZ = ATM_SPOT.z; // ATM inside (faces +x)
const atmHome = (extra = {}) => ({pos: [AX, 0.02, AZ], rot: [0, ATM_SPOT.rotY, 0], ...extra});
const CAR = [2.6, 0, 1.25]; // hero Cadillac at the curb, facing +x; its rear-left door opens onto the sidewalk
// lying on its BACK (screen up) in the back seat: only ~0.7 m tall that way, so it stays under the roof
// (on its side it was ~0.95 m and poked through the roof); the top end sticks out of the sidewalk-side door
const IN_CAR = {pos: [CAR[0] - 0.68, 0.86, CAR[2] - 0.05], rot: [-Math.PI / 2 + 0.06, 0, 0.03]};
const SIDE = [-1.7, 0.16, -1.3]; // the ATM standing on the sidewalk afterwards (west of the car, clear of it)
const ATM_AIM = [AX + 0.3, 1.4, AZ];

// inside: the ATM at A = (-4.6, -9.6) facing +x; the cameras stand in the free aisle (x -1..1, z -5.5..-6.5)
const leaderIn = (o = {}) => ({look: 'leader', x: -3.3, z: -10.7, rot: face(-1.3, 1.1), expr: 'smug', armR: 'hold', armL: 'hips', prop: 'crowbar', seed: 3, ...o});
const muscleIn = (o = {}) => ({look: 'muscle', x: -4.3, z: -7.9, rot: face(-0.3, -1.7), expr: 'neutral', seed: 20, ...o});
const lookoutIn = (o = {}) => ({look: 'lookout', x: -2.2, z: -8.4, rot: face(-2.4, -1.2), expr: 'worried', armR: 'hold', prop: 'flash', aim: ATM_AIM, seed: 40, ...o});

// sidewalk positions by the car
const SW = {L: [-3.8, -1.3], M: [-2.6, -1.9], O: [-5.0, -1.9]}; // planning spot: sidewalk in front of the laundromat
const onWalk = (o) => ({y: 0.16, ...o});

const CFG = [
  /* 1 Three thieves stole */ {
    p: (u) => ({people: [leaderIn({expr: 'happy'}), muscleIn({expr: 'happy'}), lookoutIn({expr: 'happy'})], atm: atmHome(), cad: null}),
    cam: [K(0, [-0.6, 0.8, -6.0], [-4.0, 1.5, -9.4], 50), K(1, [-1.0, 0.8, -6.4], [-4.0, 1.5, -9.4], 46)],
  },
  /* 2 an entire ATM. */ {
    p: (u) => {
      const tip = sm(c01(u * 1.4));
      return {
        people: [leaderIn({expr: 'happy', armR: 'up', armL: 'up', prop: null}), {look: 'muscle', x: AX + 1.15, z: AZ, rot: face(-1, 0), expr: 'strain', armR: 'up', armL: 'up', lean: -0.15 * tip, seed: 20}, lookoutIn({expr: 'shocked'})],
        atm: atmHome({bolts: [1, 1, 1, 1], tilt: 0.55 * tip}),
        cad: null,
        extra: null,
        _tip: tip,
      };
    },
    cam: [K(0, [-1.6, 0.45, -6.4], [-4.0, 1.6, -9.5], 52), K(1, [-1.8, 0.5, -6.7], [-4.0, 1.7, -9.5], 50)],
  },
  /* 3 And didn't get a single dollar. */ {
    p: () => ({people: [], atm: atmHome(), cad: null, extra: <spotLight position={[-2.6, 1.6, -8.8]} target-position={[-4.25, 0.93, -9.6]} color="#FFE6A0" intensity={40} distance={8} angle={0.5} penumbra={0.6} decay={1.2} />}),
    cam: [K(0, [-2.5, 1.5, -8.6], [-4.4, 1.0, -9.6], 42), K(1, [-2.9, 1.25, -8.95], [-4.3, 0.93, -9.6], 36)],
    cut: true,
  },
  /* 4 Their plan? */ {
    p: () => ({
      people: [onWalk({look: 'leader', x: SW.L[0], z: SW.L[1], rot: face(0, 1), expr: 'smug', armR: 'hold', armL: 'hips', prop: 'napkin', napkin: 'car', seed: 3}), onWalk({look: 'muscle', x: SW.M[0], z: SW.M[1], rot: face(-0.8, 0.6), expr: 'neutral', seed: 20}), onWalk({look: 'lookout', x: SW.O[0], z: SW.O[1], rot: face(0.8, 0.6), expr: 'worried', seed: 40})],
      atm: null,
      cad: {},
    }),
    cam: [K(0, [-3.6, 1.9, 3.2], [-3.8, 1.6, -1.3], 40), K(1, [-3.6, 1.9, 2.5], [-3.8, 1.6, -1.3], 38)],
    cut: true,
  },
  /* 5 Why break an ATM open, */ {
    p: (u) => ({
      people: [onWalk({look: 'leader', x: SW.L[0], z: SW.L[1], rot: face(0, 1), expr: 'neutral', armL: 'hips', head: [0, 0.35 * Math.sin(u * 14), 0], seed: 3}), onWalk({look: 'muscle', x: SW.M[0], z: SW.M[1], rot: face(-0.8, 0.6), expr: 'neutral', seed: 20}), onWalk({look: 'lookout', x: SW.O[0], z: SW.O[1], rot: face(0.8, 0.6), expr: 'happy', armR: Math.sin(u * 18) > 0 ? 'up' : 'hold', seed: 40})],
      atm: null,
      cad: {},
    }),
    cam: [K(0, [-4.3, 1.8, 3.8], [-4.3, 1.4, -1.6], 46), K(1, [-4.2, 1.8, 3.4], [-4.3, 1.4, -1.6], 44)],
  },
  /* 6 when you can take the whole thing home? */ {
    p: () => ({
      people: [onWalk({look: 'leader', x: SW.L[0], z: SW.L[1], rot: face(0, 1), expr: 'smug', armR: 'present', armL: 'present', seed: 3}), onWalk({look: 'muscle', x: SW.M[0], z: SW.M[1], rot: face(-0.8, 0.6), expr: 'happy', seed: 20}), onWalk({look: 'lookout', x: SW.O[0], z: SW.O[1], rot: face(0.8, 0.6), expr: 'happy', seed: 40})],
      atm: null,
      cad: {},
    }),
    cam: [K(0, [-3.7, 1.95, 2.6], [-3.8, 1.75, -1.3], 38), K(1, [-3.75, 1.95, 1.4], [-3.8, 1.8, -1.3], 34)],
  },
  /* 7 So they break into a closed restaurant in Chicago. */ {
    p: (u) => ({
      people: [
        onWalk({look: 'leader', x: 0.1, z: -2.35, rot: face(0, -1), expr: 'strain', armR: 'hold', armL: 'hold', prop: 'crowbar', propRot: [1.2, 0, 0], lean: 0.12 + 0.05 * Math.sin(u * 30), seed: 3}),
        onWalk({look: 'muscle', x: 1.2, z: -1.7, rot: face(-0.5, -1), expr: 'neutral', seed: 20}),
        onWalk({look: 'lookout', x: -1.4, z: -1.4, rot: face(-1, 0.6), expr: 'worried', head: [0, 0.6 * Math.sin(u * 6), 0], seed: 40}),
      ],
      atm: null,
      cad: {},
    }),
    cam: [K(0, [-4, 16, 16], [0, 9, -3], 52), K(0.55, [-3.6, 4.6, 8.0], [-0.3, 2.2, -3], 50), K(1, [-3.2, 2.4, 6.0], [-0.2, 1.5, -3], 50)],
    cut: true,
  },
  /* 8 The ATM is bolted to the floor. */ {
    p: () => ({people: [], atm: atmHome(), cad: {}}),
    cam: [K(0, [-3.3, 0.55, -8.5], [-4.25, 0.05, -9.35], 48), K(1, [-3.5, 0.45, -8.75], [-4.25, 0.05, -9.35], 44)],
    cut: true,
  },
  /* 9 They pull. They rock it. They pull again... */ {
    p: (u, f) => {
      const rock = 0.07 * Math.sin(f * 0.45);
      const pull = Math.sin(f * 0.45);
      return {
        people: [
          {look: 'leader', x: AX + 0.75, z: AZ - 0.85, rot: face(-0.5, 1), expr: 'strain', armR: 'hold', armL: 'hold', lean: -0.18 * pull, seed: 3},
          {look: 'muscle', x: AX + 1.0, z: AZ - 0.6, rot: face(-1, 0.4), expr: 'strain', armR: 'hold', armL: 'hold', lean: -0.2 * pull, seed: 20},
          {look: 'lookout', x: -2.2, z: -8.4, rot: face(-2.4, -1.2), expr: 'worried', armR: 'hold', prop: 'flash', aim: ATM_AIM, seed: 40},
        ],
        atm: atmHome({tilt: rock}),
        cad: {},
      };
    },
    cam: [K(0, [-1.4, 2.3, -5.6], [-4.2, 1.2, -9.6], 50), K(1, [-1.6, 2.3, -5.9], [-4.2, 1.2, -9.6], 48)],
    cut: true,
  },
  /* 10 until the bolts finally come loose. */ {
    p: (u) => {
      const b = [0, 1, 2, 3].map((i) => sm(c01(u * 5 - i * 0.7)));
      const fall = sm(c01((u - 0.62) / 0.25));
      return {
        people: [
          {look: 'leader', x: AX + 1.05 + fall * 0.5, z: AZ + 0.55, rot: face(-1, -0.4), expr: fall > 0.3 ? 'shocked' : 'strain', armR: fall > 0.3 ? 'up' : 'hold', armL: fall > 0.3 ? 'up' : 'hold', lean: -0.35 * fall, seed: 3},
          {look: 'muscle', x: AX + 1.0 + fall * 0.6, z: AZ - 0.6, rot: face(-1, 0.4), expr: fall > 0.3 ? 'shocked' : 'strain', armR: 'hold', armL: 'hold', lean: -0.4 * fall, seed: 20},
          {look: 'lookout', x: -2.2, z: -8.4, rot: face(-2.4, -1.2), expr: 'shocked', armR: 'hold', prop: 'flash', aim: ATM_AIM, seed: 40},
        ],
        atm: atmHome({bolts: b, tilt: 0.14 * fall}),
        cad: {},
      };
    },
    cam: [K(0, [-3.3, 0.55, -8.5], [-4.25, 0.08, -9.35], 48), K(0.5, [-2.3, 1.1, -7.4], [-4.2, 0.7, -9.5], 50), K(1, [-0.9, 1.9, -6.0], [-3.9, 1.2, -9.4], 50)],
  },
  /* 11 They drag the heavy machine out the door, */ {
    p: (u, f) => {
      const P = [[AX + 0.3, AZ], [-4.0, -6.2], [-1.4, -5.7], [-0.4, -3.9]];
      const t = sm(u) * 3, i = Math.min(2, Math.floor(t)), k = t - i;
      const ax = lerp(P[i][0], P[i + 1][0], k), az = lerp(P[i][1], P[i + 1][1], k);
      const dir = face(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]);
      return {
        people: [
          {look: 'muscle', x: ax + Math.sin(dir) * 0.95, z: az + Math.cos(dir) * 0.95, rot: dir + Math.PI, expr: 'strain', armR: 'hold', armL: 'hold', walk: f * 0.3, lean: -0.15, seed: 20},
          {look: 'leader', x: ax - Math.sin(dir) * 0.95, z: az - Math.cos(dir) * 0.95, rot: dir, expr: 'strain', armR: 'hold', armL: 'hold', walk: f * 0.3, lean: 0.2, seed: 3},
          {look: 'lookout', x: ax - Math.sin(dir) * 1.9 + Math.cos(dir) * 0.6, z: az - Math.cos(dir) * 1.9 - Math.sin(dir) * 0.6, rot: dir, expr: 'worried', armR: 'hold', walk: f * 0.3, prop: 'flash', aim: [ax, 1.0, az], seed: 40},
        ],
        atm: {pos: [ax, 0.02, az], rot: [0, dir, 0], tilt: -0.35, bolts: [1, 1, 1, 1]},
        cad: {},
      };
    },
    cam: [K(0, [2.6, 2.7, -4.4], [-3.4, 1.0, -7.4], 56), K(1, [2.6, 2.7, -4.4], [-0.9, 1.0, -4.8], 56)],
    cut: true,
  },
  /* 12 all the way to their getaway car. */ {
    p: (u, f) => {
      const k = sm(u);
      const ax = lerp(-0.2, 1.9, k), az = lerp(-2.6, -1.1, k);
      return {
        people: [
          onWalk({look: 'muscle', x: ax + 0.9, z: az + 0.4, rot: face(-1, -0.3), expr: 'strain', armR: 'hold', armL: 'hold', walk: f * 0.3, lean: -0.15, seed: 20}),
          onWalk({look: 'leader', x: ax - 0.9, z: az - 0.4, rot: face(1, 0.3), expr: 'strain', armR: 'hold', armL: 'hold', walk: f * 0.3, lean: 0.2, seed: 3}),
          onWalk({look: 'lookout', x: ax - 1.6, z: az + 0.6, rot: face(1, 0.2), expr: 'worried', walk: f * 0.3, head: [0, 0.5 * Math.sin(f * 0.08), 0], seed: 40}),
        ],
        atm: {pos: [ax, 0.18, az], rot: [0, face(1, 0.9), 0], tilt: -0.35, bolts: [1, 1, 1, 1]},
        cad: {},
      };
    },
    cam: [K(0, [4.4, 0.75, -2.3], [0.5, 1.1, -2.0], 52), K(1, [4.4, 0.75, -2.3], [1.6, 1.1, -1.2], 52)],
    cut: true,
  },
  /* 13 An old Cadillac. */ {
    p: () => ({
      people: [onWalk({look: 'muscle', x: 3.0, z: -1.6, rot: face(0.3, 1), expr: 'happy', seed: 20}), onWalk({look: 'leader', x: 0.7, z: -1.7, rot: face(0.4, 1), expr: 'smug', armL: 'hips', seed: 3}), onWalk({look: 'lookout', x: -0.4, z: -2.1, rot: face(0.5, 1), expr: 'happy', seed: 40})],
      atm: {pos: [1.9, 0.16, -1.1], rot: [0, 0, 0], bolts: [1, 1, 1, 1]},
      cad: {lights: 0.3},
    }),
    cam: [K(0, [9.2, 0.7, -1.8], [4.0, 0.9, 1.2], 44), K(1, [9.0, 0.75, 3.0], [3.6, 0.9, 1.0], 42)],
    cut: true,
  },
  /* 14 And that's when they realize... */ {
    p: (u) => {
      const look = u < 0.33 ? 'atm' : u < 0.66 ? 'car' : 'each';
      const hL = look === 'atm' ? [0.2, 0.5, 0] : look === 'car' ? [0, -0.6, 0] : [0, 0.6, 0];
      return {
        people: [
          onWalk({look: 'leader', x: 0.6, z: -2.0, rot: face(-0.4, 1), expr: look === 'each' ? 'worried' : 'neutral', head: hL, seed: 3}),
          onWalk({look: 'muscle', x: 3.0, z: -2.0, rot: face(-0.6, 1), expr: look === 'each' ? 'worried' : 'neutral', head: look === 'each' ? [0, 0.7, 0] : hL, seed: 20}),
          onWalk({look: 'lookout', x: -1.2, z: -1.2, rot: face(-0.6, 1), expr: 'worried', head: hL, seed: 40}),
        ],
        atm: {pos: [1.9, 0.16, -1.1], rot: [0, 0, 0], bolts: [1, 1, 1, 1]},
        cad: {},
      };
    },
    cam: [K(0, [-3.2, 1.9, -2.6], [1.4, 1.6, -1.4], 46), K(1, [-2.9, 1.9, -2.6], [1.4, 1.6, -1.4], 44)],
    cut: true,
  },
  /* 15 nobody measured the car. */ {
    p: (u, f) => ({
      people: [onWalk({look: 'lookout', x: -0.6, z: -1.9, rot: face(-1, -0.2), expr: f % 50 < 4 ? 'blink' : 'neutral', armR: 'hold', prop: 'tape', seed: 40}), onWalk({look: 'leader', x: 0.6, z: -2.0, rot: face(-1, 0.3), expr: 'neutral', seed: 3})],
      atm: {pos: [1.9, 0.16, -1.1], rot: [0, 0, 0], bolts: [1, 1, 1, 1]},
      cad: {},
    }),
    cam: [K(0, [-2.6, 1.8, -2.5], [-0.4, 1.6, -1.8], 38), K(1, [-2.5, 1.8, -2.5], [-0.4, 1.6, -1.8], 38)],
    cut: true,
  },
  /* 16 They lift the ATM into the back seat. */ {
    p: (u, f) => {
      const k = sm(c01(u * 1.15));
      const from = {pos: [1.9, 0.16, -1.1], rot: [0, 0, 0]};
      const pos = L3(from.pos, [IN_CAR.pos[0], IN_CAR.pos[1] + 0.25 * Math.sin(k * Math.PI), IN_CAR.pos[2] - 0.6], k);
      const rot = L3(from.rot, IN_CAR.rot, k);
      return {
        people: [
          onWalk({look: 'muscle', x: pos[0] + 0.9, z: pos[2] - 1.0, rot: face(-0.4, 1), expr: 'strain', armR: 'up', armL: 'up', lean: 0.1, seed: 20}),
          onWalk({look: 'leader', x: pos[0] - 0.9, z: pos[2] - 1.1, rot: face(0.4, 1), expr: 'strain', armR: 'up', armL: 'up', lean: 0.1, seed: 3}),
          onWalk({look: 'lookout', x: -1.4, z: -1.8, rot: face(0.6, 1), expr: 'worried', seed: 40}),
        ],
        atm: {pos, rot, bolts: [1, 1, 1, 1]},
        cad: {rearDoorL: 1.25, sink: c01((u - 0.75) * 4)},
      };
    },
    cam: [K(0, [-0.6, 2.4, -2.8], [2.0, 1.0, -0.2], 54), K(1, [-0.4, 2.3, -2.8], [2.0, 1.0, 0.0], 52)],
    cut: true,
  },
  /* 17 It gets halfway in... and stops. */ {
    p: (u) => {
      const k = sm(c01(u * 2.2));
      const stop = u > 0.52 ? 1 : 0;
      const jolt = stop ? 0.02 * Math.exp(-(u - 0.52) * 30) * Math.sin((u - 0.52) * 90) : 0;
      const pos = [IN_CAR.pos[0], IN_CAR.pos[1], lerp(IN_CAR.pos[2] - 0.6, IN_CAR.pos[2], k) + jolt];
      return {
        people: [
          onWalk({look: 'muscle', x: IN_CAR.pos[0] + 0.7, z: -1.1, rot: face(0, 1), expr: stop ? 'shocked' : 'strain', armR: 'hold', armL: 'hold', lean: 0.15, seed: 20}),
          onWalk({look: 'leader', x: IN_CAR.pos[0] - 0.8, z: -1.3, rot: face(0.3, 1), expr: stop ? 'shocked' : 'strain', armR: 'hold', armL: 'hold', seed: 3}),
        ],
        atm: {pos, rot: IN_CAR.rot, bolts: [1, 1, 1, 1], cord: false},
        cad: {rearDoorL: 1.25, sink: 1},
      };
    },
    cam: [K(0, [-1.8, 1.4, -2.7], [1.8, 1.0, 0.1], 46), K(1, [-1.8, 1.4, -2.7], [1.8, 1.0, 0.1], 46)],
    cut: true,
  },
  /* 18 They push. They shove. */ {
    p: (u, f) => {
      const shove = Math.max(0, Math.sin(u * Math.PI * 4));
      return {
        people: [
          onWalk({look: 'muscle', x: IN_CAR.pos[0] + 0.1, z: -0.85, rot: face(0, -1), expr: 'strain', armR: 'up', armL: 'up', lean: -0.3 * shove, seed: 20}),
          onWalk({look: 'leader', x: IN_CAR.pos[0] - 0.9, z: -1.1, rot: face(0.2, 1), expr: 'strain', armR: 'hold', armL: 'hold', lean: 0.25 * shove, seed: 3}),
        ],
        atm: {pos: [IN_CAR.pos[0], IN_CAR.pos[1], IN_CAR.pos[2] + 0.04 * shove], rot: IN_CAR.rot, bolts: [1, 1, 1, 1], cord: false},
        cad: {rearDoorL: 1.25, sink: 1 + 0.15 * shove},
      };
    },
    cam: [K(0, [-1.2, 1.6, -2.7], [1.9, 1.1, -0.2], 48), K(1, [-1.0, 1.6, -2.7], [1.9, 1.1, -0.2], 48)],
    cut: true,
  },
  /* 19 They try to slam the door. It won't close. */ {
    p: (u) => {
      // two slams: the door swings in, hits the ATM (~0.55), bounces back open
      const ph = (u * 2) % 1;
      const door = ph < 0.35 ? lerp(1.25, 0.55, sm(ph / 0.35)) : lerp(0.55, 1.15, sm(c01((ph - 0.35) / 0.4)));
      return {
        people: [onWalk({look: 'leader', x: IN_CAR.pos[0] + 0.9, z: -1.2, rot: face(-0.8, 0.8), expr: ph < 0.4 ? 'strain' : 'shocked', armR: ph < 0.35 ? 'present' : 'up', seed: 3})],
        atm: {pos: IN_CAR.pos, rot: IN_CAR.rot, bolts: [1, 1, 1, 1], cord: false},
        cad: {rearDoorL: door, sink: 1},
      };
    },
    cam: [K(0, [-0.6, 0.9, -2.6], [1.7, 0.9, 0.0], 50), K(1, [-0.5, 0.9, -2.6], [1.7, 0.9, 0.0], 50)],
    cut: true,
  },
  /* 20 So what do they do? */ {
    p: () => ({
      people: [onWalk({look: 'leader', x: 0.4, z: -1.4, rot: face(-1, -0.3), expr: 'worried', armR: 'present', armL: 'present', seed: 3}), onWalk({look: 'muscle', x: 1.0, z: -2.2, rot: face(-1, -0.1), expr: 'worried', armR: 'present', armL: 'present', seed: 20}), onWalk({look: 'lookout', x: -0.4, z: -2.3, rot: face(-1, 0.2), expr: 'worried', armR: 'present', armL: 'present', seed: 40})],
      atm: {pos: IN_CAR.pos, rot: IN_CAR.rot, bolts: [1, 1, 1, 1], cord: false},
      cad: {rearDoorL: 1.15, sink: 1},
    }),
    cam: [K(0, [-3.0, 1.9, -2.6], [0.6, 1.6, -1.4], 50), K(1, [-2.6, 1.9, -2.6], [0.6, 1.65, -1.4], 46)],
    cut: true,
  },
  /* 21 They get ready to drive off anyway, with an ATM sticking out of the back door. */ {
    p: (u, f) => ({
      people: [onWalk({look: 'leader', x: CAR[0] + 0.3, z: -0.6, rot: face(-1, -0.6), expr: 'smug', armR: 'up', armL: 'hips', seed: 3}), onWalk({look: 'muscle', x: CAR[0] - 1.9, z: -0.9, rot: face(1, 0.4), expr: 'happy', seed: 20}), onWalk({look: 'lookout', x: CAR[0] - 3.2, z: -1.3, rot: face(1, 0.3), expr: 'worried', seed: 40})],
      atm: {pos: IN_CAR.pos, rot: IN_CAR.rot, bolts: [1, 1, 1, 1], cord: false},
      cad: {rearDoorL: 1.15, sink: 1, lights: 1, brake: 1},
      extra: (
        <>
          {[0, 1, 2].map((i) => {
            const k = ((f * 0.03 + i / 3) % 1);
            return (
              <mesh key={i} position={[CAR[0] - 2.95 - k * 0.8, 0.35 + k * 0.5, CAR[2] - 0.6]}>
                <sphereGeometry args={[0.12 + k * 0.25, 10, 8]} />
                <meshToonMaterial color="#9AA0B4" transparent opacity={0.6 * (1 - k)} depthWrite={false} />
              </mesh>
            );
          })}
        </>
      ),
    }),
    cam: [K(0, [-4.6, 2.4, -2.2], [2.6, 1.0, 0.8], 50), K(1, [-4.2, 2.2, -1.6], [2.6, 1.0, 0.8], 48)],
    cut: true,
  },
  /* 22 And at that exact moment... a police car drives past. */ {
    p: (u, f) => ({
      people: [onWalk({look: 'leader', x: CAR[0] + 0.3, z: -0.6, rot: face(-0.4, 1), expr: u > 0.5 ? 'shocked' : 'smug', armR: u > 0.5 ? 'down' : 'up', seed: 3}), onWalk({look: 'muscle', x: CAR[0] - 1.9, z: -0.9, rot: face(0.6, 1), expr: u > 0.5 ? 'shocked' : 'happy', seed: 20}), onWalk({look: 'lookout', x: CAR[0] - 3.2, z: -1.3, rot: face(0.6, 1), expr: 'shocked', seed: 40})],
      atm: {pos: IN_CAR.pos, rot: IN_CAR.rot, bolts: [1, 1, 1, 1], cord: false},
      cad: {rearDoorL: 1.15, sink: 1, lights: 1},
      police: {pos: [lerp(-24, 3.5, sm(c01(u * 1.1))), 0, 6.4], spin: f * 0.2},
    }),
    cam: [K(0, [9.6, 1.5, 3.6], [-3, 1.3, 2.4], 50), K(1, [9.2, 1.5, 3.4], [-1, 1.3, 2.4], 48)],
    cut: true,
  },
  /* 23 Three men, a Cadillac, and a cash machine hanging out the back. Not hard to spot. */ {
    p: () => ({
      people: [onWalk({look: 'leader', x: CAR[0] + 0.3, z: -0.6, rot: face(0.3, 1), expr: 'shocked', armR: 'up', armL: 'up', seed: 3}), onWalk({look: 'muscle', x: CAR[0] - 1.9, z: -0.9, rot: face(0.4, 1), expr: 'shocked', armR: 'up', armL: 'up', seed: 20}), onWalk({look: 'lookout', x: CAR[0] - 3.2, z: -1.3, rot: face(0.5, 1), expr: 'shocked', armR: 'hold', prop: 'flash', aim: [3.5, 1.4, 6.4], seed: 40})],
      atm: {pos: IN_CAR.pos, rot: IN_CAR.rot, bolts: [1, 1, 1, 1], cord: false},
      cad: {rearDoorL: 1.15, sink: 1, lights: 1},
      police: {pos: [3.5, 0, 6.4], flash: true},
      redblue: true,
    }),
    cam: [K(0, [2.4, 3.0, 5.1], [1.4, 1.1, -0.9], 54), K(1, [2.2, 2.8, 4.6], [1.4, 1.1, -0.9], 50)],
    cut: true,
  },
  /* 24 The thieves panic and run. Police catch one. The other two get away. */ {
    p: (u, f) => {
      const r = sm(c01(u * 1.3));
      return {
        people: [
          onWalk({look: 'leader', x: CAR[0] + 0.3 + r * 9, z: -0.6 - r * 1.2, rot: face(1, -0.1), expr: 'shocked', armR: 'up', armL: 'up', walk: f * 0.6, lean: 0.25, seed: 3}),
          onWalk({look: 'muscle', x: CAR[0] - 1.9 - r * 9, z: -0.9 - r * 1.0, rot: face(-1, -0.1), expr: 'shocked', armR: 'up', armL: 'up', walk: f * 0.6, lean: 0.25, seed: 20}),
          onWalk({look: 'lookout', x: CAR[0] - 3.2 + r * 1.4, z: -1.3 + r * 0.9, rot: face(0.4, 1), expr: 'shocked', armR: 'up', armL: 'up', walk: u < 0.6 ? f * 0.6 : null, seed: 40}),
          // the officer goes AROUND the back of the parked Cadillac (it spans x -0.4..5.6, z 0.2..2.3),
          // then steps up onto the sidewalk to grab the Lookout; never straight through the car
          (() => {
            const P = [[3.5, 4.6], [-1.1, 3.2], [-1.1, -0.4], [0.2, -0.5]];
            const seg = P.slice(1).map((q, i) => Math.hypot(q[0] - P[i][0], q[1] - P[i][1]));
            let d = r * seg.reduce((a, b) => a + b, 0), i = 0;
            while (i < seg.length - 1 && d > seg[i]) d -= seg[i++];
            const k = Math.min(1, d / seg[i]);
            const ox = lerp(P[i][0], P[i + 1][0], k), oz = lerp(P[i][1], P[i + 1][1], k);
            return {look: 'officer', x: ox, y: oz < -0.05 ? 0.16 : 0, z: oz, rot: face(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]), expr: 'neutral', armR: r > 0.95 ? 'present' : 'point', walk: r < 0.98 ? f * 0.5 : null, seed: 60};
          })(),
        ],
        atm: {pos: IN_CAR.pos, rot: IN_CAR.rot, bolts: [1, 1, 1, 1], cord: false},
        cad: {rearDoorL: 1.15, sink: 1, lights: 1},
        police: {pos: [3.5, 0, 6.4], flash: true},
        redblue: true,
      };
    },
    cam: [K(0, [13, 9, 1.5], [1.0, 0.5, -1.0], 54), K(1, [12, 8, 1.0], [1.0, 0.8, -1.0], 54)],
    cut: true,
  },
  /* 25 But here's the funny part. That ATM hadn't worked in two years. It was completely empty. */ {
    p: (u) => ({
      people: [],
      atm: {pos: SIDE, rot: [0, -0.3, 0], bolts: [1, 1, 1, 1], door: sm(c01((u - 0.45) / 0.3))},
      cad: {rearDoorL: 1.15, sink: 0},
      police: {pos: [3.5, 0, 6.4], flash: true},
      redblue: true,
    }),
    cam: [K(0, [SIDE[0] + 0.5, 1.7, SIDE[2] + 4.4], [SIDE[0], 1.3, SIDE[2]], 46), K(1, [SIDE[0] + 0.25, 1.1, SIDE[2] + 2.0], [SIDE[0] - 0.05, 0.75, SIDE[2]], 42)],
    cut: true,
  },
  /* 26 And the restaurant owner? He'd been trying to get rid of it. */ {
    p: (u, f) => ({
      people: [onWalk({look: 'owner', x: SIDE[0] - 1.3, z: SIDE[2] - 0.4, rot: face(0.6, 1), expr: u > 0.35 ? 'happy' : 'neutral', armR: u > 0.35 ? 'wave' : 'hips', armL: 'hips', seed: 70})],
      atm: {pos: SIDE, rot: [0, -0.3, 0], bolts: [1, 1, 1, 1], door: 1},
      cad: null,
      dawn: true,
    }),
    cam: [K(0, [SIDE[0] - 0.2, 2.0, SIDE[2] + 5.6], [SIDE[0] - 0.7, 1.7, SIDE[2]], 46), K(1, [SIDE[0] - 0.4, 2.0, SIDE[2] + 4.6], [SIDE[0] - 0.8, 1.8, SIDE[2]], 44)],
    cut: true,
  },
];
CFG.forEach((c) => {
  c.S = ATMScene;
  if (!c.post) c.post = {bloom: 0.3};
  const p0 = c.p;
  c.p = (u, f) => p0(u, f);
});
// shot starts (s): cue words from ep04-captions.json
const STARTS = [0, 0.9, 2.48, 4.16, 5.17, 6.87, 8.33, 10.84, 13.06, 16.19, 18.44, 20.5, 22.2, 23.66, 25.28, 26.95, 29.08, 31.41, 33.03, 35.88, 37.07, 41.31, 44.89, 49.31, 53.44, 58.61];
const built = makeShort({CFG, starts: STARTS, end: 61.4, audio: 'ep04/narration.wav', captions: CAPTIONS});
export const ShortATM = built.Short;
export const ATM_SHORT_FRAMES = built.TOTAL;
