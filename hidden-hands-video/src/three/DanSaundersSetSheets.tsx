// @ts-nocheck
/**
 * Dan Saunders — 6 Dedicated Full-HD 1920x1080 Background Set Showcase Compositions
 * Each set gets its own dedicated WebGL canvas, 3/4 cinema camera, dual-tone lighting mood,
 * and selective Rick's bloom compositor so ZERO moods bleed or dull each other!
 */
import * as THREE from 'three';
import React, {useRef, useState, useLayoutEffect} from 'react';
import {AbsoluteFill, continueRender, delayRender} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useFrame, useThree} from '@react-three/fiber';
import {EffectComposer, Bloom} from '@react-three/postprocessing';
import {
  WangarattaPubSet,
  MidnightAtmAlleySet,
  ServerVaultCutawaySet,
  PrivateJetTarmacSet,
  LuxuryPenthouseLoungeSet,
  TherapySunbeamSet,
} from './DanSaundersSets';

const SetRenderGate = () => {
  const [h] = useState(() => delayRender('dan_set_draw'));
  const n = useRef(0);
  useFrame(() => {
    n.current += 1;
    if (n.current === 5) continueRender(h);
  });
  return null;
};

const SetCam = ({pos, target, fov = 38}) => {
  const {camera} = useThree();
  useLayoutEffect(() => {
    camera.position.set(...pos);
    camera.fov = fov;
    camera.near = 0.08;
    camera.far = 80;
    camera.lookAt(...target);
    camera.updateProjectionMatrix();
  }, [pos.join(), target.join(), fov]);
  return null;
};

const SetStage = ({bg, camPos, camTarget, fov = 38, bloom = 0.38, badge, swatches, children}) => (
  <AbsoluteFill style={{background: bg}}>
    <ThreeCanvas
      width={1920}
      height={1080}
      shadows
      gl={{antialias: true, preserveDrawingBuffer: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.04}}
      dpr={1}
    >
      <SetRenderGate />
      <SetCam pos={camPos} target={camTarget} fov={fov} />
      <color attach="background" args={[bg]} />
      {children}
      <EffectComposer>
        <Bloom luminanceThreshold={0.95} mipmapBlur intensity={bloom} />
      </EffectComposer>
    </ThreeCanvas>

    {/* Subtle bottom-left cinema slate w/ color palette swatches */}
    <div style={{
      position: 'absolute', left: 28, bottom: 24,
      background: 'rgba(16, 12, 22, 0.86)', border: '1.5px solid rgba(255, 214, 122, 0.65)',
      borderRadius: 10, padding: '10px 18px', display: 'flex', alignItems: 'center', gap: 16,
      boxShadow: '0 8px 24px rgba(0,0,0,0.45)',
    }}>
      <div>
        <div style={{fontFamily: 'Georgia, serif', fontWeight: 700, fontSize: 22, color: '#FFF2CC', letterSpacing: 0.6}}>{badge.title}</div>
        <div style={{fontFamily: 'Arial, sans-serif', fontSize: 13.5, color: '#D4D9EC', marginTop: 2}}>{badge.sub}</div>
      </div>
      <div style={{display: 'flex', gap: 6, marginLeft: 8}}>
        {swatches.map((hex) => (
          <div key={hex} style={{width: 22, height: 22, borderRadius: 5, background: hex, border: '1.5px solid rgba(255,255,255,0.65)'}} />
        ))}
      </div>
    </div>
  </AbsoluteFill>
);

export const DanSet01Pub = () => (
  <SetStage
    bg="#2B160C"
    camPos={[0.45, 1.72, 4.45]}
    camTarget={[-0.15, 1.48, -0.5]}
    fov={39}
    bloom={0.36}
    badge={{title: 'SET 01 · WANGARATTA PUB BAR', sub: 'Act 1 · Mode A Tactile Wood & Brick · Warm Amber Pendants vs Cobalt Night Window'}}
    swatches={['#A44A2B', '#B56830', '#FFC254', '#1D44A8', '#29B864']}
  >
    <WangarattaPubSet showCast />
  </SetStage>
);

export const DanSet02AtmAlley = () => (
  <SetStage
    bg="#12267A"
    camPos={[0.55, 1.56, 4.35]}
    camTarget={[-0.10, 1.40, -0.5]}
    fov={39}
    bloom={0.42}
    badge={{title: 'SET 02 · 1:00 AM MIDNIGHT ATM ALLEY', sub: 'Act 1 Twist · Mode B Electric Royal Cobalt · Hot Amber Sconce + Neon Cyan ATM Glow'}}
    swatches={['#2346BD', '#1B3494', '#32FFB8', '#FFCA62', '#FF3044']}
  >
    <MidnightAtmAlleySet showCast />
  </SetStage>
);

export const DanSet03ServerVault = () => (
  <SetStage
    bg="#10224F"
    camPos={[0.32, 1.66, 4.55]}
    camTarget={[0.0, 1.48, -0.5]}
    fov={40}
    bloom={0.45}
    badge={{title: 'SET 03 · MIDNIGHT SERVER VAULT CUTAWAY', sub: 'Act 1–2 Explainer · Mode B Cobalt-Teal Data Center · Rick\'s Thermal Heat-Shift VFX'}}
    swatches={['#1D3B78', '#38E8FF', '#D946FF', '#FF7A1A', '#FFEE45']}
  >
    <ServerVaultCutawaySet showCast />
  </SetStage>
);

export const DanSet04JetTarmac = () => (
  <SetStage
    bg="#2864CC"
    camPos={[0.52, 1.54, 4.85]}
    camTarget={[0.0, 1.28, -0.6]}
    fov={40}
    bloom={0.38}
    badge={{title: 'SET 04 · TROPICAL SUNSET VIP JET TARMAC', sub: 'Act 2 ₹13 Cr Spree · Mode A Cerulean-Apricot Sunset · VIP Red Carpet & Glint-Gold'}}
    swatches={['#1C54C8', '#FF9F54', '#1DA6C4', '#C81E32', '#F59B0B']}
  >
    <PrivateJetTarmacSet showCast />
  </SetStage>
);

export const DanSet05Penthouse = () => (
  <SetStage
    bg="#132258"
    camPos={[0.38, 1.68, 4.55]}
    camTarget={[0.0, 1.42, -0.4]}
    fov={39}
    bloom={0.40}
    badge={{title: 'SET 05 · LUXURY PENTHOUSE & 3 AM SKYLINE', sub: 'Act 2–3 Peak & Paranoia · Gilded Walnut & Crimson Velvet vs Cobalt City Skyline'}}
    swatches={['#753C1E', '#A81F36', '#FFE07A', '#1E3484', '#FF3246']}
  >
    <LuxuryPenthouseLoungeSet showCast />
  </SetStage>
);

export const DanSet06Therapy = () => (
  <SetStage
    bg="#4DA87A"
    camPos={[0.35, 1.58, 4.45]}
    camTarget={[-0.10, 1.38, -0.5]}
    fov={39}
    bloom={0.32}
    badge={{title: 'SET 06 · MINT SUNBEAM THERAPY & CONFESSION ROOM', sub: 'Act 3–4 Guilt & TV Confession · Mode B Mint Cinderblock + Hard Diagonal Golden Sunbeam'}}
    swatches={['#64C992', '#FFE85A', '#B67B48', '#D93832', '#4B5B78']}
  >
    <TherapySunbeamSet showCast />
  </SetStage>
);
