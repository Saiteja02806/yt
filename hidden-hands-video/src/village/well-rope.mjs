import * as THREE from 'three';

export const ropeRadius = 0.009;
export const pullStart = 59.9;
export const pullEnd = 62.2;
const gripTop = [0.798, 0.949, 0.818];
const gripBottom = [gripTop[0], 0.777, gripTop[2]];
const period = 1.08;
export const travelPerCycle = 0.212;
const smooth = (x) => {
  const u = THREE.MathUtils.clamp(x, 0, 1);
  return u * u * (3 - 2 * u);
};
const v = (x, y, z) => new THREE.Vector3(x, y, z);

// The lead into the vertical section and the slack below it share its tangent.
// No part of the rope path is derived from an independently animated wrist.
export function makePullRope() {
  const top = v(...gripTop), bottom = v(...gripBottom);
  const path = new THREE.CurvePath();
  path.add(new THREE.CubicBezierCurve3(v(0.075, 1.37, 0.032), v(0.34, 1.34, 0.28),
    top.clone().add(v(0, 0.23, 0)), top));
  path.add(new THREE.LineCurve3(top, bottom));
  path.add(new THREE.CubicBezierCurve3(bottom, bottom.clone().add(v(0, -0.19, 0)),
    v(0.78, 0.26, 0.86), v(0.66, 0.17, 0.98)));
  return path;
}

export const ropeFeed = (time) => (time-pullStart) * travelPerCycle / period;

export function pullPhase(time, side) {
  const elapsed = (time-pullStart) / period + 0.18 + (side > 0 ? 0.5 : 0);
  const phase = elapsed - Math.floor(elapsed);
  const endOfStroke = 0.64;
  const returning = (phase - endOfStroke) / (1 - endOfStroke);
  const recovery = Math.max(0, Math.sin(Math.PI * THREE.MathUtils.clamp(returning, 0, 1)));
  // Hermite return joins the closed-hand stroke at the same downward velocity.
  const climb = phase <= endOfStroke ? 0 : travelPerCycle * smooth(returning);
  const height = gripTop[1] - 0.026 - phase * travelPerCycle + climb;
  const release = smooth((phase - 0.54) / 0.10);
  const close = smooth((phase - 0.90) / 0.10);
  return {
    anchor: [gripTop[0], height, gripTop[2]],
    clench: 1 - release + close,
    recovery,
  };
}
