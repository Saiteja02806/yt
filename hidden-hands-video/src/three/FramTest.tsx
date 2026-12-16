// @ts-nocheck
// Episode 12 (the ship that wanted to get stuck), cast test, 25 Nov 2026.
// The handoff's draft cast (egg bodies, a moustache on everyone) didn't match the channel. These tests rebuild the
// explorer and deckhand in the channel's real kit (oilkit9 Person + painted hh_face/hh_coat textures, as in the oil
// tanks, lightning and casino Shorts). The handoff's deck, wheel and crate GLBs are reused, converted to our toon
// shading so everything shares one drawing language.
//   FramLineup: the new pair beside two published channel characters, at the same scale, on a neutral floor.
//   FramActTest: 4 s, the explorer grips and turns the wheel as the ship rams the ice; the deckhand cheers (script line 1).
import * as THREE from 'three';
import React, {useMemo} from 'react';
import {AbsoluteFill, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useLoader} from '@react-three/fiber';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {EffectComposer, Bloom, Vignette, N8AO, BrightnessContrast} from '@react-three/postprocessing';
import {ease, setLight, InkEdges, toon} from './oilkit';
import {Person, LOOKS9, ARMS9 as A, armAt, numAt, CameraRig9, pm} from './oilkit9';
import {ShadowRig, StormSky, d2r} from './lightsets10';

Object.assign(LOOKS9, {
  f_explorer: {coat: '#24508f', trousers: '#24508f', hair: '#ebcc85', base: 'f_explorer', hat: 'none'},
  f_deckhand: {coat: '#2e7a4c', trousers: '#2e7a4c', hair: '#4d2e14', base: 'f_deckhand', hat: 'peaked', hatCol: '#1c2a4a', band: '#e8c04d'},
  c_star: {coat: '#3d3d47', trousers: '#3d3d47', hair: '#141212', base: 'c_star', hat: 'none'},
  buddy: {coat: '#b82924', trousers: '#4a3626', hair: '#cc5c1a', base: 'buddy', hat: 'none'},
});
const ARCTIC = {dir: [0.45, -0.6, 0.75], key: '#fff1d8', keyI: 1.3, amb: '#cfe0f5', ambI: 0.85};

// a GLB from the handoff, converted to our toon material (keeps its colours and textures); glTF Y-up -> our Z-up
const GLB = ({url, pos = [0, 0, 0], rot = 0, s = 1, spin = null}) => {
  const g = useLoader(GLTFLoader, staticFile(url));
  const scene = useMemo(() => {
    const c = g.scene.clone(true);
    c.traverse((o) => {
      if (o.isMesh && o.material) {
        const m = Array.isArray(o.material) ? o.material[0] : o.material;
        const hex = '#' + (m.color ? m.color.getHexString() : 'ffffff');
        o.material = toon(hex, m.map ? {tex: m.map, tint: 0.4} : {tint: 0.4});
        o.castShadow = true;
      }
    });
    return c;
  }, [g]);
  return (<group position={pos} rotation={[0, 0, d2r(rot)]} scale={[s, s, s]}>
    <group rotation={[Math.PI / 2, 0, 0]}><group rotation={spin ? [0, 0, spin] : [0, 0, 0]}><primitive object={scene} /></group></group>
  </group>);
};
const IceField = () => (<group>
  <mesh position={[0, 8, -0.6]} material={pm('icefield', '#eef5fb', {tint: 0.3})}><planeGeometry args={[80, 60]} /></mesh>
  {[[-4, 6, 0.4, 1.6], [3.5, 7.5, 0.6, 2.0], [-1.5, 10, 0.5, 1.4], [6, 11, 0.8, 2.6], [-7, 12, 0.7, 2.2], [1.5, 14, 0.9, 3.0]].map(([x, y, h, w], i) => (
    <mesh key={i} position={[x, y, -0.6 + h / 2]} rotation={[0.1 * i, 0.15, 0.4 * i]} material={pm('iceblock' + (i % 2), i % 2 ? '#d6e8f5' : '#c3dcee', {tint: 0.3})}><boxGeometry args={[w, w * 0.7, h]} /></mesh>))}
</group>);

const Post = () => (<EffectComposer multisampling={4}>
  <N8AO aoRadius={0.5} distanceFalloff={0.6} intensity={1.4} color="#2a3040" halfRes={false} />
  <InkEdges px={2.6} />
  <Bloom intensity={0.6} luminanceThreshold={0.85} mipmapBlur />
  <BrightnessContrast brightness={0.04} contrast={0.06} />
  <Vignette darkness={0.25} offset={0.36} />
</EffectComposer>);

export const FramLineup = () => {
  const {width, height} = useVideoConfig(); setLight(ARCTIC);
  const cast = [['c_star', 'calm', 'casino'], ['buddy', 'grin', 'lightning'], ['f_explorer', 'calm', 'NEW explorer'], ['f_deckhand', 'happy', 'NEW deckhand']];
  return (<AbsoluteFill style={{background: '#000'}}>
    <ThreeCanvas width={width} height={height} gl={{antialias: true}} dpr={1} shadows>
      <CameraRig9 pos={[0, -4.6, 0.9]} target={[0, 0, 0.7]} lens={26} />
      <color attach="background" args={['#dfe8ef']} />
      <group rotation={[-Math.PI / 2, 0, 0]}>
        <ShadowRig at={[0, 0, 0]} dir={ARCTIC.dir} size={4} opacity={0.35} />
        <mesh material={pm('linefloor', '#c9d3db', {tint: 0.3})}><planeGeometry args={[20, 20]} /></mesh>
        {cast.map(([look, face], i) => <Person key={look} look={look} face={face} pos={[-0.96 + i * 0.64, 0, 0]} rot={0} armR={A.hips} armL={A.down} />)}
      </group>
      <Post />
    </ThreeCanvas>
    {cast.map(([, , lab], i) => <div key={i} style={{position: 'absolute', top: 1260, left: `${18 + i * 21.3}%`, transform: 'translateX(-50%)', fontFamily: 'Arial Black, Arial', fontSize: 34, color: lab.startsWith('NEW') ? '#c0392b' : '#333'}}>{lab}</div>)}
  </AbsoluteFill>);
};

export const FramActTest = ({still = null}) => {
  const f = useCurrentFrame(); const {width, height} = useVideoConfig();
  const t = still ?? f / 30;
  setLight(ARCTIC);
  const jolt = t > 1.6 && t < 2.0 ? Math.sin((t - 1.6) * 40) * 0.03 * (1 - (t - 1.6) / 0.4) : 0;   // the bow hits the ice
  const wheelSpin = numAt([[0, 0], [1.5, -1.6], [1.9, -1.9]], t);
  const cam = {pos: [0.35 + jolt, numAt([[0, -1.75], [4, -1.45]], t), 1.0], target: [0, 0.45, 0.88], lens: 22};
  return (<AbsoluteFill style={{background: '#000'}}>
    <ThreeCanvas width={width} height={height} gl={{antialias: true}} dpr={1} shadows>
      <CameraRig9 pos={cam.pos} target={cam.target} lens={cam.lens} />
      <StormSky flash={0} storm={0} />
      <group rotation={[-Math.PI / 2, 0, 0]}>
        <ShadowRig at={[0, 0.4, 0]} dir={ARCTIC.dir} size={6} opacity={0.38} />
        <IceField />
        <GLB url="ep12/working-deck.glb" pos={[0, 2.4, 0]} rot={0} />
        <GLB url="ep12/ships-wheel.glb" pos={[0, 0.22, 0.66]} s={0.78} spin={wheelSpin} />
        <mesh position={[0, 0.3, 0.3]} material={pm('wheelpost', '#8b542f')}><boxGeometry args={[0.1, 0.1, 0.6]} /></mesh>
        <GLB url="ep12/provisions-crate.glb" pos={[0.95, 1.1, 0.16]} rot={20} s={0.9} />
        <Person look="f_explorer" face={t < 2.0 ? 'think' : 'happy'} pos={[0, 0.52, 0]} rot={0} lean={numAt([[1.6, 0], [1.8, -8], [2.2, 0]], t)}
          armR={armAt([[0, A.grip_bar], [2.4, A.grip_bar], [2.8, A.up]], t)} armL={A.grip_bar} tilt={numAt([[2.2, 0], [2.8, -8]], t)} />
        <Person look="f_deckhand" face={t < 2.0 ? 'calm' : 'happy'} pos={[-0.85, 1.25, 0]} rot={25}
          armR={armAt([[0, A.down], [2.1, A.down], [2.5, A.up]], t)} armL={armAt([[0, A.hips], [2.2, A.hips], [2.6, A.up]], t)}
          side={t > 2.5 ? 6 * Math.sin(t * 14) : 0} />
      </group>
      <Post />
    </ThreeCanvas>
  </AbsoluteFill>);
};
