// @ts-nocheck
// Fake-cop "bomb under the car" robbery, Telugu Short (8 Dec 2026). 39 shots, every cut on a word start of
// D:/yen-te/audio/vo_tight.wav (user's Mike take, pauses trimmed to 0.3 s, 68.35 s). No burned-in captions (Telugu rule).
// Overlap rules for this build (user 8 Dec 2026: hands/bodies were going into objects):
//  - nobody is ever inside the car or on the bike; people keep >= 0.55 m from the car body (sedan half-size 1.85 x 0.76 at s 0.88)
//  - hands only touch: held props, the postbox slot (letter in), the cheeks (crying); the cop's "crawl" is a kneel 0.75 m from the nose
import React, {useLayoutEffect} from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {EffectComposer, Bloom, Vignette, N8AO, ToneMapping, HueSaturation, BrightnessContrast} from '@react-three/postprocessing';
import {ToneMappingMode} from 'postprocessing';
import {ModernPerson} from '../panic_modern_test/ModernPerson';
import {Car} from '../heist_te/HeistCutawayHQ';
import './YenCast';
import {PrisonWallRoad, BankYard, WarRoom, FactoryHall, Office, Motorbike, GroundFlare, PaintTin} from './YenSets';

export const FPS = 30, END = 69.1;
const cl = (u) => (u < 0 ? 0 : u > 1 ? 1 : u);
const sm = (u) => { u = cl(u); return u * u * (3 - 2 * u); };
const eo = (u) => 1 - Math.pow(1 - cl(u), 3);
const lp = (a, b, u) => a + (b - a) * u;
const L3 = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);
const arm = (a, b, k) => (k <= 0.001 ? a : k >= 0.999 ? b : [a, b, k]);
// eye darts (user 8 Dec 2026: camera moves, actions, eye movement and emotions matter a lot). Saccades jump, then hold:
// frightened faces dart fast and wide, calm faces drift slowly. A shot can pass its own gaze ([gx, gy]) to aim the eyes.
const hsh = (n) => { const x = Math.sin(n * 127.1 + 11.3) * 43758.5453; return x - Math.floor(x); };
const FEAR = new Set(['scared', 'terrified', 'panic', 'shock', 'worried']);
const seedOf = (str) => { let h = 0; for (const ch of String(str)) h = (h * 31 + ch.charCodeAt(0)) % 997; return h / 97; };
const dart = (t, seed, face) => { const fast = FEAR.has(face); const k = Math.floor(t / (fast ? 0.42 : 0.95) + seed); const a = fast ? 0.042 : 0.022;
  return [(hsh(k) * 2 - 1) * a, (hsh(k + 71) * 2 - 1) * a * 0.45]; };
const P = (o) => <ModernPerson key={o.k || o.role} blink {...o} gaze={o.gaze === undefined ? dart(o.t || 0, seedOf(o.k || o.role), o.face) : o.gaze} />;
const faceCam = (p, rotY, dist, h, look, off = 0) => { const a = (rotY + off) * Math.PI / 180; return {cam: [p[0] + Math.sin(a) * dist, h, p[2] + Math.cos(a) * dist], tgt: [p[0], look, p[2]]}; };
const Rig = ({pos, tgt, fov}) => { const {camera} = useThree();
  useLayoutEffect(() => { camera.position.set(...pos); camera.near = 0.08; camera.far = 400; camera.fov = fov; camera.lookAt(...tgt); camera.updateProjectionMatrix(); });
  return null; };
// tears: two streams of drops in front of a face (head centre h, facing +z after rotY)
const Tears = ({p, rotY = 0, h, t}) => { const a = rotY * Math.PI / 180;
  return <group position={p} rotation={[0, a, 0]}>{[-1, 1].map((s) => Array.from({length: 6}, (_, i) => { const u = (t * 1.4 + i / 6) % 1;
    return <mesh key={s + '_' + i} position={[s * (0.11 + u * 0.05), h + 0.02 - u * 0.45, 0.27 + u * 0.05]} scale={[0.022, 0.032, 0.022]}>
      <sphereGeometry args={[1, 10, 8]} /><meshStandardMaterial color="#7FC8F0" emissive="#3A8AC8" emissiveIntensity={0.5} transparent opacity={0.9 * (1 - u * 0.6)} /></mesh>; }))}</group>; };

// ---------------------------------------------------------------- staging on the road (car stopped at x 0, nose +x at 1.85)
const CAR = [0, 0, -0.4], NOSE = 1.85, BIKE = [4.3, 0, 1.6];
const MEN = {driver: [-1.3, 0, 1.45], cashier: [-0.35, 0, 1.75], clerk: [0.55, 0, 1.5], guard: [-2.25, 0, 1.65]};
const COP_KNEEL = [NOSE + 0.75, 0, -0.4];
const men = (T, o = {}) => Object.entries(MEN).map(([r, q], i) => P({role: r, k: r, t: T + i * 0.7, position: o.at ? o.at(r, q, i) : q, rotY: o.rot ?? (10 - i * 6),
  face: o.face || 'scared', armL: o.armL || 'rest', armR: o.armR || 'rest', shiver: o.shiver ?? 0.6, walk: o.walk ? T * 11 + i : null, stride: 1.4,
  headYaw: typeof o.headYaw === 'function' ? o.headYaw(i) : (o.headYaw || 0), lean: o.lean || 0, gaze: o.gaze ? o.gaze(i) : undefined,
  propR: r === 'cashier' && !o.noBox ? 'cash_box' : null}));
const Road = (o) => <PrisonWallRoad bikeP={BIKE} bikeRot={Math.PI} carP={CAR} {...o} />;

// ---------------------------------------------------------------- the shots: [start, (lt, T, d) => {cam, tgt, fov, scene, shake, black, tint}]
export const S = [
  // 1 "పోలీసు అరిచాడు" the white-helmet cop shouts at the camera, pointing at the car, red glow starting under it
  [0.00, (lt, T, d) => { const f = faceCam([2.75, 0, 0.75], -50, lp(1.7, 1.35, sm(lt / d)), 1.45, 1.32, -18);
    return {...f, fov: 46, scene: <Road t={T} smoke={0.15} flare={1}>{P({role: 'fake_cop', t: T, position: [2.75, 0, 0.75], rotY: -50, face: 'panic', armR: 'point', armL: 'up', propL: null})}</Road>}; }],
  // 2 "కారు కింద బాంబు!" low under-car view: red glow and a wisp under the car, his boots beside it
  [1.08, (lt, T, d) => ({cam: L3([0.1, 0.32, 2.6], [0.4, 0.28, 2.2], sm(lt / d)), tgt: [1.15, 0.18, -0.4], fov: 52, shake: 0.006,
    scene: <Road t={T} smoke={0.35} flare={1}>{P({role: 'fake_cop', t: T, position: [2.75, 0, 0.75], rotY: -50, face: 'panic', armR: 'point', armL: 'up'})}</Road>})],
  // 3 "బాంబు లేదు." the staff flee through the smoke toward camera (the irony: there is no bomb)
  [2.46, (lt, T, d) => ({cam: [-0.4, 1.3, 7.4], tgt: [0.9, 0.9, 0], fov: 58, scene: <Road t={T} smoke={0.85} flare={1}>
    {P({role: 'fake_cop', t: T, position: [COP_KNEEL[0] - 0.1, 0, 0.55], rotY: -120, face: 'panic', crouch: 0.2, lean: 10, armR: 'point', armL: 'hip'})}
    {P({role: 'clerk', t: T, position: [-0.5, 0, lp(4.0, 4.9, lt / d)], rotY: -20, face: 'terrified', armL: 'cheeks', armR: 'cheeks', walk: T * 11})}</Road>})],
  // 4 "ఆ పోలీసే… దొంగ." close-up: the panic slides into a smug grin, slow push in
  [3.42, (lt, T, d) => { const f = faceCam([2.75, 0, 0.75], -50, lp(1.45, 0.95, sm(lt / d)), 1.42, 1.36, -10);
    return {...f, fov: 40, scene: <Road t={T} smoke={0.9} flare={1}>{P({role: 'fake_cop', t: T, position: [2.75, 0, 0.75], rotY: -50, face: lt > 0.55 ? 'smug' : 'panic', armR: 'hip', armL: 'hip', headYaw: lp(0, -12, sm((lt - 0.5) / 0.5)), gaze: lt > 0.55 ? [0.04, 0.005] : [0, 0]})}</Road>}; }],
  // 5 "ఆ కారులో" bank yard, morning: the cashier carries a steel cash box toward the car
  [5.30, (lt, T, d) => ({cam: L3([2.6, 1.35, 3.9], [2.2, 1.3, 3.4], sm(lt / d)), tgt: [0.2, 0.95, 0.9], fov: 54, scene: <><BankYard boxesOnTrolley={3} />
    {P({role: 'cashier', t: T, position: [lp(-0.4, 0.35, lt / d), 0, 1.25], rotY: 80, face: 'calm', propR: 'cash_box', walk: T * 7, stride: 0.8})}
    {P({role: 'driver', t: T, position: [2.9, 0, 2.6], rotY: -50, face: 'calm', propR: 'keys', armR: arm('rest', 'hold', 1)})}</>})],
  // 6 "ఫ్యాక్టరీ కార్మికుల బోనస్" the factory: workers queue at an empty pay table, hopeful
  [6.26, (lt, T, d) => ({cam: L3([1.4, 1.7, 6.6], [1.2, 1.6, 5.8], sm(lt / d)), tgt: [0, 1.7, -1.5], fov: 58, scene: <><FactoryHall envelopes={0} />
    {P({role: 'worker', t: T, position: [0.7, 0, 0.9], rotY: -20, face: 'hopeful'})}
    {P({role: 'digger_big', t: T + 1, position: [1.5, 0, 1.6], rotY: -25, face: 'friendly'})}
    {P({role: 'digger_thin', t: T + 2, position: [2.2, 0, 2.3], rotY: -30, face: 'hopeful'})}</>})],
  // 7 "యాభై కోట్లు" push in on the trolley of cash boxes, the cashier pats one
  [8.04, (lt, T, d) => ({cam: L3([1.0, 1.45, 3.0], [0.4, 1.2, 2.1], sm(lt / d)), tgt: [-0.6, 0.75, 0.4], fov: 50, scene: <><BankYard boxesOnTrolley={4} />
    {P({role: 'cashier', t: T, position: [0.3, 0, -0.15], rotY: -15, face: 'smug', armR: 'hip', armL: 'hip'})}</>})],
  // 8 "జోరు వాన." wide: the cash car drives along the prison wall in the rain
  [9.38, (lt, T, d) => { const x = lp(-9, -5, lt / d);
    return {cam: [x + 6.5, 2.0, 6.0], tgt: [x + 0.5, 1.2, -1.5], fov: 56, scene: <Road t={T} carP={[x, 0, -0.4]} rainX={x} bike={false} />}; }],
  // 9 "జైలు గోడ పక్కన" the watch tower, tilt down to the car passing under it
  [10.46, (lt, T, d) => { const x = lp(-16, -12.5, lt / d);
    return {cam: [-9.5, 1.1, 5.2], tgt: L3([-14, 8.6, -6.6], [-13.5, 1.2, -0.4], sm(lt / d)), fov: 56, scene: <Road t={T} carP={[x, 0, -0.4]} rainX={-12} bike={false} />}; }],
  // 10 "తెల్ల బండి మీద ఒక పోలీస్" the cop beside his white bike raises his hand in the road
  [11.70, (lt, T, d) => { const f = faceCam([3.2, 0, 0.1], -90, lp(3.0, 2.4, sm(lt / d)), 1.4, 1.1, -32);
    return {...f, fov: 52, scene: <Road t={T} car={false} rainX={3} bikeLight={1}>{P({role: 'fake_cop', t: T, position: [3.2, 0, 0.1], rotY: -90, face: 'serious', armR: arm('rest', 'wave', eo(lt / 0.5)), armL: 'hip'})}</Road>}; }],
  // 11 "ఆ కారుని ఆపాడు" over his shoulder: the car brakes and stops in front of him
  [13.40, (lt, T, d) => { const x = lp(-6, 0, eo(lt / (d * 0.9)));
    return {cam: [4.6, 1.55, 0.9], tgt: [x + 1.0, 0.9, -0.4], fov: 50, shake: lt > d * 0.85 ? 0.004 : 0, scene: <Road t={T} carP={[x, 0, -0.4]} rainX={0} bikeLight={1}>
      {P({role: 'fake_cop', t: T, position: [3.2, 0, 0.1], rotY: -90, face: 'serious', armR: 'wave', armL: 'hip'})}</Road>}; }],
  // 12 "మీ మేనేజరు ఇంట్లో బాంబు పేలింది!" at the windscreen corner, urgent
  [14.56, (lt, T, d) => ({cam: L3([1.95, 1.42, 0.1], [2.05, 1.38, 0.3], sm(lt / d)), tgt: [3.1, 1.25, 1.35], fov: 44, scene: <Road t={T} bikeLight={1}>
    {P({role: 'fake_cop', t: T, position: [3.1, 0, 1.35], rotY: -125, face: 'panic', armR: 'point', armL: 'up', shiver: 0.25, headYaw: 6 * Math.sin(T * 3)})}</Road>})],
  // 13 "మీ కారు కింద ఉంది." he points down at the car's belly, low camera
  [16.62, (lt, T, d) => ({cam: L3([2.0, 0.9, 3.5], [2.1, 0.9, 3.15], sm(lt / d)), tgt: [2.3, 0.75, 0.2], fov: 50, scene: <Road t={T} bikeLight={1}>
    {P({role: 'fake_cop', t: T, position: [2.8, 0, 0.75], rotY: -68, face: 'panic', armL: 'point', armR: 'hip', lean: 16, headPitch: 14, gaze: [0, -0.035]})}</Road>})],
  // 14 "నలుగురు బ్యాంకు వాళ్ళు దిగగానే" the four bank men, out beside the car, scared
  [17.98, (lt, T, d) => ({cam: L3([-0.6, 1.45, 5.6], [-0.4, 1.4, 5.0], sm(lt / d)), tgt: [-0.8, 1.1, 1.0], fov: 56, scene: <Road t={T} bikeLight={1}>{men(T, {headYaw: (i) => 28 + 10 * Math.sin(T * 2.1 + i * 1.7)})}</Road>})],
  // 15 "అతను కారు కిందకి దూరాడు." he kneels at the nose and reaches low under the bumper
  [19.94, (lt, T, d) => { const k = sm(lt / 0.8);
    return {cam: L3([1.0, 0.8, 1.5], [1.2, 0.72, 1.35], sm(lt / d)), tgt: [COP_KNEEL[0] - 0.2, 0.55, -0.4], fov: 52, scene: <Road t={T} flare={k > 0.9 ? 1 : 0}>
      {P({role: 'fake_cop', t: T, position: COP_KNEEL, rotY: -90, face: 'determined', crouch: 0.36 * k, lean: 20 * k, armR: arm('rest', 'grab', k), armL: arm('rest', 'grab', k)})}</Road>}; }],
  // 16 "సర్రున… ఎర్రటి పొగ." smoke bursts out from under the car, red light, the men recoil behind
  [21.72, (lt, T, d) => ({cam: [-0.6, 1.25, 7.2], tgt: [0.9, 0.9, 0], fov: 58, shake: 0.01 * (1 - cl(lt / 0.6)), scene: <Road t={T} smoke={lp(0.15, 1, eo(lt / 0.9))} flare={1}>
    {P({role: 'fake_cop', t: T, position: COP_KNEEL, rotY: -90, face: 'determined', crouch: 0.36, lean: 20, armR: 'grab', armL: 'grab'})}
    {men(T, {face: 'shock', armL: 'up', armR: 'up', lean: -10 * eo(lt / 0.5), at: (r, q) => [q[0], 0, q[2] + 0.3 + 0.35 * eo(lt / 0.6)]})}</Road>})],
  // 17 "పేలిపోతుంది! పారిపోండి!" the cop jumps up in the smoke, arms up, shouting
  [23.52, (lt, T, d) => { const f = faceCam([COP_KNEEL[0] + 0.1, 0, 0.3], -60, 1.7, 1.35, 1.25, -15);
    return {...f, fov: 48, shake: 0.006, scene: <Road t={T} smoke={1} flare={1}>{P({role: 'fake_cop', t: T, position: [COP_KNEEL[0] + 0.1, 0, 0.3], rotY: -60, face: 'panic', armR: 'up', armL: 'up', crouch: 0.3 * (1 - eo(lt / 0.35))})}</Road>}; }],
  // 18 "నలుగురూ పరిగెత్తారు." the four men run straight at the camera
  [25.28, (lt, T, d) => ({cam: [-0.8, 1.35, 8.2], tgt: [-0.8, 1.0, 2.0], fov: 54, scene: <Road t={T} smoke={1} flare={1}>
    {men(T, {face: 'terrified', armL: 'run', armR: 'run', walk: true, rot: 0, shiver: 0, noBox: true, at: (r, q, i) => [q[0], 0, q[2] + lp(0.2, 2.8, lt / d) + (i % 2) * 0.4]})}</Road>})],
  // 19 "వెనక్కి చూస్తే" they stop and look back (camera where the car was)
  [26.56, (lt, T, d) => ({cam: L3([-0.6, 1.5, 1.2], [-0.6, 1.45, 1.6], sm(lt / d)), tgt: [-0.8, 1.15, 5.1], fov: 54, scene: <Road t={T} car={false} smoke={0.8} flare={1}>
    {men(T, {face: 'shock', rot: lp(0, 180, eo(lt / 0.55)), noBox: true, shiver: 0.3, gaze: () => [0, 0.01], at: (r, q, i) => [q[0] * 0.9, 0, 4.9 + (i % 2) * 0.35]})}</Road>})],
  // 20 "కారు లేదు, పోలీసు లేడు." reverse: an empty road, smoke drifting, the bike left; the car's lights far away
  [27.72, (lt, T, d) => ({cam: [-1.2, 1.5, 7.0], tgt: [11, 0.8, -0.6], fov: 50, scene: <Road t={T} car={false} smoke={lp(0.75, 0.5, lt / d)} flare={1}>
    <Car p={[lp(16, 22, lt / d), 0, -0.4]} color="#1E2A44" s={0.88} lights />
    {men(T, {face: 'shock', rot: 180, noBox: true, shiver: 0.3, at: (r, q, i) => [q[0] * 0.9, 0, 4.9 + (i % 2) * 0.35]})}</Road>})],
  // 21 "కానీ ఒక్క మనిషి మాటకి" the four men in the rain, puzzled
  [29.50, (lt, T, d) => ({cam: L3([-0.8, 2.3, 9.4], [-0.8, 2.2, 8.6], sm(lt / d)), tgt: [-0.8, 1.0, 4.9], fov: 52, scene: <Road t={T} car={false} smoke={0.3} flare={1} rainX={0}>
    {men(T, {face: 'worried', rot: 0, noBox: true, shiver: 0.2, headYaw: (i) => (i % 2 ? -1 : 1) * 22 * sm((lt - 0.3 - i * 0.15) / 0.5), gaze: (i) => [(i % 2 ? -1 : 1) * 0.04, 0], at: (r, q, i) => [q[0] * 0.9, 0, 4.9 + (i % 2) * 0.35]})}</Road>})],
  // 22 "నలుగురు ఎందుకు నమ్మారు?" push in on the driver's worried face
  [31.70, (lt, T, d) => { const q = [MEN.driver[0] * 0.9, 0, 4.9]; const f = faceCam(q, 0, lp(1.5, 1.05, sm(lt / d)), 1.35, 1.3, 8);
    return {...f, fov: 40, scene: <Road t={T} car={false} smoke={0.25} rainX={0}>{P({role: 'driver', t: T, position: q, rotY: 0, face: 'worried', headYaw: 10 * Math.sin(T * 1.5), gaze: [0.04 * Math.sign(Math.sin(lt * 2.4 + 0.4)), 0.01]})}</Road>}; }],
  // 23 "ఎందుకంటే… ఆట నాలుగు రోజుల ముందే మొదలైంది." the manager's office calendar flips back four days
  [33.06, (lt, T, d) => { const u = cl((lt - 0.3) / (d - 0.6)) * 4, step = Math.min(3, Math.floor(u)), fl = u >= 4 ? 0 : u - step;
    return {cam: L3([0.9, 1.95, 0.4], [0.9, 1.95, -0.6], sm(lt / d)), tgt: [0.9, 1.95, -2.5], fov: 44, scene: <Office day={u >= 4 ? 6 : 9 - step} flip={u >= 4 ? 0 : 1 - fl} />}; }],
  // 24 "మేనేజర్ కి ఒక ఉత్తరం" the manager behind his desk holds up the letter, worried
  [36.58, (lt, T, d) => ({cam: L3([0.7, 1.5, 1.6], [0.5, 1.45, 1.1], sm(lt / d)), tgt: [0, 1.25, -1.4], fov: 46, scene: <><Office day={6} />
    {P({role: 'manager', t: T, position: [0, 0, -1.45], rotY: 0, face: lt > 0.75 ? 'scared' : 'worried', propR: 'letter', armR: arm('rest', 'show', eo(lt / 0.5)), headPitch: lt > 0.75 ? lp(10, -4, sm((lt - 0.75) / 0.2)) : 10, gaze: lt > 0.75 ? [0, 0.01] : [-0.02, -0.04], shiver: lt > 0.75 ? 0.4 : 0})}</>})],
  // 25 "డబ్బులివ్వు… లేదంటే ఇల్లు పేల్చేస్తా." top-down on the letter on the desk, slow push
  [38.00, (lt, T, d) => ({cam: L3([-0.1, 1.75, -0.2], [-0.12, 1.38, -0.32], sm(lt / d)), tgt: [-0.15, 0.82, -0.45], fov: 42, scene: <Office day={6} letterOnDesk />})],
  // 26 "ఆ ఉత్తరం కూడా అతనిదే అని పోలీసుల అనుమానం." the detective points at the letter pinned next to the helmet sketch
  [40.56, (lt, T, d) => ({cam: L3([1.2, 1.6, 0.6], [1.5, 1.6, 0.2], sm(lt / d)), tgt: [2.5, 1.75, -3.3], fov: 50, scene: <><WarRoom letter />
    {P({role: 'detective', t: T, position: [1.75, 0, -2.55], rotY: 20, face: 'determined', armL: 'point', armR: 'hip'})}</>})],
  // 27 "భయం ముందే నాటాడు." four days earlier: the "cop" posts the letter, smug
  [43.66, (lt, T, d) => { const k = sm(lt / 0.7);
    return {cam: L3([5.4, 1.45, -2.6], [5.2, 1.4, -2.35], sm(lt / d)), tgt: [4.25, 1.15, -1.05], fov: 46, scene: <><BankYard boxesOnTrolley={0} car={false} postbox />
      {P({role: 'fake_cop', t: T, position: [4.2, 0, -0.84], rotY: 180, face: 'smug', propR: k < 0.98 ? 'letter' : null, armR: arm('rest', 'reach', k), armL: 'hip', headYaw: 25 * Math.sin(lt * 2.6), gaze: [0.045 * Math.sign(Math.sin(lt * 2.6)), 0]})}</>}; }],
  // 28 "ఆ రోజు ఒక్క మాట చాలు… బాంబు." back on the road: one word and the men flinch; punch-in on "bomb"
  [45.16, (lt, T, d) => { const pu = sm((lt - 1.85) / 0.25);
    return {cam: L3([4.6, 1.5, 3.4], [3.7, 1.45, 2.3], pu), tgt: L3([0.6, 1.2, 1.2], [2.7, 1.35, 0.75], pu), fov: lp(56, 44, pu), shake: pu * 0.012, scene: <Road t={T}>
      {P({role: 'fake_cop', t: T, position: [2.75, 0, 0.75], rotY: -110, face: 'panic', armR: 'point', armL: 'up'})}
      {men(T, {face: pu > 0.3 ? 'terrified' : 'scared', armL: pu > 0.3 ? 'cheeks' : 'rest', armR: pu > 0.3 ? 'cheeks' : 'rest'})}</Road>}; }],
  // 29 "పొగ?" under the nose: a red glow and a wisp of smoke
  [47.72, (lt, T, d) => ({cam: [3.3, 0.32, 1.2], tgt: [1.25, 0.12, -0.3], fov: 46, scene: <Road t={T} smoke={0.4} smokeP={[1.2, 0, -0.9]} flare={1} />})],
  // 30 "ఒక చిన్న పొగ కర్ర." macro on the flare stick lying on the empty wet road
  [48.40, (lt, T, d) => ({cam: L3([1.95, 0.35, 0.45], [1.75, 0.28, 0.2], sm(lt / d)), tgt: [1.25, 0.04, -0.3], fov: 40, scene: <Road t={T} car={false} flare={1} />})],
  // 31 "పోలీస్ బండి?" the abandoned white bike in the rain, slow orbit
  [49.92, (lt, T, d) => { const a = lp(-0.5, -0.15, sm(lt / d)); return {cam: [BIKE[0] + Math.sin(a) * 3.4, 1.7, BIKE[2] + Math.cos(a) * 3.4], tgt: [BIKE[0], 0.7, BIKE[2]], fov: 46, scene: <Road t={T} car={false} bikeLight={0} rainX={4} />}; }],
  // 32 "మామూలు బండికి తెల్ల రంగు." close on the tank: white paint scraped off, old red underneath; a paint tin and brush
  [50.90, (lt, T, d) => ({cam: L3([BIKE[0] - 0.9, 1.15, BIKE[2] + 1.7], [BIKE[0] - 0.6, 1.05, BIKE[2] + 1.25], sm(lt / d)), tgt: [BIKE[0] - 0.05, 0.62, BIKE[2] + 0.1], fov: 46, scene: <Road t={T} car={false} bikeScratch rainX={4} />})],
  // 33 "లక్ష మందికి పైగా ప్రశ్నించారు." the war room: files pile up higher and higher, the detective sags
  [52.64, (lt, T, d) => ({cam: L3([0.2, 1.55, 3.0], [0.4, 1.6, 2.4], sm(lt / d)), tgt: [0.4, 1.4, -2.4], fov: 54, scene: <><WarRoom stackK={lp(0.4, 1.6, sm(lt / d))} letter />
    {P({role: 'detective', t: T, position: [1.3, 0, -1.7], rotY: -10, face: 'tired', armL: 'hip', armR: 'hip', headPitch: lp(4, 20, sm(lt / d)), lean: lp(0, 8, sm(lt / d)), gaze: [0, -0.03]})}</>})],
  // 34 "అయినా… అతనెవరో ఈ రోజుకీ తెలీదు." push in on the WANTED helmet sketch with its question mark; the lamps flicker
  [54.58, (lt, T, d) => { const fl = (Math.floor(lt * 12) * 7919) % 13 < 3 ? 0.25 : 1;
    return {cam: L3([3.2, 1.9, -1.0], [3.2, 1.9, -2.3], sm(lt / d)), tgt: [3.2, 1.9, -3.4], fov: 44, scene: <WarRoom letter lamp={fl} />}; }],
  // 35 "కానీ అసలు విచిత్రం ఇక్కడే." the factory: workers at the empty pay table, sad (the money is gone)
  [57.04, (lt, T, d) => ({cam: L3([1.6, 1.7, 6.6], [1.4, 1.65, 6.0], sm(lt / d)), tgt: [0, 1.8, -1.6], fov: 58, scene: <><FactoryHall envelopes={0} />
    {P({role: 'worker', t: T, position: [0.6, 0, 1.0], rotY: -20, face: 'worried', headPitch: 12})}
    {P({role: 'digger_big', t: T + 1, position: [1.5, 0, 1.7], rotY: -25, face: 'tired'})}
    {P({role: 'digger_thin', t: T + 2, position: [2.2, 0, 2.4], rotY: -30, face: 'worried'})}</>})],
  // 36 "ఆ డబ్బులకి ఇన్సూరెన్స్ ఉంది." the insurance office: the insurance man holds up the cheque, a forced smile
  [58.98, (lt, T, d) => ({cam: L3([0.55, 1.5, 1.5], [0.4, 1.45, 1.0], sm(lt / d)), tgt: [0, 1.25, -1.4], fov: 46, scene: <><Office sign="బీమా కంపెనీ" wallCol="#3E5A6A" day={11} />
    {P({role: 'insurer', t: T, position: [0, 0, -1.45], rotY: 0, face: lt < 0.9 ? 'friendly' : 'worried', propR: 'cheque', armR: arm('rest', 'show', eo(lt / 0.5)), headRoll: lt < 0.9 ? 6 : 0})}</>})],
  // 37 "మర్నాడే… ప్రతి కార్మికుడికీ బోనస్ అందింది." pay day after all: the cashier hands out envelopes, the queue cheers
  [61.02, (lt, T, d) => ({cam: L3([1.9, 1.7, 6.2], [1.6, 1.65, 5.4], sm(lt / d)), tgt: [0, 1.6, -1.2], fov: 58, scene: <><FactoryHall envelopes={40} />
    {P({role: 'cashier', t: T, position: [-0.6, 0, -1.5], rotY: 15, face: 'laugh', propR: 'envelope', armR: 'reach'})}
    {P({role: 'worker', t: T, position: [0.6, 0, 1.0], rotY: -20, face: 'laugh', propR: 'envelope', armR: 'wave'})}
    {P({role: 'digger_big', t: T + 1, position: [1.6, 0, 1.6], rotY: -25, face: 'laugh', propR: 'envelope', armR: 'up', armL: 'up'})}
    {P({role: 'digger_thin', t: T + 2, position: [2.4, 0, 2.3], rotY: -30, face: 'friendly', propR: 'envelope', armR: 'show'})}</>})],
  // 38 "యాభై కోట్లు పోయాయి." the worker laughs, waving his envelope
  [64.12, (lt, T, d) => { const q = [0.6, 0, 1.0]; const f = faceCam(q, -20, lp(1.6, 1.25, sm(lt / d)), 1.35, 1.25, -12);
    return {...f, fov: 44, scene: <><FactoryHall envelopes={40} />{P({role: 'worker', t: T, position: q, rotY: -20, face: 'laugh', propR: 'envelope', armR: 'wave', armL: 'hip'})}</>}; }],
  // 39 "ఏడ్చింది… ఇన్సూరెన్స్ కంపెనీ ఒక్కటే." the insurance man cries, hands on his cheeks, tears streaming
  [65.76, (lt, T, d) => { const q = [0, 0, -1.45]; const f = faceCam(q, 0, lp(2.0, 1.15, sm(lt / 2.6)), 1.4, 1.3, 6);
    return {...f, fov: 44, scene: <><Office sign="బీమా కంపెనీ" wallCol="#3E5A6A" day={11} />
      {P({role: 'insurer', t: T, position: q, rotY: 0, face: 'terrified', armL: 'up', armR: 'up', shiver: 0.15, headRoll: 7 * Math.sin(T * 3.2), headPitch: -6, gaze: [0, 0.035]})}
      <Tears p={q} h={1.36} t={T} /></>}; }],
];

// shot starts, read by the video-logic-check tools (keep in sync with S)
const STARTS = [0.00, 1.08, 2.46, 3.42, 5.30, 6.26, 8.04, 9.38, 10.46, 11.70, 13.40, 14.56, 16.62, 17.98, 19.94, 21.72, 23.52, 25.28, 26.56, 27.72, 29.50, 31.70, 33.06, 36.58, 38.00, 40.56, 43.66, 45.16, 47.72, 48.40, 49.92, 50.90, 52.64, 54.58, 57.04, 58.98, 61.02, 64.12, 65.76];
export const shotAt = (T) => { let i = 0; while (i + 1 < S.length && T >= S[i + 1][0]) i++; return i; };

export const YenShort = ({still = null, audio = true}) => {
  const f = useCurrentFrame(); const {width, height} = useVideoConfig();
  const T = still ?? f / FPS;
  const i = shotAt(T); const [st, fn] = S[i]; const d = (S[i + 1] ? S[i + 1][0] : END) - st;
  const r = fn(T - st, T, d);
  const sh = r.shake || 0, jit = (k) => sh * Math.sin(T * 91 + k * 37) * Math.cos(T * 53 + k);
  // every shot breathes: a slow 5% push toward the subject + a soft handheld drift (two slow sines per axis)
  const lt = T - st, pk = 0.05 * sm(lt / d), dr = (k, a) => a * (Math.sin(T * 0.7 + k * 1.9) + 0.5 * Math.sin(T * 1.33 + k * 0.7));
  const cam = [0, 1, 2].map((k) => r.cam[k] + (r.tgt[k] - r.cam[k]) * pk + dr(k, 0.008) + jit(k + 1));
  const tgt = [0, 1, 2].map((k) => r.tgt[k] + dr(k + 5, 0.006));
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {audio && still === null && <Audio src={staticFile('vo_tight.wav')} />}
      <ThreeCanvas key="c" width={width} height={height} shadows camera={{position: cam, fov: r.fov, near: 0.08, far: 400}} gl={{antialias: false, toneMapping: THREE.NoToneMapping, preserveDrawingBuffer: true}} dpr={1}>
        <Rig pos={cam} tgt={tgt} fov={r.fov} />
        <group key={'shot' + i}>{r.scene}</group>
        <EffectComposer multisampling={4}>
          <N8AO aoRadius={0.6} distanceFalloff={0.8} intensity={2.0} color="#20140c" halfRes={false} />
          <Bloom intensity={0.55} luminanceThreshold={0.92} luminanceSmoothing={0.2} mipmapBlur />
          <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
          <BrightnessContrast brightness={0.03} contrast={0.08} />
          <HueSaturation saturation={0.1} />
          <Vignette darkness={0.3} offset={0.32} />
        </EffectComposer>
      </ThreeCanvas>
      {r.black > 0 && <AbsoluteFill style={{background: '#000', opacity: r.black}} />}
    </AbsoluteFill>
  );
};
// probe: frame i = shot i at 55%
export const YenProbe = () => { const f = useCurrentFrame(); const i = Math.min(S.length - 1, f); const st = S[i][0], en = S[i + 1] ? S[i + 1][0] : END;
  return <YenShort still={st + (en - st) * 0.55} audio={false} />; };
