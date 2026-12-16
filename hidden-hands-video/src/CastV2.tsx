// @ts-nocheck
// Cast sheet v2: the Episode 1 characters shown the way they'll appear, lit inside small sets.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Toon} from './toon';
import {C, ELITE, Grade, Hands, NameTag, OSWALD, INTER, Tag} from './kit';

export const LOOKS2 = {
  jensen: {skin: 'warm', outfit: 'leather', hair: 'jensen', hairColor: '#5E6368', hairHi: '#B9BEC2', trousers: '#1C1D20'},
  investor: {skin: 'tan', outfit: 'sweater', shirt: '#2F8C86', hair: 'curly', hairColor: '#3B2A20', trousers: '#2F4B63'},
  kress: {skin: 'light', outfit: 'blazer', coat: '#25344A', shirt: '#EFE6D2', hair: 'bob', hairColor: '#E2C47E', hairHi: '#F7E3AE'},
  jones: {skin: 'light', outfit: 'suit', coat: '#2A2E33', shirt: '#F2EEE4', tie: '#B23A2E', hair: 'sides', hairColor: '#ECECE6', glasses: true},
  host: {skin: 'light', outfit: 'suit', coat: '#141517', shirt: '#EFE2BE', tie: '#D9A441', hair: 'none', hat: 'fedora', faceShadow: true},
};

const Panel = ({x, y, w = 940, h = 520, id, title, children}) => (
  <g transform={`translate(${x} ${y})`}>
    <clipPath id={`pc-${id}`}><rect width={w} height={h} rx="14" /></clipPath>
    <g clipPath={`url(#pc-${id})`}>{children}</g>
    <rect width={w} height={h} rx="14" fill="none" stroke="#3A4A54" strokeWidth="3" />
    <rect x="16" y={h - 50} width={title.length * 13 + 30} height="36" rx="6" fill="#0E1418" opacity="0.85" />
    <text x="31" y={h - 25} fill={C.amber} fontFamily={OSWALD} fontSize="20" letterSpacing="3">{title}</text>
  </g>
);

// A: keynote stage
const Stage = () => (
  <g>
    <defs>
      <radialGradient id="spot" cx="50%" cy="20%" r="70%"><stop offset="0%" stopColor="#FFF2CF" stopOpacity="0.55" /><stop offset="100%" stopColor="#FFF2CF" stopOpacity="0" /></radialGradient>
      <linearGradient id="screenG" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#7BD74A" /><stop offset="100%" stopColor="#1E6B2C" /></linearGradient>
    </defs>
    <rect width="940" height="520" fill="#0B1014" />
    <rect x="40" y="36" width="520" height="250" rx="8" fill="url(#screenG)" opacity="0.9" />
    <rect x="40" y="36" width="520" height="250" rx="8" fill="none" stroke="#9BE86C" strokeWidth="3" opacity="0.6" />
    {Array.from({length: 12}, (_, i) => <rect key={i} x={60 + i * 42} y={52 + (i % 3) * 8} width="24" height="210" fill="#FFFFFF" opacity="0.05" />)}
    <text x="300" y="192" textAnchor="middle" fill="#F4FFE9" fontFamily={OSWALD} fontSize="88" fontWeight="700" letterSpacing="12">NVIDIA</text>
    <ellipse cx="300" cy="160" rx="330" ry="190" fill="#8BE35A" opacity="0.14" />
    <path d="M 640 0 L 780 0 L 900 520 L 520 520 Z" fill="url(#spot)" />
    <rect x="0" y="400" width="940" height="120" fill="#141B21" />
    <ellipse cx="700" cy="408" rx="220" ry="24" fill="#FFF2CF" opacity="0.14" />
    {Array.from({length: 18}, (_, i) => <circle key={i} cx={30 + i * 52} cy={510 - (i % 2) * 8} r="26" fill="#05080A" />)}
    <Toon noBlink id="jA" x={700} y={190} s={0.95} look={LOOKS2.jensen} expr="laugh" armL={[-18, 10]} armR={[135, -30]} blinkSeed={2} />
    <NameTag x={40} y={312} name="JENSEN HUANG" title="NVIDIA CO-FOUNDER · CEO" start={-20} />
  </g>
);

// B: Jensen expressions, close-ups
const Faces = () => {
  const ex = [['neutral', 'NEUTRAL'], ['laugh', 'BIG LAUGH'], ['worried', 'WORRIED'], ['shocked', 'SHOCKED'], ['smug', 'CONFIDENT'], ['sleepy', 'TIRED']];
  return (
    <g>
      <rect width="940" height="520" fill="#16232B" />
      <ellipse cx="470" cy="160" rx="520" ry="300" fill="url(#lampGlow)" opacity="0.6" />
      {ex.map(([e, l], i) => {
        const cx = 170 + (i % 3) * 300, cy = 120 + Math.floor(i / 3) * 225;
        return (
          <g key={e}>
            <clipPath id={`fc${i}`}><circle cx={cx} cy={cy} r="88" /></clipPath>
            <circle cx={cx} cy={cy} r="88" fill="#22343F" />
            <g clipPath={`url(#fc${i})`}><Toon noBlink id={`jf${i}`} x={cx} y={cy + 70} s={1.05} look={LOOKS2.jensen} expr={e} blinkSeed={i + 30} /></g>
            <circle cx={cx} cy={cy} r="88" fill="none" stroke={C.amber} strokeWidth="3" opacity="0.7" />
            <text x={cx} y={cy + 118} textAnchor="middle" fill={C.cream} fontFamily={OSWALD} fontSize="20" letterSpacing="2" opacity="0.85">{l}</text>
          </g>
        );
      })}
    </g>
  );
};

// C: boardroom at night
const Boardroom = () => (
  <g>
    <rect width="940" height="520" fill="#1A2630" />
    <rect x="40" y="40" width="860" height="250" fill="#0C141B" />
    {Array.from({length: 40}, (_, i) => <rect key={i} x={50 + (i * 97) % 840} y={140 + ((i * 53) % 130)} width="14" height="20" fill={i % 3 ? '#F2C46B' : '#9FD3D6'} opacity="0.55" />)}
    {[0, 1, 2, 3].map((i) => <rect key={i} x={40 + i * 215} y="40" width="10" height="250" fill="#2B3A45" />)}
    <ellipse cx="470" cy="250" rx="380" ry="200" fill="url(#lampGlow)" opacity="0.8" />
    <Toon noBlink id="kC" x={310} y={290} s={0.82} look={LOOKS2.kress} expr="focused" seated armL={[-10, 50]} armR={[10, -50]} blinkSeed={8} />
    <Toon noBlink id="hC" x={630} y={290} s={0.82} look={LOOKS2.jones} expr="neutral" seated armL={[-10, 50]} armR={[10, -50]} blinkSeed={9} />
    <path d="M 60 380 L 880 380 L 940 520 L 0 520 Z" fill="#5A3E2B" stroke="#2A1D14" strokeWidth="3" />
    <rect x="60" y="374" width="820" height="10" fill="#7A5539" />
    <rect x="420" y="340" width="100" height="40" rx="4" fill="#EFE6D2" stroke={C.ink} strokeWidth="2" />
    <text x="470" y="366" textAnchor="middle" fill={C.ink} fontFamily={OSWALD} fontSize="18" letterSpacing="2">8-K</text>
    <g transform="translate(150 410)"><rect width="230" height="48" fill={C.cream} /><text x="12" y="34" fill={C.charcoal} fontFamily={OSWALD} fontSize="26" fontWeight="700">COLETTE KRESS</text></g>
    <g transform="translate(560 410)"><rect width="230" height="48" fill={C.cream} /><text x="12" y="34" fill={C.charcoal} fontFamily={OSWALD} fontSize="26" fontWeight="700">HARVEY JONES</text></g>
  </g>
);

// D: the investor at home + Alice Huang in a doorway
const HomeAndDoor = () => (
  <g>
    <rect width="940" height="520" fill="#2A2420" />
    {/* kitchen half */}
    <rect x="0" y="0" width="520" height="520" fill="#3A2F27" />
    <rect x="40" y="40" width="200" height="150" fill="#9CC9D8" opacity="0.5" stroke="#2A1D14" strokeWidth="6" />
    <ellipse cx="260" cy="200" rx="300" ry="220" fill="url(#lampGlow)" opacity="0.9" />
    <Toon noBlink id="iD" x={260} y={250} s={0.8} look={LOOKS2.investor} expr="worried" seated armL={[-20, 70]} armR={[20, -70]} blinkSeed={5} />
    <rect x="20" y="360" width="480" height="160" fill="#6B4A33" stroke="#2A1D14" strokeWidth="3" />
    <g transform="translate(175 330) rotate(-4)">
      <rect width="170" height="110" rx="4" fill="#FBF6EA" stroke={C.ink} strokeWidth="2" />
      <text x="12" y="26" fill={C.ink} fontFamily={OSWALD} fontSize="18" fontWeight="700">401(k) STATEMENT</text>
      <circle cx="120" cy="70" r="28" fill="#D9D2C3" />
      <path d="M 120 70 L 120 42 A 28 28 0 0 1 140 52 Z" fill="#76B900" />
      <rect x="12" y="50" width="70" height="7" rx="3" fill="#C8C0B0" /><rect x="12" y="66" width="56" height="7" rx="3" fill="#C8C0B0" />
    </g>
    {/* doorway half */}
    <rect x="520" y="0" width="420" height="520" fill="#0D1114" />
    <rect x="640" y="70" width="190" height="390" fill="#E7B76A" />
    <rect x="640" y="70" width="190" height="390" fill="url(#lampGlow)" />
    <Toon noBlink id="aD" x={735} y={230} s={0.86} silhouette armL={[-6, 4]} armR={[6, -4]} blinkSeed={3} />
    <path d="M 640 460 L 830 460 L 900 520 L 580 520 Z" fill="#E7B76A" opacity="0.25" />
    <Tag text="ALLEGED, PER US MEMO" x={920} y={60} />
    <text x="735" y="498" textAnchor="middle" fill={C.cream} fontFamily={OSWALD} fontSize="20" letterSpacing="3">ALICE HUANG</text>
  </g>
);

export const CastV2 = () => (
  <AbsoluteFill style={{background: '#090D10'}}>
    <svg viewBox="0 0 1920 1080" width={1920} height={1080}>
      <defs>
        <radialGradient id="lampGlow" cx="50%" cy="50%" r="50%"><stop offset="0%" stopColor="#FFD98A" stopOpacity="0.55" /><stop offset="45%" stopColor="#F2B65A" stopOpacity="0.18" /><stop offset="100%" stopColor="#F2B65A" stopOpacity="0" /></radialGradient>
      </defs>
      <text x="20" y="22" fill={C.amber} fontFamily={OSWALD} fontSize="16" letterSpacing="4">HIDDEN HANDS · EPISODE 1 CAST · v2 (characters shown in their scenes)</text>
      <Panel x={14} y={34} id="a" title="JENSEN · KEYNOTE STAGE"><Stage /></Panel>
      <Panel x={966} y={34} id="b" title="JENSEN · EXPRESSIONS"><Faces /></Panel>
      <Panel x={14} y={556} id="c" title="THE BOARD · KRESS AND JONES"><Boardroom /></Panel>
      <Panel x={966} y={556} id="d" title="THE INVESTOR · ALICE HUANG (SILHOUETTE)"><HomeAndDoor /></Panel>
    </svg>
    <Grade vignette={0.35} />
  </AbsoluteFill>
);
