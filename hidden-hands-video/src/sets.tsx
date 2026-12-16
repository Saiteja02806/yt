// @ts-nocheck
// Sets and props for Hidden Hands. Every set has a motivated light source, depth layers and in-world text.
import React from 'react';
import {Easing, interpolate, random, useCurrentFrame} from 'remotion';
import {C, ELITE, INTER, Layer, OSWALD, Puppet, clamp, ease, fade, field, pop} from './kit';

// ---------- night city ----------
export const NightCity = ({focusWindow = true}) => {
  const f = useCurrentFrame();
  const far = field(26, 'far', 1920, 1);
  const mid = field(18, 'mid', 1920, 1);
  const stars = field(70, 'st', 1920, 380);
  const bldg = (x, w, h, color, seed, lit = 0.35, base = 1080) => {
    const cols = Math.floor(w / 34), rows = Math.floor(h / 46);
    return (
      <g key={seed}>
        <rect x={x} y={base - h} width={w} height={h} fill={color} />
        {Array.from({length: cols * rows}, (_, i) => {
          const c = i % cols, r = Math.floor(i / cols);
          const on = random(`${seed}-${i}`) < lit;
          if (!on) return null;
          const warm = random(`${seed}w${i}`);
          return <rect key={i} x={x + 10 + c * 34} y={base - h + 16 + r * 46} width={16} height={22} fill={warm < 0.7 ? '#F2C46B' : '#9FD3D6'} opacity={0.55 + 0.4 * random(`${seed}o${i}`)} />;
        })}
      </g>
    );
  };
  return (
    <g>
      <rect width="1920" height="1080" fill="url(#nightSky)" />
      <Layer depth={0.15}>
        {stars.map(([x, y, s], i) => <circle key={i} cx={x} cy={y} r={0.8 + s * 1.4} fill="#E8EEF0" opacity={0.25 + 0.5 * Math.abs(Math.sin(f / 20 + i))} />)}
        <circle cx="1560" cy="190" r="160" fill="url(#moonGlow)" />
        <circle cx="1560" cy="190" r="46" fill="#F3EBD2" />
      </Layer>
      <Layer depth={0.35} filter="url(#blur2)">
        {far.map(([x, , s], i) => <rect key={i} x={x - 40} y={1080 - (260 + s * 300)} width={70 + s * 60} height={300 + s * 300} fill="#14262E" />)}
      </Layer>
      <Layer depth={0.6}>
        {mid.map(([x, , s], i) => bldg(x - 60, 110 + s * 80, 360 + s * 260, '#0F1C23', 'm' + i, 0.22))}
      </Layer>
      <Layer depth={1}>
        {bldg(-40, 420, 640, '#0A141A', 'n1', 0.3)}
        {bldg(1380, 520, 700, '#0A141A', 'n2', 0.3)}
        {/* hero building with the engineer's window */}
        <rect x="560" y="300" width="760" height="780" fill="#0C171D" />
        {Array.from({length: 40}, (_, i) => {
          const c = i % 8, r = Math.floor(i / 8);
          if (focusWindow && c === 4 && r === 2) return null;
          const on = random(`h${i}`) < 0.3;
          return <rect key={i} x={600 + c * 90} y={350 + r * 140} width={56} height={84} fill={on ? '#E8B864' : '#16242B'} opacity={on ? 0.7 : 1} />;
        })}
        {focusWindow && (
          <g>
            <rect x="950" y="630" width="56" height="84" fill="#F7C873" />
            <rect x="950" y="630" width="56" height="84" fill="url(#lampGlow)" />
            {/* tiny silhouette of the engineer at a laptop */}
            <circle cx="976" cy="672" r="9" fill="#2A1E14" />
            <rect x="966" y="681" width="20" height="20" rx="5" fill="#2A1E14" />
            <rect x="984" y="690" width="16" height="10" fill="#8FD0D0" />
            <circle cx="978" cy="672" r="40" fill="url(#lampGlow)" />
          </g>
        )}
      </Layer>
    </g>
  );
};

// ---------- the engineer's room ----------
export const Room = ({engineer, laptopGlow = 1, children}) => {
  const f = useCurrentFrame();
  const bokeh = field(22, 'bk', 520, 440);
  return (
    <g>
      <Layer depth={0.85}>
        <rect x="-200" y="-100" width="2320" height="1300" fill="url(#wallNight)" />
        {Array.from({length: 40}, (_, i) => <rect key={i} x={-200 + i * 60} y="-100" width="2" height="1300" fill="#FFFFFF" opacity="0.025" />)}
        {/* window with blurred city */}
        <g>
          <rect x="1170" y="150" width="560" height="470" fill="#0B151B" />
          <g filter="url(#blur8)">
            {bokeh.map(([x, y, s], i) => <circle key={i} cx={1180 + x} cy={160 + y} r={10 + s * 26} fill={s < 0.6 ? '#F2C46B' : '#7FC3C6'} opacity={0.25 + s * 0.35} />)}
          </g>
          <rect x="1170" y="150" width="560" height="470" fill="none" stroke={C.woodDark} strokeWidth="22" />
          <line x1="1450" y1="150" x2="1450" y2="620" stroke={C.woodDark} strokeWidth="14" />
          <line x1="1170" y1="385" x2="1730" y2="385" stroke={C.woodDark} strokeWidth="14" />
        </g>
        {/* calendar: in-world date */}
        <g transform="translate(300 190) rotate(-2)">
          <rect x="0" y="0" width="190" height="230" rx="6" fill="#F3EBD6" stroke={C.ink} strokeWidth="3" filter="url(#soft)" />
          <rect x="0" y="0" width="190" height="56" rx="6" fill={C.red} />
          <text x="95" y="40" textAnchor="middle" fill="#fff" fontFamily={OSWALD} fontSize="30" letterSpacing="3">SEPT 2026</text>
          {Array.from({length: 28}, (_, i) => <rect key={i} x={14 + (i % 7) * 24} y={72 + Math.floor(i / 7) * 36} width="16" height="16" rx="3" fill={C.slate} opacity="0.35" />)}
          <circle cx={14 + 3 * 24 + 8} cy={72 + 2 * 36 + 8} r="15" fill="none" stroke={C.red} strokeWidth="3.5" />
          <text x="95" y="222" textAnchor="middle" fill={C.red} fontFamily={ELITE} fontSize="16">interview!</text>
        </g>
        {/* shelf + plant */}
        <rect x="620" y="300" width="280" height="14" fill={C.woodDark} />
        <rect x="650" y="230" width="22" height="70" fill={C.teal} /><rect x="676" y="244" width="18" height="56" fill={C.amber} /><rect x="698" y="238" width="20" height="62" fill={C.slate} />
        <path d="M 820 300 L 812 260 L 868 260 L 860 300 Z" fill={C.red} />
        <path d="M 840 262 Q 800 210 812 180 M 840 262 Q 850 200 880 190 M 840 262 Q 830 220 845 170" stroke="#4E7A55" strokeWidth="8" fill="none" strokeLinecap="round" />
        {/* lamp light pool on wall */}
        <ellipse cx="470" cy="470" rx="420" ry="300" fill="url(#lampGlow)" opacity="0.8" />
      </Layer>
      <Layer depth={1}>
        {engineer}
        {/* desk */}
        <rect x="200" y="700" width="1520" height="30" rx="6" fill="url(#woodTop)" stroke={C.ink} strokeWidth="3" />
        <rect x="240" y="730" width="1440" height="400" fill={C.woodDark} stroke={C.ink} strokeWidth="3" />
        <rect x="240" y="730" width="1440" height="60" fill="#000" opacity="0.25" />
        {/* laptop lid (back) */}
        <path d="M 820 560 L 1100 560 L 1112 704 L 808 704 Z" fill="#3C4850" stroke={C.ink} strokeWidth="3.5" />
        <circle cx="960" cy="630" r="16" fill={C.amber} opacity="0.85" />
        <rect x="868" y="590" width="44" height="26" rx="5" fill={C.teal} transform="rotate(-8 890 603)" />
        <ellipse cx="960" cy="560" rx="200" ry="120" fill="url(#screenGlow)" opacity={0.55 * laptopGlow} style={{mixBlendMode: 'screen'}} />
        {/* lamp */}
        <g>
          <ellipse cx="470" cy="702" rx="70" ry="12" fill={C.charcoal} />
          <path d="M 470 700 L 500 560 L 600 500" stroke={C.charcoal} strokeWidth="12" fill="none" strokeLinecap="round" />
          <path d="M 560 470 L 660 470 L 690 540 L 530 540 Z" fill={C.amber} stroke={C.ink} strokeWidth="3.5" />
          <ellipse cx="610" cy="560" rx="260" ry="190" fill="url(#lampGlow)" />
          <path d="M 540 540 L 680 540 L 820 700 L 400 700 Z" fill="#FFD98A" opacity="0.10" />
        </g>
        {/* mug with steam */}
        <g transform="translate(1300 640)">
          <rect x="0" y="0" width="56" height="62" rx="8" fill={C.cream} stroke={C.ink} strokeWidth="3" />
          <path d="M 56 14 Q 80 14 80 32 Q 80 50 56 50" fill="none" stroke={C.ink} strokeWidth="5" />
          {[0, 1, 2].map((i) => {
            const y = -((f * 1.2 + i * 30) % 90);
            return <path key={i} d={`M ${16 + i * 12} ${y} q 10 -14 0 -28 q -10 -14 0 -28`} stroke="#FFFFFF" strokeWidth="4" fill="none" opacity={0.25 * (1 - -y / 90)} strokeLinecap="round" />;
          })}
        </g>
        {children}
      </Layer>
    </g>
  );
};

export const engineerLook = {shirt: C.cream, hairStyle: 'short', hair: C.charcoal, lanyard: C.amber};

// ---------- laptop screen with a video call ----------
export const Silhouette = ({x = 0, y = 0, s = 1, smile = 1, kind = 'recruiter', glint = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -230 330 Q -220 150 -60 130 L 60 130 Q 220 150 230 330 Z" fill={C.charcoal} />
    {kind === 'ceo' && <path d="M -14 132 L 14 132 L 22 260 L 0 290 L -22 260 Z" fill={C.red} opacity="0.8" />}
    <ellipse cx="0" cy="20" rx="104" ry="122" fill={C.charcoal} />
    {kind === 'ceo' && <path d="M -104 0 Q -96 -120 0 -112 Q 96 -120 104 0 Q 70 -70 0 -76 Q -70 -70 -104 0 Z" fill="#0B0D0E" />}
    <ellipse cx="0" cy="20" rx="104" ry="122" fill="none" stroke={C.amber} strokeWidth="3" opacity="0.35" />
    <circle cx="38" cy="0" r={9} fill={C.cream} opacity={glint} />
    <circle cx="38" cy="0" r={22} fill={C.cream} opacity={0.15 * glint} />
    <path d={`M -50 62 Q 0 ${62 + 40 * smile} 50 62`} stroke={C.cream} strokeWidth="6" fill="none" strokeLinecap="round" opacity={0.85} />
  </g>
);

export const CallScreen = ({title = 'Interview · Round 1', tiles = ['recruiter'], bubbles = [], ceoIn = 1, smile = 1, glint = 1}) => {
  const f = useCurrentFrame();
  const bk = field(16, 'office', 1, 1);
  const tileBg = (x, y, w, h, seed) => (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="18" fill="#1D2A31" />
      <g filter="url(#blur16)" clipPath="">
        {bk.map(([bx, by, s], i) => <circle key={i} cx={x + bx * w} cy={y + random(seed + i) * h * 0.6} r={20 + s * 50} fill={s < 0.5 ? '#E3A752' : '#5E8F92'} opacity={0.35} />)}
      </g>
      <rect x={x} y={y + h - 220} width={w} height="220" fill="#000" opacity="0.25" />
    </g>
  );
  const two = tiles.length > 1;
  return (
    <g>
      <rect width="1920" height="1080" fill="#05080A" />
      <rect x="40" y="30" width="1840" height="1020" rx="34" fill="#0F151A" stroke="#2B353C" strokeWidth="6" />
      {/* app top bar */}
      <rect x="70" y="60" width="1780" height="64" rx="14" fill="#18222A" />
      <circle cx="108" cy="92" r="9" fill={C.red} opacity={0.5 + 0.5 * Math.sin(f / 6)} />
      <text x="130" y="101" fill={C.cream} fontFamily={INTER} fontSize="26" fontWeight="600">{title}</text>
      <text x="1820" y="101" textAnchor="end" fill="#8EA2AD" fontFamily={INTER} fontSize="22">00:{String(12 + Math.floor(f / 30)).padStart(2, '0')}</text>
      {/* tiles */}
      {!two && (
        <g>
          {tileBg(90, 150, 1290, 780, 'a')}
          <Silhouette x={735} y={470} s={1.55} smile={smile} glint={glint} />
          <rect x="110" y="870" width="230" height="44" rx="10" fill="#000" opacity="0.55" />
          <text x="128" y="900" fill={C.cream} fontFamily={INTER} fontSize="22">Recruiter</text>
        </g>
      )}
      {two && (
        <g>
          {tileBg(90, 150, 640, 780, 'a')}
          <Silhouette x={410} y={470} s={1.05} smile={smile} glint={glint} />
          <rect x="110" y="870" width="200" height="44" rx="10" fill="#000" opacity="0.55" />
          <text x="128" y="900" fill={C.cream} fontFamily={INTER} fontSize="22">Recruiter</text>
          <g opacity={ceoIn} transform={`translate(${(1 - ceoIn) * 120} 0)`}>
            {tileBg(745, 150, 640, 780, 'b')}
            <Silhouette x={1065} y={470} s={1.05} kind="ceo" smile={0.6} glint={glint} />
            <rect x="765" y="870" width="250" height="44" rx="10" fill="#000" opacity="0.55" />
            <text x="783" y="900" fill={C.amber} fontFamily={INTER} fontSize="22" fontWeight="700">"CEO" joined</text>
          </g>
        </g>
      )}
      {/* chat panel */}
      <rect x="1400" y="150" width="440" height="780" rx="18" fill="#141D23" />
      <text x="1430" y="196" fill="#8EA2AD" fontFamily={INTER} fontSize="22" fontWeight="600">Chat</text>
      {bubbles.map((b, i) => {
        const p = pop(f, b.at, 9);
        if (p <= 0) return null;
        const y = 240 + i * 120;
        return (
          <g key={i} transform={`translate(1430 ${y}) scale(${p})`} opacity={Math.min(1, p)}>
            <rect x="0" y="0" width="380" height={b.file ? 96 : 84} rx="16" fill={b.file ? '#22313A' : '#2E5C5E'} />
            {b.file ? (
              <g>
                <rect x="18" y="16" width="48" height="62" rx="6" fill={C.cream} />
                <path d="M 54 16 L 66 28 L 54 28 Z" fill={C.creamShade} />
                <text x="84" y="44" fill={C.cream} fontFamily={INTER} fontSize="22" fontWeight="600">{b.text}</text>
                <text x="84" y="74" fill="#8EA2AD" fontFamily={INTER} fontSize="18">ZIP · 48 KB · tap to open</text>
              </g>
            ) : (
              <text x="20" y="52" fill={C.cream} fontFamily={INTER} fontSize="24">{b.text}</text>
            )}
          </g>
        );
      })}
      {/* controls */}
      {[[760, '#2B353C'], [860, '#2B353C'], [960, C.red]].map(([cx, col], i) => <circle key={i} cx={cx} cy={990} r="30" fill={col} />)}
      <rect x="752" y="978" width="16" height="22" rx="8" fill={C.cream} />
      <rect x="846" y="980" width="28" height="20" rx="4" fill={C.cream} />
      <rect x="944" y="986" width="32" height="10" rx="5" fill={C.cream} />
    </g>
  );
};

// ---------- fake company website ----------
export const Website = ({glitch = 0, gone = 0, offer = 0}) => {
  const f = useCurrentFrame();
  const slices = 14;
  const page = (
    <g>
      <rect x="40" y="30" width="1840" height="1020" rx="20" fill="#F4F1EA" />
      <rect x="40" y="30" width="1840" height="70" rx="20" fill="#DCD6CA" />
      {[90, 120, 150].map((x, i) => <circle key={i} cx={x} cy="65" r="9" fill={[C.red, C.amber, '#6FA86F'][i]} />)}
      <rect x="220" y="44" width="1100" height="42" rx="21" fill="#FFFFFF" />
      <text x="248" y="73" fill="#55606A" fontFamily={INTER} fontSize="22">https://www.</text>
      <rect x="386" y="56" width="260" height="20" rx="4" fill="#2A3136" />
      <text x="654" y="73" fill="#55606A" fontFamily={INTER} fontSize="22">.com/careers</text>
      {/* hero */}
      <rect x="40" y="100" width="1840" height="560" fill="#1E3B44" />
      <g transform="translate(140 190)">
        <path d="M 30 0 L 60 17 L 60 52 L 30 70 L 0 52 L 0 17 Z" fill={C.ice} />
        <text x="84" y="48" fill="#FFFFFF" fontFamily={INTER} fontSize="34" fontWeight="800" letterSpacing="2">YOUR NEXT CHAPTER</text>
      </g>
      <text x="140" y="390" fill="#FFFFFF" fontFamily={INTER} fontSize="78" fontWeight="800">Build the future with us.</text>
      <text x="140" y="460" fill="#BFD3D8" fontFamily={INTER} fontSize="32">Senior Wallet Engineer · Remote · Top-of-market pay</text>
      <rect x="140" y="510" width="270" height="78" rx="39" fill={C.amber} />
      <text x="275" y="561" textAnchor="middle" fill={C.charcoal} fontFamily={INTER} fontSize="30" fontWeight="800">Apply now</text>
      {/* team */}
      <text x="140" y="740" fill="#2A3136" fontFamily={INTER} fontSize="34" fontWeight="700">Meet the team</text>
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i} transform={`translate(${200 + i * 200} 870)`}>
          <circle r="70" fill="#D9D2C3" />
          <circle cy="-14" r="30" fill="#9AA3A8" />
          <path d="M -46 46 Q 0 0 46 46" fill="#9AA3A8" />
          <rect x="-50" y="88" width="100" height="14" rx="7" fill="#C9C1B1" />
        </g>
      ))}
    </g>
  );
  return (
    <g>
      <rect width="1920" height="1080" fill="#05080A" />
      {gone < 1 && (glitch > 0
        ? Array.from({length: slices}, (_, i) => {
            const h = 1080 / slices;
            const dx = (random(`gl${i}-${Math.floor(f / 2)}`) - 0.5) * 160 * glitch;
            return (
              <g key={i} opacity={1 - gone}>
                <clipPath id={`cl${i}`}><rect x="0" y={i * h} width="1920" height={h} /></clipPath>
                <g clipPath={`url(#cl${i})`} transform={`translate(${dx} 0)`}>{page}</g>
                <g clipPath={`url(#cl${i})`} transform={`translate(${dx + 8 * glitch} 0)`} opacity={0.25 * glitch} style={{mixBlendMode: 'screen'}}><rect width="1920" height="1080" fill={C.red} /></g>
              </g>
            );
          })
        : page)}
      {offer > 0 && (
        <g transform={`translate(1120 ${1300 - 640 * offer}) rotate(${-6 + 4 * offer})`} filter="url(#soft)">
          <rect x="0" y="0" width="620" height="760" rx="8" fill="#FFFDF6" stroke={C.ink} strokeWidth="3" />
          <text x="50" y="90" fill={C.charcoal} fontFamily={ELITE} fontSize="46">OFFER LETTER</text>
          <rect x="50" y="120" width="300" height="6" fill={C.amber} />
          {[180, 230, 280].map((y, i) => <rect key={i} x="50" y={y} width={[480, 420, 450][i]} height="14" rx="7" fill="#D8D2C2" />)}
          <text x="50" y="390" fill={C.charcoal} fontFamily={ELITE} fontSize="34">Salary:</text>
          <text x="200" y="392" fill="#2E7A4A" fontFamily={OSWALD} fontSize="58" fontWeight="700">$$$,$$$</text>
          <text x="50" y="470" fill={C.charcoal} fontFamily={ELITE} fontSize="34">Start date: ASAP</text>
          {[540, 590].map((y, i) => <rect key={i} x="50" y={y} width={[420, 360][i]} height="14" rx="7" fill="#D8D2C2" />)}
          <path d="M 60 690 q 40 -50 80 0 t 80 0 t 80 -10" stroke={C.ink} strokeWidth="4" fill="none" />
        </g>
      )}
      {gone > 0 && (
        <g opacity={gone}>
          <rect x="40" y="30" width="1840" height="1020" rx="20" fill="#0E1418" />
          <text x="960" y="520" textAnchor="middle" fill={C.cream} fontFamily={OSWALD} fontSize="220" fontWeight="700" opacity="0.9">404</text>
          <text x="960" y="620" textAnchor="middle" fill={C.amber} fontFamily={ELITE} fontSize="54">This company does not exist.</text>
        </g>
      )}
    </g>
  );
};

// ---------- exchange tower, Thursday afternoon ----------
export const Tower = () => {
  const f = useCurrentFrame();
  const people = field(9, 'ppl', 1920, 1);
  return (
    <g>
      <rect width="1920" height="1080" fill="url(#duskSky)" />
      <Layer depth={0.2}><circle cx="1500" cy="640" r="260" fill="#FFE2A0" opacity="0.35" filter="url(#blur16)" /><circle cx="1500" cy="640" r="90" fill="#FFE9B8" opacity="0.8" /></Layer>
      <Layer depth={0.45} filter="url(#blur2)">
        {field(20, 'tw', 1920, 1).map(([x, , s], i) => <rect key={i} x={x - 60} y={1080 - 300 - s * 300} width={90 + s * 70} height={300 + s * 300} fill="#6E5A4B" opacity="0.7" />)}
      </Layer>
      <Layer depth={1}>
        <rect x="660" y="80" width="600" height="1000" fill="#2D3A43" />
        {Array.from({length: 7 * 13}, (_, i) => {
          const c = i % 7, r = Math.floor(i / 7);
          return <rect key={i} x={680 + c * 84} y={150 + r * 70} width="70" height="56" fill={random(`tw${i}`) < 0.25 ? '#F2C46B' : '#4E6574'} opacity={0.75} />;
        })}
        <rect x="660" y="80" width="600" height="1000" fill="url(#duskSky)" opacity="0.18" />
        {/* plain name sign, no logo */}
        <rect x="780" y="96" width="360" height="56" rx="6" fill="#141A1E" stroke={C.amber} strokeWidth="3" />
        <text x="960" y="136" textAnchor="middle" fill={C.amber} fontFamily={OSWALD} fontSize="38" letterSpacing="10" fontWeight="600">BINANCE</text>
        {/* street */}
        <rect x="-100" y="960" width="2120" height="140" fill="#3A3330" />
        {people.map(([x, , s], i) => {
          const px = (x + f * (i % 2 ? 1.2 : -1.2) + 2000) % 2000 - 40;
          return <g key={i} transform={`translate(${px} 955) scale(${0.6 + s * 0.2})`}><circle cx="0" cy="-70" r="16" fill="#1E1A18" /><rect x="-16" y="-54" width="32" height="56" rx="12" fill="#1E1A18" /></g>;
        })}
        {/* street clock: 4:05 */}
        <g transform="translate(330 560)">
          <rect x="-8" y="60" width="16" height="420" fill="#1E1A18" />
          <circle r="92" fill="#1E1A18" />
          <circle r="78" fill="#F5EBD0" />
          {Array.from({length: 12}, (_, i) => <rect key={i} x="-3" y="-72" width="6" height="14" fill={C.ink} transform={`rotate(${i * 30})`} />)}
          <rect x="-5" y="-42" width="10" height="46" rx="5" fill={C.ink} transform={`rotate(${(4 + 5 / 60) * 30})`} />
          <rect x="-3.5" y="-64" width="7" height="68" rx="3.5" fill={C.ink} transform="rotate(30)" />
          <circle r="7" fill={C.red} />
        </g>
      </Layer>
    </g>
  );
};

// ---------- vault hall: ten doors, one per blockchain ----------
const CHAINS = ['XRP LEDGER', 'SOLANA', 'OPTIMISM', 'BITCOIN', 'ETHEREUM', 'TRON', 'ARBITRUM', 'BASE', 'AVALANCHE', 'POLYGON'];
export const VaultDoor = ({x, y, r = 105, open = 0, label, labelOn = 0, coins = 0}) => {
  const f = useCurrentFrame();
  const sw = Math.max(0.04, 1 - open);
  return (
    <g transform={`translate(${x} ${y})`}>
      {label && <text x="0" y={-r - 24} textAnchor="middle" fill={C.cream} opacity={labelOn} fontFamily={OSWALD} fontSize={r * 0.24} letterSpacing="3">{label}</text>}
      <circle r={r + 14} fill="#0A0F12" />
      {open > 0 && (
        <g>
          <circle r={r} fill="#1A0705" />
          <circle r={r * 1.3} fill="url(#redGlow)" opacity={open} />
          {coins > 0 && Array.from({length: 10}, (_, i) => {
            const t = ((f * 0.04 + i / 10) % 1);
            const a = random(`c${label}${i}`) * Math.PI * 2;
            const d = t * r * 2.2;
            return <ellipse key={i} cx={Math.cos(a) * d} cy={Math.sin(a) * d * 0.6 + t * t * 120} rx={r * 0.12} ry={r * 0.07} fill={C.amberHi} opacity={(1 - t) * coins} />;
          })}
        </g>
      )}
      <g transform={`translate(${-r} 0) scale(${sw} 1) translate(${r} 0)`}>
        <circle r={r} fill="url(#brass)" stroke={C.ink} strokeWidth="4" />
        <circle r={r * 0.84} fill="url(#steel)" stroke={C.ink} strokeWidth="3" />
        {Array.from({length: 12}, (_, i) => <circle key={i} cx={Math.cos((i * Math.PI) / 6) * r * 0.92} cy={Math.sin((i * Math.PI) / 6) * r * 0.92} r={r * 0.035} fill="#7A5A1E" />)}
        <g transform={`rotate(${open * 180})`}>
          {Array.from({length: 6}, (_, i) => <rect key={i} x={-r * 0.035} y={-r * 0.55} width={r * 0.07} height={r * 0.55} fill="url(#brass)" transform={`rotate(${i * 60})`} />)}
          <circle r={r * 0.16} fill="url(#brass)" stroke={C.ink} strokeWidth="2.5" />
        </g>
      </g>
    </g>
  );
};
export const VaultHall = ({opens = [], labels = 0, coins = 1, pulse = 0}) => {
  const f = useCurrentFrame();
  const xs = [360, 660, 960, 1260, 1560];
  return (
    <g>
      <Layer depth={0.9}>
        <rect x="-200" y="-100" width="2320" height="1300" fill="#18232A" />
        {Array.from({length: 24}, (_, i) => <rect key={i} x={-200 + i * 100} y="-100" width="4" height="1300" fill="#0F171C" />)}
        {/* ceiling lamps */}
        {xs.map((x, i) => (<g key={i}><rect x={x - 40} y="-10" width="80" height="20" fill="#0D1317" /><path d={`M ${x - 40} 10 L ${x + 40} 10 L ${x + 150} 1080 L ${x - 150} 1080 Z`} fill="#FFE9B0" opacity="0.045" /></g>))}
      </Layer>
      <Layer depth={1}>
        {CHAINS.map((name, i) => (
          <VaultDoor key={name} x={xs[i % 5]} y={i < 5 ? 330 : 720} r={105} open={opens[i] || 0} label={name} labelOn={labels} coins={coins} />
        ))}
        <rect x="-200" y="900" width="2320" height="300" fill="url(#floorShine)" />
        {pulse > 0 && <rect x="-200" y="-100" width="2320" height="1300" fill={C.red} opacity={0.12 * pulse} style={{mixBlendMode: 'screen'}} />}
      </Layer>
    </g>
  );
};

// ---------- timer + counter ----------
export const TimerCounter = ({p = 0, settle = 0}) => {
  const f = useCurrentFrame();
  const amount = Math.floor(6.3e9 * Easing.out(Easing.cubic)(p));
  const txt = '$' + amount.toLocaleString('en-US');
  return (
    <g>
      <rect width="1920" height="1080" fill="#0E161B" />
      <circle cx="560" cy="540" r="420" fill="url(#redGlow)" opacity={0.25 + 0.2 * p} />
      <g transform="translate(560 560)">
        <rect x="-30" y="-330" width="60" height="50" rx="10" fill="#7A2A1F" />
        <circle r="300" fill={C.red} stroke={C.ink} strokeWidth="8" />
        <circle r="240" fill={C.cream} stroke={C.ink} strokeWidth="5" />
        {Array.from({length: 20}, (_, i) => <rect key={i} x="-4" y="-226" width="8" height={i % 5 ? 18 : 34} fill={C.ink} transform={`rotate(${i * 18})`} />)}
        <text x="0" y="110" textAnchor="middle" fill={C.ink} fontFamily={OSWALD} fontSize="44" letterSpacing="4">MINUTES</text>
        <g transform={`rotate(${p * 360})`}><rect x="-9" y="-200" width="18" height="210" rx="9" fill={C.amber} stroke={C.ink} strokeWidth="4" /></g>
        <circle r="22" fill={C.ink} />
        <text x="0" y="-120" textAnchor="middle" fill={C.ink} fontFamily={OSWALD} fontSize="64" fontWeight="700">{Math.round(p * 20)}</text>
      </g>
      <g transform="translate(1360 470)">
        <text x="0" y="0" textAnchor="middle" fill={C.cream} opacity="0.7" fontFamily={OSWALD} fontSize="40" letterSpacing="8">GONE</text>
        <text x="0" y="120" textAnchor="middle" fill={C.amber} fontFamily={OSWALD} fontSize={settle > 0.5 ? 150 : 96} fontWeight="700" filter="url(#glow)">{settle > 0.5 ? '$6.3 BILLION' : txt}</text>
      </g>
    </g>
  );
};

// ---------- chalkboard chart with investigators ----------
export const RecordBoard = ({grow = 0}) => {
  const bars = [['RONIN', '2022', 0.6, '$0.6B'], ['BYBIT', '2025', 1.5, '$1.5B'], ['BINANCE', '2026', 6.3, '$6.3B']];
  return (
    <g>
      <Layer depth={0.9}>
        <rect x="-200" y="-100" width="2320" height="1300" fill="#1B2A31" />
        <ellipse cx="960" cy="200" rx="900" ry="400" fill="url(#lampGlow)" opacity="0.6" />
      </Layer>
      <Layer depth={1}>
        <rect x="430" y="110" width="1060" height="640" rx="10" fill={C.woodDark} />
        <rect x="455" y="135" width="1010" height="590" fill="#1E3A35" />
        <text x="960" y="200" textAnchor="middle" fill="#EDEAE0" fontFamily={ELITE} fontSize="46" opacity="0.92">BIGGEST CRYPTO THEFTS</text>
        <line x1="540" y1="670" x2="1380" y2="670" stroke="#EDEAE0" strokeWidth="4" opacity="0.8" />
        {bars.map(([n, y, v, lab], i) => {
          const g = ease(grow, [i * 0.25, i * 0.25 + 0.5], [0, 1], Easing.out(Easing.cubic));
          const h = (v / 6.3) * 400 * g;
          const x = 610 + i * 270;
          const hot = i === 2;
          return (
            <g key={n}>
              <rect x={x} y={670 - h} width="150" height={h} fill={hot ? C.amber : '#EDEAE0'} opacity={hot ? 0.95 : 0.75} />
              <text x={x + 75} y={660 - h} textAnchor="middle" fill={hot ? C.amber : '#EDEAE0'} fontFamily={OSWALD} fontSize={hot ? 48 : 34} fontWeight="700" opacity={g}>{lab}</text>
              <text x={x + 75} y="708" textAnchor="middle" fill="#EDEAE0" fontFamily={ELITE} fontSize="28" opacity="0.9">{n} {y}</text>
            </g>
          );
        })}
        <Puppet x={300} y={760} s={0.9} look={{coat: C.char2, shirt: C.cream, hairStyle: 'grey', glasses: true, trousers: '#2B2F33'}} expr="focused" armL={[10, 5]} armR={[60, -40]} blinkSeed={4} />
        <Puppet x={1640} y={760} s={0.9} look={{coat: C.char2, shirt: C.cream, hairStyle: 'bob', hair: '#5A3A28', trousers: '#2B2F33'}} expr="shocked" armL={[70, -30]} armR={[8, 4]} blinkSeed={7} />
        <g transform="translate(1520 690) rotate(-20)">
          <circle r="46" fill="#9FD3D6" opacity="0.35" stroke={C.amber} strokeWidth="10" />
          <rect x="-8" y="44" width="16" height="70" rx="6" fill={C.woodDark} />
        </g>
        <rect x="-200" y="1000" width="2320" height="200" fill="#121A1F" />
      </Layer>
    </g>
  );
};

// ---------- close-up: the coding test becomes a key ----------
export const KeyVault = ({p = 0}) => {
  const fileP = ease(p, [0, 0.45], [0, 1]);
  const morph = ease(p, [0.4, 0.6], [0, 1]);
  const turn = ease(p, [0.62, 0.8], [0, 1]);
  const swing = ease(p, [0.8, 1], [0, 1]);
  const fx = -500 + 1460 * fileP, fy = 540 - 140 * Math.sin(fileP * Math.PI);
  return (
    <g>
      <rect width="1920" height="1080" fill="#0D1418" />
      <circle cx="1060" cy="540" r="520" fill="url(#redGlow)" opacity={0.2 + 0.5 * swing} />
      <g transform="translate(1060 540)">
        <circle r="470" fill="#0A0F12" />
        <g transform={`scale(${1 - 0.85 * swing} 1)`}>
          <circle r="440" fill="url(#brass)" stroke={C.ink} strokeWidth="6" />
          <circle r="370" fill="url(#steel)" stroke={C.ink} strokeWidth="5" />
          <g transform={`rotate(${turn * 120})`}>
            {Array.from({length: 6}, (_, i) => <rect key={i} x="-14" y="-260" width="28" height="200" rx="8" fill="url(#brass)" transform={`rotate(${i * 60})`} />)}
          </g>
          <circle r="70" fill="url(#brass)" stroke={C.ink} strokeWidth="4" />
          <path d="M -14 -26 a 22 22 0 1 1 28 0 L 18 40 L -18 40 Z" fill="#050708" />
        </g>
      </g>
      {/* file -> key */}
      <g transform={`translate(${fx} ${fy}) rotate(${fileP * 360 * 0.25 + turn * 90})`} opacity={1 - swing}>
        <g opacity={1 - morph}>
          <rect x="-70" y="-90" width="140" height="180" rx="10" fill={C.cream} stroke={C.ink} strokeWidth="4" />
          <path d="M 40 -90 L 70 -60 L 40 -60 Z" fill={C.creamShade} stroke={C.ink} strokeWidth="3" />
          <text x="0" y="10" textAnchor="middle" fill={C.ink} fontFamily={INTER} fontSize="22" fontWeight="700">coding_test</text>
          <text x="0" y="40" textAnchor="middle" fill={C.red} fontFamily={INTER} fontSize="20" fontWeight="700">.zip</text>
        </g>
        <g opacity={morph}>
          <circle cx="-80" cy="0" r="46" fill="none" stroke={C.cream} strokeWidth="18" />
          <rect x="-40" y="-10" width="150" height="20" fill={C.cream} />
          <rect x="70" y="10" width="14" height="30" fill={C.cream} /><rect x="96" y="10" width="14" height="22" fill={C.cream} />
        </g>
      </g>
    </g>
  );
};

// ---------- typed title card ----------
export const TitleCard = ({p = 0}) => {
  const text = 'HIDDEN HANDS';
  const n = Math.floor(text.length * ease(p, [0.1, 0.6], [0, 1], Easing.linear));
  return (
    <g>
      <rect width="1920" height="1080" fill="#000" />
      <g transform="translate(960 380)" opacity={ease(p, [0, 0.2], [0, 1])}>
        <rect x="-160" y="-8" width="320" height="20" rx="10" fill={C.woodDark} />
        {[-120, -40, 40, 120].map((x, i) => <line key={i} x1={x} y1={12} x2={x} y2={150} stroke={C.cream} strokeWidth="2" opacity="0.7" />)}
        <path d="M -60 -70 Q -70 -10 -50 10 L 50 10 Q 70 -10 60 -70 Z" fill={C.charcoal} stroke={C.amber} strokeWidth="3" />
      </g>
      <text x="960" y="640" textAnchor="middle" fill={C.cream} fontFamily={ELITE} fontSize="140" letterSpacing="12">{text.slice(0, n)}</text>
      <rect x={960 - 380 * ease(p, [0.55, 0.85], [0, 1])} y="680" width={760 * ease(p, [0.55, 0.85], [0, 1])} height="5" fill={C.amber} />
    </g>
  );
};
