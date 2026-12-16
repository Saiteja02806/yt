// @ts-nocheck
// Episode 6, "The bridge they stole in broad daylight" (9:16 Short, 59 s).
// Shot plan: episode-06-bridge/ep06-shots-and-sets.md. Every shot starts on its caption word (bridge_captions.json).
// Sets: BridgeSet (A, the valley; B, the police car on site), BridgeSetsBCD (C, the railway office; D, the scrapyard).
// Cast: the approved 3D INK_BRIDGE models (Ink3D.tsx). Units: metres; K() converts to world units (x S).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {makeShort} from './ShortEngine';
import {S, BridgeValley, Expo, hook, steelMat} from './BridgeSet';
import {RailOffice, Scrapyard, OfficeLight, YardLight} from './BridgeSetsBCD';
import {InkPerson3D, propTip, faceTo, WALKER} from './Ink3D';
import {INK_BRIDGE} from './InkCast';
import {EnvLight, LitWorld} from './materials4';
import {ToonCtx} from './toon3d';
import {tex} from './BrazilSets';
import CAPTIONS from './bridge_captions.json';

const K = (u, p, t, fov) => [u, p.map((v) => v * S), t.map((v) => v * S), fov];
const KC = (u, p, t, fov) => [...K(u, p, t, fov), true];
const c01 = (x) => Math.max(0, Math.min(1, x));
const sm = (x) => {
  const t = c01(x);
  return t * t * (3 - 2 * t);
};
const lerp = (a, b, t) => a + (b - a) * t;
const L3 = (a, b, t) => a.map((x, i) => lerp(x, b[i], t));
const seg = (u, a, b) => sm((u - a) / (b - a));
const LIT = {lit: true};
const W = (P, k) => ({...P, walk: k}); // a walking pose at phase k

// ---------- one person, metres ----------
const person = (k, p, pose, rot = 0, spec = null) => ({k, p, pose, rot, spec});
const People = ({people = []}) =>
  people.map(({k, p, pose, rot, spec}, i) => <InkPerson3D key={k + i} spec={spec || INK_BRIDGE[k]} pose={pose} position={p.map((v) => v * S)} rotY={rot} scale={S} />);

// ---------- scenes ----------
// the bridge deck spans x -12.5..12.5 in ten 2.5 m bays; a person standing on a missing bay would float
const checkFooting = (people, missing) =>
  people.forEach(({k, p}) => {
    const bay = Math.floor((p[0] + 12.5) / 2.5);
    if (p[1] > 0.2 && p[0] > -12.5 && p[0] < 12.5 && Math.abs(p[2]) < 1.8 && missing.includes(bay))
      throw new Error(`${k} stands on cut-away bridge bay ${bay} at x ${p[0].toFixed(2)}`);
  });
const Valley = ({people = [], extra, missing = [0], crane = {}, police = null, sparks = null, site = true, showCrane = true, flatbeds = null, expo = 0.9}) => {
  checkFooting(people, missing);
  return (
  <group>
    <Expo v={expo} />
    <EnvLight intensity={0.3} />
    <BridgeValley missing={missing} crane={crane} police={police} sparks={sparks} site={site} showCrane={showCrane} flatbeds={flatbeds}>
      <People people={people} />
      <group scale={S}>{extra}</group>
    </BridgeValley>
  </group>
  );
};
const Office = ({people, extra, expo = 0.85}) => (
  <group>
    <Expo v={expo} />
    <EnvLight intensity={0.25} />
    <OfficeLight />
    <ToonCtx.Provider value={false}>
      <LitWorld wear={false}>
        <group scale={S}>
          <RailOffice />
          {extra}
        </group>
      </LitWorld>
    </ToonCtx.Provider>
    <People people={people} />
  </group>
);
const Yard = ({people, extra, expo = 0.9}) => (
  <group>
    <Expo v={expo} />
    <EnvLight intensity={0.3} />
    <YardLight />
    <ToonCtx.Provider value={false}>
      <LitWorld wear={false}>
        <group scale={S}>
          <Scrapyard />
          {extra}
        </group>
      </LitWorld>
    </ToonCtx.Provider>
    <People people={people} />
  </group>
);

// ---------- staging constants (metres) ----------
const CUT = [-10, 1.0, 1.52]; // the cut on the side-truss post
const CAR = [-36, 0, -3.0]; // where the patrol car stops
const CAR_ROT = 0.12;
const CRANE = {boomDeg: 34, slew: -0.15, cable: 4, load: hook};
// the torch man works at arm's length, his torch flame on the cut
const TPOSE = {expr: 'angry', armL: [20, 30], armR: [55, -40], propR: {kind: 'torch', ang: 35}, reachR: 0.38, holdR: true};
const torchAt = (rot, goggles = null) => {
  const P = {...TPOSE, goggles};
  const tip = propTip(INK_BRIDGE.torchman, P);
  const pos = [CUT[0] - (tip[0] * Math.cos(rot) + tip[2] * Math.sin(rot)), 0.36, CUT[2] - (-tip[0] * Math.sin(rot) + tip[2] * Math.cos(rot))];
  return {person: person('torchman', pos, P, rot), sparksAt: [CUT[0], pos[1] + tip[1], CUT[2]]};
};
const sparks = (at, lf) => ({at, dir: [0.4, -1, -0.5], phase: (lf / 30) % 1});
const FOREMAN_CLIP = {expr: 'happy', armL: [28, 40], armR: [40, -70], propR: {kind: 'clipboard', ang: -8}};
const policeCar = (x = CAR[0], lights = 1) => ({position: [x, 0, CAR[2]], rot: CAR_ROT, lights});
const blink = (lf) => (Math.floor(lf / 6) % 2 ? 1 : 0);

// the stamp in the office close-up: falls, hits, lifts; the red mark appears on impact
const fakeMark = () =>
  tex('falesne', 512, 256, (c, w, h) => {
    c.save();
    c.translate(w / 2, h / 2);
    c.rotate(-0.12);
    c.strokeStyle = '#C8323A';
    c.lineWidth = 12;
    c.strokeRect(-220, -70, 440, 140);
    c.fillStyle = '#C8323A';
    c.font = '900 92px Arial';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('FALEŠNÉ', 0, 6);
    c.restore();
    // ink texture: knock a few holes out of the stamp
    c.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 160; i++) {
      c.beginPath();
      c.arc(Math.random() * w, Math.random() * h, 1 + Math.random() * 3, 0, 6.3);
      c.fill();
    }
  });
const contractTex = () =>
  tex('contractDesk', 512, 704, (c, w, h) => {
    c.fillStyle = '#F6F2E6';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#1A1A1A';
    c.font = 'bold 34px Arial';
    c.textAlign = 'center';
    c.fillText('SMLOUVA O DÍLO', w / 2, 60);
    c.font = '22px Arial';
    c.fillText('Demontáž mostu  •  km 14,2', w / 2, 96);
    c.fillText('Nová cyklostezka', w / 2, 126);
    c.fillStyle = 'rgba(40,40,48,0.55)';
    for (let k = 0; k < 12; k++) c.fillRect(50, 170 + k * 34, w - 100 - (k % 3) * 70, 9);
    c.strokeStyle = '#C8323A';
    c.lineWidth = 7;
    c.beginPath();
    c.arc(390, 620, 50, 0, Math.PI * 2);
    c.stroke();
  });
const DeskPaper = ({mark}) => (
  <group position={[0.02, 0.794, -0.42]} rotation={[-Math.PI / 2, 0, 0.12]}>
    <mesh>
      <planeGeometry args={[0.21, 0.29]} />
      <meshStandardMaterial map={contractTex()} roughness={0.9} />
    </mesh>
    {mark > 0 && (
      <mesh position={[0, 0.02, 0.001]}>
        <planeGeometry args={[0.2, 0.1]} />
        <meshStandardMaterial map={fakeMark()} transparent opacity={mark} roughness={0.8} />
      </mesh>
    )}
  </group>
);
const Stamp = ({y}) => (
  <group position={[0.02, y, -0.40]}>
    <mesh position={[0, 0.012, 0]}>
      <boxGeometry args={[0.11, 0.024, 0.06]} />
      <meshStandardMaterial color="#B8302A" roughness={0.5} />
    </mesh>
    <mesh position={[0, 0.07, 0]}>
      <cylinderGeometry args={[0.018, 0.022, 0.09, 14]} />
      <meshStandardMaterial color="#6A4A2E" roughness={0.6} />
    </mesh>
    <mesh position={[0, 0.125, 0]}>
      <sphereGeometry args={[0.032, 16, 12]} />
      <meshStandardMaterial color="#6A4A2E" roughness={0.6} />
    </mesh>
  </group>
);
// rails lowered onto the flatbed (shot 12): 6 m sections, iron with a bright head, chains rising out of frame
const RAIL_STEEL = new THREE.MeshStandardMaterial({color: '#7A5A48', metalness: 0.55, roughness: 0.6});
const RAIL_HEAD = new THREE.MeshStandardMaterial({color: '#B4B8BC', metalness: 0.9, roughness: 0.3});
const CHAIN = new THREE.MeshStandardMaterial({color: '#2A2A2E', metalness: 0.8, roughness: 0.4});
const RailLoad = ({rails}) => (
  <group position={[FB_AT[0] - 0.8, 0, FB_AT[2]]}>
    {rails.map(({k, y, sway, chains}) => (
      <group key={k} position={[0, y, 0.95 - k * 0.32]} rotation={[0, sway, 0]}>
        <mesh material={RAIL_STEEL} castShadow position={[0, 0.0, 0]}>
          <boxGeometry args={[6, 0.03, 0.14]} />
        </mesh>
        <mesh material={RAIL_STEEL} castShadow position={[0, 0.065, 0]}>
          <boxGeometry args={[6, 0.1, 0.03]} />
        </mesh>
        <mesh material={RAIL_HEAD} castShadow position={[0, 0.13, 0]}>
          <boxGeometry args={[6, 0.04, 0.07]} />
        </mesh>
        {chains &&
          [-1.8, 1.8].map((x) => (
            <mesh key={x} material={CHAIN} position={[x * 0.85, 4, 0]} rotation={[0, 0, x > 0 ? 0.11 : -0.11]}>
              <cylinderGeometry args={[0.025, 0.025, 8, 6]} />
            </mesh>
          ))}
      </group>
    ))}
  </group>
);
// rusty beams falling onto the flatbed (shot 13)
const FB_AT = [-30, 0, -6];

// ======================================================================================================
// the 25 shots (shot 23 is two pictures: the scrapyard, then the empty valley)
// ======================================================================================================
// v2 voice (18 Nov 2026): new hook "They stole a railway bridge in daylight. Even the police were fooled." and
// new ending "They didn't hide from the police. They fooled them."
const STARTS = [0, 1.3, 2.49, 4.04, 6.63, 9.29, 10.8, 12.85, 13.74, 16.6, 20.2, 21.08, 24.04, 26.64, 28.42, 30.91, 32.14, 34.39, 39.92, 43.16, 45.55, 49.16, 50.45, 53.93, 56.76];
const END = 59.6;

const CFG = [
  /* 1 They stole a railway bridge — the torch man cutting, the foreman grinning, the police car rolling up */ {
    S: Valley,
    p: (u, lf) => {
      const T = torchAt(0.75, 'down');
      return {
        missing: [],
        crane: {...CRANE, load: null, cable: 3},
        police: policeCar(lerp(-52, CAR[0], sm(u * 1.1)), blink(lf)),
        sparks: sparks(T.sparksAt, lf),
        people: [T.person, person('foreman', [-8.8, 0.36, 0.2], FOREMAN_CLIP, faceTo([-8.8, 0, 0.2], [-5.7, 0, -0.1], -0.25)), person('lifter', [-15.8, 0.3, 1.4], {armL: [22, 30], armR: [22, 30]}, 1.6)],
      };
    },
    cam: [K(0, [-5.4, 1.45, -0.05], [-11, 1.5, 0.55], 56), K(1, [-5.9, 1.42, -0.05], [-11, 1.48, 0.5], 54)],
    post: {...LIT, focus: 8.6, range: 5, bokeh: 2.5},
  },
  /* 2 in daylight. — wide: the crane lifts a whole cut section into the air over the river */ {
    S: Valley,
    p: (u, lf) => {
      const T = torchAt(-0.95, 'down');
      return {
        missing: [0],
        crane: {...CRANE, cable: lerp(6.2, 2.4, sm(u)), slew: lerp(-0.12, 0.2, sm(u))},
        police: policeCar(CAR[0], blink(lf)),
        people: [T.person, person('foreman', [-8.8, 0.36, 0.2], FOREMAN_CLIP, 0.4), person('lifter', [-15.8, 0.3, 1.4], {armL: [150, 20], armR: [150, 20], expr: 'happy'}, 1.2)],
      };
    },
    cam: [K(0, [6, 3.0, 22], [-11, 3.5, -3], 52), K(1, [6, 7.5, 21], [-12, 4.5, -3], 52)],
    post: LIT,
    cut: true,
  },
  /* 3 Even the police were fooled. — Officer 1: a lazy "carry on" wave; the rookie salutes */ {
    S: Valley,
    p: (u, lf) => ({
      missing: [0, 1],
      crane: {...CRANE, cable: 2.4, slew: 0.2},
      police: policeCar(CAR[0], blink(lf)),
      people: [
        person('officer1', [-32.6, 0.3, -0.9], {expr: 'neutral', armL: [14, 8], armR: [130 + 18 * Math.sin(lf * 0.35), -40]}, faceTo([-32.6, 0, -0.9], [-29, 0, 1.6], 0.25)),
        person('officer2', [-34.3, 0.3, -1.7], {expr: 'happy', armL: [10, 4], armR: [150, -150]}, faceTo([-34.3, 0, -1.7], [-29, 0, 1.6], -0.1)),
      ],
    }),
    cam: [K(0, [-27.6, 1.35, 3.6], [-33.6, 1.1, -1.6], 44), K(1, [-28.0, 1.35, 3.1], [-33.6, 1.1, -1.6], 42)],
    post: {...LIT, focus: 4 * S, range: 6, bokeh: 2.5},
    cut: true,
  },
  /* 4 It's 2012, in the hills of the Czech Republic. — the drone comes down over the valley, the castle, the river */ {
    S: Valley,
    p: () => ({missing: [], site: false, showCrane: false, police: null, people: []}),
    cam: [K(0, [40, 60, 70], [-20, 0, -40], 50), K(1, [18, 26, 42], [-14, 2, -14], 50)],
    post: LIT,
    cut: true,
  },
  /* 5 An old railway line runs between two villages. — track-level dolly along the rails to the bridge */ {
    S: Valley,
    p: () => ({missing: [], site: false, showCrane: false, police: null, people: []}),
    cam: [K(0, [-62, 0.75, 0.35], [-30, 0.9, -0.2], 48), K(1, [-48, 0.8, 0.35], [-14, 1.2, -0.2], 48)],
    ss: 2.3,
    post: LIT,
    cut: true,
  },
  /* 6 No trains use it any more. — slow push on the faded "line out of service" sign */ {
    S: Valley,
    p: () => ({missing: [], site: false, showCrane: false, police: null, people: []}),
    cam: [K(0, [-18.9, 1.5, 1.9], [-21, 1.6, -2.4], 44), K(1, [-19.6, 1.55, 0.5], [-21, 1.65, -2.4], 40)],
    post: {...LIT, focus: 2.2 * S, range: 2, bokeh: 3},
    cut: true,
  },
  /* 7 One day, a crew turns up in work clothes, — the crane truck and a flatbed come down the dirt road; the crew walk in */ {
    S: Valley,
    p: (u, lf) => {
      const x = lerp(-78, -46, sm(u));
      const bob = Math.sin(lf * 0.9) * 0.03;
      return {
        missing: [],
        site: false,
        police: null,
        crane: {...CRANE, position: [x, bob, 9], rot: 0, boomDeg: 4, slew: 0, cable: 1.2, load: null, outrig: 0},
        flatbeds: [{position: [x - 13, -bob, 9], rot: 0, loaded: false}],
        people: [
          person('foreman', [lerp(-40, -35.5, u), 0.04, 10.6], W({...FOREMAN_CLIP, expr: 'happy', holdR: true}, lf * 0.32), Math.PI / 2),
          person('torchman', [lerp(-41.6, -37.1, u), 0.04, 11.3], W({expr: 'neutral', armL: [10, 4], armR: [10, 4]}, lf * 0.32 + 1.6), Math.PI / 2),
          person('lifter', [lerp(-43.3, -38.8, u), 0.04, 10.0], W({expr: 'neutral', armL: [22, 30], armR: [22, 30]}, lf * 0.3 + 0.8), Math.PI / 2),
        ],
      };
    },
    cam: [K(0, [-30.5, 1.5, 12.1], [-50, 1.6, 9.2], 46), K(1, [-30.8, 1.5, 12.1], [-42, 1.4, 9.6], 44)],
    post: LIT,
    cut: true,
  },
  /* 8 with a crane. — the outriggers slam down; the boom rises */ {
    S: Valley,
    p: (u) => ({
      missing: [],
      police: null,
      crane: {...CRANE, outrig: seg(u, 0, 0.35), boomDeg: lerp(4, 34, seg(u, 0.35, 1)), cable: 1.2, slew: 0, load: null},
      people: [],
    }),
    cam: [K(0, [-15.3, 0.45, -1.4], [-16.9, 0.35, -3.7], 46), K(0.35, [-15.3, 0.5, -1.4], [-16.9, 0.45, -3.7], 46), K(1, [-14.6, 0.6, -0.6], [-18.5, 5.5, -6.2], 50)],
    post: LIT,
    cut: true,
  },
  /* 9 They start cutting the old steel bridge into pieces. — goggles down, the torch on the steel, sparks fill the frame */ {
    S: Valley,
    p: (u, lf) => {
      const T = torchAt(-0.95, u > 0.15 ? 'down' : null); // on bay 1, turned to the lens so his face shows
      return {
        missing: [0],
        crane: CRANE,
        police: null,
        sparks: u > 0.22 ? sparks(T.sparksAt, lf) : null,
        people: [T.person, person('lifter', [-12.6, 0.3, -0.6], {expr: 'neutral', armL: [150, 10], armR: [150, 10]}, 0.9)],
      };
    },
    cam: [K(0, [-12.9, 1.7, 3.9], [-10.3, 1.15, 1.3], 46), K(1, [-12.6, 1.65, 3.6], [-10.3, 1.12, 1.3], 42)],
    post: {...LIT, focus: 2.0 * S, range: 3, bokeh: 3},
    cut: true,
  },
  /* 10 Wait. How do you steal a whole bridge without anyone noticing? — fast pull back to the whole noisy site in daylight */ {
    S: Valley,
    p: (u, lf) => {
      const T = torchAt(-0.95, 'down');
      return {
        missing: [0],
        crane: {...CRANE, slew: -0.15 + 0.08 * Math.sin(lf * 0.05)},
        police: null,
        sparks: sparks(T.sparksAt, lf),
        people: [T.person, person('lifter', [-12.6, 0.3, -0.6], {expr: 'neutral', armL: [150, 10], armR: [150, 10]}, 0.9), person('foreman', [-17.5, 0.3, 1.2], FOREMAN_CLIP, 0.9)],
      };
    },
    cam: [K(0, [-12.6, 1.65, 3.6], [-10.3, 1.12, 1.3], 42), K(0.45, [-5, 4, 13], [-12, 1.5, -1], 48), K(1, [8, 10, 26], [-12, 2, -3], 52)],
    post: LIT,
  },
  /* 11 They don't hide. — the foreman waves cheerfully at a walker on the road */ {
    S: Valley,
    p: (u, lf) => ({
      missing: [0, 1],
      crane: {...CRANE, cable: 2.4, slew: 0.2},
      police: null,
      people: [
        person('foreman', [-22.3, 0.3, 4.2], {expr: 'happy', armL: [28, 40], armR: [150 + 16 * Math.sin(lf * 0.5), 10], propL: {kind: 'clipboard', ang: 8}}, -0.5),
        person('walker', [lerp(-18.8, -21.6, u), 0.04, 9.4], W({expr: 'happy', armL: [12, 6], armR: [140, 20], holdR: true}, lf * 0.3), -Math.PI / 2 - 0.5, WALKER),
      ],
    }),
    cam: [K(0, [-24.8, 1.45, 0.9], [-21.2, 1.3, 7.6], 48), K(1, [-24.6, 1.45, 1.2], [-21.2, 1.3, 7.6], 46)],
    post: LIT,
    cut: true,
  },
  /* 12 They pull up the railway track too, rail after rail. — the crane lowers rail after rail onto the flatbed on chains
         (a 6 m rail weighs about 300 kg: nobody carries one), the lifter steadies each end with a gloved hand */ {
    S: Valley,
    p: (u, lf) => {
      const T0 = [0.04, 0.37, 0.7];
      const rails = T0.map((t, k) => {
        const d = c01((u - t) / 0.24);
        if (u < t) return null;
        // swings in from above, settles on the bed with a small bounce
        const y = 1.31 + (1 - sm(d)) * 4.2 - (d > 0.92 ? 0.02 * Math.sin((d - 0.92) * 60) : 0);
        return {k, y, sway: (1 - d) * 0.12 * Math.sin(lf * 0.2), chains: d < 0.98};
      }).filter(Boolean);
      const last = rails[rails.length - 1];
      return {
        missing: [0, 1],
        site: true,
        crane: {...CRANE, cable: 2.4, slew: 0.2},
        police: null,
        flatbeds: [{position: FB_AT, layers: 0}, {position: [-38, 0, 8.6], rot: Math.PI, loaded: false}],
        extra: <RailLoad rails={rails} />,
        people: [person('lifter', [-27.1, 0, -4.6], {expr: last && last.chains ? 'worried' : 'happy', armL: [22, 30], armR: [100, -50], reachR: 0.35}, -0.9)],
      };
    },
    cam: [K(0, [-24.0, 2.6, -0.4], [-29.0, 1.3, -5.4], 50), K(1, [-24.4, 2.55, -0.7], [-29.2, 1.3, -5.4], 48)],
    post: LIT,
    cut: true,
  },
  /* 13 Ten tonnes of steel go onto their trucks. — beams drop onto the flatbed; it sinks on its springs; the "10 t" sticker */ {
    S: Valley,
    p: (u) => {
      const t = [0.05, 0.33, 0.61];
      const landed = t.filter((a) => u > a + 0.18).length;
      const next = t[landed];
      const drop = next == null ? 0 : c01((u - next) / 0.18);
      const settle = (k) => (k ? 0.03 * k + 0.012 * Math.exp(-((u - (t[k - 1] + 0.18)) * 30)) * Math.sin((u - (t[k - 1] + 0.18)) * 90) : 0);
      return {
        missing: [0, 1],
        crane: {...CRANE, cable: 2.4, slew: 0.2},
        police: null,
        flatbeds: [{position: FB_AT, layers: landed, drop, sink: settle(landed)}, {position: [-38, 0, 8.6], rot: Math.PI, loaded: false}],
        people: [],
      };
    },
    cam: [K(0, [-24.2, 0.65, -2.2], [-27.4, 1.4, -4.9], 44), K(1, [-24.5, 0.7, -2.0], [-28.2, 1.6, -5.0], 44)],
    post: LIT,
    cut: true,
  },
  /* 14 Then a police car pulls up. — the car rolls to a stop on the gravel; then close on the light bar */ {
    S: Valley,
    p: (u, lf) => ({
      missing: [0, 1, 2],
      crane: {...CRANE, cable: 2.4, slew: 0.2},
      police: policeCar(lerp(-58, CAR[0], sm(c01(u / 0.55))), u > 0.5 ? blink(lf) : 0),
      people: [],
    }),
    cam: [K(0, [-27, 1.6, 4.0], [-44, 1.0, -2.6], 46), K(0.52, [-28, 1.6, 3.6], [-37, 1.0, -3.0], 44), KC(0.55, [-34.0, 2.2, -1.2], [-36.4, 1.72, -3.0], 34), K(1, [-34.4, 2.15, -1.6], [-36.4, 1.72, -3.0], 30)],
    post: LIT,
    cut: true,
  },
  /* 15 The officers walk over and ask what's going on. — they walk up the track; Officer 1 hitches his belt */ {
    S: Valley,
    p: (u, lf) => {
      const x1 = lerp(-33.4, -27.6, u), x2 = lerp(-34.4, -28.6, u);
      const hitch = Math.sin(seg(u, 0.55, 0.8) * Math.PI);
      return {
        missing: [0, 1, 2],
        crane: {...CRANE, cable: 2.4, slew: 0.2},
        police: policeCar(CAR[0], blink(lf)),
        people: [
          person('officer1', [x1, 0.3, -0.4], W({expr: 'neutral', armL: [14 + 30 * hitch, 8 - 60 * hitch], armR: [14 + 30 * hitch, 8 - 60 * hitch], holdL: hitch > 0, holdR: hitch > 0}, lf * 0.28), Math.PI / 2 - 0.25),
          person('officer2', [x2, 0.3, -1.5], W({expr: 'neutral', armL: [10, 4], armR: [10, 4]}, lf * 0.32 + 2), Math.PI / 2 - 0.3),
        ],
      };
    },
    cam: [K(0, [-29.6, 1.3, 1.9], [-33.6, 1.15, -0.9], 46), K(1, [-23.8, 1.3, 1.9], [-27.8, 1.15, -0.9], 46)],
    ss: 2.3,
    post: LIT,
    cut: true,
  },
  /* 16 The crew doesn't run. — the crew freeze for a beat; then the foreman smiles and steps forward */ {
    S: Valley,
    p: (u, lf) => {
      const step = seg(u, 0.5, 1);
      return {
        missing: [0, 1, 2],
        crane: {...CRANE, cable: 2.4, slew: 0.2},
        police: policeCar(CAR[0], blink(lf)),
        people: [
          person('foreman', [lerp(-22.6, -23.6, step), 0.3, 0.1], step > 0 && step < 1 ? W({...FOREMAN_CLIP, expr: 'happy', holdR: true}, lf * 0.3) : {...FOREMAN_CLIP, expr: u < 0.45 ? 'shocked' : 'happy'}, -Math.PI / 2 + 0.35),
          person('torchman', [-21.4, 0.3, 1.1], {expr: 'shocked', armL: [10, 4], armR: [30, -80], propR: {kind: 'torch', ang: 10}}, -Math.PI / 2 + 0.5),
          person('lifter', [-21.0, 0.3, -1.0], {expr: 'shocked', armL: [22, 30], armR: [22, 30]}, -Math.PI / 2 + 0.2),
        ],
      };
    },
    cam: [K(0, [-27.4, 1.3, 2.4], [-21.6, 1.15, 0], 44), K(1, [-26.8, 1.3, 2.2], [-21.8, 1.15, 0], 42)],
    post: LIT,
    cut: true,
  },
  /* 17 They show the police a stack of papers. — the foreman hands over the clipboard */ {
    S: Valley,
    p: (u) => {
      const given = u > 0.55;
      return {
        missing: [0, 1, 2],
        crane: {...CRANE, cable: 2.4, slew: 0.2},
        police: policeCar(CAR[0], 0),
        people: [
          person('foreman', [-23.95, 0.3, 0.0], {expr: 'happy', armL: [28, 40], armR: [62, -45], reachR: lerp(0.05, 0.3, seg(u, 0, 0.45)) - (given ? 0.2 * seg(u, 0.55, 0.9) : 0), propR: given ? null : {kind: 'clipboard', ang: 0}}, -Math.PI / 2),
          person('officer1', [-25.35, 0.3, 0.05], {expr: 'neutral', armL: [62, -45], reachL: lerp(0.05, 0.3, seg(u, 0.3, 0.55)), armR: [14, 8], propL: given ? {kind: 'clipboard', ang: 0} : null}, Math.PI / 2),
        ],
      };
    },
    cam: [K(0, [-24.65, 1.3, 6.0], [-24.65, 1.1, 0], 46), K(1, [-24.65, 1.28, 5.5], [-24.65, 1.08, 0], 44)],
    post: LIT,
    cut: true,
  },
  /* 18 You see, the papers say the railway hired them to remove the bridge... for a new bicycle path. — the contract, close */ {
    S: Valley,
    p: (u) => ({
      missing: [0, 1, 2],
      crane: {...CRANE, cable: 2.4, slew: 0.2},
      police: policeCar(CAR[0], 0),
      people: [person('officer1', [-25.55, 0.3, 0.05], {expr: 'neutral', look: [0, 0.6], armL: [62, -45], reachL: 0.3, armR: [62, -45], reachR: 0.3, propL: {kind: 'clipboard', ang: 0, paper: 'plan', size: 1.7}}, Math.PI / 2)],
    }),
    cam: [K(0, [-24.15, 1.12, 0.6], [-25.13, 0.92, 0.45], 42), K(1, [-24.4, 1.08, 0.55], [-25.13, 0.92, 0.45], 36)],
    post: {...LIT, focus: 1.0 * S, range: 1.2, bokeh: 3},
    cut: true,
  },
  /* 19 The officers read them, nod, and let them get back to work. — a nod, the papers back, the rookie's thumbs-up */ {
    S: Valley,
    p: (u, lf) => {
      const back = u > 0.5;
      return {
        missing: [0, 1, 2],
        crane: {...CRANE, cable: 2.4, slew: 0.2},
        police: policeCar(CAR[0], 0),
        people: [
          person('officer1', [-25.55, 0.3, 0.05], {expr: 'neutral', nod: u > 0.25 && u < 0.5 ? 0.18 * Math.abs(Math.sin(lf * 0.4)) : 0, armL: [62, -45], reachL: back ? 0.3 : 0.2, armR: [14, 8], propL: back ? null : {kind: 'clipboard', ang: 0}}, Math.PI / 2 - 0.75),
          person('officer2', [-26.3, 0.3, -1.4], {expr: 'happy', armL: [10, 4], armR: u > 0.6 ? [160, -25] : [10, 4]}, faceTo([-26.3, 0, -1.4], [-24.9, 0, 4.9], 0.2)),
          person('foreman', [-23.75, 0.3, 0.0], {expr: 'happy', armL: [28, 40], armR: [62, -45], reachR: back ? 0.28 : 0.05, propR: back ? {kind: 'clipboard', ang: 0} : null}, -Math.PI / 2 + 0.75),
        ],
      };
    },
    cam: [K(0, [-24.9, 1.35, 4.9], [-24.9, 1.12, -0.4], 48), K(1, [-24.9, 1.35, 4.5], [-24.9, 1.12, -0.4], 46)],
    post: LIT,
    cut: true,
  },
  /* 20 The crew finishes the job, and drives away. — time-lapse: the bridge goes section by section; the trucks leave */ {
    S: Valley,
    p: (u) => {
      const n = Math.min(10, 1 + Math.floor(u * 1.25 * 10));
      const gone = u > 0.82;
      return {
        missing: Array.from({length: n}, (_, i) => i),
        site: !gone,
        showCrane: !gone,
        crane: {...CRANE, cable: 2.4 + Math.sin(u * 40) * 0.6, slew: 0.2 * Math.sin(u * 23)},
        police: gone ? null : policeCar(CAR[0], 0),
        flatbeds: gone ? [] : null,
        people: [],
      };
    },
    cam: [K(0, [8, 8, 27], [-6, 1, -3], 52), K(1, [8, 8, 27], [-6, 1, -3], 52)],
    post: LIT,
    cut: true,
  },
  /* 21 Only later does the railway check. Nobody ordered a bicycle path. — the inspector on the phone, flipping files */ {
    S: Office,
    p: (u, lf) => ({
      people: [person('inspector', [0.0, 0, -1.4], {expr: u < 0.5 ? 'neutral' : 'worried', armL: [70 + 10 * Math.sin(lf * 0.25), -50], reachL: 0.25, armR: [150, -150], propR: {kind: 'phone', ang: 170}}, faceTo([0, 0, -1.4], [1.25, 0, 2.7], -0.15))],
    }),
    cam: [K(0, [1.25, 1.5, 2.7], [0.35, 1.45, -1.5], 58), K(1, [0.95, 1.45, 1.9], [0.2, 1.4, -1.5], 50)],
    post: {...LIT, focus: 3.6 * S, range: 4, bokeh: 2},
  },
  /* 22 The papers were fake. — the copy on the desk; the red "FALEŠNÉ" stamp slams down on "fake" */ {
    S: Office,
    p: (u) => {
      const hit = 0.55; // ~ the word "fake" (49.94 s)
      const y = u < hit ? lerp(1.15, 0.798, sm(u / hit) ** 2) : lerp(0.798, 1.05, seg(u, hit + 0.05, 0.95));
      return {
        people: [],
        extra: (
          <group>
            <DeskPaper mark={u > hit ? 1 : 0} />
            <Stamp y={y} />
          </group>
        ),
      };
    },
    cam: [K(0, [0.2, 1.22, 0.0], [0.02, 0.795, -0.42], 40), K(1, [0.16, 1.16, -0.06], [0.02, 0.795, -0.42], 36)],
    post: LIT,
    cut: true,
  },
  /* 23a The thieves sold the bridge as scrap, for about six thousand dollars. — the scrapyard: the foreman pockets the cash */ {
    S: Yard,
    p: (u, lf) => ({
      people: [
        person('foreman', [0.1, 0.02, 0.3], {expr: 'happy', armL: [28, 40], armR: [lerp(70, 25, seg(u, 0.6, 0.9)), lerp(-70, -10, seg(u, 0.6, 0.9))], propR: u < 0.85 ? {kind: 'cash', ang: 0} : null}, faceTo([0.1, 0, 0.3], [0.6, 0, 5], 0.25)),
        person('lifter', [-1.1, 0.02, -3.6], {expr: 'happy', armL: [150 + 10 * Math.sin(lf * 0.4), 10], armR: [150 + 10 * Math.sin(lf * 0.4 + 1), 10]}, faceTo([-1.1, 0, -3.6], [0.6, 0, 5], 0)),
      ],
    }),
    cam: [K(0, [0.6, 1.0, 5.0], [0.2, 1.45, -3], 52), K(1, [0.5, 1.0, 4.3], [0.2, 1.4, -3], 48)],
    post: {...LIT, focus: 4.7 * S, range: 7, bokeh: 2.5},
  },
  /* 23b The railway says replacing it will cost millions. — the inspector at the empty valley, two cut stubs */ {
    S: Valley,
    p: () => ({
      missing: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
      site: false,
      showCrane: false,
      police: null,
      people: [person('inspector', [-13.4, 0.28, 0.6], {expr: 'shocked', armL: [25, -60], armR: [25, -60]}, Math.PI / 2 - 0.3)],
    }),
    cam: [K(0, [-17.3, 2.1, 3.3], [-6, -0.6, -0.4], 58), K(1, [-17.9, 2.5, 3.8], [-6, -0.8, -0.4], 60)],
    post: LIT,
    cut: true,
  },
  /* 24 They didn't hide from the police. They fooled them. — the officers eat sandwiches and wave the trucks goodbye */ {
    S: Valley,
    p: (u, lf) => {
      const tx = lerp(-24, -62, sm(u));
      return {
        missing: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
        site: false,
        police: policeCar(CAR[0], 0),
        crane: {...CRANE, position: [tx, 0, -11.5], rot: Math.PI, boomDeg: 4, slew: 0, cable: 1.2, load: null, outrig: 0},
        flatbeds: [{position: [tx + 12, 0, -11.5], rot: Math.PI, layers: 3}],
        people: [
          person('officer1', [-33.4, 0.3, -0.7], {expr: 'happy', armL: [14, 8], armR: [lerp(40, 150, 0.5 + 0.5 * Math.sin(lf * 0.2)), -150], propR: {kind: 'sandwich', ang: 0}}, faceTo([-33.4, 0, -0.7], [-29.5, 0, 2.2], 0.2)),
          person('officer2', [-34.9, 0.3, -1.4], {expr: 'happy', armL: [150 + 15 * Math.sin(lf * 0.5), 15], armR: [40, -70], propR: {kind: 'sandwich', ang: 0}}, faceTo([-34.9, 0, -1.4], [-29.5, 0, 2.2], -0.3)),
        ],
      };
    },
    cam: [K(0, [-30.6, 1.3, 1.6], [-35, 1.15, -1.6], 44), K(1, [-28.8, 1.7, 3.6], [-35, 1.1, -2.2], 50)],
    post: LIT,
    cut: true,
  },
];

// open valley: draw to the far ridge (about 2,000 units), so trees never cross the far plane on camera moves
CFG.forEach((c) => {
  if (c.S === Valley || c.S === Yard) {
    c.far = 2400;
    c.near = c.near || 0.5;
  }
});
const built = makeShort({CFG, starts: STARTS, end: END, audio: 'ep06/narration.wav', captions: CAPTIONS});
export const ShortBridge = built.Short;
export const BRIDGE_TOTAL = built.TOTAL;
