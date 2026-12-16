// @ts-nocheck
// High-quality cutaway review shots (7 Dec 2026): realistic explainer look, post FX (AO, bloom, ACES), no ink.
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {EffectComposer, Bloom, Vignette, N8AO, ToneMapping, HueSaturation, BrightnessContrast} from '@react-three/postprocessing';
import {ToneMappingMode} from 'postprocessing';
import {ModernPerson} from '../panic_modern_test/ModernPerson';
import {Aim} from './HeistSheets';
import {CutawayHQ, L} from './HeistCutawayHQ';

export const HQ = ({cam, target, fov = 34, children}) => {
  const {width, height} = useVideoConfig();
  return (
    <AbsoluteFill style={{backgroundColor: '#CFE3EE'}}>
      <ThreeCanvas width={width} height={height} shadows camera={{position: cam, fov, near: 0.1, far: 400}} gl={{antialias: false, toneMapping: THREE.NoToneMapping}} dpr={1}>
        <Aim target={target} />{children}
        <EffectComposer multisampling={4}>
          <N8AO aoRadius={0.6} distanceFalloff={0.8} intensity={2.2} color="#20140c" halfRes={false} />
          <Bloom intensity={0.55} luminanceThreshold={0.92} luminanceSmoothing={0.2} mipmapBlur />
          <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
          <BrightnessContrast brightness={0.02} contrast={0.08} />
          <HueSaturation saturation={0.06} />
          <Vignette darkness={0.32} offset={0.32} />
        </EffectComposer>
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
const useT = () => useCurrentFrame() / useVideoConfig().fps + 0.5;
const PP = (p) => <ModernPerson blink={false} {...p} />;
const k = 0.62;   // diggers in the tunnel are scaled so they crouch under a ~1.15 m roof
const Diggers = ({t, through}) => <group scale={k}>
  {PP({role: 'digger_big', t, position: [(through ? 6.6 : 0.95) / k, L.TY0 / k, -0.65 / k], rotY: 90, face: 'determined', propR: 'shovel', armR: 'up', crouch: 0.06, lean: 10})}
  {PP({role: 'digger_thin', t, position: [(through ? 0.2 : -1.5) / k, L.TY0 / k, -0.65 / k], rotY: -90, face: 'tired', propL: 'sack', walk: t * 6, crouch: 0.05, lean: 10})}
</group>;

export const HQCutawayWide = () => { const t = useT(); return (
  <HQ cam={[7.2, 4.2, 22.5]} target={[0.2, -1.5, -1.8]} fov={36}>
    <CutawayHQ dug={1} /><Diggers t={t} through />
  </HQ>); };
export const HQCutawayDigging = () => { const t = useT(); return (
  <HQ cam={[6.0, 3.9, 22.5]} target={[-0.2, -1.3, -1.8]} fov={36}>
    <CutawayHQ dug={0.6} /><Diggers t={t} through={false} />
  </HQ>); };
export const HQCutawayTall = () => { const t = useT(); return (
  <HQ cam={[1.4, 0.4, 11.0]} target={[-0.3, -1.8, -1.2]} fov={40}>
    <CutawayHQ dug={0.6} /><Diggers t={t} through={false} />
  </HQ>); };
