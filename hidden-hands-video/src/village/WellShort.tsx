// @ts-nocheck
// "నేను అమ్మింది బావి… నీళ్ళు కాదు!": Telugu Short, animatic v1 (9 Dec 2026).
// Voice: D:\well-not-water\public\vo.mp3 (Mike PVC, eleven_v4, normal pace 1.0x, 76.08 s). Shot starts = line starts from
// the speech-to-text word timings (D:\well-not-water\vo\take3_stt.json). Shot plan: ideas/hidden-hands/well-design/shot-plan-v1.md
import React, {useLayoutEffect, useMemo} from 'react';
import * as THREE from 'three';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useFrame, useThree} from '@react-three/fiber';
import {FreshMythPerson, villageRopeWrist} from '../hh_myth/FreshMythCast';
import {VILLAGE_CAST, BucketProp, StickProp, PaperProp, PouchProp, PotProp, LedgerProp, SickleProp, MilkCanProp} from './VillageCast';
import {VillageWorld2, VillageLight2} from './VillageMore';
import {canvasTex, rnd} from './VillageSets';
import {makePullRope, pullPhase, ropeFeed, ropeRadius, travelPerCycle} from './well-rope.mjs';

export const FPS = 30;
export const WELL_SHORT_SECONDS = 76.4;
const GL = {antialias: true, preserveDrawingBuffer: true, toneMapping: THREE.NoToneMapping};
const ease = (u) => u * u * (3 - 2 * u);
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const mix = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);

// ---------------------------------------------------------------- camera that moves through each shot
const Cam = ({pos, target, fov}) => {
  const {camera} = useThree();
  useLayoutEffect(() => { camera.position.set(...pos); camera.fov = fov; camera.near = 0.05; camera.far = 400; camera.lookAt(...target); camera.updateProjectionMatrix(); });
  return null;
};

// ---------------------------------------------------------------- night look (lines 17-18)
const NightSky = () => {
  const t = useMemo(() => canvasTex(1024, 512, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0B1430'); g.addColorStop(0.55, '#1C2F5E'); g.addColorStop(0.7, '#36507E'); g.addColorStop(1, '#36507E');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 380; i++) { c.fillStyle = `rgba(255,255,240,${0.4 + rnd(i * 3) * 0.6})`; c.beginPath(); c.arc(rnd(i) * w, rnd(i + 9) * h * 0.6, 0.6 + rnd(i * 7) * 1.3, 0, 7); c.fill(); }
  }), []);
  return (
    <group>
      <mesh><sphereGeometry args={[158, 32, 16]} /><meshBasicMaterial map={t} side={THREE.BackSide} toneMapped={false} fog={false} /></mesh>
      <mesh position={[-40, 55, -110]}><circleGeometry args={[6, 40]} /><meshBasicMaterial color="#FFF6D8" toneMapped={false} fog={false} /></mesh>
    </group>
  );
};
const NightLight = ({lamp = true}) => (
  <>
    <hemisphereLight args={['#6F86C8', '#1A2238', 0.9]} />
    <directionalLight position={[-14, 22, -18]} intensity={1.5} color="#B9CCFF" castShadow shadow-mapSize={[2048, 2048]}
      shadow-camera-left={-25} shadow-camera-right={25} shadow-camera-top={25} shadow-camera-bottom={-25} shadow-bias={-0.0004} />
    {lamp && <pointLight position={[0.5, 1.05, 0.45]} intensity={2.2} distance={5} decay={2} color="#FFB45A" />}
    <ambientLight intensity={0.18} color="#8090C0" />
  </>
);
const Lantern = ({position}) => (   // hurricane lantern on the well rim: warm glow as a soft sprite, never a glow mesh touching a surface
  <group position={position}>
    <mesh position={[0, 0.06, 0]}><cylinderGeometry args={[0.05, 0.06, 0.03, 12]} /><meshToonMaterial color="#3A2A1E" /></mesh>
    <mesh position={[0, 0.14, 0]}><cylinderGeometry args={[0.045, 0.045, 0.13, 12]} /><meshBasicMaterial color="#FFD27A" toneMapped={false} /></mesh>
    <mesh position={[0, 0.23, 0]}><coneGeometry args={[0.055, 0.06, 12]} /><meshToonMaterial color="#3A2A1E" /></mesh>
    <sprite position={[0, 0.14, 0.12]} scale={[0.9, 0.9, 1]}><spriteMaterial map={GLOW()} color="#FFB45A" transparent opacity={0.55} depthWrite={false} toneMapped={false} /></sprite>
  </group>
);
let _glow;
const GLOW = () => (_glow ??= canvasTex(128, 128, (c, w, h) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); }));

// ---------------------------------------------------------------- water running from the well into Ramayya's field (line 18)
const FieldWater = ({u}) => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.95 + 0.25 * clamp(u * 4), 0.025, -0.2]} scale={[clamp(u * 4), 1, 1]}><planeGeometry args={[0.55, 0.35]} /><meshBasicMaterial color="#5B9BD0" toneMapped={false} /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[1.4 + 4 * clamp((u - 0.2) / 0.8), 0.03, -0.6]} scale={[Math.max(0.001, clamp((u - 0.2) / 0.8)), 1, 1]}>
      <planeGeometry args={[8, 7]} /><meshBasicMaterial color="#4F8CC0" transparent opacity={0.55} toneMapped={false} depthWrite={false} />
    </mesh>
  </group>
);

// ---------------------------------------------------------------- the sale paper close-up (line 6)
const PaperInsert = () => {
  const t = useMemo(() => canvasTex(720, 960, (c, w, h) => {
    c.fillStyle = '#F2E6C4'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 1400; i++) { c.fillStyle = `rgba(150,110,60,${rnd(i) * 0.08})`; c.fillRect(rnd(i * 3) * w, rnd(i * 5) * h, 3, 3); }
    c.fillStyle = '#3A2A1C'; c.textAlign = 'center';
    c.font = '700 64px "Nirmala UI"'; c.fillText('అమ్మకం పత్రం', w / 2, 120);
    c.font = '400 40px "Nirmala UI"'; c.textAlign = 'left';
    ['సుబ్బయ్య తన', '', 'రామయ్యకి అమ్మాడు.'].forEach((s, i) => c.fillText(s, 80, 300 + i * 120));
    c.font = '700 120px "Nirmala UI"'; c.fillText('బావి', 220, 470);
    c.strokeStyle = '#C0262C'; c.lineWidth = 10; c.beginPath(); c.moveTo(205, 500); c.quadraticCurveTo(330, 520, 470, 496); c.stroke();
    c.font = '400 34px "Nirmala UI"'; c.fillStyle = '#5A4632'; c.fillText('సంతకం: సుబ్బయ్య', 80, 820); c.fillText('సాక్షి: పెద్దాయన', 80, 880);
    c.fillStyle = 'rgba(120,40,140,0.75)'; c.beginPath(); c.arc(560, 840, 60, 0, 7); c.fill();
  }), []);
  return (
    <group>
      <color attach="background" args={['#5A3E28']} />
      <mesh position={[0, 0, -0.02]}><planeGeometry args={[6, 8]} /><meshToonMaterial color="#7A5432" /></mesh>
      <mesh rotation={[0, 0, 0.05]}><planeGeometry args={[1.15, 1.53]} /><meshToonMaterial map={t} /></mesh>
      <ambientLight intensity={0.9} /><directionalLight position={[2, 3, 4]} intensity={1.6} color="#FFE4B8" />
    </group>
  );
};

// ---------------------------------------------------------------- acting helpers (v3, 9 Dec 2026)
// every person animates: hands blend between poses (K keys), walk cycles, talking mouths on the spoken words
const WORDS = [[0.18,0.38],[0.4,0.78],[0.9,1.28],[1.8,2.08],[2.14,2.42],[3.08,3.48],[3.56,3.88],[3.94,4.26],[4.4,4.66],[4.7,5.08],[5.5,5.88],[6.18,6.56],[6.66,7.04],[7.12,7.36],[7.4,7.6],[7.64,8.24],[8.8,9.02],[9.06,9.68],[9.9,10.14],[10.2,10.52],[10.58,10.84],[11.54,11.94],[12.0,12.26],[12.32,13.22],[13.34,13.44],[13.54,13.9],[13.94,14.44],[15.02,15.42],[15.5,15.74],[15.78,16.5],[16.76,17.12],[17.2,17.6],[17.64,18.22],[18.78,19.42],[19.5,20.0],[20.04,20.3],[20.38,20.82],[21.32,22.02],[22.18,22.5],[22.56,22.72],[22.76,22.98],[23.48,23.82],[23.86,23.98],[24.04,24.3],[24.94,25.66],[25.76,26.24],[26.3,26.6],[26.66,27.1],[27.14,27.52],[28.0,28.38],[28.54,28.9],[28.94,29.34],[29.92,30.3],[30.34,30.84],[31.06,31.42],[32.06,32.6],[32.66,33.54],[34.04,34.5],[34.6,34.88],[34.92,35.28],[35.7,36.24],[36.3,36.74],[36.8,37.0],[37.44,37.72],[37.76,38.24],[38.8,39.16],[39.24,39.74],[40.28,40.64],[40.74,41.06],[41.38,41.64],[42.14,42.58],[43.12,43.6],[43.7,43.86],[43.92,44.36],[44.62,45.0],[45.04,45.36],[45.42,45.56],[45.6,46.08],[46.66,46.94],[46.98,47.18],[47.22,47.48],[47.52,47.64],[47.7,48.06],[48.1,48.56],[48.84,49.0],[49.06,49.34],[49.38,49.58],[50.16,50.4],[50.46,51.26],[51.46,51.6],[51.66,52.08],[52.12,52.58],[53.02,53.54],[53.96,54.4],[54.46,54.88],[54.96,55.12],[55.18,55.44],[56.04,56.64],[56.82,57.1],[57.16,57.58],[57.94,58.58],[58.66,59.12],[59.18,59.46],[59.98,60.5],[60.6,61.28],[61.36,61.72],[62.2,62.42],[62.6,62.88],[62.94,63.38],[63.64,63.98],[64.1,64.38],[64.48,64.74],[64.82,65.22],[65.26,65.46],[65.94,66.34],[66.42,67.04],[67.1,67.52],[67.62,67.88],[68.18,68.6],[68.64,69.12],[69.22,69.6],[70.06,70.9],[71.14,71.58],[71.64,71.94],[71.98,72.5],[72.9,73.14],[73.8,74.16],[74.22,74.58],[74.92,75.18],[75.2,75.38],[75.42,75.82]];
const val = (v, t) => (typeof v === 'function' ? v(t) : v);
const K = (keys, tr = 0.32) => (t) => {          // [[time, pose], ...] -> blended arm spec
  let i = 0; while (i + 1 < keys.length && keys[i + 1][0] <= t) i++;
  const [t0, p, off] = keys[i];
  const prev = i > 0 ? keys[i - 1][1] : p;
  return {from: prev, to: p, u: i > 0 ? ease(clamp((t - t0) / tr)) : 1, off: typeof off === 'function' ? off(t) : off};
};
const wag = (t0, t1, amp = 0.035, f = 15) => (t) => (t >= t0 && t <= t1 ? [Math.sin(t * f) * amp, 0, 0] : [0, 0, 0]);
const twirl = (t) => [Math.cos(t * 13) * 0.018, Math.sin(t * 13) * 0.018, 0];
// lip sync: one mouth opening per frame from the voice (0 closed, 1 parted, 2 open, 3 wide, O rounded), D:\well-not-watero\lips.txt
const LIPS = '0001122233333222233OO231111222333133321100000000001111222332122122221222100000000000000011222222212222222112311122121332212122231111O33331321O32O1222111000000000000012222222222O1100000OO10000001123O11OOO00013132OOO222113O1OO133112OO12222122222111100000000000000011222212122222222222O113223321100012211321023313132223122210322O100000000000000001112222212222221122112213OOOO212222111111111222222100012222221OO3332221123122211222122211100000000000000011122211311112OOO222112312221211111O22112332222210000002211111023OO11O21000011222221111123102O111110000000000000011OO1O12222111111133312222222122222222O1122211222222211123O111100000000000000111312221221032222222OO111122222221222212222222112311000000000011OO22122222222222222233133O100000000000000011222222OO222222222222111112222001311O22121122112222100322O11233122211111112211110000000000000022O11333222222111222221223O112111111111100000000000000000011111133222112211122OO22222211000111112222221100000000000000001111112OOO2211220000111000OO11OO1OO11O2221111100000000000000112O11132222221OOOO22211OOO1221112221110000000000000222222222111000001111111222212222222122222222211001111111033322210O322212111000000000000011112222331121222222223322211111000000000000011O222222222OOOOO222211110000000000122222222O1000000000000111OO2222222211100000000000011212221111111111OOO2222OO22222222OOOOOOO11111122221222223112223O113333322O1122211022222111110000000000001112222122222222222222111223O222211222122222122332O1122223321100000111112112211333212213333O10000000000000112221222111312222212212222210OOOOOOO1001O233OOO32212212222211221222211111110000000000011221222211222222211000011111OO32223111322111222313312221122O113112310011100000000000000111OOO1O2222222O11122211O1OO22212331222211221111100000000000112211222122222O11111111O111233223O2111111111100000000000000111OO111O2122332121112222210001O32OOO1122O11OO12222211100000000000000222222O1000011O1O33311OOO111222222221111110O22221222OOO111111O1222OOOOO1122O111OOOO11OOO22OOO1O11110000000000001OOOO1O222222OOO22222O32O1111O22211122222212OOOOOO1112222111100001112222122222231111332222221112210O22122221111000000000000012222O3132221121221112221111111111OO111O22222111123311O21112121111112211110000000000011111221111000000000000001111111O21112O10O222112OOO11100000111111111110O1222211111111111110000000';
const inRanges = (t, ranges) => ranges.some(([a, b]) => t >= a && t <= b);
const lipAt = (t) => LIPS[Math.min(LIPS.length - 1, Math.max(0, Math.round(t * FPS)))] ?? '0';
const walk = (t, t0, t1, a, b) => {       // position + feet for a walk from a to b
  const u = clamp((t - t0) / (t1 - t0));
  const moving = u > 0 && u < 1;
  const ph = (t - t0) * Math.PI * 2 * 1.9;
  const s = moving ? Math.sin(ph) : 0;
  return {position: mix(a, b, u), feet: {leftFoot: [0, Math.max(0, s) * 0.045, s * 0.09], rightFoot: [0, Math.max(0, -s) * 0.045, -s * 0.09], drop: moving ? Math.abs(Math.sin(ph)) * 0.012 : 0}};
};
const faceAt = (keys) => (t) => { let f = keys[0][1]; for (const [at, fc] of keys) if (t >= at) f = fc; return f; };
const bounce = (t, a = 0.02, f = 11) => ({drop: a * Math.abs(Math.sin(t * f))});
const nod = (t, t0, t1, a = 9, f = 9) => (t >= t0 && t <= t1 ? Math.sin((t - t0) * f) * a : 0);
const nodOnce = (t, start, low, end, degrees) =>
  degrees * (ease(clamp((t - start) / (low - start))) - ease(clamp((t - low) / (end - low))));
const breathe = (t, seed) => ({sway: Math.sin(t * 1.3 + seed) * 0.012});
const BLINKERS = new Set(['calm', 'royal', 'smug', 'pleased', 'wit_smirk', 'resolve', 'worried', 'doubt', 'hesitate', 'pleading']);
const TALK = {smug: 'talk_smug', wit_smirk: 'talk_smug', pleading: 'talk_plead', worried: 'talk_plead', warning: 'talk_warn', royal: 'talk_royal', wit: 'talk'};
const PullRope = ({time}) => {
  const path = useMemo(makePullRope, []);
  const texture = useMemo(() => {
    const map = canvasTex(96, 64, (c, w, h) => {
      c.fillStyle = '#B8955D'; c.fillRect(0, 0, w, h);
      for (let u = -w; u <= 2*w; u += w/4) {
        c.strokeStyle = '#927445'; c.lineWidth = 5;
        c.beginPath(); c.moveTo(u, 0); c.lineTo(u+w/4, h); c.stroke();
        c.strokeStyle = '#D6B67A'; c.lineWidth = 4;
        c.beginPath(); c.moveTo(u+6, 0); c.lineTo(u+w/4+6, h); c.stroke();
      }
    });
    map.wrapS = map.wrapT = THREE.RepeatWrapping;
    map.repeat.set(path.getLength() * 14, 1);
    return map;
  }, [path]);
  // Tube U traverses the rope. Repeat and feed share the same material distance.
  texture.offset.x = -ropeFeed(time) * 14;
  return <mesh name="Continuous well rope" castShadow>
    <tubeGeometry args={[path, 100, ropeRadius, 12, false]} />
    <meshToonMaterial map={texture} />
  </mesh>;
};
const ropeActor = {position: [1.15, 0, 0.9], rotY: -100};
const pullBeat = (t) => {
  const rhythm = ropeFeed(t) / travelPerCycle * Math.PI * 4;
  const body = {lean: 0.095 + 0.020 * Math.cos(rhythm), sway: 0.012 * Math.sin(rhythm / 2), drop: 0.010 * (1 - Math.cos(rhythm))};
  const hand = (side) => {
    const {anchor, recovery, clench} = pullPhase(t, side);
    const {wrist, direction} = villageRopeWrist(VILLAGE_CAST.subbayya, side, ropeActor.position, ropeActor.rotY, body, anchor, recovery, 1-clench);
    return {wrist, grip: {direction, clench, radius: ropeRadius}};
  };
  const left = hand(-1), right = hand(1);
  return {...body, leftHand: left.wrist, rightHand: right.wrist, ropeL: left.grip, ropeR: right.grip};
};
const Person = ({o, t}) => {
  if (o.k === 'rope') return <PullRope time={t} />;
  const seed = o.k.length * 1.7;
  let face = val(o.face, t);
  if (o.talk && inRanges(t, o.talk)) face = 'lip' + lipAt(t) + ':' + face;
  else if (BLINKERS.has(face) && ((t + seed) % 3.4) < 0.12) face = 'blink';
  const w = o.walk ? walk(t, ...o.walk) : null;
  const motion = {...breathe(t, seed), ...(w ? w.feet : {}), armL: o.L ? o.L(t) : undefined, armR: o.R ? o.R(t) : undefined, ...(o.motion ? o.motion(t) : {})};
  return <FreshMythPerson role={o.k} customSpec={o.spec ?? VILLAGE_CAST[o.k]} face={face} position={w ? w.position : val(o.position, t)} rotY={val(o.rotY, t)}
    armL={o.armL ?? 'rest'} armR={o.armR ?? 'rest'} propL={val(o.propL, t)} propR={val(o.propR, t)}
    headPitch={val(o.headPitch ?? 0, t)} headYaw={val(o.headYaw ?? 0, t) + Math.sin(t * 0.7 + seed) * 3} headRoll={val(o.headRoll ?? 0, t)} motion={motion} />;
};
const Tilt = ({r = [0, 0, 0], children}) => <group rotation={r}>{children}</group>;

// positions
const W = {ram: [-0.78, 0, 1.05], sub: [0.82, 0, 1.1]};
const R = {elder: [-9, 0.66, 7.4], sub: [-8.0, 0, 9.2], ram: [-10.0, 0, 9.2], lab: [-7.1, 0, 10.2], lak: [-10.8, 0, 10.0], milk: [-11.5, 0, 10.8]};
const SIT = {drop: 0.13, lean: 0.1};                                          // Ramayya after the collapse
const LOOK_ELDER = (t) => -8 + Math.sin(t * 0.5) * 4;
const RACHA = (over = {}) => [
  {k: 'elder', face: 'calm', position: R.elder, rotY: 10, armR: 'staff', propR: <StickProp />, ...over.elder},
  {k: 'subbayya', face: 'smug', position: R.sub, rotY: -30, armL: 'hold', propL: <LedgerProp />, ...over.subbayya},
  {k: 'ramayya', face: 'worried', position: R.ram, rotY: 30, ...over.ramayya},
  {k: 'villagerA', face: 'calm', position: R.lab, rotY: -45, armR: 'hold', propR: <SickleProp />, ...over.villagerA},
  {k: 'lakshmi', face: 'worried', position: R.lak, rotY: 40, armR: 'hold', propR: <PotProp />, ...over.lakshmi},
  {k: 'villagerB', face: 'calm', position: R.milk, rotY: 50, armR: 'hold', propR: <MilkCanProp />, ...over.villagerB},
];
const headOf = (p, h = 1.22) => [p[0], p[1] + h, p[2]];
const sitRam = {face: 'worried', motion: () => SIT, headPitch: -12, armL: 'belly', armR: 'belly'};

// ---------------------------------------------------------------- shots
const SHOTS = [
  // 1  "నేను అమ్మింది బావి… నీళ్ళు కాదు!" Subbayya stops the bucket and wags his finger
  {t: 0.0, line: 1, punch: [1.8], cam: {p: [[0.1, 1.34, 5.1], [0.1, 1.26, 4.28]], a: [[0.05, 0.99, 0.80], [0.05, 1.05, 0.80]], fov: 55}, cast: [
    {k: 'ramayya', face: faceAt([[0, 'pleased'], [0.45, 'shock']]), position: W.ram, rotY: 75, propR: <BucketProp rope />,
      R: K([[0, 'reach'], [0.55, 'hold']]), motion: (t) => ({lean: t < 0.5 ? 0.12 : 0.02})},
    {k: 'subbayya', face: 'smug', talk: [[0.1, 2.5]], position: W.sub, rotY: -70, armL: 'hold', propL: <LedgerProp />,
      R: K([[0, 'hips'], [0.3, 'finger', wag(1.0, 2.6)]], 0.2), headRoll: -5}]},
  // 2a "రామయ్య సుబ్బయ్య దగ్గర బావి కొన్నాడు" the money pouch changes hands
  {t: 3.0, line: 2, cam: {p: [[0.0, 1.55, 3.9], [0.0, 1.42, 3.1]], a: [[0, 1.0, 1.2], [0, 1.0, 1.2]], fov: 52}, cast: [
    {k: 'ramayya', face: 'pleased', position: [-0.48, 0, 1.25], rotY: 88, propR: (t) => (t < 4.5 ? <PouchProp /> : undefined), R: K([[3, 'hold'], [3.5, 'reach'], [4.6, 'rest']])},
    {k: 'subbayya', face: faceAt([[3, 'smug'], [4.5, 'pleased']]), position: [0.5, 0, 1.3], rotY: -88, propL: (t) => (t >= 4.5 ? <PouchProp /> : undefined),
      L: K([[3, 'rest'], [3.9, 'reach'], [4.7, 'belly']]), armR: 'hips'}]},
  // 2b "కానీ, ఒక్క బొక్కెడు నీళ్ళు కూడా తోడనివ్వలేదు" Ramayya lowers the bucket, Subbayya pushes his hand away
  {t: 5.5, line: 2, cam: {p: [[-2.6, 1.5, 3.4], [-2.0, 1.4, 2.8]], a: [[0.1, 1.0, 1.0], [0.15, 1.0, 1.0]], fov: 50}, cast: [
    {k: 'ramayya', face: faceAt([[5.5, 'pleased'], [6.5, 'shock']]), position: (t) => mix(W.ram, [-0.95, 0, 1.2], ease(clamp((t - 6.5) / 0.5))), rotY: 80,
      propR: <BucketProp rope />, R: K([[5.5, 'hold'], [5.8, 'reach'], [6.5, 'hold']]), motion: (t) => ({lean: t < 6.5 ? 0.14 : -0.04})},
    {k: 'subbayya', face: faceAt([[5.5, 'smug'], [7.2, 'wit_smirk']]), position: (t) => mix(W.sub, [0.55, 0, 1.15], ease(clamp((t - 5.8) / 0.5))), rotY: -80, armL: 'hips',
      R: K([[5.5, 'hips'], [6.1, 'reach'], [6.7, 'finger', wag(7.0, 8.6)]], 0.22), headRoll: -5}]},
  // 3  "నీళ్ళు కావాలంటే… ఇంకో పది వేలు కట్టు!" demand, rubbing fingers
  {t: 8.7, line: 3, punch: [9.9], cam: {p: [[-0.3, 1.3, 2.9], [0.25, 1.25, 2.25]], a: [headOf(W.sub, 1.1), headOf(W.sub, 1.15)], fov: 40}, cast: [
    {k: 'ramayya', face: 'worried', position: W.ram, rotY: 60, armR: 'hold', propR: <BucketProp />},
    {k: 'subbayya', face: 'wit_smirk', talk: [[8.75, 11.3]], position: W.sub, rotY: -40, propL: <LedgerProp />, L: K([[8.7, 'hold']]),
      R: K([[8.7, 'rest'], [9.0, 'show', (t) => [0, Math.sin(t * 18) * 0.012, 0]]], 0.25), headPitch: (t) => nod(t, 9.9, 10.9, 6)}]},
  // 4  "రామయ్య దగ్గర ఉన్నదంతా… ఆ బావికే పెట్టేశాడు" at home: the pouch is empty
  {t: 11.4, line: 4, cam: {p: [[-1.5, 1.55, 2.6], [-1.8, 1.4, 1.7]], a: [[-3.0, 1.0, -0.6], [-3.0, 1.0, -0.6]], fov: 44}, cast: [
    {k: 'lakshmi', spec: {...VILLAGE_CAST.lakshmi, bangles: false}, face: faceAt([[11.4, 'worried'], [13.0, 'hesitate']]), position: [-2.35, 0, -0.4], rotY: -25, L: K([[11.4, 'rest'], [12.8, 'belly']]), R: K([[11.4, 'rest'], [12.8, 'belly']])},
    {k: 'ramayya', face: 'worried', position: [-3.45, 0, -0.85], rotY: 55, headPitch: 18,
      propR: <Tilt r={[Math.PI, 0, 0]}><PouchProp /></Tilt>, R: K([[11.4, 'hold'], [11.8, 'show', (t) => [0, Math.abs(Math.sin(t * 16)) * 0.03, 0]]])}]},
  // 5  "రేపటికి నీళ్ళు పెట్టకపోతే… పంట మొత్తం ఎండిపోతుంది" crouch, touch the cracked soil, look up at the sun
  {t: 14.9, line: 5, sun: true, cam: {p: [[0.6, 0.9, 6.4], [1.2, 0.8, 5.0]], a: [[2.7, 0.55, 2.5], [2.7, 0.6, 2.6]], fov: 46}, cast: [
    {k: 'ramayya', face: faceAt([[14.9, 'worried'], [17.2, 'pleading']]), position: [2.6, 0, 2.6], rotY: 20,
      R: K([[14.9, 'rest'], [15.5, 'ground'], [17.0, 'rest']], 0.5),
      motion: (t) => { const c = ease(clamp((t - 15.1) / 0.6)) * (1 - ease(clamp((t - 16.9) / 0.6))); return {drop: 0.13 * c, lean: 0.16 * c}; },
      headPitch: (t) => (t < 17 ? 22 : -18)}]},
  // 6  "ఊరంతా రామయ్యని చూసి నవ్వింది" villagers point and laugh
  {t: 18.7, line: 6, cam: {p: [[-0.2, 1.75, 6.2], [-0.4, 1.6, 5.3]], a: [[-1.4, 1.0, 1.5], [-1.5, 1.0, 1.5]], fov: 50}, cast: [
    {k: 'ramayya', face: 'worried', position: W.ram, rotY: 20, headPitch: 14, armL: 'belly', armR: 'belly'},
    {k: 'subbayya', face: 'smug', position: W.sub, rotY: -50, armR: 'show', propR: <PaperProp />, armL: 'hips'},
    {k: 'villagerB', face: 'laugh', position: [-2.0, 0, 2.3], rotY: 70, L: K([[18.7, 'belly']]), R: K([[18.7, 'rest'], [19.0, 'point']]), motion: (t) => bounce(t)},
    {k: 'villagerA', face: 'laugh', position: [-1.4, 0, 3.1], rotY: 40, R: K([[18.7, 'rest'], [18.9, 'point']]), L: K([[18.7, 'belly']]), motion: (t) => ({...bounce(t + 0.3), lean: -0.08})}]},
  {t: 21.3, line: 6, paper: true, cam: {p: [[0, 0.05, 3.4], [0.05, 0.0, 2.7]], a: [[0, 0.05, 0], [0.03, 0.0, 0]], fov: 40}},
  // 7  "రామయ్య, రచ్చబండ దగ్గర పంచాయితీ పెట్టాడు" Ramayya walks up to the elder; heads turn
  {t: 24.8, line: 7, cam: {p: [[-7.6, 6.2, 19.5], [-7.6, 2.6, 17.6]], a: [[-9.5, 2.4, 7.6], [-9.5, 2.0, 7.6]], fov: 50}, cast: RACHA({
    ramayya: {walk: [24.9, 27.2, [-9.6, 0, 12.0], R.ram], rotY: 175, face: 'worried'},
    villagerA: {headYaw: 40}, lakshmi: {headYaw: -30}, villagerB: {headYaw: -20}})},
  // 8  "పెద్దాయన కాగితం చదివాడు. సుబ్బయ్య చెప్పింది… నిజమే." the elder reads, then nods
  {t: 27.9, line: 8, cam: {p: [[-8.2, 2.15, 10.5], [-8.5, 2.08, 9.7]], a: [headOf(R.elder, 1.25), headOf(R.elder, 1.3)], fov: 34}, cast: RACHA({
    elder: {face: faceAt([[27.9, 'doubt'], [29.8, 'royal']]), talk: [[29.9, 31.9]], propL: <PaperProp />, L: K([[27.9, 'hold'], [28.2, 'finger'], [29.7, 'hold']], 0.4),
      headPitch: (t) => (t < 29.7 ? 12 : nod(t, 30.6, 31.8, 7))}})},
  // 9a "రామయ్య కుప్పకూలిపోయాడు" Ramayya sinks to the ground, hands on his head
  {t: 32.0, line: 9, cam: {p: [[-9.4, 1.45, 12.2], [-9.6, 1.15, 11.5]], a: [headOf(R.ram, 0.95), headOf(R.ram, 0.75)], fov: 40}, cast: RACHA({
    ramayya: {face: faceAt([[32, 'shock'], [33.0, 'worried']]), L: K([[32, 'rest'], [32.45, 'face']]), R: K([[32, 'rest'], [32.45, 'face']]),
      motion: (t) => { const u = ease(clamp((t - 32.15) / 0.55)); return {drop: SIT.drop * u, lean: SIT.lean * u}; }, headPitch: 15}})},
  // 9b "సుబ్బయ్య మీసం తిప్పాడు" moustache twirl
  {t: 34.0, line: 9, cam: {p: [[-7.3, 1.35, 11.7], [-7.5, 1.3, 11.1]], a: [headOf(R.sub, 1.12), headOf(R.sub, 1.15)], fov: 38}, cast: RACHA({
    ramayya: sitRam,
    subbayya: {face: 'smug', R: K([[34, 'rest'], [34.3, 'mouth', twirl]], 0.25), headRoll: -7}})},
  // 10 "కానీ పెద్దాయన మాట… ఇంకా అయిపోలేదు" the elder raises a finger; everyone looks up
  {t: 35.6, line: 10, punch: [36.0], cam: {p: [[-8.1, 2.2, 12.6], [-8.6, 2.1, 10.4]], a: [headOf(R.elder, 1.2), headOf(R.elder, 1.25)], fov: 40}, cast: RACHA({
    elder: {face: 'idea', L: K([[35.6, 'rest'], [36.0, 'finger']], 0.25)}, ramayya: {...sitRam, headPitch: -20},
    subbayya: {face: faceAt([[35.6, 'smug'], [36.3, 'hesitate']])},
    villagerA: {face: 'shock', headYaw: -30}, villagerB: {face: 'shock', headYaw: -40}, lakshmi: {face: 'hesitate', headYaw: -35}})},
  // 11 "బావి రామయ్యది. నీళ్ళు నీవి. అవునా?" points at Ramayya, then the stick at Subbayya
  {t: 38.7, line: 11, cam: {p: [[-7.3, 1.6, 10.8], [-7.65, 1.7, 10.2]], a: [headOf(R.elder, 1.2), headOf(R.elder, 1.22)], fov: 38}, cast: RACHA({
    elder: {face: 'royal', talk: [[38.75, 41.9]], L: K([[38.7, 'rest'], [38.9, 'point', [-0.18, 0, 0]], [40.2, 'rest']]), R: K([[38.7, 'staff'], [40.2, 'point', [0.1, 0, 0]], [41.6, 'staff']]), headYaw: (t) => (t < 40.2 ? -25 : 25)},
    subbayya: {face: 'pleased', headPitch: (t) => nodOnce(t, 41.42, 41.68, 42, 4)}, ramayya: sitRam})},
  // 12 "అవునయ్యా!" one distinct nod timed to the answer
  {t: 42.0, line: 12, cam: {p: [[-8.4, 1.3, 11.1], [-8.3, 1.28, 10.7]], a: [headOf(R.sub, 1.12), headOf(R.sub, 1.12)], fov: 34}, cast: RACHA({
    subbayya: {face: 'pleased', talk: [[42.05, 42.9]], L: K([[42, 'pray']]), R: K([[42, 'pray']]), propL: undefined,
      headPitch: (t) => nodOnce(t, 42.12, 42.41, 42.98, 12),
      motion: (t) => ({lean: 0.018 * nodOnce(t, 42.17, 42.48, 42.995, 1)})}, ramayya: sitRam})},
  // 13 "మరి నీ నీళ్ళు… రామయ్య బావిలో ఏం చేస్తున్నాయి?" the stick points at Subbayya; he leans back
  {t: 43.0, line: 13, punch: [45.3], cam: {p: [[-6.7, 2.0, 12.9], [-7.3, 2.0, 12.1]], a: [[-8.9, 1.6, 8.3], [-8.9, 1.6, 8.3]], fov: 44}, cast: RACHA({
    elder: {face: 'warning', talk: [[43.1, 46.4]], R: K([[43, 'staff'], [43.4, 'point', [0.12, 0, 0]]]), headYaw: 25},
    subbayya: {face: faceAt([[43, 'pleased'], [44.2, 'hesitate']]), motion: (t) => ({lean: -0.08 * ease(clamp((t - 44.2) / 0.5))}), L: K([[43, 'hold'], [44.3, 'belly']])}, ramayya: sitRam})},
  // 14 "వేరే వాళ్ళ ఇంట్లో నీ సామాను పెడితే… అద్దె కట్టాలి కదా?" explaining with an open hand
  {t: 46.5, line: 14, cam: {p: [[-8.5, 2.1, 10.2], [-8.75, 2.05, 9.5]], a: [headOf(R.elder, 1.25), headOf(R.elder, 1.28)], fov: 34}, cast: RACHA({
    elder: {face: 'wit_smirk', talk: [[46.6, 50.0]], L: K([[46.5, 'rest'], [46.9, 'palms'], [48.4, 'show'], [49.3, 'palms']], 0.4), headPitch: (t) => nod(t, 49.2, 50, 6)}, ramayya: sitRam})},
  // 15 "రేపు తెల్లారేలోపు… నీ నీళ్ళన్నీ తోడేసుకో. లేదంటే… రోజూ బావికి అద్దె కట్టు." hands to cheeks
  {t: 50.0, line: 15, punch: [53.9], cam: {p: [[-7.9, 1.32, 11.9], [-8.0, 1.28, 11.15]], a: [headOf(R.sub, 1.12), headOf(R.sub, 1.12)], fov: 36}, cast: RACHA({
    subbayya: {face: faceAt([[50, 'shock'], [53.0, 'worried']]), propL: undefined, L: K([[50, 'hold'], [50.4, 'face'], [53.0, 'belly']], 0.25), R: K([[50, 'rest'], [50.4, 'face'], [53.0, 'belly']], 0.25),
      headYaw: (t) => (t > 53 ? Math.sin(t * 7) * 10 : 0)}, ramayya: sitRam})},
  // 16 "ఊరంతా మళ్ళీ నవ్వింది… ఈసారి, సుబ్బయ్యని చూసి." the laugh turns on Subbayya
  {t: 55.9, line: 16, cam: {p: [[-8.4, 2.1, 15.0], [-8.6, 2.0, 14.0]], a: [[-9.2, 1.2, 9.6], [-9.2, 1.2, 9.6]], fov: 60}, cast: RACHA({
    subbayya: {face: 'worried', propL: undefined, L: K([[55.9, 'pray']]), R: K([[55.9, 'pray']]), headYaw: (t) => Math.sin(t * 3) * 25}, ramayya: {face: 'pleased', motion: () => SIT, armL: 'belly', armR: 'belly'}, elder: {face: 'calm'},
    villagerA: {face: 'laugh', position: [-7.1, 0, 10.7], rotY: -40, propR: undefined, R: K([[55.9, 'point']]), L: K([[55.9, 'belly']]), motion: (t) => bounce(t)},
    villagerB: {face: 'laugh', position: [-9.3, 0, 10.6], rotY: 45, propR: undefined, R: K([[55.9, 'point']]), L: K([[55.9, 'belly']]), motion: (t) => bounce(t + 0.4)},
    lakshmi: {face: 'laugh', motion: (t) => bounce(t + 0.2, 0.012)}})},
  {t: 57.9, line: 16, cam: {p: [[-7.6, 1.55, 12.7], [-7.8, 1.5, 11.9]], a: [[-8.0, 1.15, 9.2], [-8.0, 1.15, 9.2]], fov: 50}, cast: RACHA({
    subbayya: {face: 'worried', propL: undefined, L: K([[57.9, 'pray']]), R: K([[57.9, 'pray']]), headYaw: (t) => Math.sin(t * 3) * 25, headPitch: 10},
    ramayya: {face: 'pleased', motion: () => SIT},
    villagerA: {face: 'laugh', position: [-7.3, 0, 10.3], rotY: -35, propR: undefined, R: K([[57.9, 'point']]), L: K([[57.9, 'belly']]), motion: (t) => bounce(t)},
    villagerB: {face: 'laugh', position: [-9.15, 0, 10.3], rotY: 45, propR: undefined, R: K([[57.9, 'point']]), L: K([[57.9, 'belly']]), motion: (t) => bounce(t + 0.4)}})},
  // 17a "సుబ్బయ్య రాత్రంతా తోడాడు" night: pulling the rope hand over hand
  {t: 59.9, line: 17, night: true, water: 0.6, bucket: (t) => 0.75 + 0.35 * Math.sin(t * 2.6), cam: {p: [[-0.6, 1.6, 4.8], [0.0, 1.45, 3.8]], a: [[0.7, 1.0, 0.6], [0.8, 1.0, 0.6]], fov: 42}, cast: [
    {k: 'subbayya', face: 'worried', ...ropeActor, armL: 'ropeHi', armR: 'ropeHi', motion: pullBeat},
    {k: 'rope'},
  ]},
  // 17b "కానీ తోడే కొద్దీ… బావి మళ్ళీ మళ్ళీ ఊరుతూనే ఉంది" the bucket dips and the water keeps rising
  {t: 62.2, line: 17, night: true, waterRise: [62.2, 65.8, 0.35, 0.64], bucket: 'dip', cam: {p: [[0.35, 3.1, 0.55], [0.3, 2.5, 0.45]], a: [[0, 0.3, 0], [0, 0.35, 0]], fov: 40}, cast: [
    {k: 'subbayya', face: 'shock', position: [1.15, 0, 0.9], rotY: -100, armR: 'reach', headPitch: 25}]},
  // 18 "తోడిన నీళ్ళన్నీ… కాలవలో పడి… రామయ్య పొలంలోకే పారాయి" pours into the channel; the field drinks
  {t: 65.8, line: 18, night: true, water: 0.64, flow: [65.8, 70.0], cam: {p: [[0.3, 1.9, 6.0], [1.3, 1.4, 4.6]], a: [[4.2, 0.3, -1.2], [4.6, 0.3, -1.5]], fov: 46}, cast: [
    {k: 'subbayya', face: 'worried', position: [1.0, 0, 0.95], rotY: -20, propR: (t) => <Tilt r={[0, 0, -1.6 * ease(clamp((t - 66.0) / 0.6))]}><BucketProp /></Tilt>,
      R: K([[65.8, 'hold'], [66.0, 'reach']]), motion: () => ({lean: 0.15, drop: 0.04})}]},
  // 19a "తెల్లారేసరికి, సుబ్బయ్య చేతులు జోడించాడు" dawn: everyone at the well, Subbayya bows
  {t: 70.0, line: 19, dawn: true, water: 0.6, green: true, cam: {p: [[-0.3, 1.9, 6.9], [-0.3, 1.7, 5.8]], a: [[-0.5, 1.1, 1.2], [-0.5, 1.1, 1.2]], fov: 60}, cast: [
    {k: 'subbayya', face: 'pleading', position: [0.6, 0, 1.3], rotY: -60, L: K([[70, 'rest'], [70.9, 'pray']], 0.4), R: K([[70, 'rest'], [70.9, 'pray']], 0.4), motion: (t) => ({lean: 0.06 + 0.1 * ease(clamp((t - 71) / 0.5))})},
    {k: 'elder', face: 'calm', position: [-1.0, 0, 1.0], rotY: 60, armR: 'staff', propR: <StickProp />},
    {k: 'ramayya', face: 'calm', position: [-1.7, 0, 1.9], rotY: 70},
    {k: 'lakshmi', face: 'pleased', position: [-2.0, 0, 0.55], rotY: 60, armR: 'hold', propR: <PotProp />}]},
  // 19b "అయ్యా… బావితో పాటు, నీళ్ళు కూడా అమ్మేశా!"
  {t: 72.9, line: 19, punch: [74.9], dawn: true, water: 0.6, green: true, cam: {p: [[-0.9, 1.35, 3.4], [-0.7, 1.3, 2.8]], a: [[0.55, 1.05, 1.3], [0.55, 1.05, 1.3]], fov: 44}, cast: [
    {k: 'subbayya', face: 'pleading', talk: [[72.9, 75.9]], position: [0.6, 0, 1.3], rotY: -60, armL: 'pray', armR: 'pray', motion: (t) => ({lean: 0.1 + 0.05 * Math.sin(t * 4)})},
    {k: 'elder', face: 'calm', position: [-1.0, 0, 1.0], rotY: 60, armR: 'staff', propR: <StickProp />},
    {k: 'ramayya', face: faceAt([[72.9, 'calm'], [75.0, 'laugh']]), position: [-1.7, 0, 1.9], rotY: 70},
    {k: 'lakshmi', face: 'pleased', position: [-2.0, 0, 0.55], rotY: 60, armR: 'hold', propR: <PotProp />}]},
];

const PreviewCapture = ({frame}) => {
  const {gl, scene, camera} = useThree();
  useFrame(() => {
    // The local renderer uses this to wait for the requested frame to reach WebGL.
    window.wellCapture = {frame, gl, scene, camera};
  });
  return null;
};

export const WellShort = ({audio = true, capture = false}) => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const t = f / FPS;
  let i = 0; while (i + 1 < SHOTS.length && SHOTS[i + 1].t <= t) i++;
  const s = SHOTS[i];
  const end = SHOTS[i + 1]?.t ?? WELL_SHORT_SECONDS;
  const x = clamp((t - s.t) / (end - s.t));
  const u = 1 - (1 - x) * (1 - x) * (1 - 0.35 * x);          // ease-out: the move is already running at the cut
  const pos = mix(s.cam.p[0], s.cam.p[1], u), target = mix(s.cam.a[0], s.cam.a[1], u);
  const drift = [Math.sin(t * 0.9) * 0.012, Math.sin(t * 1.3 + 1) * 0.01, Math.sin(t * 0.7) * 0.008];
  const punch = (s.punch ?? []).reduce((m, p) => m * (1 - 0.12 * ease(clamp((t - p) / 0.14))), 1);   // punch-in on the stressed word
  const water = s.waterRise ? s.waterRise[2] + (s.waterRise[3] - s.waterRise[2]) * ease(clamp((t - s.waterRise[0]) / (s.waterRise[1] - s.waterRise[0]))) : (s.water ?? 0.25);
  const bucket = s.bucket === 'dip' ? 0.35 + (1.22 - water - 0.35) * (0.5 - 0.5 * Math.cos(t * 3.4)) : s.bucket ? s.bucket(t) : 0.55;
  const flowU = s.flow ? clamp((t - s.flow[0]) / (s.flow[1] - s.flow[0])) : 0;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <ThreeCanvas width={width} height={height} shadows dpr={1} gl={GL}>
        {capture && <PreviewCapture frame={f} />}
        <Cam pos={pos.map((v, k) => v + drift[k])} target={target} fov={s.cam.fov * punch} />
        {s.paper ? <PaperInsert /> : (
          <>
            {s.night ? <><fog attach="fog" args={['#1C2A4C', 30, 120]} /><NightLight lamp={!s.waterRise} /><NightSky /></> : <><fog attach="fog" args={['#E6EEF2', 45, 150]} /><VillageLight2 filmic /></>}
            <VillageWorld2 dryField={!(s.green || flowU > 0.6)} wellWater={water} wellBucket={bucket} sky={!s.night} />
            {s.night && !s.waterRise && <Lantern position={[0.55, 0.78, 0.55]} />}
            {s.flow && <FieldWater u={flowU} />}
            {(s.cast ?? []).map((o, k) => <Person key={o.k + k} o={o} t={t} />)}
          </>
        )}
      </ThreeCanvas>
      {audio && <Audio src={staticFile('vo.mp3')} />}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- pose test sheet (checks how arms meet bodies)
export const PoseTest = ({pose = 'rest', yaw = 30}) => (
  <AbsoluteFill style={{background: '#CFE3EE'}}>
    <ThreeCanvas width={1600} height={900} shadows dpr={1} gl={GL}>
      <Cam pos={[0, 1.05, 4.3]} target={[0, 0.72, 0]} fov={38} />
      <ambientLight intensity={0.9} /><directionalLight position={[3, 5, 4]} intensity={1.8} castShadow />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[20, 20]} /><meshToonMaterial color="#D9C7A0" /></mesh>
      {['subbayya', 'ramayya', 'elder', 'lakshmi', 'villagerB'].map((k, i) => (
        <FreshMythPerson key={k} role={k} customSpec={VILLAGE_CAST[k]} face="calm" position={[-1.6 + i * 0.8, 0, 0]} rotY={yaw} armL={pose} armR={pose} />
      ))}
    </ThreeCanvas>
  </AbsoluteFill>
);
