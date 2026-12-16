// @ts-nocheck
// Visual test for Episode 2 (Brazil, 2005: the tunnel into the Central Bank vault in Fortaleza).
// Built to knowledge/visuals (Celyxi characters, Ricks-style worlds) and skill hidden-hands-3d-visuals.
import * as THREE from 'three';
import React, {useLayoutEffect, useMemo, useRef, useState, useEffect} from 'react';
import {AbsoluteFill, Sequence, continueRender, delayRender, interpolate, useCurrentFrame, Easing} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useFrame, useThree} from '@react-three/fiber';
import {EffectComposer, Bloom, DepthOfField, Vignette, BrightnessContrast, HueSaturation} from '@react-three/postprocessing';
import {Part, ToonCtx, canvasTex, INK} from './toon3d';
import {Toon4, LOOKS4} from './toon4';
import {SETS_BR} from './BrazilSets';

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
const DrawGate = () => {
  const [h] = useState(() => delayRender('3D first draw'));
  const n = useRef(0);
  useFrame(() => {
    n.current += 1;
    if (n.current === 4) continueRender(h);
  });
  return null;
};

// camera moves along keyframes [frame, pos, target, fov], eased, continuous
const CamPath = ({f, keys}) => {
  const {camera} = useThree();
  useLayoutEffect(() => {
    let i = 0;
    while (i < keys.length - 2 && f > keys[i + 1][0]) i++;
    const a = keys[i];
    const b = keys[Math.min(i + 1, keys.length - 1)];
    const k = b[0] === a[0] ? 0 : Easing.inOut(Easing.cubic)(Math.min(1, Math.max(0, (f - a[0]) / (b[0] - a[0]))));
    const L = (u, v) => u.map((x, j) => x + (v[j] - x) * k);
    camera.position.set(...L(a[1], b[1]));
    camera.fov = a[3] + (b[3] - a[3]) * k;
    camera.near = 0.1;
    camera.far = 600;
    camera.lookAt(...L(a[2], b[2]));
    camera.updateProjectionMatrix();
  }, [f]);
  return null;
};

const Post = ({focus, range = 6, bokeh = 3, bloom = 0.7, bright = 0, sat = 0}) => (
  <EffectComposer multisampling={4}>
    {focus ? <DepthOfField worldFocusDistance={focus} worldFocusRange={range} bokehScale={bokeh} /> : <></>}
    <Bloom intensity={bloom} luminanceThreshold={0.7} luminanceSmoothing={0.2} mipmapBlur />
    <HueSaturation saturation={sat} />
    <BrightnessContrast brightness={bright} contrast={0.04} />
    <Vignette offset={0.32} darkness={0.42} />
  </EffectComposer>
);

const Shot = ({id, dur}) => {
  const f = useCurrentFrame();
  const S = SETS_BR[id];
  const C = S.C;
  return (
    <AbsoluteFill style={{background: S.bg || '#000'}}>
      <ThreeCanvas width={1920} height={1080} shadows gl={{antialias: true, preserveDrawingBuffer: true}} dpr={typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1}>
        <GLRelease />
        <DrawGate />
        <CamPath f={f} keys={S.cam(dur)} />
        <ToonCtx.Provider value={true}>
          <C f={f} dur={dur} />
        </ToonCtx.Provider>
        <Post {...S.post} />
      </ThreeCanvas>
      {S.Over && <S.Over f={f} dur={dur} />}
    </AbsoluteFill>
  );
};

// a typed line on black, word by word (reference rule: the sharpest line, 1-3 s)
const BlackCard = ({text, start = 4, per = 7}) => {
  const f = useCurrentFrame();
  const words = text.split(' ');
  const n = Math.max(0, Math.min(words.length, Math.floor((f - start) / per) + 1));
  return (
    <AbsoluteFill style={{background: '#050505', alignItems: 'center', justifyContent: 'center'}}>
      <div style={{fontFamily: 'Oswald, Impact, sans-serif', color: '#F4EEE2', fontSize: 96, letterSpacing: 2}}>{words.slice(0, n).join(' ')}</div>
    </AbsoluteFill>
  );
};

// 24 s test: street cutaway -> tunnel diggers -> vault with the cash -> black card -> Monday, empty vault
export const BR_PLAN = [
  {id: 'street', dur: 210},
  {id: 'tunnel', dur: 180},
  {id: 'vault', dur: 165},
  {card: 'Monday morning.', dur: 45},
  {id: 'monday', dur: 150},
];
export const BR_FRAMES = BR_PLAN.reduce((a, s) => a + s.dur, 0);

export const BrazilTest = ({only = null}) => {
  let at = 0;
  const plan = only ? BR_PLAN.filter((s) => s.id === only) : BR_PLAN;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {plan.map((s, i) => {
        const from = at;
        at += s.dur;
        return (
          <Sequence key={i} from={from} durationInFrames={s.dur}>
            {s.card ? <BlackCard text={s.card} /> : <Shot id={s.id} dur={s.dur} />}
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};

// character turnaround for checking the kit against the Celyxi measurements
export const Cast4 = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: '#EADBC4'}}>
      <ThreeCanvas width={1920} height={1080} shadows gl={{antialias: true, preserveDrawingBuffer: true}} dpr={1}>
        <DrawGate />
        <color attach="background" args={['#EADBC4']} />
        <CamPath f={f} keys={[[0, [0, 2.6, 15], [0, 2.3, 0], 30]]} />
        <hemisphereLight args={['#FFF4E2', '#9C7B58', 1.4]} />
        <directionalLight position={[4, 8, 7]} intensity={2.0} castShadow />
        <Toon4 look={LOOKS4.digger1} expr="focused" armR="hold" position={[-4.2, 0, 0]} t={f} />
        <Toon4 look={LOOKS4.digger2} expr="happy" armL="wave" position={[-1.4, 0, 0]} t={f} />
        <Toon4 look={LOOKS4.boss} expr="smug" armL="hips" armR="point" position={[1.4, 0, 0]} t={f} />
        <Toon4 look={LOOKS4.guard} expr="shocked" armL="up" armR="up" position={[4.2, 0, 0]} t={f} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};

// Episode 3 (Binance) cast lineup
export const CastBN = () => {
  const f = useCurrentFrame();
  const C = [
    ['engineer', 'happy', 'wave', 'down'],
    ['recruiter', 'happy', 'present', 'hips'],
    ['fakeboss', 'neutral', 'point', 'hips'],
    ['hacker', 'smug', 'down', 'down'],
    ['engineerA', 'neutral', 'down', 'hips'],
    ['engineerC', 'worried', 'down', 'down'],
  ];
  return (
    <AbsoluteFill style={{background: '#EADBC4'}}>
      <ThreeCanvas width={1920} height={1080} shadows gl={{antialias: true, preserveDrawingBuffer: true}} dpr={1}>
        <DrawGate />
        <color attach="background" args={['#EADBC4']} />
        <CamPath f={f} keys={[[0, [0, 2.7, 19], [0, 2.4, 0], 30]]} />
        <hemisphereLight args={['#FFF4E2', '#9C7B58', 1.4]} />
        <directionalLight position={[4, 8, 7]} intensity={2.0} castShadow />
        {C.map(([k, e, aR, aL], i) => (
          <Toon4 key={k} look={LOOKS4[k]} expr={e} armR={aR} armL={aL} position={[-6.25 + i * 2.5, 0, 0]} t={f + i * 17} />
        ))}
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
