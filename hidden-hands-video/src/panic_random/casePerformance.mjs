import {LIFT_CUES} from './liftMotion.mjs';

const ramp = (frame, from, to) => {
  const t = Math.max(0, Math.min(1, (frame - from) / (to - from)));
  return t * t * (3 - 2 * t);
};
const beat = (frame, a, b, c, d) => ramp(frame, a, b) * (1 - ramp(frame, c, d));

export function clerkPerformance(frame) {
  const write = beat(frame, 3, 26, 41, 50);
  const recoil = beat(frame, 155, 163, 170, 190);
  const settle = ramp(frame, 174, 210);
  return {
    reachR: [0.09 * write + 0.12 * recoil, -0.12 * write + 0.18 * recoil, 0.13 * write - 0.06 * recoil],
    reachL: [-0.035 * write - 0.105 * recoil, -0.035 * write + 0.16 * recoil, 0.075 * write + 0.078 * settle],
    weightShift: 0.04 * write - 0.063 * recoil + 0.026 * settle,
    lean: 4 + 13 * write - 15 * recoil + 1.3 * Math.sin(frame / 8),
    headTurn: -7 * write + 14 * recoil - 8 * settle,
  };
}

export function examinerPerformance(frame) {
  const {one, ten, nineteen, reaction} = LIFT_CUES;
  const point = beat(frame, one - 31, one, nineteen + 5, nineteen + 33);
  const climb = ramp(frame, ten - 5, nineteen + 3);
  const explain = beat(frame, reaction - 8, reaction + 7, reaction + 21, reaction + 58);
  const anticipation = beat(frame, one - 50, one - 35, one - 27, one - 12);
  return {
    gesture: 'hold',
    reachR: [0.27 * point + 0.18 * explain, point * (-0.065 + 0.40 * climb) + 0.21 * explain,
      -0.12 * point + 0.12 * explain],
    reachL: [0.010 * explain, 0.17 * explain, 0.075 * anticipation + 0.13 * explain],
    weightShift: -0.027 * anticipation + 0.050 * point - 0.022 * explain,
    yawDelta: 13 * point - 15 * explain,
    leanDelta: 6 * point - 11 * explain,
    tiltDelta: -7 * point + 12 * explain,
  };
}

