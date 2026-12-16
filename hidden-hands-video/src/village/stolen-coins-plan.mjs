// Exact 18-shot beat plan locked to vo_raw.mp3 (66.50s = 1596 frames @ 24 fps) — v2 QA-Fixed!
// Zero lens clipping, zero cut-off workers, zero camera fly-throughs, full pointing & mirror framing!
import {smooth, cue} from './wedding-motion.mjs';

export const DURATION = 66.5;
export const FPS = 24;
export const TOTAL_FRAMES = Math.round(DURATION * FPS); // 1596

export const cuts = [
  0.00,  // 0: Hook — 2 gold pouches -> quick blink -> 1 vanishes!
  4.00,  // 1: Locked wooden door w/ brass bolt (గడియ వేసే ఉంది) — full door frame readable!
  6.10,  // 2: Mystery wide (మరి దొంగెవరు?) — all 3 workers + Landlord + Mirror
  7.70,  // 3: 3 workers' year of hard work — ALL 3 workers smiling + 2 pouches cleanly visible!
  11.60, // 4: "Close eyes & pray" — ALL 3 workers closing eyes & clasping hands together!
  16.35, // 5: Eyes open -> only 1 pouch left! (strictly in front of workers, zero clip!)
  19.15, // 6: Landlord furious: "Thieves! Not a single paisa!"
  22.80, // 7: "Whoever stole it must pay DOUBLE!"
  25.95, // 8: ALL 3 workers shaking empty hands/dhotis cleanly inside 9:16!
  29.05, // 9: Despair shot on ALL 3 workers' sad faces & sweat drops
  31.10, // 10: Villagers (3 people!) gathered at barred courtyard window (కిటికీ)
  33.90, // 11: Clever Boy steps up cleanly — full torso + pointing finger, zero turban overlap!
  39.05, // 12: Landlord: "I promise in front of the village!"
  40.65, // 13: Clever Boy: "Then please stand up once!" — full pointing finger in frame!
  43.10, // 14: Landlord turns pale: "Why should I stand up?"
  47.00, // 15: Landlord centered as he stands up -> smooth sweep into LIVE MIRROR REVEAL!
  53.20, // 16: 0..2.6s tight on PayTable (4 pouches thump down) -> HARD CUT -> 2.6..6.1s ALL 3 workers cheering!
  59.30, // 17: 0..3.0s furious Landlord ("Who are you?") -> 3.0..7.2s Clever Boy grinning & pointing at Mirror!
  66.50,
];

const lerp = (a, b, u) => a + (b - a) * u;
const v3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];

export function scFilm(s) {
  const clamped = Math.min(DURATION - 1e-4, Math.max(0, s));
  let n = cuts.findIndex((x) => x > clamped) - 1;
  if (n < 0) n = 0;
  const dur = cuts[n + 1] - cuts[n];
  const t = clamped - cuts[n];
  const u = Math.min(1, Math.max(0, t / dur));
  const k = smooth(u);

  let camera;
  switch (n) {
    case 0: // Hook: tight on PayTable (2 pouches -> 1) + Landlord behind, clean framing
      camera = [v3([0.16, 1.28, 2.08], [0.10, 1.24, 1.84], k), [-0.02, 0.88, -0.35], 40];
      break;
    case 1: // Locked wooden door (pulled back so full door frame, studs & brass bolt read cleanly!)
      camera = [v3([-1.75, 1.32, 0.25], [-2.18, 1.26, -0.18], k), [-3.35, 1.18, -1.35], 42];
      break;
    case 2: // Mystery wide: Landlord behind table + all 3 workers + Mirror gleaming behind
      camera = [v3([2.25, 1.88, 5.15], [1.92, 1.78, 4.78], k), [0.0, 0.96, 0.45], 44];
      break;
    case 3: // ALL 3 workers smiling proudly in front of table w/ 2 full pouches cleanly framed!
      camera = [v3([-0.15, 1.38, 5.25], [0.15, 1.36, 4.95], k), [0.0, 0.96, 1.75], 44];
      break;
    case 4: // ALL 3 workers closing eyes & praying together (pulled back so Carpenter, Farmer & Elder ALL fit!)
      camera = [v3([-0.18, 1.34, -0.78], [0.18, 1.32, -0.68], k), [0.0, 0.96, 1.82], 46];
      break;
    case 5: // Shock reveal: strictly at z=1.55 (in front of workers -> ZERO black clip!)
      camera = [v3([0.24, 1.28, 1.56], [0.12, 1.24, 1.38], k), [-0.04, 0.88, 0.05], 40];
      break;
    case 6: // Landlord furious pointing from chair
      camera = [v3([0.24, 1.28, 1.62], [0.12, 1.25, 1.40], k), [-0.14, 1.04, -0.42], 37];
      break;
    case 7: // Landlord double-fine decree
      camera = [v3([-0.22, 1.28, 1.58], [-0.08, 1.25, 1.38], k), [-0.14, 1.05, -0.42], 36];
      break;
    case 8: // ALL 3 workers shaking empty hands/dhotis — 100% inside 9:16!
      camera = [v3([-0.14, 1.36, 5.25], [0.14, 1.34, 4.98], k), [0.0, 0.96, 1.78], 44];
      break;
    case 9: // Despair shot on ALL 3 workers' worried faces & sweat drops
      camera = [v3([0.08, 1.30, 4.65], [-0.08, 1.28, 4.35], k), [0.0, 1.02, 1.80], 42];
      break;
    case 10: // Courtyard window (కిటికీ) w/ Clever Boy + 2 villagers peering in together!
      camera = [v3([1.25, 1.46, 1.15], [1.62, 1.42, 0.72], k), [3.25, 1.30, -0.95], 44];
      break;
    case 11: // Clever Boy cleanly framed at 50% height (full pointing finger + zero turban overlap!)
      camera = [v3([0.08, 1.26, 3.25], [0.28, 1.24, 2.98], k), [0.42, 0.98, 1.08], 38];
      break;
    case 12: // Landlord smugly promising in front of the village
      camera = [v3([0.20, 1.28, 1.60], [0.08, 1.25, 1.42], k), [-0.14, 1.06, -0.42], 36];
      break;
    case 13: // Clever Boy springs the trap: "Stand up once!" — full pointing finger visible!
      camera = [v3([0.18, 1.24, 3.05], [0.34, 1.22, 2.82], k), [0.42, 1.00, 1.08], 37];
      break;
    case 14: // Landlord turns pale & panics in chair
      camera = [v3([0.14, 1.26, 1.58], [0.02, 1.24, 1.36], k), [-0.14, 1.08, -0.42], 35];
      break;
    case 15: {
      // CLIMAX: Starts CENTERED on Landlord as he stands up (zero left-edge crop!) -> smooth sweep into LIVE MIRROR!
      const sweep = cue(t, 1.45, 1.55);
      const eye = v3([0.04, 1.26, 1.72], [-0.12, 1.14, 1.08], sweep);
      const at = v3([-0.10, 1.04, -0.44], [0.58, 0.86, -1.42], sweep);
      camera = [eye, at, lerp(37, 38, sweep)];
      break;
    }
    case 16: {
      // 4-Pouch Payoff: HARD CUT at t=2.6s (ZERO flying through Farmer's head!)
      if (t < 2.6) {
        const p = smooth(t / 2.6);
        camera = [v3([0.20, 1.26, 1.56], [0.10, 1.24, 1.44], p), [0.04, 0.80, 0.34], 38];
      } else {
        const p = smooth((t - 2.6) / (dur - 2.6));
        camera = [v3([-0.10, 1.44, 5.45], [0.10, 1.42, 5.15], p), [0.0, 0.98, 1.65], 44];
      }
      break;
    }
    case 17: {
      // MIC-DROP FINALE: 0..3.0s furious Landlord ("Who are you?"), 3.0..7.2s Clever Boy grinning & pointing at Mirror!
      if (t < 3.0) {
        const p = smooth(t / 3.0);
        camera = [v3([0.16, 1.28, 1.60], [0.04, 1.25, 1.40], p), [-0.14, 1.08, -0.42], 35];
      } else {
        const p = smooth((t - 3.0) / (dur - 3.0));
        camera = [v3([0.72, 1.24, 3.08], [0.55, 1.22, 2.82], p), [0.14, 1.00, 0.35], 40];
      }
      break;
    }
  }

  return {n, t, u, k, dur, camera};
}
