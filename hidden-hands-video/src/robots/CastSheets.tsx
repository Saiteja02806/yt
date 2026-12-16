// @ts-nocheck
// Three.js versions of the Blender cast check sheets (lineup, robot faces) for a side-by-side parity check.
import React, {useMemo} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Actor, preloadCast} from './RobotsKit';
import {Canvas9x16, Cam, Lights, B} from './Stage';
import {Floor, Wall} from './SetKit';

const LINEUP = [['yuva', 'calm'], ['robot_street', 'idle'], ['amma', 'calm'], ['robot_home', 'happy'], ['office', 'calm'],
  ['robot_factory', 'work'], ['student', 'happy'], ['shopkeeper', 'calm'], ['crowd_a', 'normal'], ['crowd_b', 'normal'], ['crowd_c', 'normal']];

export const CastLineup = () => {
  useMemo(() => preloadCast(), []);
  const n = LINEUP.length;
  return (
    <AbsoluteFill>
      <Canvas9x16>
        <Lights mood="indoor_warm" />
        <Cam pos={B(0, -11.2, 1.3)} target={B(0, 0, 0.8)} lens={42} />
        <Floor size={30} colA="#86AED4" colB="#7DA3C9" />
        <Wall pos={B(0, 3, 2.5)} size={[30, 6]} color="#7B95BF" />
        {LINEUP.map(([r, f], i) => (
          <Actor key={i} role={r} face={f} position={B((i - (n - 1) / 2) * 0.78, 0, 0)} armL="hips" armR={i % 2 ? 'hips' : 'wave'} />
        ))}
      </Canvas9x16>
    </AbsoluteFill>
  );
};

export const RobotFaces = () => {
  useMemo(() => preloadCast(['robot_street', 'robot_home', 'robot_factory']), []);
  const ex = ['idle', 'happy', 'work', 'scan', 'blink', 'off'];
  return (
    <AbsoluteFill>
      <Canvas9x16>
        <Lights mood="indoor_warm" />
        <Cam pos={B(0, -5.0, 1.15)} target={B(0, 0, 1.12)} lens={40} />
        <Floor size={30} colA="#86AED4" colB="#7DA3C9" />
        <Wall pos={B(0, 3, 2.5)} size={[30, 6]} color="#7B95BF" />
        {ex.map((e, i) => <Actor key={i} role="robot_street" face={e} position={B((i - 2.5) * 0.62, 0, 0)} armL="hips" armR="hips" />)}
      </Canvas9x16>
    </AbsoluteFill>
  );
};

// a quick motion test: walking pair, head turn + face flash (hook beat)
export const WalkTest = () => {
  useMemo(() => preloadCast(['yuva', 'robot_street', 'crowd_a', 'robot_home']), []);
  const f = useCurrentFrame();
  const ph = f * 0.42;
  const z = -2 + f * 0.035;
  const turn = Math.min(1, Math.max(0, (f - 40) / 6));
  return (
    <AbsoluteFill>
      <Canvas9x16>
        <Lights mood="day_street" />
        <Cam pos={[1.3, 1.25, z + 3.2]} target={[0, 1.0, z]} lens={30} />
        <Floor size={40} colA="#D2C6B6" colB="#C4B8A6" />
        <Actor role="yuva" face={turn > 0.5 ? 'shock' : 'curious'} position={[0, 0, z]} walk={turn > 0.5 ? null : ph} />
        <Actor role="robot_street" face={turn > 0.5 ? 'idle' : 'off'} position={[0.62, 0, z + 0.1]} walk={turn > 0.5 ? null : ph + 1} headTurn={-160 + turn * 135} />
        <Actor role="crowd_a" face="normal" position={[-0.7, 0, z - 0.4]} walk={ph + 2} />
        <Actor role="robot_home" face={turn > 0.5 ? 'happy' : 'off'} position={[-0.6, 0, z + 0.5]} walk={turn > 0.5 ? null : ph + 3} headTurn={160 - turn * 140} />
      </Canvas9x16>
    </AbsoluteFill>
  );
};
