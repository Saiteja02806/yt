// @ts-nocheck
// Review sheets for the fake-cop robbery cast (8 Dec 2026).
import React, {useLayoutEffect} from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {ModernPerson, MODERN_CAST} from '../panic_modern_test/ModernPerson';
import {ModernHead} from '../panic_modern_test/ModernHead';
import {YEN_ROLES as HEIST_ROLES} from './YenCast';

export const Aim = ({target}) => {
  const {camera} = useThree();
  useLayoutEffect(() => { camera.lookAt(...target); camera.updateProjectionMatrix(); }, [camera, target[0], target[1], target[2]]);
  return null;
};
const Lights = ({bg = '#2E3A58'}) => (<group>
  <color attach="background" args={[bg]} />
  <hemisphereLight args={['#FFF8EE', '#6A5A4E', 1.35]} />
  <directionalLight position={[3, 6, 5]} intensity={1.15} color="#FFF4E2" castShadow shadow-mapSize={[2048, 2048]} />
  <directionalLight position={[-4, 3, 2]} intensity={0.45} color="#DCE6FF" />
</group>);
const Wall = () => (<mesh position={[0, 6, -4]} receiveShadow><planeGeometry args={[60, 14]} /><meshStandardMaterial color="#4A5E8C" roughness={1} /></mesh>);
const Floor = () => (<mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[40, 20]} /><meshStandardMaterial color="#C8B89A" roughness={0.95} /></mesh>);
const PROPS = {fake_cop: {propR: 'flare', armR: 'point', armL: 'hip'}, driver: {propR: 'keys', armR: ['hold', 'point', 0.55]}, cashier: {propR: 'cash_box'},
  clerk: {propL: 'ledger', armL: 'hold'}, detective: {propR: 'magnifier', armR: ['show', 'point', 0.45], armL: 'hip'}, worker: {propR: 'envelope', armR: 'wave'}};
const label = (x, text, sub, top) => (
  <div key={text} style={{position: 'absolute', left: x - 118, top, width: 236, textAlign: 'center', fontFamily: 'Segoe UI, system-ui', color: '#241C14'}}>
    <div style={{fontSize: 22, fontWeight: 800}}>{text}</div><div style={{fontSize: 11.5, opacity: 0.85}}>{sub}</div></div>);

export const YenCastLineup = ({turn = 0}) => {
  const {width, height, fps} = useVideoConfig();
  const t = useCurrentFrame() / fps + 0.6;
  const xs = HEIST_ROLES.map((_, i) => (i - 2.5) * 1.0);
  const k = width / (2 * 6.6 * Math.tan(THREE.MathUtils.degToRad(15)) * (width / height));
  return (
    <AbsoluteFill>
      <ThreeCanvas width={width} height={height} shadows camera={{position: [0, 1.15, 6.6], fov: 30}} gl={{antialias: true, toneMapping: THREE.NoToneMapping}}>
        <Aim target={[0, 0.9, 0]} /><Lights /><Wall /><Floor />
        {HEIST_ROLES.map((r, i) => <ModernPerson key={r} role={r} t={t} position={[xs[i], 0, 0]} rotY={turn || (i - 2.5) * -4} face="calm" blink={false} {...PROPS[r]} />)}
      </ThreeCanvas>
      {HEIST_ROLES.map((r, i) => label(width / 2 + xs[i] * k * 0.94, MODERN_CAST[r].label, MODERN_CAST[r].sub, height * 0.86))}
    </AbsoluteFill>
  );
};
export const YenCastBack = () => <YenCastLineup turn={150} />;
export const YenFaces = () => {
  const {width, height} = useVideoConfig();
  const faces = ['calm', 'smug', 'determined', 'scared', 'shock', 'laugh'];
  return (
    <AbsoluteFill>
      <ThreeCanvas width={width} height={height} camera={{position: [0, 0, 10], fov: 22}} gl={{antialias: true, toneMapping: THREE.NoToneMapping}}>
        <Lights />
        {HEIST_ROLES.map((r, j) => faces.map((f, i) => (
          <group key={r + f} position={[(i - 2.5) * 0.62, (2.5 - j) * 0.6 - 0.06, 0]}><ModernHead role={r} skin={MODERN_CAST[r].skin} face={f} diameter={0.4} /></group>)))}
      </ThreeCanvas>
      {faces.map((f, i) => <div key={f} style={{position: 'absolute', top: 6, left: width / 2 + (i - 2.5) * 0.62 * (width / (2 * 10 * Math.tan(THREE.MathUtils.degToRad(11)) * width / height)) - 60, width: 120, textAlign: 'center', color: '#fff', fontFamily: 'Segoe UI', fontWeight: 800, fontSize: 20}}>{f}</div>)}
    </AbsoluteFill>
  );
};
