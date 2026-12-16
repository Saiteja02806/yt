// @ts-nocheck
// Grass-shop tunnel heist, Telugu Short (7 Dec 2026): the animated cut. 46 shots from ideas/hidden-hands/grass-shop-storyboard.md,
// every cut on a word start of D:/heist-te/audio/vo_LOCKED.wav (Mike take, 1.06x, 70.4 s). One ThreeCanvas, the shot
// function returns the camera and the scene for the current time. Realistic cutaway look (HeistCutawayHQ), not Ricks.
// No burned-in captions (user, 2 Dec 2026: no Telugu captions). Music + SFX come later (licensed, user picks).
import React, {useLayoutEffect} from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {EffectComposer, Bloom, Vignette, N8AO, ToneMapping, HueSaturation, BrightnessContrast} from '@react-three/postprocessing';
import {ToneMappingMode} from 'postprocessing';
import {ModernPerson} from '../panic_modern_test/ModernPerson';
import {HeistWorld, L, Car, TimeLight, Sack, Bundle, RB, Cyl, std, emis, gc, tex, signTex, rnd, asphaltT, notesT, TAU} from './HeistCutawayHQ';
import {Hideout, CarLotHQ, HighwayHQ, PoliceRoom, Cash} from './HeistSetsHQ';

export const FPS = 30, END = 71.0;
const {TY0, TY1, SL, SB, sx1, hx0} = L;
const DUG_X = (p) => sx1 + (hx0 - 0.2 - sx1) * p;   // visible tunnel end for progress p (0..1)
const DIG = 0.985;                                    // every pre-break tunnel shot uses one face texture; `cover` shows progress
const K = 0.62;                                       // tunnel people scale (crouch under a ~1.15 m roof)

// ------------------------------------------------------------------ helpers
const cl = (u) => (u < 0 ? 0 : u > 1 ? 1 : u);
const sm = (u) => { u = cl(u); return u * u * (3 - 2 * u); };
const eo = (u) => 1 - Math.pow(1 - cl(u), 3);
const ob = (u) => { u = cl(u); const c = 1.7; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); };   // ease-out-back
const lp = (a, b, u) => a + (b - a) * u;
const L3 = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);
const arm = (a, b, k) => (k <= 0.001 ? a : k >= 0.999 ? b : [a, b, k]);
const osc = (t, f) => 0.5 - 0.5 * Math.cos(t * TAU * f);
const P = (o) => <ModernPerson key={o.k || o.role} blink {...o} />;
// tunnel person (scaled group so the rig crouches under the low roof); position in world units
const PT = (o) => <group key={o.k || o.role} scale={K}><ModernPerson blink {...o} position={o.position.map((v) => v / K)} /></group>;
// camera in front of a person: rotY deg (0 = facing +z), dist, cam height, look height, side offset deg
const faceCam = (p, rotY, dist, h, look, off = 0) => { const a = (rotY + off) * Math.PI / 180; return {cam: [p[0] + Math.sin(a) * dist, h, p[2] + Math.cos(a) * dist], tgt: [p[0], look, p[2]]}; };
const Fill = ({p, c = '#FFE2C0', i = 2, d = 4}) => <pointLight position={p} color={c} intensity={i} distance={d} decay={2} />;

const Rig = ({pos, tgt, fov}) => {
  const {camera} = useThree();
  useLayoutEffect(() => { camera.position.set(...pos); camera.near = 0.12; camera.far = 400; camera.fov = fov; camera.lookAt(...tgt); camera.updateProjectionMatrix(); });
  return null;
};

// ------------------------------------------------------------------ small animated props
const Particles = ({n, seed, t, origin, vel, spread, g = 9.8, size = 0.03, color = '#6B4A2E', life = 1.2, rate = 0, floor = -99}) => {
  const r = rnd(seed); const out = [];
  for (let i = 0; i < n; i++) {
    const t0 = rate ? i / rate : 0, a = t - t0; const vx = vel[0] + (r() - 0.5) * spread, vy = vel[1] + (r() - 0.5) * spread, vz = vel[2] + (r() - 0.5) * spread, sz = size * (0.6 + r() * 0.8);
    if (a < 0 || a > life) continue;
    const y = Math.max(floor, origin[1] + vy * a - 0.5 * g * a * a);
    out.push(<mesh key={i} position={[origin[0] + vx * a, y, origin[2] + vz * a]} scale={sz} material={std('pt' + color, {color, roughness: 1})}><icosahedronGeometry args={[1, 0]} /></mesh>);
  }
  return <group>{out}</group>;
};
const Dust = ({t, at, n = 30, seed = 3, s = 1, color = '#CFC6B4', life = 1.4}) => { const r = rnd(seed); return <group>{Array.from({length: n}, (_, i) => {
  const dx = (r() - 0.5) * 2, dy = r() * 1.2, dz = (r() - 0.5) * 2, k = eo(t / life), sz = (0.05 + r() * 0.12) * s * (0.4 + k);
  const op = (1 - cl(t / life)) * 0.55; if (op <= 0.01) return null;
  return <mesh key={i} position={[at[0] + dx * k * 0.9 * s, at[1] + dy * k * 0.8 * s, at[2] + dz * k * 0.5 * s]} scale={sz}>
    <sphereGeometry args={[1, 10, 8]} /><meshStandardMaterial color={color} transparent opacity={op} depthWrite={false} roughness={1} /></mesh>; })}</group>; };
const SignGrass = ({p, rotY = Math.PI / 2}) => <group position={p} rotation={[0, rotY, 0]}>
  <RB s={[3.3, 0.6, 0.1]} p={[0, 0, -0.05]} m={std('signbox', {})} rad={0.03} />
  <mesh position={[0, 0, 0.005]} material={gc('sgrass2', () => new THREE.MeshBasicMaterial({map: signTex('grassHQ', 'PLASTIC GRASS', {bg: ['#2E9A48', '#1E6E34'], fg: '#FFFFFF', font: '900 $px "Arial Black", "Segoe UI Black", sans-serif', size: 132, border: '#F4E6A8'})}))}><planeGeometry args={[3.2, 0.52]} /></mesh>
</group>;
const HangSign = ({p, ang}) => <group position={p}>
  <RB s={[0.95, 0.05, 0.05]} p={[0.42, 0.0, 0]} m={std('lampm', {color: '#2E3438', metalness: 0.6, roughness: 0.4})} rad={0.01} />
  <group position={[0.42, -0.02, 0]} rotation={[ang, 0, 0]}>
    {[-0.3, 0.3].map((x) => <Cyl key={x} rt={0.006} h={0.16} p={[x, -0.08, 0]} m={std('wire', {color: '#222'})} seg={6} />)}
    <RB s={[0.82, 0.46, 0.04]} p={[0, -0.39, 0]} m={std('hangbox', {color: '#1F5A2E'})} rad={0.02} />
    {[1, -1].map((sd) => <mesh key={sd} position={[0, -0.39, sd * 0.022]} rotation={[0, sd > 0 ? 0 : Math.PI, 0]} material={gc('hangT', () => new THREE.MeshStandardMaterial({map: signTex('hang', 'PLASTIC GRASS', {bg: ['#2E9A48', '#1E6E34'], fg: '#FFFFFF', font: '900 $px "Arial Black", sans-serif', size: 120, border: '#F4E6A8', w: 1024, h: 560}), roughness: 0.6}))}><planeGeometry args={[0.76, 0.4]} /></mesh>)}
  </group>
</group>;
const Clock = ({p, t}) => <group position={p}>
  <Cyl rt={0.17} h={0.04} r={[Math.PI / 2, 0, 0]} m={std('clockRim', {color: '#3A3A3A', metalness: 0.5, roughness: 0.4})} seg={32} />
  <mesh position={[0, 0, 0.021]} material={std('clockFace', {color: '#F4F0E4', roughness: 0.6})}><circleGeometry args={[0.15, 32]} /></mesh>
  <group position={[0, 0, 0.03]} rotation={[0, 0, -t * 2.2]}><RB s={[0.018, 0.09, 0.01]} p={[0, 0.04, 0]} m={std('hand', {color: '#111'})} rad={0.004} /></group>
  <group position={[0, 0, 0.035]} rotation={[0, 0, -t * 26]}><RB s={[0.012, 0.13, 0.01]} p={[0, 0.06, 0]} m={std('hand', {color: '#111'})} rad={0.004} /></group>
</group>;
const dayCard = (d) => tex('day' + d, 256, 256, (g, W) => { g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, W, W); g.fillStyle = '#C0302A'; g.fillRect(0, 0, W, 70);
  g.fillStyle = '#111'; g.font = '900 110px "Arial Black", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(d, W / 2, 160); });
const Calendar = ({p, day}) => <group position={p}><RB s={[0.3, 0.3, 0.02]} p={[0, 0, -0.012]} m={std('calB', {color: '#222'})} rad={0.01} />
  <mesh material={gc('cal' + day, () => new THREE.MeshStandardMaterial({map: dayCard(day), roughness: 0.7}))}><planeGeometry args={[0.28, 0.28]} /></mesh></group>;
const Measure = ({x, y0, y1, z, k}) => { const h = (y1 - y0) * k, m = std('measY', {color: '#FFD23A', emissive: '#FFB000', emissiveIntensity: 0.4, roughness: 0.4});
  return <group>
    <RB s={[0.035, Math.max(0.01, h), 0.035]} p={[x, y0 + h / 2, z]} m={m} rad={0.01} />
    {[y0, y0 + h].map((y, i) => <RB key={i} s={[0.28, 0.035, 0.035]} p={[x, y, z]} m={m} rad={0.01} />)}
    {k > 0.9 && <mesh position={[x + 0.42, (y0 + y1) / 2, z]} material={gc('meas1m', () => new THREE.MeshBasicMaterial({map: signTex('m1', '1 m', {bg: ['#FFD23A', '#F2B800'], fg: '#111', font: '900 $px "Arial Black", sans-serif', size: 150, w: 512, h: 256}), toneMapped: false}))}><planeGeometry args={[0.5, 0.25]} /></mesh>}
  </group>; };
const Ghosts = ({op}) => <group>{Array.from({length: 10}, (_, i) => { const x = -2.4 + (i % 5) * 1.2, y = 0.7 + Math.floor(i / 5) * 1.3;
  return <mesh key={i} position={[x, y, -2.35]} material={gc('ghost' + Math.round(op * 20), () => new THREE.MeshStandardMaterial({map: notesT(), color: '#B8E0C0', transparent: true, opacity: op * 0.55, emissive: '#3A7A4A', emissiveIntensity: 0.25, depthWrite: false, roughness: 0.7}))}>
    <boxGeometry args={[1.1, 1.24, 0.7]} /></mesh>; })}</group>;
const pctTag = (txt, bg) => gc('pct' + txt, () => new THREE.MeshBasicMaterial({map: signTex('pct' + txt, txt, {bg: [bg, bg], fg: '#FFFFFF', font: '900 $px "Arial Black", sans-serif', size: 150, w: 512, h: 220}), toneMapped: false}));
const Ground = ({c = '#4A4B4E'}) => <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={gc('gAsph', () => new THREE.MeshStandardMaterial({map: asphaltT(), roughness: 0.92}))}><planeGeometry args={[40, 40]} /></mesh>;
// underground fill: at night the cut earth face only gets moonlight; this keeps tunnel shots readable (explainer look)
const UG = ({k = 1}) => <><hemisphereLight args={['#C8D4F0', '#3A2A20', 0.75 * k]} /><directionalLight position={[2, 1, 12]} intensity={0.7 * k} color="#FFE8CC" /></>;

// ------------------------------------------------------------------ shared scenes
const Diggers = ({t, p = 0.7, thinX = null, bigArm = null, thinWalk = true, thinBack = false}) => { const xe = DUG_X(p);
  return <group>
    {PT({role: 'digger_big', t, position: [xe - 0.65, TY0, -0.65], rotY: 90, face: 'determined', propR: 'shovel', armR: bigArm || arm('grab', 'up', osc(t, 1.6)), crouch: 0.06, lean: 10 + 8 * osc(t, 1.6)})}
    {PT({role: 'digger_thin', t, position: [thinX ?? xe - 1.0 - (t * 0.4) % 2.6, TY0, -0.65], rotY: thinBack ? 90 : -90, face: 'tired', propL: thinBack ? null : 'sack', walk: thinWalk ? t * 6 : null, crouch: 0.05, lean: 12})}
  </group>; };
const timeLapse = (lt, d, sepia) => { const u = lt / d, p = 0.12 + Math.floor(u * 9) / 9 * 0.83, night = !sepia && Math.floor(lt * 3) % 2 === 1;
  return {cam: sepia ? [0.6, -1.6, 10.5] : [0.8, -1.2, 12.5], tgt: sepia ? [0.0, -3.1, -1.0] : [0.3, -3.0, -1.0], fov: 44, sepia,
    scene: <><HeistWorld dug={DIG} cover={DUG_X(p)} time={night ? 'night' : 'day'} /><Diggers t={lt + 40} p={p} />{night && <UG k={0.8} />}</>}; };

// ------------------------------------------------------------------ the 46 shots: [start (s), fn(lt, T, d) -> {cam, tgt, fov, scene, sepia, black, shake}]
const BOSS1 = [-2.3, 0, -1.1];
export const S = [
  // 1 "మూడు వందల కోట్లు" boss at dusk, gold glow, smirk
  [0.00, (lt, T, d) => { const f = faceCam(BOSS1, 80, lp(1.5, 1.25, sm(lt / d)), 1.42, 1.3, 28);
    return {...f, fov: 40, scene: <><HeistWorld dug={DIG} time="dusk" pickup={false} cut={false} />
      <pointLight position={[-1.45, 1.9, -0.75]} color="#FFC25A" intensity={4} distance={3.2} decay={2} />
      {P({role: 'boss', t: T, position: BOSS1, rotY: 80, face: lt > 0.45 ? 'smug' : 'calm', headPitch: -14, propR: 'map', armR: 'hold'})}</>}; }],
  // 2 "కొట్టేయడానికి" reverse: the bank towers over him, tilt up
  [1.14, (lt, T, d) => ({cam: [-3.9, 1.3, -0.4], tgt: L3([4.6, 1.7, -3.2], [4.6, 3.4, -3.2], sm(lt / d)), fov: 60, scene: <><HeistWorld dug={DIG} time="dusk" pickup={false} cut={false} />
    {P({role: 'boss', t: T, position: BOSS1, rotY: 80, face: 'smug', headPitch: -12, propR: 'map', armR: 'hold'})}</>})],
  // 3 "గడ్డి షాప్ పెట్టారు" the PLASTIC GRASS sign drops into place, the boss turns and winks
  [2.26, (lt, T, d) => { const turn = sm((lt - 0.45) / 0.35), punch = sm((lt - 0.72) / 0.22);
    return {cam: L3([-0.6, 1.75, -0.75], [-2.45, 1.45, -1.1], punch), tgt: L3([-4.3, 2.2, -2.1], [-3.85, 1.3, -2.1], punch), fov: 50, scene: <><HeistWorld dug={DIG} time="day" pickup={false} cut={false} facadeSign={false} />
      <SignGrass p={[L.shop[1] + 0.04, lp(4.6, 3.0, ob(lt / 0.38)), -2.1]} />
      {P({role: 'boss', t: T, position: [-3.85, 0.16, -2.1], rotY: lp(-90, 47, turn), face: lt > 0.8 ? 'smug' : 'calm', armR: 'point', armL: 'hip', headPitch: lp(-25, 0, turn)})}</>}; }],
  // 4 "సరిగ్గా బ్యాంక్ ఎదురుగా" drone: whip from the shop to the bank across the road
  [3.44, (lt, T, d) => ({cam: L3([0.6, 8.5, 13], [0.6, 8.0, 11.5], lt / d), tgt: L3([-7.2, 0.8, -3.5], [7.6, 1.6, -3.5], sm(lt / (d * 0.55))), fov: 58, scene: <><HeistWorld dug={DIG} time="day" cut={false} pickup={false} />
    {P({role: 'boss', t: T, position: [-3.9, 0.16, -2.4], rotY: 90, face: 'smug', armL: 'point'})}</>})],
  // 5 "అమ్మేది ప్లాస్టిక్ గడ్డి" shopman shows the turf roll, big fake smile
  [4.88, (lt, T, d) => ({cam: L3([-9.4, 1.6, -0.5], [-8.9, 1.55, -0.95], sm(lt / d)), tgt: [-5.9, 1.05, -3.4], fov: 50, scene: <><HeistWorld dug={DIG} cover={DUG_X(0.25)} time="day" pickup={false} />
    {P({role: 'shopman', t: T, position: [-6.0, 0.08, -3.6], rotY: -40, face: 'friendly', propR: 'grass_roll', armR: arm('rest', 'hold', eo(lt / 0.5)), armL: 'hip'})}</>})],
  // 6 "కొనేవాళ్ళు" empty shop, the shopman leans on the counter
  [6.40, (lt, T, d) => ({cam: L3([-10.1, 2.1, 0.4], [-9.9, 2.0, 0.1], lt / d), tgt: [-6.3, 0.9, -3.2], fov: 54, scene: <><HeistWorld dug={DIG} cover={DUG_X(0.25)} time="day" pickup={false} />
    {P({role: 'shopman', t: T, position: [-6.0, 0.08, -3.6], rotY: -40, face: 'tired', armL: 'hip', armR: 'hold', lean: 12, sway: 3 * Math.sin(T * 1.3)})}</>})],
  // 7 "ఒక్కరూ రారు" nobody comes: the smile drops
  [7.40, (lt, T, d) => { const f = faceCam([-6.0, 0.08, -3.6], -40, lp(1.6, 1.3, sm(lt / d)), 1.25, 1.12, 12);
    return {...f, fov: 40, scene: <><HeistWorld dug={DIG} cover={DUG_X(0.25)} time="day" pickup={false} />
      {P({role: 'shopman', t: T, position: [-6.0, 0.08, -3.6], rotY: -40, face: lt < 0.35 ? 'friendly' : lt < 0.6 ? 'calm' : 'worried', armL: 'hip', headYaw: lp(0, 25, sm((lt - 0.3) / 0.4))})}</>}; }],
  // 8 "అయినా ప్రతి రాత్రి" the same street at night, crane down
  [8.42, (lt, T, d) => ({cam: L3([2.4, 6.5, 5.5], [1.7, 3.0, 3.0], sm(lt / d)), tgt: [-3.0, 1.3, -4.2], fov: 52, scene: <><HeistWorld dug={DIG} time="night" cut={false} load={2} />
    {P({role: 'digger_thin', t: T, position: [-2.4, 0, -6.3], rotY: 160, face: 'worried', propL: 'sack', armL: 'hold'})}</>})],
  // 9 "బస్తాలు బస్తాలు లారీ ఎక్కుతాయి" sacks onto the pickup, handheld
  [10.06, (lt, T, d) => { const u = lt / d, ph = osc(lt, 0.9);
    return {cam: [0.9 + 0.05 * Math.sin(lt * 1.7), 1.5 + 0.03 * Math.sin(lt * 2.3), -9.2], tgt: [-3.0 + 0.04 * Math.sin(lt * 1.3), 1.0, -4.4], fov: 52, scene: <><HeistWorld dug={DIG} time="night" cut={false} load={3 + Math.floor(u * 3.99)} />
      {P({role: 'digger_thin', t: T, position: [-2.4, 0, -6.3], rotY: 180, face: 'worried', propL: 'sack', armL: arm('grab', 'reach', ph), armR: arm('grab', 'reach', ph), lean: 8 * ph})}
      {P({role: 'digger_big', t: T, position: [-4.0, 0.16, -3.9], rotY: 110, face: 'determined', propR: 'sack', armL: arm('reach', 'grab', ph), armR: arm('hold', 'reach', ph)})}</>}; }],
  // 10 "కానీ ఆ బస్తాల్లో ఉన్నది గడ్డి కాదు" close on a sack, nervous face behind it
  [11.88, (lt, T, d) => ({cam: L3([-2.2, 1.25, -7.45], [-2.3, 1.22, -7.15], sm(lt / d)), tgt: [-2.4, 1.12, -6.3], fov: 44, scene: <><HeistWorld dug={DIG} time="night" cut={false} />
    <Fill p={[-1.9, 1.8, -7.3]} i={3} d={4} />
    {P({role: 'digger_thin', t: T, position: [-2.4, 0, -6.3], rotY: 180, face: 'worried', propL: 'sack', armL: 'hold', armR: arm('hold', 'show', osc(lt, 1.8)), headPitch: 12, headYaw: 10 * Math.sin(lt * 2)})}</>})],
  // 11 "మట్టి" the sack opens: dirt pours out (snap zoom)
  [14.42, (lt, T, d) => ({cam: L3([2.1, 1.2, 2.0], [1.45, 0.75, 1.4], eo(lt / 0.18)), tgt: [0.5, 0.16, 0.0], fov: 40, scene: <><TimeLight time="night" fog={null} sky={false} shadow={[4, 4, 4]} /><Ground />
    <Fill p={[0.9, 1.4, 1.4]} c="#FFD8A0" i={10} d={5} /><hemisphereLight args={['#8090C0', '#2A2018', 0.8]} /><Fill p={[-1.2, 1.2, -0.5]} c="#7A90C8" i={2} d={5} />
    <group rotation={[0, 0, -1.35]} position={[0.0, 0.22, 0]}><Sack p={[0, -0.13, 0]} s={1.3} /></group>
    <Particles n={160} seed={5} t={lt + 0.25} origin={[0.42, 0.24, 0]} vel={[1.1, 0.5, 0]} spread={0.8} size={0.012} rate={300} life={0.9} floor={0.015} />
    <mesh position={[0.8, 0, 0]} scale={[0.28 * eo(lt / 0.5) + 0.05, 0.16 * eo(lt / 0.5) + 0.03, 0.28 * eo(lt / 0.5) + 0.05]} material={std('dirtPile2', {color: '#4E3420', roughness: 1})}><sphereGeometry args={[1, 18, 10, 0, TAU, 0, Math.PI / 2]} /></mesh></>})],
  // 12 "ఎందుకంటే షాపు నేల కింద" the camera sinks through the shop floor (cutaway) into the shaft
  [14.96, (lt, T, d) => { const u = sm(lt / d);
    return {cam: L3([-7.0, 2.4, 6.8], [-6.6, -1.7, 5.8], u), tgt: L3([-7.3, 1.1, -2.0], [-6.5, -3.2, -0.8], u), fov: 50, scene: <><HeistWorld dug={DIG} cover={DUG_X(0.5)} time="night" /><UG />
      {PT({role: 'digger_thin', t: T, position: [lp(-4.9, -6.0, lt / d), TY0, -0.7], rotY: -90, face: 'tired', propL: 'sack', armL: 'hold', walk: T * 5, lean: 12})}</>}; }],
  // 13 "వాళ్ళు తవ్వుతున్నారు" digger_big at the dig face, shovel swinging, dirt flying
  [17.04, (lt, T, d) => { const xe = DUG_X(0.5), sw = osc(lt, 1.7);
    return {cam: L3([xe + 1.0, -3.3, 2.5], [xe + 0.8, -3.35, 2.0], lt / d), tgt: [xe - 0.45, -3.62, -0.65], fov: 44, scene: <><HeistWorld dug={DIG} cover={xe} time="night" /><UG />
      <Fill p={[xe + 0.2, -3.3, 0.8]} i={1.6} d={3} />
      {PT({role: 'digger_big', t: T, position: [xe - 0.8, TY0, -0.65], rotY: 90, face: 'determined', propR: 'shovel', armR: arm('grab', 'up', sw), armL: arm('grab', 'reach', sw), crouch: 0.06, lean: 8 + 10 * sw})}
      {[0, 1, 2].map((k) => <Particles key={k} n={14} seed={20 + k} t={(lt + k * 0.59) % 1.77} origin={[xe - 0.1, -3.7, -0.65]} vel={[-1.4, 1.4, 0]} spread={1.0} size={0.03} life={0.9} floor={TY0 + 0.02} />)}</>}; }],
  // 14 "రోడ్డు కిందుగా బ్యాంకు వైపు ఒక సొరంగం" wide cutaway: glide along the tunnel from the shop to the bank
  [18.12, (lt, T, d) => { const u = sm(lt / d);
    return {cam: L3([-5.5, -1.7, 7.4], [4.0, -1.7, 7.4], u), tgt: L3([-5.0, -3.2, -1.0], [4.2, -3.2, -1.0], u), fov: 46, scene: <><HeistWorld dug={DIG} cover={DUG_X(0.7)} time="day" /><Diggers t={T} p={0.7} thinX={lp(-3.2, 0.2, lt / d)} thinBack /></>}; }],
  // 15 "భుజాలంత సన్నగా" tight: digger_thin crawls with a sack between the timber frames
  [20.70, (lt, T, d) => { const x = lp(-0.5, -1.6, lt / d);
    return {cam: [x + 0.95, -3.42, 1.55], tgt: [x - 0.05, -3.58, -0.65], fov: 44, scene: <><HeistWorld dug={DIG} cover={DUG_X(0.7)} time="night" /><UG /><Fill p={[x + 0.4, -3.3, 0.6]} i={1.4} d={2.5} />
      {PT({role: 'digger_thin', t: T, position: [x, TY0, -0.65], rotY: -90, face: 'tired', propL: 'sack', armL: 'hold', armR: 'reach', walk: lt * 5, stride: 0.6, crouch: 0.16, lean: 34})}</>}; }],
  // 16 "మూడు నెలలు రోజు కొంచెం కొంచెం" time-lapse: the tunnel grows, day and night flicker above
  [22.14, (lt, T, d) => timeLapse(lt, d, false)],
  // 17 "ఒక శుక్రవారం రాత్రి" the tunnel end right under the vault, slow push
  [24.78, (lt, T, d) => ({cam: L3([8.9, -1.6, 6.4], [8.0, -2.4, 4.2], sm(lt / d)), tgt: [6.6, -2.9, -0.7], fov: 46, scene: <><HeistWorld dug={DIG} time="night" vault="full" /><UG /><Fill p={[6.3, -3.4, 0.8]} i={2} d={3} /><Diggers t={T} p={DIG} thinX={5.6} bigArm="rest" thinWalk={false} /></>})],
  // 18 "సరిగ్గా లాకర్ కిందకి చేరారు" digger_big looks up at the slab, taps it, nods to digger_thin
  [26.20, (lt, T, d) => { const tap = lt > 0.25 && lt < 1.1 ? osc(lt, 3) : 0, nod = lt > 1.1;
    return {cam: L3([5.9, -3.25, 1.6], [6.05, -3.3, 1.35], lt / d), tgt: [6.55, -3.45, -0.6], fov: 46, scene: <><HeistWorld dug={DIG} time="night" vault="full" /><UG /><Fill p={[6.2, -3.3, 0.7]} i={1.8} d={2.5} />
      {PT({role: 'digger_big', t: T, position: [6.5, TY0, -0.6], rotY: nod ? -40 : 20, face: nod ? 'smug' : 'determined', headPitch: nod ? 8 * Math.sin(lt * 9) : -32, armR: nod ? 'rest' : arm('up', 'reach', tap), crouch: 0.04})}
      {PT({role: 'digger_thin', t: T, position: [5.6, TY0, -0.75], rotY: 70, face: 'worried', headPitch: -20, crouch: 0.05})}</>}; }],
  // 19 "పైన గార్డు" bank lobby at night: the guard strolls with his coffee
  [27.98, (lt, T, d) => { const x = lp(9.5, 8.5, lt / d);
    return {cam: [x - 3.1, 1.55, -0.35], tgt: [x, 1.15, -2.5], fov: 50, scene: <><HeistWorld dug={DIG} time="night" vault="full" />
      {P({role: 'guard', t: T, position: [x, 0.1, -2.5], rotY: -100, face: 'calm', propR: 'coffee', armR: 'hold', walk: lt * 5.5})}</>}; }],
  // 20 "ఏమీ తెలియకుండా తిరుగుతున్నాడు" tall cutaway: tilt down from the guard to the diggers, the slab between
  [29.02, (lt, T, d) => { const u = sm(lt / d), x = lp(8.7, 8.1, lt / d);
    return {cam: L3([7.4, -0.7, 7.2], [7.2, -1.4, 7.0], u), tgt: L3([7.9, 1.0, -2.4], [6.9, -3.3, -0.65], u), fov: 50, scene: <><HeistWorld dug={DIG} time="night" vault="full" /><UG k={0.7} />
      {P({role: 'guard', t: T, position: [x, 0.1, -2.4], rotY: -95, face: 'calm', propR: 'coffee', armR: 'hold', walk: lt * 4.5})}
      {PT({role: 'digger_big', t: T, position: [6.6, TY0, -0.65], rotY: 90, face: 'determined', propR: 'sledgehammer', armR: 'hold', crouch: 0.06})}
      {PT({role: 'digger_thin', t: T, position: [5.6, TY0, -0.65], rotY: 90, face: 'worried', headPitch: -20, crouch: 0.05})}</>}; }],
  // 21 "మధ్యలో మీటరు మందం concrete" the slab cross-section, the 1 m marker grows
  [30.72, (lt, T, d) => ({cam: L3([8.5, -2.3, 2.7], [8.3, -2.45, 2.25], sm(lt / d)), tgt: [7.75, -2.65, 0], fov: 44, scene: <><HeistWorld dug={DIG} time="night" vault="full" /><UG /><Fill p={[8.0, -2.6, 1.4]} i={3} d={3.5} />
    <Measure x={7.45} y0={SB} y1={SL} z={0.08} k={eo((lt - 0.3) / 0.6)} />
    {PT({role: 'digger_big', t: T, position: [6.6, TY0, -0.65], rotY: 90, face: 'determined', propR: 'sledgehammer', armR: 'hold', crouch: 0.06})}</>})],
  // 22 "ఢామ్" sledgehammer up into the slab: flash, dust, shake (bang SFX covers the word)
  [33.04, (lt, T, d) => { const hit = 0.22, a = lt - hit;
    return {cam: [5.95, -3.3, 1.7], tgt: [6.6, -3.35, -0.65], fov: 48, shake: a > 0 ? 0.06 * Math.exp(-a * 7) : 0, scene: <><HeistWorld dug={DIG} time="night" vault="full" /><UG />
      {a > 0 && a < 0.25 && <><pointLight position={[6.8, -3.2, -0.6]} color="#FFF2D0" intensity={30 * (1 - a / 0.25)} distance={5} decay={2} />
        <mesh position={[6.8, -3.12, -0.65]} scale={0.25 * (1 - a / 0.25) + 0.05} material={emis('#FFF4E0', 3)}><sphereGeometry args={[1, 14, 10]} /></mesh></>}
      {a > 0 && <Dust t={a} at={[6.8, -3.15, -0.65]} n={30} s={0.5} />}
      {a > 0 && <Particles n={20} seed={9} t={a} origin={[6.8, -3.12, -0.65]} vel={[0, -0.5, 0]} spread={2.2} size={0.03} color="#A9A79F" life={0.6} floor={TY0 + 0.02} />}
      {PT({role: 'digger_big', t: T, position: [6.45, TY0, -0.6], rotY: 40, face: 'angry', propR: 'sledgehammer', armR: arm('grab', 'up', eo(lt / hit)), armL: 'rest', crouch: lp(0.12, 0.0, eo(lt / hit))})}</>}; }],
  // 23 "అది పగిలింది" the vault floor cracks, the chunk drops, dust and bulb light rise from the hole
  [33.76, (lt, T, d) => { const br = lt > 0.28, a = lt - 0.28;
    return {cam: L3([8.9, -0.55, 2.5], [8.15, -0.95, 1.55], eo(lt / 0.2)), tgt: [7.4, -2.15, -0.5], fov: 48, shake: br && a < 0.3 ? 0.03 * (1 - a / 0.3) : 0, scene: <><HeistWorld dug={br ? 1 : DIG} time="night" vault="full" />
      {!br && <mesh position={[7.4, SL + 0.006, -0.45]} rotation={[-Math.PI / 2, 0, 0]} material={gc('crackM', () => new THREE.MeshBasicMaterial({map: tex('crack', 256, 256, (g, W) => { g.clearRect(0, 0, W, W); g.strokeStyle = '#1A1816'; g.lineWidth = 4; const r = rnd(77);
          for (let k = 0; k < 9; k++) { g.beginPath(); let x = W / 2, y = W / 2; g.moveTo(x, y); for (let s = 0; s < 6; s++) { const an = k / 9 * TAU + (r() - 0.5) * 0.8; x += Math.cos(an) * 20; y += Math.sin(an) * 20; g.lineTo(x, y); } g.stroke(); } }, [1, 1]), transparent: true}))}>
        <planeGeometry args={[0.9 * eo(lt / 0.25) + 0.05, 0.9 * eo(lt / 0.25) + 0.05]} /></mesh>}
      {br && a < 0.5 && <Cyl rt={0.18} h={0.12} p={[7.4, SL - 0.08 - 3.5 * a * a, -0.45]} r={[a * 3, 0, a * 2]} m={std('rubble', {color: '#A9A79F', roughness: 0.95})} seg={9} />}
      {br && <><Dust t={a} at={[7.4, SL + 0.1, -0.45]} n={26} s={0.45} life={1.0} color="#8E887E" /><pointLight position={[7.4, SL + 0.3, -0.45]} color="#FFC07A" intensity={3 * eo(a / 0.3)} distance={3} decay={2} /></>}</>}; }],
  // 24 "శని, ఆదివారం" digger_thin's head pops up through the hole, eyes wide at the cash
  [34.84, (lt, T, d) => ({cam: L3([8.05, -1.15, 1.4], [7.9, -1.3, 1.0], sm(lt / d)), tgt: [7.35, -1.85, -0.6], fov: 50, scene: <><HeistWorld dug={1} time="night" vault="full" />
    {P({role: 'digger_thin', t: T, position: [7.4, lp(SL - 1.75, SL - 1.05, ob(lt / 0.4)), -0.45], rotY: 15, face: lt > 0.3 ? 'shock' : 'worried', headPitch: -6})}</>})],
  // 25 "నోట్ల బస్తా తర్వాత బస్తా" cash passed hand to hand down the tunnel, the clock and the calendar run Sat -> Sun
  [36.10, (lt, T, d) => { const u = lt / d, ph = osc(lt, 1.2), cx = lp(7.8, 6.3, sm(u));
    return {cam: [cx, -2.95, 2.6], tgt: [cx - 0.9, -3.6, -0.65], fov: 46, scene: <><HeistWorld dug={1} time="night" vault="broken" /><UG /><Fill p={[6.6, -3.3, 0.8]} i={1.5} d={3} />
      <Clock p={[5.9, -3.35, -1.24]} t={lt * 3} /><Calendar p={[5.4, -3.35, -1.24]} day={u < 0.5 ? 'SAT' : 'SUN'} />
      <Cash p={[4.9, TY0, -0.7]} n={Math.round(lp(6, 22, u))} seed={11} />
      {PT({role: 'digger_big', t: T, position: [7.2, TY0, -0.55], rotY: -70, face: 'laugh', propR: 'cash_bag', armR: arm('up', 'reach', ph), armL: arm('up', 'hold', ph)})}
      {PT({role: 'digger_thin', t: T, position: [6.2, TY0, -0.7], rotY: 70, face: 'laugh', propL: 'cash_bag', armL: arm('reach', 'hold', ph), armR: arm('reach', 'grab', ph)})}</>}; }],
  // 26 "సోమవారం పొద్దున్న" Monday morning sun on the bank, staff arrive (crane down)
  [38.28, (lt, T, d) => ({cam: L3([-1.2, 5.5, 5.5], [-1.4, 2.2, 3.6], sm(lt / d)), tgt: [6.6, 2.0, -3.2], fov: 54, scene: <><HeistWorld dug={1} time="morning" cut={false} pickup={false} vault="empty" shop="empty" />
    {P({k: 's1', role: 'everyday', t: T, position: [3.9, 0.16, lp(1.9, 0.5, lt / d)], rotY: 180, face: 'calm', walk: lt * 5.5, propR: 'bag'})}
    {P({k: 's2', role: 'woman', t: T, position: [4.2, 0.16, lp(3.0, 0.9, lt / d)], rotY: 180, face: 'friendly', walk: lt * 5.5 + 1})}</>})],
  // 27 "లాకర్ ఖాళీ" the guard finds the vault empty, the hole in the floor; his coffee drops
  [39.56, (lt, T, d) => { const sh = lt > 0.15, a = lt - 0.2, punch = sm((lt - 0.12) / 0.2);
    return {cam: L3([8.9, -1.0, 0.9], [7.6, -1.05, -0.55], punch), tgt: L3([6.6, -1.6, -1.7], [6.55, -0.95, -2.05], punch), fov: 54, scene: <><HeistWorld dug={1} time="morning" vault="empty" shop="empty" pickup={false} />
      {P({role: 'guard', t: T, position: [6.5, SL, -2.1], rotY: 30, face: sh ? 'shock' : 'calm', propR: lt < 0.2 ? 'coffee' : null, armR: arm('hold', 'cheeks', sm((lt - 0.2) / 0.2)), armL: arm('rest', 'cheeks', sm((lt - 0.2) / 0.2))})}
      {a > 0 && <Cyl rt={0.05} rb={0.04} h={0.12} p={[6.62, Math.max(SL + 0.06, SL + 0.82 - 4.9 * a * a), -1.85]} r={[a * 7, 0, a * 4]} m={std('cup', {color: '#F4F0E4'})} seg={12} />}
      {a > 0.4 && <mesh position={[6.62, SL + 0.004, -1.8]} rotation={[-Math.PI / 2, 0, 0]} scale={eo((a - 0.4) / 0.3) * 0.25 + 0.01} material={std('coffeeSp', {color: '#4A2C18', roughness: 0.2})}><circleGeometry args={[1, 20]} /></mesh>}</>}; }],
  // 28 "షాపు కూడా ఖాళీ" the cop pushes the grass-shop door open: empty, dirt everywhere
  [40.64, (lt, T, d) => { const op = eo((lt - 0.38) / 0.3), x = lp(-3.9, -5.6, sm((lt - 0.2) / 0.8)), push = sm((lt - 0.22) / 0.18) * (1 - sm((lt - 0.75) / 0.2));
    return {cam: L3([-2.3, 1.75, -2.3], [-2.8, 1.6, -2.75], sm(lt / d)), tgt: [-4.9, 1.05, -3.75], fov: 54, scene: <><HeistWorld dug={1} time="morning" vault="empty" shop="empty" pickup={false} door={op} />
      {P({role: 'cop', t: T, position: [x, x < -4.6 ? 0.08 : 0.16, -3.75], rotY: -90, face: 'serious', armL: arm('rest', 'reach', push), walk: lt > 0.2 && lt < 1.0 ? lt * 6 : null})}</>}; }],
  // 29 "ఒక్క వేలిముద్ర కూడా లేదు" the cop with a magnifier over the white powder: nothing
  [41.72, (lt, T, d) => ({cam: L3([-9.2, 1.4, -0.4], [-8.7, 1.25, -0.9], sm(lt / d)), tgt: [-6.4, 0.55, -2.8], fov: 52, scene: <><HeistWorld dug={1} time="morning" vault="empty" shop="empty" pickup={false} door={1} />
    {P({role: 'cop', t: T, position: [-6.2, 0.08, -2.6], rotY: -50, face: lt > 0.9 ? 'angry' : 'serious', propR: 'magnifier', armR: arm('reach', 'grab', osc(lt, 0.8)), crouch: 0.25, lean: 22, headYaw: 15 * Math.sin(lt * 2.4)})}</>})],
  // 30 "పక్కా దొంగతనం" the boss in his hideout fanning notes, grinning (slow orbit)
  [43.34, (lt, T, d) => { const an = lp(30, 58, lt / d) * Math.PI / 180;
    return {cam: [0.2 + Math.sin(an) * 2.7, 1.5, -0.5 + Math.cos(an) * 2.7], tgt: [0.2, 1.05, -0.5], fov: 52, scene: <><Hideout />
      {P({role: 'boss', t: T, position: [0.2, 0, -0.5], rotY: 40, face: 'laugh', propR: 'cash', armR: arm('show', 'hold', osc(lt, 2.4)), armL: 'hip'})}</>}; }],
  // 31 "కానీ" freeze on the grin (music cuts)
  [44.52, (lt, T, d) => ({...faceCam([0.2, 0, -0.5], 40, 1.45, 1.28, 1.2, 8), fov: 40, scene: <><Hideout />
    {P({role: 'boss', t: 44.52, blink: false, position: [0.2, 0, -0.5], rotY: 40, face: 'laugh', propR: 'cash', armR: 'show', armL: 'hip'})}</>})],
  // 32 "ఒకే ఒక్క తప్పు చేశారు" fast push into his eyes
  [45.20, (lt, T, d) => ({...faceCam([0.2, 0, -0.5], 40, lp(1.45, 0.72, eo(lt / 0.9)), 1.25, 1.21, 8), fov: 40, scene: <><Hideout />
    {P({role: 'boss', t: T, position: [0.2, 0, -0.5], rotY: 40, face: 'smug', propR: 'cash', armR: 'show', armL: 'hip'})}</>})],
  // 33 "మూడు నెలలు ఓపిగ్గా తవ్వారు" flashback: the tunnel time-lapse in sepia
  [46.64, (lt, T, d) => timeLapse(lt, d, true)],
  // 34 "కానీ ఒక్క రోజు కూడా ఆగలేదు" the boss can't sit still: he jumps up and grabs the cash bag
  [48.54, (lt, T, d) => { const up = eo(lt / 0.3), x = lp(0.2, 1.7, sm((lt - 0.55) / 1.2));
    return {cam: [2.5, 1.5, 2.3], tgt: L3([0.2, 0.9, -0.5], [x, 1.1, -0.3], eo(lt / 0.5)), fov: 52, scene: <><Hideout />
      {P({role: 'boss', t: T, position: [x, 0, lp(-0.5, -0.2, sm((lt - 0.55) / 1.2))], rotY: lt < 0.55 ? 40 : lp(40, 95, sm((lt - 0.55) / 0.3)), face: 'determined', crouch: lp(0.35, 0, up), lean: lp(25, 4, up),
        propL: lt > 0.35 ? 'cash_bag' : null, armL: arm('grab', 'hold', sm((lt - 0.35) / 0.25)), walk: lt > 0.6 ? (lt - 0.6) * 7 : null})}</>}; }],
  // 35 "మర్నాడే కార్ల షాపుకెళ్ళి కార్లు కొన్నారు" the boss points at car after car; SALE tags flip to SOLD
  [50.50, (lt, T, d) => { const u = lt / d, x = lp(-6.0, 2.8, u);
    return {cam: [x + 1.2, 1.8, 6.6], tgt: [x - 0.2, 1.1, -0.4], fov: 54, scene: <><CarLotHQ sold={Math.min(6, Math.floor(u * 6.6))} />
      {P({role: 'boss', t: T, position: [x, 0, 1.35], rotY: 90, face: 'smug', armL: 'point', propR: 'cash_bag', walk: lt * 4, headYaw: -25})}
      {P({role: 'cardealer', t: T, position: [x - 1.3, 0, 1.75], rotY: 90, face: 'laugh', propL: 'keys', armR: 'wave', walk: lt * 4})}</>}; }],
  // 36 "అది నోట్ల కట్టలతో" bundles thumped onto the dealer's desk, the stack keeps growing
  [53.12, (lt, T, d) => { const ph = osc(lt, 2.6);
    return {cam: [7.0, 1.75, 4.3], tgt: L3([6.3, 0.9, 1.65], [6.3, 1.25, 1.65], sm(lt / d)), fov: 48, scene: <><CarLotHQ sold={6} deskCash={Math.min(25, 3 + Math.floor(lt / 0.12))} />
      {P({role: 'boss', t: T, position: [6.02, 0, 2.3], rotY: 151, face: 'smug', propR: 'cash', armR: arm('reach', 'grab', ph), armL: 'hip', lean: 8 * ph})}
      {P({role: 'cardealer', t: T, position: [6.74, 0, 0.99], rotY: -29, face: 'laugh', propL: 'keys', armL: 'hold'})}</>}; }],
  // 37 "కార్ల షాపు వాడికి అనుమానం" the dealer's smile fades: side-eye at the notes
  [54.58, (lt, T, d) => ({...faceCam([6.74, 0, 0.99], -29, lp(1.7, 1.4, sm(lt / d)), 1.35, 1.0, -48), fov: 42, scene: <><CarLotHQ sold={6} deskCash={25} />
    {P({role: 'cardealer', t: T, position: [6.74, 0, 0.99], rotY: -29, face: lt < 0.4 ? 'laugh' : lt < 0.7 ? 'calm' : 'serious', headYaw: lp(0, 22, sm((lt - 0.6) / 0.4)), headPitch: lp(0, 12, sm((lt - 0.6) / 0.4)), armL: 'hold', propL: 'keys'})}</>})],
  // 38 "పోలీసులకు ఫోను" the dealer whispers into a phone behind a car (handheld)
  [56.08, (lt, T, d) => ({cam: [-1.1 + 0.04 * Math.sin(lt * 2.1), 1.2 + 0.03 * Math.sin(lt * 2.9), 1.9], tgt: [-2.3, 1.05, -0.15], fov: 44, scene: <><CarLotHQ sold={6} deskCash={25} />
    {P({role: 'cardealer', t: T, position: [-2.3, 0, -0.15], rotY: 25, face: 'worried', propL: 'phone', armL: 'cheeks', crouch: 0.12, lean: 10, headYaw: 25 * Math.sin(lt * 2.2)})}</>})],
  // 39 "కార్లతో వెళ్తున్న లారీని ఆపితే" highway: the police car swerves in front of the car carrier
  [57.12, (lt, T, d) => { const u = lt / d, cx = lp(-14, 0, eo(u)), px = lp(-6, 11.2, sm(u * 1.1)), pz = lp(-2.2, 1.4, sm((u - 0.35) / 0.45)), pr = 0.6 * Math.sin(Math.PI * cl((u - 0.35) / 0.45));
    return {cam: [cx + 13, 2.2, 11.5], tgt: [cx + 6.5, 1.3, 1.0], fov: 50, scene: <><HighwayHQ flash={lt * 2.2} carrierX={cx} police={[px, 0, pz]} policeRot={pr} /></>}; }],
  // 40 "కార్ల లోపల నోట్ల కట్టలు" a car taken off the carrier: the cop swings its back door open and bundles spill out of the door onto the road
  [59.16, (lt, T, d) => { const op = eo((lt - 0.1) / 0.35), hx = -1.49, dz = 3.36, ang = op * 1.25;
    return {cam: L3([0.9, 2.5, 4.8], [0.6, 2.3, 4.75], sm(lt / d)), tgt: [-1.8, 0.55, 3.4], fov: 58, scene: <><HighwayHQ flash={lt * 2.2} carrierX={9.5} police={[-7.2, 0, 3.1]} policeRot={0.15} />
      <Car p={[-1.6, 0, 2.6]} color="#E8E6E0" />
      {/* the open back-door gap (dark interior) and the door panel on its front hinge */}
      <mesh position={[(hx - 0.92 + hx) / 2, 0.68, dz + 0.035]} material={std('carGap', {color: '#141618', roughness: 0.9})}><planeGeometry args={[0.86, 0.66]} /></mesh>
      <group position={[hx - 0.92, 0, dz + 0.04]} rotation={[0, -ang, 0]}>
        <RB s={[0.9, 0.5, 0.05]} p={[0.46, 0.58, 0]} m={std('cardoor', {color: '#E8E6E0', metalness: 0.3, roughness: 0.35})} rad={0.02} />
        <RB s={[0.8, 0.3, 0.03]} p={[0.46, 0.99, 0]} m={std('cardoorWin', {color: '#2A3036', metalness: 0.4, roughness: 0.15})} rad={0.015} />
      </group>
      {Array.from({length: 16}, (_, i) => { const t0 = 0.4 + i * 0.07, a = lt - t0; if (a < 0) return null;
        const x = -2.0 + (i % 4) * 0.26, zEnd = dz + 0.45 + (Math.floor(i / 4) % 2) * 0.22, yl = 0.05 + Math.floor(i / 8) * 0.1, k = cl(a / 0.25);
        const z = lp(dz - 0.25, zEnd, k), y = k < 1 ? lp(0.62, 0.5, k) : Math.max(yl, 0.5 - 4.9 * (a - 0.25) * (a - 0.25));
        return <Bundle key={i} p={[x, y, z]} />; })}
      {P({role: 'cop', t: T, position: [-0.2, 0, 3.6], rotY: -100, face: lt > 0.55 ? 'shock' : 'serious', armR: arm('reach', 'cheeks', sm((lt - 0.7) / 0.3)), armL: arm('rest', 'cheeks', sm((lt - 0.7) / 0.3))})}</>}; }],
  // 41 "గడ్డి షాపుతో కొట్టేశారు" the PLASTIC GRASS sign swings on its hinge over the empty shop
  [60.88, (lt, T, d) => ({cam: L3([-2.7, 1.85, -0.9], [-3.05, 1.95, -1.5], sm(lt / d)), tgt: [-4.15, 2.2, -2.95], fov: 46, scene: <><HeistWorld dug={1} time="morning" cut={false} pickup={false} vault="empty" shop="empty" door={1} />
    <HangSign p={[L.shop[1], 2.62, -2.95]} ang={0.38 * Math.sin(lt * 3.4) * Math.exp(-lt * 0.35)} /></>})],
  // 42 "కార్ల షాపుతో దొరికిపోయారు" car lot: the boss in handcuffs, the dealer waves bye; push in to the boss
  [62.48, (lt, T, d) => { const u = sm(lt / d);
    return {cam: L3([0.3, 1.7, 7.4], [0.45, 1.45, 4.4], u), tgt: L3([0.1, 1.05, 1.0], [0.55, 1.2, 1.5], u), fov: 50, scene: <><CarLotHQ sold={6} deskCash={25} />
      {P({role: 'boss', t: T, position: [0.6, 0, 1.6], rotY: 0, face: 'worried', propR: 'cuffs', armR: 'hold', armL: 'hold', headPitch: 10})}
      {P({role: 'cop', t: T, position: [1.3, 0, 1.45], rotY: -35, face: 'serious', armR: 'grab', armL: 'reach'})}
      {P({role: 'cardealer', t: T, position: [-1.3, 0, 1.75], rotY: 25, face: 'laugh', armR: 'wave', propL: 'keys'})}</>}; }],
  // 43 "కానీ దొరికింది" police table: a small heap of the bundles from the cars, the cop counts
  [64.08, (lt, T, d) => ({cam: L3([1.9, 1.7, 2.7], [1.75, 1.6, 2.4], lt / d), tgt: [0, 0.9, 0], fov: 50, scene: <><PoliceRoom />
    {P({role: 'cop', t: T, position: [-0.4, 0, -1.1], rotY: 10, face: 'serious', armR: arm('grab', 'hold', osc(lt, 2)), armL: 'hold', headPitch: 18})}</>})],
  // 44 "మొత్తంలో ఒక్క శాతం కూడా కాదు" pull back: the small heap against the ghost of the full vault (1% vs 100%)
  [65.18, (lt, T, d) => { const u = sm(lt / d), g = sm((lt - 0.4) / 0.6);
    return {cam: L3([0.9, 1.5, 1.6], [2.4, 2.4, 5.6], u), tgt: L3([-0.2, 1.1, -0.4], [0, 1.2, -1.5], u), fov: 52, scene: <><PoliceRoom /><Ghosts op={g} />
      {g > 0.05 && <><mesh position={[0, 3.0, -1.95]} scale={g} material={pctTag('100%', '#2E7D4A')}><planeGeometry args={[1.0, 0.43]} /></mesh>
        <mesh position={[0.05, 1.08, 0.4]} scale={g} material={pctTag('1%', '#C0302A')}><planeGeometry args={[0.5, 0.22]} /></mesh></>}
      {P({role: 'cop', t: T, position: [-0.4, 0, -1.1], rotY: 10, face: 'shock', armR: 'hold', armL: 'hold', headPitch: lp(18, -5, g)})}</>}; }],
  // 45 "మిగతా డబ్బు ఎక్కడుందో" the empty tunnel, one bulb flickers, slow push along it
  [67.22, (lt, T, d) => { const x = lp(2.6, 4.6, lt / d), fl = (Math.floor(lt * 14) * 7919) % 11 < 3 ? 0.15 : 1;
    return {cam: [x, -3.35, 2.3], tgt: [x + 1.5, -3.6, -0.8], fov: 48, scene: <><HeistWorld dug={1} time="night" vault="empty" shop="empty" pickup={false} bulbI={fl} /><UG k={0.45} /></>}; }],
  // 46 "ఈ రోజుకి ఎవ్వరికీ తెలీదు" sink down through the soil into darkness; the last bulb goes out
  [68.72, (lt, T, d) => { const u = sm(lt / d), off = lt > 1.15 ? 0 : lt > 0.95 ? ((Math.floor(lt * 20) % 2) ? 0.2 : 1) : 1;
    return {cam: L3([4.4, -3.3, 5.0], [4.4, -10.8, 6.2], u), tgt: L3([4.4, -3.6, -0.6], [4.4, -11.8, -0.6], u), fov: 48, black: sm((lt - (d - 0.7)) / 0.6), scene: <><HeistWorld dug={1} time="night" vault="empty" shop="empty" pickup={false} bulbI={off} /><UG k={0.45 * off} /></>}; }],
];

export const shotAt = (T) => { let i = 0; while (i + 1 < S.length && T >= S[i + 1][0]) i++; return i; };

export const HeistShort = ({still = null, audio = true}) => {
  const f = useCurrentFrame(); const {width, height} = useVideoConfig();
  const T = still ?? f / FPS;
  const i = shotAt(T); const [st, fn] = S[i]; const d = (S[i + 1] ? S[i + 1][0] : END) - st;
  const r = fn(T - st, T, d);
  const sh = r.shake || 0, jit = (k) => sh * Math.sin(T * 91 + k * 37) * Math.cos(T * 53 + k);
  const cam = [r.cam[0] + jit(1), r.cam[1] + jit(2), r.cam[2] + jit(3)];
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {audio && still === null && <Audio src={staticFile('vo_LOCKED.wav')} />}
      <AbsoluteFill style={{filter: r.sepia ? 'sepia(0.85) contrast(1.05) brightness(0.95)' : undefined}}>
        <ThreeCanvas key={'c'} width={width} height={height} shadows camera={{position: cam, fov: r.fov, near: 0.12, far: 400}} gl={{antialias: false, toneMapping: THREE.NoToneMapping, preserveDrawingBuffer: true}} dpr={1}>
          <Rig pos={cam} tgt={r.tgt} fov={r.fov} />
          <group key={'shot' + i}>{r.scene}</group>
          <EffectComposer multisampling={4}>
            <N8AO aoRadius={0.6} distanceFalloff={0.8} intensity={2.2} color="#20140c" halfRes={false} />
            <Bloom intensity={0.55} luminanceThreshold={0.92} luminanceSmoothing={0.2} mipmapBlur />
            <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
            <BrightnessContrast brightness={0.02} contrast={0.08} />
            <HueSaturation saturation={0.06} />
            <Vignette darkness={0.32} offset={0.32} />
          </EffectComposer>
        </ThreeCanvas>
      </AbsoluteFill>
      {r.black > 0 && <AbsoluteFill style={{background: '#000', opacity: r.black}} />}
    </AbsoluteFill>
  );
};
// probe: one frame per shot (mid) for fast checking. Composition HeistProbe, frame i = shot i mid
export const HeistProbe = () => { const f = useCurrentFrame(); const i = Math.min(S.length - 1, f); const st = S[i][0], en = S[i + 1] ? S[i + 1][0] : END;
  return <HeistShort still={st + (en - st) * 0.55} audio={false} />; };
