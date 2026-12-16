// @ts-nocheck
// Adapter: the old oilkit9 <Person> API (Z-up world, -Y front, arm specs) drawn with the NEW Ricks cast (RobotsKit Actor).
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Actor} from '../robots/RobotsKit';

const ROLE = {c_star: 'c11_star', c_friend: 'c11_friend', c_dealer: 'c11_dealer', c_boss: 'c11_boss', c_judge: 'c11_judge'};
const arm = (spec) => (spec && Array.isArray(spec) && Array.isArray(spec[0]) ? {old: spec} : spec);

export const PersonTe = ({look, face, pos = [0, 0, 0], rot = 0, armR, armL, lean = 0, side = 0, turn = 0, tilt = 0, walk = null, bob = 0, propR, propL, blinkSeed = 0, noFan = false}) => {
  const f = useCurrentFrame();
  const role = ROLE[look] || look;
  const blink = ((f + blinkSeed * 37) % 83) < 3;
  return (
    <group position={pos} rotation={[Math.PI / 2, 0, 0]}>
      <Actor role={role} face={blink ? 'blink' : face} rotY={rot} armR={armR ? arm(armR) : 'down'} armL={armL ? arm(armL) : 'down'}
        lean={lean} side={side} headTurn={turn} headTilt={tilt} walk={walk === null ? null : walk * Math.PI * 2} bob={bob}
        propR={propR || null} propL={propL || null} noFan={noFan} breathe={f * 0.13 + blinkSeed} />
    </group>
  );
};
