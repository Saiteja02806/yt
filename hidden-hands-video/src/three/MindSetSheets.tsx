// @ts-nocheck
/**
 * 6 Dedicated True 9:16 (1080×1920) Instagram Reels Background Set Showcase Compositions
 * Vertical-first cinematography (fov 54-56°, 3 vertical tiers) + subtle IG-safe header slate.
 */
import * as THREE from 'three';
import React, {useRef, useState, useLayoutEffect} from 'react';
import {AbsoluteFill, continueRender, delayRender} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useFrame, useThree} from '@react-three/fiber';
import {EffectComposer, Bloom} from '@react-three/postprocessing';
import {
  HeartLabSet,
  HeartBrakeCutawaySet,
  AgedPhotoStudySet,
  BrainScanLabSet,
  DaydreamLoungeSet,
  ActionWarRoomSet,
} from './MindSets';

const MindSetRenderGate = () => {
  const [h] = useState(() => delayRender('mind_set_draw_916'));
  const {gl, scene, camera} = useThree();
  const n = useRef(0);
  useFrame(() => {
    n.current += 1;
    if (n.current === 2) {
      gl.compile(scene, camera);
      const ctx = gl.getContext();
      const programs = gl.info.programs || [];
      for (const p of programs) {
        if (p.program) ctx.getProgramParameter(p.program, ctx.LINK_STATUS);
      }
      gl.render(scene, camera);
    }
    if (n.current === 8) continueRender(h);
  });
  return null;
};

const SetCam = ({pos, target, fov = 55}) => {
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

const MindSetStage916 = ({bg, camPos, camTarget, fov = 55, bloom = 0.34, badge, swatches, children}) => (
  <AbsoluteFill style={{background: bg}}>
    <ThreeCanvas
      width={1080}
      height={1920}
      shadows
      gl={{antialias: true, preserveDrawingBuffer: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.04}}
      dpr={1}
    >
      <MindSetRenderGate />
      <SetCam pos={camPos} target={camTarget} fov={fov} />
      <color attach="background" args={[bg]} />
      {children}
      <EffectComposer>
        <Bloom luminanceThreshold={0.95} mipmapBlur intensity={bloom} />
      </EffectComposer>
    </ThreeCanvas>

    {/* Clean top-center 9:16 review slate (clear of Instagram bottom caption & right action bar!) */}
    <div style={{
      position: 'absolute', top: 36, left: '50%', transform: 'translateX(-50%)', width: '90%',
      background: 'rgba(16, 12, 22, 0.88)', border: '2px solid rgba(255, 214, 122, 0.72)',
      borderRadius: 14, padding: '14px 22px', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      boxShadow: '0 10px 28px rgba(0,0,0,0.48)',
    }}>
      <div>
        <div style={{fontFamily: 'Georgia, serif', fontWeight: 700, fontSize: 25, color: '#FFF2CC', letterSpacing: 0.5}}>{badge.title}</div>
        <div style={{fontFamily: 'Arial, sans-serif', fontSize: 16, color: '#D4D9EC', marginTop: 4}}>{badge.sub}</div>
      </div>
      <div style={{display: 'flex', gap: 6, flexShrink: 0, marginLeft: 12}}>
        {swatches.map((hex) => (
          <div key={hex} style={{width: 22, height: 22, borderRadius: 5, background: hex, border: '1.5px solid rgba(255,255,255,0.68)'}} />
        ))}
      </div>
    </div>

    {/* Subtle 9:16 IG Safe-Zone Reminder Pill at very bottom */}
    <div style={{
      position: 'absolute', bottom: 26, left: '50%', transform: 'translateX(-50%)',
      background: 'rgba(14, 14, 22, 0.72)', border: '1px solid rgba(255,255,255,0.22)',
      borderRadius: 999, padding: '6px 18px', fontFamily: 'Arial, sans-serif', fontSize: 14, color: '#CBD5E8',
      letterSpacing: 0.8,
    }}>
      9:16 INSTAGRAM REELS · 1080×1920 · RTX 4050
    </div>
  </AbsoluteFill>
);

export const MindSet01HeartLab = () => (
  <MindSetStage916
    bg="#3A805E"
    camPos={[0.18, 1.62, 4.95]}
    camTarget={[0.0, 1.56, -0.55]}
    fov={56}
    bloom={0.30}
    badge={{title: 'REEL #1 · SET 1A · BREATHING STUDIO', sub: '9:16 · Sunlit Window · ECG Cart · Stanford Chart · Hero + Rage Brain'}}
    swatches={['#5DC28C', '#FFE85A', '#B67944', '#EC623B']}
  >
    <HeartLabSet showCast />
  </MindSetStage916>
);

export const MindSet02HeartBrake = () => (
  <MindSetStage916
    bg="#101E48"
    camPos={[0.12, 1.65, 5.05]}
    camTarget={[0.0, 1.58, -0.55]}
    fov={56}
    bloom={0.42}
    badge={{title: 'REEL #1 · SET 1B · HEART BRAKE VAULT', sub: '9:16 Cutaway · Bio-Lungs · Thermal Pipes · Heart · Brake Console'}}
    swatches={['#1A3672', '#F2324A', '#38F2C0', '#E6B230']}
  >
    <HeartBrakeCutawaySet showCast />
  </MindSetStage916>
);

export const MindSet03AgedPhoto = () => (
  <MindSetStage916
    bg="#36180C"
    camPos={[0.14, 1.64, 4.98]}
    camTarget={[0.0, 1.58, -0.55]}
    fov={56}
    bloom={0.36}
    badge={{title: 'REEL #2 · SET 2A · AGE-70 GALLERY STUDY', sub: '9:16 · Brick & Sconces · Cobalt Night Window · 2X Gold · Hero + Future Self'}}
    swatches={['#A44A2B', '#163994', '#F5B428', '#1A7C80']}
  >
    <AgedPhotoStudySet showCast />
  </MindSetStage916>
);

export const MindSet04BrainScan = () => (
  <MindSetStage916
    bg="#0F2052"
    camPos={[0.14, 1.66, 5.05]}
    camTarget={[0.0, 1.58, -0.55]}
    fov={56}
    bloom={0.40}
    badge={{title: 'REEL #2 · SET 2B · HOSPITAL fMRI SUITE', sub: '9:16 · fMRI Gantry & Bed · Gold vs Dark Brain · Hero + Doubter'}}
    swatches={['#1D3C8A', '#38F0FF', '#FFD24C', '#FF5C6C']}
  >
    <BrainScanLabSet showCast />
  </MindSetStage916>
);

export const MindSet05Daydream = () => (
  <MindSetStage916
    bg="#1A193C"
    camPos={[0.14, 1.64, 4.98]}
    camTarget={[0.0, 1.58, -0.55]}
    fov={56}
    bloom={0.38}
    badge={{title: 'REEL #3 · SET 3A · TWILIGHT DREAMER LOFT', sub: '9:16 · Skyline Window · Sofa & Coffee Table · Dream Cloud · Drive Kiosk'}}
    swatches={['#343266', '#163994', '#E07A3C', '#4B8BFF']}
  >
    <DaydreamLoungeSet showCast />
  </MindSetStage916>
);

export const MindSet06ActionDesk = () => (
  <MindSetStage916
    bg="#A86B2E"
    camPos={[0.14, 1.64, 4.98]}
    camTarget={[0.0, 1.58, -0.55]}
    fov={56}
    bloom={0.34}
    badge={{title: 'REEL #3 · SET 3B · SUNRISE ACTION STUDIO', sub: '9:16 · Sunlit Window · WOOP Action Board · Desk & Chair · Energy Tower'}}
    swatches={['#E2A258', '#FFE658', '#1AA678', '#9474D6']}
  >
    <ActionWarRoomSet showCast />
  </MindSetStage916>
);
