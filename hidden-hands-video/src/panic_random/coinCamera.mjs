import {handlingTake} from './coinHandling.mjs';

export const COIN_CAMERA_CUTS = [18, 49, 292, 315, 343];

const ease = t => t * t * (3 - 2 * t);
const weight = (frame, a, b) => ease(Math.max(0, Math.min(1, (frame - a) / (b - a))));

export function coinCamera(frame) {
  if (frame >= 18 && frame < 49) {
    const coin = handlingTake(0, frame, false);
    const x = coin.at[0];
    const y = coin.at[1];
    const z = coin.at[2];
    return {shot: 'first-pickup', position: [x - 0.09, 1.83, z + 0.93],
      target: [x - 0.04, y - 0.01, z], fov: 47};
  }
  if (frame < 292) {
    return {shot: 'board', position: [0.04 + 0.065 * Math.sin(frame / 60), 2.60 - 0.045 * Math.sin(frame / 100), 0.95],
      target: [0.012, 0.828, 0.10], fov: 77};
  }
  const {at: [x, y, z]} = handlingTake(3, frame, true);
  if (frame < 315) {
    const t = weight(frame, 292, 314);
    return {shot: 'pickup', position: [x + 0.19 - 0.06 * t, 1.69, z + 0.86],
      target: [x + 0.05, y - 0.055, z - 0.02], fov: 46};
  }
  if (frame < 343) {
    const t = weight(frame, 315, 342);
    return {shot: 'toss', position: [0.54 - 0.12 * t, 1.68 + 0.14 * t, 1.03 - 0.11 * t],
      target: [x + 0.015, y - 0.055, z - 0.075], fov: 44};
  }
  const t = weight(frame, 343, 371);
  return {shot: 'landing', position: [0.27 - 0.21 * t, 1.68 + 0.30 * t, 0.84 + 0.67 * t],
    target: [0.33 - 0.43 * t, 0.90 - 0.05 * t, -0.17], fov: 46 + 17 * t};
}
