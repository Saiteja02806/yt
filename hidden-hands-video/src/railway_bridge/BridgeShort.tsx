// @ts-nocheck
// "They stole a whole railway bridge" — Telugu Short (2 Dec 2026). Script te v3 (locked), user's Mike take.
// 32 shots from ideas/hidden-hands/stolen-bridge-storyboard.md, cut on the word times in words.json.
// Render with --public-dir D:/railway-work/public
import * as THREE from 'three';
import React, {useLayoutEffect, useRef, useState} from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig, continueRender, delayRender} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useFrame, useThree} from '@react-three/fiber';
import {EffectComposer, N8AO, DepthOfField, Bloom, HueSaturation, BrightnessContrast, Vignette} from '@react-three/postprocessing';
import {BridgeActor} from './BridgeCast';
import {Valley, Bridge, Abutments, Track, Crane, craneTip, Lorry, PoliceCar, Chunk, Rail, DocPage, PLAT, CRANE_POS} from './BridgeValley';
import WORDS from './words.json';

export const BR_END = 59.5;
export const BR_FRAMES = Math.round(BR_END * 30);
const P = PLAT;

const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
const lerp = (a, b, t) => a + (b - a) * t;
const kf = (t, keys) => {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [t0, v0] = keys[i], [t1, v1] = keys[i + 1];
    if (t <= t1) { const u = ease((t - t0) / Math.max(1e-6, t1 - t0)); return Array.isArray(v0) ? v0.map((v, k) => lerp(v, v1[k], u)) : lerp(v0, v1, u); }
  }
  return keys[keys.length - 1][1];
};
const add = (a, b) => a.map((v, i) => v + b[i]);
const osc = (T, f = 1.8, s = 0) => 0.5 + 0.5 * Math.sin(T * f * Math.PI * 2 + s);
const W = (s) => s;   // word-time marker (keeps the numbers readable)

const Gate = () => {
  const [h] = useState(() => delayRender('bridge_short'));
  const n = useRef(0);
  useFrame(() => { n.current += 1; if (n.current === 3) continueRender(h); });
  return null;
};
const Cam = ({pos, target, fov}) => {
  const {camera} = useThree();
  useLayoutEffect(() => {
    camera.fov = fov; camera.near = 0.03; camera.far = 300;
    camera.position.set(...pos); camera.lookAt(...target); camera.updateProjectionMatrix();
  }, [pos.join(), target.join(), fov]);
  return null;
};

// living actor: breathing, talk bounce, sway, blinks, small head turns (every visible person moves)
const Live = ({T, seed = 0, face, energy = 1, ...p}) => {
  const blink = ((Math.floor(T * 30) + seed * 41) % 90) < 3;
  const br = 1 + Math.sin(T * 2.6 + seed) * 0.007 * energy;   // v6: feet stay planted (the |sin| hop read as jumping legs)
  const sq = 1 / Math.sqrt(br);
  return (
    <group>
      <BridgeActor {...p} face={blink && !(p.noBlink) ? (FACE_BLINK[p.role] || face) : face}
        lean={(p.lean || 0) + Math.sin(T * 1.6 + seed) * 3 * energy}
        headTilt={(p.headTilt || 0) + Math.sin(T * 1.9 + seed) * 6 * energy}
        headTurn={(p.headTurn || 0) + Math.sin(T * 1.1 + seed * 2) * 9 * energy}
        scale={[sq, br, sq]} />
    </group>
  );
};
const FACE_BLINK = {boss: 'blink'};

// gas-cutter sparks (ballistic streaks + flicker light)
const rnd = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const SPARK_GEO = new THREE.CylinderGeometry(0.006, 0.003, 1, 5);
const HOT = new THREE.MeshBasicMaterial({color: '#FFF6CC', toneMapped: false, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false});
const ORG = new THREE.MeshBasicMaterial({color: '#FF9424', toneMapped: false, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false});
const UP = new THREE.Vector3(0, 1, 0);
const Sparks = ({T, t0, o, n = 80, k = 1}) => {
  if (T < t0) return null;
  const out = [];
  for (let i = 0; i < n; i++) {
    const life = 0.5, age = ((T - t0) + i * (life / n)) % life;
    const az = rnd(i, 1) * Math.PI * 2, el = -0.3 + rnd(i, 2) * 1.1, sp = (1.6 + rnd(i, 3) * 2.2) * k;
    const v0 = [Math.cos(az) * Math.cos(el) * sp, Math.sin(el) * sp, Math.sin(az) * Math.cos(el) * sp];
    const pos = [o[0] + v0[0] * age, o[1] + v0[1] * age - 4.9 * age * age, o[2] + v0[2] * age];
    const vv = new THREE.Vector3(v0[0], v0[1] - 9.8 * age, v0[2]);
    const q = new THREE.Quaternion().setFromUnitVectors(UP, vv.clone().normalize());
    out.push(<mesh key={i} geometry={SPARK_GEO} material={age < 0.18 ? HOT : ORG} position={pos} quaternion={q} scale={[k, Math.min(0.14, vv.length() * 0.03) * k, k]} />);
  }
  return <group>{out}
    <mesh position={o}><sphereGeometry args={[0.05 * k, 12, 10]} /><meshBasicMaterial color="#FFFFFF" toneMapped={false} /></mesh>
    <pointLight position={o} color="#FFB45A" intensity={4 + 2 * Math.abs(Math.sin(T * 47))} distance={4} decay={2} /></group>;
};
const Flame = ({o}) => <group position={o}><mesh rotation={[0, 0, 0]}><coneGeometry args={[0.025, 0.12, 10]} /><meshBasicMaterial color="#7FD4FF" toneMapped={false} /></mesh>
  <pointLight color="#9AD8FF" intensity={1.2} distance={1.5} decay={2} /></group>;

// a cartoon arm reaching into an insert: plum stick from `from` to the hand ball at `hand`
const ARM_M = new THREE.MeshBasicMaterial({color: '#2D1E28'});
const Arm = ({hand, from, r = 0.009, hr = 0.022}) => {
  const A = new THREE.Vector3(...from), B = new THREE.Vector3(...hand), d = B.clone().sub(A), L = d.length();
  const q = new THREE.Quaternion().setFromUnitVectors(UP, d.clone().normalize());
  return <group>
    <mesh position={A.clone().add(B).multiplyScalar(0.5).toArray()} quaternion={q} material={ARM_M}><cylinderGeometry args={[r, r, L, 10]} /></mesh>
    <mesh position={hand} material={ARM_M}><sphereGeometry args={[hr, 16, 12]} /></mesh>
  </group>;
};

// slings from the hook to the four top corners of the lifted bridge
const Slings = ({hook, lift}) => {
  const pts = [[-5, P + 2.4 + lift, -1.6], [-5, P + 2.4 + lift, 1.6], [5, P + 2.4 + lift, -1.6], [5, P + 2.4 + lift, 1.6]];
  return <group>{pts.map((q, i) => {
    const A = new THREE.Vector3(...hook), B = new THREE.Vector3(...q), d = B.clone().sub(A), L = d.length();
    const qq = new THREE.Quaternion().setFromUnitVectors(UP, d.normalize());
    return <mesh key={i} position={A.clone().add(B).multiplyScalar(0.5).toArray()} quaternion={qq}><cylinderGeometry args={[0.025, 0.025, L, 6]} /><meshStandardMaterial color="#2A2630" /></mesh>;
  })}</group>;
};

// world positions
const BOSS = [9.6, P, 4.4], SGT = [10.8, P, 6.2], YNG = [11.6, P, 6.7], TORCH = [8.7, P, 3.5], DRV = [10.5, P, 3.4];
const CAR_STOP = [12.4, P, 9.0];
const YAW = Math.atan2(-(0 - CRANE_POS[2]), 0 - (CRANE_POS[0] - 0.4));      // boom points at the bridge centre
const FLY_PAGE = (t) => [lerp(9.4, 8.6, t), P + 1.2 + Math.sin(t * 9) * 0.2 + t * 0.6, lerp(4.4, 1.0, t)];

// one function per shot: (t = time in shot, T = global) -> {set, cam}
const S = [];
const shot = (start, fn) => S.push([start, fn]);
const world = (o = {}) => (
  <Valley>
    <Abutments stubs={o.stubs} />
    {!o.noBridge && <Bridge gone={o.gone || 0} lift={o.lift || 0} tilt={o.tilt || 0} swing={o.swing || 0} />}
    <Track railsCut={o.railsCut || 0} />
    {o.crane && <Crane yaw={YAW} elev={o.elev ?? 0.56} cable={o.cable ?? 3} L={14}>{o.hookChunk && <Chunk p={[0, -1.0, 0]} s={0.8} />}</Crane>}
    {o.lorries !== false && o.lorries && <group position={[o.lorryX || 0, 0, 0]}>
      <Lorry p={[17.6, P, 2.6]} col="#2E6FB8" load={o.load || 0} sag={o.sag || 0} />
      <Lorry p={[17.6, P, 6.6]} col="#C8382E" load={Math.max(0, (o.load || 0) - 1)} sag={(o.sag || 0) * 0.7} />
    </group>}
    {o.car && <PoliceCar p={o.car} rotY={o.carRot ?? Math.PI / 2} light={o.light || 0} />}
    {o.extra}
  </Valley>
);

// 1 HOOK: the whole bridge rises off its piers on the crane hook
shot(0.0, (t, T) => {
  const lift = 0.3 + ease(cl(t / 2.18)) * 2.6, tip = craneTip(YAW, 0.56, 14), hook = [tip[0], P + 2.4 + lift + 2.2, tip[2]];
  return {set: world({crane: true, cable: tip[1] - hook[1], lift, swing: Math.sin(T * 2.2) * 0.02, tilt: Math.sin(T * 1.7) * 0.015, car: CAR_STOP, lorries: true,
    extra: <><Slings hook={hook} lift={lift} />
      <Live T={T} role="sergeant" face="calm" position={[10.9, P, 8.2]} rotY={-90} armL="hips" armR="hips" headTilt={-14} seed={3} />
      <Live T={T} role="young" face="curious" position={[10.9, P, 9.6]} rotY={-90} armL="hips" armR="hips" headTilt={-18} seed={4} /></>}),
    cam: {pos: kf(t, [[0, [-3.6, 1.0, 17]], [2.2, [-3.0, 1.4, 14.6]]]), target: [0.5, 5.4 + t * 0.4, 0], fov: 56}};
});
// 2 the boss grins and waves "up, up"
shot(2.18, (t, T) => {
  const lift = 2.9 + t * 0.3, tip = craneTip(YAW, 0.56, 14), hook = [tip[0], P + 2.4 + lift + 2.2, tip[2]];
  return {set: world({crane: true, cable: tip[1] - hook[1], lift, swing: Math.sin(T * 2.2) * 0.02, car: CAR_STOP, lorries: true,
    extra: <><Slings hook={hook} lift={lift} />
      <Live T={T} role="boss" face="grin" position={[9.0, P, 2.6]} rotY={40} armL="hips" armR={['up', 'wave', osc(T, 2.2)]} propR={null} propL="clipboard" headTilt={-12} seed={1} energy={1.3} /></>}),
    cam: {pos: kf(t, [[0, [11.0, P + 0.8, 5.2]], [1.34, [10.8, P + 0.85, 4.9]]]), target: [8.7, P + 1.7, 2.2], fov: 48}};
});
// 3 the two officers lean on their car, heads following the floating bridge
shot(3.52, (t, T) => {
  const lift = 3.2 + t * 0.25, tip = craneTip(YAW, 0.56, 14), hook = [tip[0], P + 2.4 + lift + 2.2, tip[2]];
  return {set: world({crane: true, cable: tip[1] - hook[1], lift, car: CAR_STOP, lorries: true,
    extra: <><Slings hook={hook} lift={lift} />
      <Live T={T} role="sergeant" face="calm" position={[11.0, P, 8.4]} rotY={-110} armL="hips" armR="hips" headTilt={-16} headTurn={kf(t, [[0, 10], [2.6, -18]])} lean={-6} seed={3} />
      <Live T={T} role="young" face="curious" position={[11.0, P, 9.7]} rotY={-120} armL="hold" armR="hips" headTilt={-20} headTurn={kf(t, [[0, 14], [2.6, -14]])} lean={-4} seed={4} /></>}),
    cam: {pos: kf(t, [[0, [6.7, P + 1.2, 12.4]], [2.6, [7.0, P + 1.2, 12.0]]]), target: [11.0, P + 1.3, 9.05], fov: 46}};
});
// 4 BEFORE: the quiet valley, intact bridge
shot(6.14, (t, T) => ({set: world({}), cam: {pos: kf(t, [[0, [-15, 10.5, 21]], [2.4, [-13.4, 10.0, 19.4]]]), target: [1.5, 2.6, 0], fov: 42}}));
// 5 rusty rail on the quiet line
shot(8.54, (t, T) => ({set: world({}),   // v9: bird removed (user, 3 Dec 2026)
  cam: {pos: kf(t, [[0, [-11.6, P + 0.55, 1.9]], [2.22, [-12.4, P + 0.5, 1.8]]]), target: [-15.6, P + 0.25, 0.6], fov: 38}}));
// 6 the convoy rolls in, three men jump down
shot(10.76, (t, T) => {
  const dx = (1 - ease(cl(t / 1.6))) * 8;
  const pan = ease(cl((t - 1.15) / 0.7));
  const men = t > 1.1;  // spawn while the camera still looks at the lorries (no pop-in)
  return {set: world({crane: true, elev: 0.2, cable: 1.2, lorries: true, lorryX: dx,
    extra: <>
      {/* crane rolls in too */}
      {men && <><Live T={T} role="boss" face="grin" position={[9.6, P, 3.0]} rotY={-60} armL="hips" armR="wave" propL="clipboard" propR={null} seed={1} />
        <Live T={T} role="torch" face="calm" position={[10.5, P, 2.3]} rotY={-80} armL="hips" armR="hold" seed={2} />
        <Live T={T} role="driver" face="happy" position={[11.3, P, 3.2]} rotY={-70} armL="hips" armR="hips" seed={5} /></>}
    </>}),
    cam: {pos: kf(t, [[0, [13.6, P + 1.9, 10.6]], [1.15, [13.0, P + 1.8, 10.0]], [1.85, [11.3, P + 1.6, 8.1]], [2.6, [11.1, P + 1.55, 7.7]]]),
      target: [lerp(16.6 + dx * 0.9, 10.5, pan), P + lerp(1.0, 1.1, pan), lerp(4.4, 2.9, pan)], fov: 50}};
});
// 7 the torch man lights the gas cutter at a girder
const CUTPT = [5.02, P + 0.96, 1.6];   // v5: the joint between panels 5|6; he stands on panel 5
shot(13.36, (t, T) => ({set: world({crane: true, elev: 0.56, cable: 4, lorries: true,
  extra: <><Live T={T} role="torch" face="focus" position={[4.5, P + 0.07, 0.8]} rotY={35} armL="hold" armR="point" seed={2} energy={0.6} />
    {t > 0.5 && <Flame o={[CUTPT[0], CUTPT[1] - 0.02, CUTPT[2] - 0.12]} />}</>}),
  cam: {pos: kf(t, [[0, [6.35, P + 1.5, 1.25]], [1.18, [6.2, P + 1.45, 1.25]]]), target: [4.6, P + 0.85, 0.95], fov: 50}}));
// 8 the cutter slices, sparks, a section drops on "కోసేస్తారు"
shot(14.54, (t, T) => {
  const drop = cl((T - 15.5) / 0.6);
  return {set: world({crane: true, elev: 0.56, cable: 4, lorries: true, gone: T > 15.5 ? 1 : 0,
    extra: <><Live T={T} role="torch" face="focus" position={[4.5, P + 0.07, 0.8]} rotY={35} armL="hold" armR="point" seed={2} energy={0.6} />
      {T < 15.5 && <Sparks T={T} t0={14.54} o={[CUTPT[0], CUTPT[1], CUTPT[2] - 0.1]} />}
      {T >= 15.5 && <Chunk p={[6.0, P + 0.2 - 3 * drop * drop, 0]} r={[0, 0, drop * 0.6]} s={1} />}</>}),
    cam: {pos: add(kf(t, [[0, [7.15, P + 1.65, 1.35]], [2.0, [6.95, P + 1.6, 1.3]]]), [Math.sin(T * 31) * 0.01, Math.cos(T * 27) * 0.008, 0]), target: [4.75, P + 0.8, 1.0], fov: 52}};
});
// 9 crowbars under a rail, it pops loose
shot(16.58, (t, T) => {
  const pop = cl((t - 0.5) / 0.3);
  return {set: world({crane: true, elev: 0.56, cable: 4, lorries: true, gone: 2,
    extra: <><Live T={T} role="boss" face="grin" position={[9.6, P, -1.35]} rotY={30} armL="pull" armR="pull" propR="crowbar" propL={null} lean={14 - pop * 10} seed={1} />
      <Live T={T} role="torch" face="focus" position={[11.0, P, -1.35]} rotY={20} armL="pull" armR="pull" propR="crowbar" lean={14 - pop * 10} seed={2} />
      <Rail p={[11, P + 0.2 + pop * 0.25, -0.72]} r={[0, 0, pop * 0.05]} L={4} /></>}),
    cam: {pos: kf(t, [[0, [13.4, P + 1.15, 1.4]], [1.12, [13.1, P + 1.12, 1.2]]]), target: [10.3, P + 0.7, -1.0], fov: 50}};
});
// 10 rail after rail onto the lorry (clang on each "పట్టా")
// v9 (user, 3 Dec 2026): the rail went THROUGH both heads (arms 'up', rail at head height) and the torch man still held
// his gas cutter. Now: a one-handed side carry at hip height, the rail runs along the walk on the camera side, R_OFF clear
// of both bodies, each near hand IK-locked onto the rail head, the far arm out for balance, no props. Two trips joined by
// a real cut at 0.9 s (on the second rail_clang) instead of a mid-shot teleport; walk speed matches the stride (no skating).
const CARRY_H = 0.62, R_OFF = 0.31, RAIL_Z = 1.95;           // hand height above PLAT, rail offset from each body, rail line
const LEGS = {boss: 0.46 * 1.02 * 1.08, torch: 0.44 * 1.06 * 1.2};   // W*bh*leg from castSpec (body-group origin height)
const carryArm = (role) => ({at: [-R_OFF, CARRY_H - LEGS[role], 0.0], bend: [-0.8, 0.1, -0.3]});
const balanceArm = (role) => ({at: [R_OFF + 0.12, 0.34 - (role === 'boss' ? 0.0 : 0.03), 0.06], bend: [0.8, -0.3, -0.2]});
shot(17.70, (t, T) => {
  const trip = t < 0.9 ? 0 : 1, u = (t - trip * 0.9) / 0.9;
  const x0 = trip ? 11.0 : 9.6, gx = x0 + u * 0.9;           // ~1 m/s, matches the walk stride; rail tip stays clear of the lorry (rear ~x 14.2)
  const g = [gx, 0, RAIL_Z - R_OFF];
  return {set: world({crane: true, elev: 0.56, cable: 4, lorries: true, gone: 3, railsCut: lerp(2, 9, t / 1.8), load: 1 + trip,
    extra: <><group position={g}>
        <Rail p={[0, P + CARRY_H - 0.095, R_OFF]} r={[0, 0, 0]} L={3.6} />
        <Live T={T} role="boss" face="grin" position={[-1.25, P, 0]} rotY={90} armL={carryArm('boss')} armR={balanceArm('boss')} propL={null} propR={null} walk={T * 12} seed={1} energy={0.3} />
        <Live T={T} role="torch" face="focus" position={[1.25, P, 0]} rotY={90} armL={carryArm('torch')} armR={balanceArm('torch')} propL={null} propR={null} walk={T * 12 + 1.3} seed={2} energy={0.3} />
      </group></>}),
    cam: trip === 0
      ? {pos: [gx + 4.3 - u * 0.3, P + 1.25, RAIL_Z + 1.9], target: [gx + 0.4, P + 0.82, RAIL_Z - 0.35], fov: 46}   // front 3/4 down the rail line: both faces + gripping hands
      : {pos: [gx - 5.0 + u * 0.3, P + 1.5, RAIL_Z + 1.9], target: [gx + 0.0, P + 0.85, RAIL_Z - 0.3], fov: 46}};  // rear 3/4 down the line: heading to the lorry
});
// 11 the lorry bed piled high, suspension sags
shot(19.50, (t, T) => ({set: world({crane: true, elev: 0.56, cable: 4, lorries: true, gone: 3, railsCut: 9, load: 3, sag: 0.04 + ease(cl(t / 0.6)) * 0.12}),
  cam: {pos: kf(t, [[0, [11.6, P + 3.2, 0.4]], [1.08, [12.0, P + 3.0, 0.6]]]), target: [17.4, P + 0.9, 3.0], fov: 46}}));
// 12 DOUBT: half-gone bridge, rise to show the empty road
shot(20.58, (t, T) => ({set: world({crane: true, elev: 0.56, cable: 4, lorries: true, gone: 4, railsCut: 9, load: 3, sag: 0.16,
  extra: <><Live T={T} role="torch" face="focus" position={[-1.7, P + 0.07, 0.9]} rotY={40} armL="hold" armR="point" seed={2} />
    <Sparks T={T} t0={20.58} o={[-1.15, P + 1.0, 1.5]} k={0.8} n={50} /></>}),
  cam: {pos: kf(t, [[0, [-5.5, 7.0, 12.5]], [2.64, [-6.0, 11.5, 21.0]]]), target: [-1.0, P + 0.6, 0.3], fov: 50}}));
// 13 the boss's grin freezes (siren)
shot(23.22, (t, T) => ({set: world({gone: 4, railsCut: 9, lorries: true, load: 3, sag: 0.16,
  extra: <><Live T={T} role="boss" face={t > 0.2 ? 'frozen' : 'grin'} position={[9.6, P, 3.4]} rotY={25} armL="hips" armR="hips" propL="clipboard" propR={null} headTurn={t > 0.25 ? 12 : 0} seed={1} energy={0.4} />
    <pointLight position={[11, P + 2, 6]} color="#4A8CFF" intensity={Math.sin(T * 18) > 0 ? 4 : 0} distance={6} decay={2} /></>}),
  cam: {pos: kf(t, [[0, [8.85, P + 1.5, 6.0]], [0.86, [8.95, P + 1.47, 5.6]]]), target: [9.6, P + 1.3, 3.4], fov: 36}}));
// 14 the police car skids up, the officers get out
shot(24.08, (t, T) => {
  const z = lerp(14.5, CAR_STOP[2], ease(cl(t / 1.0)));   // v5: starts in frame (no empty road)
  const out = t > 1.15;
  return {set: world({gone: 4, railsCut: 9, lorries: true, load: 3, sag: 0.16, car: [CAR_STOP[0], P, z], light: T * 2,
    extra: <>{out && <><Live T={T} role="sergeant" face="stern" position={[11.0, P, 8.6]} rotY={-150} armL="hips" armR="hips" seed={3} />
      <Live T={T} role="young" face="curious" position={[13.8, P, 8.4]} rotY={-170} armL="hips" armR="hips" seed={4} /></>}
      <Live T={T} role="boss" face="frozen" position={[9.4, P, 3.6]} rotY={30} armL="hips" armR="hips" propL="clipboard" propR={null} seed={1} /></>}),
    cam: {pos: kf(t, [[0, [8.7, P + 1.25, 4.6]], [1.94, [8.9, P + 1.2, 5.0]]]), target: [12.0, P + 0.85, 9.6], fov: 48}};
});
// 15 the sergeant: "what are you lot doing here?"
shot(26.02, (t, T) => ({set: world({gone: 4, railsCut: 9, lorries: true, load: 3, sag: 0.16, car: CAR_STOP, light: T * 2,
  extra: <><Live T={T} role="sergeant" face={Math.sin(T * 22) > 0 ? 'talk' : 'stern'} position={SGT} rotY={-150} armL="hips" armR={['hold', 'point', cl(t * 3)]} seed={3} energy={1.3} />
    <Live T={T} role="young" face="calm" position={YNG} rotY={-160} armL="hips" armR="hips" seed={4} /></>}),
  cam: {pos: kf(t, [[0, [9.3, P + 1.5, 3.7]], [1.42, [9.5, P + 1.48, 4.1]]]), target: [10.8, P + 1.3, 6.2], fov: 38}}));
// 16 the men twitch to run; the boss raises one calm hand
shot(27.44, (t, T) => {
  const twitch = t > 0.2 && t < 0.8;
  return {set: world({gone: 4, railsCut: 9, lorries: true, load: 3, sag: 0.16, car: CAR_STOP, light: T * 2,
    extra: <><Live T={T} role="boss" face="calm" position={BOSS} rotY={20} armL="hips" armR={['hips', 'up', cl((t - 0.4) * 4)]} propL="clipboard" propR={null} seed={1} />
      <Live T={T} role="torch" face="scared" position={[TORCH[0] - (twitch ? 0.25 : 0), P, TORCH[2]]} rotY={twitch ? -120 : 10} armL="up" armR="up" walk={twitch ? T * 14 : null} seed={2} />
      <Live T={T} role="driver" face="scared" position={[DRV[0] + (twitch ? 0.25 : 0), P, DRV[2]]} rotY={twitch ? 120 : -10} armL="up" armR="up" walk={twitch ? T * 14 : null} seed={5} /></>}),
    cam: {pos: kf(t, [[0, [9.7, P + 1.6, 9.4]], [1.52, [9.7, P + 1.55, 8.9]]]), target: [9.6, P + 1.0, 3.6], fov: 48}};
});
// 17 the boss grins and hands over a bundle of papers
shot(28.96, (t, T) => ({set: world({gone: 4, railsCut: 9, lorries: true, load: 3, sag: 0.16, car: CAR_STOP, light: T * 2,
  extra: <><Live T={T} role="boss" face="grin" position={BOSS} rotY={35} armL="hips" armR={['hold', 'show', cl((t - 0.6) * 2)]} propR="papers" propL="clipboard" lean={kf(t, [[0.6, 0], [1.2, 8]])} seed={1} energy={1.2} />
    <Live T={T} role="sergeant" face="stern" position={SGT} rotY={-145} armL="hips" armR={t > 1.6 ? 'hold' : 'hips'} seed={3} /></>}),
  cam: {pos: kf(t, [[0, [12.1, P + 1.6, 6.5]], [2.48, [11.8, P + 1.55, 6.3]]]), target: [9.6, P + 1.2, 4.5], fov: 40}}));
// 18-21 document inserts (held in front of the sergeant)
const DOC = [10.25, P + 1.32, 5.45], DOC_R = [-0.25, -0.62, 0];
const docShot = (kind, camFrom, camTo, tgt, fov, extra = null) => (t, T, dur) => ({set: world({gone: 4, railsCut: 9, lorries: true, load: 3, car: CAR_STOP, light: T * 2,
  extra: <><DocPage kind={typeof kind === 'function' ? kind(t) : kind} p={DOC} r={DOC_R} />
    {[-1, 1].map((s) => <Arm key={s} hand={docAt(s * 0.44, -0.41, 0.022)} from={docAt(s * 1.25, -1.25, -0.25)} hr={0.019} />)}
    {extra && extra(t, T)}
    <Live T={T} role="sergeant" face="read" position={SGT} rotY={-145} armL="hold" armR="hold" propR={null} seed={3} energy={0.5} /></>}),
  cam: {pos: kf(t, [[0, camFrom], [dur, camTo]]), target: tgt, fov}});
const DOC_E = new THREE.Euler(...DOC_R);
const docAt = (u, v, d) =>   // a point on the page (u,v in -0.5..0.5, page-local, honouring the page tilt) pushed out by d
  new THREE.Vector3(u * 0.3, v * 0.4, d).applyEuler(DOC_E).add(new THREE.Vector3(...DOC)).toArray();
shot(31.44, docShot('order', docAt(0, 0.05, 0.9), docAt(0, 0.08, 0.62), docAt(0, 0.12, 0), 40));
shot(34.20, docShot('order', docAt(0.1, -0.2, 0.62), docAt(0.14, -0.26, 0.5), docAt(0.16, -0.28, 0), 40));
shot(35.64, docShot('plan', docAt(0, 0.0, 0.75), docAt(0, 0.0, 0.62), docAt(0, 0.02, 0), 40));
shot(38.08, docShot((t) => ['sign', 'order', 'sign', 'plan'][Math.min(3, Math.floor(t / 0.64))], docAt(0, 0, 0.8), docAt(0, 0, 0.7), docAt(0, 0, 0), 40));
// 22 both officers read
shot(40.62, (t, T) => ({set: world({gone: 4, railsCut: 9, lorries: true, load: 3, car: CAR_STOP, light: T * 2,
  extra: <><Live T={T} role="sergeant" face="read" position={SGT} rotY={-165} armL="hold" armR="hold" propR="papers" headTilt={14} seed={3} energy={0.6} />
    <Live T={T} role="young" face="curious" position={[11.45, P, 6.55]} rotY={-175} armL="hips" armR="hips" lean={6} headTurn={-8} headTilt={3} seed={4} /></>}),
  cam: {pos: kf(t, [[0, [10.4, P + 1.5, 3.2]], [1.48, [10.5, P + 1.48, 3.55]]]), target: [11.1, P + 1.25, 6.3], fov: 42}}));
// 23 the sergeant nods, satisfied, hands the bundle back
shot(42.10, (t, T) => ({set: world({gone: 4, railsCut: 9, lorries: true, load: 3, car: CAR_STOP, light: T * 2,
  extra: <><Live T={T} role="sergeant" face="satisfy" position={SGT} rotY={-155} armL="hips" armR={['hold', 'show', cl((t - 0.5) * 3)]} propR="papers" headTilt={Math.sin(t * 9) * 6 + 1} seed={3} energy={0.4} /></>}),
  cam: {pos: kf(t, [[0, [10.3, P + 1.25, 4.1]], [1.08, [10.4, P + 1.24, 4.35]]]), target: [10.8, P + 1.38, 6.2], fov: 36}}));
// 24 the police drive off; the crew waves
shot(43.18, (t, T) => ({set: world({gone: 4, railsCut: 9, lorries: true, load: 3, car: [CAR_STOP[0], P, CAR_STOP[2] + ease(cl(t / 1.06)) * 9], carRot: -Math.PI / 2,
  extra: <><Live T={T} role="boss" face="grin" position={[9.2, P, 3.6]} rotY={15} armL="hips" armR={['up', 'wave', osc(T, 2.4)]} propL="clipboard" propR={null} seed={1} energy={1.3} />
    <Live T={T} role="driver" face="happy" position={[10.3, P, 3.1]} rotY={30} armL={['up', 'wave', osc(T, 2.1, 1)]} armR="hips" seed={5} energy={1.2} /></>}),
  cam: {pos: kf(t, [[0, [10.6, P + 1.6, 8.6]], [1.06, [10.6, P + 1.58, 8.2]]]), target: [9.7, P + 1.15, 3.5], fov: 44}}));
// 25 fast: last pieces, lorries pull out, one page flutters off the clipboard
shot(44.24, (t, T) => {
  const go = ease(cl((t - 0.6) / 1.5)) * 10;
  return {set: world({gone: 6, railsCut: 9, lorries: true, lorryX: go, load: 3, sag: 0.16, crane: t < 1.0, elev: lerp(0.56, 0.1, cl(t)),
    extra: <>{t < 0.9 && <Live T={T} role="boss" face="grin" position={[9.4, P, 3.2]} rotY={60} armL="hips" armR="wave" propL="clipboard" propR={null} walk={T * 10} seed={1} />}
      {t > 0.3 && <DocPage kind="sign" p={FLY_PAGE(cl((t - 0.3) / 1.9))} r={[Math.sin(T * 5) * 0.8, T * 2, Math.cos(T * 4) * 0.6]} s={1.6} />}</>}),
    cam: {pos: add(kf(t, [[0, [8.6, P + 2.4, 11.5]], [2.18, [9.0, P + 2.2, 10.8]]]), [go * 0.25, 0, 0]), target: [14.5 + go * 1.1, P + 1.0, 3.6 + go * 0.05], fov: 52}};
});
// 26 gone: the empty valley, two cut stubs
shot(46.42, (t, T) => ({set: world({noBridge: true, stubs: true, railsCut: 9, extra: <DocPage kind="sign" p={[8.6, P + 0.02, 1.0]} r={[-Math.PI / 2, 0, 0.4]} s={1.6} />}),
  cam: {pos: kf(t, [[0, [-15, 10.5, 21]], [0.8, [-14.6, 10.3, 20.6]]]), target: [1.5, 2.6, 0], fov: 42}}));
// 27 the railway inspector walks the bare sleepers, whistling
shot(47.22, (t, T) => {
  const x = lerp(16.5, 10.2, t / 2.28);
  return {set: world({noBridge: true, stubs: true, railsCut: 12, extra: <>
    <Live T={T} role="inspector" face="whistle" position={[x, P + 0.1, 0.1]} rotY={-90} armL="hips" armR="hold" walk={T * 9} seed={6} />
    <DocPage kind="sign" p={[8.6, P + 0.02, 1.0]} r={[-Math.PI / 2, 0, 0.4]} s={1.6} /></>}),
    cam: {pos: [x - 3.1, P + 1.45, 2.9], target: [x - 0.2, P + 1.15, 0.1], fov: 42}};
});
// 28 his face: whistle dies → reverse: the empty gap
shot(49.50, (t, T) => {
  const close = t < 0.55;
  return {set: world({noBridge: true, stubs: true, railsCut: 12, extra: <Live T={T} role="inspector" face={close ? 'shock' : 'shock'} position={[9.4, P + 0.1, 0.1]} rotY={close ? -60 : -90} armL="up" armR="up" propR={null} seed={6} energy={0.5} />}),
    cam: close ? {pos: [8.35, P + 1.45, 1.1], target: [9.4, P + 1.38, 0.1], fov: 34}
               : {pos: kf(t - 0.55, [[0, [11.6, P + 3.2, 2.6]], [0.7, [12.2, P + 3.5, 2.9]]]), target: [0, P - 0.6, 0], fov: 50}};
});
// 29 his own railway order book: no cycle-path job; head shake
shot(50.74, (t, T) => {
  if (t < 1.5) {
    const B = [9.0, P + 1.25, 0.9];
    return {set: world({noBridge: true, stubs: true, railsCut: 12, extra: <>
      <DocPage kind="book" p={B} r={[-0.35, -1.0, 0]} />
      {[-1, 1].map((s) => <Arm key={s} hand={[B[0] + s * 0.11, B[1] - 0.17, B[2] + s * 0.07 + 0.02]} from={[B[0] + s * 0.2 + 0.25, B[1] - 0.8, B[2] + s * 0.1 - 0.35]} />)}
      <Live T={T} role="inspector" face="doubt" position={[9.6, P + 0.1, 0.5]} rotY={-60} armL="hold" armR="hold" propR={null} seed={6} energy={0.4} /></>}),
      cam: {pos: kf(t, [[0, [8.25, P + 1.55, 1.45]], [1.5, [8.4, P + 1.5, 1.3]]]), target: B, fov: 38}};
  }
  return {set: world({noBridge: true, stubs: true, railsCut: 12, extra: <Live T={T} role="inspector" face="doubt" position={[9.4, P + 0.1, 0.4]} rotY={-50} armL="hips" armR="hold" propR="notebook" headTurn={Math.sin(T * 14) * 22} seed={6} energy={0.4} />}),
    cam: {pos: kf(t, [[1.5, [8.2, P + 1.5, 1.9]], [3.06, [8.35, P + 1.48, 1.7]]]), target: [9.4, P + 1.35, 0.4], fov: 36}};
});
// 30 his REAL stamp next to the one on the page: they don't match (thump on "నకిలీ" 55.08)
shot(53.80, (t, T) => {
  const PG = [9.0, P + 1.2, 0.9], hit = T >= 55.08;
  const sy = T < 54.7 ? 0.35 : T < 55.08 ? lerp(0.35, 0.02, (T - 54.7) / 0.38) : lerp(0.02, 0.3, cl((T - 55.2) / 0.4));
  return {set: world({noBridge: true, stubs: true, railsCut: 12, extra: <>
    <DocPage kind={hit ? 'found_stamped' : 'found'} p={PG} r={[-1.25, 0, 0]} />
    <group position={[PG[0] + 0.065, PG[1] + sy, PG[2] + 0.03]} scale={0.8}>
      <mesh position={[0, 0.1, 0]} scale={[1, 0.85, 1]}><sphereGeometry args={[0.03, 20, 14]} /><meshStandardMaterial color="#8A5230" roughness={0.45} /></mesh>
      <mesh position={[0, 0.055, 0]}><cylinderGeometry args={[0.012, 0.016, 0.05, 16]} /><meshStandardMaterial color="#6A3E22" roughness={0.5} /></mesh>
      <mesh position={[0, 0.02, 0]}><boxGeometry args={[0.085, 0.026, 0.085]} /><meshStandardMaterial color="#9A6238" roughness={0.5} /></mesh>
      <mesh position={[0, 0.003, 0]}><boxGeometry args={[0.08, 0.008, 0.08]} /><meshStandardMaterial color="#6A1626" roughness={0.7} /></mesh>
      <Arm hand={[0, 0.115, 0]} from={[0.12, 0.9, 0.5]} r={0.011} hr={0.03} />
    </group></>}),
    cam: {pos: add(kf(t, [[0, [9.0, P + 1.85, 1.3]], [2.18, [9.0, P + 1.72, 1.18]]]), hit && T < 55.3 ? [0, Math.sin(T * 80) * 0.01, 0] : [0, 0, 0]), target: [9.0, P + 1.2, 0.86], fov: 40}};
});
// 31 the wind snatches the page
shot(55.98, (t, T) => {
  const u = ease(cl(t / 1.5));
  return {set: world({noBridge: true, stubs: true, railsCut: 12, extra: <>
    <Live T={T} role="inspector" face="shock" position={[9.6, P + 0.1, 0.5]} rotY={-12} armL="hips" armR={['hold', 'reach', cl(t * 2)]} propR={null} seed={6} />
    <DocPage kind="found_stamped" p={[lerp(9.2, 7.0, u), P + 1.3 + u * 1.4, lerp(0.9, 0.2, u)]} r={[Math.sin(T * 6) * 0.9, T * 3, Math.cos(T * 5) * 0.7]} s={1.4} /></>}),
    cam: {pos: kf(t, [[0, [10.6, P + 1.65, 3.1]], [1.5, [11.0, P + 1.8, 3.5]]]), target: [lerp(9.6, 8.75, u), P + 1.3 + u * 0.55, 0.6], fov: 56}};
});
// 32 CALLBACK to shot 1's angle: the page flies across the empty gap
shot(57.48, (t, T) => {
  const u = t / 2.0;
  return {set: world({noBridge: true, stubs: true, railsCut: 12, extra:
    <DocPage kind="found_stamped" p={[lerp(2.5, -4.5, u), P + 1.4 + Math.sin(T * 3) * 0.35 + u * 1.2, lerp(6.0, 4.5, u)]} r={[Math.sin(T * 4) * 0.9, T * 2.5, Math.cos(T * 3) * 0.7]} s={6} />}),
    cam: {pos: kf(t, [[0, [-3.4, 1.5, 12.6]], [2.0, [-3.8, 1.7, 16.5]]]), target: [1.5, 5.0, 0], fov: 52}};
});

// ---------------------------------------------------------------- captions (Telugu, 1-3 words, lower-middle)
const SUFFIX = new Set(['లో', 'లోకి', 'నే', 'రా', 'తో']);
const TOK = (() => {
  const out = [];
  for (const [w, s, e] of WORDS) { if (SUFFIX.has(w) && out.length) { out[out.length - 1][0] += w; out[out.length - 1][2] = e; } else out.push([w, s, e]); }
  return out;
})();
const CARDS = (() => {
  const cards = []; let cur = null;
  TOK.forEach(([w, s, e], i) => {
    const gap = cur ? s - cur.e : 9;
    if (!cur || cur.words.length >= 3 || gap > 0.28) { cur = {words: [], s, e}; cards.push(cur); }
    cur.words.push([w, s]); cur.e = e;
  });
  cards.forEach((c, i) => { c.end = cards[i + 1] ? cards[i + 1].s : c.e + 0.4; });
  return cards;
})();
const Captions = ({T}) => {
  const c = CARDS.find((x) => T >= x.s && T < x.end);
  if (!c) return null;
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top: '67%', textAlign: 'center', fontFamily: "'Nirmala UI', 'Noto Sans Telugu', sans-serif",
      fontWeight: 800, fontSize: 84, lineHeight: 1.25, color: '#FFFFFF', WebkitTextStroke: '14px #120C18', paintOrder: 'stroke fill',
      textShadow: '0 6px 0 rgba(18,12,24,0.6)'}}>
      {c.words.map(([w, s], i) => <span key={i} style={{color: T >= s ? '#FFE14A' : '#FFFFFF', marginRight: 22}}>{w}</span>)}
    </div>
  );
};

export const BridgeShort = ({still = null, captions = false}) => {  // user, 2 Dec 2026: no Telugu captions
  const f = useCurrentFrame(); const {width, height} = useVideoConfig();
  const T = still ?? f / 30;
  let i = 0; while (i + 1 < S.length && T >= S[i + 1][0]) i++;
  const [st, fn] = S[i]; const dur = (S[i + 1] ? S[i + 1][0] : BR_END) - st;
  const r = fn(T - st, T, dur);
  const camD = Math.hypot(r.cam.pos[0] - r.cam.target[0], r.cam.pos[1] - r.cam.target[1], r.cam.pos[2] - r.cam.target[2]);
  const dofRange = Math.max(1.5, Math.round(camD * 0.9 * 2) / 2);   // sharp zone ~ subject distance, quantised (effect rebuilds on change)
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <ThreeCanvas width={width} height={height} shadows dpr={1} gl={{antialias: true, preserveDrawingBuffer: true, toneMapping: THREE.NoToneMapping}}>
        <Gate />
        <Cam pos={r.cam.pos} target={r.cam.target} fov={r.cam.fov} />
        {r.set}
        <EffectComposer multisampling={4}>
          <N8AO aoRadius={0.55} distanceFalloff={0.7} intensity={1.7} color="#24181E" halfRes={false} />
          <DepthOfField target={r.cam.target} worldFocusRange={dofRange} bokehScale={2.4} />
          <Bloom intensity={0.38} luminanceThreshold={0.86} mipmapBlur />
          <HueSaturation saturation={0.14} />
          <BrightnessContrast brightness={0.0} contrast={0.1} />
          <Vignette darkness={0.34} offset={0.3} />
        </EffectComposer>
      </ThreeCanvas>
      {captions && <Captions T={T} />}
      {still === null && <Audio src={staticFile('audio/voice.mp3')} />}
    </AbsoluteFill>
  );
};
export const BR_STARTS = S.map((s) => s[0]);
export const BR_PROBE = S.map((s, i) => +(((S[i + 1] ? S[i + 1][0] : BR_END) + s[0]) / 2).toFixed(2));
