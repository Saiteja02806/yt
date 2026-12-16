// @ts-nocheck
// Episode 1 (Nvidia) character sheet, rendered as stills for approval.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, Defs, Grade, Hands, NameTag, OSWALD, ELITE, Puppet, Tag} from './kit';

export const LOOKS = {
  jensen: {jacket: 'leather', hairStyle: 'swept', hair: '#5C6166', trousers: '#1E2023'},
  investor: {shirt: '#3E7C7B', hairStyle: 'curly', hair: '#4A3426', trousers: '#2F4B63'},
  kress: {coat: '#2A3540', shirt: C.cream, hairStyle: 'bob', hair: '#D8C08A', trousers: '#2A3540'},
  jones: {coat: '#2B2F33', shirt: C.cream, tie: C.amber, hairStyle: 'sides', glasses: true, trousers: '#2B2F33'},
  host: {coat: C.charcoal, shirt: C.cream, tie: C.amber, hat: 'fedora', hairStyle: 'none', trousers: C.charcoal, faceShadow: true},
};

const Label = ({x, y, name, note}) => (
  <g>
    <text x={x} y={y} textAnchor="middle" fill={C.cream} fontFamily={OSWALD} fontSize="30" letterSpacing="3" fontWeight="600">{name}</text>
    {note && <text x={x} y={y + 32} textAnchor="middle" fill={C.amber} fontFamily={OSWALD} fontSize="20" letterSpacing="2">{note}</text>}
  </g>
);

const Head = ({x, y, look, expr, s = 0.62, label, seed}) => (
  <g>
    <clipPath id={`hc${seed}`}><rect x={x - 70} y={y - 120} width="140" height="150" rx="14" /></clipPath>
    <rect x={x - 70} y={y - 120} width="140" height="150" rx="14" fill="#16222A" stroke="#2C3A43" strokeWidth="2" />
    <g clipPath={`url(#hc${seed})`}><Puppet x={x} y={y + 20} s={s} look={look} expr={expr} seated breathe={false} blinkSeed={seed} /></g>
    <text x={x} y={y + 56} textAnchor="middle" fill={C.cream} opacity="0.8" fontFamily={OSWALD} fontSize="18" letterSpacing="2">{label}</text>
  </g>
);

const Silhouette = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx="0" cy="-100" rx="62" ry="74" fill="#0B0D0E" />
    <path d="M -62 -110 Q -70 -190 0 -186 Q 70 -190 62 -110 Q 70 -40 58 10 L -58 10 Q -70 -40 -62 -110 Z" fill="#0B0D0E" />
    <rect x="-72" y="0" width="144" height="196" rx="40" fill="#0B0D0E" />
    <rect x="-46" y="190" width="30" height="170" rx="14" fill="#0B0D0E" />
    <rect x="16" y="190" width="30" height="170" rx="14" fill="#0B0D0E" />
    <ellipse cx="0" cy="-100" rx="62" ry="74" fill="none" stroke={C.amber} strokeWidth="2.5" opacity="0.35" />
  </g>
);

export const Cast = () => (
  <AbsoluteFill style={{background: '#0E161B'}}>
    <svg viewBox="0 0 1920 1080" width={1920} height={1080}>
      <Defs />
      <rect width="1920" height="1080" fill="url(#wallNight)" />
      <ellipse cx="420" cy="380" rx="520" ry="460" fill="url(#lampGlow)" opacity="0.7" />
      <ellipse cx="1360" cy="420" rx="760" ry="420" fill="url(#lampGlow)" opacity="0.35" />
      <rect x="0" y="930" width="1920" height="150" fill="#0B1216" />
      <text x="60" y="70" fill={C.amber} fontFamily={OSWALD} fontSize="34" letterSpacing="6" fontWeight="600">HIDDEN HANDS · EPISODE 1 CAST</text>
      <text x="60" y="104" fill={C.cream} opacity="0.7" fontFamily={ELITE} fontSize="22">Character sheet v1 · for approval</text>

      {/* Jensen: hero pose + expressions */}
      <Puppet x={300} y={560} s={1.1} look={LOOKS.jensen} expr="happy" armL={[8, 4]} armR={[95, -30]} breathe={false} blinkSeed={2} />
      <NameTag x={60} y={150} name="JENSEN HUANG" title="NVIDIA CO-FOUNDER · CEO" start={-20} />
      {[['neutral', 'NEUTRAL'], ['happy', 'BIG GRIN'], ['focused', 'FOCUSED'], ['worried', 'WORRIED'], ['shocked', 'SHOCKED']].map(([e, l], i) => (
        <Head key={e} x={660 + (i % 2) * 160} y={250 + Math.floor(i / 2) * 210} look={LOOKS.jensen} expr={e} label={l} seed={i + 10} />
      ))}
      <Label x={300} y={1000} name="JENSEN HUANG" note="Caricature: swept grey hair + black leather jacket" />

      {/* the investor */}
      <Puppet x={1000} y={560} s={0.82} look={LOOKS.investor} expr="worried" armL={[30, -60]} armR={[30, -60]} breathe={false} blinkSeed={5} />
      <g transform="translate(1000 700)">
        <ellipse cx="0" cy="0" rx="58" ry="46" fill="#E9A4A0" stroke={C.ink} strokeWidth="3" />
        <rect x="-14" y="-52" width="28" height="8" rx="3" fill={C.ink} />
        <text x="0" y="10" textAnchor="middle" fill={C.ink} fontFamily={OSWALD} fontSize="22" fontWeight="700">401(k)</text>
      </g>
      <Label x={1000} y={1000} name="THE INVESTOR" note="You · 'your money'" />

      {/* Kress and Jones */}
      <Puppet x={1250} y={600} s={0.72} look={LOOKS.kress} expr="focused" armL={[6, 4]} armR={[6, 4]} breathe={false} blinkSeed={8} />
      <Label x={1250} y={1000} name="COLETTE KRESS" note="Interim CEO" />
      <Puppet x={1490} y={600} s={0.72} look={LOOKS.jones} expr="neutral" armL={[6, 4]} armR={[6, 4]} breathe={false} blinkSeed={9} />
      <Label x={1490} y={1000} name="HARVEY JONES" note="Board chair" />

      {/* Alice Huang: silhouette only */}
      <Silhouette x={1730} y={600} s={0.72} />
      <Tag text="ALLEGED, PER US MEMO" x={1840} y={420} />
      <Label x={1730} y={1000} name="ALICE HUANG" note="Silhouette only" />

      {/* the Hands + host, small, top right */}
      <Hands x={1300} y={170} s={0.55} targets={[]} />
      <text x="1300" y="250" textAnchor="middle" fill={C.cream} opacity="0.8" fontFamily={OSWALD} fontSize="20" letterSpacing="2">THE HANDS · channel signature</text>
      <Puppet x={1760} y={190} s={0.38} look={LOOKS.host} expr="neutral" seated breathe={false} blinkSeed={12} />
      <text x="1760" y="300" textAnchor="middle" fill={C.cream} opacity="0.8" fontFamily={OSWALD} fontSize="20" letterSpacing="2">THE HOST</text>
    </svg>
    <Grade vignette={0.45} />
  </AbsoluteFill>
);
