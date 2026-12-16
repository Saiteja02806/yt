// @ts-nocheck
// Episode 11 Short (Hidden Hands): "the same deck of cards" (the casino edge-sorting case, told to "you").
// Script v4 (episode-11-casino/script-v4.md), Mike voiced the Ricks way (narration_v1, 65.0 s).
// Shot plan: episode-11-casino/shot-plan.md. Sets: casinosets11.tsx. Blender coords inside the rotated root.
import * as THREE from 'three';
import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {EffectComposer, Bloom, Vignette, N8AO, BrightnessContrast, HueSaturation} from '@react-three/postprocessing';
import {inkBasic, ease, setLight, InkEdges, Inked, cylZ} from './oilkit';
import {Person, LOOKS9, ARMS9 as A, armAt, numAt, CameraRig9, pm} from './oilkit9';
import {ShadowRig, d2r, gc, canvasTex, bright} from './lightsets10';
import {Cocktail, CASINO_LIGHT, SECURITY_LIGHT, COURT_LIGHT, TABLE, TZ, Salon, SecurityRoom, Court, Card, ChipStack, ChipTower, Briefcase,
  CardShoe, Shuffler, Paper, Gavel, CardCarton, cardBackTex} from './casinosets11';
import WORDS from './ep11_words.json';

export const CASINO_END = 65.15;
export const CASINO_FRAMES = Math.round(CASINO_END * 30);
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const W = WORDS;
const at = (i) => W[Math.min(i, W.length - 1)].t;
const camAt = (keys, t) => ({pos: numAt(keys.map((k) => [k[0], k[1]]), t), target: numAt(keys.map((k) => [k[0], k[2]]), t), lens: numAt(keys.map((k) => [k[0], k[3] || 24]), t)});
const add = (a, b) => a.map((v, i) => v + b[i]);

Object.assign(LOOKS9, {
  c_star: {coat: '#3d3d47', trousers: '#3d3d47', hair: '#141212', base: 'c_star', hat: 'none'},
  c_friend: {coat: '#1a806a', trousers: '#1a806a', hair: '#1a1414', base: 'c_friend', hat: 'bun', hatCol: '#1a1414'},
  c_dealer: {coat: '#8c1a29', trousers: '#8c1a29', hair: '#5c3317', base: 'c_dealer', hat: 'none'},
  c_boss: {coat: '#243a7a', trousers: '#243a7a', hair: '#9e9ea3', base: 'c_boss', hat: 'none'},
  c_judge: {coat: '#ad0d14', trousers: '#ad0d14', hair: '#ededE0', base: 'judge', hat: 'none'},
});
const ARM = {...A, carry: [[0.06, -0.02, -0.28], [1, 0.4, 0]], bow: [[-0.1, -0.17, 0.12], [0.6, 0, -1]], /* a hand-on-heart bow: hands hanging at knee height read as extra feet (user, 24 Nov 2026) */ whisper: [[-0.12, -0.2, 0.14], [0.6, 0, -1]],
  fold: [[-0.08, -0.26, -0.1], [1, 0, -0.6]], wave: [[0.22, -0.06, 0.28], [1, 0, -0.4]], paper: [[0.02, -0.26, 0.0], [1, 0, -0.8]],
  slam: [[0.04, -0.3, -0.16], [1, 0, -0.6]], give: [[0.04, -0.32, -0.02], [1, 0, -0.6]], belly: [[-0.04, -0.14, -0.12], [1, 0, -0.4]]};

// a hand coming into a close-up: an ink ball on a charcoal sleeve
const Hand = ({pos, dir = [0, -1, 0.3], s = 1, sleeve = '#3d3d47'}) => {
  const n = Math.hypot(...dir); const d = dir.map((v) => v / n);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(...d));
  return (<group position={pos} scale={[s, s, s]}>
    <mesh material={inkBasic}><sphereGeometry args={[0.035, 16, 12]} /></mesh>
    <group quaternion={q}><Inked geo={gc('sleeve', () => { const g = cylZ(0.04, 0.22, 14); g.translate(0, 0, 0.15); return g; })} mat={pm('sleeve' + sleeve, sleeve)} t={0.005} /></group>
  </group>);
};
const CaseHeld = () => (<group position={[0, 0, -0.2]}>
  <Inked geo={gc('caseheld', () => { const g = new THREE.BoxGeometry(0.4, 0.09, 0.28); return g; })} mat={pm('bcleather', '#4a2a18')} t={0.006} />
  <Inked geo={gc('casehandle', () => { const g = new THREE.TorusGeometry(0.05, 0.012, 8, 20, Math.PI); g.rotateX(Math.PI / 2); return g; })} mat={pm('brass', '#d4a83c')} position={[0, 0, 0.14]} rotation={[d2r(90), 0, 0]} t={0.003} />
  {[-0.13, 0.13].map((x, i) => <mesh key={i} position={[x, -0.05, 0.08]} material={pm('brass', '#d4a83c')}><boxGeometry args={[0.04, 0.01, 0.03]} /></mesh>)}
</group>);
const newsTex = () => canvasTex('news11', 1024, (x, S) => {
  x.fillStyle = '#f3ecd8'; x.fillRect(0, 0, S, S); x.fillStyle = '#1a1414'; x.textAlign = 'center';
  x.font = 'bold 86px Georgia'; x.fillText('THE DAILY NEWS', S / 2, 110); x.fillRect(40, 140, S - 80, 8);
  x.font = 'bold 98px Arial Black, Arial'; x.fillText('LONDON CASINO', S / 2, 300); x.fillText('REFUSES TO PAY', S / 2, 430);
  x.font = 'bold 54px Georgia'; x.fillText('Poker star won with the same deck', S / 2, 550);
  x.fillStyle = '#9a9488'; for (let k = 0; k < 9; k++) { x.fillRect(60, 620 + k * 40, S / 2 - 90, 16); x.fillRect(S / 2 + 30, 620 + k * 40, S / 2 - 90, 16); }
});
const Newspaper = () => (<mesh position={[0, -0.03, 0.02]} rotation={[d2r(90), 0, 0]} material={gc('newsm', () => new THREE.MeshBasicMaterial({map: newsTex(), side: THREE.DoubleSide, toneMapped: false}))}><planeGeometry args={[0.56, 0.56]} /></mesh>);
const Receipt = ({pos, rot = 0}) => <Paper pos={pos} rot={[0, 0, rot]} w={0.2} h={0.26} txt={['RECEIPT', '', 'PURPLE CARDS', '1 BOX', '', 'TOTAL $27.00']} />;
// the big flaw arrows for the macro shots
const Arrow = ({pos, rot = 0, col = '#ffd23a', s = 1}) => (<group position={pos} rotation={[0, 0, d2r(rot)]} scale={[s, s, s]}>
  <mesh material={bright('arrow' + col, col)} position={[0, -0.09, 0]}><boxGeometry args={[0.035, 0.14, 0.01]} /></mesh>
  <mesh material={bright('arrow' + col, col)} rotation={[d2r(90), 0, 0]} position={[0, 0, 0]}><coneGeometry args={[0.06, 0.08, 3]} /></mesh>
</group>);
const MacroFelt = () => <mesh material={pm('feltmacro', '#2f9e64', {tint: 0.3})}><planeGeometry args={[6, 6]} /></mesh>;
const MACRO_LIGHT = {dir: [0.3, -0.4, 0.9], key: '#ffd28e', keyI: 1.1, amb: '#7a70d0', ambI: 0.6};

// people's stations in the salon
const YOU = [0.25, 1.2, 0], FRIEND = [1.05, 1.2, 0], DEALER = [0.75, 3.3, 0];
const SHOE = [1.6, 2.75, TZ], SHUF = [-0.25, 2.8, TZ];
const sp = (x, y) => [x, y, TZ + 0.004];

const S = [
  // 1a. You bring a casino a million dollars,
  [0.0, 1.7, CASINO_LIGHT, (t) => {
    const p = numAt([[0, [-2.9, 4.6, 0]], [1.7, [-2.2, 2.7, 0]]], t);
    return {cam: {pos: add(p, [0.35, -2.1, 0.75]), target: add(p, [0, 0.1, 0.95]), lens: 22}, roll: 4,
      scene: <><Salon t={t} />
        <Person look="c_star" face="smirk" pos={p} rot={20} walk={t * 2.1} armR={ARM.carry} armL={t % 0.95 < 0.48 ? A.hips : A.down} propR={<CaseHeld />} />
      </>};
  }],
  // 1b. the case clicks open on the felt
  [1.7, 2.6, CASINO_LIGHT, (t) => ({
    cam: camAt([[0, [0.2, 1.05, 1.15], [0.2, 1.95, TZ + 0.05], 30], [0.9, [0.2, 1.25, 1.02], [0.2, 1.95, TZ + 0.05], 32]], t),
    scene: <><Salon t={t} /><Briefcase pos={[0.2, 1.95, TZ]} open={ease(clamp01((t - 0.1) / 0.45))} /></>})],
  // 1c. and ask for the same deck of cards.
  [2.6, at(15), CASINO_LIGHT, (t) => {
    const y = numAt([[0, 1.72], [0.7, 2.05]], t);
    return {cam: camAt([[0, [0.55, 1.35, 1.25], [0.3, 2.0, TZ], 26], [1.0, [0.55, 1.42, 1.2], [0.3, 2.0, TZ], 28]], t),
      scene: <><Salon t={t} />{[0, 1, 2, 3, 4].map((k) => <Card key={k} pos={[0.3, y, TZ + 0.004 + k * 0.004]} rot={k * 0.6} />)}
        <Hand pos={[0.3, y - 0.06, TZ + 0.03]} dir={[0, -1, 0.25]} s={0.6} /></>};
  }],
  // 2. You see, you're a poker star, and this casino wants your big bets.
  [at(15), at(28), CASINO_LIGHT, (t) => {
    const bow = numAt([[0.6, 0], [1.0, 12], [2.2, 12], [2.7, 0]], t);   // the kit tips the legs with the body; past ~12 deg the shoes detach from the legs
    return {cam: camAt([[0, [-2.9, 2.15, 1.05], [-2.9, 4.3, 0.95], 22], [3.3, [-2.9, 2.45, 1.05], [-2.9, 4.3, 0.95], 24]], t),
      scene: <><Salon t={t} />
        <Person look="c_star" face="smirk" pos={[-2.9, 4.2, 0]} rot={0} armR={A.hips} armL={ARM.carry} propL={<CaseHeld />} />
        <Person look="c_boss" face="smug" pos={[-3.62, 4.55, 0]} rot={28} lean={bow} armR={ARM.bow} armL={A.down} />
        <Person look="c_dealer" face="shrug" pos={[-2.18, 4.55, 0]} rot={-28} lean={bow} armR={A.down} armL={ARM.bow} />
      </>};
  }],
  // 3. So you hand them a list. (it unrolls to the floor)
  [at(28), at(34), CASINO_LIGHT, (t) => ({
    cam: camAt([[0, [-2.95, 2.75, 1.1], [-3.0, 4.35, 0.85], 22], [1.3, [-2.95, 2.95, 1.05], [-3.0, 4.35, 0.8], 24]], t),
    scene: <><Salon t={t} />
      <Person look="c_star" face="calm" pos={[-2.55, 4.25, 0]} rot={-55} armR={armAt([[0, A.down], [0.4, A.show]], t)} armL={A.hips} />
      <Person look="c_boss" face={t > 0.6 ? 'shock' : 'smug'} pos={[-3.4, 4.4, 0]} rot={45} armR={ARM.paper} armL={A.down}
        propR={<Paper pos={[0, -0.04, -numAt([[0.4, 0.12], [1.1, 0.42]], t)]} rot={[90, 0, 10]} w={0.2} h={numAt([[0.4, 0.26], [1.1, 0.86]], t)} txt={['MY LIST:', '1. PRIVATE ROOM', '2. CHINESE DEALER', '3. PURPLE CARDS', '4. SHUFFLER', '5. SAME CARDS!']} />} />
    </>})],
  // 4a. A private room. (the velvet rope unhooks)
  [at(34), at(37), CASINO_LIGHT, (t) => ({
    cam: camAt([[0, [-0.6, -0.9, 1.0], [-0.7, 1.2, 0.75], 22], [1.3, [-0.55, -0.7, 1.0], [-0.6, 1.6, 0.8], 23]], t),
    scene: <><Salon t={t} rope={t > 0.35 ? 1 : 0} /></>})],
  // 4b. A dealer who speaks Chinese.
  [at(37), at(42), CASINO_LIGHT, (t) => ({
    cam: camAt([[0, [0.75, 1.25, 1.25], [0.75, 3.3, 1.05], 24], [1.9, [0.75, 1.5, 1.2], [0.75, 3.3, 1.05], 26]], t),
    scene: <><Salon t={t} /><CardShoe pos={SHOE} />
      <Person look="c_dealer" face="shrug" pos={DEALER} rot={0} lean={numAt([[0.2, 0], [0.6, 12], [1.3, 12], [1.7, 0]], t)} armR={ARM.bow} armL={A.down} />
    </>})],
  // 4c. Purple cards. (a deck fans out on the felt)
  [at(42), at(44), CASINO_LIGHT, (t) => ({
    cam: camAt([[0, [0.6, 1.72, 1.25], [0.6, 2.25, TZ], 26], [1.2, [0.6, 1.8, 1.15], [0.6, 2.25, TZ], 28]], t),
    scene: <><Salon t={t} />{Array.from({length: 9}).map((_, k) => <Card key={k} pos={[0.6 + (k - 4) * 0.035 * ease(clamp01(t / 0.6)), 2.25, TZ + 0.004 + k * 0.0012]} rot={(k - 4) * 9 * ease(clamp01(t / 0.6))} />)}</>})],
  // 4d. A shuffling machine. (it whirs; cards pop out)
  [at(44), at(47), CASINO_LIGHT, (t) => ({
    cam: camAt([[0, [0.1, 2.15, 1.05], [-0.25, 2.8, TZ + 0.12], 28], [1.3, [0.05, 2.25, 1.02], [-0.25, 2.8, TZ + 0.12], 30]], t),
    scene: <><Salon t={t} /><Shuffler pos={SHUF} t={t} />
      {[0, 1, 2].map((k) => { const u = ((t * 1.6 + k / 3) % 1); return <Card key={k} pos={[-0.25, 2.8 - 0.1 - u * 0.25, TZ + 0.08 * (1 - u)]} rot={0} />; })}</>})],
  // 4e. And the same cards, every time. (the same deck goes back in the shoe, again and again)
  [at(47), at(53), CASINO_LIGHT, (t) => {
    const u = (t % 0.62) / 0.62; const y = numAt([[0, 2.25], [0.7, 2.62]], u);
    return {cam: camAt([[0, [1.15, 2.05, 1.05], [1.6, 2.72, TZ + 0.06], 26], [1.9, [1.2, 2.15, 1.0], [1.6, 2.72, TZ + 0.06], 28]], t),
      scene: <><Salon t={t} /><CardShoe pos={SHOE} />{[0, 1, 2, 3].map((k) => <Card key={k} pos={[1.6, y, TZ + 0.006 + k * 0.004]} />)}
        <Paper pos={[1.6, y - 0.02, TZ + 0.024]} rot={[0, 0, 0]} w={0.06} h={0.03} txt={['SAME']} /></>};
  }],
  // 5. The pit boss laughs. "Let him keep his lucky cards. The house always wins."
  [at(53), at(67), CASINO_LIGHT, (t) => ({
    cam: camAt([[0, [1.55, -0.45, 0.62], [1.5, 1.05, 1.15], 22], [3.4, [1.55, -0.2, 0.66], [1.5, 1.05, 1.15], 23]], t),
    scene: <><Salon t={t} />
      <Person look="c_boss" face="laugh" pos={[1.5, 1.05, 0]} rot={8} lean={-7 + 3 * Math.sin(t * 9)} side={4 * Math.sin(t * 13)} armR={ARM.belly} armL={armAt([[1.0, A.down], [1.5, A.point]], t)} />
    </>, roll: -6})],
  // 6. The game is baccarat. Pure luck. Pick a hand, and hope. (over your shoulder; two hands dealt; chips pushed)
  [at(67), at(78), CASINO_LIGHT, (t) => {
    const deal = (k) => clamp01((t - 0.3 - k * 0.35) / 0.35); const dst = [sp(0.45, 2.12), sp(0.75, 2.48), sp(0.53, 2.12), sp(0.83, 2.48)];
    return {cam: camAt([[0, [1.25, 0.55, 1.8], [0.65, 2.35, 0.6], 22], [4.0, [1.2, 0.7, 1.72], [0.65, 2.35, 0.6], 24]], t),
      scene: <><Salon t={t} /><CardShoe pos={SHOE} />
        {dst.map((d, k) => <Card key={k} pos={[lerpN(SHOE[0], d[0], deal(k)), lerpN(SHOE[1] - 0.15, d[1], deal(k)), d[2]]} rot={k * 3} flip={clamp01((t - 2.4 - (k % 2) * 0.2) / 0.3)} rank={['9', '3', 'K', '5'][k]} suit={['♥', '♠', '♦', '♣'][k]} />)}
        <ChipStack pos={[numAt([[2.4, 0.3], [3.0, 0.48]], t), numAt([[2.4, 1.72], [3.0, 2.05]], t), TZ]} n={10} col="#1d3f9e" />
        <Person look="c_star" face="calm" pos={[0.05, 1.2, 0]} rot={180} armR={armAt([[2.3, ARM.fold], [2.8, A.push]], t)} armL={ARM.fold} />
        <Person look="c_dealer" face="calm" pos={DEALER} rot={0} armR={armAt([[0.3, A.show], [0.7, A.push], [1.1, A.show], [1.5, A.push]], t)} armL={A.down} />
      </>};
  }],
  // 7. Your friend sits beside you. When a strong card shows, she tells the dealer in Chinese to turn it.
  [at(78), at(97), CASINO_LIGHT, (t) => ({
    cam: camAt([[0, [0.9, 2.4, 1.25], [0.95, 1.2, 1.0], 22], [4.4, [0.9, 2.28, 1.24], [0.95, 1.2, 1.0], 23]], t),
    scene: <><Salon t={t} /><Card pos={sp(0.95, 2.15)} flip={clamp01((t - 1.6) / 0.3)} rank="9" suit="♥" />
      <Person look="c_friend" face={t > 2.0 ? 'sly' : 'calm'} pos={FRIEND} rot={170} lean={numAt([[1.8, 0], [2.3, 18]], t)} armR={armAt([[1.8, A.down], [2.3, ARM.whisper]], t)} armL={A.hips} />
      <Person look="c_star" face="calm" pos={YOU} rot={190} armR={ARM.fold} armL={ARM.fold} />
      <Person look="c_dealer" face={t > 2.4 ? 'o' : 'calm'} pos={[2.15, 2.55, 0]} rot={-40} lean={numAt([[2.2, 0], [2.7, 12]], t)} turn={numAt([[2.2, 0], [2.6, -20]], t)} />
    </>})],
  // 8. "Just a little superstition," you smile.
  [at(97), at(103), CASINO_LIGHT, (t) => ({
    cam: camAt([[0, [0.35, 2.55, 1.3], [0.27, 1.2, 1.15], 26], [1.85, [0.33, 2.4, 1.28], [0.27, 1.2, 1.17], 28]], t),
    scene: <><Salon t={t} /><Cocktail pos={[0.12, 1.95, TZ]} col="#7ad8ff" /><ChipStack pos={[0.48, 2.0, TZ]} n={14} col="#c8202c" />
      <Person look="c_star" face={t > 0.35 ? 'smirk' : 'calm'} pos={YOU} rot={180} armR={armAt([[0, ARM.fold], [0.4, A.chin]], t)} armL={ARM.fold} tilt={numAt([[0, 0], [0.8, -10]], t)} turn={numAt([[0, 12], [0.9, -8]], t)} /></>})],
  // 9a. The dealer shrugs,
  [at(103), at(106), CASINO_LIGHT, (t) => ({
    cam: camAt([[0, [0.75, 1.45, 1.2], [0.75, 3.3, 1.05], 24], [0.9, [0.75, 1.6, 1.2], [0.75, 3.3, 1.05], 25]], t),
    scene: <><Salon t={t} /><Person look="c_dealer" face="shrug" pos={DEALER} rot={0} armR={armAt([[0, A.down], [0.35, A.shrug]], t)} armL={armAt([[0, A.down], [0.35, A.shrug]], t)} tilt={6} /></>})],
  // 9b. and turns it. (the card turns half a circle on the felt)
  [at(106), at(109), CASINO_LIGHT, (t) => {
    const r = 180 * ease(clamp01((t - 0.1) / 0.5));
    return {cam: camAt([[0, [0.95, 1.95, 1.0], [0.95, 2.2, TZ], 30], [0.8, [0.95, 1.98, 0.97], [0.95, 2.2, TZ], 32]], t),
      scene: <><Salon t={t} /><Card pos={sp(0.95, 2.2)} rot={r} flaw={1} /><Hand pos={[0.95 + 0.04 * Math.cos(d2r(r)), 2.24 + 0.03 * Math.sin(d2r(r)), TZ + 0.04]} dir={[0.1, 1, 0.25]} s={0.6} sleeve="#8c1a29" /></>};
  }],
  // 10. You never touch a single card.
  [at(109), at(115), CASINO_LIGHT, (t) => ({
    cam: camAt([[0, [0.28, 2.35, 1.05], [0.26, 1.35, 0.85], 26], [1.5, [0.28, 2.25, 1.03], [0.26, 1.35, 0.85], 27]], t),
    scene: <><Salon t={t} />{[0, 1, 2].map((k) => <Card key={k} pos={sp(numAt([[0, -0.4], [1.5, 1.0]], t) - k * 0.15, 1.7)} rot={90} />)}
      <Person look="c_star" face="smirk" pos={YOU} rot={180} armR={ARM.fold} armL={ARM.fold} /></>})],
  // 11. Game after game, your chips stack higher, and higher.
  [at(115), at(124), CASINO_LIGHT, (t) => ({
    cam: camAt([[0, [0.6, 2.75, 0.95], [0.6, 1.35, 0.9], 22], [3.0, [0.6, 3.05, 1.75], [0.6, 1.35, 0.8], 22]], t),
    scene: <><Salon t={t} /><ChipTower pos={[-0.25, 1.68, TZ]} rows={2} cols={4} h={Math.round(numAt([[0, 3], [2.8, 22]], t))} seed={4} />
      <ChipTower pos={[0.85, 1.68, TZ]} rows={2} cols={3} h={Math.round(numAt([[0, 2], [2.8, 18]], t))} seed={9} />
      <Person look="c_star" face="happy" pos={YOU} rot={180} armR={A.hips} armL={A.hips} />
      <Person look="c_friend" face="smile" pos={FRIEND} rot={175} armR={A.hips} armL={A.down} />
      <Person look="c_dealer" face={t > 1.5 ? 'o' : 'calm'} pos={[2.15, 2.9, 0]} rot={-120} /></>})],
  // 12. Until you walk out with almost ten million dollars. (a trolley of chips; the pit boss waves you off)
  [at(124), at(133), CASINO_LIGHT, (t) => {
    const p = numAt([[0, [-1.65, 2.7, 0]], [2.1, [-2.55, 4.0, 0]]], t);
    return {cam: camAt([[0, [-3.0, 5.15, 1.25], [-1.6, 2.4, 0.9], 22], [2.1, [-3.05, 5.2, 1.25], [-2.1, 3.3, 0.9], 22]], t),
      scene: <><Salon t={t} />
        <group position={add(p, [-0.22, 0.31, 0])} rotation={[0, 0, d2r(-55)]}><Inked geo={gc('trolley', () => new THREE.BoxGeometry(0.6, 0.4, 0.35))} mat={pm('trolley', '#c9a040')} position={[0, 0, 0.3]} t={0.008} /><ChipTower pos={[-0.25, -0.15, 0.48]} rows={2} cols={4} h={14} seed={3} /></group>
        <Person look="c_star" face="happy" pos={p} rot={-145} walk={t * 1.8} armR={A.push} armL={A.push} />   {/* faces the way he walks (toward the doors and the camera), hands on the trolley in front */}
        <Person look="c_boss" face="smug" pos={[-0.6, 1.3, 0]} rot={150} armR={ARM.wave} armL={A.down} side={6 * Math.sin(t * 8)} />
      </>};
  }],
  // 13. Then a London casino refuses to pay you, for the same trick. (the boss reads the paper; his face drops)
  [at(133), at(145), SECURITY_LIGHT, (t) => ({
    cam: camAt([[0, [0.0, 1.05, 1.15], [0.0, 2.4, 1.1], 24], [3.4, [0.0, 1.3, 1.12], [0.0, 2.4, 1.1], 26]], t),
    scene: <><SecurityRoom t={t} />
      <Person look="c_boss" face={t > 1.6 ? 'shock' : 'smug'} pos={[0, 2.4, 0]} rot={0} lean={t > 1.6 ? -8 : 0} side={t > 1.6 ? 2.5 * Math.sin(t * 30) : 0} armR={ARM.paper} armL={ARM.paper} propR={<group position={[-0.1, -0.08, -0.26]}><Newspaper /></group>} />
    </>, roll: 5})],
  // 14. So your casino pulls out its tapes. (slams a tape in; the monitors flicker on)
  [at(145), at(152), SECURITY_LIGHT, (t) => ({
    cam: camAt([[0, [0.25, 2.15, 1.6], [0.15, 3.7, 1.12], 22], [1.9, [0.25, 2.25, 1.58], [0.15, 3.7, 1.12], 23]], t),
    scene: <><SecurityRoom t={t} on={t > 0.3 ? 1 : 0} />
      <Person look="c_boss" face="angry" pos={[0.15, 3.72, 0]} rot={-30} lean={numAt([[0.2, 0], [0.5, 20]], t)} armR={armAt([[0.0, A.up], [0.25, ARM.slam]], t)} armL={A.down} />
    </>, shake: t > 0.25 && t < 0.45 ? 0.6 : 0})],
  // 15. You see, those purple cards have a tiny flaw. (a card back fills the frame)
  [at(152), at(161), MACRO_LIGHT, (t) => ({
    cam: camAt([[0, [0, -0.38, 1.42], [0, 0, 0], 26], [2.3, [0, -0.33, 1.24], [0, 0, 0], 26]], t),
    scene: <><MacroFelt /><Card pos={[0, 0, 0.003]} s={11} flaw={1} /></>, macro: 1})],
  // 16. On one edge, the pattern is cut a hair thinner. (push in to the thin edge; arrows)
  [at(161), at(171), MACRO_LIGHT, (t) => ({
    cam: camAt([[0, [0, -0.33, 1.24], [0, 0, 0], 26], [2.3, [0.24, -0.18, 0.66], [0.26, 0, 0], 26]], t),
    scene: <><MacroFelt /><Card pos={[0, 0, 0.003]} s={11} flaw={1} />
      {t > 0.5 && <Arrow pos={[0.36, -0.12, 0.02]} rot={90} col="#ffd23a" />}{t > 0.5 && <Arrow pos={[-0.38, -0.12, 0.02]} rot={-90} col="#9be7ff" s={0.8} />}</>, macro: 1,
    label: t > 0.6 ? [['THICK', '#9be7ff', 0.2, 0.3], ['THIN', '#ffd23a', 0.8, 0.3]] : null})],
  // 17. Turn a card around, and the thin edge faces the other way.
  [at(171), at(183), MACRO_LIGHT, (t) => {
    const r = 180 * ease(clamp01((t - 0.5) / 1.0));
    return {cam: camAt([[0, [0, -0.4, 1.5], [0, 0, 0], 26], [2.7, [0, -0.38, 1.45], [0, 0, 0], 26]], t),
      scene: <><MacroFelt /><group rotation={[0, 0, d2r(r)]}><Card pos={[0, 0, 0.003]} s={11} flaw={1} /><Arrow pos={[0.36, -0.12, 0.02]} rot={90} col="#ffd23a" /></group></>, macro: 1};
  }],
  // 18. The shuffling machine never turns them back.
  [at(183), at(190), CASINO_LIGHT, (t) => ({
    cam: camAt([[0, [0.15, 2.2, 1.05], [-0.25, 2.8, TZ + 0.1], 26], [2.0, [0.1, 2.25, 1.0], [-0.25, 2.8, TZ + 0.1], 28]], t),
    scene: <><Salon t={t} /><Shuffler pos={SHUF} t={t} />
      {[0, 1, 2, 3].map((k) => { const u = ((t * 1.2 + k / 4) % 1); return <group key={k}><Card pos={[-0.25, 2.62 - u * 0.4, TZ + 0.004 + k * 0.002]} rot={180} flaw={1} />
        <mesh position={[-0.25 - 0.031, 2.62 - u * 0.4, TZ + 0.006 + k * 0.002]} material={bright('edgeglow', '#ffd23a')}><boxGeometry args={[0.006, 0.09, 0.002]} /></mesh></group>; })}</>})],
  // 19a. So every strong card was marked, (playback on the security monitor: the dealer turning cards)
  [at(190), at(197), CASINO_LIGHT, (t) => ({
    cam: camAt([[0, [0.75, 1.55, 1.35], [0.75, 3.0, 0.9], 24], [1.6, [0.75, 1.7, 1.3], [0.75, 3.0, 0.9], 25]], t),
    scene: <><Salon t={t} /><Card pos={sp(0.85, 2.3)} rot={180 * ease(clamp01((t - 0.3) / 0.5))} flaw={1} />
      <Person look="c_dealer" face="calm" pos={DEALER} rot={0} lean={14} armR={A.push} armL={A.down} /></>, crt: 1})],
  // 19b. by the casino's own dealer. (the boss, shocked)
  [at(197), at(201), SECURITY_LIGHT, (t) => ({
    cam: camAt([[0, [0.0, 1.6, 1.25], [0.0, 2.4, 1.2], 26], [1.4, [0.0, 1.75, 1.25], [0.0, 2.4, 1.22], 28]], t),
    scene: <><SecurityRoom t={t} /><Person look="c_boss" face="shock" pos={[0, 2.4, 0]} rot={0} armR={armAt([[0, A.down], [0.3, A.up]], t)} armL={armAt([[0, A.down], [0.3, A.up]], t)} lean={numAt([[0, 0], [0.3, -12]], t)} side={2 * Math.sin(t * 26)} /></>, roll: -8})],
  // 20a. The judge says it isn't fraud, but you broke the rules.
  [at(201), at(212), COURT_LIGHT, (t) => ({
    cam: camAt([[0, [0.0, 2.3, 1.42], [0.0, 4.0, 1.62], 24], [2.7, [0.0, 2.45, 1.42], [0.0, 4.0, 1.62], 25]], t),
    scene: <><Court /><Person look="c_judge" face="stern" pos={[0, 4.0, 0.75]} rot={0} armR={armAt([[1.6, A.up], [2.0, ARM.slam]], t)} armL={A.down} />
      <Gavel pos={[0.32, 3.5, 1.32]} a={numAt([[1.6, -40], [2.0, 0]], t)} /></>, shake: t > 1.95 && t < 2.15 ? 0.4 : 0})],
  // 20b. Give it all back. (you hand the briefcase back)
  [at(212), at(216), COURT_LIGHT, (t) => ({
    cam: camAt([[0, [0.5, 1.68, 1.28], [0.48, 0.75, 1.0], 22], [1.0, [0.5, 1.62, 1.27], [0.48, 0.75, 1.0], 23]], t),
    scene: <><Court /><Briefcase pos={[numAt([[0, 0.45], [0.6, 0.05]], t), 1.2, 0.52]} />
      <Person look="c_star" face="shock" pos={[0.5, 0.75, 0]} rot={175} armR={armAt([[0, ARM.give], [0.7, A.shrug]], t)} armL={armAt([[0, ARM.give], [0.7, A.shrug]], t)} /></>, roll: 6})],
  // 21. The casino sues the company that made the cards. (the boss slams a carton of purple cards down)
  [at(216), at(225), COURT_LIGHT, (t) => ({
    cam: camAt([[0, [0.45, 1.75, 1.5], [0.25, 0.65, 1.1], 22], [2.2, [0.45, 1.68, 1.48], [0.25, 0.65, 1.1], 23]], t),
    scene: <><Court /><CardCarton pos={[0.95, 1.1, numAt([[0, 1.05], [0.7, 0.52]], t)]} />
      <Person look="c_boss" face="angry" pos={[0.2, 0.65, 0]} rot={170} lean={numAt([[0.5, 0], [0.75, 16]], t)} armR={armAt([[0, A.up], [0.7, ARM.slam]], t)} armL={armAt([[0, A.up], [0.7, ARM.slam]], t)} /></>,
    shake: t > 0.68 && t < 0.88 ? 0.5 : 0})],
  // 22. The judge says the most it can get is twenty-seven dollars. (a receipt slides across the bench)
  [at(225), at(236), COURT_LIGHT, (t) => ({
    cam: camAt([[0, [0.0, 2.1, 1.8], [0.0, 3.45, 1.6], 24], [2.3, [0.0, 2.25, 1.75], [0.0, 3.3, 1.55], 26]], t),
    scene: <><Court /><Person look="c_judge" face="stern" pos={[0, 4.0, 0.75]} rot={0} armR={A.push} armL={A.down} />
      <Receipt pos={[0.05, numAt([[0.2, 3.45], [1.0, 2.85]], t), 1.33]} /></>})],
  // 23. The price of the cards. (the boss holds one deck and the $27 receipt; his face falls)
  [at(236), CASINO_END, COURT_LIGHT, (t) => ({
    cam: camAt([[0, [0.3, -1.05, 1.2], [0.3, 0.4, 0.95], 24], [2.1, [0.3, -0.8, 1.18], [0.3, 0.4, 0.98], 26]], t),
    scene: <><Court /><Person look="c_boss" face="sad" pos={[0.3, 0.4, 0]} rot={0} lean={numAt([[0.3, 0], [1.2, 10]], t)} tilt={numAt([[0.3, 0], [1.2, 12]], t)}
      armR={A.show} armL={A.show}
      propR={<group position={[0, -0.04, 0.02]}>{[0, 1, 2].map((k) => <Card key={k} pos={[0, 0, k * 0.004]} rot={0} s={1.5} tilt={70} />)}</group>}
      propL={<Paper pos={[0, -0.04, 0.05]} rot={[75, 0, 0]} w={0.16} h={0.2} txt={['RECEIPT', '', 'TOTAL', '$27.00']} />} /></>})],
];
function lerpN(a, b, u) { return a + (b - a) * u; }
// shot starts as literals, for the video-logic-check tools
const STARTS = [0, 1.7, 2.6, 3.574, 6.842, 8.159, 9.099, 10.604, 11.482, 12.485, 14.554, 19.178, 22.814, 27.242, 29.092, 29.938, 30.722, 32.603, 35.299, 37.932, 41.067, 42.885, 45.268, 47.65, 50.221, 52.29, 53.951, 55.433, 58.129, 59.195, 61.389, 64.085];
export const CASINO_SHOT_STARTS = STARTS;

// ------------------------------------------------------------------ captions: 1-2 words, white, very bold, thick outline
const CHUNKS = (() => {
  const out = []; let cur = [];
  W.forEach((w, i) => {
    cur.push(w); const end = /[.,?!:;]["']?$/.test(w.w) || i === W.length - 1;
    if (cur.length === 2 || end) { out.push({t: cur[0].t, end: cur[cur.length - 1].end + 0.15, text: cur.map((x) => x.w).join(' ')}); cur = []; }
  });
  return out.map((c, i) => ({...c, end: Math.min(c.end, out[i + 1] ? out[i + 1].t : CASINO_END)}));
})();
const Caption = ({t}) => {
  const c = CHUNKS.find((x) => t >= x.t && t < x.end);
  if (!c) return null;
  return <div style={{position: 'absolute', left: 0, right: 0, top: 1320, textAlign: 'center', fontFamily: 'Arial Black, Arial', fontWeight: 900, fontSize: 96,
    color: 'white', WebkitTextStroke: '18px #111', paintOrder: 'stroke fill', letterSpacing: 1}}>{c.text.replace(/[.,:;]$/, '').replace(/^"|"$/g, '')}</div>;
};

export const ShortCasino = ({still = null}) => {
  const f = useCurrentFrame(); const {width, height} = useVideoConfig();
  const T = still ?? f / 30;
  const shot = S.find((s) => T >= s[0] && T < s[1]) || S[S.length - 1];
  const t = T - shot[0];
  const r = shot[3](t, T);
  setLight(shot[2]);
  const sh = r.shake || 0;
  const cam = sh ? {...r.cam, pos: r.cam.pos.map((v, i) => v + sh * 0.04 * Math.sin(T * (37 + i * 11)))} : r.cam;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <ThreeCanvas width={width} height={height} gl={{antialias: true}} dpr={1} shadows>
        <CameraRig9 pos={cam.pos} target={cam.target} lens={cam.lens} roll={r.roll || 0} />
        <color attach="background" args={[r.macro ? '#2a6a44' : '#3a2230']} />
        <group rotation={[-Math.PI / 2, 0, 0]}><ShadowRig at={r.cam.target} dir={shot[2].dir} size={6} opacity={0.4} />{r.scene}</group>
        <EffectComposer multisampling={4}>
          <N8AO aoRadius={0.5} distanceFalloff={0.6} intensity={1.5} color="#2a1a30" halfRes={false} />
          <InkEdges px={2.6} />
          <Bloom intensity={0.8} luminanceThreshold={0.78} mipmapBlur />
          <BrightnessContrast brightness={0.06} contrast={0.06} />
          <HueSaturation saturation={-0.08} />
          <Vignette darkness={0.28} offset={0.36} />
        </EffectComposer>
      </ThreeCanvas>
      {r.crt ? <AbsoluteFill style={{background: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.28) 0px, rgba(0,0,0,0.28) 3px, transparent 3px, transparent 7px)', mixBlendMode: 'multiply'}} /> : null}
      {r.crt ? <AbsoluteFill style={{background: 'rgba(70,140,255,0.22)', mixBlendMode: 'screen'}} /> : null}
      {r.crt ? <div style={{position: 'absolute', left: 70, top: 110, fontFamily: 'Courier New, monospace', fontWeight: 900, fontSize: 64, color: '#e8f4ff', textShadow: '0 0 12px #8fd0ff'}}>◀◀ PLAYBACK<br />SALON CAM 2</div> : null}
      {r.label ? r.label.map(([txt, col, x, y], i) => <div key={i} style={{position: 'absolute', left: `${x * 100}%`, top: `${y * 100}%`, transform: 'translate(-50%, -50%)', fontFamily: 'Arial Black, Arial', fontWeight: 900, fontSize: 84, color: col, WebkitTextStroke: '14px #111', paintOrder: 'stroke fill'}}>{txt}</div>) : null}
      <Caption t={T} />
      {still === null && <Audio src={staticFile('ep11/narration_v1.mp3')} />}
    </AbsoluteFill>
  );
};
