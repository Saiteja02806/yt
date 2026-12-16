import {COIN_SEQUENCES} from './layout.mjs';

export const ODDS_INSERT_START = 234;
export const ODDS_INSERT_END = 292;
export const ODDS_ROWS = ['THHT', 'TTHH', ...COIN_SEQUENCES, 'HTTH', 'TTHT'];
export const ODDS_BOARD_SIZE = [1.23, 2.22];
export const ODDS_FOCUS_ROW = 2;
export const oddsRowZ = index => (index - 2.5) * 0.304;
export const oddsCoinX = index => -0.408 + index * 0.191;
const ease = (frame, a, b) => {
  const t = Math.max(0, Math.min(1, (frame - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
export const oddsCamera = frame => ({
  position: [0.010 - 0.012 * ease(frame, ODDS_INSERT_START, ODDS_INSERT_END - 1), 2.51 - 0.04 * ease(frame, ODDS_INSERT_START, ODDS_INSERT_END - 1), 0.21],
  target: [0, 0.07, 0.015],
  fov: 57,
});

export function oddsPointingPose(elapsed) {
  if (elapsed < 3 || elapsed > 53) return null;
  const reach = ease(elapsed, 3, 14) * (1 - ease(elapsed, 37, 53));
  const trace = ease(elapsed, 14, 34);
  const tip = [-1.04 + (0.65 + 0.50 * trace) * reach, 0.195 - 0.036 * reach,
    0.49 + (oddsRowZ(ODDS_FOCUS_ROW) + 0.137 - 0.49) * reach];
  const offset = (x, y, z) => [tip[0] + x, tip[1] + y, tip[2] + z];
  return {
    tip,
    index: offset(-0.047, 0.006, 0.033),
    palm: offset(-0.101, 0.023, 0.082),
    wrist: offset(-0.148, 0.030, 0.122),
    cuff: offset(-0.197, 0.035, 0.168),
    elbow: offset(-0.365, 0.068, 0.318),
    shoulder: [-1.13, 0.35, 0.66],
  };
}
