// @ts-nocheck
import React, {useLayoutEffect} from 'react';
import {AbsoluteFill, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {ModernPerson, MODERN_CAST} from './ModernPerson';

const CameraAim: React.FC<{target: [number, number, number]}> = ({target}) => {
  const {camera} = useThree();
  useLayoutEffect(() => {
    camera.lookAt(target[0], target[1], target[2]);
    camera.updateProjectionMatrix();
  }, [camera, target[0], target[1], target[2]]);
  return null;
};

const StudioBackdrop = () => (
  <group>
    <color attach="background" args={['#2E3542']} />
    {/* Warm-neutral hemisphere bounce so cartoon skin tones look rich & lively instead of cool/ashy! */}
    <hemisphereLight args={['#FFFDF8', '#6B5C50', 1.42]} />
    <directionalLight position={[2.4, 5.2, 4.8]} intensity={1.08} color="#FFF8EC" castShadow shadow-mapSize={[1024, 1024]} />
    <directionalLight position={[-3.0, 2.5, 2.5]} intensity={0.52} color="#FFF0DC" />
    {/* Clean modern studio cyclorama floor */}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.002, 0]} receiveShadow>
      <planeGeometry args={[24, 12]} />
      <meshStandardMaterial color="#374152" roughness={0.92} metalness={0} />
    </mesh>
    {/* Subtle modern studio back wall panels */}
    {[-4.2, -1.4, 1.4, 4.2].map((x, i) => (
      <mesh key={i} position={[x, 2.4, -2.2]}>
        <boxGeometry args={[2.5, 5.0, 0.12]} />
        <meshStandardMaterial color={i % 2 === 0 ? '#2D3646' : '#323C4D'} roughness={0.95} />
      </mesh>
    ))}
  </group>
);

const Header = ({title, subtitle}) => (
  <div style={{
    position: 'absolute', top: 24, left: 0, right: 0, textAlign: 'center', pointerEvents: 'none',
    fontFamily: 'system-ui, -apple-system, Segoe UI, sans-serif', color: '#F6F3EC',
  }}>
    <div style={{fontSize: 34, fontWeight: 800, letterSpacing: 0.4, textShadow: '0 2px 10px rgba(0,0,0,0.45)'}}>
      {title}
    </div>
    <div style={{fontSize: 16, opacity: 0.82, marginTop: 4}}>{subtitle}</div>
  </div>
);

export const PanicModernLineup: React.FC = () => {
  const {width, height} = useVideoConfig();
  const roles = [
    {key: 'everyday',  face: 'friendly', armL: 'rest', armR: 'wave', rotY: 8},
    {key: 'dealer',    face: 'calm',     armL: 'hip',  armR: 'rest', rotY: 5},
    {key: 'executive', face: 'smug',     armL: 'rest', armR: 'hip',  rotY: 4},
    {key: 'engineer',  face: 'worried',  armL: 'rest', armR: 'rest', rotY: -4},
    {key: 'inspector', face: 'serious',  armL: 'rest', armR: 'rest', rotY: -5},
    {key: 'woman',     face: 'calm',     armL: 'hip',  armR: 'rest', rotY: -8},
  ];
  const spacing = 1.05;
  const startX = -((roles.length - 1) * spacing) / 2;

  return (
    <AbsoluteFill style={{backgroundColor: '#2A3242'}}>
      <ThreeCanvas
        width={width}
        height={height}
        shadows
        camera={{position: [0, 0.85, 7.6], fov: 27}}
        gl={{antialias: true, toneMapping: THREE.NoToneMapping}}
      >
        <CameraAim target={[0, 0.72, 0]} />
        <StudioBackdrop />
        {roles.map((r, i) => (
          <ModernPerson
            key={r.key}
            role={r.key}
            face={r.face}
            position={[startX + i * spacing, 0, 0]}
            rotY={r.rotY}
            armL={r.armL}
            armR={r.armR}
          />
        ))}
      </ThreeCanvas>
      <Header
        title="Panic Labs — Modern Cast v3 (Full Identity & Layered Outfits)"
        subtitle="Distinct builds, hairstyles, fedora, cap & goggles, hoodie, waistcoat, lab coat w/ ID, crossbody cardigan & detailed shoes"
      />
      <div style={{
        position: 'absolute', bottom: 0, left: 0, right: 0, height: 102,
        background: 'rgba(16, 20, 28, 0.90)', borderTop: '1px solid rgba(255,255,255,0.12)',
        display: 'grid', gridTemplateColumns: `repeat(${roles.length}, 1fr)`, alignItems: 'center',
        padding: '0 44px', fontFamily: 'system-ui, -apple-system, Segoe UI, sans-serif',
      }}>
        {roles.map((r) => (
          <div key={r.key} style={{textAlign: 'center', color: '#F4F1EA'}}>
            <div style={{fontSize: 18, fontWeight: 700}}>{MODERN_CAST[r.key].label}</div>
            <div style={{fontSize: 12, opacity: 0.72, marginTop: 3}}>{MODERN_CAST[r.key].sub}</div>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

export const PanicModernCloseUp: React.FC = () => {
  const {width, height} = useVideoConfig();
  const heroes = [
    {key: 'everyday', face: 'friendly', x: -1.02},
    {key: 'dealer',   face: 'calm',     x:  0.00},
    {key: 'woman',    face: 'calm',     x:  1.02},
  ];
  return (
    <AbsoluteFill style={{backgroundColor: '#2A3242'}}>
      <ThreeCanvas
        width={width}
        height={height}
        shadows
        camera={{position: [0, 1.02, 3.65], fov: 26}}
        gl={{antialias: true, toneMapping: THREE.NoToneMapping}}
      >
        <CameraAim target={[0, 0.96, 0]} />
        <StudioBackdrop />
        {heroes.map((h) => (
          <ModernPerson key={h.key} role={h.key} face={h.face} position={[h.x, 0, 0]} rotY={0} />
        ))}
      </ThreeCanvas>
      <Header
        title="Panic Labs — Modern Close-Ups"
        subtitle="Real 3D shirt collars, buttons, pockets, rolled sleeves, glasses, mustache & everyday modern hairstyles"
      />
      <div style={{
        position: 'absolute', bottom: 0, left: 0, right: 0, height: 86,
        background: 'rgba(16, 20, 28, 0.90)', borderTop: '1px solid rgba(255,255,255,0.12)',
        display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', alignItems: 'center',
        padding: '0 100px', fontFamily: 'system-ui, -apple-system, Segoe UI, sans-serif',
      }}>
        {heroes.map((h) => (
          <div key={h.key} style={{textAlign: 'center', color: '#F4F1EA'}}>
            <div style={{fontSize: 20, fontWeight: 700}}>{MODERN_CAST[h.key].label}</div>
            <div style={{fontSize: 13, opacity: 0.75}}>{MODERN_CAST[h.key].sub}</div>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

export const PanicModernTurnaround: React.FC = () => {
  const {width, height} = useVideoConfig();
  const angles = [
    {rotY: 0,   label: '0° Front'},
    {rotY: 42,  label: '42° Hero 3/4'},
    {rotY: 90,  label: '90° Side Profile'},
    {rotY: 180, label: '180° Rear Check'},
  ];
  const xs = [-1.65, -0.55, 0.55, 1.65];

  return (
    <AbsoluteFill style={{backgroundColor: '#2A3242'}}>
      <ThreeCanvas
        width={width}
        height={height}
        shadows
        camera={{position: [0, 1.72, 8.8], fov: 28}}
        gl={{antialias: true, toneMapping: THREE.NoToneMapping}}
      >
        <CameraAim target={[0, 1.62, 0]} />
        <StudioBackdrop />
        {/* Top Row: Everyday Guy (Hoodie + Cuffed Jeans + Sneakers) cleanly spaced above Executive's Fedora! */}
        {angles.map((a, i) => (
          <ModernPerson key={`ev_${i}`} role="everyday" face="friendly" position={[xs[i], 1.92, 0]} rotY={a.rotY} />
        ))}
        {/* Bottom Row: Executive / Seller (Fedora + Charcoal Suit + Tie Clip) */}
        {angles.map((a, i) => (
          <ModernPerson key={`ex_${i}`} role="executive" face="smug" position={[xs[i], 0.0, 0]} rotY={a.rotY} />
        ))}
      </ThreeCanvas>
      <Header
        title="Panic Labs — 360° Shirt & Pants Turnarounds (v3)"
        subtitle="Top: Everyday Guy (Hoodie + Cuffed Jeans + Laced Sneakers) · Bottom: Executive (Fedora + Charcoal Suit + Tie Clip)"
      />
      <div style={{
        position: 'absolute', bottom: 0, left: 0, right: 0, height: 68,
        background: 'rgba(16, 20, 28, 0.90)', borderTop: '1px solid rgba(255,255,255,0.12)',
        display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', alignItems: 'center',
        padding: '0 180px', fontFamily: 'system-ui, -apple-system, Segoe UI, sans-serif',
      }}>
        {angles.map((a) => (
          <div key={a.label} style={{textAlign: 'center', color: '#F4F1EA', fontSize: 17, fontWeight: 700}}>
            {a.label}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

// ================================================================== v4 proof sheets (05 Dec 2026)
import {useCurrentFrame} from 'remotion';
import {ModernHead, MODERN_EXPRESSIONS} from './ModernHead';

const HeadLights = () => (
  <group>
    <color attach="background" args={['#2E3542']} />
    <hemisphereLight args={['#FFFDF8', '#6B5C50', 1.42]} />
    <directionalLight position={[2.4, 5.2, 4.8]} intensity={1.08} color="#FFF8EC" />
    <directionalLight position={[-3.0, 2.5, 2.5]} intensity={0.52} color="#FFF0DC" />
  </group>
);
const Label = ({x, y, text, size = 18}) => (
  <div style={{position: 'absolute', left: x - 150, top: y, width: 300, textAlign: 'center', color: '#F4F1EA',
    fontFamily: 'system-ui, Segoe UI, sans-serif', fontSize: size, fontWeight: 700, textShadow: '0 2px 6px rgba(0,0,0,0.6)'}}>{text}</div>
);
const ROLES6 = ['everyday', 'dealer', 'executive', 'engineer', 'inspector', 'woman'];

// every face side by side, all calm: you must tell them apart by the FACE alone (eyes, lids, mouth), not only the hat
export const PanicModernFaceID: React.FC = () => {
  const {width, height} = useVideoConfig();
  const k = 1920 / 5.6;   // px per world unit at z=0 (fov chosen below)
  return (
    <AbsoluteFill style={{backgroundColor: '#2A3242'}}>
      <ThreeCanvas width={width} height={height} camera={{position: [0, 0, 10], fov: 17.8}} gl={{antialias: true, toneMapping: THREE.NoToneMapping}}>
        <HeadLights />
        {ROLES6.map((r, i) => (
          <group key={r} position={[(i - 2.5) * 0.9, 0.05, 0]}><ModernHead role={r} skin={MODERN_CAST[r].skin} face="calm" diameter={0.62} /></group>
        ))}
      </ThreeCanvas>
      {ROLES6.map((r, i) => <Label key={r} x={960 + (i - 2.5) * 0.9 * k} y={760} text={MODERN_CAST[r].label} />)}
      <Header title="Panic Labs v4 — own face per person (calm)" subtitle="eye shape, gap, resting lids, pupils and mouth differ — not just hats" />
    </AbsoluteFill>
  );
};

// 18 expressions for one person (6 x 3). Read each at phone size before trusting it (panic-lab-character-emotion §5).
export const PanicModernExpr: React.FC<{role: string}> = ({role = 'everyday'}) => {
  const {width, height} = useVideoConfig();
  const k = 1080 / 3.05;
  return (
    <AbsoluteFill style={{backgroundColor: '#2A3242'}}>
      <ThreeCanvas width={width} height={height} camera={{position: [0, 0, 10], fov: 17.4}} gl={{antialias: true, toneMapping: THREE.NoToneMapping}}>
        <HeadLights />
        {MODERN_EXPRESSIONS.map((e, i) => (
          <group key={e} position={[((i % 6) - 2.5) * 0.86, (1 - Math.floor(i / 6)) * 0.95 + 0.06, 0]}>
            <ModernHead role={role} skin={MODERN_CAST[role].skin} face={e} diameter={0.56} />
          </group>
        ))}
      </ThreeCanvas>
      {MODERN_EXPRESSIONS.map((e, i) => (
        <Label key={e} x={960 + ((i % 6) - 2.5) * 0.86 * k} y={540 - ((1 - Math.floor(i / 6)) * 0.95 + 0.06) * k + 0.34 * k} text={e} size={20} />
      ))}
      <div style={{position: 'absolute', top: 8, left: 0, right: 0, textAlign: 'center', color: '#F6F3EC', fontFamily: 'system-ui', fontSize: 26, fontWeight: 800}}>
        {MODERN_CAST[role].label} — 18 expressions
      </div>
    </AbsoluteFill>
  );
};
export const makeExpr = (role) => () => <PanicModernExpr role={role} />;

// motion proof (in place, 5 s): every action the Panic Lab skills ask for, on the v4 rig
const ACTS = [
  {role: 'everyday',  label: 'walk',                 p: (t) => ({walk: t * 7, face: t > 2.5 ? 'hopeful' : 'calm'})},
  {role: 'woman',     label: 'panic run',            p: (t) => ({walk: t * 11, stride: 1.6, lean: 12, armL: 'run', armR: 'run', face: 'panic'})},
  {role: 'engineer',  label: 'sneak + torch, looks around', p: (t) => ({walk: t * 4.5, stride: 0.6, crouch: 0.07, lean: 16, armL: 'hold', armR: 'reach', propR: 'flashlight', headYaw: Math.sin(t * 1.6) * 35, face: 'scared'})},
  {role: 'inspector', label: 'idea: points, head turns', p: (t) => ({armR: ['rest', 'point', Math.min(1, Math.max(0, (t - 1) * 2))], armL: 'hip', headYaw: t > 1 ? 22 : 0, face: t > 1 ? 'idea' : 'serious'})},
  {role: 'woman',     label: 'reads phone, worried', p: (t) => ({armR: 'show', armL: 'hold', propR: 'phone', headPitch: 10, face: t > 2.5 ? 'worried' : 'calm'})},
  {role: 'executive', label: 'grabs the bag',        p: (t) => ({armR: ['rest', 'grab', Math.abs(Math.sin(t * 1.2))], propR: 'bag', lean: 8 * Math.abs(Math.sin(t * 1.2)), face: 'determined'})},
  {role: 'everyday',  label: 'terrified: hug + tremble', p: (t) => ({armL: 'hug', armR: 'hug', shiver: 1, face: 'terrified'})},
  {role: 'dealer',    label: 'shock: hands to cheeks', p: (t) => ({armL: 'cheeks', armR: 'cheeks', face: t > 1.5 ? 'panic' : 'shock'})},
];
export const PanicModernMotion: React.FC = () => {
  const {width, height, fps} = useVideoConfig();
  const t = useCurrentFrame() / fps;
  const xs = [-1.65, -0.55, 0.55, 1.65];
  const k = 1080 / (2 * 8.8 * Math.tan(THREE.MathUtils.degToRad(14)));
  return (
    <AbsoluteFill style={{backgroundColor: '#2A3242'}}>
      <ThreeCanvas width={width} height={height} shadows camera={{position: [0, 1.72, 8.8], fov: 28}} gl={{antialias: true, toneMapping: THREE.NoToneMapping}}>
        <CameraAim target={[0, 1.62, 0]} />
        <StudioBackdrop />
        <mesh position={[0, 1.90, 0]} receiveShadow><boxGeometry args={[4.6, 0.04, 1.2]} /><meshStandardMaterial color="#3A4152" roughness={0.9} /></mesh>
        {ACTS.map((a, i) => (
          <ModernPerson key={i} role={a.role} t={t} position={[xs[i % 4], i < 4 ? 1.92 : 0, 0]} rotY={a.label.includes('run') || a.label.includes('walk') || a.label.includes('sneak') ? 35 : 15} {...a.p(t)} />
        ))}
      </ThreeCanvas>
      {ACTS.map((a, i) => <Label key={i} x={960 + xs[i % 4] * k} y={i < 4 ? 470 : 1005} text={a.label} size={17} />)}
    </AbsoluteFill>
  );
};
