// @ts-nocheck
// PANIC LAB set check: the house-and-yard set with the cast, from the key camera views of the shot plan.
// shot: 'wide' (shot 1), 'door' (shot 5), 'window' (shot 2/3 outside), 'street' (shot 12)
import React, {useLayoutEffect, useRef, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useFrame, useThree} from '@react-three/fiber';
import {PanicToon, PL_LOOKS} from './PanicCast';
import {YardSet, MedBag} from './PanicYard';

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
    camera.far = 900;
    camera.lookAt(...look);
    camera.updateProjectionMatrix();
  }, [pos.join(), look.join(), fov]);
  return null;
};

// the yard crowd: the three named zombies plus recoloured extras (same kit)
export const YARD_ZOMBIES = [
  {look: 'zOffice', pos: [-4.5, 0, 9], rot: 0.6, arms: ['reach', 'dangle'], expr: 'zombie_hungry'},
  {look: 'zTee', pos: [5.0, 0, 13.5], rot: -0.9, arms: ['dangle', 'reach'], expr: 'zombie_shut', drag: 0.35},
  {look: 'zOveralls', pos: [-8.5, 0, 16.5], rot: 2.4, arms: ['dangle', 'dangle'], expr: 'zombie_hungry', drag: 0.25},
  {look: 'zTee', pos: [9.5, 0, 8.0], rot: -2.2, arms: ['reach', 'reach'], expr: 'zombie_hungry', scale: 0.95},
  {look: 'zOffice', pos: [-1.0, 0, 18.5], rot: 3.0, arms: ['dangle', 'reach'], expr: 'zombie_shut', scale: 1.04},
  {look: 'zOveralls', pos: [13.0, 0, 17.0], rot: -1.6, arms: ['reach', 'dangle'], expr: 'zombie_shut', scale: 0.92},
  {look: 'zTee', pos: [-13.5, 0, 6.5], rot: 1.2, arms: ['dangle', 'dangle'], expr: 'zombie_hungry', scale: 1.06},
  {look: 'zOffice', pos: [3.0, 0, 26.5], rot: 0.2, arms: ['reach', 'reach'], expr: 'zombie_hungry', scale: 0.98},
];

const CAMS = {
  colony: {pos: [0, 58, 62], look: [0, 0, 8], fov: 52},   // shot 1 opener: above the street, both rows of houses, zombies everywhere   // shot 1 opener: the whole street, zombies everywhere
  wide: {pos: [6, 26, 52], look: [0, 3, 6], fov: 34},
  door: {pos: [0.6, 2.2, 1.4], look: [1.2, 1.0, 14], fov: 52},
  window: {pos: [7.5, 4.2, 6.5], look: [5.2, 3.8, 0], fov: 40},
  street: {pos: [-3, 9, -2], look: [2, 1, 30], fov: 46},
};

export const YardPL = ({shot = 'wide'}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: '#141C38'}}>
      <ThreeCanvas width={1080} height={1920} shadows gl={{antialias: true, preserveDrawingBuffer: true}} dpr={1}>
        <DrawGate />
        <Cam {...CAMS[shot]} />
        <YardSet>
          <MedBag />
          {YARD_ZOMBIES.map((z, i) => (
            <PanicToon key={i} look={PL_LOOKS[z.look]} expr={z.expr} armL={z.arms[0]} armR={z.arms[1]} position={z.pos} rotation={[0, z.rot, 0]} scale={z.scale || 1} drag={z.drag || 0} t={f + i * 13} />
          ))}
          <PanicToon look={PL_LOOKS.hero} expr="worried" armL="hug" armR="hug" position={[-2.2, 0.6, 1.6]} rotation={[0, 0.2, 0]} t={f} />
        </YardSet>
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
