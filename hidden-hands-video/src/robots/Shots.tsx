// @ts-nocheck
// "8 billion robots" Short: 17 shots timed to Mike's voice (word times from ElevenLabs STT, 30 fps).
// Plan: robots-what-if/design/shot_plan.md. All set/actor numbers are Blender coords via B().
import * as THREE from 'three';
import React, {useMemo} from 'react';
import {AbsoluteFill, Audio, Sequence, Freeze, staticFile, useCurrentFrame} from 'remotion';
import {drawOpening} from './Opening.mjs';
import {Actor, preloadCast} from './RobotsKit';
import {Canvas9x16, Cam, Lights, B} from './Stage';
import {StreetSet, CrowdField, Counter, Billboard, Meter, ChargeHub, Town, FactorySet, Clock, ShopSet, OfficeSet, Desk, Chair, HomeSet, SchoolSet, Bench} from './Sets';
import {BBox, Box, Sign, Floor, flat, emit} from './SetKit';

// ------------------------------------------------------------------ helpers
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const lerp = (a, b, t) => a + (b - a) * t;
const lerpV = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const prog = (f, a, b, fn = ease) => fn(cl((f - a) / Math.max(1, b - a)));
// keyframes [[frame, [x,y,z]], ...] -> eased value
const kf = (f, keys) => {
  if (f <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [f0, v0] = keys[i], [f1, v1] = keys[i + 1];
    if (f <= f1) { const t = ease((f - f0) / (f1 - f0)); return Array.isArray(v0) ? lerpV(v0, v1, t) : lerp(v0, v1, t); }
  }
  return keys[keys.length - 1][1];
};
// handheld micro drift (blender units)
const drift = (f, s = 1, amp = 0.012) => [Math.sin(f * 0.071 + s) * amp, Math.sin(f * 0.053 + s * 2) * amp * 0.6, Math.sin(f * 0.047 + s * 3) * amp * 0.8];
const addV = (a, b) => a.map((v, i) => v + b[i]);
// blink: returns 'blink' for 3 frames roughly every 2.6-3.6 s, per-actor seed
const blink = (f, seed, face) => (((f + seed * 37) % (78 + (seed % 5) * 7)) < 3 ? 'blink' : face);
const br = (f, seed = 0) => f * 0.13 + seed;

// actor in Blender coords
const A = ({x, y, z = 0, rot = 0, ...p}) => <Actor position={B(x, y, z)} rotY={rot} {...p} />;

const Shot = ({mood, cam, children, shadow = 14, sun}) => (
  <AbsoluteFill>
    <Canvas9x16>
      <Lights mood={mood} shadowSize={shadow} sunPos={sun} />
      <Cam pos={B(...cam.pos)} target={B(...cam.target)} lens={cam.lens ?? 30} />
      {children}
    </Canvas9x16>
  </AbsoluteFill>
);

// ------------------------------------------------------------------ S01-S02 (0-102): walking, then everyone beside you turns: robots
const S01 = () => drawOpening(React.createElement, Shot, StreetSet, A, useCurrentFrame());

// ------------------------------------------------------------------ S03 (102-216): crane up over a crowd to the horizon + counters
const S03 = () => {
  const f = useCurrentFrame(); const g = f + 102;
  const up = prog(f, 0, 100);
  const up2 = prog(f, 0, 40);
  const camPos = [lerp(-1.0, -1.0, up2), lerp(-3.0, 9.0, up2), lerp(1.4, 8.6, up2)];
  const camTgt = [0, lerp(2.0, 24.0, up2), lerp(1.3, 9.3, up2)];
  const robotsN = 8e9 * easeOut(cl((g - 125) / 30)); // "కోట్ల" 4.4 s
  const humanShow = prog(g, 186, 194, easeOut); // "మనుషులంత" 6.3 s
  const near = [];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 9; c++) {
    const i = r * 9 + c; const robot = (r + c) % 2 === 1;
    const roles = robot ? ['robot_street', 'robot_home', 'robot_factory'] : ['yuva', 'amma', 'office', 'student', 'crowd_a', 'crowd_b', 'crowd_c', 'shopkeeper'];
    near.push(<A key={i} role={roles[(i * 7) % roles.length]} face={robot ? 'idle' : blink(f, i, (roles[(i * 7) % roles.length] === 'yuva' || roles[(i * 7) % roles.length] === 'amma' || roles[(i * 7) % roles.length] === 'office' || roles[(i * 7) % roles.length] === 'shopkeeper') ? 'calm' : (roles[(i * 7) % roles.length] === 'student' ? 'curious' : 'normal'))}
      x={-3.6 + c * 0.9 + (r % 2) * 0.3} y={r * 0.9} rot={(i * 23) % 30 - 15} breathe={br(f, i)} headTurn={Math.sin(f * 0.04 + i) * 10} />);
  }
  return (
    <Shot mood="day_street" cam={{pos: camPos, target: camTgt, lens: 30}} shadow={30} sun={[-10, 20, 8]}>
      <Floor size={160} colA="#D6CBBB" colB="#CDC1AF" grout="#ACA08E" cells={2} tile={2} />
      {near}
      <CrowdField rows={70} cols={60} gap={0.8} x0={-24} y0={3.6} />
      {Array.from({length: 9}, (_, i) => <BBox key={i} loc={[-30 + i * 7.5, 62, 6]} size={[6.5, 3, 12]} c={['#EDB98F', '#A9C9DE', '#F3E3B4', '#B9D8B5', '#E7B5C3'][i % 5]} />)}
      <Billboard robots={robotsN} humans={8e9 * humanShow} humanOn={humanShow > 0} />
    </Shot>
  );
};

// ------------------------------------------------------------------ S04 (216-306): yuva and the robot beside him; robot copies his head tilt
const S04 = () => {
  const f = useCurrentFrame(); const g = f + 216;
  const tilt = prog(f, 10, 24) * (1 - prog(f, 50, 62));
  const rtilt = prog(f, 18, 32) * (1 - prog(f, 56, 68));
  const look = prog(g, 268, 276); // "ఏం జరుగుతుంది" 9.0 s
  const camPos = addV(kf(f, [[0, [-1.6, -1.9, 1.3]], [90, [-1.25, -1.45, 1.3]]]), drift(f, 4));
  return (
    <Shot mood="day_street" cam={{pos: camPos, target: [0.3, 0.3, 1.12], lens: 32}} shadow={16} sun={[-8, 12, 6]}>
      <StreetSet />
      <A role="yuva" face={look > 0.5 ? 'curious' : blink(f, 2, 'worried')} x={0} y={0.1} z={0.12} rot={-35 + look * 10} headTilt={tilt * 14} headTurn={look * 18} breathe={br(f)} armL="down" armR={look > 0.5 ? 'show' : 'down'} />
      <A role="robot_street" face={blink(f, 5, rtilt > 0.3 ? 'scan' : 'idle')} x={0.35} y={-0.45} z={0.12} rot={-60} headTilt={rtilt * 18} headTurn={-25} breathe={br(f, 1)} />
      <A role="crowd_b" face="normal" x={-3.0 + f * 0.03} y={1.4} z={0.12} rot={90} walk={f * 0.4} />
      <A role="robot_factory" face="idle" x={-3.6 + f * 0.03} y={2.0} z={0.12} rot={90} walk={f * 0.4 + 1} />
    </Shot>
  );
};

// ------------------------------------------------------------------ S05-S07 (306-609): power hub, meter, town blackout
const PowerScene = ({f, g, cam, needle, slice, flash, out = 0, eyes = 0, showHub = true}) => (
  <Shot mood="night_cobalt" cam={cam} shadow={14} sun={[6, 10, 6]}>
    {showHub && <ChargeHub f={f} />}
    {showHub && <Meter needle={needle} slice={slice} flash={flash} />}
    {showHub && Array.from({length: 12}, (_, i) => {
      const r = Math.floor(i / 6), c = i % 6;
      return <A key={i} role={['robot_street', 'robot_home', 'robot_factory'][(r + c) % 3]} face={blink(f, i, 'work')} x={-2.8 + c * 1.12} y={-0.6 + r * 1.3} z={0.07} rot={0} breathe={br(f, i)} headTilt={Math.sin(f * 0.05 + i) * 4} />;
    })}
    <Town out={out} eyes={eyes} />
    <Floor size={120} plain color="#141A30" y={-0.01} />
  </Shot>
);
const S05 = () => {
  const f = useCurrentFrame(); const g = f + 306;
  const hit = prog(g, 320, 324, easeOut); // "దెబ్బ" 10.7 s
  const wob = g > 324 ? Math.sin((g - 324) * 0.9) * 8 * Math.exp(-(g - 324) * 0.12) : 0;
  const needle = lerp(-70, 45, hit) + wob;
  const camPos = addV(kf(f, [[0, [-3.4, -5.2, 1.6]], [14, [-3.4, -5.2, 1.6]], [20, [-2.6, -3.9, 1.75]], [63, [-2.4, -3.6, 1.8]]]), drift(f, 5));
  const sh = g >= 321 && g < 327 ? [Math.sin(g * 7.3) * 0.03, 0, Math.cos(g * 5.1) * 0.03] : [0, 0, 0];
  return <PowerScene f={g} g={g} cam={{pos: addV(camPos, sh), target: [0, 1.4, 1.9], lens: 27}} needle={needle} slice={false} flash={g > 345 ? (Math.floor(g / 3) % 2) : 0} />;
};
const S06 = () => {
  const f = useCurrentFrame(); const g = f + 369;
  const t = prog(f, 0, 110);
  const camPos = addV([lerp(-3.6, -1.2, t), lerp(-1.9, -3.2, t), lerp(0.8, 1.9, t)], drift(f, 6));
  const camTgt = [lerp(-1.6, 0, t), lerp(0.2, 2.3, t), lerp(0.85, 2.7, t)];
  return <PowerScene f={g} g={g} cam={{pos: camPos, target: camTgt, lens: 28}} needle={45 + Math.sin(g * 0.3) * 3} slice={g >= 462} flash={Math.floor(g / 4) % 2} />;
};
const S07 = () => {
  const f = useCurrentFrame(); const g = f + 489;
  const out = cl((g - 556) / 32); // blocks go dark 18.5 s -> 19.6 s
  const camPos = addV([lerp(-6.0, -4.6, f / 120), -6.0, lerp(3.2, 3.6, f / 120)], drift(f, 7, 0.02));
  return <PowerScene f={g} g={g} cam={{pos: camPos, target: [0, 12, 3.6], lens: 26}} needle={45} slice out={out} eyes={out >= 1 ? 1 : 0} showHub={false} />;
};

// ------------------------------------------------------------------ S08-S10 (609-870): factory
const FactoryScene = ({f, g, cam, workerTurn = 0, workerFace = 'work', clockSpeed = 0, envelope = 0, pages = 0, day = 1, pushing = false}) => (
  <Shot mood="indoor_warm" cam={cam} shadow={12} sun={[-4, 9, 6]}>
    <FactorySet f={f} day={day} />
    <Clock p={B(2.4, 4.08, 3.6)} r={0.55} hourAngle={clockSpeed * 0.083} minAngle={clockSpeed} />
    {/* wall calendar with flying pages */}
    <BBox loc={[4.4, 4.08, 3.0]} size={[0.9, 0.04, 1.1]} c="#FFFFFF" />
    <Sign p={B(4.4, 4.05, 3.3)} w={0.86} h={0.3} text="డిసెంబర్" fg="#FFFFFF" bg="#D9473F" size={120} />
    <Sign p={B(4.4, 4.04, 2.85)} w={0.7} h={0.6} text={String(1 + Math.floor(pages * 30))} fg="#2D1E28" size={420} />
    {pages > 0 && pages < 1 && Array.from({length: 6}, (_, k) => {
      const t = cl(pages * 6 - k); if (t <= 0 || t >= 1) return null;
      return <mesh key={k} position={B(4.4 + t * 1.2 * (k % 2 ? 1 : -1), 4.0 - t * 1.5, 2.9 + t * 1.2)} rotation={[t * 3, t * 4, t * 2]}><planeGeometry args={[0.7, 0.8]} /><meshBasicMaterial color="#FFFFFF" side={THREE.DoubleSide} transparent opacity={1 - t} /></mesh>;
    })}
    {/* pay envelope on the worker table, pushed away */}
    <BBox loc={[-1.1, -0.85, 0.6]} size={[1.0, 0.6, 0.05]} c="#C88A52" />
    {[-0.45, 0.45].map((sx) => <BBox key={sx} loc={[-1.1 + sx, -0.85, 0.3]} size={[0.05, 0.5, 0.6]} c="#4A4D58" />)}
    <group position={B(-1.1 + Math.min(envelope, 0.7) * 0.9, -0.85, 0.65 - Math.max(0, envelope - 0.7) / 0.3 * 0.63)} rotation={[0, envelope * 0.6, -Math.max(0, envelope - 0.7) * 3]}>
      <Box p={[0, 0, 0]} s={[0.5, 0.025, 0.3]} c="#F3E7C6" ink={0.008} />
      <Sign p={[0, 0.015, 0]} w={0.44} h={0.22} text="జీతం ₹" fg="#B0281E" size={190} rot={[-Math.PI / 2, 0, 0]} />
    </group>
    {/* workers on both sides of the belt */}
    <A role="robot_factory" face={workerFace} x={-1.1} y={-0.2} rot={lerp(180, 15, workerTurn)} armL={workerTurn > 0.5 ? 'down' : [0.2, 0.42, 0.42 + Math.sin(f * 0.6) * 0.06]} armR={pushing ? 'point' : workerTurn > 0.5 ? 'wave' : [0.2, 0.42, 0.42 + Math.cos(f * 0.6) * 0.06]} breathe={br(f)} />
    {[-3.2, 1.4].map((x, i) => <A key={i} role="robot_factory" face={blink(f, i + 2, 'work')} x={x} y={-0.2} rot={180} armL={[0.2, 0.42, 0.42 + Math.sin(f * 0.6 + i) * 0.06]} armR={[0.2, 0.42, 0.42 + Math.cos(f * 0.6 + i) * 0.06]} breathe={br(f, i)} />)}
    {[-2.2, 0.4, 3.0].map((x, i) => <A key={'b' + i} role={['robot_street', 'robot_home', 'robot_factory'][i]} face="idle" x={x} y={1.8} rot={0} armL="show" armR="show" headTilt={Math.sin(f * 0.1 + i) * 6} />)}
    <A role="robot_street" face="happy" x={4.6 - ((f * 0.012) % 0.6)} y={0.8} z={0.76} rot={-20} armL="down" armR="wave" />
  </Shot>
);
const S08 = () => {
  const f = useCurrentFrame(); const g = f + 609;
  const t = prog(f, 0, 96, (x) => x);
  const camPos = addV([lerp(-4.8, -2.2, t), -1.55, 1.05], drift(f, 8));
  return <FactoryScene f={g} g={g} cam={{pos: camPos, target: [lerp(-2.6, 0.2, t), 0.6, 0.95], lens: 30}} />;
};
const S09 = () => {
  const f = useCurrentFrame(); const g = f + 705;
  const turn = prog(f, 2, 9, easeOut);
  const camPos = addV(kf(f, [[0, [-0.4, -2.0, 0.9]], [5, [-0.7, -1.55, 1.15]]]), drift(f, 9));
  return <FactoryScene f={g} g={g} cam={{pos: camPos, target: [-1.1, -0.2, 1.05], lens: 35}} workerTurn={turn} workerFace={turn > 0.5 ? 'happy' : 'work'} />;
};
const S10 = () => {
  const f = useCurrentFrame(); const g = f + 735;
  const spin = f * 0.55; // a full "day" flies by
  const day = 0.5 + 0.5 * Math.cos(f * 0.09);
  const env = prog(g, 822, 840, (x) => x); // "జీతం లేదు" 27.2 s
  const pages = prog(g, 843, 866, (x) => x); // "సెలవు లేదు" 28.1 s
  const part = g < 815 ? 0 : g < 843 ? 1 : 2;
  const camPos = addV(part === 0 ? kf(f, [[0, [0.3, 0.9, 2.7]], [79, [0.7, 1.3, 2.8]]]) : part === 1 ? kf(g, [[815, [-0.2, -2.5, 1.6]], [842, [-0.4, -2.3, 1.5]]]) : kf(g, [[843, [2.6, 1.2, 3.0]], [870, [2.9, 1.6, 3.0]]]), drift(f, 10));
  const tgt = part === 0 ? [2.4, 4.08, 3.3] : part === 1 ? [-1.0, -0.6, 0.75] : [4.4, 4.0, 2.9];
  return <FactoryScene f={g} g={g} cam={{pos: camPos, target: tgt, lens: part === 0 ? 26 : 32}} pushing={part === 1 && env < 1} clockSpeed={spin} day={day} envelope={env} pages={pages} workerTurn={1} workerFace={g >= 815 ? 'work' : 'happy'} />;
};

// ------------------------------------------------------------------ S11 (870-972): shop prices crash
const S11 = () => {
  const f = useCurrentFrame(); const g = f + 870;
  const tags = [prog(g, 875, 881, easeOut), prog(g, 897, 903, easeOut), prog(g, 918, 924, easeOut)]; // shirt 29.2, phone 29.9, house 30.6
  // tags indexes in set: 0 house, 1 phone, 2 shirt
  const tagState = [tags[2], tags[1], tags[0]];
  const cheap = g >= 945;
  const camPos = addV(kf(f, [[0, [2.2, -2.3, 1.95]], [22, [1.4, -2.3, 1.95]], [42, [0.9, -2.6, 2.05]], [62, [1.4, -4.2, 2.0]]]), drift(f, 11));
  const tgt = kf(f, [[0, [1.5, -0.2, 1.25]], [22, [0.6, -0.2, 1.3]], [42, [-0.9, -0.2, 1.35]], [62, [-0.3, 0.2, 1.3]]]);
  return (
    <Shot mood="office_sunbeam" cam={{pos: camPos, target: tgt, lens: 30}} shadow={10} sun={[4, 9, 7]}>
      <ShopSet tags={tagState} />
      <A role="shopkeeper" face={cheap ? 'shock' : blink(f, 4, 'calm')} x={-0.2} y={1.0} z={0.45} rot={0} armL={cheap ? 'up' : 'hips'} armR={cheap ? 'shrug' : 'hips'} breathe={br(f)} />
      <A role="yuva" visible={f >= 55} face={cheap ? 'happy' : blink(f, 1, 'curious')} x={-0.35} y={-1.7} rot={30} armR={cheap ? 'point' : 'down'} breathe={br(f, 2)} bob={cheap ? Math.abs(Math.sin(f * 0.4)) * 0.02 : 0} />
    </Shot>
  );
};

// ------------------------------------------------------------------ S12-S13, S16 (972-1128, 1245-1272): office
const DESKS = [[-2.4, 0.2], [-0.4, 0.2], [1.6, 0.2], [-2.4, 1.8], [-0.4, 1.8], [1.6, 1.8]];
const typing = (f, i) => [[0.2, 0.40, 0.46 + Math.sin(f * 0.9 + i) * 0.04], [0.2, 0.40, 0.46 + Math.cos(f * 0.9 + i) * 0.04]];
const OfficeScene = ({f, cam, worker, robotsAt = [1, 2, 3, 4, 5], emptyChair = false, tapper = null}) => (
  <Shot mood="office_sunbeam" cam={cam} shadow={12} sun={[5, 10, 7]}>
    <OfficeSet />
    {DESKS.map(([x, y], i) => <Desk key={i} x={x} y={y} flip chair={i === 0 && !emptyChair} />)}
    {robotsAt.map((i) => {
      const [x, y] = DESKS[i]; const [aL, aR] = typing(f, i);
      return <A key={i} role={i % 2 ? 'robot_home' : 'robot_street'} face={blink(f, i, 'work')} x={x} y={y + 0.55} rot={180 + 180} armL={aL} armR={aR} breathe={br(f, i)} />;
    })}
    {worker}
    {tapper}
  </Shot>
);
const S12 = () => {
  const f = useCurrentFrame(); const g = f + 972;
  const walkIn = prog(f, 0, 16); const tap = f > 18 && f < 34; const turned = prog(f, 22, 28);
  const [aL, aR] = typing(f, 9);
  const worker = <A role="office" face={turned > 0.5 ? 'worried' : blink(f, 2, 'calm')} x={-2.4} y={0.95} sit={0.5} rot={0} headTurn={turned * -55} armL={turned > 0.5 ? 'hold' : aL} armR={turned > 0.5 ? 'hold' : aR} breathe={br(f)} />;
  const tapper = <A role="robot_street" face={turned > 0.5 ? 'happy' : 'idle'} x={lerp(-0.2, -1.75, walkIn)} y={0.95} rot={lerp(-90, -60, walkIn)} walk={walkIn < 1 ? f * 0.45 : null} armR={tap ? 'tap' : (turned > 0.8 ? 'point' : 'down')} breathe={br(f, 3)} />;
  const camPos = addV(kf(f, [[0, [-0.5, -1.5, 1.35]], [57, [-0.85, -1.15, 1.32]]]), drift(f, 12));
  return <OfficeScene f={g} cam={{pos: camPos, target: [-2.05, 0.9, 1.0], lens: 32}} worker={worker} tapper={tapper} />;
};
const S13 = () => {
  const f = useCurrentFrame(); const g = f + 1029;
  const wx = -2.0 + f * 0.022; const wy = -1.25;
  const worker = (
    <group>
      <A role="office" face={blink(f, 2, 'worried')} x={wx} y={wy} rot={90 - 20} walk={f * 0.36} stride={0.12} armL="hold" armR="hold" headTilt={-6} breathe={br(f)} />
      <BBox loc={[wx + 0.2, wy - 0.02, 0.78]} size={[0.45, 0.32, 0.30]} c="#B98A55" rz={THREE.MathUtils.degToRad(70)} />
    </group>
  );
  const sitter = <A role="robot_street" face={blink(f, 7, 'work')} x={-2.4} y={0.95} sit={0.5} rot={0} armL={typing(f, 7)[0]} armR={typing(f, 7)[1]} />;
  const camPos = addV([wx + 2.6, -3.4, 1.45], drift(f, 13));
  return <OfficeScene f={g} cam={{pos: camPos, target: [wx + 0.2, wy + 0.4, 1.05], lens: 30}} worker={worker} tapper={sitter} />;
};
const S16 = () => {
  const f = useCurrentFrame(); const g = f + 1245;
  const camPos = addV(kf(f, [[0, [-3.4, -1.3, 2.3]], [27, [-3.2, -1.1, 2.2]]]), drift(f, 16));
  return (
    <OfficeScene f={g} cam={{pos: camPos, target: [-2.3, 1.2, 0.55], lens: 30}} emptyChair robotsAt={[1, 2, 3, 4, 5]}
      worker={<group position={B(-2.4, 1.3, 0)} rotation={[0, f * 0.07, 0]}><Chair x={0} y={0} /></group>} />
  );
};

// ------------------------------------------------------------------ S14 (1128-1212): idle city
const S14 = () => {
  const f = useCurrentFrame(); const g = f + 1128;
  const up = prog(f, 0, 84);
  const camPos = [lerp(-4.6, -6.5, up), lerp(-1.4, -4.2, up), lerp(1.35, 6.5, up)];
  const tgt = [lerp(-0.6, 1.0, up), lerp(0.9, 1.0, up), lerp(0.85, 0.2, up)];
  const sitters = [['yuva', -5.0], ['amma', -4.4], ['crowd_a', -1.5], ['student', -0.9], ['crowd_c', 2.7], ['office', 3.3], ['crowd_b', 7.7], ['shopkeeper', 8.3]];
  return (
    <Shot mood="day_street" cam={{pos: camPos, target: tgt, lens: 28}} shadow={20} sun={[-8, 12, 6]}>
      <StreetSet idle lamps={false} />
      {sitters.map(([r, x], i) => <A key={i} role={r} face={blink(f, i, 'bored')} x={x} y={1.55} sit={0.47} rot={0} armL="belly" armR="belly" headTilt={-8 + Math.sin(f * 0.03 + i) * 4} breathe={br(f, i)} />)}
      {[['robot_street', 6, -0.3], ['robot_home', -8, 0.4], ['robot_factory', 3, 0.1], ['robot_street', -2, -0.5], ['robot_home', 10, 0.0]].map(([r, x0, y], i) => (
        <A key={'r' + i} role={r} face="idle" x={x0 + (i % 2 ? 1 : -1) * f * 0.03} y={y} z={0.12} rot={i % 2 ? 90 : -90} walk={f * 0.42 + i} armL="hold" armR="hold" />
      ))}
      {[['crowd_a', -3, 1.0], ['student', 5.4, 1.2]].map(([r, x, y], i) => <A key={'k' + i} role={r} face={blink(f, i + 9, 'bored')} x={x} y={y} sit={0.14} z={0.12} rot={0} armL="belly" armR="belly" headTilt={-12} />)}
    </Shot>
  );
};

// ------------------------------------------------------------------ S15 (1212-1245): home
const S15 = () => {
  const f = useCurrentFrame(); const g = f + 1212;
  const stir = [[0.25, 0.48, 0.50 + Math.sin(f * 0.5) * 0.05], [0.18, 0.46, 0.46]];
  const camPos = addV(kf(f, [[0, [1.2, -2.9, 1.35]], [33, [1.0, -2.6, 1.33]]]), drift(f, 15));
  return (
    <Shot mood="indoor_warm" cam={{pos: camPos, target: [0.55, 0.6, 0.8], lens: 20}} shadow={10} sun={[-4, 8, 6]}>
      <HomeSet f={g} />
      <A role="robot_home" face={blink(f, 3, 'happy')} x={1.55} y={0.75} rot={90} armL={stir[0]} armR={stir[1]} breathe={br(f)} />
      <A role="amma" face={blink(f, 1, 'bored')} x={-1.1} y={0.25} sit={0.52} rot={0} armL="belly" armR="belly" headTilt={-6} breathe={br(f, 1)} />
      <A role="yuva" face={blink(f, 6, 'bored')} x={-0.1} y={0.25} sit={0.52} rot={0} armL="hips" armR="hips" headTilt={8} breathe={br(f, 2)} />
    </Shot>
  );
};

// ------------------------------------------------------------------ S17 (1272-1333): school, end
const S17 = () => {
  const f = useCurrentFrame(); const g = f + 1272;
  const close = prog(g, 1284, 1292, easeOut); // "చదువుకోవాల్సిన" 42.6 s
  const down = prog(g, 1296, 1312);
  const camPos = addV(kf(f, [[0, [-1.6, -3.4, 1.55]], [60, [-2.2, -2.3, 1.25]]]), drift(f, 17));
  return (
    <Shot mood="indoor_warm" cam={{pos: camPos, target: kf(f, [[0, [0.0, 0.9, 1.1]], [60, [-1.5, 0.1, 0.85]]]), lens: 27}} shadow={10} sun={[-4, 8, 6]}>
      <SchoolSet bookOpen={1 - close} />
      <A role="robot_street" face={blink(f, 3, 'happy')} x={1.9} y={0.9} rot={-110} armL="down" armR={Math.floor(f / 20) % 2 ? 'point' : 'show'} headTurn={-20} breathe={br(f)} />
      <A role="student" face={down > 0.3 ? 'bored' : blink(f, 1, 'bored')} x={-1.6} y={0.3} sit={0.5} rot={0} armL="hold" armR="hold" lean={down * 24} headTilt={down * 16} breathe={br(f, 1)} />
      <A role="crowd_c" face={blink(f, 4, 'bored')} x={0.4} y={0.3} sit={0.5} rot={0} armL="belly" armR="hold" lean={8} headTilt={-10} breathe={br(f, 2)} />
    </Shot>
  );
};

// ------------------------------------------------------------------ timeline
export const SHOTS = [
  ['S01', 0, 102, S01], ['S03', 102, 216, S03], ['S04', 216, 306, S04], ['S05', 306, 369, S05], ['S06', 369, 489, S06],
  ['S07', 489, 609, S07], ['S08', 609, 705, S08], ['S09', 705, 735, S09], ['S10', 735, 870, S10], ['S11', 870, 972, S11],
  ['S12', 972, 1029, S12], ['S13', 1029, 1128, S13], ['S14', 1128, 1212, S14], ['S15', 1212, 1245, S15], ['S16', 1245, 1272, S16],
  ['S17', 1272, 1333, S17],
];
export const ROBOTS_FRAMES = 1333;
// shot starts in frames (read by the video-logic-check tools)
const STARTS = [0, 102, 216, 306, 369, 489, 609, 705, 735, 870, 972, 1029, 1128, 1212, 1245, 1272];

export const RobotsShort = ({audio = true, only = null}) => {
  useMemo(() => preloadCast(), []);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {SHOTS.filter(([id]) => !only || only.includes(id)).map(([id, a, b, C]) => (
        <Sequence key={id} from={a} durationInFrames={b - a} name={id}><C /></Sequence>
      ))}
      {audio && <Audio src={staticFile('audio/robots_vo.mp3')} />}
    </AbsoluteFill>
  );
};

// probe helper: render the shot that owns global frame g at its local frame (Sequence offset trick; Freeze did not reach nested hooks)
export const ShotAt = ({g}) => {
  useMemo(() => preloadCast(), []);
  const i = useCurrentFrame();
  const s = SHOTS.find(([, a, b]) => g >= a && g < b) || SHOTS[SHOTS.length - 1];
  const C = s[3];
  const local = g - s[1];
  return <AbsoluteFill style={{background: '#000'}}><Sequence from={i - local}><C /></Sequence></AbsoluteFill>;
};
