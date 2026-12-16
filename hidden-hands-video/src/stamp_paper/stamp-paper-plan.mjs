// Exact 20-shot beat plan locked to vo_raw.mp3 (89.08s -> 89.50s = 2148 frames @ 24 fps)
import {smooth, cue} from '../village/wedding-motion.mjs';

export const DURATION = 89.5;
export const FPS = 24;
export const TOTAL_FRAMES = Math.round(DURATION * FPS); // 2148

export const cuts = [
  0.00,  // 0: Hook — ₹20k vs ₹2L forged bond
  3.00,  // 1: Real farmer thumbprint zoom
  7.05,  // 2: Half-acre paddy field + worried farmer
  10.45, // 3: "మరి ఎలా దొరికిపోయాడు?" (Banyan panchayat mystery)
  12.25, // 4: Flashback: 3 months ago at Moneylender's desk (₹20k loan)
  22.42, // 5: Thumbprint pressed onto blank fresh white ₹100 stamp paper
  26.85, // 6: 3 months later — Panchayat wide w/ yellowed bond
  33.90, // 7: Close-up on yellowed bond w/ thumbprint
  37.00, // 8: Moneylender boasting "2021 loan -> 2 Lakhs or field is mine!"
  45.15, // 9: Farmer shouting "I put my print 3 months ago!"
  49.40, // 10: Elder & crowd doubting Farmer
  53.15, // 11: Daughter steps up & flips the stamp paper over!
  58.05, // 12: Dramatic pause ("ఒక్క క్షణం ఆగి… అయ్యా!")
  62.92, // 13: HERO CLOSE-UP on STAMP VENDOR SEAL · SOLD DATE: 2026!
  64.70, // 14: Daughter confronting Moneylender ("2026 vs 2021?!")
  70.85, // 15: Moneylender sweating & panicking
  73.00, // 16: Flashback: Coffee cup staining fresh paper yellow!
  77.50, // 17: Dual-side reveal (2021 front vs 2026 back)
  81.30, // 18: Panchayat Elder tears the forged bond in two!
  83.60, // 19: Victory payoff — Farmer & Daughter smiling, Moneylender defeated!
  89.50,
];

const lerp = (a, b, u) => a + (b - a) * u;
const v3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];

export function spFilm(s) {
  const clamped = Math.min(DURATION - 1e-4, Math.max(0, s));
  let n = cuts.findIndex((x) => x > clamped) - 1;
  if (n < 0) n = 0;
  const dur = cuts[n + 1] - cuts[n];
  const t = clamped - cuts[n];
  const u = Math.min(1, Math.max(0, t / dur));
  const k = smooth(u);

  let camera;
  switch (n) {
    case 0: // Hook: Moneylender + raised 2021 ₹2L bond both cleanly inside 9:16
      camera = [v3([-0.38, 1.24, 2.75], [-0.52, 1.20, 2.38], k), [-0.64, 0.98, 0.92], 40];
      break;
    case 1: // Tight zoom onto the thumbprint & ₹2,00,000 text (full card margins inside 9:16!)
      camera = [v3([0.04, 1.00, 1.48], [0.0, 0.98, 1.22], k), [0.0, 1.00, 0.0], 36];
      break;
    case 2: // Worried Farmer standing beside his green paddy field
      camera = [v3([0.35, 1.36, 3.15], [0.12, 1.32, 2.75], k), [0.0, 0.96, 0.0], 42];
      break;
    case 3: // Banyan Panchayat wide mystery
      camera = [v3([0.15, 1.85, 5.75], [-0.05, 1.78, 5.35], k), [0.0, 1.08, -0.55], 45];
      break;
    case 4: // 3 months ago: Moneylender's desk, Farmer taking ₹20k loan
      camera = [v3([0.35, 1.52, 2.35], [0.12, 1.46, 2.05], k), [0.0, 0.94, -0.35], 42];
      break;
    case 5: // Tight on desk: fresh white ₹100 stamp paper + blue inkpad
      camera = [v3([0.16, 1.32, 0.55], [0.04, 1.18, 0.28], k), [0.02, 0.78, -0.48], 36];
      break;
    case 6: // 3 months later: Panchayat wide, Moneylender waving yellowed bond
      camera = [v3([-0.15, 1.82, 5.65], [0.10, 1.78, 5.25], k), [0.0, 1.08, -0.45], 45];
      break;
    case 7: // Tight on yellowed 2021 bond (full card inside 9:16!)
      camera = [v3([-0.04, 1.00, 1.42], [0.0, 1.00, 1.18], k), [0.0, 1.00, 0.0], 36];
      break;
    case 8: // Moneylender boasting & pointing smugly (w/ stamp paper in frame)
      camera = [v3([-0.42, 1.24, 2.85], [-0.58, 1.22, 2.48], k), [-0.68, 0.98, 0.95], 39];
      break;
    case 9: // Farmer shouting desperately
      camera = [v3([0.12, 1.24, 2.75], [0.22, 1.22, 2.42], k), [0.28, 0.98, 1.10], 36];
      break;
    case 10: // Panchayat Elder & Daughter looking doubtful
      camera = [v3([0.35, 1.48, 2.85], [0.15, 1.44, 2.45], k), [0.15, 1.08, -0.75], 40];
      break;
    case 11: // Daughter steps forward & flips the stamp paper (zero overlap w/ Farmer!)
      camera = [v3([0.12, 1.22, 3.05], [0.06, 1.20, 2.68], k), [-0.08, 0.96, 1.05], 38];
      break;
    case 12: // Dramatic pause on Daughter's sharp eyes + 2026 stamp back
      camera = [v3([0.08, 1.22, 2.65], [0.02, 1.20, 2.38], k), [-0.10, 1.02, 1.05], 36];
      break;
    case 13: // HERO CLOSE-UP on STAMP VENDOR SEAL · SOLD DATE: 2026 (full seal inside 9:16!)
      camera = [v3([0.04, 1.06, 1.38], [0.0, 1.05, 1.16], k), [0.0, 1.05, 0.0], 36];
      break;
    case 14: // Daughter confronting Moneylender (both cleanly framed!)
      camera = [v3([-0.15, 1.26, 3.55], [-0.25, 1.24, 3.25], k), [-0.28, 0.98, 0.98], 41];
      break;
    case 15: // Moneylender sweating & panicking
      camera = [v3([-0.55, 1.24, 2.35], [-0.68, 1.22, 2.05], k), [-0.78, 1.02, 0.92], 35];
      break;
    case 16: // Flashback: Moneylender's desk w/ Coffee Cup clearly visible staining fresh paper!
      camera = [v3([0.36, 1.38, 0.92], [0.28, 1.24, 0.68], k), [0.32, 0.82, -0.34], 40];
      break;
    case 17: // Dual-side stamp comparison (2021 Front vs 2026 Back — both full cards inside 9:16!)
      camera = [v3([0.0, 1.05, 2.48], [0.0, 1.05, 2.18], k), [0.0, 1.05, 0.0], 38];
      break;
    case 18: // Panchayat Elder tears the forged bond into two halves!
      camera = [v3([0.0, 1.48, 1.85], [0.0, 1.46, 1.55], k), [0.0, 1.12, -1.12], 38];
      break;
    case 19: // Victory payoff — all characters cleanly inside 9:16!
      camera = [v3([0.0, 1.65, 5.75], [0.0, 1.58, 5.25], k), [0.0, 1.02, -0.35], 45];
      break;
  }

  const close=(eye,at,fov)=>[eye,at,fov];
  if(n===0||n===8) camera=close([-.41,1.24,3.50-.19*k],[-.58,1,.99],41);
  if(n===4&&s>=18.88) camera=close([.09,1.41,1.28-.25*cue(s,18.88,2.45)],[-.21,1.14,-1.01],36);
  if(n===5) camera=close([.03,1.5,.62-.17*k],[-.025,.79,-.48],40);
  if(n===6&&s>29.65)camera=close([-.24,1.39,3.94-.35*cue(s,29.65,4.25)],[-.55,.96,.91],40);
  if(n===8&&s>=41.58)camera=close([-.86,1.19,2.79-.21*cue(s,41.58,3.5)],[-.77,1.10,.91],37);
  if(n===9)camera=close([.12,1.25,3.16-.28*k],[.28,1.01,1.1],39);
  if(n===10)camera=close([.16,1.62,1.5-.21*k],[0,1.43,-1.12],35);
  if(n===11||n===12)camera=close([.06,1.23,(n===11?4.02:3.70)-.32*k],[.11,.98,1.05],38);
  if(n===14)camera=s<67.39?close([-.16,1.3,4.69-.18*k],[-.30,.99,1.03],41):close([-.35,1.25,3.80-.25*k],[.09,1.02,1.05],38);
  if(n===15)camera=close([-.49,1.3,2.84-.15*k],[-.78,1.11,.92],38);
  if(n===16)camera=close([.39,1.46,1.11-.15*k],[.31,.91,-.43],39);
  if(n===19)camera=close([.04,1.68,6.32-.36*k],[-.16,1.08,-.3],46);
  return {n, t, u, k, dur, camera};
}
