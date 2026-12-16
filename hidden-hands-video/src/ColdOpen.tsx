// @ts-nocheck
// Episode 1 cold open (0:00-0:52.6), cut to Mike's narration word timings.
import React from 'react';
import {AbsoluteFill, Audio, Easing, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {C, Grade, Hands, Layer, Puppet, Shot, Stamp, Tag, ease, fade} from './kit';
import {CallScreen, KeyVault, NightCity, RecordBoard, Room, TimerCounter, TitleCard, Tower, VaultHall, Website, engineerLook} from './sets';

const S = (s) => Math.round(s * 30);

// shot list: [start s, end s, component]
const A_City = () => (
  <Shot dur={S(3.2)} from={[960, 540, 1]} to={[978, 672, 1.9]}>
    <NightCity />
    <Stamp text="SEPTEMBER 2026" start={6} />
  </Shot>
);

const typing = (f) => [[14, -62 + Math.sin(f / 3) * 6], [14, -62 + Math.cos(f / 3) * 6]];

const B_Room = () => {
  const f = useCurrentFrame();
  const [l, r] = typing(f);
  return (
    <Shot dur={S(3.24)} from={[960, 560, 1.0]} to={[960, 520, 1.12]}>
      <Room engineer={<Puppet x={960} y={500} look={engineerLook} expr="focused" seated armL={l} armR={r} blinkSeed={3} />} />
      <Tag text="DRAMATIZED" />
    </Shot>
  );
};

const C_Smiles = () => {
  const f = useCurrentFrame();
  return (
    <Shot dur={S(2.9)} from={[960, 540, 1.0]} to={[735, 500, 1.18]}>
      <CallScreen smile={ease(f, [0, 30], [0.4, 1.4])} />
      <Tag text="DRAMATIZED" />
    </Shot>
  );
};

const D_Great = () => {
  const f = useCurrentFrame();
  return (
    <Shot dur={S(1.7)} from={[960, 430, 1.55]} to={[960, 420, 1.7]}>
      <Room engineer={<Puppet x={960} y={500} look={engineerLook} expr="happy" seated armL={[14, -62]} armR={[40, -110]} tilt={ease(f, [0, 20], [0, -6])} blinkSeed={3} />} />
      {/* little approval stickers */}
      {[['GREAT PROFILE', 0, 760, 230], ['GREAT FIT', 29, 1170, 300]].map(([t, at, x, y], i) => {
        const p = ease(f, [at, at + 8], [0, 1], Easing.out(Easing.back(2)));
        return (
          <g key={i} transform={`translate(${x} ${y}) scale(${p}) rotate(${i ? 6 : -6})`} opacity={p}>
            <rect x="-150" y="-40" width="300" height="74" rx="37" fill={C.teal} stroke={C.cream} strokeWidth="4" />
            <text x="0" y="12" textAnchor="middle" fill={C.cream} fontFamily="Oswald" fontSize="34" letterSpacing="3">{t} ✓</text>
          </g>
        );
      })}
      <Tag text="DRAMATIZED" />
    </Shot>
  );
};

const E_Test = () => (
  <Shot dur={S(3.32)} from={[1180, 520, 1.25]} to={[1430, 470, 1.55]}>
    <CallScreen bubbles={[{at: 0, text: 'Loved your profile!'}, {at: S(0.93), text: 'Next step: a small coding test'}, {at: S(2.43), text: 'coding_test.zip', file: true}]} />
    <Tag text="DRAMATIZED" />
  </Shot>
);

const F_Offer = () => {
  const f = useCurrentFrame();
  return (
    <Shot dur={S(2.36)} from={[900, 540, 1.0]} to={[1000, 560, 1.08]}>
      <Website offer={ease(f, [S(0.85), S(1.5)], [0, 1], Easing.out(Easing.back(1.2)))} />
      <Tag text="DRAMATIZED" />
    </Shot>
  );
};

const G_CEO = () => {
  const f = useCurrentFrame();
  return (
    <Shot dur={S(3.85)} from={[960, 540, 1.0]} to={[1065, 500, 1.12]}>
      <CallScreen title="Interview · Round 2" tiles={['recruiter', 'ceo']} ceoIn={ease(f, [S(0.9), S(1.6)], [0, 1], Easing.out(Easing.cubic))} />
      <Tag text="DRAMATIZED · BINANCE'S ACCOUNT" />
    </Shot>
  );
};

const H_Problem = () => {
  const f = useCurrentFrame();
  const drop = ease(f, [4, 34], [0, 1], Easing.out(Easing.cubic));
  return (
    <Shot dur={S(1.36)} from={[960, 480, 1.05]} to={[960, 470, 1.0]}>
      <Room laptopGlow={0.6} engineer={<Puppet x={960} y={500} look={engineerLook} expr="worried" seated armL={[14, -62]} armR={[14, -62]} strings={drop} blinkSeed={3} />}>
        <Hands x={960} y={-40 + 90 * drop} s={0.8} targets={[]} />
      </Room>
      <rect width="1920" height="1080" fill="#0A1A22" opacity={0.25 * drop} />
    </Shot>
  );
};

const I_NotExist = () => {
  const f = useCurrentFrame();
  return (
    <Shot dur={S(2.8)} from={[960, 540, 1.0]} to={[960, 540, 1.06]}>
      <Website glitch={ease(f, [6, 18], [0, 1]) * (1 - ease(f, [30, 40], [0, 1]))} gone={ease(f, [26, 40], [0, 1])} />
      <Tag text="BINANCE'S ACCOUNT" start={30} />
    </Shot>
  );
};

const K_Tower = () => (
  <Shot dur={S(3.07)} from={[960, 620, 1.0]} to={[960, 500, 1.1]}>
    <Tower />
    <Stamp text="THURSDAY, 29 OCT 2026" sub="A LITTLE AFTER 4 P.M. ET" start={6} />
  </Shot>
);

const L_FirstDoor = () => {
  const f = useCurrentFrame();
  const o = ease(f, [12, 40], [0, 1], Easing.out(Easing.cubic));
  const opens = [o];
  return (
    <Shot dur={S(2.3)} from={[360, 330, 2.0]} to={[400, 350, 1.75]}>
      <VaultHall opens={opens} labels={1} pulse={o * (0.6 + 0.4 * Math.sin(f / 4))} />
    </Shot>
  );
};

const M_TenDoors = () => {
  const f = useCurrentFrame();
  const t = [0, S(0.15), S(1.0)];
  const opens = Array.from({length: 10}, (_, i) => {
    let s;
    if (i === 0) s = -10;
    else if (i === 1) s = 0;
    else if (i === 2) s = S(1.03);
    else s = S(2.0) + (i - 3) * 3;
    return ease(f, [s, s + 14], [0, 1], Easing.out(Easing.cubic));
  });
  return (
    <Shot dur={S(3.69)} from={[700, 420, 1.35]} to={[960, 530, 1.0]}>
      <VaultHall opens={opens} labels={1} pulse={0.5 + 0.5 * Math.sin(f / 3)} />
      <Tag text="SOURCE: TRM LABS" />
    </Shot>
  );
};

const N_Counter = () => {
  const f = useCurrentFrame();
  return (
    <Shot dur={S(3.99)} from={[960, 540, 1.0]} to={[1100, 540, 1.05]}>
      <TimerCounter p={ease(f, [0, S(2.6)], [0, 1], Easing.inOut(Easing.quad))} settle={ease(f, [S(2.6), S(2.7)], [0, 1])} />
      <Tag text="SOURCE: TRM LABS" />
    </Shot>
  );
};

const O_Record = () => {
  const f = useCurrentFrame();
  return (
    <Shot dur={S(4.75)} from={[960, 540, 1.0]} to={[1100, 400, 1.15]}>
      <RecordBoard grow={ease(f, [6, S(3.4)], [0, 1], Easing.linear)} />
      <Tag text="SOURCE: TRM LABS" />
    </Shot>
  );
};

const P_Key = () => {
  const f = useCurrentFrame();
  return (
    <Shot dur={S(3.5)} from={[960, 540, 1.0]} to={[1000, 540, 1.06]}>
      <KeyVault p={ease(f, [0, S(3.4)], [0, 1], Easing.linear)} />
    </Shot>
  );
};

const Q_Other = () => {
  const f = useCurrentFrame();
  const h = ease(f, [10, 50], [0, 1], Easing.out(Easing.cubic));
  return (
    <Shot dur={S(3.25)} from={[735, 520, 1.0]} to={[773, 470, 1.9]}>
      <CallScreen smile={1.3} glint={0.6 + 0.4 * Math.sin(f / 5)} />
      <Hands x={735} y={-120 + 200 * h} s={0.9} sway={1} targets={[[600, 380], [870, 380]]} progress={h} />
      <Tag text="DRAMATIZED" />
    </Shot>
  );
};

const R_Title = () => {
  const f = useCurrentFrame();
  return (
    <Shot dur={S(2.4)}>
      <TitleCard p={ease(f, [0, S(2.2)], [0, 1], Easing.linear)} />
    </Shot>
  );
};

const SHOTS = [
  [0.0, 3.2, A_City], [3.2, 6.44, B_Room], [6.44, 9.33, C_Smiles], [9.33, 11.0, D_Great],
  [11.0, 14.32, E_Test], [14.32, 16.68, F_Offer], [16.68, 20.53, G_CEO], [20.53, 21.89, H_Problem],
  [21.89, 24.7, I_NotExist], [25.73, 28.8, K_Tower], [28.8, 31.1, L_FirstDoor], [31.1, 34.79, M_TenDoors],
  [34.79, 38.78, N_Counter], [38.78, 43.53, O_Record], [43.53, 47.0, P_Key], [47.0, 50.25, Q_Other], [50.25, 52.6, R_Title],
];

export const ColdOpen = () => (
  <AbsoluteFill style={{background: '#000'}}>
    {SHOTS.map(([a, b, Comp], i) => (
      <Sequence key={i} from={S(a)} durationInFrames={S(b) - S(a)}>
        <AbsoluteFill>
          <Comp />
        </AbsoluteFill>
      </Sequence>
    ))}
    <Grade />
    <Audio src={staticFile('cold-open-narration.wav')} />
  </AbsoluteFill>
);
