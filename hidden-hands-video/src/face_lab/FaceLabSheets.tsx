// @ts-nocheck
// Face Lab sheets: turnaround (front / 3-4 / side with proportion guides) and an expression + eye-movement sheet.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {HumanHead, EXPR} from './HumanHead';

const Lights = () => <>
  <hemisphereLight args={['#E8EEF8', '#5A4A40', 0.9]} />
  <directionalLight position={[-2, 3.5, 6]} intensity={3.0} color="#FFF1E0" castShadow shadow-mapSize={[4096, 4096]} shadow-bias={-0.0002} shadow-normalBias={0.02} shadow-radius={6} />
  <directionalLight position={[4, 1.5, 3]} intensity={1.3} color="#CFE0FF" />
  <directionalLight position={[0, -1, 6]} intensity={0.5} color="#FFE8DC" />
  <directionalLight position={[0, 3, -5]} intensity={1.6} color="#FFE6C8" />
</>;
const Label = ({children, x, y}) => <div style={{position: 'absolute', left: x, top: y, transform: 'translateX(-50%)', font: '600 30px Segoe UI, sans-serif', color: '#E8E4DE'}}>{children}</div>;
const BG = 'radial-gradient(circle at 50% 40%, #4A5260 0%, #22262E 75%)';

export const FaceTurn = () => <AbsoluteFill style={{background: BG}}>
  <ThreeCanvas width={1920} height={1080} shadows camera={{position: [0, -0.15, 9.5], fov: 30}} gl={{toneMapping: THREE.ACESFilmicToneMapping, antialias: true}}>
    <Lights />
    <HumanHead position={[-2.6, 0, 0]} guides />
    <HumanHead position={[0, 0, 0]} rotation={[0, -0.6, 0]} />
    <HumanHead position={[2.6, 0, 0]} rotation={[0, -Math.PI / 2, 0]} />
  </ThreeCanvas>
  <Label x={440} y={960}>front + proportion guides</Label><Label x={960} y={960}>three-quarter</Label><Label x={1480} y={960}>side</Label>
</AbsoluteFill>;

const LIST = ['neutral', 'smile', 'laugh', 'surprised', 'angry', 'sad', 'worried', 'smug'];
export const FaceExpr = () => <AbsoluteFill style={{background: BG}}>
  <ThreeCanvas width={1920} height={1080} shadows camera={{position: [0, -0.3, 11.5], fov: 30}} gl={{toneMapping: THREE.ACESFilmicToneMapping, antialias: true}}>
    <Lights />
    {LIST.map((k, i) => <HumanHead key={k} expr={k} position={[(i % 4 - 1.5) * 2.45, i < 4 ? 1.35 : -1.75, 0]} rotation={[0, -0.25, 0]} scale={1.0} body={false} />)}
  </ThreeCanvas>
  {LIST.map((k, i) => <Label key={k} x={300 + (i % 4) * 440} y={i < 4 ? 500 : 1010}>{k}</Label>)}
</AbsoluteFill>;

// one big head for close inspection: props rotY (deg), hair, expr, lightSide
export const FaceView = ({rotY = 0, hair = 'short', expr = 'neutral', gaze = null}) => <AbsoluteFill style={{background: BG}}>
  <ThreeCanvas width={1080} height={1080} shadows camera={{position: [0, 0, 6.2], fov: 26}} gl={{toneMapping: THREE.ACESFilmicToneMapping, antialias: true}}>
    <Lights />
    <HumanHead position={[0, 0.25, 0]} rotation={[0, rotY * Math.PI / 180, 0]} hair={hair} expr={expr} gaze={gaze} />
  </ThreeCanvas>
</AbsoluteFill>;
