export const LIFT_FPS = 24;
export const LIFT_FRAMES = 325;
export const LIFT_LINES = [0, 91, 140, 213].map(frame => ({frame}));

// Onsets in the recorded Telugu preview: first one, ten, nineteen, eleven.
export const LIFT_CUES = {one: 103, ten: 152, nineteen: 168, reaction: 245};

const ease = (frame, start, end) => {
  const t = Math.max(0, Math.min(1, (frame - start) / (end - start)));
  return t * t * (3 - 2 * t);
};

export function liftAction(frame) {
  const {one, ten, nineteen, reaction} = LIFT_CUES;
  const scan = ease(frame, one - 16, one + 11);
  const track = ease(frame, ten - 9, nineteen + 9);
  const turnBack = ease(frame, reaction - 7, reaction + 17);
  const nod = Math.sin(Math.PI * ease(frame, reaction, reaction + 19));
  const breath = Math.sin(frame * 0.109);
  const rangeCount = frame < ten ? 0 : Math.min(10, 1 + Math.floor((frame - ten) * 9 / (nineteen - ten)));
  const litFloors = frame < one ? [] : [1, ...Array.from({length: rangeCount}, (_, i) => 10 + i)];
  const blink = [66, 201, 306].some(start => frame >= start && frame < start + 3);
  return {
    litFloors,
    push: ease(frame, one - 19, nineteen + 35),
    acting: {
      face: blink ? 'blink' : frame >= reaction ? 'reveal' : 'curious',
      yaw: 15 + 19 * scan - 23 * turnBack,
      lean: 2 + 4 * scan - 3 * turnBack + 0.65 * breath,
      headTurn: 11 * scan - 9 * turnBack,
      headTilt: 9 * scan - 15 * track + 8 * turnBack + 9 * nod + breath,
      gesture: frame >= one - 9 && frame < reaction + 20 ? 'show' : 'hold',
    },
  };
}
