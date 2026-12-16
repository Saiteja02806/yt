// Episode 11 Short, TELUGU version: user's own voice (sai), script v8, new Ricks cast with role traits. Built from ShortCasino.tsx by build_te.py.
// @ts-nocheck
// Episode 11 Short (Hidden Hands): "the same deck of cards" (the casino edge-sorting case, told to "you").
// Script v4 (episode-11-casino/script-v4.md), Mike voiced the Ricks way (narration_v1, 65.0 s).
// Shot plan: episode-11-casino/shot-plan.md. Sets: casinosets11.tsx. Blender coords inside the rotated root.
import * as THREE from 'three';
import React, {useMemo} from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {EffectComposer, Bloom, Vignette, N8AO, BrightnessContrast, HueSaturation} from '@react-three/postprocessing';
import {inkBasic, ease, setLight, InkEdges, Inked, cylZ} from '../three/oilkit';
import {LOOKS9, ARMS9 as A, armAt, numAt, CameraRig9, pm} from '../three/oilkit9';
import {PersonTe as Person} from './PersonTe';
import {preloadCast} from '../robots/RobotsKit';
import {setRicksLight} from '../three/RicksThreeKit';
import {ShadowRig, d2r, gc, canvasTex, bright} from '../three/lightsets10';
import {Cocktail, CASINO_LIGHT, SECURITY_LIGHT, COURT_LIGHT, TABLE, TZ, Salon, SecurityRoom, Court, Card, ChipStack, ChipTower, Briefcase,
  CardShoe, Shuffler, Paper, Gavel, CardCarton, cardBackTex, SIGN_TEXT} from '../three/casinosets11';
import WORDS from './words_te.json';

export const CASINO_END = 63.4;
export const CASINO_TE_FRAMES = Math.round(CASINO_END * 30);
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
const Receipt = ({pos, rot = 0}) => <Paper pos={pos} rot={[0, 0, rot]} w={0.2} h={0.26} txt={['బిల్లు', '', 'కార్డులు', '1 బాక్స్', '', 'మొత్తం ₹2,000']} />;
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


const HandTe = ({pos, dir = [0, -1, 0.3], s = 1}) => {
  const n = Math.hypot(...dir); const d = dir.map((v) => v / n);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(...d));
  return (<group position={pos} scale={[s, s, s]}>
    <mesh material={inkBasic}><sphereGeometry args={[0.04, 16, 12]} /></mesh>
    <group quaternion={q}><mesh material={inkBasic} position={[0, 0, 0.16]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.013, 0.013, 0.3, 10]} /></mesh></group>
  </group>);
};
Object.assign(SIGN_TEXT, {'PRIVATE SALON': 'ప్రైవేట్ రూమ్', 'CASHIER': 'క్యాషియర్', 'COURT': 'కోర్టు'});
// old light (Z-up dir) -> Ricks character light (Y-up)
const L = (d) => ({dir: [d.dir[0], d.dir[2], -d.dir[1]], key: d.key, keyI: d.keyI * 0.85, amb: d.amb, ambI: d.ambI * 0.6});

const S = [
  // L1 కార్డు ముట్టుకోకుండానే… (cards slide past his folded hands)
  [0.0, 1.45, CASINO_LIGHT, (t) => ({
    cam: camAt([[0, [0.3, 2.75, 1.15], [0.26, 1.3, 0.82], 24], [1.45, [0.3, 2.6, 1.12], [0.26, 1.3, 0.8], 25]], t),
    scene: <><Salon t={t} />{[0, 1, 2].map((k) => <Card key={k} pos={sp(numAt([[0, -0.4], [1.45, 1.0]], t) - k * 0.15, 2.0)} rot={90} />)}
      <Person look="c_star" face="smirk" pos={YOU} rot={180} armR={ARM.fold} armL={ARM.fold} /></>})],
  // L1 …ఎనభై కోట్లు గెలిచాడు. (chip towers shoot up)
  [1.45, 2.8, CASINO_LIGHT, (t) => ({
    cam: camAt([[0, [0.6, 2.75, 0.95], [0.6, 1.35, 0.9], 22], [1.35, [0.6, 3.05, 1.6], [0.6, 1.35, 0.82], 22]], t),
    scene: <><Salon t={t} /><ChipTower pos={[-0.25, 1.68, TZ]} rows={2} cols={4} h={Math.round(numAt([[0, 3], [1.2, 22]], t))} seed={4} />
      <ChipTower pos={[0.85, 1.68, TZ]} rows={2} cols={3} h={Math.round(numAt([[0, 2], [1.2, 18]], t))} seed={9} />
      <Person look="c_star" face="happy" pos={YOU} rot={180} armR={A.hips} armL={A.hips} /></>})],
  // L2 అతనికి సాయం చేసింది… (the dealer leans over the felt and turns a card)
  [2.8, 4.3, CASINO_LIGHT, (t) => {
    const r = 180 * ease(clamp01((t - 0.35) / 0.6));
    return {cam: camAt([[0, [0.98, 2.15, 1.08], [0.76, 3.05, 0.8], 28], [1.50, [0.96, 2.25, 1.04], [0.76, 3.05, 0.8], 30]], t),
      scene: <><Salon t={t} /><Card pos={sp(0.76, 2.8)} rot={r} flaw={1} s={1.3} />
        <Person look="c_dealer" face="calm" pos={DEALER} rot={0} noFan lean={numAt([[0, 8], [0.35, 20]], t)} tilt={12} armR={ARM.give} armL={ARM.give} /></>};
  }],
  // L2 …ఆ కాసినోలో కార్డులు పంచే డీలరే. (the dealer, cards in hand, bows)
  [4.3, 6.45, CASINO_LIGHT, (t) => ({
    cam: camAt([[0, [0.75, 1.25, 1.25], [0.75, 3.3, 1.05], 24], [2.15, [0.75, 1.55, 1.2], [0.75, 3.3, 1.05], 26]], t),
    scene: <><Salon t={t} /><CardShoe pos={SHOE} />
      <Person look="c_dealer" face={t > 1.2 ? 'happy' : 'calm'} pos={DEALER} rot={0} lean={numAt([[0.6, 0], [1.0, 10], [1.7, 10], [2.1, 0]], t)} armR={ARM.bow} armL={A.down} /></>})],
  // L3 ఆడే ముందు ఒక్కటే కండిషన్ పెట్టాడు. (he walks in with the case)
  [6.45, 8.45, CASINO_LIGHT, (t) => {
    const p = numAt([[0, [-2.9, 4.6, 0]], [2.0, [-2.25, 2.8, 0]]], t);
    return {cam: {pos: add(p, [0.3, -1.35, 0.62]), target: add(p, [0, 0.1, 0.78]), lens: 24}, roll: 4,
      scene: <><Salon t={t} /><Person look="c_star" face="smirk" pos={p} rot={20} walk={t * 2.1} armR={ARM.carry} armL={t % 0.95 < 0.48 ? A.hips : A.down} propR={<group position={[0, 0, 0.12]}><CaseHeld /></group>} /></>};
  }],
  // L3 "ప్రతి ఆటకీ… ఇవే కార్డులు." (the same deck goes back in the shoe, again and again)
  [8.45, 10.45, CASINO_LIGHT, (t) => {
    const fan = ease(clamp01(t / 0.6));
    return {cam: camAt([[0, [0.6, 1.72, 1.2], [0.6, 2.25, TZ], 26], [2.0, [0.6, 1.85, 1.08], [0.6, 2.25, TZ], 30]], t),
      scene: <><Salon t={t} />{Array.from({length: 9}).map((_, k) => <Card key={k} pos={[0.6 + (k - 4) * 0.035 * fan, 2.25, TZ + 0.004 + k * 0.0012]} rot={(k - 4) * 9 * fan} />)}
        </>};
  }],
  // L4 కాసినో నవ్వింది. "ఎవరు ఆడినా… చివరికి గెలిచేది మేమే." (the pit boss laughs)
  [10.45, 14.25, CASINO_LIGHT, (t) => ({
    cam: camAt([[0, [1.55, -0.45, 0.62], [1.5, 1.05, 1.15], 22], [3.8, [1.55, -0.2, 0.66], [1.5, 1.05, 1.15], 23]], t),
    scene: <><Salon t={t} /><Person look="c_boss" face="laugh" pos={[1.5, 1.05, 0]} rot={8} lean={-7 + 3 * Math.sin(t * 9)} side={4 * Math.sin(t * 13)} armR={ARM.belly} armL={armAt([[1.8, A.down], [2.3, A.point]], t)} /></>, roll: -6})],
  // L5 ఆట మొదలైంది. అతని పక్కన ఒక ఫ్రెండ్. (cards dealt; his friend beside him)
  [14.25, 16.9, CASINO_LIGHT, (t) => {
    const deal = (k) => clamp01((t - 0.2 - k * 0.3) / 0.3); const dst = [sp(0.45, 2.12), sp(0.75, 2.48), sp(0.53, 2.12), sp(0.83, 2.48)];
    const front = t > 1.1;
    return {cam: front ? camAt([[1.1, [0.6, 2.8, 1.0], [0.6, 1.25, 0.95], 24], [2.65, [0.62, 2.65, 1.0], [0.6, 1.25, 0.95], 25]], t) : camAt([[0, [1.25, 0.55, 1.8], [0.65, 2.35, 0.6], 22], [1.1, [1.3, 0.6, 1.76], [0.7, 2.3, 0.6], 22]], t),
      scene: <><Salon t={t} /><CardShoe pos={SHOE} />
        {dst.map((d, k) => <Card key={k} pos={[lerpN(SHOE[0], d[0], deal(k)), lerpN(SHOE[1] - 0.15, d[1], deal(k)), d[2]]} rot={k * 3} />)}
        <Person look="c_star" face="calm" pos={[0.05, 1.2, 0]} rot={180} armR={ARM.fold} armL={ARM.fold} />
        {front && <Person look="c_friend" face={t > 1.6 ? 'smile' : 'calm'} pos={FRIEND} rot={175} armR={armAt([[1.4, A.down], [1.8, ARM.wave]], t)} armL={A.hips} turn={numAt([[1.3, 0], [1.8, 20]], t)} />}
        {!front && <Person look="c_dealer" face="calm" pos={DEALER} rot={0} armR={armAt([[0.2, A.show], [0.5, A.push], [0.8, A.show], [1.1, A.push]], t)} armL={A.down} />}</>};
  }],
  // L6 కలిసొచ్చే కార్డు వచ్చిన ప్రతిసారీ… ఆమె డీలర్‌తో అనేది. (a strong card shows; she leans to the dealer)
  [16.9, 20.6, CASINO_LIGHT, (t) => ({
    cam: camAt([[0, [0.9, 2.4, 1.25], [0.95, 1.2, 1.0], 22], [3.7, [0.9, 2.28, 1.24], [0.95, 1.2, 1.0], 23]], t),
    scene: <><Salon t={t} /><Card pos={sp(0.95, 2.15)} flip={clamp01((t - 1.3) / 0.3)} rank="9" suit="♥" />
      <Person look="c_friend" face={t > 2.7 ? 'sly' : 'calm'} pos={FRIEND} rot={170} lean={numAt([[2.6, 0], [3.1, 16]], t)} armR={armAt([[2.6, A.down], [3.1, ARM.whisper]], t)} armL={A.hips} />
      <Person look="c_star" face="calm" pos={YOU} rot={190} armR={ARM.fold} armL={ARM.fold} />
      <Person look="c_dealer" face={t > 3.2 ? 'o' : 'calm'} pos={[2.15, 2.55, 0]} rot={-40} lean={numAt([[3.0, 0], [3.4, 10]], t)} turn={numAt([[3.0, 0], [3.4, -20]], t)} /></>})],
  // L7 "ఈ కార్డుని ఇటు తిప్పండి. అదృష్టం కోసం." (close on the friend, pointing at the card)
  [20.6, 22.9, CASINO_LIGHT, (t) => ({
    cam: camAt([[0, [1.15, 2.45, 1.28], [1.05, 1.2, 1.1], 26], [2.3, [1.12, 2.3, 1.26], [1.05, 1.2, 1.12], 28]], t),
    scene: <><Salon t={t} /><Card pos={sp(0.95, 2.15)} flip={1} rank="9" suit="♥" />
      <Person look="c_friend" face={t > 1.2 ? 'smile' : 'sly'} pos={FRIEND} rot={175} lean={8} tilt={numAt([[0, 0], [0.8, -8]], t)} armR={armAt([[0.2, A.down], [0.6, A.point_fwd]], t)} armL={A.hips} /></>})],
  // L8 డీలర్ నవ్వుతూ… (the dealer smiles and shrugs)
  [22.9, 23.7, CASINO_LIGHT, (t) => ({
    cam: camAt([[0, [0.75, 1.45, 1.2], [0.75, 3.3, 1.05], 24], [0.8, [0.75, 1.6, 1.2], [0.75, 3.3, 1.05], 25]], t),
    scene: <><Salon t={t} /><Person look="c_dealer" face="happy" pos={DEALER} rot={0} armR={armAt([[0, A.down], [0.35, A.shrug]], t)} armL={armAt([[0, A.down], [0.35, A.shrug]], t)} tilt={6} /></>})],
  // L8 …తిప్పేవాడు. (the dealer turns the card half a circle on the felt, still face down)
  [23.7, 24.55, CASINO_LIGHT, (t) => {
    const r = 180 * ease(clamp01((t - 0.05) / 0.55));
    return {cam: camAt([[0, [0.98, 2.15, 1.08], [0.76, 3.05, 0.8], 28], [0.85, [0.96, 2.25, 1.04], [0.76, 3.05, 0.8], 30]], t),
      scene: <><Salon t={t} /><Card pos={sp(0.76, 2.8)} rot={r} flaw={1} s={1.3} />
        <Person look="c_dealer" face="calm" pos={DEALER} rot={0} noFan lean={numAt([[0, 8], [0.05, 20]], t)} tilt={12} armR={ARM.give} armL={ARM.give} /></>};
  }],
  // L8 ఆట అయ్యాక కార్డులన్నీ కలిపే మెషిన్‌లో వేసేవాడు. (the shuffling machine)
  [24.55, 27.5, CASINO_LIGHT, (t) => ({
    cam: camAt([[0, [0.45, 2.05, 1.12], [-0.25, 2.8, TZ + 0.12], 28], [2.95, [-0.05, 2.3, 0.92], [-0.25, 2.8, TZ + 0.1], 32]], t),
    scene: <><Salon t={t} /><Shuffler pos={SHUF} t={t} />
      {[0, 1, 2].map((k) => { const u = ((t * 1.6 + k / 3) % 1); return <Card key={k} pos={[-0.25, 2.8 - 0.1 - u * 0.25, TZ + 0.08 * (1 - u)]} rot={0} />; })}</>})],
  // L9 మరి అన్నీ కలిసిపోయాక… ఎలా గుర్తుపట్టాడు? (the star, hand on chin, smirking)
  [27.5, 30.6, CASINO_LIGHT, (t) => ({
    cam: camAt([[0, [0.35, 2.55, 1.3], [0.27, 1.2, 1.15], 26], [3.1, [0.33, 2.35, 1.28], [0.27, 1.2, 1.17], 29]], t),
    scene: <><Salon t={t} /><Cocktail pos={[0.12, 1.95, TZ]} col="#7ad8ff" /><ChipStack pos={[0.48, 2.0, TZ]} n={14} col="#c8202c" />
      <Person look="c_star" face={t > 0.5 ? 'smirk' : 'calm'} pos={YOU} rot={180} armR={armAt([[0, ARM.fold], [0.5, A.chin]], t)} armL={ARM.fold} tilt={numAt([[0, 0], [0.9, -10]], t)} turn={numAt([[0, 12], [1.0, -8]], t)} /></>})],
  // L10 కార్డు వెనక చూడండి. (a card back fills the frame)
  [30.6, 31.85, MACRO_LIGHT, (t) => ({
    cam: camAt([[0, [0, -0.38, 1.42], [0, 0, 0], 26], [1.25, [0, -0.35, 1.3], [0, 0, 0], 26]], t),
    scene: <><MacroFelt /><Card pos={[0, 0, 0.003]} s={11} flaw={1} /></>, macro: 1})],
  // L10 ఒక అంచున డిజైన్ కాస్త కట్ అయింది. (push in to the cut edge; arrow)
  [31.85, 34.28, MACRO_LIGHT, (t) => ({
    cam: camAt([[0, [0, -0.35, 1.3], [0, 0, 0], 26], [2.0, [0.24, -0.18, 0.66], [0.26, 0, 0], 26]], t),
    scene: <><MacroFelt /><Card pos={[0, 0, 0.003]} s={11} flaw={1} />{t > 1.55 && <Arrow pos={[0.36, -0.12, 0.02]} rot={90} col="#ffd23a" />}</>, macro: 1})],
  // L11 తిప్పిన కార్డుకి… ఆ కట్ అవతలి వైపు ఉంటుంది. (row of 5 cards, cut marked on the right; the dealer's card turns and its cut lands on the LEFT, lit yellow)
  [34.28, 37.15, MACRO_LIGHT, (t) => {
    const r = 180 * ease(clamp01((t - 0.55) / 1.05)); const S4 = 5.2; const lit = r > 160;
    return {cam: camAt([[0, [0, -0.5, 1.55], [0, 0, 0], 30], [1.7, [0, -0.48, 1.5], [0, 0, 0], 30], [2.6, [-0.12, -0.32, 0.82], [-0.15, 0, 0], 32]], t),
      scene: <><MacroFelt />{[-1, 0, 1].map((k) => {
        const turned = k === 0;
        return <group key={k} position={[k * 0.38, 0, 0]} rotation={[0, 0, d2r(turned ? r : 0)]}><Card pos={[0, 0, 0.003]} s={S4} flaw={1} />
          <mesh position={[0.031 * S4 + 0.022, 0, 0.016]} material={bright(turned && lit ? 'cutY' : 'cutW', turned && lit ? '#ffd23a' : '#5c6676')}><boxGeometry args={[0.04, 0.08 * S4, 0.003]} /></mesh></group>;
      })}
      {lit && <Arrow pos={[-0.031 * S4 - 0.08, 0, 0.03]} rot={-90} col="#ffd23a" s={1.0} />}</>, macro: 1};
  }],
  // L12 మెషిన్ కార్డుల వరుస మారుస్తుంది. కానీ కార్డుని తిప్పదు. (cards out of the shuffler, the cut edges still glowing on one side)
  [37.15, 40.7, CASINO_LIGHT, (t) => ({
    cam: camAt([[0, [-0.18, 2.22, 1.02], [-0.25, 2.48, TZ], 34], [3.55, [-0.22, 2.32, 0.84], [-0.25, 2.48, TZ], 38]], t),
    scene: <><Salon t={t} /><Shuffler pos={SHUF} t={t} />
      {[0, 1, 2, 3].map((k) => { const u = ((t * 1.2 + k / 4) % 1); const turned = k % 2 === 0; const y = 2.62 - u * 0.4;
        return <group key={k}><Card pos={[-0.25, y, TZ + 0.004 + k * 0.002]} rot={turned ? 180 : 0} flaw={1} />
        <mesh position={[-0.25 + (turned ? -0.03 : 0.03), y, TZ + 0.016 + k * 0.002]} material={bright(turned ? 'edgeglow' : 'cutW', turned ? '#ffd23a' : '#5c6676')}><boxGeometry args={[0.012, 0.1, 0.003]} /></mesh></group>; })}</>})],
  // L13 అంటే కార్డు బోర్లా ఉన్నా… (face-down cards, the cut edges glowing; he pushes his chips)
  [40.7, 43.0, CASINO_LIGHT, (t) => {
    const dst = [sp(0.45, 2.12), sp(0.75, 2.48), sp(0.53, 2.12), sp(0.83, 2.48)];
    return {cam: camAt([[0, [0.6, 1.62, 1.15], [0.6, 2.28, TZ], 26], [2.3, [0.58, 1.75, 1.05], [0.6, 2.28, TZ], 28]], t),
      scene: <><Salon t={t} /><CardShoe pos={SHOE} />
        {dst.map((d, k) => { const turned = k % 2 === 0; return <group key={k}><Card pos={d} rot={turned ? 180 : 0} flaw={1} />
          <mesh position={[d[0] + (turned ? -0.03 : 0.03), d[1], d[2] + 0.014]} material={bright(turned ? 'edgeglow' : 'cutW', turned ? '#ffd23a' : '#5c6676')}><boxGeometry args={[0.012, 0.1, 0.003]} /></mesh></group>; })}
        {t > 0.7 && <Card pos={[dst[0][0], dst[0][1], dst[0][2] + 0.09 + 0.01 * Math.sin(t * 6)]} flip={1} rank="9" suit="♥" s={1.25} />}
        <ChipStack pos={[numAt([[1.4, 0.3], [2.0, 0.48]], t), numAt([[1.4, 1.72], [2.0, 2.05]], t), TZ]} n={10} col="#1d3f9e" />
        <Person look="c_star" face="smirk" pos={[0.05, 1.2, 0]} rot={180} armR={armAt([[1.3, ARM.fold], [1.8, A.push]], t)} armL={ARM.fold} />
        <Person look="c_dealer" face="calm" pos={DEALER} rot={0} armR={A.show} armL={A.down} /></>};
  }],
  // L13 …కలిసొచ్చేదో కాదో అతనికి తెలుసు. (his chips stack higher and higher)
  [43.0, 45.4, CASINO_LIGHT, (t) => ({
    cam: camAt([[0, [0.6, 2.75, 0.95], [0.6, 1.35, 0.9], 22], [2.4, [0.6, 3.05, 1.7], [0.6, 1.35, 0.8], 22]], t),
    scene: <><Salon t={t} /><ChipTower pos={[-0.25, 1.68, TZ]} rows={2} cols={4} h={Math.round(numAt([[0, 3], [2.2, 22]], t))} seed={4} />
      <ChipTower pos={[0.85, 1.68, TZ]} rows={2} cols={3} h={Math.round(numAt([[0, 2], [2.2, 18]], t))} seed={9} />
      <Person look="c_star" face="happy" pos={YOU} rot={180} armR={A.hips} armL={A.hips} />
      <Person look="c_friend" face="smile" pos={FRIEND} rot={175} armR={A.hips} armL={A.down} />
      <Person look="c_dealer" face={t > 1.2 ? 'o' : 'calm'} pos={[2.15, 2.9, 0]} rot={-120} /></>})],
  // L14 కాసినో తన కార్డుల మీద… (security replay: the dealer turning cards)
  [45.4, 47.1, CASINO_LIGHT, (t) => ({
    cam: camAt([[0, [0.75, 1.55, 1.35], [0.75, 3.0, 0.9], 24], [1.7, [0.75, 1.7, 1.3], [0.75, 3.0, 0.9], 25]], t),
    scene: <><Salon t={t} /><Card pos={sp(0.85, 2.3)} rot={180 * ease(clamp01((t - 0.3) / 0.5))} flaw={1} />
      <Person look="c_dealer" face="calm" pos={DEALER} rot={0} lean={10} armR={A.push} armL={A.down} /></>, crt: 1})],
  // L14 …తానే గుర్తు పెట్టింది. (the pit boss, shocked)
  [47.1, 48.3, SECURITY_LIGHT, (t) => ({
    cam: camAt([[0, [0.0, 1.6, 1.25], [0.0, 2.4, 1.2], 26], [1.2, [0.0, 1.75, 1.25], [0.0, 2.4, 1.22], 28]], t),
    scene: <><SecurityRoom t={t} /><Person look="c_boss" face="shock" pos={[0, 2.4, 0]} rot={0} armR={armAt([[0, A.down], [0.3, A.up]], t)} armL={armAt([[0, A.down], [0.3, A.up]], t)} lean={numAt([[0, 0], [0.3, -10]], t)} side={2 * Math.sin(t * 26)} /></>, roll: -8})],
  // L15 ఇది మోసమా… తెలివా? (the star, behind his shades, smug)
  [48.3, 50.0, CASINO_LIGHT, (t) => ({
    cam: camAt([[0, [0.3, 2.3, 1.28], [0.27, 1.2, 1.17], 28], [1.7, [0.3, 2.15, 1.27], [0.27, 1.2, 1.18], 31]], t),
    scene: <><Salon t={t} /><ChipStack pos={[0.48, 2.0, TZ]} n={18} col="#c8202c" />
      <Person look="c_star" face="smug" pos={YOU} rot={180} armR={A.chin} armL={ARM.fold} tilt={numAt([[0, 0], [0.8, 8]], t)} turn={numAt([[0, -10], [1.2, 10]], t)} /></>})],
  // L16 కోర్టు చెప్పింది. మోసం కాదు… కానీ రూల్స్ బ్రేక్ చేశాడు. (the judge; gavel down on "బ్రేక్")
  [50.0, 53.85, COURT_LIGHT, (t) => ({
    cam: camAt([[0, [0.0, 2.85, 1.5], [0.0, 4.0, 1.58], 26], [3.85, [0.0, 3.15, 1.5], [0.0, 4.0, 1.58], 28]], t),
    scene: <><Court /><Person look="c_judge" face="stern" pos={[0, 4.0, 0.75]} rot={0} armR={armAt([[2.4, A.up], [2.85, ARM.slam]], t)} armL={A.down} />
      <Gavel pos={[0.32, 3.5, 1.32]} a={numAt([[2.4, -40], [2.85, 0]], t)} /></>, shake: t > 2.85 && t < 3.05 ? 0.4 : 0})],
  // L16 డబ్బంతా తిరిగివ్వాలి. (he hands the case back)
  [53.85, 55.15, COURT_LIGHT, (t) => ({
    cam: camAt([[0, [0.5, 1.68, 1.28], [0.48, 0.75, 1.0], 22], [1.3, [0.5, 1.62, 1.27], [0.48, 0.75, 1.0], 23]], t),
    scene: <><Court /><Briefcase pos={[numAt([[0, 0.45], [0.6, 0.05]], t), 1.2, 0.52]} />
      <Person look="c_star" face="shock" pos={[0.5, 0.75, 0]} rot={175} armR={armAt([[0, ARM.give], [0.7, A.shrug]], t)} armL={armAt([[0, ARM.give], [0.7, A.shrug]], t)} /></>, roll: 6})],
  // L17 కార్డులు తయారు చేసిన కంపెనీ మీద కూడా కాసినో కేసు వేసింది. (the pit boss slams a carton of the cards down)
  [55.15, 58.4, COURT_LIGHT, (t) => ({
    cam: camAt([[0, [0.45, 1.75, 1.5], [0.25, 0.65, 1.1], 22], [3.25, [0.45, 1.68, 1.48], [0.25, 0.65, 1.1], 23]], t),
    scene: <><Court /><CardCarton pos={[0.95, 1.1, numAt([[1.6, 1.05], [2.3, 0.52]], t)]} />
      <Person look="c_boss" face="angry" pos={[0.2, 0.65, 0]} rot={170} lean={numAt([[2.1, 0], [2.35, 14]], t)} armR={armAt([[1.6, A.up], [2.3, ARM.slam]], t)} armL={armAt([[1.6, A.up], [2.3, ARM.slam]], t)} /></>,
    shake: t > 2.28 && t < 2.48 ? 0.5 : 0})],
  // L18 ఆ కంపెనీ నుంచి వచ్చేది మహా అయితే… (the bill slides across the judge's bench)
  [58.4, 60.45, COURT_LIGHT, (t) => ({
    cam: camAt([[0, [0.0, 2.45, 1.8], [0.0, 3.2, 1.38], 26], [2.05, [0.0, 2.6, 1.72], [0.0, 3.05, 1.36], 28]], t),
    scene: <><Court /><Person look="c_judge" face="stern" pos={[0, 4.0, 0.75]} rot={0} armR={A.push} armL={A.down} />
      <Receipt pos={[0.05, numAt([[0.2, 3.45], [1.3, 2.85]], t), 1.33]} /></>})],
  // L19 రెండు వేల రూపాయలు. ఆ కార్డుల ఖరీదు. (the pit boss holds the deck and the ₹2,000 bill; his face falls)
  [60.45, CASINO_END, COURT_LIGHT, (t) => ({
    cam: camAt([[0, [0.3, -1.05, 1.2], [0.3, 0.4, 0.95], 24], [2.9, [0.3, -0.78, 1.18], [0.3, 0.4, 0.98], 26]], t),
    scene: <><Court /><Person look="c_boss" face="sad" pos={[0.3, 0.4, 0]} rot={0} lean={numAt([[0.6, 0], [1.6, 8]], t)} tilt={numAt([[0.6, 0], [1.6, 12]], t)}
      armR={A.show} armL={A.show}
      propR={<group position={[0, -0.04, 0.02]}>{[0, 1, 2].map((k) => <Card key={k} pos={[0, 0, k * 0.004]} rot={0} s={1.5} tilt={70} />)}</group>}
      propL={<Paper pos={[0, -0.04, 0.05]} rot={[75, 0, 0]} w={0.16} h={0.2} txt={['బిల్లు', '', 'మొత్తం', '₹2,000']} />} /></>})],
];
function lerpN(a, b, u) { return a + (b - a) * u; }
// shot starts as literals, for the video-logic-check tools
const STARTS = [0, 1.45, 2.8, 4.3, 6.45, 8.45, 10.45, 14.25, 16.9, 20.6, 22.9, 23.7, 24.55, 27.5, 30.6, 31.85, 34.28, 37.15, 40.7, 43.0, 45.4, 47.1, 48.3, 50.0, 53.85, 55.15, 58.4, 60.45];
export const CASINO_TE_SHOT_STARTS = STARTS;

export const ShortCasinoTe = ({still = null}) => {
  useMemo(() => preloadCast(['c11_star', 'c11_friend', 'c11_dealer', 'c11_boss', 'c11_judge']), []);
  const f = useCurrentFrame(); const {width, height} = useVideoConfig();
  const T = still ?? f / 30;
  const shot = S.find((s) => T >= s[0] && T < s[1]) || S[S.length - 1];
  const t = T - shot[0];
  const r = shot[3](t, T);
  setLight(shot[2]); setRicksLight(L(shot[2]));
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
      {r.label ? r.label.map(([txt, col, x, y], i) => <div key={i} style={{position: 'absolute', left: `${x * 100}%`, top: `${y * 100}%`, transform: 'translate(-50%, -50%)', whiteSpace: 'nowrap', fontFamily: 'Nirmala UI, Arial', fontWeight: 900, fontSize: 96, color: col, WebkitTextStroke: '14px #111', paintOrder: 'stroke fill'}}>{txt}</div>) : null}
      {still === null && <Audio src={staticFile('audio/vo_te.mp3')} />}
    </AbsoluteFill>
  );
};

// probe: one frame per shot middle + key beats
export const PROBE_TE = [34.6, 35.9, 36.9, 38.0, 40.0];
