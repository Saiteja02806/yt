// @ts-nocheck
// Design study: old glove (v1) vs new hand (v2), close-up and full body.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {Toon3D} from './toon3d';
import {LOOKS3, CamRig} from './Keynote3D';

const CAMS = {
  close: {pos: [0, 2.72, 4.6], target: [0, 2.66, 0], fov: 30},
  full: {pos: [0, 1.75, 9.5], target: [0, 1.55, 0], fov: 32},
};

export const HandStudy = ({shot = 'close', hands = 'v2'}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: '#E9C9A2'}}>
      <ThreeCanvas width={1920} height={1080} shadows gl={{antialias: true, preserveDrawingBuffer: true}} dpr={1}>
        <color attach="background" args={['#E9C9A2']} />
        <CamRig {...CAMS[shot]} />
        <hemisphereLight args={['#FFF4E6', '#8A6A4A', 1.1]} />
        <directionalLight position={[3, 6, 6]} intensity={1.6} castShadow />
        {shot === 'close' ? (
          <Toon3D look={LOOKS3.jensen} expr="worried" armL="up" armR="up" t={f} hands={hands} />
        ) : (
          <>
            <Toon3D look={LOOKS3.jensen} expr="happy" armL="wave" armR="present" position={[-2.3, 0, 0]} t={f} hands={hands} />
            <Toon3D look={LOOKS3.jensen} expr="focused" armL="down" armR="point" position={[0, 0, 0]} t={f} hands={hands} />
            <Toon3D look={LOOKS3.jensen} expr="smug" armL="hips" armR="hold" position={[2.3, 0, 0]} t={f} hands={hands} />
          </>
        )}
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
