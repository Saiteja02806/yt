import {LIFT_LINES, LIFT_FRAMES} from './liftMotion.mjs';

export const OFFICE_FRAMES = 230;
export const COIN_FRAMES = 426;
export const COIN_START = OFFICE_FRAMES + LIFT_FRAMES;
export const CASE_FRAMES = COIN_START + COIN_FRAMES;
export const OFFICE_LINES = [0, 83, 154];
export const COIN_LINES = [0, 82, 203, 290];
export const CASE_AUDIO = [
  ...OFFICE_LINES.map((frame, i) => ({frame, file: `office-${i}.mp3`})),
  ...LIFT_LINES.map(({frame}, i) => ({frame: OFFICE_FRAMES + frame, file: `cue-${i}.mp3`})),
  ...COIN_LINES.map((frame, i) => ({frame: COIN_START + frame, file: `coin-${i}.mp3`})),
];
const unit = (t) => Math.min(1, Math.max(0, t));
const step = (f, start, end) => unit((f - start) / (end - start));
const smooth = t => t * t * (3 - 2 * t);

export function officeAction(frame) {
  return {
    insert: frame >= 41 && frame < 155,
    frame,
    write: step(frame, 54, 77),
    retract: smooth(step(frame, 77, 98)),
    clue: frame >= 124,
    face: frame >= 155 ? 'worried' : frame >= 28 && frame < 31 ? 'blink' : 'calm',
    tilt: 2 * Math.sin(frame * 0.085) + 7 * smooth(step(frame, 147, 178)),
  };
}

export function coinAction(frame) {
  const landings = [44, 64, 85, 103, 139, 154, 171, 185];
  return {
    finish: frame >= 292,
    drops: landings.map(land => step(frame, land - 13, land)),
    finalFlip: step(frame, 321, 352),
    odds: (frame >= 260 && frame < 292),
  };
}
