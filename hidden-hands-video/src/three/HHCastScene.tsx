// @ts-nocheck
// HIDDEN HANDS: character style options (user, 16 Nov 2026). Eight story archetypes in the Toon4 kit,
// each with its own silhouette (build, hat or hair, one costume colour + pattern, a signature item).
import React, {useRef, useState, useLayoutEffect} from 'react';
import {AbsoluteFill, continueRender, delayRender} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useFrame, useThree} from '@react-three/fiber';
import {Toon4, LOOKS4} from './toon4';

const Gate = () => { const [h] = useState(() => delayRender('draw')); const n = useRef(0); useFrame(() => { n.current += 1; if (n.current === 4) continueRender(h); }); return null; };
const Cam = () => { const {camera} = useThree(); useLayoutEffect(() => { camera.position.set(0, 2.8, 24); camera.fov = 30; camera.lookAt(0, 2.5, 0); camera.updateProjectionMatrix(); }, []); return null; };

export const HH_ARCHETYPES = [
  ['The victim (engineer)', LOOKS4.engineer, 'happy', 'wave', 'down'],
  ['The con artist', LOOKS4.recruiter, 'smug', 'present', 'hips'],
  ['The fake boss', LOOKS4.fakeboss, 'neutral', 'point', 'hips'],
  ['The hacker', LOOKS4.hacker, 'smug', 'down', 'down'],
  ['The banker', {outfit: 'suit', coat: '#7A7F8C', sleeve: '#7A7F8C', tie: '#2F5FA8', hair: 'sides', hairColor: '#C9C3B8', glasses: true, beard: 'mustache', bw: 1.15, bh: 0.98}, 'worried', 'down', 'hips'],
  ['The detective', {outfit: 'suit', coat: '#B08850', sleeve: '#B08850', tie: '#5A2E1A', hat: 'cap', hatColor: '#5A4430', hair: 'sides', hairColor: '#2A2420', beard: 'stubble', bh: 1.05, lh: 1.05}, 'focused', 'chin', 'down'],
  ['The heist crew', LOOKS4.thief, 'smug', 'hold', 'down'],
  ['The police', LOOKS4.police, 'neutral', 'down', 'hips'],
];
export const CastHHStyles = () => (
  <AbsoluteFill style={{background: '#EADBC4'}}>
    <ThreeCanvas width={1920} height={1080} shadows gl={{antialias: true, preserveDrawingBuffer: true}} dpr={1}>
      <Gate /><Cam />
      <color attach="background" args={['#EADBC4']} />
      <hemisphereLight args={['#FFF4E2', '#9C7B58', 1.4]} />
      <directionalLight position={[4, 8, 7]} intensity={2.0} castShadow />
      {HH_ARCHETYPES.map(([n, L, e, aR, aL], i) => <Toon4 key={n} look={L} expr={e} armR={aR} armL={aL} position={[-9.45 + i * 2.7, 0, 0]} t={i * 17} />)}
    </ThreeCanvas>
    {HH_ARCHETYPES.map(([n], i) => (
      <div key={n} style={{position: 'absolute', top: 800, left: 960 + (-9.45 + i * 2.7) * 84.8 - 110, width: 220, textAlign: 'center', fontFamily: 'Arial', fontWeight: 700, fontSize: 22, color: '#2A2018'}}>{n}</div>
    ))}
  </AbsoluteFill>
);
