import {COIN_RADIUS, COIN_SEQUENCES, COIN_THICKNESS, coinCenter} from './layout.mjs';

const landings = [44, 64, 85, 103, 139, 154, 171, 185];
export const coinSupply = side => [side * 0.55, 0.86, 0.449];
const mix = (a, b, t) => a.map((value, axis) => value + (b[axis] - value) * t);
const progress = (frame, from, to) => Math.max(0, Math.min(1, (frame - from) / (to - from)));
const ease = t => t * t * (3 - 2 * t);

export function handlingTake(id, frame, finish) {
  const row = id < 4 ? 0 : 1;
  const column = id % 4;
  const side = column < 2 ? -1 : 1;
  const target = coinCenter(row, column);
  const face = COIN_SEQUENCES[row][column];
  const land = finish ? 352 : landings[id];
  const release = finish ? 321 : land - 12;
  const grip = release - (finish ? 17 : 6);
  const reach = grip - (finish ? 10 : 4);
  const retreat = finish ? 8 : 4;
  const supply = coinSupply(side);
  if (!finish) {
    // Each hand takes coins from the top of its four-coin supply.
    const earlierPicks = row * 2 + column % 2;
    supply[1] += (3 - earlierPicks) * 0.038;
  }
  const launch = [target[0] + side * (finish ? 0.115 : 0.035), finish ? 1.17 : 1.04, target[2] + (finish ? 0.10 : 0.055)];
  const tilt = finish ? -0.64 : -0.37;
  const outside = [side * 0.98, 0.98, 0.52];
  let at = supply;
  let spin = 0;
  if (frame >= grip && frame < release) {
    const t = ease(progress(frame, grip, release));
    at = mix(supply, launch, t);
    spin = tilt * t;
  } else if (frame >= release && frame < land) {
    const p = progress(frame, release, land);
    at = mix(launch, target, p);
    spin = (1 - p) * tilt + 2 * Math.PI * p;
    at[1] += (finish ? 0.23 : 0.08) * 4 * p * (1 - p);
    const clearance = COIN_RADIUS * Math.abs(Math.sin(spin)) + COIN_THICKNESS / 2 * (Math.abs(Math.cos(spin)) - 1);
    at[1] = Math.max(at[1], target[1] + clearance);
  } else if (frame >= land) {
    at = target;
  }
  let hand = null;
  if (frame >= reach && frame < release + retreat) {
    const rimOffset = side * (COIN_RADIUS - 0.021);
    const rim = [at[0] + rimOffset, at[1], at[2]];
    if (frame < grip) {
      hand = {tip: mix(outside, rim, ease(progress(frame, reach, grip))), spin: 0, opening: 1 - ease(progress(frame, grip - 3, grip))};
    } else if (frame <= release) {
      hand = {tip: rim, spin, opening: 0};
    } else {
      const u = ease(progress(frame, release, release + retreat));
      const start = [launch[0] + rimOffset, launch[1], launch[2]];
      hand = {tip: mix(start, outside, u), spin: tilt * (1 - u), opening: ease(progress(frame, release, release + 3))};
      hand.tip[1] += 0.09 * Math.sin(Math.PI * u);
    }
    hand.side = side;
  }
  return {face, at, spin, hand, held: frame >= grip && frame <= release, phase: {reach, grip, release, land}};
}

export function coinHandling(frame, finish) {
  const ids = finish ? [3] : landings.map((_, i) => i);
  return ids.map(id => ({id, ...handlingTake(id, frame, finish)}));
}
