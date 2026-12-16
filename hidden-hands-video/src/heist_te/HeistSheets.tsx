// @ts-nocheck
// Review sheets for the grass-shop heist cast and sets (7 Dec 2026).
import React, {useLayoutEffect} from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {ModernPerson, MODERN_CAST} from '../panic_modern_test/ModernPerson';
import {ModernHead} from '../panic_modern_test/ModernHead';
import {HEIST_ROLES} from './HeistCast';

export const Aim = ({target}) => {
  const {camera} = useThree();
  useLayoutEffect(() => { camera.lookAt(...target); camera.updateProjectionMatrix(); }, [camera, target[0], target[1], target[2]]);
  return null;
};
const Lights = ({bg = '#33405A'}) => (<group>
  <color attach="background" args={[bg]} />
  <hemisphereLight args={['#FFF8EE', '#6A5A4E', 1.35]} />
  <directionalLight position={[3, 6, 5]} intensity={1.15} color="#FFF4E2" castShadow shadow-mapSize={[2048, 2048]} />
  <directionalLight position={[-4, 3, 2]} intensity={0.45} color="#DCE6FF" />
</group>);
const Wall = () => (<mesh position={[0, 6, -4]} receiveShadow><planeGeometry args={[60, 14]} /><meshStandardMaterial color="#3A4660" roughness={1} /></mesh>);
const Floor = () => (<mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[40, 20]} /><meshStandardMaterial color="#4A5064" roughness={0.95} /></mesh>);
const PROPS = {boss: {propR: 'map', armL: 'hip'}, digger_big: {propR: 'shovel'}, digger_thin: {propL: 'sack'}, shopman: {propR: 'grass_roll', armR: 'hold'},
  guard: {propR: 'coffee', armR: 'hold'}, cardealer: {propL: 'keys', armR: 'wave'}, cop: {propR: 'notebook', armR: 'show', armL: 'hold'}};
const label = (x, text, sub, top) => (
  <div key={text} style={{position: 'absolute', left: x - 125, top, width: 250, textAlign: 'center', fontFamily: 'Segoe UI, system-ui', color: '#F6F2EA', textShadow: '0 2px 6px rgba(0,0,0,.6)'}}>
    <div style={{fontSize: 22, fontWeight: 800}}>{text}</div><div style={{fontSize: 12.5, opacity: 0.85}}>{sub}</div></div>);

export const HeistCastLineup = ({turn = 0}) => {
  const {width, height, fps} = useVideoConfig();
  const t = useCurrentFrame() / fps + 0.6;
  const xs = HEIST_ROLES.map((_, i) => (i - 3) * 1.05);
  const k = width / (2 * 9 * Math.tan(THREE.MathUtils.degToRad(15)) * (width / height));
  return (
    <AbsoluteFill>
      <ThreeCanvas width={width} height={height} shadows camera={{position: [0, 1.25, 9], fov: 30}} gl={{antialias: true, toneMapping: THREE.NoToneMapping}}>
        <Aim target={[0, 0.95, 0]} /><Lights /><Wall /><Floor />
        {HEIST_ROLES.map((r, i) => <ModernPerson key={r} role={r} t={t} position={[xs[i], 0, 0]} rotY={turn || (i - 3) * -4} face="calm" blink={false} {...PROPS[r]} />)}
      </ThreeCanvas>
      {HEIST_ROLES.map((r, i) => label(width / 2 + xs[i] * k * 0.94, MODERN_CAST[r].label, MODERN_CAST[r].sub, height * 0.83))}
    </AbsoluteFill>
  );
};
export const HeistCastBack = () => <HeistCastLineup turn={150} />;
export const HeistFaces = () => {
  const {width, height} = useVideoConfig();
  const faces = ['calm', 'smug', 'determined', 'scared', 'shock', 'laugh'];
  return (
    <AbsoluteFill>
      <ThreeCanvas width={width} height={height} camera={{position: [0, 0, 10], fov: 22}} gl={{antialias: true, toneMapping: THREE.NoToneMapping}}>
        <Lights />
        {HEIST_ROLES.map((r, j) => faces.map((f, i) => (
          <group key={r + f} position={[(i - 2.5) * 0.62, (3 - j) * 0.56 + 0.02, 0]}><ModernHead role={r} skin={MODERN_CAST[r].skin} face={f} diameter={0.44} /></group>)))}
      </ThreeCanvas>
      {faces.map((f, i) => <div key={f} style={{position: 'absolute', top: 6, left: width / 2 + (i - 2.5) * 0.62 * (width / (2 * 10 * Math.tan(THREE.MathUtils.degToRad(11)) * width / height)) - 60, width: 120, textAlign: 'center', color: '#fff', fontFamily: 'Segoe UI', fontWeight: 800, fontSize: 20}}>{f}</div>)}
    </AbsoluteFill>
  );
};
