// @ts-nocheck
// Episode 7, scene 1 "Four empty hooks" (16:9), shots 15-34 of episode-07-mona-lisa/shot-plan-v1.md.
// Cuts land on Mike's words (voice-v6/lines_v6.json), mapped into this scene's audio (public/mona/scene1.wav):
//   scene time = narration time - 33.2 (before the line card), - 32.0 after it (a 1.5 s chapter card opens the scene,
//   a 1.2 s line card sits before "The museum shuts its doors").
import React from 'react';
import * as THREE from 'three';
import {makeShort} from './ShortEngine';
import {InkPerson3D, walkPhase} from './Ink3D';
import {INK_MONA, MONA_POSES, CROWD} from './MonaCast';
import {EnvLight, LitWorld, RBox} from './materials4';
import {ToonCtx} from './toon3d';
import {Expo} from './BridgeSet';
import {SalonRoom} from './MonaSalon';
import {BackStairs, std, darkWood} from './MonaSets';
import {LouvreOutside} from './MonaSets2';
import {Lights, StairsDress, LouvreDress, Paper} from './MonaSetsV2';

const c01 = (x) => Math.max(0, Math.min(1, x));
const sm = (x) => {
  const t = c01(x);
  return t * t * (3 - 2 * t);
};
const lerp = (a, b, t) => a + (b - a) * t;
const L3 = (a, b, t) => a.map((x, i) => lerp(x, b[i], t));
const K = (u, pos, tgt, fov) => [u, pos, tgt, fov];
const N = (t) => (t < 80.34 ? t - 33.2 : t - 32.0); // narration time -> scene time
const LIT = (o = {}) => ({lit: true, sat: 0.08, bright: 0.03, bloom: 0.4, ...o}); // warmer, richer colour (21 Nov: characters looked pale)
// walk phase from distance covered along a straight path a->b at progress k (feet stay planted)
const WD = (a, b, k, spec, off = 0) => walkPhase(Math.hypot(b[0] - a[0], b[2] - a[2]) * k, spec) + off;

// ---------- people ----------
const P = (spec, p, pose = {}, rot = 0) => ({spec, p, pose, rot});
const People = ({people = []}) =>
  people.map(({spec, p, pose, rot}, i) => (
    <InkPerson3D key={i} spec={spec} pose={{expr: 'neutral', armL: [12, 6], armR: [12, 6], ...pose}} position={p} rotY={rot} />
  ));

// ---------- scenes (one canvas each; consecutive shots in a scene are one moving camera) ----------
const Black = () => <color attach="background" args={['#000']} />;
const Salon = ({people, extra}) => (
  <group>
    <Expo v={1.05} />
    <color attach="background" args={['#000']} />
    <EnvLight intensity={0.45} />
    <hemisphereLight args={['#FFF2DC', '#4A2A1E', 0.75]} />
    <directionalLight position={[3.5, 22, 13]} target-position={[-1.2, 0, 1.6]} intensity={3.0} color="#FFE6BC" castShadow shadow-mapSize={[4096, 4096]} shadow-camera-left={-12} shadow-camera-right={12} shadow-camera-top={12} shadow-camera-bottom={-12} shadow-camera-far={60} shadow-bias={-0.0003} />
    {[[-2.5, 3.6], [2.5, 3.6], [-2.5, 6.4], [2.5, 6.4]].map(([x, z]) => (
      <pointLight key={x + '' + z} position={[x, 7.9, z]} color="#FFE9C8" intensity={14} distance={16} decay={1.6} />
    ))}
    <pointLight position={[0, 3.2, 3]} color="#FFDAB0" intensity={8} distance={10} decay={1.5} />
    <ToonCtx.Provider value={false}>
      <LitWorld wear={false}>
        <SalonRoom empty paintbox />
        {extra}
      </LitWorld>
    </ToonCtx.Provider>
    <People people={people} />
  </group>
);
const Stairs = ({people, extra}) => (
  <group>
    <Expo v={1.3} />
    <color attach="background" args={['#000']} />
    <EnvLight intensity={0.4} />
    <Lights set="B" />
    <ToonCtx.Provider value={false}>
      <LitWorld wear={false}>
        <BackStairs />
        <StairsDress />
        {extra}
      </LitWorld>
    </ToonCtx.Provider>
    <People people={people} />
  </group>
);
// the Louvre doors swing shut (0 = open, 1 = shut)
const Doors = ({k}) => {
  const wood = React.useMemo(() => std({map: darkWood(), color: '#7A5A3A', roughness: 0.7}), []);
  const a = (Math.PI / 2) * (1 - k);
  return (
    <group position={[0, 0, -3.92]}>
      {[[-1.2, a, 0.6], [1.2, -a, -0.6]].map(([x, ry, off]) => (
        <group key={x} position={[x, 0, 0]} rotation={[0, ry, 0]}>
          <RBox size={[1.2, 3.4, 0.1]} radius={0.02} material={wood} position={[off, 1.9, 0]} />
          {[0.9, 2.9].map((y) => (
            <RBox key={y} size={[0.9, 0.9, 0.03]} radius={0.01} material={wood} position={[off, y, 0.06]} />
          ))}
        </group>
      ))}
    </group>
  );
};
const Louvre = ({people, extra, shut = null, morning = false}) => (
  <group>
    <Expo v={morning ? 0.95 : 1.05} />
    <color attach="background" args={[morning ? '#C8C0B8' : '#A8C0D8']} />
    {/* a sky dome (the background colour alone did not reach the engine's canvas) */}
    <mesh>
      <sphereGeometry args={[200, 32, 16]} />
      <meshBasicMaterial color={morning ? new THREE.Color(1.0, 0.93, 0.85) : new THREE.Color(0.72, 0.82, 0.95)} side={THREE.BackSide} toneMapped={false} />
    </mesh>
    <EnvLight intensity={0.4} />
    {morning ? (
      <group>
        <hemisphereLight args={['#F2E4D0', '#5A4A3A', 0.7]} />
        <directionalLight position={[22, 6, 12]} intensity={2.4} color="#FFD8A8" castShadow shadow-mapSize={[4096, 4096]} shadow-camera-left={-22} shadow-camera-right={22} shadow-camera-top={22} shadow-camera-bottom={-22} shadow-camera-far={80} shadow-bias={-0.0004} />
      </group>
    ) : (
      <Lights set="C" />
    )}
    <ToonCtx.Provider value={false}>
      <LitWorld wear={false}>
        <LouvreOutside noDoor={shut !== null} />
        <LouvreDress />
        {shut !== null && <Doors k={shut} />}
        {extra}
      </LitWorld>
    </ToonCtx.Provider>
    <People people={people} />
  </group>
);

// ---------- cards (drawn over a black canvas) ----------
const Chapter = ({u, text}) => (
  <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#000'}}>
    <div style={{fontFamily: 'Georgia, serif', fontSize: 64, color: '#F2EADA', letterSpacing: 3, opacity: sm(u / 0.25) * (1 - sm((u - 0.85) / 0.15))}}>{text}</div>
  </div>
);
const Typed = ({u, text}) => {
  const words = text.split(' ');
  const n = Math.ceil(c01(u / 0.55) * words.length);
  return (
    <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#000'}}>
      <div style={{fontFamily: 'Georgia, serif', fontSize: 72, color: '#FFFFFF', maxWidth: 1400, textAlign: 'center', lineHeight: 1.25}}>
        {words.map((w, i) => (
          <span key={i} style={{opacity: i < n ? 1 : 0}}>{w + ' '}</span>
        ))}
      </div>
    </div>
  );
};

// ---------- the artist, guards, officials ----------
const ART = INK_MONA.artist, GUARD = INK_MONA.guard;
const BOX = {kind: 'paintbox', ang: 0};

// ---------- shots ----------
const SHOTS = [
  // CH1: chapter card
  {t: 0, S: Black, cam: [K(0, [0, 1.6, 5], [0, 1.6, 0], 50)], over: (u) => <Chapter u={u} text="Tuesday · 22 August 1911" />},
  // 15: It starts on a Tuesday morning. The empty square, early sun; the artist crosses towards the doors
  {t: 1.5, S: Louvre, p: (u, lf) => ({morning: true, people: [P(ART, L3([5.2, 0, 3.4], [2.4, 0, 0.9], u), {walk: WD([5.2, 0, 3.4], [2.4, 0, 0.9], u, ART), armR: [30, -70], propR: BOX}, -2.3)]}),
    cam: [K(0, [6.2, 1.25, 6.4], [2.6, 1.6, 0.4], 50), K(1, [5.2, 1.3, 5.0], [1.6, 1.7, -0.6], 48)], post: LIT()},
  // 16: An artist walks into the Louvre: he comes in from the Grand Gallery doorway with his paint box
  {t: N(37.79), S: Salon, p: (u, lf) => ({people: [P(ART, L3([-10.5, 0, 5.0], [-5.6, 0, 4.6], u), {walk: WD([-10.5, 0, 5.0], [-5.6, 0, 4.6], u, ART), armR: [30, -70], propR: BOX}, Math.PI / 2 - 0.1)]}),
    cam: [K(0, [-2.6, 1.45, 7.6], [-7.6, 1.3, 5.0], 48), K(1, [-3.0, 1.45, 7.2], [-6.2, 1.25, 4.7], 46)], post: LIT(), ss: 2.4},
  // 17: He has come to paint: his open paint box on the wainscot ledge under the empty wall
  {t: N(42.06), S: Salon, p: () => ({people: []}),
    cam: [K(0, [1.15, 1.75, 0.15], [0.95, 1.07, -0.82], 42), K(1, [1.12, 1.62, -0.05], [0.97, 1.07, -0.82], 38)], post: LIT({focus: 1.0, range: 0.5, bokeh: 3})},
  // 18: He goes to her room. He looks up at her wall: low behind him, the camera tilts up the wall
  {t: N(44.57), S: Salon, p: (u, lf) => ({people: [P(ART, L3([0.9, 0, 1.6], [0.3, 0, 0.25], sm(u / 0.5)), {walk: u < 0.5 ? WD([0.9, 0, 1.6], [0.3, 0, 0.25], sm(u / 0.5), ART) : null, look: [0, u > 0.55 ? 0.6 : 0], armR: [30, -70], propR: null}, Math.PI - 0.15)]}),
    cam: [K(0, [0.9, 0.85, 2.6], [0.2, 1.3, -1], 50), K(0.5, [0.8, 0.9, 1.7], [0.1, 1.7, -1], 50), K(1, [0.75, 0.95, 1.5], [0.0, 2.35, -1], 50)], post: LIT(), ss: 2.4},
  // 19: Four metal hooks. (his point of view)
  {t: N(48.23), S: Salon, p: () => ({people: []}),
    cam: [K(0, [0.32, 2.12, 0.75], [0, 2.25, -1], 52), K(1, [0.28, 2.15, 0.5], [0, 2.25, -1], 50)], post: LIT({focus: 1.6, range: 0.5, bokeh: 4})},
  // 20: No painting. His face: shock, snap push
  {t: N(50.02), S: Salon, p: () => ({people: [P(ART, [0.3, 0, 0.25], {expr: 'shocked', look: [0, 0.3], armR: [30, -70]}, 0.25)]}),
    cam: [K(0, [0.62, 1.42, 1.55], [0.32, 1.38, 0.25], 40), K(0.25, [0.58, 1.42, 1.3], [0.32, 1.4, 0.25], 34), K(1, [0.57, 1.42, 1.25], [0.32, 1.4, 0.25], 33)], post: LIT({focus: 1.05, range: 0.6, bokeh: 3})},
  // 21: He asks the guards where she is: he turns to the guard and points at the wall
  {t: N(51.41), S: Salon, p: (u) => ({people: [
      P(ART, [0.3, 0, 0.25], {expr: 'worried', armL: [lerp(20, 120, sm(u / 0.3)), -10]}, -0.8),
      P(GUARD, L3([-2.4, 0, 1.6], [-1.6, 0, 1.0], sm(u / 0.6)), {expr: 'neutral'}, 1.0),
    ]}),
    cam: [K(0, [-0.3, 1.5, 3.8], [-0.6, 1.2, 0.4], 48), K(1, [-0.4, 1.5, 3.4], [-0.6, 1.2, 0.5], 46)], post: LIT()},
  // 22: Nobody knows. The guard's sleepy shrug
  {t: N(53.92), S: Salon, p: (u) => ({people: [
      P(ART, [0.3, 0, 0.25], {expr: 'worried'}, -0.8),
      P(GUARD, [-1.6, 0, 1.0], {expr: 'worried', armL: [lerp(14, 60, sm(u / 0.3)), lerp(8, -40, sm(u / 0.3))], armR: [lerp(14, 60, sm(u / 0.3)), lerp(8, -40, sm(u / 0.3))], tilt: 8 * sm(u / 0.3)}, 0.7),
    ]}),
    cam: [K(0, [-1.0, 1.35, 2.5], [-1.6, 1.25, 1.0], 40), K(1, [-1.05, 1.35, 2.3], [-1.6, 1.25, 1.0], 38)], post: LIT({focus: 1.6, range: 0.8, bokeh: 2.5})},
  // 23: They search the building: two guards hurry off into the Grand Gallery
  {t: N(55.55), S: Salon, p: (u, lf) => ({people: [
      P(GUARD, L3([-1.8, 0, 2.2], [-8.0, 0, 5.0], u), {expr: 'worried', walk: WD([-1.8, 0, 2.2], [-8.0, 0, 5.0], u, GUARD)}, -Math.PI / 2 + 0.3),
      P(INK_MONA.guard, L3([-0.8, 0, 3.0], [-7.0, 0, 5.2], u), {expr: 'shocked', walk: WD([-0.8, 0, 3.0], [-7.0, 0, 5.2], u, GUARD, 1.5)}, -Math.PI / 2 + 0.2),
    ]}),
    cam: [K(0, [3.2, 1.8, 8.4], [-5.5, 1.5, 4.5], 54), K(1, [-1.2, 1.7, 7.0], [-8.5, 1.4, 5.0], 50)], post: LIT(), ss: 2.4},
  // 24: On a back staircase, one only the workers use: a guard with a torch comes in and stops
  {t: N(57.18), S: Stairs, p: (u, lf) => ({people: [P(GUARD, L3([0.25, 0, 3.4], [0.15, 0, 1.4], sm(u / 0.8)), {expr: u > 0.75 ? 'shocked' : 'neutral', walk: u < 0.8 ? WD([0.25, 0, 3.4], [0.15, 0, 1.4], sm(u / 0.8), GUARD) : null, armR: [60, -60], propR: {kind: 'torch', ang: 0}}, Math.PI)]}),
    cam: [K(0, [-0.2, 1.55, 4.9], [0.05, 1.2, -1.0], 50), K(1, [-0.2, 1.5, 3.9], [0.1, 1.1, -1.0], 48)], post: LIT()},
  // 25: they find her frame
  {t: N(60.89), S: Stairs, p: () => ({people: []}),
    cam: [K(0, [0.35, 0.78, 0.95], [0.2, 0.95, -0.9], 44), K(1, [0.32, 0.82, 0.6], [0.2, 0.98, -0.9], 42)], post: LIT({focus: 1.6, range: 0.6, bokeh: 4})},
  // 26: And next to it, the glass that covered her: slide from the frame to the glass
  {t: N(62.23), S: Stairs, p: () => ({people: [], extra: (
      // the glass case catches the light: its brass edges and a glint so the glass reads
      <group position={[-0.35, 1.08, -1.35]} rotation={[-0.55, -0.2, 0]}>
        {[[0, 1.075, 0.9, 0.02], [0, -0.075, 0.9, 0.02], [-0.45, 0.5, 0.02, 1.15], [0.45, 0.5, 0.02, 1.15]].map(([x, y, w, h], i) => (
          <RBox key={i} size={[w, h, 0.09]} radius={0.004} material={std({color: '#C9A24A', metalness: 0.85, roughness: 0.3})} position={[x, y, 0.04]} />
        ))}
        <mesh position={[0.1, 0.65, 0.085]} rotation={[0, 0, 0.7]}>
          <planeGeometry args={[0.05, 0.9]} />
          <meshBasicMaterial color="#FFFFFF" transparent opacity={0.35} depthWrite={false} />
        </mesh>
      </group>
    )}),
    cam: [K(0, [0.45, 1.05, 0.35], [0.1, 1.05, -1.0], 44), K(1, [0.15, 1.5, -0.05], [-0.35, 1.5, -1.6], 44)], post: LIT({focus: 1.6, range: 0.8, bokeh: 3})},
  // 27: But the painting itself is gone: push through the empty frame to bare stone
  {t: N(65.3), S: Stairs, p: () => ({people: []}),
    cam: [K(0, [0.27, 1.12, 0.2], [0.22, 1.1, -2.0], 44), K(1, [0.26, 1.12, -0.45], [0.2, 1.1, -2.0], 44)], post: LIT({focus: 1.4, range: 1.0, bokeh: 2})},
  // 28: So when did she disappear? The empty wall
  {t: N(68.21), S: Salon, p: () => ({people: []}),
    cam: [K(0, [0.2, 1.65, 3.6], [0, 2.1, -1], 46), K(1, [0.15, 1.7, 2.9], [0, 2.15, -1], 44)], post: LIT()},
  // 29: Nobody can say for sure. Officials huddle in front of the wall
  {t: N(70.24), S: Salon, p: (u) => ({people: [
      P(GUARD, [-0.7, 0, 0.7], {expr: 'worried', armR: [150, -110]}, 0.9),
      P(CROWD[1], [0.35, 0, 0.75], {expr: 'worried', armL: [60, -100], reachL: 0.1}, -0.9),
      P(CROWD[5], [-0.15, 0, 1.45], {expr: 'neutral', armR: [40, -90]}, Math.PI + 0.1),
    ]}),
    cam: [K(0, [2.4, 1.6, 3.1], [-0.15, 1.25, 0.9], 46), K(1, [1.1, 1.6, 3.7], [-0.15, 1.25, 0.9], 46)], post: LIT()},
  // 30: The day before was a Monday, and on Mondays the museum is closed: the notice on the shut door
  {t: N(72.19), S: Louvre, p: () => ({people: [], extra: (
      <Paper k="closedmondays" lines={[['LOUVRE', 34, 80], ['MUSEUM', 30, 120], ['CLOSED', 52, 195], ['MONDAYS', 40, 255]]} opts={{bg: '#ECE2C8'}} w={0.42} position={[0.6, 1.65, -3.93]} />
    )}),
    cam: [K(0, [1.9, 1.65, -0.6], [0.6, 1.6, -3.9], 40), K(1, [1.15, 1.65, -2.3], [0.6, 1.65, -3.93], 36)], post: LIT()},
  // 31: For more than a day, nobody had looked at her wall: the empty room, light and dust, nobody
  {t: N(76.81), S: Salon, p: () => ({people: []}),
    cam: [K(0, [5.6, 1.35, 9.6], [-1.8, 3.1, -0.2], 58), K(1, [5.0, 1.4, 8.9], [-1.6, 3.0, -0.3], 56)], post: LIT()},
  // 32: line card
  {t: 47.14, S: Black, cam: [K(0, [0, 1.6, 5], [0, 1.6, 0], 50)], over: (u) => <Typed u={u} text="Nobody noticed for more than a day." />},
  // 33: The museum shuts its doors: the guards swing the great doors shut on the crowd
  {t: N(80.36), S: Louvre, p: (u) => ({shut: sm((u - 0.15) / 0.55), people: [
      ...[[-1.6, 0, 0.4], [-0.6, 0, 0.9], [0.5, 0, 0.6], [1.6, 0, 1.0], [-1.1, 0, 1.8], [1.0, 0, 2.0], [2.4, 0, 1.6]].map((p, k) =>
        P(CROWD[k % CROWD.length], p, {expr: k % 2 ? 'worried' : 'shocked'}, Math.PI + (k % 3 - 1) * 0.2)),
    ]}),
    cam: [K(0, [3.4, 1.65, 4.6], [0, 2.0, -3.9], 48), K(1, [2.9, 1.7, 3.8], [0, 2.0, -3.9], 46)], post: LIT()},
  // 34: And the hunt begins: police fan out across the square; the camera rises
  {t: N(82.68), S: Louvre, p: (u, lf) => ({shut: 1, people: [
      ...[[-2, -0.8], [0, -1], [2, -0.8], [-1, -1.4], [1, -1.4]].map(([x, d], k) => {
        const dir = [x * 0.9 + (k - 2) * 0.6, 0, 5];
        return P(k % 2 ? INK_MONA.policeYoung : INK_MONA.policeOld, L3([x * 0.3, 0, -2.2], [x * 0.3 + dir[0] * 0.6, 0, -2.2 + 3.2], u), {walk: WD([x * 0.3, 0, -2.2], [x * 0.3 + dir[0] * 0.6, 0, 1.0], u, INK_MONA.policeOld, k), expr: 'angry'}, Math.atan2(dir[0], dir[2]));
      }),
    ]}),
    cam: [K(0, [4.5, 1.7, 6.0], [0, 1.4, -1.5], 52), K(1, [6.0, 4.2, 8.2], [0, 1.0, -0.5], 52)], post: LIT(), ss: 2},
];
const END = N(84.47) + 0.9;
export const SCENE1_STARTS = SHOTS.map((s) => s.t);
const CFG = SHOTS.map((s) => ({S: s.S, p: s.p || (() => ({})), cam: s.cam, post: s.post || {}, over: s.over, far: 300, ss: s.ss}));
export const {Short: MonaScene1, TOTAL: SCENE1_TOTAL} = makeShort({CFG, starts: SCENE1_STARTS, end: END, audio: 'mona/scene1.wav', width: 1920, height: 1080});
