// @ts-nocheck
// Episode 1 thumbnail: Jensen (caricature) worried under a stage light, red falling arrow, "14 DAYS".
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {Stage, CamRig, useFontsReady} from './Keynote3D';
import {Post} from './Sets3D';
import {OSWALD} from '../kit';

export const Thumb1 = () => {
  const ready = useFontsReady();
  return (
    <AbsoluteFill style={{background: '#06080A'}}>
      {ready && (
        <ThreeCanvas width={1920} height={1080} shadows flat gl={{antialias: true, preserveDrawingBuffer: true}} dpr={1}>
          <color attach="background" args={['#06080A']} />
          <CamRig pos={[0.4, 2.75, 4.6]} target={[1.55, 2.5, 0.6]} fov={30} />
          <Stage f={0} expr="shocked" dim={0.35} />
          <Post focus={4.3} range={1.6} bokeh={7} bloom={0.9} />
        </ThreeCanvas>
      )}
      <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
        <defs>
          <linearGradient id="shade" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#000" stopOpacity="0.85" />
            <stop offset="0.55" stopColor="#000" stopOpacity="0.15" />
            <stop offset="1" stopColor="#000" stopOpacity="0" />
          </linearGradient>
        </defs>
        <rect width="1920" height="1080" fill="url(#shade)" />
        <path d="M 120 250 L 380 330 L 520 300 L 760 760" fill="none" stroke="#FF3B3B" strokeWidth="34" strokeLinejoin="round" strokeLinecap="round" />
        <path d="M 760 760 L 650 700 M 760 760 L 790 640" stroke="#FF3B3B" strokeWidth="34" strokeLinecap="round" />
        <text x="90" y="1000" fill="#F2C14E" fontFamily={OSWALD} fontWeight="700" fontSize="230" letterSpacing="6" stroke="#06080A" strokeWidth="16" paintOrder="stroke">
          14 DAYS
        </text>
        <g transform="translate(110 120) rotate(-4)">
          <rect x="0" y="-70" width="560" height="96" rx="10" fill="none" stroke="#FF3B3B" strokeWidth="9" />
          <text x="280" y="2" textAnchor="middle" fill="#FF3B3B" fontFamily={OSWALD} fontWeight="700" fontSize="64" letterSpacing="8">
            SECRET FILE
          </text>
        </g>
      </svg>
    </AbsoluteFill>
  );
};
