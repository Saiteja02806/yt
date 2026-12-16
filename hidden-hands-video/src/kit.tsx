// @ts-nocheck
// Hidden Hands animation kit: palette, easing, camera, overlays, puppets, hands and tags.
import React, {createContext, useContext} from 'react';
import {Easing, interpolate, random, useCurrentFrame} from 'remotion';
import {loadFont as loadElite} from '@remotion/google-fonts/SpecialElite';
import {loadFont as loadOswald} from '@remotion/google-fonts/Oswald';
import {loadFont as loadInter} from '@remotion/google-fonts/Inter';

export const ELITE = loadElite().fontFamily;
export const OSWALD = loadOswald().fontFamily;
export const INTER = loadInter().fontFamily;

export const C = {
  navy: '#1E2B33', navyDeep: '#111A20', night: '#0B1218', charcoal: '#15181A', char2: '#232323',
  amber: '#D9A441', amberHi: '#F4CB72', cream: '#EFE2BE', creamShade: '#D6C59B', red: '#C8553D',
  ice: '#8FB8C9', teal: '#2F5D62', tealHi: '#5FA3A3', slate: '#4A5A66', wood: '#6B4A33', woodDark: '#3E2B1F',
  ink: '#15181A',
};

export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'};
export const ease = (f, a, b, e = Easing.inOut(Easing.cubic)) => interpolate(f, a, b, {...clamp, easing: e});
export const pop = (f, start, dur = 8) => ease(f, [start, start + dur], [0, 1], Easing.out(Easing.back(1.6)));
export const fade = (f, start, dur = 8) => ease(f, [start, start + dur], [0, 1], Easing.out(Easing.quad));

// ---------- camera with parallax layers ----------
const CamCtx = createContext({x: 960, y: 540, s: 1});
export const Shot = ({dur, from = [960, 540, 1], to = [960, 540, 1.05], children, bg = C.night}) => {
  const f = useCurrentFrame();
  const p = ease(f, [0, dur], [0, 1], Easing.inOut(Easing.sin));
  const cam = {x: from[0] + (to[0] - from[0]) * p, y: from[1] + (to[1] - from[1]) * p, s: from[2] + (to[2] - from[2]) * p};
  return (
    <CamCtx.Provider value={cam}>
      <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{position: 'absolute', background: bg}}>
        <Defs />
        {children}
      </svg>
    </CamCtx.Provider>
  );
};
export const Layer = ({depth = 1, children, opacity = 1, filter}) => {
  const {x, y, s} = useContext(CamCtx);
  const k = depth;
  const ss = 1 + (s - 1) * k;
  const tx = 960 + (x - 960) * k, ty = 540 + (y - 540) * k;
  return (
    <g opacity={opacity} filter={filter} transform={`translate(960 540) scale(${ss}) translate(${-tx} ${-ty})`}>
      {children}
    </g>
  );
};

// ---------- shared gradients and filters ----------
export const Defs = () => (
  <defs>
    <radialGradient id="headShade" cx="38%" cy="32%" r="75%">
      <stop offset="0%" stopColor="#FFF4D6" />
      <stop offset="60%" stopColor={C.cream} />
      <stop offset="100%" stopColor={C.creamShade} />
    </radialGradient>
    <radialGradient id="lampGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stopColor="#FFD98A" stopOpacity="0.55" />
      <stop offset="45%" stopColor="#F2B65A" stopOpacity="0.18" />
      <stop offset="100%" stopColor="#F2B65A" stopOpacity="0" />
    </radialGradient>
    <radialGradient id="screenGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stopColor="#7FD1D1" stopOpacity="0.45" />
      <stop offset="100%" stopColor="#7FD1D1" stopOpacity="0" />
    </radialGradient>
    <radialGradient id="redGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stopColor="#FF7A5C" stopOpacity="0.9" />
      <stop offset="50%" stopColor={C.red} stopOpacity="0.35" />
      <stop offset="100%" stopColor={C.red} stopOpacity="0" />
    </radialGradient>
    <radialGradient id="moonGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stopColor="#FFF6D8" stopOpacity="0.5" />
      <stop offset="100%" stopColor="#FFF6D8" stopOpacity="0" />
    </radialGradient>
    <linearGradient id="nightSky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#0A1117" />
      <stop offset="60%" stopColor="#16303A" />
      <stop offset="100%" stopColor="#2A4A4F" />
    </linearGradient>
    <linearGradient id="duskSky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#2B3F55" />
      <stop offset="55%" stopColor="#C98A4B" />
      <stop offset="100%" stopColor="#F2C46B" />
    </linearGradient>
    <linearGradient id="wallNight" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#1A2730" />
      <stop offset="100%" stopColor="#24343E" />
    </linearGradient>
    <linearGradient id="woodTop" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#7A5539" />
      <stop offset="100%" stopColor="#5A3E2B" />
    </linearGradient>
    <linearGradient id="brass" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stopColor="#F6D58A" />
      <stop offset="45%" stopColor={C.amber} />
      <stop offset="100%" stopColor="#8E6420" />
    </linearGradient>
    <linearGradient id="steel" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stopColor="#5C6F7C" />
      <stop offset="100%" stopColor="#253139" />
    </linearGradient>
    <linearGradient id="floorShine" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#1B262D" />
      <stop offset="100%" stopColor="#0C1215" />
    </linearGradient>
    <filter id="blur2"><feGaussianBlur stdDeviation="2" /></filter>
    <filter id="blur4"><feGaussianBlur stdDeviation="4" /></filter>
    <filter id="blur8"><feGaussianBlur stdDeviation="8" /></filter>
    <filter id="blur16"><feGaussianBlur stdDeviation="16" /></filter>
    <filter id="soft" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="10" stdDeviation="10" floodColor="#000" floodOpacity="0.45" />
    </filter>
    <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="6" result="b" />
      <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
    </filter>
  </defs>
);

// ---------- overlays ----------
export const Grade = ({tint = 'none', vignette = 0.6}) => {
  const f = useCurrentFrame();
  return (
    <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{position: 'absolute', pointerEvents: 'none'}}>
      <defs>
        <radialGradient id="vig" cx="50%" cy="50%" r="72%">
          <stop offset="55%" stopColor="#000" stopOpacity="0" />
          <stop offset="100%" stopColor="#000" stopOpacity={vignette} />
        </radialGradient>
        <filter id="grainF">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={f % 12} />
          <feColorMatrix type="saturate" values="0" />
        </filter>
      </defs>
      {tint !== 'none' && <rect width="1920" height="1080" fill={tint} opacity={0.12} style={{mixBlendMode: 'soft-light'}} />}
      <rect width="1920" height="1080" fill="url(#vig)" />
      <rect width="1920" height="1080" filter="url(#grainF)" opacity={0.07} style={{mixBlendMode: 'overlay'}} />
    </svg>
  );
};

export const Stamp = ({text, sub, start = 4}) => {
  const f = useCurrentFrame();
  const o = fade(f, start, 10);
  const w = ease(f, [start, start + 14], [0, 1]);
  return (
    <g opacity={o} transform="translate(70 80)">
      <rect x="0" y="-6" width={6} height={sub ? 74 : 44} fill={C.amber} />
      <text x="22" y="30" fill={C.amber} fontFamily={OSWALD} fontSize="34" letterSpacing="4" fontWeight="600">{text}</text>
      {sub && <text x="22" y="64" fill={C.cream} opacity={0.8} fontFamily={OSWALD} fontSize="24" letterSpacing="3">{sub}</text>}
      <rect x="22" y="42" width={260 * w} height="2" fill={C.amber} opacity={sub ? 0 : 0.6} />
    </g>
  );
};

export const Tag = ({text, x = 1850, y = 1030, anchor = 'end', start = 0}) => {
  const f = useCurrentFrame();
  const o = fade(f, start, 8);
  const w = text.length * 11.5 + 28;
  const x0 = anchor === 'end' ? x - w : x;
  return (
    <g opacity={o * 0.92}>
      <rect x={x0} y={y - 30} width={w} height={36} rx={6} fill="#0E1418" stroke={C.amber} strokeWidth={1.5} opacity={0.9} />
      <text x={x0 + 14} y={y - 6} fill={C.amber} fontFamily={OSWALD} fontSize="19" letterSpacing="2.5">{text}</text>
    </g>
  );
};

// ---------- puppet ----------
// Local origin = base of the neck. Head centre at (0,-96). Arms: [shoulder angle, elbow angle] in degrees, 0 = straight down,
// positive = raised forward/outward.
const Eye = ({x, expr, blink}) => {
  if (expr === 'happy') return <path d={`M ${x - 9} -2 Q ${x} -13 ${x + 9} -2`} stroke={C.ink} strokeWidth="4.5" fill="none" strokeLinecap="round" />;
  if (expr === 'shocked') return (<g><circle cx={x} cy={-4} r={11} fill="#fff" stroke={C.ink} strokeWidth="3" /><circle cx={x} cy={-3} r={4.5} fill={C.ink} /></g>);
  const ry = blink ? 1.2 : 9;
  return (<g><ellipse cx={x} cy={-4} rx={6.5} ry={ry} fill={C.ink} />{!blink && <circle cx={x + 2} cy={-8} r={2} fill="#fff" />}</g>);
};
const Brows = ({expr}) => {
  const L = {neutral: [-34, -27, -12, -27], happy: [-34, -33, -12, -35], shocked: [-34, -40, -12, -42], worried: [-34, -26, -12, -34], smug: [-34, -27, -12, -27], focused: [-34, -30, -12, -25]}[expr] || [-34, -27, -12, -27];
  const R = {neutral: [12, -27, 34, -27], happy: [12, -35, 34, -33], shocked: [12, -42, 34, -40], worried: [12, -34, 34, -26], smug: [12, -36, 34, -32], focused: [12, -25, 34, -30]}[expr] || [12, -27, 34, -27];
  return (<g stroke={C.ink} strokeWidth="5" strokeLinecap="round"><line x1={L[0]} y1={L[1]} x2={L[2]} y2={L[3]} /><line x1={R[0]} y1={R[1]} x2={R[2]} y2={R[3]} /></g>);
};
const Mouth = ({expr, talk = 0}) => {
  switch (expr) {
    case 'happy': return <path d="M -20 26 Q 0 46 20 26" stroke={C.ink} strokeWidth="4.5" fill="#7A2E24" strokeLinejoin="round" />;
    case 'shocked': return <ellipse cx="0" cy="34" rx="10" ry="13" fill="#3A1712" stroke={C.ink} strokeWidth="3.5" />;
    case 'worried': return <path d="M -16 34 Q -8 28 0 34 Q 8 40 16 34" stroke={C.ink} strokeWidth="4" fill="none" strokeLinecap="round" />;
    case 'smug': return <path d="M -12 32 Q 6 38 20 26" stroke={C.ink} strokeWidth="4.5" fill="none" strokeLinecap="round" />;
    default: return <line x1="-11" y1={32} x2="11" y2={32} stroke={C.ink} strokeWidth="4.5" strokeLinecap="round" />;
  }
};
const Arm = ({side, sx, sy, a = [0, 0], color, hand = C.cream}) => {
  const dir = side === 'L' ? 1 : -1;
  return (
    <g transform={`translate(${sx} ${sy}) rotate(${a[0] * dir})`}>
      <rect x="-13" y="0" width="26" height="80" rx="13" fill={color} stroke={C.ink} strokeWidth="3" />
      <g transform={`translate(0 78) rotate(${a[1] * dir})`}>
        <rect x="-12" y="0" width="24" height="72" rx="12" fill={color} stroke={C.ink} strokeWidth="3" />
        <ellipse cx="0" cy="80" rx="17" ry="18" fill={hand} stroke={C.ink} strokeWidth="3" />
        <circle cx="0" cy="0" r="8" fill={C.wood} stroke={C.ink} strokeWidth="2.5" />
      </g>
      <circle cx="0" cy="0" r="9" fill={C.wood} stroke={C.ink} strokeWidth="2.5" />
    </g>
  );
};
export const Puppet = ({x, y, s = 1, look = {}, expr = 'neutral', tilt = 0, armL = [6, 4], armR = [6, 4], seated = false,
  strings = 0, blinkSeed = 1, breathe = true, bob = 0, legs = [0, 0]}) => {
  const f = useCurrentFrame();
  const L = {shirt: C.cream, vest: null, hair: C.charcoal, hairStyle: 'short', glasses: false, lanyard: null, tie: null, coat: null, hat: null, ...look};
  const cycle = 100 + Math.floor(random(blinkSeed) * 50);
  const blink = (f + blinkSeed * 37) % cycle < 4;
  const br = breathe ? Math.sin((f + blinkSeed * 13) / 22) * 2.2 : 0;
  const leather = L.jacket === 'leather';
  const body = leather ? '#1B1D20' : L.coat || L.shirt;
  return (
    <g transform={`translate(${x} ${y + bob}) scale(${s})`}>
      {/* strings to head and wrists */}
      {strings > 0 && (
        <g stroke={C.cream} strokeWidth={1.6} opacity={0.75 * strings}>
          {[[-24, -165], [24, -165]].map(([sx, sy], i) => (
            <line key={i} x1={sx} y1={sy - 1400 * strings} x2={sx} y2={sy} />
          ))}
        </g>
      )}
      {/* legs */}
      {!seated && (
        <g>
          {[-32, 32].map((lx, i) => (
            <g key={i} transform={`translate(${lx} 182) rotate(${legs[i]})`}>
              <rect x="-15" y="0" width="30" height="88" rx="14" fill={L.trousers || C.slate} stroke={C.ink} strokeWidth="3" />
              <rect x="-14" y="86" width="28" height="82" rx="13" fill={L.trousers || C.slate} stroke={C.ink} strokeWidth="3" />
              <ellipse cx={i ? 10 : -10} cy="172" rx="28" ry="13" fill={C.charcoal} stroke={C.ink} strokeWidth="2" />
              <circle cx="0" cy="86" r="8" fill={C.wood} stroke={C.ink} strokeWidth="2.5" />
            </g>
          ))}
        </g>
      )}
      {/* torso */}
      <g transform={`translate(0 ${-br * 0.5})`}>
        <rect x="-72" y="0" width="144" height="196" rx="40" fill={body} stroke={C.ink} strokeWidth="3.5" />
        {L.vest && <path d="M -72 40 Q -72 0 -32 0 L -10 90 L -10 196 L -60 196 Q -72 196 -72 180 Z M 72 40 Q 72 0 32 0 L 10 90 L 10 196 L 60 196 Q 72 196 72 180 Z" fill={L.vest} stroke={C.ink} strokeWidth="3" />}
        {L.coat && !leather && <path d="M -30 0 L 0 70 L 30 0" fill={L.shirt} stroke={C.ink} strokeWidth="3" />}
        {leather && (
          <g>
            <path d="M -30 0 L 30 0 L 0 46 Z" fill="#0D0E0F" />
            <path d="M -30 0 L -68 30 L -44 100 L -8 46 Z" fill="#2A2D31" stroke="#4A4E54" strokeWidth="3" />
            <path d="M 30 0 L 68 30 L 44 100 L 8 46 Z" fill="#2A2D31" stroke="#4A4E54" strokeWidth="3" />
            <line x1="6" y1="50" x2="6" y2="192" stroke="#62666C" strokeWidth="3" />
            <path d="M -60 14 Q -40 6 -20 10 M 24 10 Q 44 6 62 16" stroke="#FFFFFF" strokeWidth="6" opacity="0.12" fill="none" strokeLinecap="round" />
            <rect x="-56" y="120" width="34" height="6" rx="3" fill="#3A3E43" />
          </g>
        )}
        {!leather && <path d="M -26 2 L 0 26 L 26 2" fill="none" stroke={C.ink} strokeWidth="3" />}
        {L.tie && <path d="M -8 22 L 8 22 L 12 110 L 0 124 L -12 110 Z" fill={L.tie} stroke={C.ink} strokeWidth="2.5" />}
        {L.lanyard && (<g><path d="M -34 4 L -6 96 M 34 4 L 6 96" stroke={L.lanyard} strokeWidth="6" fill="none" /><rect x="-18" y="94" width="36" height="46" rx="5" fill="#F5EFDE" stroke={C.ink} strokeWidth="2.5" /><rect x="-10" y="104" width="20" height="4" fill={L.lanyard} /></g>)}
        <Arm side="L" sx={-62} sy={26} a={armL} color={body} hand={L.gloves || C.cream} />
        <Arm side="R" sx={62} sy={26} a={armR} color={body} hand={L.gloves || C.cream} />
      </g>
      {/* neck + head */}
      <g transform={`translate(0 ${-br}) rotate(${tilt} 0 -10)`}>
        <rect x="-15" y="-30" width="30" height="36" rx="8" fill={C.creamShade} stroke={C.ink} strokeWidth="3" />
        <g transform="translate(0 -100)">
          <ellipse cx="0" cy="0" rx="64" ry="76" fill="url(#headShade)" stroke={C.ink} strokeWidth="4" />
          <path d="M -44 30 L -40 56 M 44 30 L 40 56" stroke={C.ink} strokeWidth="2.5" opacity="0.55" />
          {L.hairStyle === 'short' && <path d="M -64 -6 Q -70 -70 -10 -78 Q 50 -86 66 -20 Q 60 -46 30 -50 Q -10 -40 -40 -52 Q -56 -40 -64 -6 Z" fill={L.hair} stroke={C.ink} strokeWidth="3.5" />}
          {L.hairStyle === 'bob' && <path d="M -68 30 Q -78 -80 0 -80 Q 78 -80 68 30 L 50 30 Q 56 -40 0 -46 Q -56 -40 -50 30 Z" fill={L.hair} stroke={C.ink} strokeWidth="3.5" />}
          {L.hairStyle === 'swept' && (
            <g>
              <path d="M -66 4 Q -80 -58 -44 -92 Q -4 -120 44 -104 Q 80 -88 70 -10 Q 62 -54 28 -62 Q -14 -66 -46 -52 Q -60 -30 -66 4 Z" fill={L.hair || '#5C6166'} stroke={C.ink} strokeWidth="3.5" />
              <path d="M -50 -60 Q -10 -98 40 -86 M -40 -44 Q 0 -78 52 -70 M -26 -88 Q 10 -104 36 -98" stroke="#B4B9BD" strokeWidth="4" fill="none" strokeLinecap="round" opacity="0.85" />
            </g>
          )}
          {L.hairStyle === 'sides' && <path d="M -64 10 Q -70 -30 -52 -44 L -46 -20 Q -52 0 -50 20 Z M 64 10 Q 70 -30 52 -44 L 46 -20 Q 52 0 50 20 Z" fill="#E4E4E0" stroke={C.ink} strokeWidth="3" />}
          {L.hairStyle === 'curly' && <g fill={L.hair} stroke={C.ink} strokeWidth="3">{[-52, -30, -8, 14, 36, 54].map((cx, i) => <circle key={i} cx={cx} cy={-58 + Math.abs(cx) * 0.35} r="22" />)}</g>}
          {L.hairStyle === 'grey' &&<path d="M -62 0 Q -72 -66 0 -78 Q 72 -66 62 0 Q 52 -44 0 -50 Q -52 -44 -62 0 Z" fill="#B9BDBF" stroke={C.ink} strokeWidth="3.5" />}
          {expr === 'happy' && (<g><ellipse cx="-38" cy="18" rx="12" ry="7" fill="#E07A6A" opacity="0.35" /><ellipse cx="38" cy="18" rx="12" ry="7" fill="#E07A6A" opacity="0.35" /></g>)}
          {L.faceShadow ? (
            <g>
              <ellipse cx="0" cy="0" rx="64" ry="76" fill="#17191C" stroke={C.ink} strokeWidth="4" />
              <ellipse cx="-20" cy="2" rx="6" ry="3.5" fill={C.cream} />
              <ellipse cx="20" cy="2" rx="6" ry="3.5" fill={C.cream} />
            </g>
          ) : (
            <g>
              <Eye x={-22} expr={expr} blink={blink && expr !== 'happy' && expr !== 'shocked'} />
              <Eye x={22} expr={expr} blink={blink && expr !== 'happy' && expr !== 'shocked'} />
              {L.glasses && (<g fill="none" stroke={C.ink} strokeWidth="3.5"><circle cx="-22" cy="-4" r="17" /><circle cx="22" cy="-4" r="17" /><line x1="-5" y1="-4" x2="5" y2="-4" /></g>)}
              <Brows expr={expr} />
              <Mouth expr={expr} />
            </g>
          )}
          {L.hat === 'fedora' && (<g><ellipse cx="0" cy="-58" rx="98" ry="18" fill={C.charcoal} stroke="#2E3236" strokeWidth="3" /><path d="M -54 -60 Q -56 -128 0 -128 Q 56 -128 54 -60 Z" fill={C.charcoal} stroke="#2E3236" strokeWidth="3" /><rect x="-54" y="-78" width="108" height="12" fill={C.amber} /></g>)}
        </g>
      </g>
    </g>
  );
};

// ---------- the Hands (gloved puppeteer hands with a control bar) ----------
export const Hands = ({x = 960, y = 120, s = 1, sway = 0, targets = [], progress = 1, glint = 1}) => {
  const f = useCurrentFrame();
  const sw = Math.sin(f / 18) * 6 * sway;
  const glove = (gx, flip) => (
    <g transform={`translate(${gx} 0) scale(${flip} 1)`}>
      <path d="M -46 -60 Q -60 10 -40 40 L 40 40 Q 58 10 44 -60 Z" fill={C.charcoal} stroke="#2E3236" strokeWidth="3" />
      {[-30, -10, 10, 30].map((fx, i) => (<rect key={i} x={fx - 9} y={30} width={18} height={54 - Math.abs(fx) * 0.3} rx={9} fill={C.charcoal} stroke="#2E3236" strokeWidth="3" />))}
      {[-30, -10, 10, 30].map((fx, i) => (<circle key={'g' + i} cx={fx} cy={36} r={2.6} fill={C.red} opacity={glint} />))}
    </g>
  );
  return (
    <g transform={`translate(${x + sw} ${y}) scale(${s})`}>
      <g stroke={C.cream} strokeWidth={1.8} opacity={0.8}>
        {targets.map(([tx, ty], i) => {
          const sx = -150 + (300 / Math.max(1, targets.length - 1)) * i;
          return <line key={i} x1={sx} y1={20} x2={sx + (tx - x - sx) * progress} y2={20 + (ty - y - 20) * progress} />;
        })}
      </g>
      <rect x="-190" y="6" width="380" height="26" rx="12" fill={C.woodDark} stroke={C.ink} strokeWidth="3" />
      {glove(-200, 1)}
      {glove(200, -1)}
    </g>
  );
};

// TV-style name lower-third, shown the first time a real person appears
export const NameTag = ({x, y, name, title, start = 0}) => {
  const f = useCurrentFrame();
  const w = ease(f, [start, start + 12], [0, 1]);
  const width = Math.max(name.length * 22, title.length * 14.5) + 60;
  return (
    <g transform={`translate(${x} ${y})`} opacity={Math.min(1, w * 1.5)}>
      <rect x="0" y="0" width={width * w} height="58" fill={C.cream} />
      <rect x="0" y="58" width={width * 0.8 * w} height="34" fill={C.amber} />
      <text x="20" y="42" fill={C.charcoal} fontFamily={OSWALD} fontSize="36" fontWeight="700" letterSpacing="2" opacity={w}>{name}</text>
      <text x="20" y="83" fill={C.charcoal} fontFamily={OSWALD} fontSize="22" letterSpacing="3" opacity={w}>{title}</text>
    </g>
  );
};

// deterministic star / window field helper
export const field = (n, seed, w, h) => Array.from({length: n}, (_, i) => [random(`${seed}x${i}`) * w, random(`${seed}y${i}`) * h, random(`${seed}s${i}`)]);
