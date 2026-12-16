// @ts-nocheck
// Episode 2 Short (9:16, 1080x1920): "They Tunneled Into Brazil's Central Bank".
// 49 shots, each starting on its cue word (episode-02-brazil/ep02-shot-plan-v2.md, br_shots.json).
import * as THREE from 'three';
import React, {useEffect, useLayoutEffect, useRef, useState} from 'react';
import {AbsoluteFill, Audio, Easing, Sequence, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useFrame, useThree} from '@react-three/fiber';
import {EffectComposer, Bloom, DepthOfField, Vignette, BrightnessContrast, HueSaturation} from '@react-three/postprocessing';
import {ToonCtx} from './toon3d';
import {Toon4, LOOKS4} from './toon4';
import {StreetSet, TunnelSet, VaultSet, Bag, CashStack, Box, TUN, VAULT, Bucket} from './BrazilSets';
import {LobbySet, ShopSet, BreakThrough, UnderVaultSet, DealerSet, HighwaySet, CourtSet, Scale, WallClock, Tag, Pickup, Van, Car} from './ShortSets';
import SHOTS from './br_shots.json';

// supersampling: draw 1.5x larger and scale down, so thin lines (grass, outlines, stripes) don't shimmer
const SS = 1.5;
export const BR_FPS = 30;
export const BR_END = 95.2;
export const BR_SHORT_FRAMES = Math.round(BR_END * BR_FPS);
const W = 1080;
const H = 1920;
const sm = (x) => x * x * (3 - 2 * x);
const c01 = (x) => Math.max(0, Math.min(1, x));
const eOut = (x) => 1 - Math.pow(1 - c01(x), 3);

const GLRelease = () => {
  const gl = useThree((st) => st.gl);
  useEffect(
    () => () => {
      setTimeout(() => {
        try {
          gl.dispose();
          gl.forceContextLoss();
        } catch (e) {}
      }, 0);
    },
    [gl]
  );
  return null;
};
const DrawGate = () => {
  const [h] = useState(() => delayRender('3D first draw'));
  const n = useRef(0);
  useFrame(() => {
    n.current += 1;
    if (n.current === 4) continueRender(h);
  });
  return null;
};
// camera keys: [u (0..1 of the shot), position, target, fov]; smooth, continuous
const camPose = (keys, u) => {
  let i = 0;
  while (i < keys.length - 2 && u > keys[i + 1][0]) i++;
  const a = keys[i];
  const b = keys[Math.min(i + 1, keys.length - 1)];
  const k = b[0] === a[0] ? 0 : sm(c01((u - a[0]) / (b[0] - a[0])));
  const L = (p, q) => p.map((x, j) => x + (q[j] - x) * k);
  return {pos: L(a[1], b[1]), tgt: L(a[2], b[2]), fov: a[3] + (b[3] - a[3]) * k};
};
const mixPose = (A, B, w) => ({
  pos: A.pos.map((x, j) => x + (B.pos[j] - x) * w),
  tgt: A.tgt.map((x, j) => x + (B.tgt[j] - x) * w),
  fov: A.fov + (B.fov - A.fov) * w,
});
const CamPose = ({pose}) => {
  const {camera} = useThree();
  useLayoutEffect(() => {
    camera.position.set(...pose.pos);
    camera.fov = pose.fov;
    // near 0.3 / far 500: about 3x more depth precision than 0.1 / 800, so close surfaces stop z-fighting
    camera.near = 0.3;
    camera.far = 500;
    camera.lookAt(...pose.tgt);
    camera.updateProjectionMatrix();
  });
  return null;
};
const Post = ({focus, range = 8, bokeh = 2.5, bloom = 0.5, bright = 0, sat = 0.2}) => (
  <EffectComposer multisampling={4}>
    {focus ? <DepthOfField worldFocusDistance={focus} worldFocusRange={range} bokehScale={bokeh} /> : <></>}
    <Bloom intensity={bloom} luminanceThreshold={0.72} luminanceSmoothing={0.2} mipmapBlur />
    <HueSaturation saturation={sat} />
    <BrightnessContrast brightness={bright} contrast={0.04} />
    <Vignette offset={0.32} darkness={0.4} />
  </EffectComposer>
);

// a counter that lands on its figure (numbers are shown, not just said)
const Counter = ({u, to, prefix = '', suffix = '', from = 0, top = 300, color = '#F2C230'}) => {
  const v = Math.round(from + (to - from) * eOut(u / 0.6));
  return (
    <div style={{position: 'absolute', top, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
      <div style={{fontFamily: 'Oswald, Impact, sans-serif', fontSize: 120, color: '#141414', background: color, border: '10px solid #141414', borderRadius: 18, padding: '6px 34px', transform: `scale(${0.85 + 0.15 * eOut(u / 0.25)})`}}>
        {prefix}
        {v.toLocaleString('en-US')}
        {suffix}
      </div>
    </div>
  );
};

// location stamp: the place name on screen when Mike says it (slides in, holds)
const LocStamp = ({u, text, sub}) => {
  const k = eOut(u / 0.18);
  return (
    <div style={{position: 'absolute', top: 230, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: k, transform: `translateY(${(1 - k) * -40}px)`}}>
      <div style={{background: '#141414', border: '8px solid #F2C230', borderRadius: 16, padding: '10px 36px', textAlign: 'center'}}>
        <div style={{fontFamily: 'Oswald, Impact, sans-serif', fontSize: 104, color: '#F7F3E8', letterSpacing: 3}}>{text}</div>
        {sub && <div style={{fontFamily: 'Oswald, Impact, sans-serif', fontSize: 50, color: '#F2C230', letterSpacing: 6}}>{sub}</div>}
      </div>
    </div>
  );
};

// ---------- the 49 shots ----------
// S: set component; p(u, f): props; cam: keys; post; over(u): DOM overlay
const keepIt = (c) => ({...c, keep: true});
// scale needle: swings past, overshoots and settles on 3.5 tonnes (0.82 of the dial)
const needle = (u) => {
  const x = c01(u / 0.75);
  return 0.82 + (0 - 0.82) * Math.exp(-6 * x) * Math.cos(9 * x);
};
const street = (extra) => ({S: StreetSet, p: (u, f) => ({extra: extra ? extra(u, f) : null})});
const crewCarry = (u, f, from, to, z, i = 0) => {
  const x = from + (to - from) * c01(u * 1.2 - i * 0.25);
  return <Toon4 key={i} look={i ? LOOKS4.digger2 : LOOKS4.digger1} expr="focused" armR="hold" armL="hold" position={[x, 0, z]} rotation={[0, Math.sign(to - from) * Math.PI / 2, 0]} t={f + i * 20} walk={f * 0.42 + i * 1.6} propR={<Bag position={[0, -0.3, 0.45]} />} />;
};

const CFG = [
  /* 1 In 2005, a gang stole */ {S: VaultSet, p: () => ({extra: <><Scale position={[0, 0, -2]} value={0} /><CashStack position={[-0.5, 0.5, -2]} nx={6} ny={6} nz={4} /></>}), cam: [[0, [0, 2.4, 12], [-1, 3.2, -3], 58], [1, [0, 3.2, 8.5], [-1.5, 2.6, -2], 54]]},
  /* 2 three and a half tonnes */ {S: VaultSet, p: (u) => ({extra: <><Scale position={[0, 0, -2]} value={needle(u)} /><CashStack position={[-0.5, 0.5, -2]} nx={6} ny={6} nz={4} /></>}), cam: [[0, [2.4, 5.0, 12], [3.0, 4.6, -2], 46], [1, [3.2, 5.2, 10], [3.4, 5.0, -2], 42]]},
  /* 3 Brazil's Central Bank */ street(), /* cam below */
  /* 4 No guns */ {S: LobbySet, p: () => ({}), cam: [[0, [0.5, 4.2, 4.5], [0.2, 3.5, -4.6], 48], [1, [0.4, 4.1, 3.4], [0.2, 3.6, -4.6], 44]]},
  /* 5 No hostages */ {S: LobbySet, p: () => ({}), cam: [[0, [-6, 4, 8], [2, 1.5, -4], 56], [1, [-4, 4.5, 8], [3, 1.5, -4], 56]]},
  /* 6 never used the front door */ street(),
  /* 7 Fortaleza, Brazil */ {...street(), over: (u) => <LocStamp u={u} text="FORTALEZA" sub="BRAZIL · 2005" />},
  /* 8 Right across the avenue */ street(),
  /* 9 a new shop opens */ keepIt(street((u, f) => (
    <>
      <Toon4 look={LOOKS4.boss} expr="happy" armR="present" armL="hips" position={[-28.6, 0, -13.2]} rotation={[0, 0.3, 0]} t={f} />
      <group position={[-26.9, 2.4, -14.1]} rotation={[0, Math.PI * c01(u * 2.5 - 0.3), 0]}>
        <Tag position={[0, 0, 0.02]} text="CLOSED" color="#C8423A" w={1.8} h={0.7} />
        <Tag position={[0, 0, -0.02]} rotation={[0, Math.PI, 0]} text="OPEN" color="#4FAE45" w={1.8} h={0.7} />
      </group>
    </>
  ))),
  /* 10 It sells artificial grass */ street(),
  /* 11 The perfect excuse to carry out dirt */ keepIt(street((u, f) => (
    <>
      <Pickup position={[-17, 0, -7]} load={Math.floor(u * 6)} />
      {[0, 1].map((i) => crewCarry(u, f, -26.5, -19.5, -11.8 + i * 1.6, i))}
      <Toon4 look={LOOKS4.neighbour} expr="happy" armR="wave" position={[-33, 0, -12]} rotation={[0, 0.6, 0]} t={f} />
    </>
  ))),
  /* 12 Because under the shop */ {S: ShopSet, p: (u, f) => ({rug: 1 - eOut((u - 0.15) / 0.6), boss: true}), cam: [[0, [0, 9.5, 7], [0, 0.5, -2], 50], [1, [0, 8.5, 5], [0, 0, -1.5], 46]]},
  /* 13 they're digging */ {S: TunnelSet, p: () => ({}), cam: [[0, [1.0, 5.2, -3], [0, 1.5, -10], 50], [0.45, [1.2, 3.0, -16.4], [0, 2.8, -8], 50], [1, [1.0, 2.9, -17.2], [0.2, 3.0, -6], 48]]},
  /* 14 For at least three months */ {S: ShopSet, p: (u) => ({cal: c01((u - 0.05) * 1.15), rug: 0}), cam: [[0, [-4.6, 4.2, 1.5], [-6.0, 3.6, -8.7], 52], [1, [-5.0, 4.3, 0.2], [-6.2, 3.8, -8.7], 50]]},
  /* 15 Four metres down */ keepIt(street((u) => (
    <>
      <Box size={[0.25, 8.4 * eOut(u / 0.5), 0.2]} position={[-14, -4.2 * eOut(u / 0.5), 0.4]} color="#F2C230" line={0.03} />
      <Tag position={[-11.2, -4.5, 0.45]} text="4 METRES" color="#F2C230" w={4} h={1.2} />
    </>
  ))),
  /* 16 right under a main road */ keepIt(street((u) => (
    <>
      <Car position={[-30 + u * 50, 0, -4]} rotation={[0, 0, 0]} color="#3E7BD6" />
      <Car position={[25 - u * 45, 0, -7.2]} rotation={[0, Math.PI, 0]} color="#F2C230" />
    </>
  ))),
  /* 17 seventy centimetres wide */ {S: TunnelSet, p: (u, f) => ({diggers: false, extra: <>
    <Box size={[0.6, 5.6, 12]} position={[-1.25, 2.8, -8]} color="#93603A" line={0.04} />
    <Box size={[0.6, 5.6, 12]} position={[1.25, 2.8, -8]} color="#93603A" line={0.04} />
    <Toon4 look={LOOKS4.digger1} expr="worried" armR="down" armL="down" position={[0, 0, -6 + u * 1.2]} t={f} walk={f * 0.3} />
    <Tag position={[0, 5.0, -3.8]} text="70 CM" color="#F2C230" w={1.9} h={0.75} />
  </>}), cam: [[0, [0, 3.6, 2.5], [0, 3.0, -8], 46], [1, [0, 3.6, 0.5], [0, 3.2, -8], 44]]},
  /* 18 Barely wider than their shoulders */ {S: TunnelSet, p: (u, f) => ({diggers: false, extra: <>
    <Box size={[0.6, 5.6, 12]} position={[-1.25, 2.8, -8]} color="#93603A" line={0.04} />
    <Box size={[0.6, 5.6, 12]} position={[1.25, 2.8, -8]} color="#93603A" line={0.04} />
    <Toon4 look={LOOKS4.digger1} expr="worried" armR="down" armL="down" position={[0, 0, -4.8]} t={f} />
  </>}), cam: [[0, [0, 4.2, -1.2], [0, 3.9, -5], 40], [1, [0, 4.2, -1.8], [0, 3.9, -5], 38]], post: {focus: 3.2, range: 2.5, bokeh: 3}},
  /* 19 They line it with plastic */ {S: TunnelSet, p: (u, f) => ({diggers: false, extra: <>
    <mesh position={[-2.5, 2.4, -6 - 3 * eOut(u)]} rotation={[0, Math.PI / 2, 0]}>
      <planeGeometry args={[6 * eOut(u) + 0.1, 4.2]} />
      <meshToonMaterial color="#CFE6EE" transparent opacity={0.65} side={THREE.DoubleSide} />
    </mesh>
    <Toon4 look={LOOKS4.digger2} expr="focused" armR={{E: [-0.2, 0.7, 0.5], W: [-0.6, 1.1, 0.9], hand: 'grip'}} armL={{E: [-0.9, 0.7, 0.3], W: [-0.9, 1.1, 0.9], hand: 'grip'}} position={[-1.2, 0, -9 + 3 * eOut(u)]} rotation={[0, 0.5, 0]} t={f} />
  </>}), cam: [[0, [1.6, 3.4, -1], [-1.2, 2.6, -8], 50], [1, [1.4, 3.2, -2.5], [-1.2, 2.6, -8], 46]]},
  /* 20 They hang electric lights */ {S: TunnelSet, p: () => ({}), cam: [[0, [0.6, 3.6, 3], [0, 3.6, -20], 40], [1, [0.6, 3.6, 1], [0, 3.6, -20], 38]], post: (u) => ({bloom: 0.8, bright: -0.32 + 0.08 * Math.min(4, Math.floor(u * 5)), sat: 0.2})},
  /* 21 About eighty metres later */ street(),
  /* 22 they stop. Right under the vault. */ street(),
  /* 23 The vault floor is a metre */ {S: TunnelSet, p: (u, f) => ({diggers: false, extra: <BreakThrough f={f} u={0} label />}), cam: [[0, [1.5, 1.7, 1.2], [0, 4.4, -6], 58], [1, [1.4, 1.8, 0.4], [0, 4.6, -6], 56]]},
  /* 24 They break straight through */ {S: TunnelSet, p: (u, f) => ({diggers: false, extra: <BreakThrough f={f} u={u} label={u < 0.6} />}), cam: [[0, [1.6, 2.0, 1.4], [0.2, 3.8, -6], 58], [1, [1.5, 2.1, 0.6], [0.2, 4.0, -6], 56]], post: (u) => ({bloom: 0.6 + (u > 0.68 ? 0.5 : 0), sat: 0.2})},
  /* 25 Inside: */ {S: VaultSet, p: () => ({}), cam: [[0, [-1.2, 3.6, 8.5], [-3, 2.0, 3], 44], [1, [-1.6, 3.4, 7.5], [-3, 2.2, 3], 40]]},
  /* 26 stacks of used banknotes */ {S: VaultSet, p: () => ({}), cam: [[0, [-3.8, 3.2, 0.6], [-6.5, 2.2, -4], 42], [1, [-4.6, 2.8, -0.6], [-6.5, 2.4, -4], 40]]},
  /* 27 All weekend, they haul it back */ {S: VaultSet, p: (u, f) => ({cast: false, extra: <>
    <Toon4 look={LOOKS4.digger2} expr="focused" armR="hold" armL="hold" position={[-0.6, 0, 1.2]} rotation={[0, -1.2, 0]} t={f} propR={<Bag position={[0, -0.3, 0.45]} />} />
    <Toon4 look={LOOKS4.digger1} expr="happy" armR="up" armL="up" position={[-3, -2.6, 3]} rotation={[0, 0.5, 0]} t={f} />
    <Bag position={[-3 + 2.4 * (1 - ((u * 3) % 1)), 0.6 + 0.6 * Math.sin(((u * 3) % 1) * Math.PI), 3 - 1.8 * (1 - ((u * 3) % 1))]} />
  </>}), cam: [[0, [3, 4.6, 10], [-1.6, 1.6, 1.6], 50], [1, [2, 4.2, 9], [-1.8, 1.6, 1.8], 48]]},
  /* 28 Bag after bag */ {S: TunnelSet, p: (u, f) => ({diggers: false, extra: <>
    <group position={[0.4, 0, -14 + 9 * u]}>
      <Box size={[1.6, 0.6, 2.4]} position={[0, 0.7, 0]} color="#8A5A35" line={0.04} />
      {[0, 1, 2].map((i) => <Bag key={i} position={[-0.3 + i * 0.3, 1.4 + (i % 2) * 0.3, -0.6 + i * 0.6]} />)}
    </group>
    <Toon4 look={LOOKS4.digger1} expr="focused" armR={{E: [0.7, 0.8, 0.4], W: [0.35, 1.0, 0.95], hand: 'grip'}} armL={{E: [-0.7, 0.8, 0.4], W: [-0.35, 1.0, 0.95], hand: 'grip'}} position={[0.4, 0, -11 + 9 * u]} lean={0.18} t={f} walk={f * 0.42} />
  </>}), cam: [[0, [0.8, 3.2, 4], [0.3, 2.8, -10], 42], [1, [0.8, 3.0, 4], [0.3, 2.8, -6], 40]]},
  /* 29 Over 70 million dollars' worth */ {S: VaultSet, p: () => ({cast: false}), cam: [[0, [0, 6, 13], [0, 2.5, -6], 54], [1, [0, 5, 10], [0, 2.5, -6], 50]], over: (u) => <Counter u={u} to={70000000} prefix="$" top={260} />},
  /* 30 Then they carry it out the shop's front door */ street((u, f) => (
    <>
      <Van position={[-19, 0, -9.5]} open />
      {[0, 1].map((i) => crewCarry(u, f, -26.5, -21.2, -12.2 + i * 1.4, i))}
    </>
  )),
  /* 31 Monday morning */ {S: VaultSet, keep: true, p: () => ({empty: true, cast: false, extra: <WallClock position={[5.5, 5.6, -10.6]} h={7} m={58} />}), cam: [[0, [5.5, 5.6, -5], [5.5, 5.6, -10.6], 40], [1, [5.5, 5.4, -3], [5.2, 5.0, -10.6], 50]]},
  /* 32 The vault is empty */ {S: VaultSet, p: (u, f) => ({empty: true, extra: <Box size={[0.35, 0.45, 0.35]} position={[3.6, Math.max(0.25, 3.0 - 9 * u * u), 1.0]} rotation={[u * 6, 0, u * 3]} color="#F7F3E8" line={0.02} />}), cam: [[0, [-1, 4.6, 10], [2.4, 3.6, 0], 48], [1, [0.6, 4.3, 7.2], [2.4, 4.0, 0], 40]]},
  /* 33 So is the shop */ {S: ShopSet, p: () => ({empty: true, rug: 0, officer: true, dust: true}), cam: [[0, [5, 6, 7], [-1, 2, -4], 56], [1, [4, 6, 6], [-1, 2, -4], 54]]},
  /* 34 They covered every room in white powder */ {S: ShopSet, p: () => ({empty: true, rug: 0, officer: true, dust: true}), cam: [[0, [-0.8, 4.8, 2.8], [-2.5, 2.4, -4], 46], [1, [-1.4, 4.4, 1.4], [-2.5, 2.4, -4], 42]]},
  /* 35 But the thieves couldn't wait to spend it */ street((u, f) => <Toon4 look={LOOKS4.thief} expr="smug" armR="hold" armL="hips" position={[-23.6, 0, -11.6]} rotation={[0, 0.2, 0]} t={f} propR={<Bag position={[0, -0.3, 0.45]} />} />),
  /* 36 That Saturday, some of them bought cars */ {S: DealerSet, p: () => ({}), cam: [[0, [0, 5, 14], [0, 3, -6], 56], [1, [1, 5, 12], [0.5, 3, -6], 54]]},
  /* 37 Several. */ {S: DealerSet, p: (u) => ({sold: Math.floor(u * 6.5)}), cam: [[0, [-8, 7, 4], [-2, 1.8, -10], 56], [1, [-7, 7, 2.5], [-1, 1.8, -10], 54]]},
  /* 38 Paid in cash. */ {S: DealerSet, p: (u) => ({sold: 5, slap: c01(u * 2)}), cam: [[0, [0.6, 4.4, 1.2], [0.2, 2.3, -2], 42], [1, [0.6, 4.2, 0.6], [0.2, 2.3, -2], 40]]},
  /* 39 The dealer got suspicious and called the police */ {S: DealerSet, p: (u) => ({sold: 5, slap: 1, dealerExpr: u < 0.4 ? 'smug' : 'worried', phone: u > 0.35}), cam: [[0, [0.6, 3.9, 1.6], [0.4, 3.5, -3.8], 44], [1, [0.6, 3.9, 0.4], [0.4, 3.6, -3.8], 40]]},
  /* 40 Days later, police stop a truck */ {S: HighwaySet, p: () => ({}), cam: [[0, [2, 3.2, 17], [2, 3.6, -2], 58], [1, [4, 3.0, 15], [3, 3.4, -2], 56]]},
  /* 41 Hidden inside the cars */ {S: HighwaySet, p: () => ({open: 1}), cam: [[0, [5.5, 4, 8], [3.6, 2.2, 0.8], 44], [1, [5, 3.8, 6.5], [3.6, 2.2, 0.8], 40]], over: (u) => <Counter u={u} to={400000} prefix="$" top={260} />},
  /* 42 Two men are arrested */ {S: HighwaySet, p: () => ({open: 1, cuffs: true}), cam: [[0, [4, 4.5, 12], [3, 3, 3.5], 46], [1, [4, 4.2, 10.5], [3, 3, 3.5], 44]]},
  /* 43 less than one percent of the stolen money */ {S: VaultSet, p: () => ({cast: false, extra: <>
    <CashStack position={[0, 0.02, 1.2]} nx={1} ny={1} nz={1} />
    <Tag position={[0, 1.3, 1.25]} text="< 1%" color="#C8423A" w={1.5} h={0.6} />
    <Tag position={[0, 6.4, -10.6]} text="$70 MILLION" color="#F2C230" w={6} h={1.4} />
  </>}), cam: [[0, [0, 6.5, 13], [0, 3, -5], 54], [1, [0, 3.2, 6.5], [0, 0.8, 1], 44]]},
  /* 44 Three years later, in 2008 */ {S: ShopSet, p: (u) => ({empty: true, rug: 0, cal: c01((u - 0.05) * 1.15), calPages: ['2005', '2006', '2007', '2008']}), cam: [[0, [-4.6, 4.2, 1.5], [-6.0, 3.6, -8.7], 52], [1, [-5.0, 4.3, 0.2], [-6.2, 3.8, -8.7], 50]]},
  /* 45 the gang's leader is caught */ {S: CourtSet, p: () => ({leader: true}), cam: [[0, [0, 4.5, 11], [0, 3, 2], 48], [1, [0, 4.2, 9], [0, 3, 2], 44]]},
  /* 46 He's sentenced to 115 years */ {S: CourtSet, p: (u) => ({leader: true, gavel: u < 0.5 ? u * 2 : 0, board: u > 0.25 ? '115 YEARS' : null}), cam: [[0, [-2.8, 4.6, 6], [-3.2, 4.2, -11], 56], [1, [-3, 4.6, 4.5], [-3.2, 4.4, -11], 54]]},
  /* 47 In the end, 133 people */ {S: CourtSet, p: (u) => ({leader: true, board: '115 YEARS', people: Math.min(21, u * 30)}), cam: [[0, [0, 9, 14], [0, 1.5, 0], 56], [1, [0, 8.5, 12], [0, 1.5, 0], 54]], over: (u) => <Counter u={u} to={133} suffix=" PEOPLE" top={260} />},
  /* 48 most of the 70 million dollars was never found */ {S: VaultSet, p: (u) => ({cast: false, cash: u < 0.45, extra: <CashStack position={[0, 0.02, 0]} nx={2} ny={2} nz={2} />}), cam: [[0, [0, 6.5, 13], [0, 2.5, -5], 54], [1, [0, 6, 11], [0, 2, -4], 52]], post: (u) => ({bloom: 0.5 + (u > 0.42 && u < 0.5 ? 2.5 : 0), sat: 0.2})},
  /* 49 It's still out there */ street(),
];
// street camera keys (the StreetSet uses world coordinates of the diorama)
const STREET_CAMS = {
  3: [[0, [22, 6, 30], [22, 8, -14], 52], [1, [22, 6.5, 27], [22, 8.5, -14], 52]],
  6: [[0, [22, 4, 6], [22, 3, -14], 54], [0.4, [22, 2, 4], [22, -2, -6], 54], [1, [16, -9, 24], [10, -10, -2], 54]],
  7: [[0, [-2, 9, 42], [0, 6, -14], 52], [1, [0, 9.5, 38], [2, 6, -14], 52]],
  8: [[0, [0, 6, 16], [22, 7, -14], 54], [1, [0, 6, 16], [-24, 5, -14], 54]],
  9: [[0, [-25.5, 4.4, -4.5], [-27, 3, -14], 50], [1, [-25.8, 4.2, -6], [-27, 3, -14], 46]],
  10: [[0, [-24, 5.5, 17], [-24, 5, -14], 50], [1, [-24, 5.5, 14.5], [-24, 5.2, -14], 50]],
  11: [[0, [-21, 5, 7], [-23, 2.2, -10], 56], [1, [-20, 5, 5], [-22, 2.2, -10], 54]],
  15: [[0, [-10, -3, 36], [-8, -6, -2], 52], [1, [-11, -5, 30], [-9, -7, -2], 50]],
  16: [[0, [0, 3, 32], [0, -4, -4], 58], [1, [2, 2.5, 30], [1, -4.5, -4], 58]],
  21: [[0, [-20, -9.5, 22], [-20, -10.5, -2], 50], [1, [12, -9.5, 22], [12, -10.5, -2], 50]],
  22: [[0, [20, -11, 20], [21, -10, -2], 50], [1, [22, -6, 18], [22, -5.4, -2], 50]],
  30: [[0, [-17, 4.6, 4], [-22, 2.2, -11], 54], [1, [-16, 4.6, 2], [-22, 2.2, -11], 52]],
  35: [[0, [-22.4, 4.6, -6], [-23.6, 3.6, -11.6], 44], [1, [-22.6, 4.4, -7], [-23.6, 3.8, -11.6], 40]],
  49: [[0, [-24, 6, 12], [-24, 6, -14.2], 50], [1, [-20, 22, 14], [-14, 34, -70], 56]],
};
CFG.forEach((c, i) => {
  if (!c.cam) c.cam = STREET_CAMS[i + 1];
});

// Consecutive shots in the same set are ONE continuous take (one canvas): at each word cut the camera
// travels to the next angle over TRAVEL frames instead of jumping (no jump cuts in the same place).
// ---- continuous camera (root fix for the "jumps", 14 Nov 2026) ----
// Before: every shot eased its camera to a full stop on its last frame, then whipped to the next angle
// in 12 frames (stop - whip - stop at every word), and props popped in/out at word cuts.
// Now: consecutive shots in one set form RUNS. A run is one camera path through all its keyframes
// (cubic Hermite in time: velocity never drops to zero at a word cut, no whips). If the next angle is
// very different, it is a clean CUT instead of a fast travel. Props marked keep:true stay in the world
// for the whole run (evaluated at their own clamped time), so nothing pops.
const sub = (a, b) => a.map((x, i) => x - b[i]);
const len3 = (a) => Math.hypot(a[0], a[1], a[2]);
const bigChange = (A, B) => {
  const da = sub(A.tgt, A.pos), db = sub(B.tgt, B.pos);
  const cos = (da[0] * db[0] + da[1] * db[1] + da[2] * db[2]) / (len3(da) * len3(db) + 1e-9);
  const ang = (Math.acos(Math.max(-1, Math.min(1, cos))) * 180) / Math.PI;
  return ang > 22 || len3(sub(A.pos, B.pos)) > 0.45 * len3(da) || Math.abs(A.fov - B.fov) > 10;
};
const buildRuns = (ids, starts, len) => {
  const ends = ids.map((_, j) => (j + 1 < ids.length ? starts[j + 1] : len));
  const runs = [];
  let cur = null;
  ids.forEach((k, j) => {
    const keys = CFG[k].cam.map(([u, pos, tgt, fov]) => ({t: starts[j] + u * (ends[j] - starts[j]), pos, tgt, fov}));
    const startsNew = !cur || bigChange(camPose(CFG[ids[j - 1]].cam, 1), camPose(CFG[k].cam, 0));
    if (startsNew) {
      cur = {from: starts[j], shots: [j], pts: keys};
      runs.push(cur);
    } else {
      const last = cur.pts.pop();
      const first = keys[0];
      cur.pts.push({t: first.t, pos: last.pos.map((x, i) => (x + first.pos[i]) / 2), tgt: last.tgt.map((x, i) => (x + first.tgt[i]) / 2), fov: (last.fov + first.fov) / 2}, ...keys.slice(1));
      cur.shots.push(j);
    }
  });
  runs.forEach((r, i) => (r.to = i + 1 < runs.length ? runs[i + 1].from : len));
  return runs;
};
const hermite = (pts, t) => {
  if (pts.length === 1) return pts[0];
  let i = 0;
  while (i < pts.length - 2 && t > pts[i + 1].t) i++;
  const A = pts[i], B = pts[i + 1];
  const h = Math.max(1e-6, B.t - A.t);
  const s = Math.max(0, Math.min(1, (t - A.t) / h));
  const tan = (k, key) => {
    const P = pts[Math.max(0, k - 1)], N = pts[Math.min(pts.length - 1, k + 1)];
    const dt = Math.max(1e-6, N.t - P.t);
    return key === 'fov' ? (N.fov - P.fov) / dt : N[key].map((x, c) => (x - P[key][c]) / dt);
  };
  const h00 = 2 * s ** 3 - 3 * s ** 2 + 1, h10 = s ** 3 - 2 * s ** 2 + s, h01 = -2 * s ** 3 + 3 * s ** 2, h11 = s ** 3 - s ** 2;
  const mix = (key) => {
    const ma = tan(i, key), mb = tan(i + 1, key);
    return A[key].map((x, c) => h00 * x + h10 * h * ma[c] + h01 * B[key][c] + h11 * h * mb[c]);
  };
  const fa = tan(i, 'fov'), fb = tan(i + 1, 'fov');
  return {pos: mix('pos'), tgt: mix('tgt'), fov: h00 * A.fov + h10 * h * fa + h01 * B.fov + h11 * h * fb};
};

const Group = ({ids, starts, len}) => {
  const f = useCurrentFrame();
  const runs = React.useMemo(() => buildRuns(ids, starts, len), [ids.join(','), len]);
  let j = 0;
  while (j < ids.length - 1 && f >= starts[j + 1]) j++;
  const k = ids[j];
  const s0 = starts[j];
  const dur = (j + 1 < ids.length ? starts[j + 1] : len) - s0;
  const lf = f - s0;
  const u = c01(lf / Math.max(1, dur - 1));
  const C = CFG[k];
  const run = runs.find((r) => f >= r.from && f < r.to) || runs[runs.length - 1];
  const pose = hermite(run.pts, f);
  const props = C.p ? C.p(u, lf) : {};
  // keep:true extras of the other shots in this run stay in the world (clamped to their own time)
  const kept = run.shots
    .filter((jj) => jj !== j && CFG[ids[jj]].keep)
    .map((jj) => {
      const sj = starts[jj];
      const dj = (jj + 1 < ids.length ? starts[jj + 1] : len) - sj;
      const lj = Math.max(0, Math.min(dj - 1, f - sj));
      return <group key={jj}>{CFG[ids[jj]].p(c01(lj / Math.max(1, dj - 1)), lj).extra}</group>;
    });
  const extra = (
    <>
      {props.extra}
      {kept}
    </>
  );
  const post = typeof C.post === 'function' ? C.post(u) : C.post || {};
  const S = C.S;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <ThreeCanvas width={W} height={H} shadows gl={{antialias: true, preserveDrawingBuffer: true}} dpr={SS * (typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1)}>
        <GLRelease />
        <DrawGate />
        <CamPose pose={pose} />
        <ToonCtx.Provider value={true}>
          <S f={f} dur={dur} {...props} extra={extra} />
        </ToonCtx.Provider>
        <Post {...post} />
      </ThreeCanvas>
      {C.over && C.over(u)}
    </AbsoluteFill>
  );
};

export const ShortBR = ({from = 0, to = 48, audio = true}) => {
  const starts = SHOTS.map((r, i) => (i === 0 ? 0 : Math.round(r[0] * BR_FPS)));
  const groups = [];
  SHOTS.forEach((r, i) => {
    if (i < from || i > to) return;
    const g = groups[groups.length - 1];
    if (g && CFG[g[g.length - 1]].S === CFG[i].S && g[g.length - 1] === i - 1 && !CFG[i].cut) g.push(i);
    else groups.push([i]);
  });
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {groups.map((ids) => {
        const s = starts[ids[0]];
        const last = ids[ids.length - 1];
        const e = last + 1 < SHOTS.length ? starts[last + 1] : BR_SHORT_FRAMES;
        return (
          <Sequence key={ids[0]} from={s} durationInFrames={e - s}>
            <Group ids={ids} starts={ids.map((i) => starts[i] - s)} len={e - s} />
          </Sequence>
        );
      })}
      {audio && <Audio src={staticFile('ep02/mix.m4a')} />}
    </AbsoluteFill>
  );
};
