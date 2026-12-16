// @ts-nocheck
// Face Lab v2 sheets: the raymarched SDF head (SdfHead.tsx).
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {SdfHead, SDF_EXPR} from './SdfHead';

const BG = 'radial-gradient(circle at 50% 40%, #5A5F68 0%, #2A2D33 75%)';
const GL = {toneMapping: THREE.NoToneMapping, antialias: true};
const lbl = (t, x, y, w) => <div style={{position: 'absolute', left: x, top: y, width: w, textAlign: 'center', color: '#E8E6E1', font: '600 30px Segoe UI'}}>{t}</div>;

export const SdfTurn = () => <AbsoluteFill style={{background: BG}}>
  <ThreeCanvas width={1920} height={1080} camera={{position: [0, -0.2, 9.5], fov: 30}} gl={GL}>
    <SdfHead position={[-2.6, 0.1, 0]} />
    <SdfHead position={[0, 0.1, 0]} rotation={[0, 0.65, 0]} />
    <SdfHead position={[2.6, 0.1, 0]} rotation={[0, Math.PI / 2, 0]} />
  </ThreeCanvas>
  {lbl('front', 160, 1000, 640)}{lbl('three-quarter', 640, 1000, 640)}{lbl('side', 1120, 1000, 640)}
</AbsoluteFill>;

export const SdfExpr = () => {
  const keys = Object.keys(SDF_EXPR);
  return <AbsoluteFill style={{background: BG}}>
    <ThreeCanvas width={1920} height={1080} camera={{position: [0, -0.1, 12], fov: 30}} gl={GL}>
      {keys.map((k, i) => <SdfHead key={k} expr={k} bust={false} position={[-4.2 + (i % 4) * 2.8, i < 4 ? 1.35 : -1.75, 0]} rotation={[0, Math.atan2(4.2 - (i % 4) * 2.8, 12) + 0.3, 0]} scale={1.05} />)}
    </ThreeCanvas>
    {keys.map((k, i) => lbl(k, 120 + (i % 4) * 440, i < 4 ? 470 : 1000, 360))}
  </AbsoluteFill>;
};

export const SdfView = ({rotY = 0, rotX = 0, expr = 'neutral', gaze = null, dist = 6.2}) => <AbsoluteFill style={{background: BG}}>
  <ThreeCanvas width={1080} height={1080} camera={{position: [0, 0, dist], fov: 26}} gl={GL}>
    <SdfHead expr={expr} gaze={gaze} position={[0, 0.05, 0]} rotation={[rotX, rotY, 0]} />
  </ThreeCanvas>
</AbsoluteFill>;

// eye movement + blink strip: same face, the eyes do the acting
export const SdfEyes = () => {
  const G = [['look left', [-1, 0], 0], ['centre', [0, 0], 0], ['look right', [1, 0], 0], ['look up', [0, 0.8], 0], ['look down', [0, -0.8], 0], ['half blink', [0, 0], 0.45], ['blink', [0, 0], 1.0]];
  return <AbsoluteFill style={{background: BG}}>
    <ThreeCanvas width={1920} height={540} camera={{position: [0, 0, 9], fov: 22}} gl={GL}>
      {G.map(([k, g, b], i) => <SdfHead key={k} gaze={g} blink={b} bust={false} position={[-4.2 + i * 1.4, -0.2, 0]} rotation={[0, 0.15, 0]} scale={0.62} />)}
    </ThreeCanvas>
    {G.map(([k], i) => lbl(k, 960 + (-4.2 + i * 1.4) * 154 - 125, 470, 250))}
  </AbsoluteFill>;
};
