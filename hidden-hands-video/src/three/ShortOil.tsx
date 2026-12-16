// @ts-nocheck
// Episode 9 Short: "Why the Oil Tanks Were Full of Water" (23 Nov 2026), built in Three.js (user's choice, to compare
// with Blender). Ricks look: toon shading tinted by the scene light, ink hulls on characters, GPU crease/silhouette
// ink on everything (InkEdges). 25 shots cut on the words of voice/lines.json. Blender coordinates (z up, front -y).
import * as THREE from 'three';
import React, {useMemo} from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {EffectComposer, Bloom, Vignette} from '@react-three/postprocessing';
import {toon, Inked, cylZ, sphereZ, inkBasic, ease, lerp, lerpArm, setLight, Tank, InkEdges} from './oilkit';
import {Person, ARMS9 as A, armAt, numAt, CameraRig9, Sky9, Card, CashStack, Stick, Clipboard, pm, OILC, WATERC} from './oilkit9';
import LINES from './ep09_lines.json';
import TE_WARP from './ep09_te_warp.json';
import {Farm2, Bank2, Desk2, Cell2, Tank2, SKY_DAY, P, pt} from './oilsets';

export const OIL_END = 64.4;
export const OIL_FRAMES = Math.round(OIL_END * 30);
const d2r = THREE.MathUtils.degToRad;
const clamp01 = (x) => Math.max(0, Math.min(1, x));

// ------------------------------------------------------------------ lights per place
const DUSK = {dir: [-0.6, -0.7, 0.6], key: '#ffe2b0', keyI: 1.0, amb: '#9db8ec', ambI: 0.62};
const BANK = {dir: [0.5, -0.8, 0.6], key: '#fff0d4', keyI: 1.0, amb: '#a8d8c4', ambI: 0.62};
const CELL = {dir: [-0.4, 0.6, 0.7], key: '#d8e6ff', keyI: 1.0, amb: '#8a96b8', ambI: 0.58};
const STUDIO = {dir: [-0.5, -0.8, 0.6], key: '#fff1dc', keyI: 1.1, amb: '#7d93c0', ambI: 0.6};

// ------------------------------------------------------------------ the tank farm (hero tank at (0, 4.2), roof at z 6)
const TZ = 6.0;
const HATCH = [0.29, 1.84, TZ + 0.29];   // the roof surface here is at TZ + 0.21
const FARM = [
  [-8.5, 12, 3.2, 6.5, '#c4bba9', 'No. 2'], [8.0, 14, 2.8, 5.5, '#aea796', 'No. 3'], [-2.5, 24, 3.5, 7, '#bdb5a2', 'No. 4'],
  [14, 30, 3.5, 7, '#b4ac9a', null], [-16, 26, 3.0, 6, '#c2b9a6', null], [6, 40, 3.6, 7.5, '#b8b09e', null],
];
const Ground = ({col = '#a39a86'}) => (
  <mesh material={pm('ground' + col, col, {tint: 0.5})} position={[0, 0, -0.01]} receiveShadow><planeGeometry args={[400, 400]} /></mesh>
);
const LampPost = ({pos}) => (
  <group position={pos}>
    <Inked geo={useMemo(() => cylZ(0.06, 4.2, 10), [])} mat={pm('iron', '#2a2a2e')} position={[0, 0, 2.1]} t={0.01} />
    <mesh position={[0, 0, 4.35]}><sphereGeometry args={[0.22, 16, 12]} /><meshBasicMaterial color={'#ffe2a0'} toneMapped={false} /></mesh>
  </group>
);
const Hatch = ({open = 1}) => (
  <group>
    <Inked geo={useMemo(() => cylZ(0.22, 0.16, 32), [])} mat={pm('hatchrim', '#9a9384')} position={HATCH} t={0.018} />
    <mesh position={[HATCH[0], HATCH[1], HATCH[2] + 0.085]} material={pm('hole', '#0a0806', {tint: 0})}><circleGeometry args={[0.18, 32]} /></mesh>
    <group position={[HATCH[0], HATCH[1] + 0.22, HATCH[2] + 0.08]} rotation={[d2r(lerp(0, 105, open)), 0, 0]}>
      <Inked geo={useMemo(() => cylZ(0.21, 0.025, 32), [])} mat={pm('lid', '#8f887a')} position={[0, -0.22, 0]} t={0.01} />
    </group>
  </group>
);
const Farm = ({hero = true, extra = 1, pop = null}) => <Farm2 hero={hero} pop={pop} />;
const HatchAt = ({pos}) => (
  <group position={pos}>
    <Inked geo={useMemo(() => cylZ(0.22, 0.16, 32), [])} mat={pm('hatchrim', '#9a9384')} t={0.018} />
    <mesh position={[0, 0, 0.085]} material={pm('hole', '#0a0806', {tint: 0})}><circleGeometry args={[0.18, 32]} /></mesh>
  </group>
);
// the hose nozzle in the hand: brass nozzle, water falling from it, the red hose running back over the roof
const NOZ = cylZ(0.022, 0.12, 12, 0.012);
// v4 (user: the hose did not join the nozzle). The hose starts exactly at the nozzle's back end (the hand), runs
// behind him down to the roof and away over it; green rubber so it never reads as part of his red coat.
const HOSE = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, 0.0, 0.0], [0.1, 0.0, -0.1], [0.28, 0.02, -0.45], [0.42, 0.08, -0.85], [0.75, 0.35, -1.0], [1.8, 1.3, -1.05], [3.4, 3.0, -1.25]].map((q) => new THREE.Vector3(...q))), 60, 0.035, 10);
const Nozzle = () => (
  <group>
    <Inked geo={NOZ} mat={pm('brass', '#e0b040')} position={[0, -0.027, -0.053]} rotation={[2.676, 0, 0]} t={0.005} />
    <Stream from={[0, -0.054, -0.107]} vel={[0, -0.25, -0.6]} len={0.34} r={0.024} col={'#bfe4ff'} />
    <Stream from={[0, -0.054, -0.107]} vel={[0, -0.22, -0.62]} len={0.34} r={0.011} col={'#ffffff'} />
    <Inked geo={HOSE} mat={pm('hose', '#3f8a3a')} t={0.008} />
  </group>
);
// the water from the fire hose (or from the drain valve): a tube along a falling arc
const Stream = ({from, vel, len = 1.0, r = 0.05, col = WATERC}) => {
  const g = useMemo(() => {
    const pts = []; for (let i = 0; i <= 16; i++) { const t = (i / 16) * len; pts.push(new THREE.Vector3(from[0] + vel[0] * t, from[1] + vel[1] * t, from[2] + vel[2] * t - 4.9 * t * t)); }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 32, r, 10, false);
  }, [from.join(), vel.join(), len, r]);
  return <Inked geo={g} mat={pm('stream' + col, col, {tint: 0.25})} t={0.008} />;
};

// ------------------------------------------------------------------ the bank office
const Bank = ({cash = 0, cashPos = [0.05, 1.05, 0.84]}) => (
  <Bank2><Desk2 pos={[0, 1.2, 0]} /><CashStack n={cash} position={cashPos} /></Bank2>
);

// ------------------------------------------------------------------ the cutaway tank (the secret)
// half shapes: the x>0 half is cut away (the camera looks in from +x), standing on z
const halfZ = (r, h, open = true) => { const g = new THREE.CylinderGeometry(r, r, h, 48, 1, open, Math.PI, Math.PI); g.rotateX(Math.PI / 2); return g; };
const WATERG = halfZ(2.95, 6, false), COMPWALL = halfZ(0.27, 1.6), COMPOIL = halfZ(0.245, 1.5, false);
const SHELLG = halfZ(3, 6), ROOFG = (() => { const g = new THREE.ConeGeometry(3.06, 0.96, 64, 1, true, Math.PI, Math.PI); g.rotateX(Math.PI / 2); return g; })();
const FLOORG = new THREE.CircleGeometry(3, 64, Math.PI / 2, Math.PI);
const dbl = (m) => { m.side = THREE.DoubleSide; return m; };
const WATERM = dbl(toon(WATERC, {tint: 0.3})), OILM = dbl(toon(OILC, {tint: 0.25}));
const SHELLM = dbl(toon('#ffffff', {tex: P.steel('#e3ddcf'), rep: [3, 1.5], tint: 0.35})), ROOFM = dbl(toon('#d9d3c4', {tint: 0.4}));
const COMPM = dbl(toon('#8a8478', {tint: 0.4}));
const SHELLIN = (() => { const m = toon('#5d5850', {tint: 0.3}); m.side = THREE.BackSide; return m; })();   // the dark inside of the tank
// the pipe under the ground, cut open along its front so the oil inside shows
const PIPEG = (() => { const g = new THREE.CylinderGeometry(0.32, 0.32, 10.4, 32, 1, true, 0, Math.PI); g.rotateZ(Math.PI / 2); return g; })();
const PIPEM = dbl(toon('#9b958a', {tint: 0.3}));
// cutaway coordinates: tank centre (0, 4.2); hatch at (0, 1.84) on the cut line; roof surface there is at TZ + 0.21
const CH = [0, 1.84];
const Cutaway = ({water = 0, dip = 0, insp = true}) => (
  <group>
    <group position={[0, 4.2, 0]}>
      <mesh geometry={SHELLG} position={[0, 0, 3]} material={SHELLM} />
      <mesh geometry={SHELLG} position={[0, 0, 3]} scale={[0.985, 0.985, 1]} material={SHELLIN} />
      <mesh geometry={ROOFG} position={[0, 0, 6.48]} material={ROOFM} />
      <mesh geometry={FLOORG} position={[0, 0, 0.02]} material={pm('tankin', '#b9b1a0', {tint: 0.3})} />
      {water > 0.01 && <mesh geometry={WATERG} position={[0, 0, 3 * water]} scale={[1, 1, water]} material={WATERM} />}
    </group>
    {/* the hidden compartment: a steel tube of real oil hanging right under the hatch */}
    <mesh geometry={COMPWALL} position={[CH[0], CH[1], TZ + 0.21 - 0.8]} material={COMPM} />
    <mesh geometry={COMPOIL} position={[CH[0], CH[1], TZ + 0.21 - 0.85]} material={OILM} />
    <HatchAt pos={[CH[0], CH[1], TZ + 0.29]} />
    {insp && <Person look="inspector" face="calm" pos={[-0.5, 1.68, TZ + 0.14]} rot={90} lean={20} armR={A.reachdown} armL={A.hips}
      propR={<group position={[0, 0, 1.0 * (1 - dip)]}><Stick /></group>} />}
  </group>
);

// ------------------------------------------------------------------ the cell
const Cell = ({door = 0}) => <Cell2 door={door} lerp={lerp} />;

// ------------------------------------------------------------------ the shots
// each: [start, end, light, sky, (t, T) => {cam: {pos, target, lens}, scene: JSX}]
const GC = {};
const gc = (k, f) => GC[k] || (GC[k] = f());   // geometry cache (no hooks inside shot functions)
const SKY_DUSK = SKY_DAY;
const SKY_STUDIO = {top: [0.30, 0.45, 0.78], hor: [0.62, 0.74, 0.92]};
const camAt = (keys, t) => ({pos: numAt(keys.map((k) => [k[0], k[1]]), t), target: numAt(keys.map((k) => [k[0], k[2]]), t), lens: numAt(keys.map((k) => [k[0], k[3] || 24]), t)});

const SHOTS = [
  // 1. A man fills giant tanks with water...
  [0.0, 2.38, DUSK, SKY_DUSK, (t) => ({
    cam: camAt([[0, [2.0, -0.5, TZ + 0.15], [0.28, 2.0, TZ + 0.85], 24], [2.4, [1.5, 0.3, TZ + 0.7], [0.27, 2.0, TZ + 0.88], 25]], t),
    scene: <><Farm /><Hatch open={1} />
      <Person look="dealer" face="smirk" pos={[0.25, 2.15, TZ + 0.34]} rot={-20} armR={A.show} armL={A.hips} lean={6} turn={10 + 6 * Math.sin(t * 2)} propR={<Nozzle />} />
      {[0, 1, 2].map((k) => <mesh key={k} position={[0.29 + 0.1 * Math.sin(t * 9 + k * 2), 1.84 + 0.08 * Math.cos(t * 7 + k), TZ + 0.4 + 0.06 * Math.abs(Math.sin(t * 11 + k))]} material={pm('spray', '#ffffff', {tint: 0.1})}><sphereGeometry args={[0.022, 8, 6]} /></mesh>)}
    </>})],
  // 2. ...and banks lend him 180 million dollars for it.
  [2.38, 5.40, BANK, null, (t) => ({
    cam: camAt([[0, [-0.75, -0.75, 1.15], [0.35, 1.45, 1.05], 20], [3.0, [-0.55, -0.45, 1.15], [0.35, 1.45, 1.05], 22]], t),
    scene: <><Bank cash={Math.round(numAt([[0, 1], [0.8, 2], [1.0, 6], [2.2, 18]], t))} cashPos={[0.0, numAt([[0, 1.25], [0.6, 0.95]], t), 0.84]} />
      <Person look="banker" face="happy" pos={[0.0, 1.75, 0.24]} rot={0} armR={armAt([[0, A.hold], [0.5, A.push]], t)} armL={A.hold} lean={6} />
    </>})],
  // 3. He runs a farm of huge steel tanks, filled with cooking oil.
  [5.40, 8.50, DUSK, SKY_DUSK, (t) => ({
    cam: camAt([[0, [-9, -16, 18], [0, 10, 2], 24], [2.0, [-3.5, -9, 4.5], [0, 4, 3.0], 24], [3.1, [-1.4, -5.6, 1.1], [-0.9, -2.6, 1.3], 22]], t),
    scene: <><Farm /><Hatch open={0} />
      <Person look="dealer" face="smirk" pos={[-1.0, -3.0, 0.0]} rot={-20} armR={A.hips} armL={A.hips} walk={t * 1.6} />
    </>})],
  // 4. Banks will lend him money on that oil, but only after...
  [8.50, 10.66, BANK, null, (t) => ({
    cam: camAt([[0, [-0.35, 0.05, 1.2], [0.0, 1.75, 1.2], 22], [2.2, [-0.3, 0.25, 1.2], [0.0, 1.75, 1.22], 24]], t),
    scene: <><Bank cash={3} />
      <Person look="banker" face="calm" pos={[0.0, 1.75, 0.24]} rot={0} armR={armAt([[0, A.hold], [1.4, A.hold], [1.7, A.cheer]], t)} armL={A.hold} turn={numAt([[1.4, 0], [1.8, -8]], t)} />
    </>})],
  // 5. ...an inspector checks every tank.
  [10.66, 12.54, DUSK, SKY_DUSK, (t) => ({
    cam: camAt([[0, [4.3, -3.4, 1.2], [1.9, 1.0, 1.4], 24], [1.9, [4.0, -3.0, 1.3], [2.0, 1.6, 1.6], 24]], t),
    scene: <><Farm /><Hatch open={0} />
      <Person look="inspector" face="calm" pos={numAt([[0, [3.4, -2.0, 0]], [1.9, [2.55, 1.0, 0]]], t)} rot={160} armR={A.down} armL={A.hold} walk={t * 1.8}
        propL={<Clipboard position={[0, -0.05, 0.05]} rotation={[d2r(-20), 0, 0]} />} />
    </>})],
  // 6. So the inspector climbs the ladder...
  [12.54, 15.00, DUSK, SKY_DUSK, (t) => {
    const z = numAt([[0, 0.3], [2.4, TZ - 0.4]], t); const ph = t * 1.6;
    return {
      cam: camAt([[0, [5.4, -0.6, 2.4], [2.1, 2.0, 1.9], 24], [2.46, [5.4, -0.6, TZ + 0.2], [2.1, 2.0, TZ - 0.6], 24]], t),
      scene: <><Farm /><Hatch open={0} />
        <Person look="inspector" face="calm" pos={[2.5, 1.68, z]} rot={-135} lean={-6}
          armR={lerpArm(A.climb_lo, A.climb_hi, 0.5 + 0.5 * Math.sin(ph * 2 * Math.PI))} armL={lerpArm(A.climb_lo, A.climb_hi, 0.5 - 0.5 * Math.sin(ph * 2 * Math.PI))} walk={ph} />
      </>};
  }],
  // 7. ...opens the hatch, and drops in a long stick.
  [15.00, 16.30, DUSK, SKY_DUSK, (t) => ({
    cam: camAt([[0, [2.4, 1.45, TZ + 1.3], [0.2, 1.98, TZ + 0.95], 22], [1.3, [2.3, 1.5, TZ + 1.25], [0.22, 1.95, TZ + 0.85], 23]], t),
    scene: <><Farm /><Hatch open={numAt([[0, 0], [0.35, 1]], t)} />
      <Person look="inspector" face="calm" pos={[0.1, 2.1, TZ + 0.34]} rot={8} lean={20} armR={A.reachdown} armL={A.hips}
        propR={<group rotation={[d2r(-20), 0, 0]}><group position={[0, 0, numAt([[0.3, 0.9], [1.25, 0]], t)]}><Stick oil={false} /></group></group>} />
    </>})],
  // 8. It comes up dripping with oil. Tank full.
  [16.30, 18.30, DUSK, SKY_DUSK, (t) => {
    const lift = ease(t / 1.2), look = ease((t - 1.25) / 0.5);
    return {
      cam: camAt([[0, [0.55, 0.05, TZ + 1.25], [0.15, 2.05, TZ + 0.95], 24], [2.0, [0.45, 0.3, TZ + 1.25], [0.15, 2.05, TZ + 1.1], 26]], t),
      scene: <><Farm /><Hatch open={1} />
        <Person look="inspector" face={look > 0.5 ? 'smile' : 'calm'} pos={[0.1, 2.1, TZ + 0.34]} rot={8} lean={lerp(20, 2, lift)} tilt={lerp(-10, 8, look)}
          armR={armAt([[0, A.reachdown], [1.2, A.show], [1.75, A.up]], t)} armL={armAt([[1.2, A.hips], [1.75, A.chin]], t)}
          propR={<group rotation={[d2r(-lerp(20, 2, lift)), 0, 0]}><Stick />{[0, 1, 2, 3, 4].map((k) => { const d = (t - 0.5 - k * 0.3); return d > 0 && d < 0.6 ? <mesh key={k} position={[0.008 * (k % 2 ? 1 : -1), 0, -1.76 - 4.9 * d * d]} material={pm('oildrop', OILC, {tint: 0.2})}><sphereGeometry args={[0.02, 10, 8]} /></mesh> : null; })}</group>} />
      </>};
  }],
  // 9. Sign here.
  [18.30, 19.03, DUSK, SKY_DUSK, (t) => ({
    cam: camAt([[0, [0.75, 1.05, TZ + 1.15], [0.4, 2.3, TZ + 1.05], 26], [0.9, [0.7, 1.2, TZ + 1.15], [0.4, 2.3, TZ + 1.05], 26]], t),
    scene: <><Farm /><Hatch open={1} />
      <Person look="inspector" face="smile" pos={[0.4, 2.3, TZ + 0.34]} rot={10} armL={A.hold} armR={armAt([[0, A.count], [0.2, A.hold], [0.4, A.count], [0.6, A.hold]], t)} propR={<Inked geo={gc('pencil', () => cylZ(0.008, 0.13, 8))} mat={pm('pencil', '#f2c230')} rotation={[0.6, 0, 0]} t={0.003} />}
        propL={<Clipboard position={[0.06, -0.08, 0.05]} rotation={[d2r(-15), 0, 0]} />} />
    </>})],
  // 10. The bank pays.
  [19.03, 19.90, BANK, null, (t) => ({
    cam: camAt([[0, [0.45, 0.15, 1.2], [0.0, 1.4, 0.95], 22], [0.87, [0.4, 0.3, 1.2], [0.0, 1.4, 0.95], 22]], t),
    scene: <><Bank cash={3} cashPos={[0.0, numAt([[0, 1.3], [0.4, 0.9]], t), 0.84]} />
      <Person look="banker" face="happy" pos={[0.0, 1.75, 0.24]} rot={0} armR={A.push} armL={A.hold} lean={6} />
    </>})],
  // 11a. Next month, more tanks. The inspector checks.
  [19.90, 21.65, DUSK, SKY_DUSK, (t) => ({
    cam: camAt([[0, [-6.5, 8.6, 9.3], [-7.6, 10.4, 7.2], 24], [1.75, [-6.7, 8.8, 9.1], [-7.6, 10.4, 7.25], 24]], t),
    scene: <><Farm /><HatchAt pos={[-7.42, 10.09, 6.86]} />
      <Person look="inspector" face="calm" pos={[-7.78, 10.33, 7.07]} rot={29} lean={lerp(18, 2, ease(t / 1.2))} armR={armAt([[0, A.reachdown], [1.2, A.up]], t)} armL={A.hips} propR={<group rotation={[d2r(-lerp(18, 2, ease(t / 1.2))), 0, 0]}><Stick /></group>} />
    </>})],
  // 11b. Full.
  [21.65, 22.60, DUSK, SKY_DUSK, (t) => ({
    cam: camAt([[0, [0.75, 1.05, TZ + 1.15], [0.4, 2.3, TZ + 1.05], 26], [0.9, [0.7, 1.2, TZ + 1.15], [0.4, 2.3, TZ + 1.05], 26]], t),
    scene: <><Farm /><Hatch open={1} />
      <Person look="inspector" face="smile" pos={[0.4, 2.3, TZ + 0.34]} rot={10} armL={A.hold} armR={armAt([[0, A.count], [0.3, A.hold], [0.6, A.count]], t)} propR={<Inked geo={gc('pencil', () => cylZ(0.008, 0.13, 8))} mat={pm('pencil', '#f2c230')} rotation={[0.6, 0, 0]} t={0.003} />}
        propL={<Clipboard position={[0.06, -0.08, 0.05]} rotation={[d2r(-15), 0, 0]} />} />
    </>})],
  // 11c. The bank pays more.
  [22.60, 23.62, BANK, null, (t) => ({
    cam: camAt([[0, [0.5, 0.1, 1.2], [0.0, 1.45, 1.0], 22], [1.0, [0.4, 0.3, 1.22], [0.0, 1.45, 1.0], 22]], t),
    scene: <><Bank cash={Math.round(numAt([[0, 6], [0.8, 18]], t))} />
      <Person look="banker" face="happy" pos={[0.0, 1.75, 0.24]} rot={0} armR={A.push} armL={A.push} lean={6} />
    </>})],
  // 12. Then dozens of tanks. Then a whole farm.
  [23.62, 26.44, DUSK, SKY_DUSK, (t) => {
    const grid = []; let k = 0;
    for (let i = -4; i <= 4; i++) for (let j = 0; j < 5; j++) { const x = i * 8 + (j % 2) * 4, y = 18 + j * 9; if (Math.abs(x) < 10 && y < 30) continue; grid.push([x, y, clamp01((t - 0.15 - (k++) * 0.06) / 0.25)]); }
    return {
      cam: camAt([[0, [-6, -12, 9], [0, 14, 3], 22], [2.82, [-12, -26, 30], [0, 24, 0], 22]], t),
      scene: <><Farm pop={grid} /><Hatch open={0} /></>};
  }],
  // 13. The inspector is honest. He checks every tank, every time.
  [26.44, 28.95, DUSK, SKY_DUSK, (t) => {
    const a = d2r(lerp(-25, 25, t / 2.5)), rc = 1.6;
    return {
      cam: {pos: [0.4 + rc * Math.sin(a), 2.2 - rc * Math.cos(a), TZ + 1.1], target: [0.08, 2.22, TZ + 1.05], lens: 30},
      scene: <><Farm /><Hatch open={1} />
        <Person look="inspector" face={t > 2.0 ? 'smile' : 'calm'} pos={[0.08, 2.22, TZ + 0.34]} rot={8} tilt={numAt([[0, 6], [2.0, -6], [2.6, 8], [3.2, -4], [3.8, 6]], t)}
          armR={A.up} armL={armAt([[0, A.chin], [1.6, A.hips]], t)} propR={<Stick />} />
      </>};
  }],
  ...[[-8.5, 12, 3.2, 6.5], [8.0, 14, 2.8, 5.5], [-2.5, 24, 3.5, 7]].map(([cx, cy, r, h], k) => {
    const T0 = 28.95 + k * 0.7, T1 = k === 2 ? 31.04 : T0 + 0.7;
    const roofZ = (d) => h + 0.32 * r * (1 - d / (1.02 * r));
    const hd = 0.6 * r, hx = cx, hy = cy - hd, pd = hd - 0.38;
    return [T0, T1, DUSK, SKY_DUSK, (t) => {
      const lift = ease((t - 0.05) / 0.45);
      return {
        cam: camAt([[0, [hx + 1.3, hy - 1.9, roofZ(hd) + 1.0], [hx, hy + 0.3, roofZ(hd) + 0.8], 26], [0.7, [hx + 1.15, hy - 1.7, roofZ(hd) + 1.0], [hx, hy + 0.3, roofZ(hd) + 0.85], 26]], t),
        scene: <><Farm /><HatchAt pos={[hx, hy, roofZ(hd) + 0.08]} />
          <Person look="inspector" face={lift > 0.8 ? 'smile' : 'calm'} pos={[hx - 0.19, cy - pd - 0.05, roofZ(pd) + 0.13]} rot={0} lean={lerp(20, 2, lift)}
            armR={armAt([[0, A.reachdown], [0.5, A.up]], t)} armL={A.hips} propR={<group rotation={[d2r(-lerp(20, 2, lift)), 0, 0]}><Stick /></group>} />
        </>};
    }];
  }),
  // 14. Every check makes the banks trust the man more... so every check makes him richer.
  [31.04, 35.30, BANK, null, (t) => ({
    cam: camAt([[0, [0.25, -0.35, 1.2], [0.15, 1.75, 1.05], 20], [4.26, [0.2, 0.05, 1.2], [0.15, 1.75, 1.05], 22]], t),
    scene: <><Bank cash={Math.min(30, Math.round(6 + (t > 0.4 ? 6 : 0) + (t > 1.6 ? 6 : 0) + (t > 3.0 ? 9 : 0)))} />
      <Person look="banker" face="happy" pos={[0.6, 1.85, 0.24]} rot={-25} armR={A.push} armL={A.hold} />
      <Person look="dealer" face="grin" pos={[-0.25, 1.7, 0.24]} rot={5} armR={armAt([[0, A.count], [3.0, A.count], [3.4, A.cheer]], t)} armL={A.count} tilt={4 * Math.sin(t * 6)} />
    </>})],
  // 15. Because under each hatch, there's something the inspector never sees.
  [35.30, 38.46, DUSK, SKY_DUSK, (t) => ({
    cam: camAt([[0, [0.29, 1.0, TZ + 3.2], [0.29, 1.84, TZ + 0.45], 30], [2.4, [0.29, 1.7, TZ + 1.0], [0.29, 1.84, TZ + 0.3], 30], [3.16, [0.29, 1.83, TZ + 0.85], [0.29, 1.84, TZ - 1.0], 30]], t),
    scene: <><Farm /><Hatch open={1} /></>})],
  // 16. A small hidden compartment, right below the opening... filled with real oil. That's where the stick goes.
  [38.46, 43.44, STUDIO, SKY_STUDIO, (t) => ({
    cam: camAt([[0, [7.5, -1.5, TZ - 1.5], [0, 3.0, TZ - 1.8], 22], [1.4, [3.0, 0.6, TZ + 0.4], [-0.1, 2.0, TZ - 0.4], 22], [4.98, [2.5, 0.8, TZ + 0.7], [-0.2, 1.9, TZ - 0.2], 22]], t),
    scene: <><Farm2 hero={false} /><Cutaway water={0} dip={numAt([[3.76, 0], [4.5, 1]], t)} /></>})],
  // 17. The rest of the tank? Water.
  [43.44, 44.78, STUDIO, SKY_STUDIO, (t) => ({
    cam: camAt([[0, [3.2, 1.2, TZ + 0.6], [-0.4, 2.6, TZ - 0.8], 22], [1.34, [8.5, 1.0, 5.4], [-0.6, 3.6, 3.0], 22]], t),
    scene: <><Farm2 hero={false} /><Cutaway water={numAt([[0.6, 0.0], [1.1, 0.96]], t)} dip={1} /></>})],
  // 18. And underground pipes pump that same oil to the next tank, ahead of him.
  [44.78, 48.19, STUDIO, SKY_STUDIO, (t) => {
    const slug = numAt([[0.2, -3.6], [2.4, 3.6]], t);
    return {
      cam: camAt([[0, [0.0, -6.4, 0.2], [0.0, 0.0, 0.0], 20], [3.41, [0.6, -6.0, 0.2], [0.6, 0.0, 0.0], 20]], t),
      scene: <>
        {/* the ground in section: earth below, the surface on top */}
        <Inked geo={gc('g2', () => new THREE.BoxGeometry(24, 6, 8))} mat={pt('earth', P.gravel('#a07a4e'), [10, 4], {tint: 0.3})} position={[0, 2.5, -4.0]} t={0} />
        <Inked geo={gc('grass', () => new THREE.BoxGeometry(24, 6.06, 0.12))} mat={pm('grass', '#6dbb4a', {tint: 0.4})} position={[0, 2.5, 0.03]} t={0.01} />
        <mesh geometry={PIPEG} material={PIPEM} position={[0, -0.55, -1.0]} />
        <mesh position={[slug, -0.6, -1.0]} rotation={[0, 0, Math.PI / 2]} material={pm('oilslug', OILC, {tint: 0.2})}><cylinderGeometry args={[0.26, 0.26, 1.4, 24]} /></mesh>
        {[-3.6, 3.6].map((x, i) => <group key={i} position={[x, 1.3, 0.09]}><Tank2 pos={[0, 0, 0]} r={1.6} h={3.4} label={i ? 'NEXT TANK' : 'TANK 1'} /></group>)}
        {[-3.6, 3.6].map((x, i) => <Inked key={'r' + i} geo={gc('riser', () => cylZ(0.3, 1.3, 24))} mat={PIPEM} position={[x, -0.55, -0.45]} t={0.015} />)}
        <Inked geo={gc('pipeink', () => { const g = new THREE.CylinderGeometry(0.34, 0.34, 10.4, 32); g.rotateZ(Math.PI / 2); return g; })} mat={pm('pipeback', '#3a3631', {tint: 0.3})} position={[0, -0.25, -1.0]} t={0.02} />
        <Person look="inspector" face="calm" pos={[numAt([[0, -2.8], [3.4, 1.0]], t), -0.5, 0.09]} rot={-90} armR={A.down} armL={A.hold} walk={t * 1.7}
          propL={<Clipboard position={[0, -0.05, 0.05]} rotation={[d2r(-20), 0, 0]} />} />
      </>};
  }],
  // 19. On paper, he now owns more cooking oil than the entire country.
  [48.19, 51.70, DUSK, SKY_DUSK, (t) => {
    const big = numAt([[0.5, 0.4], [2.6, 2.4]], t);
    return {
      cam: camAt([[0, [-0.2, -4.8, 1.3], [-0.1, 0, 1.0], 22], [3.51, [0.0, -6.6, 2.6], [0.1, 0, 2.2], 22]], t),
      scene: <>
        <group position={[0, 9.0, 0]}><Farm2 hero={true} /></group>
        <group position={[-1.6, 0, 0]}>
          <Inked geo={gc('g4', () => cylZ(0.45, 1.1, 32))} mat={pm('barrel1', '#7a8a5a')} position={[0, 0, 0.55]} t={0.02} />
          <Card txt={['THE WHOLE', 'COUNTRY']} opts={{font: 'bold 110px Arial', bg: '#efe6cf'}} size={[0.85, 0.42]} position={[0, -0.47, 0.6]} />
        </group>
        <group position={[1.6, 0, 0]} scale={[big, big, big]}>
          <Inked geo={gc('g5', () => cylZ(0.45, 1.1, 32))} mat={pm('barrel2', '#c49a3a')} position={[0, 0, 0.55]} t={0.02} />
          <Card txt={['HIS OIL', '(ON PAPER)']} opts={{font: 'bold 110px Arial', bg: '#efe6cf'}} size={[0.85, 0.42]} position={[0, -0.47, 0.6]} />
          <Person look="dealer" face="grin" pos={[0, 0, 1.1]} rot={-10} armR={A.cheer} armL={A.hips} />
        </group>
      </>};
  }],
  // 20. Nobody does the math.
  [51.70, 53.04, BANK, null, (t) => ({
    cam: camAt([[0, [0.35, 0.1, 1.2], [0.0, 1.75, 1.1], 22], [1.34, [0.3, 0.3, 1.2], [0.0, 1.75, 1.1], 22]], t),
    scene: <><Bank cash={12} />
      <Person look="banker" face="happy" pos={[0.0, 1.75, 0.24]} rot={0} armL={A.hold} armR={Math.floor(t * 5) % 2 ? A.stamp_up : A.stamp_down} turn={-20} />
    </>})],
  // 21. Until a tip-off.
  [53.04, 54.03, BANK, null, (t) => ({
    cam: camAt([[0, [0.05, 0.55, 1.55], [0.0, 1.05, 0.86], 30], [0.99, [0.05, 0.65, 1.5], [0.0, 1.05, 0.86], 32]], t),
    scene: <><Bank cash={0} />
      <group position={[0, numAt([[0, 0.6], [0.4, 1.05]], t), 0.87]} rotation={[-Math.PI / 2, 0, d2r(numAt([[0, 40], [0.4, 8]], t))]}>
        <Card txt={['ANONYMOUS', 'TIP']} opts={{font: 'bold 120px Courier New', bg: '#f4efe2', fg: '#7a1414'}} size={[0.36, 0.24]} />
      </group>
    </>})],
  // 22. This time, the inspectors drain a tank to the bottom.
  [54.03, 56.57, DUSK, SKY_DUSK, (t) => ({
    cam: camAt([[0, [-0.6, -1.9, 1.05], [0.75, 0.9, 0.75], 24], [2.54, [-0.4, -1.5, 1.0], [0.75, 0.9, 0.7], 24]], t),
    scene: <><Farm /><Hatch open={0} />
      <Inked geo={gc('g6', () => cylZ(0.12, 0.9, 16))} mat={pm('valvepipe', '#5d584f')} position={[0.6, 1.4, 0.45]} rotation={[Math.PI / 2, 0, 0]} t={0.01} />
      <group position={[0.6, 0.95, 0.45]} rotation={[Math.PI / 2, d2r(t * 160), 0]}>
        <Inked geo={gc('g7', () => { const g = new THREE.TorusGeometry(0.22, 0.03, 8, 24); return g; })} mat={pm('wheel', '#a82a22')} t={0.006} />
      </group>
      <Person look="inspector" face="calm" pos={[1.2, 0.72, 0]} rot={-112} armR={A.push} armL={A.push} lean={12} />
      <Person look="inspector" face="o" pos={[-0.15, 0.1, 0]} rot={25} armR={A.chin} armL={A.hips} />
    </>})],
  // 23. Water. Tank after tank after tank.
  [56.57, 59.00, DUSK, SKY_DUSK, (t) => {
    const tanks = [[0, 4.2, 0.0], [-8.5, 12, 0.85], [8.0, 14, 1.25], [-2.5, 24, 1.65]];
    return {
      cam: camAt([[0, [2.4, -2.2, 1.2], [0.6, 1.0, 0.4], 24], [0.8, [3.0, -4.5, 2.2], [0.6, 3.0, 0.6], 24], [2.43, [-6, -9, 6], [-2, 14, 1.0], 22]], t),
      scene: <><Farm /><Hatch open={0} />
        {tanks.map(([x, y, t0], i) => t > t0 && (
          <group key={i}>
            <Stream from={[x + 0.6, y - (i ? 2.6 : 2.85), 0.45]} vel={[0, -2.6, 0.8]} len={0.42} r={0.11} />
            <mesh position={[x + 0.6, y - 3.9, 0.012]} scale={[clamp01((t - t0) / 1.0) * 1.6 + 0.05, clamp01((t - t0) / 1.0) * 1.6 + 0.05, 1]} material={pm('puddle', WATERC, {tint: 0.25})}><circleGeometry args={[1, 32]} /></mesh>
          </group>))}
        <Person look="inspector" face="o" pos={[1.25, 0.4, 0]} rot={150} armR={A.shrug} armL={A.shrug} />
      </>};
  }],
  // 24. The banks lose 180 million dollars.
  [59.00, 61.60, BANK, null, (t) => ({
    cam: camAt([[0, [0.4, -0.1, 1.2], [0.0, 1.7, 1.1], 22], [2.6, [0.3, 0.3, 1.2], [0.0, 1.7, 1.15], 24]], t),
    scene: <><Bank cash={Math.max(0, Math.round(numAt([[0.3, 24], [1.9, 0]], t)))} />
      <Person look="banker" face={t > 0.8 ? 'shock' : 'calm'} pos={[0.0, 1.75, 0.24]} rot={0} armR={armAt([[0.6, A.hold], [1.0, A.cheer]], t)} armL={armAt([[0.6, A.hold], [1.0, A.cheer]], t)} lean={-8} />
    </>})],
  // 25. The man is sent to prison for twenty years.
  [61.60, OIL_END, CELL, null, (t) => ({
    cam: camAt([[0, [0.3, -2.6, 1.3], [0.0, 1.0, 1.05], 26], [2.8, [0.25, -1.9, 1.25], [0.0, 1.0, 1.05], 28]], t),
    scene: <><Cell door={numAt([[0.55, 0], [0.85, 1]], t)} />
      <Person look="dealer" face={t > 0.85 ? 'scared' : 'shock'} pos={[0.0, 0.4, 0]} rot={-5} armR={armAt([[0.85, A.down], [1.3, A.grip_bar]], t)} armL={armAt([[0.85, A.down], [1.3, A.grip_bar]], t)} lean={-3} />
    </>})],
];
export const OIL_SHOT_STARTS = SHOTS.map((s) => s[0]);

// ------------------------------------------------------------------ captions: 1-2 words, white, very bold, thick outline
const CHUNKS = (() => {
  const out = []; let cur = [];
  LINES.forEach((L) => L.words.forEach((w, i) => {
    cur.push(w); const last = i === L.words.length - 1;
    if (cur.length === 2 || /[.,?!:;…]$/.test(w.w.replace(/�$/, '…')) || last) { out.push({t: cur[0].t, end: last ? L.end : null, text: cur.map((x) => x.w.replace(/�/g, '…')).join(' ')}); cur = []; }
  }));
  return out.map((c, i) => ({...c, end: Math.min(c.end ?? 1e9, (out[i + 1] ? out[i + 1].t : OIL_END)) }));
})();
const Caption = ({t}) => {
  const c = CHUNKS.find((x) => t >= x.t && t < x.end + 0.2 && (!CHUNKS[CHUNKS.indexOf(x) + 1] || t < CHUNKS[CHUNKS.indexOf(x) + 1].t));
  if (!c) return null;
  return <div style={{position: 'absolute', left: 0, right: 0, top: 1320, textAlign: 'center', fontFamily: 'Arial Black, Arial', fontWeight: 900, fontSize: 96,
    color: 'white', WebkitTextStroke: '18px #111', paintOrder: 'stroke fill', letterSpacing: 1}}>{c.text.replace(/[.,:;]$/, '')}</div>;
};

// Telugu re-release (25 Nov 2026): warp = time knots [teluguTime, englishTime], one per script line, so every shot
// plays while its Telugu line is spoken (each shot stretched to its line). Built by episode-09-oil-tanks/telugu.
const warpTime = (tt, knots) => { for (let i = 0; i < knots.length - 1; i++) { const [a, ea] = knots[i], [b, eb] = knots[i + 1]; if (tt <= b) return ea + (eb - ea) * Math.max(0, (tt - a) / (b - a)); } return knots[knots.length - 1][1] - 0.001; };
export const OIL_TE_FRAMES = Math.round(TE_WARP.end * 30);
export const ShortOil = ({still = null, withCaptions = true, withAudio = true, telugu = false}) => {   // Telugu version: withCaptions false, withAudio false, telugu true
  const f = useCurrentFrame(); const {width, height} = useVideoConfig();
  const T0 = still ?? f / 30;
  const T = telugu ? warpTime(T0, TE_WARP.knots) : T0;
  const S = SHOTS.find((s) => T >= s[0] && T < s[1]) || SHOTS[SHOTS.length - 1];
  const t = T - S[0];
  setLight(S[2]);
  const {cam, scene} = S[4](t, T);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <ThreeCanvas width={width} height={height} gl={{antialias: true}} dpr={1}>
        <CameraRig9 pos={cam.pos} target={cam.target} lens={cam.lens} />
        {S[3] ? <Sky9 top={S[3].top} hor={S[3].hor} /> : <Sky9 top={[0.05, 0.08, 0.07]} hor={[0.12, 0.16, 0.14]} />}
        <group rotation={[-Math.PI / 2, 0, 0]}>{scene}</group>
        <EffectComposer multisampling={4}>
          <InkEdges px={2.2} />
          <Bloom intensity={0.45} luminanceThreshold={0.82} mipmapBlur />
          <Vignette darkness={0.45} offset={0.3} />
        </EffectComposer>
      </ThreeCanvas>
      {withCaptions && <Caption t={T} />}
      {still === null && withAudio && <Audio src={staticFile('ep09/ep09-voice-v1.wav')} />}
    </AbsoluteFill>
  );
};
