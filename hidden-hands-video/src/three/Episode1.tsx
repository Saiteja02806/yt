// @ts-nocheck
// Episode 1 timeline: Mike's narration + a list of shots. Each shot = a 3D set, a camera move and its animation.
import React, {useEffect, useRef, useState} from 'react';
import {useFrame, useThree} from '@react-three/fiber';
import {continueRender, delayRender} from 'remotion';
import {AbsoluteFill, Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {SETS, Overlay} from './Ep1Sets';
import {Stage, CamRig, useFontsReady} from './Keynote3D';
import {Board, Home, Door, Post} from './Sets3D';
import {C, OSWALD, ELITE, NameTag, Tag} from '../kit';
import CAPS from './ep1_captions.json';

// shot boundaries follow the caption file, so a re-voiced narration re-times the cut
const norm = (x) => x.toLowerCase().replace(/[^a-z0-9$% ]/g, '').replace(/\s+/g, ' ').trim();
const ci = (ph) => {
  const n = norm(ph);
  const k = CAPS.findIndex((c) => norm(c.t).includes(n));
  if (k < 0) throw new Error('caption not found: ' + ph);
  return k;
};
const T = (ph) => CAPS[ci(ph)].s; // when a line starts
const E = (ph) => CAPS[ci(ph)].e; // when a line ends
const G = (ph) => {
  const k = ci(ph);
  return k === 0 ? 0 : (CAPS[k - 1].e + CAPS[k].s) / 2; // cut point just before a line
};
const MID = (ph, f = 0.5) => T(ph) + (E(ph) - T(ph)) * f;
const rel = (s, t) => (t - s) * FPS;

// Free the shot's WebGL context once the shot ends; the browser only allows a handful at once.
const GLRelease = () => {
  const gl = useThree((st) => st.gl);
  useEffect(
    () => () => {
      setTimeout(() => {
        try {
          gl.dispose();
          gl.forceContextLoss();
        } catch (e) {}
      }, 0);
    },
    [gl]
  );
  return null;
};

// Hold the frame until the 3D scene has actually drawn a few times (prevents black first frames).
const DrawGate = () => {
  const [h] = useState(() => delayRender('3D first draw'));
  const n = useRef(0);
  useFrame(() => {
    n.current += 1;
    if (n.current === 4) continueRender(h);
  });
  return null;
};

export const FPS = 30;
const XFADE = 26; // ~0.9 s soft gradient wipe when the story moves to a new place
const XSOFT = 18; // ~0.6 s soft fade between two camera angles in the same place
const WIPE_EDGE = 45; // width of the feathered edge, in % of the screen
const place = (scene) => (['floor', 'crash', 'finale'].includes(scene) ? 'nyse' : scene);
export const EP1_SECONDS = 610.0;

const REG = {
  ...Object.fromEntries(
    Object.entries(SETS).map(([k, v]) => [k, {C: v.C, props: v.props || {}, post: {focus: v.focus, range: v.range, bokeh: v.bokeh ?? 3.5, bloom: v.bloom ?? 0.8}, over: {loc: v.loc, dram: v.dram, tag: v.tag, stamp: v.stamp}}])
  ),
  keynote: {C: Stage, props: {}, post: {focus: 8.0, range: 3, bokeh: 4, bloom: 0.85}, over: {}},
  board: {C: Board, props: {}, post: {focus: 7.2, range: 3, bokeh: 3.5, bloom: 0.8}, over: {}},
  home: {C: Home, props: {}, post: {focus: 6.9, range: 3, bokeh: 3.5, bloom: 0.8}, over: {}},
  door: {C: Door, props: {}, post: {focus: 8.0, range: 3, bokeh: 3.5, bloom: 1.1}, over: {tag: 'ALLEGED, PER US MEMO'}},
};

const io = Easing.inOut(Easing.cubic);
const lerp3 = (a, b, k) => [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * k);

// ---------- 2D extras drawn over the 3D ----------
const TypedCard = ({text, lf}) => {
  const n = Math.floor(interpolate(lf, [4, 4 + text.length * 1.1], [0, text.length], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
  const o = interpolate(lf, [0, 6, 110, 128], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{position: 'absolute', inset: 0, opacity: o}}>
      <rect x="0" y="860" width="1920" height="120" fill="#06080A" opacity="0.72" />
      <text x="90" y="935" fill={C.cream} fontFamily={ELITE} fontSize="46" letterSpacing="2">
        {text.slice(0, n)}
        {n < text.length && lf % 16 < 8 ? '▌' : ''}
      </text>
    </svg>
  );
};

const Clock = ({time, lf, flash = false}) => {
  const o = interpolate(lf, [0, 6], [0, 1], {extrapolateRight: 'clamp'});
  const glow = flash ? 0.5 + 0.5 * Math.cos(lf * 0.5) : 0;
  return (
    <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{position: 'absolute', inset: 0, opacity: o}}>
      <g transform="translate(1500 80)">
        <rect width="330" height="150" rx="16" fill="#0A0E12" opacity="0.88" stroke={flash ? '#FF5A5A' : C.amber} strokeWidth="4" />
        <text x="165" y="112" textAnchor="middle" fill={flash ? `rgba(255,${120 + 100 * glow},${120 + 100 * glow},1)` : '#F4F1EA'} fontFamily={OSWALD} fontWeight="700" fontSize="104" letterSpacing="6">
          {time}
        </text>
      </g>
    </svg>
  );
};

const Roles = ({lf, start}) => {
  // global seconds when each role is spoken, relative to the shot start
  const items = [
    ['CEO', T('As the boss')],
    ['PRESIDENT', MID('As the boss', 0.45)],
    ['BOARD SEAT', T('Even from its board')],
  ];
  return (
    <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
      {items.map(([label, t], i) => {
        const at = (t - start) * FPS;
        const o = interpolate(lf, [at, at + 6], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
        const cross = interpolate(lf, [at + 16, at + 26], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: io});
        const y = 150 + i * 118;
        return (
          <g key={label} opacity={o} transform={`translate(${700} ${y})`}>
            <rect x="-30" y="-78" width="560" height="104" rx="10" fill="#0E1418" opacity="0.88" />
            <text x="0" y="0" fill={C.cream} fontFamily={OSWALD} fontWeight="700" fontSize="74" letterSpacing="6">
              {label}
            </text>
            <line x1="-12" y1="-28" x2={-12 + 520 * cross} y2="-28" stroke="#E0453C" strokeWidth="14" strokeLinecap="round" />
          </g>
        );
      })}
      {(() => {
        const at = (T('Starting right now') - start) * FPS;
        const s = interpolate(lf, [at, at + 6], [1.6, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.back(2))});
        const o = interpolate(lf, [at, at + 3], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
        return (
          <g opacity={o} transform={`translate(960 930) rotate(-6) scale(${s})`}>
            <rect x="-330" y="-70" width="660" height="140" fill="none" stroke="#D62A2A" strokeWidth="12" rx="10" />
            <text textAnchor="middle" y="32" fill="#D62A2A" fontFamily={OSWALD} fontWeight="700" fontSize="78" letterSpacing="6">
              EFFECTIVE NOW
            </text>
          </g>
        );
      })()}
    </svg>
  );
};

const BigWords = ({text, lf, at, color = '#F4F1EA'}) => {
  const k = interpolate(lf, [at, at + 8], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.back(1.8))});
  return (
    <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
      <g transform={`translate(960 860) scale(${0.6 + 0.4 * k})`} opacity={k}>
        <text textAnchor="middle" fill={color} fontFamily={OSWALD} fontWeight="700" fontSize={Math.min(150, 2500 / Math.max(1, text.length))} letterSpacing="14" stroke="#06080A" strokeWidth="10" paintOrder="stroke">
          {text}
        </text>
      </g>
    </svg>
  );
};

const TitleCard = () => {
  const lf = useCurrentFrame();
  const o = interpolate(lf, [0, 10, 60, 72], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const drop = interpolate(lf, [0, 18], [-220, 0], {extrapolateRight: 'clamp', easing: Easing.out(Easing.back(1.4))});
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{opacity: o}}>
        <defs>
          <radialGradient id="tcg" cx="50%" cy="45%" r="55%">
            <stop offset="0%" stopColor="#2A2016" />
            <stop offset="100%" stopColor="#06080A" />
          </radialGradient>
        </defs>
        <rect width="1920" height="1080" fill="url(#tcg)" opacity="0.88" />
        {[700, 960, 1220].map((x, i) => (
          <line key={x} x1={x} y1="0" x2={x} y2={470 + drop + i * 4} stroke="#EDE3CF" strokeWidth="3" opacity="0.7" />
        ))}
        <g transform={`translate(960 ${560 + drop})`}>
          <text textAnchor="middle" fill={C.amber} fontFamily={OSWALD} fontWeight="700" fontSize="168" letterSpacing="30">
            HIDDEN HANDS
          </text>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

// ---------- one shot ----------
// how the incoming shot appears: a feathered gradient sweeping left to right, or an even fade
const inStyle = (sh, lf) => {
  const base = {background: '#06080A'};
  if (!sh.fadeIn) return base;
  const k = interpolate(lf, [0, sh.fadeIn], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.sin)});
  if (k >= 1) return base;
  if (sh.fadeKind === 'wipe') {
    const p = -WIPE_EDGE + k * (100 + WIPE_EDGE);
    const m = `linear-gradient(100deg, #000 ${p}%, rgba(0,0,0,0) ${p + WIPE_EDGE}%)`;
    return {...base, WebkitMaskImage: m, maskImage: m, opacity: 0.55 + 0.45 * k};
  }
  return {...base, opacity: k};
};

const Shot = ({sh}) => {
  const lf = useCurrentFrame();
  const ready = useFontsReady();
  const dur = Math.round((sh.e - sh.s) * FPS);
  const k = interpolate(lf, [0, dur], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'extend'});
  const a = sh.cam;
  const b = sh.cam2 || sh.cam;
  let pos = lerp3(a[0], b[0], k);
  const target = lerp3(a[1], b[1], k);
  const fov = a[2] + (b[2] - a[2]) * k;
  if (sh.shake) {
    const amp = sh.shake * Math.exp(-lf / 40);
    pos = [pos[0] + Math.sin(lf * 1.7) * amp, pos[1] + Math.cos(lf * 2.3) * amp, pos[2]];
  }
  const R = REG[sh.scene];
  const S = R.C;
  const extra = sh.anim ? sh.anim(lf, dur) : {};
  const post = {...R.post, ...(sh.post || {})};
  const over = sh.noOver ? {} : {...R.over, ...(sh.over || {})};
  return (
    <AbsoluteFill style={inStyle(sh, lf)}>
      {ready && (
        <ThreeCanvas width={1920} height={1080} shadows flat gl={{antialias: true, preserveDrawingBuffer: true}} dpr={typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1}>
          <color attach="background" args={['#06080A']} />
          <GLRelease />
          <DrawGate />
          <CamRig pos={pos} target={target} fov={fov} />
          <S f={lf + (sh.t0 || 0)} lf={lf} {...R.props} {...(sh.props || {})} {...extra} />
          <Post focus={post.focus} range={post.range} bokeh={post.bokeh} bloom={post.bloom} />
        </ThreeCanvas>
      )}
      <AbsoluteFill style={{opacity: sh.tail ? interpolate(lf, [dur - 3, dur + sh.tail], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 1}}>
        <Overlay {...over} />
        {sh.extra && sh.extra(lf, dur)}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- the shot list (seconds on the narration clock) ----------

// ---------- Act 1 infographics ----------
const Grid500 = ({lf}) => {
  const n = Math.floor(interpolate(lf, [10, 90], [0, 500], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
  const o = interpolate(lf, [0, 8], [0, 1], {extrapolateRight: 'clamp'});
  return (
    <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{position: 'absolute', inset: 0, opacity: o}}>
      <rect x="1040" y="150" width="760" height="720" rx="18" fill="#0E1418" opacity="0.9" />
      {Array.from({length: n}, (_, i) => (
        <rect key={i} x={1090 + (i % 25) * 26.5} y={250 + Math.floor(i / 25) * 26.5} width="20" height="20" rx="4" fill={i === 0 ? '#76B900' : '#E9DCB8'} opacity={i === 0 ? 1 : 0.85} />
      ))}
      <text x="1420" y="215" textAnchor="middle" fill={C.amber} fontFamily={OSWALD} fontWeight="700" fontSize="46" letterSpacing="4">THE 500 BIGGEST US COMPANIES</text>
      <text x="1420" y="840" textAnchor="middle" fill={C.cream} fontFamily={OSWALD} fontSize="34" letterSpacing="3" opacity="0.85">ONE SIMPLE FUND · A LITTLE OF EACH</text>
    </svg>
  );
};

const Coins100 = ({lf}) => {
  const o = interpolate(lf, [0, 8], [0, 1], {extrapolateRight: 'clamp'});
  const g = interpolate(lf, [40, 70], [0, 8], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{position: 'absolute', inset: 0, opacity: o}}>
      <rect width="1920" height="1080" fill="#06080A" opacity="0.62" />
      <text x="960" y="150" textAnchor="middle" fill={C.cream} fontFamily={OSWALD} fontWeight="700" fontSize="64" letterSpacing="6">EVERY $100 IN THE FUND</text>
      {Array.from({length: 100}, (_, i) => {
        const green = i < g;
        const pop = interpolate(lf, [6 + i * 0.25, 12 + i * 0.25], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
        return (
          <g key={i} transform={`translate(${640 + (i % 10) * 64} ${230 + Math.floor(i / 10) * 64}) scale(${pop})`}>
            <circle r="27" fill={green ? '#76B900' : '#D9B26A'} stroke="#1E1A16" strokeWidth="4" />
            <text y="10" textAnchor="middle" fill="#1E1A16" fontFamily={OSWALD} fontWeight="700" fontSize="28">$</text>
          </g>
        );
      })}
      <text x="960" y="940" textAnchor="middle" fill="#9BE86C" fontFamily={OSWALD} fontWeight="700" fontSize="60" letterSpacing="5" opacity={interpolate(lf, [60, 72], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}>
        ABOUT $7–8 GOES INTO NVIDIA
      </text>
    </svg>
  );
};


const WayCard = ({n, lf}) => {
  const k = interpolate(lf, [2, 10], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.back(1.6))});
  return (
    <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
      <g transform={`translate(110 150) scale(${k})`}>
        <rect x="0" y="0" width="300" height="120" rx="14" fill={n === 1 ? '#C62828' : '#1F7FB0'} />
        <text x="150" y="86" textAnchor="middle" fill="#F4F1EA" fontFamily={OSWALD} fontWeight="700" fontSize="72" letterSpacing="6">WAY {n}</text>
      </g>
    </svg>
  );
};

const RulesCard = ({lf}) => {
  const a = interpolate(lf, [4, 12], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const b = interpolate(lf, [40, 48], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
      <rect x="1060" y="230" width="760" height="420" rx="18" fill="#0E1418" opacity={0.92 * a} />
      <text x="1440" y="310" textAnchor="middle" fill={C.amber} fontFamily={OSWALD} fontWeight="700" fontSize="48" letterSpacing="4" opacity={a}>US RULES TODAY</text>
      <g opacity={a} transform="translate(1120 420)">
        <text fill="#7CFF6B" fontFamily={OSWALD} fontWeight="700" fontSize="66">✓</text>
        <text x="80" fill={C.cream} fontFamily={OSWALD} fontSize="50" letterSpacing="2">SHIPPING THE CHIPS</text>
      </g>
      <g opacity={b} transform="translate(1120 560)">
        <text fill="#FF5A5A" fontFamily={OSWALD} fontWeight="700" fontSize="66">✗</text>
        <text x="80" fill={C.cream} fontFamily={OSWALD} fontSize="50" letterSpacing="2">USING THEM ONLINE</text>
      </g>
    </svg>
  );
};

const mp = (lf, dur, a = 0.05, b = 0.85) => interpolate(lf, [dur * a, dur * b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: io});
const NOROUTES = {main: 0, one: 0, two: 0, cable: 0};



// ---------- more overlays ----------
const ChatCard = ({lf}) => {
  const rows = [['WRITE ME A POEM', 6], ['DRAW A CAT IN SPACE', 22], ['EXPLAIN TAXES SIMPLY', 38]];
  const o0 = interpolate(lf, [0, 6], [0, 1], {extrapolateRight: 'clamp'});
  return (
    <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
      <rect x="560" y="170" width="800" height="680" rx="26" fill="#F4F6F8" opacity={0.96 * o0} />
      <rect x="560" y="170" width="800" height="80" rx="26" fill="#1E2A36" opacity={o0} />
      <text x="960" y="222" textAnchor="middle" fill="#F4F1EA" fontFamily={OSWALD} fontWeight="700" fontSize="36" letterSpacing="4" opacity={o0}>AI CHAT</text>
      {rows.map(([txt, at], i) => {
        const o = interpolate(lf, [at, at + 5], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
        const r = interpolate(lf, [at + 8, at + 13], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
        const y = 300 + i * 175;
        return (
          <g key={i}>
            <g opacity={o}>
              <rect x={1330 - txt.length * 19 - 40} y={y} width={txt.length * 19 + 40} height="58" rx="29" fill="#2F6DB3" />
              <text x={1310} y={y + 39} textAnchor="end" fill="#fff" fontFamily={OSWALD} fontSize="30" letterSpacing="1">{txt}</text>
            </g>
            <g opacity={r}>
              <rect x="590" y={y + 72} width="420" height="58" rx="29" fill="#E2E6EA" />
              {[0, 1, 2].map((d) => (
                <circle key={d} cx={640 + d * 34} cy={y + 101} r="10" fill="#7A8794" opacity={(Math.floor(lf / 5) + d) % 3 === 0 ? 1 : 0.4} />
              ))}
            </g>
          </g>
        );
      })}
    </svg>
  );
};

const StackWords = ({lf, items, x = 960, y0 = 300, color = '#F4F1EA'}) => (
  <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
    {items.map(([txt, at], i) => {
      const k = interpolate(lf, [at, at + 7], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.back(1.7))});
      return (
        <g key={i} opacity={k} transform={`translate(${x} ${y0 + i * 150}) scale(${0.7 + 0.3 * k})`}>
          <text textAnchor="middle" fill={color} fontFamily={OSWALD} fontWeight="700" fontSize={Math.min(104, 1500 / Math.max(1, txt.length))} letterSpacing="10" stroke="#06080A" strokeWidth="10" paintOrder="stroke">{txt}</text>
        </g>
      );
    })}
  </svg>
);

const ComputeMeter = ({lf, grow = false}) => {
  const o = interpolate(lf, [0, 8], [0, 1], {extrapolateRight: 'clamp'});
  const f1 = grow ? interpolate(lf, [0, 44], [0.55, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: io}) : interpolate(lf, [6, 40], [0, 0.55], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: io});
  const bar = (label, y, frac, col) => (
    <g transform={`translate(520 ${y})`}>
      <text x="0" y="-18" fill={C.cream} fontFamily={OSWALD} fontWeight="700" fontSize="48" letterSpacing="5">{label}</text>
      <rect x="0" y="0" width="880" height="64" rx="32" fill="#1E2630" stroke="#3A4A58" strokeWidth="4" />
      <rect x="6" y="6" width={Math.max(0, 868 * frac)} height="52" rx="26" fill={col} />
    </g>
  );
  return (
    <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{position: 'absolute', inset: 0, opacity: o}}>
      <rect x="440" y="210" width="1040" height={grow ? 520 : 330} rx="24" fill="#0B1016" opacity="0.9" />
      {bar('COMPUTE = COMPUTING POWER', 340, f1, '#5AD8FF')}
      {grow && bar('HOW SMART THE AI IS', 560, f1 * 0.95, '#9BE86C')}
    </svg>
  );
};

const JTag = ({title, start}) => (
  <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
    <NameTag x={70} y={820} name="JENSEN HUANG" title={title} start={start} />
  </svg>
);

// ---------- overlays for Acts 3-6 ----------
const DayCard = ({day, date, lf}) => {
  const k = interpolate(lf, [2, 12], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.back(1.5))});
  return (
    <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
      <g transform={`translate(80 ${120 - 60 * (1 - k)})`} opacity={k}>
        <rect width="250" height="230" rx="16" fill="#F6F2E8" />
        <rect width="250" height="66" rx="16" fill="#C0392B" />
        <rect y="40" width="250" height="26" fill="#C0392B" />
        <text x="125" y="48" textAnchor="middle" fill="#F6F2E8" fontFamily={OSWALD} fontWeight="700" fontSize="38" letterSpacing="6">DAY</text>
        <text x="125" y="196" textAnchor="middle" fill="#1E1A16" fontFamily={OSWALD} fontWeight="700" fontSize="130">{day}</text>
        <text x="270" y="140" fill={C.cream} fontFamily={OSWALD} fontSize="40" letterSpacing="3" stroke="#06080A" strokeWidth="6" paintOrder="stroke">{date}</text>
      </g>
    </svg>
  );
};

const QuoteCard = ({text, who, lf}) => {
  const n = Math.floor(interpolate(lf, [4, 4 + text.length * 0.9], [0, text.length], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
  const o = interpolate(lf, [0, 6], [0, 1], {extrapolateRight: 'clamp'});
  const words = text.slice(0, n).split(' ');
  const lines = [];
  let cur = '';
  words.forEach((w) => {
    if ((cur + ' ' + w).length > 34) {
      lines.push(cur);
      cur = w;
    } else cur = cur ? cur + ' ' + w : w;
  });
  lines.push(cur);
  return (
    <AbsoluteFill style={{background: `rgba(6,8,10,${0.9 * o})`}}>
      <svg viewBox="0 0 1920 1080" width={1920} height={1080}>
        <text x="200" y="300" fill={C.amber} fontFamily={ELITE} fontSize="160" opacity={o}>“</text>
        {lines.map((l, i) => (
          <text key={i} x="260" y={420 + i * 92} fill="#F4F1EA" fontFamily={ELITE} fontSize="70">{l}</text>
        ))}
        <text x="260" y={460 + lines.length * 92} fill={C.amber} fontFamily={OSWALD} fontSize="38" letterSpacing="4" opacity={interpolate(lf, [10, 18], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}>— {who}</text>
      </svg>
    </AbsoluteFill>
  );
};

const Panel = ({lines, lf, x = 1040, y = 250, w = 780, title = null, color = '#F4F1EA', times = null}) => {
  const o = interpolate(lf, [2, 10], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const h = 70 + (title ? 70 : 0) + lines.length * 78;
  return (
    <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{position: 'absolute', inset: 0, opacity: o}}>
      <rect x={x} y={y} width={w} height={h} rx="18" fill="#0E1418" opacity="0.92" />
      {title && <text x={x + 40} y={y + 76} fill={C.amber} fontFamily={OSWALD} fontWeight="700" fontSize="44" letterSpacing="4">{title}</text>}
      {lines.map((l, i) => (
        <text key={i} x={x + 40} y={y + (title ? 150 : 84) + i * 78} fill={color} fontFamily={OSWALD} fontSize="46" letterSpacing="2" opacity={times ? interpolate(lf, [times[i] ?? 0, (times[i] ?? 0) + 8], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 1}>{l}</text>
      ))}
    </svg>
  );
};

const Source = ({name}) => (
  <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
    <g transform="translate(1860 1010)">
      <rect x={-(name.length * 15 + 150)} y="-40" width={name.length * 15 + 150} height="52" rx="8" fill="#0E1418" opacity="0.85" />
      <text x="-20" y="-5" textAnchor="end" fill={C.cream} fontFamily={OSWALD} fontSize="26" letterSpacing="3">SOURCE: {name}</text>
    </g>
  </svg>
);

const EndCard = () => {
  const lf = useCurrentFrame();
  const o = interpolate(lf, [0, 12], [0, 1], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{background: '#06080A', opacity: interpolate(lf, [0, XFADE], [0, 1], {extrapolateRight: 'clamp', easing: Easing.inOut(Easing.sin)})}}>
      <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{opacity: o}}>
        <text x="960" y="470" textAnchor="middle" fill={C.cream} fontFamily={ELITE} fontSize="50">Every source for this episode is in the description.</text>
        <g transform={`translate(960 640) scale(${interpolate(lf, [18, 30], [0.6, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.back(2))})})`} opacity={interpolate(lf, [18, 24], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}>
          <rect x="-190" y="-52" width="380" height="104" rx="16" fill="#CC0000" />
          <text x="0" y="18" textAnchor="middle" fill="#FFFFFF" fontFamily={OSWALD} fontWeight="700" fontSize="52" letterSpacing="6">SUBSCRIBE</text>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

const RESIGNED = (lf) => <Panel lf={lf} title="RESIGNED, EFFECTIVE IMMEDIATELY" lines={['✗  CEO', '✗  PRESIDENT', '✗  BOARD OF DIRECTORS']} />;
const KRESS_CAM = [[-1.2, 2.9, 3.2], [-1.7, 2.6, -0.3], 32];
const JONES_CAM = [[1.2, 2.9, 3.2], [1.7, 2.6, -0.3], 32];
const PILE_Q = {over: {tag: undefined}};
const MEGA = (o = {}) => ({scene: 'megaspeed', over: {tag: undefined}, ...o});
const FAR_PAIR = [[0.2, 2.6, 2], [0.4, 1.8, -22], 26];

// ---------- EPISODE 1, SCRIPT v6: one continuous shot list ----------
const NOTAG = {tag: undefined};
const NYT = () => <Source name="THE NEW YORK TIMES" />;
const after = (ph, sec) => T(ph) + sec;
const P = (lines, extra = {}) => (lf) => <Panel lf={lf} lines={lines} {...extra} />;

export const EP = [
  // COLD OPEN
  {s: 0, e: G('The bell rings on Wall Street'), scene: 'floor', over: {loc: 'NEW YORK · 9:30 A.M.'}, cam: [[0, 4.4, 18], [0, 3.4, -2], 44], cam2: [[0, 4.0, 15.5], [0, 3.2, -2], 43]},
  {s: G('The bell rings on Wall Street'), e: G('And Nvidia, the company behind'), scene: 'floor', props: {ring: true}, over: {loc: 'NEW YORK · 9:30 A.M.'}, cam: [[-8.6, 5.9, 1.2], [-11.8, 5.6, -5.5], 30], cam2: [[-9.3, 5.9, -0.2], [-11.8, 5.6, -5.5], 27], shake: 0.05, extra: (lf) => <Clock time="9:30" lf={lf} flash />},
  {s: G('And Nvidia, the company behind'), e: G('For the first time since 2025'), scene: 'crash', anim: (lf, d) => ({chartP: interpolate(lf, [d * 0.35, d * 0.9], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}), cam: [[1.2, 5.3, 6.5], [1.2, 5.3, -9], 42], cam2: [[1.6, 5.2, 3.8], [1.6, 5.1, -9], 40], extra: (lf) => <BigWords text="−14%" lf={lf} at={rel(G('And Nvidia, the company behind'), MID('starts to fall. Down as much as 14%', 0.55))} color="#FF5A5A" />},
  {s: G('For the first time since 2025'), e: G('Because last night, Jensen Huang'), scene: 'crash', cam: [[0, 3.6, 13], [0, 3.0, -2], 42], cam2: [[0, 3.3, 11], [0, 2.9, -2], 40], shake: 0.04, extra: (lf) => <BigWords text="BELOW $4 TRILLION" lf={lf} at={18} color="#FF5A5A" />},
  {
    s: G('Because last night, Jensen Huang'),
    e: G('It took just 14 days'),
    scene: 'keynote',
    props: {expr: 'worried'},
    cam: [[0.9, 2.0, 9.4], [1.2, 2.05, 0], 32],
    cam2: [[1.6, 2.4, 6.8], [2.1, 2.4, 0.6], 30],
    anim: (lf) => {
      const at = rel(G('Because last night, Jensen Huang'), E('the man who started Nvidia') - 0.5);
      return {dim: interpolate(lf, [at, at + 8], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})};
    },
    extra: () => <JTag title="NVIDIA CO-FOUNDER · CEO FOR 33 YEARS" start={10} />,
  },
  {s: G('It took just 14 days'), e: G('And it started with a secret'), scene: 'tower', cam: [[0, 1.6, 22], [0, 11, -6], 60], cam2: [[0, 1.3, 17], [0, 13, -6], 62], extra: (lf) => <BigWords text="14 DAYS" lf={lf} at={6} />},
  {s: G('And it started with a secret'), e: T('First, what does Nvidia actually sell') - 0.15, scene: 'washington', cam: [[0.6, 3.1, 6.6], [0, 2.0, -1], 40], cam2: [[0.42, 2.3, 2.0], [0.35, 1.45, -0.1], 32]},

  // ACT 1: THE CHIP SELLER
  {s: T('First, what does Nvidia actually sell') - 0.15, e: G('The chips that AI runs on'), scene: 'keynote', props: {expr: 'happy'}, cam: [[0.2, 2.5, 4.8], [1.1, 2.15, 1.0], 30], cam2: [[0.5, 2.4, 3.4], [1.1, 2.15, 1.0], 26], extra: undefined},
  {s: G('The chips that AI runs on'), e: G('Many of the AI tools'), scene: 'datacenter', noOver: true, cam: [[0, 2.4, 11], [0, 2.1, -8], 46], cam2: [[0, 2.35, 8], [0, 2.1, -9], 45]},
  {s: G('Many of the AI tools'), e: G('Thousands of them, running'), scene: 'datacenter', noOver: true, post: {bokeh: 6}, cam: [[0, 2.35, 8], [0, 2.1, -9], 45], cam2: [[0, 2.3, 7], [0, 2.1, -9], 45], extra: (lf) => <ChatCard lf={lf} />},
  {
    s: G('Thousands of them, running'),
    e: G('Because AI needs an enormous'),
    scene: 'datacenter',
    noOver: true,
    cam: [[2.0, 4.5, 6], [0, 1.6, -10], 50],
    cam2: [[-0.6, 2.6, -3], [0, 2.0, -14], 46],
    extra: (lf) => <StackWords lf={lf} y0={330} items={[['THOUSANDS OF CHIPS', 4], ['DAY AND NIGHT', rel(G('Thousands of them, running'), MID('Thousands of them, running', 0.42))], ['FOR MONTHS', rel(G('Thousands of them, running'), MID('Thousands of them, running', 0.78))]]} />,
  },
  {s: G('Because AI needs an enormous'), e: G('More compute, smarter AI'), scene: 'datacenter', noOver: true, post: {bokeh: 6}, cam: [[0, 2.4, 8], [0, 2.1, -8], 46], cam2: [[0, 2.4, 7.2], [0, 2.1, -8], 46], extra: (lf) => <ComputeMeter lf={lf} />},
  {s: G('More compute, smarter AI'), e: G('So tech giants, startups'), scene: 'datacenter', noOver: true, post: {bokeh: 6}, cam: [[0, 2.4, 7.2], [0, 2.1, -8], 46], cam2: [[0, 2.4, 6.6], [0, 2.1, -8], 46], extra: (lf) => <ComputeMeter lf={lf} grow />},
  {
    s: G('So tech giants, startups'),
    e: after('Nvidia chips. One man had run', 0.9),
    scene: 'tower',
    props: {queue: true},
    cam: [[7.5, 3.4, 9], [0, 2.4, 3], 40],
    cam2: [[6.0, 3.0, 5.5], [0, 2.4, 1.5], 40],
    extra: (lf) => <StackWords lf={lf} y0={260} items={[['TECH GIANTS', 4], ['STARTUPS', rel(G('So tech giants, startups'), MID('So tech giants, startups', 0.6))], ['EVEN WHOLE COUNTRIES', rel(G('So tech giants, startups'), T('even whole countries'))]]} />,
  },
  {s: after('Nvidia chips. One man had run', 0.9), e: after('Jensen Huang. Just last month', 0.9), scene: 'keynote', cam: [[0.9, 2.0, 9.4], [1.2, 2.05, 0], 32], cam2: [[1.3, 2.2, 7.6], [1.8, 2.2, 0.3], 31], extra: () => <JTag title="RAN NVIDIA SINCE DAY ONE" start={rel(after('Nvidia chips. One man had run', 0.9), T('Jensen Huang. Just last month'))} />},
  {s: after('Jensen Huang. Just last month', 0.9), e: G('And you might own a piece'), scene: 'tower', cam: [[0, 1.6, 24], [0, 10, -6], 58], cam2: [[0, 1.4, 17], [0, 14, -6], 62], extra: (lf) => <BigWords text="$5 TRILLION+" lf={lf} at={rel(after('Jensen Huang. Just last month', 0.9), MID('Nvidia was worth more than $5 trillion', 0.6))} color="#9BE86C" />},
  {
    s: G('And you might own a piece'),
    e: G('about $7 or $8 of every $100'),
    scene: 'home',
    props: {market: 'up'},
    cam: [[0.6, 2.65, 6.6], [0, 2.0, 0], 36],
    cam2: [[0.4, 2.5, 4.6], [0.2, 2.2, -0.4], 32],
    extra: (lf) => (
      <>
        <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
          <NameTag x={70} y={860} name="YOU" title="YOUR RETIREMENT SAVINGS" start={6} />
        </svg>
        {lf > rel(G('And you might own a piece'), T('tracks America'))-10 && <Grid500 lf={lf - rel(G('And you might own a piece'), T('tracks America')) + 10} />}
      </>
    ),
  },
  {s: G('about $7 or $8 of every $100'), e: G('But chips this powerful'), scene: 'home', props: {market: 'up'}, cam: [[0.6, 2.65, 6.6], [0, 2.0, 0], 36], cam2: [[0.5, 2.6, 6.0], [0, 2.0, 0], 35], extra: (lf) => <Coins100 lf={lf} />},
  {s: G('But chips this powerful'), e: G('The best chips build the best AI'), scene: 'washington', cam: [[-2.5, 3.0, 4.5], [0, 3.8, -3], 40], cam2: [[-1.6, 3.4, 2.6], [0, 4.0, -3], 36]},

  // ACT 2: THE LOCKED CASE
  {s: G('The best chips build the best AI'), e: G('And the best AI can help an army'), scene: 'museum', cam: [[0.6, 3.0, 2.8], [0, 2.9, 0], 30], cam2: [[0.3, 2.95, 1.9], [0, 2.9, 0], 28], extra: (lf) => <><BigWords text="BEST CHIPS = BEST AI" lf={lf} at={30} color="#9BE86C" /></>},
  {s: G('And the best AI can help an army'), e: G('So the US government decides'), scene: 'datacenter', noOver: true, cam: [[0, 2.4, 9], [0, 2.1, -8], 46], cam2: [[0, 2.3, 6.5], [0, 2.1, -9], 44], extra: (lf) => <BigWords text="AI CAN HELP AN ARMY" lf={lf} at={8} color="#FF5A5A" />},
  {s: G('So the US government decides'), e: G("And China hasn't been given"), scene: 'washington', cam: [[0.6, 3.1, 6.6], [0, 3.6, -3], 40], cam2: [[0.2, 3.5, 3.6], [0, 3.9, -3], 37], extra: P(['US DECIDES WHO CAN BUY', 'GOAL: WIN THE AI RACE'], {title: 'TOP AI CHIPS', times: [0, rel(G('So the US government decides'), T('Because America wants'))]})},
  {s: G("And China hasn't been given"), e: G('So how would someone in China'), scene: 'map', props: NOROUTES, noOver: true, cam: [[-4.6, 5.6, 2.6], [-6.4, 0, -2.4], 42], cam2: [[-5.0, 5.0, 1.6], [-6.4, 0, -2.4], 40], extra: (lf) => <BigWords text="CHINA: NO PERMISSION" lf={lf} at={26} color="#FF5A5A" />},
  {s: G('So how would someone in China'), e: G('Through a middleman'), scene: 'map', props: NOROUTES, noOver: true, cam: [[-5.2, 5.2, 2.0], [-6.4, 0, -2.4], 40], cam2: [[-5.6, 4.2, 0.6], [-6.4, 0, -2.6], 38], extra: (lf) => <BigWords text="?" lf={lf} at={20} color="#FFD34A" />},
  {
    s: G('Through a middleman'),
    e: G("That's smuggling"),
    scene: 'map',
    over: NOTAG,
    anim: (lf, d) => ({main: mp(lf, d, 0.0, 0.5), one: mp(lf, d, 0.5, 0.95), two: 0, cable: 0}),
    cam: [[2, 9, 6.5], [1, 0, -1], 44],
    cam2: [[-4.5, 6.0, 6.0], [-6, 0, 0.5], 42],
    extra: (lf) => <StackWords lf={lf} x={1500} y0={560} items={[['US', 4], ['→ MIDDLEMAN', 40], ['→ CHINA', 80]]} />,
  },
  {s: G("That's smuggling"), e: G('And in Singapore, there was'), scene: 'truck', anim: (lf, d) => ({drive: mp(lf, d, 0, 1)}), cam: [[4.2, 3.2, 8], [0.4, 1.6, -8], 40], cam2: [[3.2, 2.8, 6.5], [0.6, 1.5, -10], 40], shake: 0.03},
  {s: G('And in Singapore, there was'), e: G('Its name: Megaspeed'), scene: 'megaspeed', over: NOTAG, cam: [[1.2, 14, 16], [-1, 14, -30], 44], cam2: [[1.2, 3.4, 14], [-1.2, 2.8, -1], 44]},

  // ACT 3: THE BUYER
  {s: G('Its name: Megaspeed'), e: G('According to Fortune'), scene: 'megaspeed', over: NOTAG, cam: [[1.2, 3.4, 14], [0, 3.6, -3], 40], cam2: [[0.6, 4.0, 9.5], [0, 4.2, -4], 36], extra: undefined},
  {s: G('According to Fortune'), e: G('The New York Times reported that Megaspeed'), scene: 'map', props: {main: 1, one: 0, two: 0, cable: 0}, noOver: true, cam: [[-4.5, 5.5, 7.5], [-6.4, 0, 2.2], 40], cam2: [[-5.0, 4.4, 6.0], [-6.5, 0, 2.4], 36], extra: (lf) => <><BigWords text="#1 BUYER IN SE ASIA" lf={lf} at={10} color="#FFD34A" /><Source name="FORTUNE" /></>},
  {s: G('The New York Times reported that Megaspeed'), e: G('And when reporters visited'), scene: 'megaspeed', over: NOTAG, cam: [[-2.5, 2.6, 6.5], [-2.6, 1.6, -1.2], 40], cam2: [[-2.4, 2.4, 4.6], [-2.6, 1.6, -1.2], 38], extra: (lf) => <><BigWords text="~$5 BILLION · 2 YEARS" lf={lf} at={rel(G('The New York Times reported that Megaspeed'), T('almost $5 billion'))} color="#9BE86C" /><NYT /></>},
  {s: G('And when reporters visited'), e: G('In October 2025'), scene: 'megaspeed', over: NOTAG, cam: [[0.4, 3.0, 9], [0, 2.4, -4], 36], cam2: [[0.2, 2.6, 4.5], [0, 2.3, -5], 32], extra: (lf) => <><Panel lf={lf} lines={['HEADQUARTERS: ALMOST EMPTY']} /><Source name="THE STRAITS TIMES · THE NEW YORK TIMES" /></>},
  {s: G('In October 2025'), e: G('US investigators allege'), scene: 'megaspeed', cam: [[1.5, 3.0, 9.5], [2.8, 2.6, 2.2], 36], cam2: [[2.2, 3.0, 6.8], [3.0, 2.7, 2.4], 32], extra: (lf) => <><TypedCard text="October 2025" lf={lf} /><BigWords text="DID THE CHIPS END UP IN CHINA?" lf={lf} at={rel(G('In October 2025'), T('Their question'))} color="#FFD34A" /></>},
  {s: G('US investigators allege'), e: G('Megaspeed says checks'), scene: 'megaspeed', over: {tag: 'ALLEGED, PER US INVESTIGATORS'}, cam: [[-6, 3.2, 8], [-8.5, 2.6, -1.6], 40], cam2: [[-7, 3.6, 6.5], [-8.5, 3.6, -1.6], 38], extra: (lf) => <><Panel lf={lf} title="THE ALLEGATION" lines={['SHELL COMPANIES', '~240,000 BANNED NVIDIA CHIPS']} times={[0, rel(G('US investigators allege'), T('leaders used shell companies')), rel(G('US investigators allege'), T('Nvidia chips that America'))]} /><Source name="CBS NEWS" /></>},
  {s: G('Megaspeed says checks'), e: G('But that Megaspeed leader'), scene: 'megaspeed', over: NOTAG, post: {bokeh: 6}, cam: [[1.2, 3.0, 13], [-1.2, 2.6, -1], 44], cam2: [[1.2, 3.0, 12], [-1.2, 2.6, -1], 44], extra: (lf) => <Panel lf={lf} x={420} w={1080} title="WHAT THEY SAY" lines={['MEGASPEED: CHECKS FOUND NO WRONGDOING', 'NVIDIA: INVESTIGATED AND DEBUNKED']} times={[0, 0, rel(G('Megaspeed says checks'), T('Nvidia says the claims were'))]} />},
  {s: G('But that Megaspeed leader'), e: G('Her name is Alice Huang'), scene: 'door', over: NOTAG, cam: [[0, 2.0, 9.5], [0, 1.9, 0], 32], cam2: [[0, 2.0, 7.6], [0, 1.95, -1], 30]},

  // ACT 4: THE WOMAN IN THE FILE
  {
    s: G('Her name is Alice Huang'),
    e: G('Same last name as Jensen'),
    scene: 'door',
    over: NOTAG,
    cam: [[0, 2.0, 7.6], [0, 1.95, -1], 30],
    cam2: [[0, 2.1, 6.6], [0, 2.05, -1.2], 29],
    extra: (lf) => <><svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{position: 'absolute', inset: 0}}><NameTag x={70} y={700} name="ALICE HUANG" title="FORMER MEGASPEED LEADER" start={10} /></svg></>,
  },
  {s: G('Same last name as Jensen'), e: G('In 2024, the New York Times'), scene: 'door', over: NOTAG, post: {bokeh: 6}, cam: [[0, 2.1, 6.6], [0, 2.05, -1.2], 29], cam2: [[0, 2.1, 6.2], [0, 2.05, -1.2], 29], extra: (lf) => <Panel lf={lf} x={460} y={330} w={1000} lines={['ALICE HUANG  ·  JENSEN HUANG', 'SAME LAST NAME', 'NOT RELATED']} times={[0, 0, rel(G('Same last name as Jensen'), T("They're not related"))]} />},
  {s: G('In 2024, the New York Times'), e: G('But in spring 2026'), scene: 'taipei', cam: [[-1.3, 6.2, 6], [0.4, 2.0, -22], 34], cam2: [[-1.1, 3.0, -15], [0.4, 1.7, -22], 30], extra: (lf) => <><TypedCard text="Taiwan · 2024" lf={lf} /><NYT /></>},
  {s: G('But in spring 2026'), e: G('It was written under'), scene: 'washington', cam: [[-2.5, 3.0, 4.5], [0, 3.8, -3], 40], cam2: [[-1.6, 3.4, 2.6], [0, 4.0, -3], 36], extra: (lf) => <><TypedCard text="Spring 2026" lf={lf} /><NYT /></>},
  {s: G('It was written under'), e: G('And it made a shocking claim'), scene: 'washington', cam: [[0.6, 3.1, 6.6], [0, 2.0, -1], 40], cam2: [[0.5, 3.0, 5.8], [0, 2.0, -1], 39], extra: P(['MARCO RUBIO', 'US SECRETARY OF STATE'], {title: 'WRITTEN UNDER'})},
  {s: G('And it made a shocking claim'), e: G('That Alice Huang had been recruited'), scene: 'washington', cam: [[0.45, 2.6, 2.7], [0.35, 1.45, -0.1], 34], cam2: [[0.38, 2.0, 1.2], [0.35, 1.45, -0.1], 30]},
  {s: G('That Alice Huang had been recruited'), e: G('The Financial Times later'), scene: 'door', over: {tag: 'ALLEGED, PER THE FILE'}, cam: [[0, 2.0, 8.6], [0, 1.9, 0], 32], cam2: [[0, 2.1, 6.6], [0, 2.0, -1], 30], extra: (lf) => <Panel lf={lf} y={600} title="THE FILE CLAIMS" lines={["RECRUITED BY CHINA'S", 'MINISTRY OF STATE SECURITY', 'TARGET: JENSEN HUANG']} times={[0, 0, rel(G('That Alice Huang had been recruited'), T('And that her target'))]} />},
  {s: G('The Financial Times later'), e: G('Why would a spy agency'), scene: 'door', over: {tag: 'ALLEGED, PER THE FILE'}, cam: [[0, 2.0, 7.4], [0, 1.95, -1], 30], cam2: [[0, 2.0, 6.6], [0, 1.95, -1], 30], extra: (lf) => <><Panel lf={lf} y={640} title="THE FILE ALSO CLAIMS" lines={['A ROMANTIC RELATIONSHIP']} /><Source name="FINANCIAL TIMES" /></>},
  {s: G('Why would a spy agency'), e: G("But here's what nobody has proven"), scene: 'keynote', props: {expr: 'focused'}, cam: [[0.9, 2.75, 6.2], [2.0, 2.45, 0.6], 30], cam2: [[1.1, 2.75, 4.8], [2.05, 2.5, 0.6], 28], extra: (lf) => <StackWords lf={lf} x={620} y0={330} items={[["WHO'S BUYING", rel(G('Why would a spy agency'), T("Because he knows who's buying"))], ["WHAT'S NEXT", rel(G('Why would a spy agency'), MID("Because he knows who's buying", 0.65))], ['WHAT HE TELLS WASHINGTON', rel(G('Why would a spy agency'), T('and what he\'s telling Washington'))]]} />},
  {
    s: G("But here's what nobody has proven"),
    e: G('For months, the file stayed'),
    scene: 'washington',
    cam: [[0.6, 3.1, 6.6], [0, 2.0, -1], 40],
    cam2: [[0.5, 2.9, 5.4], [0, 2.0, -1], 38],
    extra: P(['THE FILE: NEVER MADE PUBLIC', 'ALICE HUANG: NOT CHARGED', 'CHINA: "NO PROOF"'], {title: 'NOT PROVEN', times: [rel(G("But here's what nobody has proven"), T('The file has never been made')), rel(G("But here's what nobody has proven"), T('Alice Huang has not been charged')), rel(G("But here's what nobody has proven"), T("And China's government says"))]}),
  },
  {s: G('For months, the file stayed'), e: G('Day one. The New York Times'), scene: 'doorstep', cam: [[0.8, 2.4, 6.5], [0.4, 1.6, -1], 40], cam2: [[0.6, 2.2, 5.0], [0.4, 1.5, -1], 38], extra: (lf) => <BigWords text="OCTOBER 29" lf={lf} at={rel(G('For months, the file stayed'), T('Then, on October 29th'))} />},

  // ACT 5: FOURTEEN DAYS
  {s: G('Day one. The New York Times'), e: G('Nvidia pushes back'), scene: 'doorstep', cam: [[0.6, 2.2, 5.0], [0.4, 1.5, -1], 38], cam2: [[0.35, 1.5, 2.6], [0.2, 0.55, -0.3], 34], extra: (lf) => <><DayCard day="1" date="29 OCTOBER" lf={lf} /><NYT /></>},
  {s: G('Nvidia pushes back'), e: G('Day eleven'), scene: 'tower', post: {bokeh: 5}, cam: [[0, 1.6, 22], [0, 11, -6], 60], cam2: [[0, 1.5, 20], [0, 11.5, -6], 60], extra: P(['MEETINGS WITH ALICE HUANG', 'WERE "NOT UNUSUAL"'], {title: 'NVIDIA SAYS', x: 420, w: 1080})},
  {s: G('Day eleven'), e: G('I owe my family'), scene: 'letter', cam: [[3.6, 3.2, 7], [0, 2.2, -0.6], 38], cam2: [[3.0, 2.8, 5.2], [0, 2.2, -0.6], 36], extra: (lf) => <DayCard day="11" date="SUNDAY, 8 NOVEMBER" lf={lf} />},
  {s: G('I owe my family'), e: G('I was unfaithful to my wife'), scene: 'letter', cam: [[2.4, 2.7, 4.2], [0, 2.4, -0.9], 32], cam2: [[2.2, 2.7, 3.8], [0, 2.4, -0.9], 31], extra: (lf) => <QuoteCard text="I owe my family and all of you an apology." who="JENSEN HUANG, LETTER TO STAFF" lf={lf} />},
  {s: G('I was unfaithful to my wife'), e: MID('I was unfaithful to my wife', 0.52), scene: 'letter', cam: [[2.2, 2.7, 3.8], [0, 2.4, -0.9], 31], cam2: [[2.0, 2.7, 3.6], [0, 2.4, -0.9], 30], extra: (lf) => <QuoteCard text="I was unfaithful to my wife." who="JENSEN HUANG, LETTER TO STAFF" lf={lf} />},
  {s: MID('I was unfaithful to my wife', 0.52), e: G("Nvidia's board,"), scene: 'letter', cam: [[1.8, 2.75, 3.2], [0, 2.6, -1.0], 28], cam2: [[1.5, 2.75, 2.8], [0, 2.6, -1.0], 26], extra: (lf) => <BigWords text="WITH WHO?" lf={lf} at={rel(MID('I was unfaithful to my wife', 0.52), T("But he doesn't say who"))} />},
  {s: G("Nvidia's board,"), e: G('President Trump calls Huang'), scene: 'board', cam: [[0, 2.9, 7.6], [0, 2.35, 0], 33], cam2: [[0, 2.8, 6.4], [0, 2.3, 0], 31], extra: P(['OUTSIDE INVESTIGATION', 'NO REASON TO BELIEVE', 'SECRETS WERE LEAKED'], {title: 'THE BOARD', x: 560, y: 120, w: 800, times: [0, rel(G("Nvidia's board,"), T('It says it has no reason')), rel(G("Nvidia's board,"), T('It says it has no reason'))]})},
  {s: G('President Trump calls Huang'), e: after('man. For a moment', 0.55), scene: 'tower', cam: [[0, 1.6, 22], [0, 11, -6], 60], extra: (lf) => <QuoteCard text="A very honorable man." who="PRESIDENT TRUMP" lf={lf} />},
  {s: after('man. For a moment', 0.55), e: G('Day twelve'), scene: 'keynote', props: {expr: 'happy'}, cam: [[0.9, 2.0, 9.4], [1.2, 2.05, 0], 32], cam2: [[1.3, 2.2, 7.6], [1.8, 2.2, 0.3], 31]},
  {s: G('Day twelve'), e: G('And the Times reports that the US'), scene: 'crash', props: {drop: ''}, over: {loc: undefined}, anim: (lf) => ({chartP: interpolate(lf, [6, 50], [0.3, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}), cam: [[1.2, 5.3, 5.5], [1.2, 5.3, -9], 42], cam2: [[1.6, 5.2, 3.6], [1.6, 5.1, -9], 40], extra: (lf) => <DayCard day="12" date="MONDAY, 9 NOVEMBER" lf={lf} />},
  {s: G('And the Times reports that the US'), e: G('Day fourteen'), scene: 'washington', cam: [[0.6, 3.1, 6.6], [0, 2.0, -1], 40], cam2: [[0.45, 2.6, 3.0], [0.35, 1.45, -0.1], 34], extra: (lf) => <><Panel lf={lf} lines={['US JUSTICE DEPARTMENT', 'TAKING OVER THE MEGASPEED CASE']} /><NYT /></>},
  {s: G('Day fourteen'), e: G('talking to five people'), scene: 'tower', cam: [[0, 1.6, 24], [0, 10, -6], 58], cam2: [[0, 4, 9], [0, 12, -6], 52], extra: (lf) => <><DayCard day="14" date="WEDNESDAY, 11 NOVEMBER" lf={lf} /><BigWords text="FROM INSIDE NVIDIA" lf={lf} at={rel(G('Day fourteen'), MID('Day fourteen. This time', 0.5))} /></>},
  {s: G('talking to five people'), e: G('Nvidia, Huang and the employee'), scene: 'emptychair', cam: [[0, 2.6, 7.6], [0, 1.3, 0], 36], cam2: [[0, 2.4, 6.2], [0, 1.3, 0], 35], extra: (lf) => <><Panel lf={lf} lines={['5 PEOPLE WHO WORKED AT NVIDIA', 'A SECOND RELATIONSHIP', 'A SENIOR EMPLOYEE', 'WHO REPORTED TO HUANG']} times={[0, rel(G('talking to five people'), T('reports a second relationship')), rel(G('talking to five people'), T('With a senior employee')), rel(G('talking to five people'), T('With a senior employee'))]} /><NYT /></>},
  {s: G('Nvidia, Huang and the employee'), e: G('That evening, The Wall Street'), scene: 'emptychair', over: {tag: 'NOT CONFIRMED'}, cam: [[1.4, 2.2, 4.6], [0, 1.4, 0], 34], cam2: [[1.1, 2.0, 3.8], [0, 1.4, 0], 32], extra: P(['NVIDIA · HUANG · THE EMPLOYEE'], {title: 'NOT CONFIRMED BY', y: 640})},
  {s: G('That evening, The Wall Street'), e: G('After the market closes'), scene: 'board', cam: JONES_CAM, cam2: [[0.6, 2.9, 4.2], [0, 2.4, -0.3], 34], extra: (lf) => <><Panel lf={lf} y={120} x={80} w={720} lines={['THE BOARD IS GETTING', 'READY TO PUSH HIM OUT']} /><Source name="THE WALL STREET JOURNAL" /></>},
  {s: G('After the market closes'), e: G('That night, the board accepts'), scene: 'crash', props: {drop: '8%'}, over: {loc: undefined}, cam: [[1.2, 5.3, 5.5], [1.2, 5.3, -9], 42], cam2: [[1.6, 5.2, 3.6], [1.6, 5.1, -9], 40], extra: (lf) => <BigWords text="−8% AFTER HOURS" lf={lf} at={rel(G('After the market closes'), MID('After the market closes', 0.6))} color="#FF5A5A" />},
  {s: G('That night, the board accepts'), e: G('Day fifteen'), scene: 'emptychair', cam: [[0, 2.6, 7.6], [0, 1.3, 0], 36], cam2: [[0, 3.2, 9.5], [0, 1.3, 0], 38], extra: (lf) => <BigWords text="RESIGNATION ACCEPTED" lf={lf} at={20} />},

  // ACT 6: THE BILL
  {s: G('Day fifteen'), e: G('As CEO, as president'), scene: 'printer', cam: [[1.6, 3.1, 3.4], [0, 1.7, 0.2], 40], cam2: [[0.7, 2.5, 2.1], [0, 1.6, 0.6], 33], extra: (lf) => <><DayCard day="15" date="THURSDAY, 12 NOVEMBER" lf={lf} /></>},
  {s: G('As CEO, as president'), e: after('No reason given. The chief', 1.1), scene: 'printer', over: {stamp: undefined}, cam: [[0.7, 2.5, 2.1], [0, 1.6, 0.6], 33], cam2: [[0.6, 2.6, 2.4], [0, 1.6, 0.6], 34], extra: (lf) => <>{RESIGNED(lf)}{lf > rel(G('As CEO, as president'), T('Effective immediately')) && <BigWords text="EFFECTIVE IMMEDIATELY" lf={lf} at={rel(G('As CEO, as president'), T('Effective immediately'))} color="#FF5A5A" />}</>},
  {s: after('No reason given. The chief', 1.1), e: G('And Harvey Jones, on the board'), scene: 'board', cam: KRESS_CAM, cam2: [[-1.4, 2.85, 2.6], [-1.7, 2.6, -0.3], 30], extra: () => <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{position: 'absolute', inset: 0}}><NameTag x={70} y={820} name="COLETTE KRESS" title="CHIEF FINANCIAL OFFICER → INTERIM CEO" start={8} /></svg>},
  {s: G('And Harvey Jones, on the board'), e: G('Then comes the drop you saw'), scene: 'board', cam: JONES_CAM, cam2: [[1.4, 2.85, 2.6], [1.7, 2.6, -0.3], 30], extra: () => <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{position: 'absolute', inset: 0}}><NameTag x={70} y={820} name="HARVEY JONES" title="FIRST-EVER BOARD CHAIR · ON THE BOARD SINCE 1993" start={8} /></svg>},
  {s: G('Then comes the drop you saw'), e: G('But zoom out'), scene: 'crash', props: {drop: '4%'}, over: {loc: 'NEW YORK · THE CLOSE'}, cam: [[0, 3.6, 13], [0, 3.0, -2], 42], cam2: [[0, 3.3, 11], [0, 2.9, -2], 40], extra: (lf) => <BigWords text="CLOSE: −4% · JUST ABOVE $4T" lf={lf} at={rel(G('Then comes the drop you saw'), T('Down about 4%'))} color="#FFD34A" />},
  {s: G('But zoom out'), e: G('So what does this mean for you'), scene: 'tower', cam: [[0, 1.6, 20], [0, 11, -6], 58], cam2: [[0, 2.6, 30], [0, 9, -6], 60], extra: (lf) => <><BigWords text="−$1.6T SINCE OCTOBER" lf={lf} at={rel(G('But zoom out'), T('Nvidia has lost about $1.6 trillion'))} color="#FF5A5A" /><Source name="CNBC" /></>},
  {s: G('So what does this mean for you'), e: G('When one company gets this big'), scene: 'home', cam: [[0.6, 2.65, 6.6], [0, 2.0, 0], 36], cam2: [[0.4, 2.5, 4.6], [0.2, 2.2, -0.4], 32]},
  {s: G('When one company gets this big'), e: G("And it isn't over"), scene: 'home', shake: 0.04, cam: [[-1.8, 2.5, 4.6], [-0.4, 1.9, 0.4], 36], cam2: [[-1.4, 2.4, 3.8], [-0.2, 2.0, 0.2], 34]},
  {s: G("And it isn't over"), e: G('For the first time in 33 years'), scene: 'tower', cam: [[0, 1.6, 22], [0, 11, -6], 60], cam2: [[0, 1.4, 18], [0, 12, -6], 60], extra: P(['NOV 17: NVIDIA RESULTS', 'MEGASPEED: STILL UNDER INVESTIGATION'], {title: "WHAT'S NEXT", times: [rel(G("And it isn't over"), T('Nvidia reports its results')), rel(G("And it isn't over"), T('and the Megaspeed investigations'))]})},
  {s: G('For the first time in 33 years'), e: G('And the secret file at the center'), scene: 'finale', cam: [[0, 3.0, 14], [0, 3.0, 0], 44], cam2: [[0, 3.2, 10], [0, 3.4, 0], 46]},
  {s: G('And the secret file at the center'), e: E('No court has decided') + 0.8, scene: 'washington', cam: [[0.6, 3.1, 6.6], [0, 2.0, -1], 40], cam2: [[0.38, 2.0, 1.2], [0.35, 1.45, -0.1], 30], extra: (lf) => <BigWords text="NO COURT HAS DECIDED" lf={lf} at={rel(G('And the secret file at the center'), T('No court has decided'))} />},
];

export const TITLE_AT = [E('And it started with a secret') - 0.1, E('And it started with a secret') + 2.3];
export const END_AT = [E('No court has decided') + 0.8, 400.719521];

// transition between shot i and i+1: a soft gradient wipe to a new place, a soft fade within a place;
// never longer than 40% of either shot, so short shots don't turn to mush
const XF = EP.slice(0, -1).map((sh, i) => {
  const nx = EP[i + 1];
  const newPlace = place(sh.scene) !== place(nx.scene);
  const base = newPlace ? XFADE : XSOFT;
  const cap = Math.floor(0.4 * Math.min((sh.e - sh.s) * FPS, (nx.e - nx.s) * FPS));
  return {len: Math.max(6, Math.min(base, cap)), kind: newPlace ? 'wipe' : 'fade'};
});

export const Episode1 = () => (
  <AbsoluteFill style={{background: '#06080A'}}>
    <Audio src={staticFile('ep01/narration.mp3')} />
    {EP.map((sh, i) => {
      const fadeIn = i > 0 ? XF[i - 1].len : 0;
      const fadeKind = i > 0 ? XF[i - 1].kind : 'fade';
      const tail = i < EP.length - 1 ? XF[i].len : XFADE; // the last shot dissolves into the end card
      return (
        <Sequence key={i} from={Math.round(sh.s * FPS)} durationInFrames={Math.round((sh.e - sh.s) * FPS) + tail}>
          <Shot sh={{...sh, fadeIn, fadeKind, tail}} />
        </Sequence>
      );
    })}
    <Sequence from={Math.round(END_AT[0] * FPS)} durationInFrames={Math.round((END_AT[1] - END_AT[0]) * FPS)}>
      <EndCard />
    </Sequence>
  </AbsoluteFill>
);
