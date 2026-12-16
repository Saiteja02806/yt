// @ts-nocheck
// PANIC LAB cast checks (channel 2): lineup (16:9) and close-ups (9:16), like CastBN for Binance.
import React, {useLayoutEffect, useRef, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useFrame, useThree} from '@react-three/fiber';
import {PanicToon, PL_LOOKS} from './PanicCast';   // the chosen cast (user, 15 Nov 2026)

const DrawGate = () => {
  const [h] = useState(() => delayRender('3D first draw'));
  const n = useRef(0);
  useFrame(() => {
    n.current += 1;
    if (n.current === 4) continueRender(h);
  });
  return null;
};
const Cam = ({pos, look, fov}) => {
  const {camera} = useThree();
  useLayoutEffect(() => {
    camera.position.set(...pos);
    camera.fov = fov;
    camera.near = 0.1;
    camera.far = 400;
    camera.lookAt(...look);
    camera.updateProjectionMatrix();
  }, [pos.join(), look.join(), fov]);
  return null;
};
const Stage = ({w, h, children, cam}) => (
  <AbsoluteFill style={{background: '#AEBBD0'}}>
    <ThreeCanvas width={w} height={h} shadows gl={{antialias: true, preserveDrawingBuffer: true}} dpr={1}>
      <DrawGate />
      <color attach="background" args={['#AEBBD0']} />
      <Cam {...cam} />
      <hemisphereLight args={['#F4F1EA', '#8C8FA8', 1.5]} />
      <directionalLight position={[-6, 10, 8]} intensity={2.1} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-14} shadow-camera-right={14} shadow-camera-top={10} shadow-camera-bottom={-4} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[80, 80]} />
        <meshToonMaterial color="#D9D6CF" />
      </mesh>
      {children}
    </ThreeCanvas>
  </AbsoluteFill>
);

// lineup: hero, hero with fever, hero scared, three zombies
export const CastPL = () => {
  const f = useCurrentFrame();
  return (
    <Stage w={1920} h={1080} cam={{pos: [0, 3.0, 19], look: [0, 2.2, 0], fov: 30}}>
      <PanicToon look={PL_LOOKS.hero} expr="determined" armL="down" armR="ready" position={[-7.0, 0, 0]} rotation={[0, 0.3, 0]} t={f} />
      <PanicToon look={PL_LOOKS.fever} expr="fever" position={[-4.2, 0, 0]} rotation={[0, 0.15, 0]} headTurn={[0.12, 0, 0.1]} t={f + 11} />
      <PanicToon look={PL_LOOKS.hero} expr="scared" armL="hug" armR="hug" position={[-1.4, 0, 0]} t={f + 23} />
      <PanicToon look={PL_LOOKS.zOffice} expr="zombie_hungry" armL="reach" armR="dangle" position={[1.6, 0, 0]} rotation={[0, -0.35, 0]} t={f + 5} />
      <PanicToon look={PL_LOOKS.zTee} expr="zombie_shut" armL="dangle" armR="reach" position={[4.3, 0, -0.3]} rotation={[0, -0.5, 0]} drag={0.35} t={f + 31} />
      <PanicToon look={PL_LOOKS.zOveralls} expr="zombie_hungry" armL="dangle" armR="dangle" position={[7.0, 0, -0.5]} rotation={[0, -0.7, 0]} drag={0.25} t={f + 47} />
    </Stage>
  );
};

// 9:16 close-ups: shot = 'fever' | 'hero' | 'zombie'
export const CastPLClose = ({shot = 'fever'}) => {
  const f = useCurrentFrame();
  const cams = {
    fever: {pos: [0.6, 3.4, 6.2], look: [0, 2.9, 0], fov: 38},
    hero: {pos: [0.8, 3.3, 6.4], look: [0, 2.8, 0], fov: 38},
    zombie: {pos: [-0.5, 2.6, 6.0], look: [0, 2.8, 0], fov: 40},
  };
  return (
    <Stage w={1080} h={1920} cam={cams[shot]}>
      {shot === 'fever' && <PanicToon look={PL_LOOKS.fever} expr="fever" headTurn={[0.12, 0, 0.1]} t={f} />}
      {shot === 'hero' && <PanicToon look={PL_LOOKS.hero} expr="worried" armL="hug" armR="hush" t={f} />}
      {shot === 'zombie' && <PanicToon look={PL_LOOKS.zOffice} expr="zombie_hungry" armL="reach" armR="reach" rotation={[0, -0.15, 0]} t={f} />}
    </Stage>
  );
};

// channel profile picture: the hero's terrified face on a red disc (square; YouTube crops a circle)
export const LogoPL = () => (
  <AbsoluteFill style={{background: '#D8261E'}}>
    <ThreeCanvas width={800} height={800} gl={{antialias: true, preserveDrawingBuffer: true}} dpr={1}>
      <DrawGate />
      <color attach="background" args={['#D8261E']} />
      <Cam pos={[0, 3.75, 5.2]} look={[0, 3.6, 0]} fov={22} />
      <hemisphereLight args={['#FFF6EA', '#C04030', 1.6]} />
      <directionalLight position={[-3, 6, 8]} intensity={1.6} />
      <PanicToon look={PL_LOOKS.hero} expr="terrified" armL="hug" armR="hug" t={0} />
    </ThreeCanvas>
  </AbsoluteFill>
);

// the new main character (a boy): six variations, from a pure stickman to fully clothed (user, 16 Nov 2026)
import {PanicStick} from './PanicStick';
const SKIN = '#F7F2E8';
export const BOY = {
  A: {kind: 'hero', skin: SKIN, boy: true, hair: '#3A2618', noScarf: true},                                   // pure stickman
  B: {kind: 'hero', skin: SKIN, boy: true, hair: '#3A2618', scarf: '#E07A24', scarfDark: '#B85E14'},          // stickman + scarf
  C: {kind: 'hero', skin: SKIN, boy: true, hair: '#3A2618', cap: 'front', capColor: '#2F5FA8', noScarf: true}, // stickman + cap
  D: {kind: 'hero', skin: SKIN, boy: true, hair: '#3A2618', outfit: 'hoodie', boyOutfit: 'hoodieGreen', sleeve: '#3E8E5A', cuff: '#2E6E44'},
  E: {kind: 'hero', skin: SKIN, boy: true, hair: '#2A1C14', outfit: 'hoodie', boyOutfit: 'teeStripe', sleeve: '#2FA3A0', cuff: '#1F7C79', shortSleeve: true, cap: 'back', capColor: '#D8261E'},
  F: {kind: 'hero', skin: SKIN, boy: true, hair: '#4A2E1C', outfit: 'hoodie', boyOutfit: 'jacket', sleeve: '#6B7A3A', cuff: '#4E5A28'},
};
const LABELS = [['A', 'Pure stickman'], ['B', 'Stickman + scarf'], ['C', 'Stickman + cap'], ['D', 'Green hoodie'], ['E', 'Tee + backwards cap'], ['F', 'Field jacket']];
export const BoyLineup = () => {
  const f = useCurrentFrame();
  const xs = [-8.5, -5.1, -1.7, 1.7, 5.1, 8.5];
  return (
    <AbsoluteFill>
      <Stage w={1920} h={1080} cam={{pos: [0, 3.0, 21], look: [0, 2.3, 0], fov: 30}}>
        {LABELS.map(([k], i) => {
          const L = BOY[k];
          const props = {look: L, expr: i % 2 ? 'determined' : 'neutral', armL: 'down', armR: 'down', position: [xs[i], 0, 0], rotation: [0, 0.12 * (i - 2.5) * -1, 0], t: f + i * 9};
          return i < 3 ? <PanicStick key={k} {...props} /> : <PanicToon key={k} {...props} />;
        })}
      </Stage>
      {LABELS.map(([k, name], i) => (
        <div key={k} style={{position: 'absolute', top: 820, left: [145, 472, 800, 1127, 1455, 1782][i] - 150, width: 300, textAlign: 'center', fontFamily: 'Arial', fontWeight: 700, fontSize: 26, color: '#1A1A1A'}}>{k}. {name}</div>
      ))}
    </AbsoluteFill>
  );
};

// FINAL main character (user, 16 Nov 2026): variation F, the boy in the olive field jacket
export const HERO_BOY = BOY.F;
const EMO = [['neutral', 'Calm'], ['worried', 'Worried'], ['idea', 'Idea'], ['determined', 'Determined'], ['terrified', 'Terrified'], ['panic', 'Panic'], ['fever', 'Sick'], ['relieved', 'Relieved']];
const K = 97;
export const BoyFaces = () => (
  <AbsoluteFill>
    <Stage w={1920} h={1080} cam={{pos: [0, 2.6, 21], look: [0, 2.3, 0], fov: 30}}>
      {EMO.map(([e], i) => (
        <PanicToon key={e} look={HERO_BOY} expr={e} armL={e === 'panic' || e === 'terrified' ? 'hug' : 'down'} armR={e === 'idea' ? 'point' : e === 'panic' || e === 'terrified' ? 'hug' : 'down'} position={[(i - 3.5) * 2.5, 0, 0]} t={0} />
      ))}
    </Stage>
    {EMO.map(([e, n], i) => (
      <div key={e} style={{position: 'absolute', top: 900, left: 960 + (i - 3.5) * 2.5 * K - 120, width: 240, textAlign: 'center', fontFamily: 'Arial', fontWeight: 700, fontSize: 28, color: '#1A1A1A'}}>{n}</div>
    ))}
  </AbsoluteFill>
);
export const LogoBoy = () => (
  <AbsoluteFill style={{background: '#E07A24'}}>
    <ThreeCanvas width={800} height={800} gl={{antialias: true, preserveDrawingBuffer: true}} dpr={1}>
      <DrawGate />
      <color attach="background" args={['#E07A24']} />
      <Cam pos={[0, 3.75, 5.2]} look={[0, 3.6, 0]} fov={22} />
      <hemisphereLight args={['#FFF6EA', '#8A4A20', 1.6]} />
      <directionalLight position={[-3, 6, 8]} intensity={1.6} />
      <PanicToon look={HERO_BOY} expr="terrified" armL="hug" armR="hug" t={0} />
    </ThreeCanvas>
  </AbsoluteFill>
);
