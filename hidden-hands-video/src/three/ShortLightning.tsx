// @ts-nocheck
// Episode 10 Short (Hidden Hands view experiment): "Why lightning can't hurt you in a car". v2 (23 Nov 2026):
// redesigned after the Ricks side-by-side (episode-10-lightning/review/ricks-gap-v1.md): stylised storm light,
// a dressed field, a rounded 1950s sedan, characters framed at 40-70% of the frame, bold lightning, sparks, puffs.
// Script v4 (Ricks way), voice built the Ricks way (one take, 222 wpm). Blender coords inside the rotated root.
import * as THREE from 'three';
import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {EffectComposer, Bloom, Vignette, N8AO} from '@react-three/postprocessing';
import {inkBasic, ease, lerp, setLight, InkEdges} from './oilkit';
import {Person, LOOKS9, ARMS9 as A, armAt, numAt, CameraRig9, pm} from './oilkit9';
import {StormSky, Clouds, Field, Rain, Bolt, Sparks, Puffs, Car, Current, TREE, CAR, rainCam, ShadowRig, STORM_LIGHT, FLASH_LIGHT, XRAY_LIGHT, d2r, bright} from './lightsets10';
import WORDS from './ep10_words.json';
import TE_WARP10 from './ep10_te_warp.json';

export const LIGHT_END = 64.4;
export const LIGHT_FRAMES = Math.round(LIGHT_END * 30);
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const stormAt = (T) => (T < 4.5 ? 1 : T < 8.0 ? 0 : clamp01((T - 8.0) / 0.9));

Object.assign(LOOKS9, {
  hero: {coat: '#dc9e29', trousers: '#34344a', hair: '#66391f', base: 'hero', hat: 'none'},
  buddy: {coat: '#b82924', trousers: '#4a3626', hair: '#cc5c1a', base: 'buddy', hat: 'none'},
});
const ARM = {...A, lap: [[-0.04, -0.2, -0.27], [1, 0, -0.3]], cheeks: [[-0.13, -0.17, 0.2], [0.6, 0, -1]], run: [[0.06, -0.12, -0.12], [1, 0.4, -0.4]],
  runb: [[0.05, 0.1, -0.2], [1, 0.4, 0.2]], jeer: [[0.30, -0.18, 0.12], [0, 0, -1]], door: [[0.08, -0.3, 0.0], [1, 0, -0.5]]};

const BUD = [-8.0, 9.3, 0];          // the buddy's spot, in front of the trunk (tree at -9, 11)
const seated = () => [CAR[0] - 0.22, CAR[1] - 0.35, 0.28];
const W = WORDS;
const at = (i) => W[Math.min(i, W.length - 1)].t;
const camAt = (keys, t) => ({pos: numAt(keys.map((k) => [k[0], k[1]]), t), target: numAt(keys.map((k) => [k[0], k[2]]), t), lens: numAt(keys.map((k) => [k[0], k[3] || 24]), t)});
const add = (a, b) => a.map((v, i) => v + b[i]);
// a medium shot of someone: the camera from direction (dx, dy), about 2.2 m away at chest height
const med = (p, dx, dy, dist = 2.2, h = 1.15, tz = 1.0) => { const n = Math.hypot(dx, dy); return [[p[0] + dx / n * dist, p[1] + dy / n * dist, h], [p[0], p[1], tz]]; };

const S = [
  // 1. In the middle of a lightning storm, you run straight toward the biggest piece of metal in the field.
  [0.0, 4.5, STORM_LIGHT, (t) => {
    const p = numAt([[0, [1.6, -3.2, 0]], [4.5, [4.3, 5.4, 0]]], t);
    return {
      cam: {pos: add(p, [-1.0, -2.6, 1.25]), target: add(p, [0.9, 3.0, 0.95]), lens: 22},
      scene: <><Field t={t} near={[[p[0] - 0.8, p[1] - 1.4, 1.2], [p[0] + 1.1, p[1] - 1.0, 1.0]]} /><Car /><Rain t={t} center={[p[0], p[1] + 4, 0]} />
        <Bolt to={[-26, 52, 0]} seed={7} on={t > 1.6 && t < 1.85 ? 1 : 0} />
        <Person look="hero" face="calm" pos={p} rot={163} lean={14} armR={t * 6 % 2 < 1 ? ARM.run : ARM.runb} armL={t * 6 % 2 < 1 ? ARM.runb : ARM.run} walk={t * 2.6} />
      </>, flash: t > 1.6 && t < 1.72 ? 0.3 : 0};
  }],
  // 2a. You see, you and your buddy are halfway across an open field... (establishing, crane down)
  [4.5, 6.6, STORM_LIGHT, (t) => ({
    cam: camAt([[0, [0, -18, 11], [0, 6, 0.5], 22], [2.1, [0, -13, 5], [0, 6, 0.8], 24]], t),
    scene: <><Field t={t} /><Car />
      <Person look="hero" face="calm" pos={[0.5, 0.4, 0]} rot={-10} walk={t * 1.8} />
      <Person look="buddy" face="grin" pos={[-0.5, 0.6, 0]} rot={10} walk={t * 1.8 + 0.25} />
    </>})],
  // 2b. ...when the sky turns black (two-shot, medium)
  [6.6, 9.1, STORM_LIGHT, (t) => ({
    cam: camAt([[0, [0.1, -1.45, 1.3], [0, 0.6, 0.95], 24], [2.5, [0.1, -1.3, 1.28], [0, 0.6, 0.97], 25]], t),
    scene: <><Field t={t} near={[[-1.1, -1.6, 1.1], [1.2, -1.4, 0.9]]} /><Car />
      <Person look="hero" face={t > 1.4 ? 'shock' : 'calm'} pos={[0.45, 0.5, 0]} rot={-10} tilt={numAt([[1.2, 0], [1.8, 14]], t)} armR={ARM.down} armL={ARM.down} />
      <Person look="buddy" face={t > 1.4 ? 'scared' : 'grin'} pos={[-0.45, 0.7, 0]} rot={12} tilt={numAt([[1.3, 0], [1.9, 16]], t)} armR={ARM.down} armL={ARM.down} />
    </>})],
  // 3a. ...a giant old tree,
  [9.1, at(48), STORM_LIGHT, (t) => ({
    cam: camAt([[0, [-6.4, 3.4, 0.7], [-9, 11, 5.5], 20], [2.9, [-6.7, 4.4, 0.7], [-9, 11, 6.2], 20]], t),
    scene: <><Field t={t} /><Rain t={t} center={[-8, 6, 0]} /></>})],
  // 3b. ...or your rusty old car.
  [at(48), 13.55, STORM_LIGHT, (t) => ({
    cam: camAt([[0, [9.6, 4.2, 1.05], [6, 8, 0.95], 24], [1.55, [9.2, 4.8, 1.05], [6, 8, 0.95], 26]], t),
    scene: <><Field t={t} near={[[8.6, 5.0, 1.0]]} /><Car /><Rain t={t} center={[7, 6, 0]} /></>})],
  // 4. Your buddy sprints for the tree. "Metal attracts lightning, genius!"
  [13.55, 17.2, STORM_LIGHT, (t) => {
    const p = numAt([[0, [-5.9, 9.5, 0]], [1.3, BUD]], t); const [cp, ct] = med(BUD, 0.8, -2.0, 2.4);
    return {
      cam: camAt([[0, cp, ct, 24], [3.6, add(cp, [-0.2, 0.25, 0]), ct, 26]], t),
      scene: <><Field t={t} near={[[cp[0] - 0.6, cp[1] + 0.4, 0.9]]} /><Rain t={t} center={[-8, 8, 0]} />
        <Person look="buddy" face="grin" pos={p} rot={t < 1.3 ? 85 : 40} lean={t < 1.3 ? 12 : -4} walk={t < 1.3 ? t * 2.8 : null}
          armR={armAt([[1.3, ARM.down], [1.7, ARM.jeer]], t)} armL={ARM.hips} tilt={-6} />
      </>};
  }],
  // 5a. But you climb into the car, shut the door,
  [17.2, 19.4, STORM_LIGHT, (t) => ({
    cam: camAt([[0, [5.0, 4.4, 1.35], [6.4, 7.1, 1.0], 22], [2.2, [5.1, 4.6, 1.33], [6.3, 7.2, 1.0], 23]], t),
    scene: <><Field t={t} /><Rain t={t} center={[6, 6, 0]} />
      <Car door={numAt([[0.25, 0], [0.6, 1], [1.6, 1], [1.95, 0]], t)} />
      <Person look="hero" face="calm" pos={numAt([[0, [6.05, 6.45, 0]], [0.6, [6.3, 6.8, 0]], [1.0, [6.1, 7.3, 0.2]], [1.4, seated()]], t)} rot={numAt([[0, 175], [0.6, 175], [1.0, 120], [1.4, 90]], t)} walk={t > 0.35 && t < 1.0 ? t * 2 : null}
        armR={armAt([[0, ARM.door], [0.55, ARM.door], [0.75, ARM.down]], t)} armL={ARM.down} />
    </>})],
  // 5b. ...and sit with your hands in your lap like you're waiting for a bus. (inside, the near side cut away)
  [19.4, 21.85, {...STORM_LIGHT, key: '#ffc890'}, (t) => ({
    cam: camAt([[0, [7.1, 7.0, 1.35], [5.8, 7.65, 1.0], 24], [2.4, [7.0, 7.05, 1.33], [5.8, 7.65, 1.0], 26]], t),
    scene: <><Field t={t} /><Car cut /><Rain t={t} center={[6, 6, 0]} />
      <Person look="hero" face="smirk" pos={seated()} rot={90} armR={ARM.lap} armL={ARM.lap} tilt={numAt([[0, 0], [1.2, 6], [2.0, 0]], t)} turn={numAt([[0, -10], [1.5, 20]], t)} />
    </>})],
  // 6a. "And look at those tyres!
  [21.85, 23.0, STORM_LIGHT, (t) => { const [cp, ct] = med(BUD, 0.8, -2.0, 2.0); return {
    cam: camAt([[0, cp, ct, 26], [1.15, add(cp, [-0.15, 0.15, 0]), ct, 28]], t),
    scene: <><Field t={t} /><Rain t={t} center={[-8, 8, 0]} />
      <Person look="buddy" face="grin" pos={BUD} rot={40} armR={ARM.jeer} armL={ARM.hips} side={4 * Math.sin(t * 12)} />
    </>}; }],
  // 6b. They're bald!" (the smooth tyre, close)
  [23.0, 24.1, STORM_LIGHT, (t) => ({
    cam: camAt([[0, [7.95, 6.3, 0.32], [7.3, 7.15, 0.36], 26], [1.1, [7.9, 6.38, 0.32], [7.3, 7.15, 0.36], 28]], t),
    scene: <><Field t={t} /><Car /></>})],
  // 7. Then the air starts to hum, and the hair on your buddy's arms stands straight up.
  [24.1, 28.4, STORM_LIGHT, (t) => {
    const up = ease((t - 1.6) / 1.2); const [cp, ct] = med(BUD, 0.8, -2.0, 1.7, 1.25, 1.15);
    return {
      cam: camAt([[0, cp, ct, 26], [4.3, add(cp, [-0.2, 0.2, 0]), ct, 30]], t),
      scene: <><Field t={t} /><Rain t={t} center={[-8, 8, 0]} n={200} area={12} />
        <Person look="buddy" face={up > 0.5 ? 'scared' : 'grin'} pos={BUD} rot={40} armR={ARM.chest} armL={ARM.hips} side={1.0 * Math.sin(t * 15) * up}>
          {Array.from({length: 11}).map((_, k) => <mesh key={k} position={[0.06 - k * 0.016, -0.13 + k * 0.011, 0.42 + k * 0.006]} rotation={[0, d2r(-70 + 70 * up), 0]} material={inkBasic}><boxGeometry args={[0.006, 0.006, 0.07]} /></mesh>)}
        </Person>
      </>};
  }],
  // 8. And the sky goes white.
  [28.4, 30.0, FLASH_LIGHT, (t) => ({
    cam: camAt([[0, [-1.5, -6.5, 1.6], [-1, 9, 3.5], 20], [1.6, [-1.3, -6.0, 1.6], [-1, 9, 3.5], 20]], t),
    scene: <><Field t={t} /><Car /><Person look="buddy" face="scared" pos={BUD} rot={40} armR={ARM.cheeks} armL={ARM.cheeks} /></>,
    flash: 0.85 * (1 - ease(t / 1.6)) + 0.05, skyFlash: 1 - ease(t / 1.6)})],
  // 9. Lightning five times hotter than the surface of the sun slams into your roof.
  [30.0, 33.85, STORM_LIGHT, (t) => {
    const hitT = 2.55; const lit = t > hitT && t < hitT + 0.35;
    return {
      cam: camAt([[0, [10.2, 2.4, 2.4], [6, 8, 1.6], 22], [3.85, [9.3, 3.6, 1.9], [6, 8, 1.4], 24]], t),
      scene: <><Field t={t} /><Car spark={t > hitT && t < hitT + 0.8 ? 1 + t : 0} /><Rain t={t} center={[6, 6, 0]} />
        <Bolt to={[5.9, 8, 1.85]} seed={11} on={t > hitT && t < hitT + 0.55 ? 1 : 0} />
        {t > hitT && <Sparks at={[5.9, 8, 1.9]} t={t - hitT} />}
        {t > hitT + 0.3 && <Puffs at={[5.9, 8.0, 1.9]} t={t} s={0.9} />}
      </>, light: lit ? FLASH_LIGHT : null, flash: t > hitT && t < hitT + 0.18 ? 0.7 : 0, shake: t > hitT && t < hitT + 0.85 ? 1 - (t - hitT) / 0.85 : 0};
  }],
  // 10a. The radio dies.
  [33.85, at(131), {...STORM_LIGHT, key: '#ffc890'}, (t) => ({
    cam: camAt([[0, [6.0, 8.45, 1.3], [6.57, 8.1, 1.06], 26], [1.2, [6.08, 8.4, 1.28], [6.57, 8.1, 1.06], 30]], t),
    scene: <><Field t={t} /><Car cut radio={t < 0.45 ? 1 : (t < 0.6 ? (Math.floor(t * 40) % 2) : 0)} /></>})],
  // 10b. The headlights pop. (the pop lands on "pop", about 0.5 s into the shot)
  [at(131), at(134), STORM_LIGHT, (t) => {
    const pop = 0.5; const lights = t < pop ? 1 : t < pop + 0.12 ? 2 : 0;
    return {
      cam: camAt([[0, [10.0, 6.7, 0.95], [7.95, 7.75, 0.9], 26], [1.1, [9.85, 6.8, 0.95], [7.95, 7.75, 0.9], 28]], t),
      scene: <><Field t={t} /><Car lights={lights} /><Rain t={t} center={[8, 6, 0]} />
        {t > pop && [0.58, -0.58].map((y, i) => <Sparks key={i} at={[7.98 + 0.06, 8 + y, 0.92]} t={t - pop} n={8} seed={9 + i} />)}
        {t > pop + 0.1 && <Puffs at={[8.1, 8.0, 0.95]} t={t - pop} n={2} s={0.25} />}
      </>, flash: t > pop && t < pop + 0.08 ? 0.35 : 0};
  }],
  // 10c. A tyre bangs flat.
  [at(134), 37.4, STORM_LIGHT, (t) => ({
    cam: camAt([[0, [8.25, 5.95, 0.42], [7.3, 7.15, 0.4], 24], [1.3, [8.3, 5.9, 0.44], [7.3, 7.15, 0.38], 25]], t),
    scene: <><Field t={t} /><Car flat={clamp01((t - 0.45) / 0.12)} lights={0} /></>,
    shake: t > 0.45 && t < 0.75 ? 0.5 : 0})],
  // 11. Your buddy is screaming your name from under the tree.
  [37.4, 39.9, STORM_LIGHT, (t) => { const [cp, ct] = med(BUD, 0.8, -2.0, 1.8, 1.2, 1.15); return {
    cam: camAt([[0, cp, ct, 26], [2.5, add(cp, [-0.25, 0.25, 0]), ct, 30]], t),
    scene: <><Field t={t} /><Rain t={t} center={[-8, 8, 0]} n={220} area={12} />
      <Person look="buddy" face="scared" pos={BUD} rot={40} armR={ARM.cheeks} armL={ARM.cheeks} lean={-6} side={3 * Math.sin(t * 18)} />
    </>}; }],
  // 12. Then your door creaks open, and you step out without a single scratch.
  [39.9, 43.9, STORM_LIGHT, (t) => ({
    cam: camAt([[0, [5.0, 4.4, 1.35], [6.4, 7.1, 1.0], 22], [4.0, [4.8, 4.5, 1.3], [6.0, 6.7, 1.05], 23]], t),
    scene: <><Field t={t} /><Car door={numAt([[0.2, 0], [0.9, 1]], t)} flat={1} lights={0} /><Puffs at={[6.0, 8.0, 1.9]} t={t} n={3} s={0.45} /><Rain t={t} center={[6, 6, 0]} />
      <Person look="hero" face={t > 2.3 ? 'happy' : 'calm'} pos={numAt([[0, seated()], [1.1, seated()], [1.6, [6.1, 7.3, 0.15]], [2.1, [6.3, 6.85, 0]], [3.0, [5.7, 6.3, 0]]], t)} rot={numAt([[1.1, 90], [1.6, 10], [2.1, -40]], t)}
        walk={t > 1.6 && t < 3.0 ? t * 2 : null} armR={armAt([[2.6, ARM.down], [3.2, ARM.shrug]], t)} armL={armAt([[2.6, ARM.down], [3.2, ARM.shrug]], t)} />
    </>})],
  // 13. You see, the metal never pulled the lightning in, and the rubber never mattered... (X-ray)
  [43.9, 53.2, STORM_LIGHT, (t) => ({
    cam: camAt([[0, [9.6, 3.6, 3.0], [6, 8, 1.0], 22], [4.5, [8.9, 4.8, 2.4], [6, 8, 1.05], 24], [9.3, [8.2, 5.6, 1.9], [6, 8, 1.15], 26]], t),
    scene: <><Field t={t} /><Car xray={1} lights={0}>{t > 1.0 && <Current t={t} />}</Car>
      <Person look="hero" face="smirk" pos={seated()} rot={90} armR={ARM.lap} armL={ARM.lap} />
      <Bolt to={[5.9, 8, 1.85]} seed={11} on={t > 0.6 && t < 1.2 ? 1 : 0} />
    </>})],
  // 14. But lightning loves the tallest thing around.
  [53.2, 55.35, STORM_LIGHT, (t) => ({
    cam: camAt([[0, [-6.4, 5.0, 0.8], [-8.4, 9.6, 1.3], 22], [2.15, [-6.6, 5.2, 0.8], [-9, 11, 8.5], 20]], t),
    scene: <><Field t={t} /><Rain t={t} center={[-8, 6, 0]} />
      <Person look="buddy" face="sulk" pos={BUD} rot={40} armR={ARM.hips} armL={ARM.hips} />
    </>})],
  // 15. Right on cue, the next lightning strike hits the tree, and your buddy lands in the mud with his hair smoking.
  [55.35, 60.4, STORM_LIGHT, (t) => {
    const hit = 0.5, land = 1.4; const mud = [-7.9, 8.4, 0];
    return {
      cam: camAt([[0, [-4.8, 2.4, 3.0], [-9, 11, 5.0], 20], [land, [-6.6, 6.7, 1.4], [-7.9, 8.4, 0.35], 26], [5.0, [-7.1, 7.2, 1.0], [-7.9, 8.4, 0.25], 30]], t),
      scene: <><Field t={t} treeHit={t > hit ? 1 : 0} /><Rain t={t} center={[-8, 6, 0]} />
        <Bolt to={[-9, 11, 9.5]} seed={21} on={t > hit && t < hit + 0.45 ? 1 : 0} />
        {t > land - 0.05 && <mesh position={[mud[0], mud[1], 0.014]} scale={[1.3 * ease(clamp01((t - land + 0.05) / 0.2)), ease(clamp01((t - land + 0.05) / 0.2)), 1]} material={pm('mud4', '#8e6a48', {tint: 0.4})}><circleGeometry args={[0.48, 28]} /></mesh>}
        <Person look="buddy" face={t > land ? 'dazed' : 'scared'} pos={numAt([[hit, BUD], [land, [mud[0], mud[1], -0.52]]], t)}
          rot={40} lean={numAt([[hit, 0], [land, -72]], t)} armR={ARM.up} armL={ARM.up} tilt={t > land ? 10 * Math.sin(t * 3) : 0} />
        {t > land && <Puffs at={[mud[0] + 0.02, mud[1] - 0.05, 0.75]} t={t} n={3} s={0.32} />}
      </>, light: t > hit && t < hit + 0.3 ? FLASH_LIGHT : null, flash: t > hit && t < hit + 0.15 ? 0.7 : 0, shake: t > hit && t < hit + 0.6 ? 0.8 : 0};
  }],
  // 16. He picks himself up, walks over without a word, and climbs into your back seat.
  [60.4, LIGHT_END, STORM_LIGHT, (t) => {
    const bp = numAt([[0, [3.6, 7.0, 0]], [1.5, [5.25, 6.75, 0]], [2.0, [5.3, 6.85, 0]], [2.5, [5.35, 7.3, 0.25]], [2.9, [5.4, 7.7, 0.3]]], t);
    return {
      cam: camAt([[0, [3.2, 4.3, 1.4], [5.7, 6.9, 1.05], 22], [4.0, [3.4, 4.5, 1.4], [5.7, 7.0, 1.08], 23]], t),
      scene: <><Field t={t} treeHit={1} /><Car rear={numAt([[1.45, 0], [1.9, 1], [3.1, 1], [3.6, 0]], t)} flat={1} lights={0} /><Rain t={t} center={[5, 6, 0]} />
        <Person look="hero" face="happy" pos={[6.6, 6.4, 0]} rot={-58} armR={ARM.hips} armL={ARM.hips} />
        <Person look="buddy" face="sulk" pos={bp} rot={numAt([[0, 72], [1.5, 72], [1.9, 175], [2.9, 90]], t)} walk={t < 1.5 ? t * 1.6 : null}
          armR={armAt([[1.2, ARM.down], [1.45, ARM.door], [2.0, ARM.door], [2.3, ARM.down], [3.0, ARM.down], [3.2, ARM.door]], t)} armL={ARM.down} />
        <Puffs at={[bp[0], bp[1], 1.55]} t={t} n={2} s={0.35} />
      </>};
  }],
];
// shot starts as literals, for the video-logic-check tools
const STARTS = [0, 4.5, 6.6, 9.1, 12.01, 13.55, 17.2, 19.4, 21.85, 23.0, 24.1, 28.4, 30.0, 33.85, 34.945, 36.068, 37.4, 39.9, 43.9, 53.2, 55.35, 60.4];
export const LIGHT_SHOT_STARTS = S.map((s) => s[0]);

// ------------------------------------------------------------------ captions: 1-2 words, white, very bold, thick outline
const CHUNKS = (() => {
  const out = []; let cur = [];
  W.forEach((w, i) => {
    cur.push(w); const end = /[.,?!:;]["']?$/.test(w.w) || i === W.length - 1;
    if (cur.length === 2 || end) { out.push({t: cur[0].t, end: cur[cur.length - 1].end + 0.15, text: cur.map((x) => x.w).join(' ')}); cur = []; }
  });
  return out.map((c, i) => ({...c, end: Math.min(c.end, out[i + 1] ? out[i + 1].t : LIGHT_END)}));
})();
const Caption = ({t}) => {
  const c = CHUNKS.find((x) => t >= x.t && t < x.end);
  if (!c) return null;
  return <div style={{position: 'absolute', left: 0, right: 0, top: 1320, textAlign: 'center', fontFamily: 'Arial Black, Arial', fontWeight: 900, fontSize: 96,
    color: 'white', WebkitTextStroke: '18px #111', paintOrder: 'stroke fill', letterSpacing: 1}}>{c.text.replace(/[.,:;]$/, '').replace(/^"|"$/g, '')}</div>;
};

// Telugu re-release (25 Nov 2026): warp knots [teluguTime, englishTime], one per script line (episode-10-lightning/telugu).
const warpTime = (tt, knots) => { for (let i = 0; i < knots.length - 1; i++) { const [a, ea] = knots[i], [b, eb] = knots[i + 1]; if (tt <= b) return ea + (eb - ea) * Math.max(0, (tt - a) / (b - a)); } return knots[knots.length - 1][1] - 0.001; };
export const LIGHT_TE_FRAMES = Math.round(TE_WARP10.end * 30);
export const ShortLightning = ({still = null, withCaptions = true, withAudio = true, telugu = false}) => {   // Telugu: withCaptions false, withAudio false, telugu true
  const f = useCurrentFrame(); const {width, height} = useVideoConfig();
  const T0 = still ?? f / 30;
  const T = telugu ? warpTime(T0, TE_WARP10.knots) : T0;
  const shot = S.find((s) => T >= s[0] && T < s[1]) || S[S.length - 1];
  const t = T - shot[0];
  const r = shot[3](t, T);
  rainCam.p = r.cam.pos;
  setLight(r.light || shot[2]);
  const sh = r.shake || 0;
  const cam = sh ? {...r.cam, pos: r.cam.pos.map((v, i) => v + sh * 0.05 * Math.sin(T * (37 + i * 11)))} : r.cam;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <ThreeCanvas width={width} height={height} gl={{antialias: true}} dpr={1} shadows>
        <CameraRig9 pos={cam.pos} target={cam.target} lens={cam.lens} />
        <StormSky flash={r.skyFlash || (r.light === FLASH_LIGHT ? 0.6 : 0)} storm={stormAt(T)} />
        <group rotation={[-Math.PI / 2, 0, 0]}><Clouds storm={stormAt(T)} /><ShadowRig at={r.cam.target} dir={(r.light || shot[2]).dir} opacity={r.light === FLASH_LIGHT ? 0.2 : 0.38} />{r.scene}</group>
        <EffectComposer multisampling={4}>
          <N8AO aoRadius={0.7} distanceFalloff={0.6} intensity={2.2} color="#20143a" halfRes={false} />
          <InkEdges px={2.6} />
          <Bloom intensity={0.7} luminanceThreshold={0.8} mipmapBlur />
          <Vignette darkness={0.45} offset={0.32} />
        </EffectComposer>
      </ThreeCanvas>
      {(r.flash || 0) > 0 && <AbsoluteFill style={{background: '#f4f8ff', opacity: r.flash}} />}
      {(r.xray || 0) > 0 && <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 45%, rgba(60,110,220,0) 40%, rgba(20,40,110,0.35) 100%)'}} />}
      {withCaptions && <Caption t={T} />}
      {still === null && withAudio && <Audio src={staticFile('ep10/narration_ricks_v3.mp3')} />}
    </AbsoluteFill>
  );
};
