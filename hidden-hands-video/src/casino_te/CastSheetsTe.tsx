// @ts-nocheck
// Ep 11 Telugu: new Ricks cast check sheets (lineup + every expression per role). Render with --public-dir D:\ep11-te\public
import React, {useMemo} from 'react';
import {AbsoluteFill} from 'remotion';
import {Actor, preloadCast} from '../robots/RobotsKit';
import {CAST} from '../robots/castSpec';
import {Canvas9x16, Cam, Lights, B} from '../robots/Stage';
import {Floor, Wall} from '../robots/SetKit';

export const ROLES11 = ['c11_star', 'c11_friend', 'c11_dealer', 'c11_boss', 'c11_judge'];
const CasinoBack = () => (
  <>
    <Floor size={30} colA="#1E6B45" colB="#1A6140" grout="#0F3E2A" cells={2} />
    <Wall pos={B(0, 3, 2.5)} size={[30, 6]} color="#8A2A2E" />
  </>
);

export const CastLineup11 = () => {
  useMemo(() => preloadCast(ROLES11), []);
  const poses = [['hips', 'show'], ['down', 'wave'], ['hold', 'hold'], ['hips', 'hips'], ['down', 'down']];
  const faces = ['smirk', 'smile', 'calm', 'smug', 'stern'];
  return (
    <AbsoluteFill>
      <Canvas9x16>
        <Lights mood="indoor_warm" />
        <Cam pos={B(0, -6.4, 1.2)} target={B(0, 0, 0.8)} lens={42} />
        <CasinoBack />
        {ROLES11.map((r, i) => (
          <Actor key={r} role={r} face={faces[i]} position={B((i - 2) * 0.9, 0, 0)} armL={poses[i][0]} armR={poses[i][1]} />
        ))}
      </Canvas9x16>
    </AbsoluteFill>
  );
};

export const Faces11 = ({role = 'c11_star'}) => {
  useMemo(() => preloadCast([role]), [role]);
  const fs = CAST[role].faces.filter((f) => f !== 'blink');
  const n = fs.length;
  return (
    <AbsoluteFill>
      <Canvas9x16>
        <Lights mood="indoor_warm" />
        <Cam pos={B(0, -0.6 - n * 0.62, 1.25)} target={B(0, 0, 1.15)} lens={40} />
        <CasinoBack />
        {fs.map((f, i) => <Actor key={f} role={role} face={f} position={B((i - (n - 1) / 2) * 0.62, 0, 0)} armL="hips" armR="hips" />)}
      </Canvas9x16>
    </AbsoluteFill>
  );
};
