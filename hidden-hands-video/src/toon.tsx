// @ts-nocheck
// Toon v2: Hidden Hands characters built to the reference standard.
// Big round shaded heads, thin stick limbs, compact clothed bodies, 1-2 caricature traits.
// Local origin = the base of the neck. Head centre at (0, -66), radius 60.
import React from 'react';
import {random, useCurrentFrame} from 'remotion';

const INK = '#1E1A17';
export const SKIN = {
  light: ['#FFF3DC', '#F2DDB8', '#D4B486'],
  warm: ['#FBE3C4', '#EAC79E', '#C49A6C'],
  tan: ['#EFC9A0', '#D7A878', '#AA7A4E'],
  brown: ['#C98F63', '#A86E45', '#7C4E2E'],
  dark: ['#9A6644', '#7A4C30', '#55331F'],
};

const FaceDefs = ({id, skin}) => {
  const s = SKIN[skin] || SKIN.light;
  return (
    <defs>
      <radialGradient id={`face-${id}`} cx="38%" cy="32%" r="78%">
        <stop offset="0%" stopColor={s[0]} />
        <stop offset="55%" stopColor={s[1]} />
        <stop offset="100%" stopColor={s[2]} />
      </radialGradient>
      <linearGradient id={`cloth-${id}`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.10" />
        <stop offset="55%" stopColor="#FFFFFF" stopOpacity="0" />
        <stop offset="100%" stopColor="#000000" stopOpacity="0.28" />
      </linearGradient>
      <clipPath id={`torso-${id}`}>
        <path d="M -40 0 Q -50 3 -52 28 L -54 104 Q -54 118 -40 118 L 40 118 Q 54 118 54 104 L 52 28 Q 50 3 40 0 Z" />
      </clipPath>
    </defs>
  );
};

const Eyes = ({expr, blink}) => {
  if (expr === 'happy' || expr === 'laugh') return (
    <g stroke={INK} strokeWidth="4" fill="none" strokeLinecap="round">
      <path d="M -27 -60 Q -20 -69 -13 -60" /><path d="M 13 -60 Q 20 -69 27 -60" />
    </g>
  );
  if (expr === 'shocked') return (
    <g>
      <circle cx="-20" cy="-62" r="9.5" fill="#FFFFFF" stroke={INK} strokeWidth="2.5" />
      <circle cx="20" cy="-62" r="9.5" fill="#FFFFFF" stroke={INK} strokeWidth="2.5" />
      <circle cx="-20" cy="-61" r="4" fill={INK} /><circle cx="20" cy="-61" r="4" fill={INK} />
    </g>
  );
  const ry = blink ? 1 : expr === 'sleepy' ? 3 : 6.5;
  return (
    <g>
      <ellipse cx="-20" cy="-60" rx="4.6" ry={ry} fill={INK} />
      <ellipse cx="20" cy="-60" rx="4.6" ry={ry} fill={INK} />
      {!blink && <><circle cx="-18.5" cy="-63" r="1.6" fill="#FFFFFF" /><circle cx="21.5" cy="-63" r="1.6" fill="#FFFFFF" /></>}
    </g>
  );
};
const Brows = ({expr}) => {
  const d = {
    neutral: ['M -30 -76 Q -21 -79 -12 -76', 'M 12 -76 Q 21 -79 30 -76'],
    happy: ['M -30 -79 Q -21 -84 -12 -80', 'M 12 -80 Q 21 -84 30 -79'],
    laugh: ['M -30 -80 Q -21 -86 -12 -81', 'M 12 -81 Q 21 -86 30 -80'],
    worried: ['M -30 -74 Q -21 -76 -12 -82', 'M 12 -82 Q 21 -76 30 -74'],
    shocked: ['M -30 -84 Q -21 -90 -12 -85', 'M 12 -85 Q 21 -90 30 -84'],
    angry: ['M -30 -80 Q -21 -78 -12 -73', 'M 12 -73 Q 21 -78 30 -80'],
    focused: ['M -30 -77 Q -21 -77 -12 -74', 'M 12 -74 Q 21 -77 30 -77'],
    smug: ['M -30 -77 Q -21 -79 -12 -77', 'M 12 -80 Q 21 -85 30 -81'],
    sleepy: ['M -30 -74 Q -21 -76 -12 -74', 'M 12 -74 Q 21 -76 30 -74'],
  }[expr] || ['M -30 -76 Q -21 -79 -12 -76', 'M 12 -76 Q 21 -79 30 -76'];
  return <g stroke={INK} strokeWidth="5.2" fill="none" strokeLinecap="round"><path d={d[0]} /><path d={d[1]} /></g>;
};
const Mouth = ({expr}) => {
  switch (expr) {
    case 'happy': return <path d="M -13 -40 Q 0 -30 13 -40" stroke={INK} strokeWidth="3.4" fill="none" strokeLinecap="round" />;
    case 'laugh': return <path d="M -16 -42 Q 0 -20 16 -42 Z" fill="#8A3B2E" stroke={INK} strokeWidth="3" strokeLinejoin="round" />;
    case 'shocked': return <ellipse cx="0" cy="-36" rx="7" ry="9" fill="#5A231B" stroke={INK} strokeWidth="2.6" />;
    case 'worried': return <path d="M -11 -36 Q -5 -41 0 -37 Q 5 -33 11 -38" stroke={INK} strokeWidth="3" fill="none" strokeLinecap="round" />;
    case 'angry': return <path d="M -11 -34 Q 0 -40 11 -34" stroke={INK} strokeWidth="3.2" fill="none" strokeLinecap="round" />;
    case 'smug': return <path d="M -10 -38 Q 4 -34 14 -42" stroke={INK} strokeWidth="3.2" fill="none" strokeLinecap="round" />;
    default: return <path d="M -8 -38 Q 0 -35 8 -38" stroke={INK} strokeWidth="3.2" fill="none" strokeLinecap="round" />;
  }
};

const Hair = ({style, color = '#3A3330', hi = '#6B625C'}) => {
  switch (style) {
    case 'jensen':
      return (
        <g>
          <path d="M -61 -62 Q -70 -126 -8 -134 Q 56 -136 64 -78 Q 58 -100 30 -106 Q 2 -110 -20 -102 Q -46 -94 -61 -62 Z" fill={color} stroke={INK} strokeWidth="3" />
          <path d="M -40 -110 Q -6 -128 36 -116 M -48 -96 Q -12 -118 44 -104 M -28 -122 Q 4 -134 30 -126" stroke={hi} strokeWidth="3.4" fill="none" strokeLinecap="round" />
          <path d="M -61 -62 Q -64 -78 -58 -88 L -54 -66 Z" fill={color} stroke={INK} strokeWidth="2.5" />
        </g>
      );
    case 'bob':
      return (
        <g>
          <path d="M -66 -40 Q -76 -128 0 -130 Q 76 -128 66 -40 Q 64 -24 52 -22 Q 58 -60 46 -92 Q 10 -104 -30 -96 Q -52 -86 -54 -60 Q -56 -34 -50 -22 Q -64 -24 -66 -40 Z" fill={color} stroke={INK} strokeWidth="3" />
          <path d="M -38 -112 Q 0 -124 40 -110" stroke={hi} strokeWidth="3.4" fill="none" strokeLinecap="round" />
        </g>
      );
    case 'sides':
      return <path d="M -62 -44 Q -68 -72 -54 -92 Q -48 -78 -50 -58 Q -52 -48 -46 -40 Z M 62 -44 Q 68 -72 54 -92 Q 48 -78 50 -58 Q 52 -48 46 -40 Z" fill={color} stroke={INK} strokeWidth="2.5" />;
    case 'curly':
      return (
        <g fill={color} stroke={INK} strokeWidth="2.6">
          {[[-48, -104], [-26, -120], [0, -126], [26, -120], [48, -104], [-58, -82], [58, -82], [-12, -112], [14, -112]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="17" />)}
        </g>
      );
    case 'short':
      return (
        <g>
          <path d="M -60 -70 Q -64 -128 -4 -130 Q 58 -130 62 -72 Q 50 -96 20 -100 Q -14 -104 -38 -92 Q -54 -84 -60 -70 Z" fill={color} stroke={INK} strokeWidth="3" />
          <path d="M -34 -116 Q 0 -124 30 -116" stroke={hi} strokeWidth="3" fill="none" strokeLinecap="round" />
        </g>
      );
    default:
      return null;
  }
};

// a limb: shoulder/hip -> joint -> end, as a thin dark stroke with a round end
const limb = (x0, y0, a1, l1, a2, l2) => {
  const r1 = (a1 * Math.PI) / 180, r2 = ((a1 + a2) * Math.PI) / 180;
  const x1 = x0 + Math.sin(r1) * l1, y1 = y0 + Math.cos(r1) * l1;
  const x2 = x1 + Math.sin(r2) * l2, y2 = y1 + Math.cos(r2) * l2;
  return [x1, y1, x2, y2];
};

export const Toon = ({x = 0, y = 0, s = 1, id = 'p', look = {}, expr = 'neutral', armL = [-12, 8], armR = [12, -8],
  seated = false, tilt = 0, blinkSeed = 1, strings = 0, light = 0.6, flip = false, prop = null, silhouette = false, noBlink = false}) => {
  const f = useCurrentFrame();
  const L = {skin: 'light', outfit: 'shirt', shirt: '#E9E2D0', coat: '#2B3440', tie: null, trousers: '#2B2F35', shoes: INK,
    hair: 'short', hairColor: '#3A3330', hairHi: '#6B625C', glasses: false, hat: null, faceShadow: false, ...look};
  const cycle = 110 + Math.floor(random(blinkSeed) * 60);
  const blink = !noBlink && (f + blinkSeed * 41) % cycle < 4;
  const breathe = Math.sin((f + blinkSeed * 17) / 24) * 1.6;
  const dark = silhouette ? '#0A0C0D' : null;
  const torsoFill = dark || (L.outfit === 'leather' ? '#1B1C1F' : L.outfit === 'shirt' || L.outfit === 'sweater' ? L.shirt : L.coat);
  // arms (thin sticks): angles measured from straight down; positive swings outward
  const [axl1, ayl1, axl2, ayl2] = limb(-46, 14, armL[0], 58, armL[1], 54);
  const [axr1, ayr1, axr2, ayr2] = limb(46, 14, armR[0], 58, armR[1], 54);
  const legLen = seated ? 0 : 1;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <FaceDefs id={id} skin={L.skin} />
      {/* floor shadow */}
      {!seated && <ellipse cx="0" cy="238" rx="70" ry="12" fill="#000" opacity="0.32" />}
      {/* strings: only while someone is being manipulated */}
      {strings > 0 && (
        <g stroke="#EFE2BE" strokeWidth="1.4" opacity={0.8 * strings}>
          <line x1="0" y1={-130 - 1400 * strings} x2="0" y2="-128" />
          <line x1={axl2} y1={ayl2 - 1400 * strings} x2={axl2} y2={ayl2} />
          <line x1={axr2} y1={ayr2 - 1400 * strings} x2={axr2} y2={ayr2} />
        </g>
      )}
      {/* legs */}
      {legLen > 0 && (
        <g stroke={dark || INK} strokeWidth="6.5" strokeLinecap="round">
          <line x1="-18" y1="114" x2="-20" y2="228" />
          <line x1="18" y1="114" x2="20" y2="228" />
          <ellipse cx="-26" cy="230" rx="16" ry="8" fill={dark || L.shoes} stroke="none" />
          <ellipse cx="26" cy="230" rx="16" ry="8" fill={dark || L.shoes} stroke="none" />
        </g>
      )}
      {/* body */}
      <g transform={`translate(0 ${-breathe * 0.4})`}>
        <path d="M -40 0 Q -50 3 -52 28 L -54 104 Q -54 118 -40 118 L 40 118 Q 54 118 54 104 L 52 28 Q 50 3 40 0 Z" fill={torsoFill} stroke={dark || INK} strokeWidth="3" />
        {!silhouette && (
          <g clipPath={`url(#torso-${id})`}>
            {L.outfit === 'leather' && (
              <g>
                <path d="M -18 -2 L 18 -2 L 0 40 Z" fill="#0C0C0D" />
                <path d="M -18 -2 L -48 22 L -30 74 L -4 38 Z" fill="#2C2F34" stroke="#4C5057" strokeWidth="2" />
                <path d="M 18 -2 L 48 22 L 30 74 L 4 38 Z" fill="#2C2F34" stroke="#4C5057" strokeWidth="2" />
                <line x1="5" y1="42" x2="5" y2="118" stroke="#6A6E75" strokeWidth="2.5" />
                <path d="M -44 10 Q -30 2 -16 6" stroke="#FFFFFF" strokeWidth="5" opacity="0.14" fill="none" strokeLinecap="round" />
                <path d="M -46 70 Q -46 90 -40 112" stroke="#FFFFFF" strokeWidth="4" opacity="0.08" fill="none" />
              </g>
            )}
            {(L.outfit === 'suit' || L.outfit === 'blazer') && (
              <g>
                <path d="M -20 -2 L 20 -2 L 0 52 Z" fill={L.shirt} />
                {L.tie && <path d="M -6 6 L 6 6 L 9 62 L 0 72 L -9 62 Z" fill={L.tie} stroke={INK} strokeWidth="1.8" />}
                <path d="M -20 -2 L -44 18 L -26 70 L -2 52 Z" fill={L.coat} stroke={INK} strokeWidth="2" opacity="0.95" />
                <path d="M 20 -2 L 44 18 L 26 70 L 2 52 Z" fill={L.coat} stroke={INK} strokeWidth="2" opacity="0.95" />
                <circle cx="0" cy="84" r="3" fill={INK} opacity="0.6" />
              </g>
            )}
            {L.outfit === 'sweater' && <path d="M -20 -2 Q 0 22 20 -2" fill="none" stroke={INK} strokeWidth="3" />}
            {L.outfit === 'shirt' && <path d="M -16 -2 L 0 14 L 16 -2" fill="none" stroke={INK} strokeWidth="2.6" />}
            {L.lanyard && (<g><path d="M -24 0 L -4 70 M 24 0 L 4 70" stroke={L.lanyard} strokeWidth="4" fill="none" /><rect x="-12" y="68" width="24" height="30" rx="4" fill="#F5EFDE" stroke={INK} strokeWidth="2" /></g>)}
            <rect x="-60" y="-10" width="120" height="140" fill={`url(#cloth-${id})`} />
          </g>
        )}
        {/* arms */}
        <g stroke={dark || INK} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" fill="none">
          <polyline points={`-46,14 ${axl1},${ayl1} ${axl2},${ayl2}`} />
          <polyline points={`46,14 ${axr1},${ayr1} ${axr2},${ayr2}`} />
        </g>
        {!silhouette && <><circle cx={axl2} cy={ayl2} r="7" fill={SKIN[L.skin][1]} stroke={INK} strokeWidth="2.4" /><circle cx={axr2} cy={ayr2} r="7" fill={SKIN[L.skin][1]} stroke={INK} strokeWidth="2.4" /></>}
        {prop && <g transform={`translate(${axr2} ${ayr2})`}>{prop}</g>}
      </g>
      {/* head */}
      <g transform={`translate(0 ${-breathe}) rotate(${tilt} 0 -10)`}>
        <rect x="-9" y="-14" width="18" height="18" fill={dark || SKIN[L.skin][2]} stroke={dark || INK} strokeWidth="2.5" />
        {silhouette ? (
          <g>
            <circle cx="0" cy="-66" r="60" fill={dark} />
            <path d="M -60 -50 Q -70 -132 0 -132 Q 70 -132 60 -50 Q 66 -10 52 20 L -52 20 Q -66 -10 -60 -50 Z" fill={dark} />
            <path d="M 40 -112 Q 62 -96 62 -60" stroke="#D9A441" strokeWidth="3" fill="none" opacity="0.45" />
          </g>
        ) : (
          <g>
            <circle cx="0" cy="-66" r="60" fill={L.faceShadow ? '#16181B' : `url(#face-${id})`} stroke={INK} strokeWidth="3" />
            {!L.faceShadow && <path d="M 36 -18 Q 58 -40 58 -72" stroke="#000" strokeWidth="10" opacity="0.06" fill="none" strokeLinecap="round" />}
            {!L.faceShadow && <ellipse cx="-24" cy="-96" rx="16" ry="9" fill="#FFFFFF" opacity="0.18" />}
            <Hair style={L.hair} color={L.hairColor} hi={L.hairHi} />
            {L.faceShadow ? (
              <g><ellipse cx="-18" cy="-60" rx="5.5" ry="3" fill="#EFE2BE" /><ellipse cx="18" cy="-60" rx="5.5" ry="3" fill="#EFE2BE" /></g>
            ) : (
              <g>
                {(expr === 'happy' || expr === 'laugh') && <><ellipse cx="-34" cy="-46" rx="9" ry="5" fill="#E8836F" opacity="0.32" /><ellipse cx="34" cy="-46" rx="9" ry="5" fill="#E8836F" opacity="0.32" /></>}
                <Eyes expr={expr} blink={blink && !['happy', 'laugh', 'shocked'].includes(expr)} />
                {L.glasses && <g fill="none" stroke={INK} strokeWidth="2.6"><circle cx="-20" cy="-61" r="13" /><circle cx="20" cy="-61" r="13" /><line x1="-7" y1="-62" x2="7" y2="-62" /></g>}
                <Brows expr={expr} />
                <Mouth expr={expr} />
              </g>
            )}
            {L.hat === 'fedora' && (
              <g>
                <ellipse cx="0" cy="-108" rx="88" ry="15" fill="#141517" stroke="#2E3236" strokeWidth="2.5" />
                <path d="M -48 -110 Q -50 -170 0 -172 Q 50 -170 48 -110 Z" fill="#141517" stroke="#2E3236" strokeWidth="2.5" />
                <rect x="-48" y="-126" width="96" height="10" fill="#D9A441" />
              </g>
            )}
          </g>
        )}
      </g>
    </g>
  );
};
