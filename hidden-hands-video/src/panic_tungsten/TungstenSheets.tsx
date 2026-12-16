// @ts-nocheck
/**
 * Panic Lab — Tungsten Gold Bars 1920x1080 Visual Review Sheets (TungstenSheets.tsx)
 * Compositions:
 *   1. TungstenCastLineup   — All 5 characters side-by-side with matte cloth + 3D role traits + held props
 *   2. TungstenTurnaround   — 360° turnaround (0° / 42° / 90° / 180°) of Hero Dealer + Shady Supplier
 *   3. TungstenExpressions  — 6 expressions of Hero Dealer (calm, doubt, happy, shock, grim, blink)
 *   4. TungstenSet01..05    — All 5 walk-in 3D sets at full 1920x1080
 */
import * as THREE from 'three';
import React, {useLayoutEffect, useRef, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useFrame, useThree} from '@react-three/fiber';
import {setRicksLight} from '../three/RicksThreeKit';
import {TUNGSTEN_CAST, CAST_ORDER} from './castSpec';
import {TungstenActor} from './TungstenCast';
import {
  GoldShopSet, DiamondStreetSet, DrillBenchSet, CutawayRevealSet, UltrasoundVaultSet,
} from './TungstenSets';

const Gate = () => {
  const [h] = useState(() => delayRender('tungsten_gl'));
  const n = useRef(0);
  useFrame(() => { n.current += 1; if (n.current === 4) continueRender(h); });
  return null;
};

const Cam = ({pos, target, fov = 34}) => {
  const {camera} = useThree();
  useLayoutEffect(() => {
    camera.fov = fov;
    camera.near = 0.05; camera.far = 200;
    camera.position.set(...pos);
    camera.lookAt(...target);
    camera.updateProjectionMatrix();
  }, [pos.join(), target.join(), fov]);
  return null;
};

const SheetStage = ({children, title, subtitle}) => {
  const {width, height} = useVideoConfig();
  return (
    <AbsoluteFill style={{backgroundColor: '#121824'}}>
      <ThreeCanvas width={width} height={height} shadows dpr={1}
        gl={{antialias: true, preserveDrawingBuffer: true, toneMapping: THREE.NoToneMapping}}>
        <Gate />
        {children}
      </ThreeCanvas>
      {/* Clean Top Studio Header */}
      <div style={{
        position: 'absolute', top: 22, left: 32, right: 32,
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        pointerEvents: 'none', fontFamily: 'Arial, sans-serif',
      }}>
        <div style={{
          background: 'rgba(14, 18, 28, 0.84)', border: '2px solid #F5B82E',
          borderRadius: 10, padding: '10px 20px', color: '#FFF6E0',
        }}>
          <div style={{fontSize: 24, fontWeight: 900, letterSpacing: 1.2}}>{title}</div>
          {subtitle && <div style={{fontSize: 15, color: '#B8C6DC', marginTop: 2}}>{subtitle}</div>}
        </div>
        <div style={{
          background: 'rgba(14, 18, 28, 0.82)', border: '1px solid #3C4D68',
          borderRadius: 8, padding: '8px 16px', color: '#F5B82E', fontSize: 15, fontWeight: 800,
        }}>
          PANIC LAB · TUNGSTEN GOLD BARS
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ 1. CAST LINEUP (5 Anti-Clone Characters)
export const TungstenCastLineup = () => {
  setRicksLight({dir: [-0.45, 0.72, 0.52], key: '#FFE2B4', keyI: 1.08, amb: '#6A8FD8', ambI: 0.44});
  return (
    <SheetStage title="CAST LINEUP — 5 ANTI-CLONE ROLES" subtitle="Normal matte cloth · 360° costumes · 3D role traits & held props">
      <color attach="background" args={['#1D283D']} />
      <hemisphereLight args={['#B8CEF0', '#383028', 0.95]} />
      <directionalLight position={[-3.5, 6, 5]} color="#FFE2B8" intensity={2.1} castShadow />
      <Cam pos={[0, 1.08, 6.55]} target={[0, 0.84, 0]} fov={29} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[18, 10]} />
        <meshStandardMaterial color="#27344E" roughness={0.90} />
      </mesh>
      <mesh position={[0, 2.5, -2.2]} receiveShadow>
        <planeGeometry args={[18, 7]} />
        <meshStandardMaterial color="#1B2538" roughness={0.94} />
      </mesh>
      {CAST_ORDER.map((role, i) => {
        const x = (i - 2) * 1.02;
        const armR = role === 'supplier' ? 'carry' : (role === 'scammer' || role === 'neighbor' ? 'show' : 'hold');
        return (
          <TungstenActor key={role} role={role} position={[x, 0, 0]} rotY={i === 1 ? -14 : (i === 3 ? 12 : 0)}
            armL="hips" armR={armR} />
        );
      })}
    </SheetStage>
  );
};

// Wrapped Lineup with bottom labels
export const TungstenCastLineupLabeled = () => (
  <AbsoluteFill>
    <TungstenCastLineup />
    <div style={{
      position: 'absolute', bottom: 32, left: 110, right: 110,
      display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 16,
      fontFamily: 'Arial, sans-serif', pointerEvents: 'none',
    }}>
      {CAST_ORDER.map((role) => (
        <div key={role} style={{
          background: 'rgba(14, 18, 28, 0.88)', border: '1.5px solid #485C7E',
          borderRadius: 10, padding: '10px 8px', textAlign: 'center',
        }}>
          <div style={{color: '#FFE07A', fontSize: 18, fontWeight: 900}}>{TUNGSTEN_CAST[role].label}</div>
          <div style={{color: '#C2CFE4', fontSize: 13, marginTop: 3}}>{TUNGSTEN_CAST[role].sub}</div>
        </div>
      ))}
    </div>
  </AbsoluteFill>
);

// ------------------------------------------------------------------ 2. 360° TURNAROUND (Hero Dealer & Shady Supplier)
export const TungstenTurnaround = () => {
  setRicksLight({dir: [-0.45, 0.72, 0.52], key: '#FFE2B4', keyI: 1.08, amb: '#6A8FD8', ambI: 0.44});
  const angles = [0, 42, 90, 180];
  return (
    <AbsoluteFill>
      <SheetStage title="360° TURNAROUND AUDIT (0° / 42° / 90° / 180°)" subtitle="Verifying seamless 360° hair, plump profile, back belts & 3D hats/loupe">
        <color attach="background" args={['#1D283D']} />
        <hemisphereLight args={['#B8CEF0', '#383028', 0.95]} />
        <directionalLight position={[-3.5, 6, 5]} color="#FFE2B8" intensity={2.1} castShadow />
        <Cam pos={[0, 1.04, 7.65]} target={[0, 0.84, 0]} fov={30} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
          <planeGeometry args={[20, 10]} />
          <meshStandardMaterial color="#27344E" roughness={0.90} />
        </mesh>
        {/* Left 4: Hero Dealer */}
        {angles.map((a, i) => (
          <TungstenActor key={'d' + a} role="dealer" face="calm" position={[-2.62 + i * 0.70, 0, 0]} rotY={a} armL="hips" armR="hips" propR={null} />
        ))}
        {/* Right 4: Shady Supplier */}
        {angles.map((a, i) => (
          <TungstenActor key={'s' + a} role="supplier" face="smug" position={[0.52 + i * 0.70, 0, 0]} rotY={a} armL="hips" armR="carry" propR={a === 0 ? 'briefcase' : null} />
        ))}
      </SheetStage>
      <div style={{
        position: 'absolute', bottom: 32, left: 85, right: 85,
        display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 40,
        fontFamily: 'Arial, sans-serif', pointerEvents: 'none',
      }}>
        {['THE DEALER (0° · 42° · 90° · 180°)', 'THE SUPPLIER (0° · 42° · 90° · 180°)'].map((lbl) => (
          <div key={lbl} style={{
            background: 'rgba(14, 18, 28, 0.88)', border: '1.5px solid #485C7E',
            borderRadius: 10, padding: '10px 14px', textAlign: 'center', color: '#FFE07A', fontSize: 18, fontWeight: 900,
          }}>{lbl}</div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ 3. HERO DEALER EXPRESSION BANK (6 Expressions)
export const TungstenExpressions = () => {
  setRicksLight({dir: [-0.42, 0.72, 0.56], key: '#FFE2B4', keyI: 1.08, amb: '#6A8FD8', ambI: 0.44});
  const exprs = [
    ['calm', 'CALM'], ['doubt', 'DOUBT'], ['happy', 'PASS (GREEN)'],
    ['shock', 'DRILL SHOCK'], ['grim', 'REALIZATION'], ['blink', 'BLINK'],
  ];
  return (
    <AbsoluteFill>
      <SheetStage title="HERO DEALER — 6-EXPRESSION ACTING BANK" subtitle="Close-up readability check across every emotional beat in the 60 s script">
        <color attach="background" args={['#1A2438']} />
        <hemisphereLight args={['#B8CEF0', '#383028', 0.95]} />
        <directionalLight position={[-3, 5, 5]} color="#FFE4BC" intensity={2.1} />
        <Cam pos={[0, 1.24, 4.95]} target={[0, 1.18, 0]} fov={27} />
        {exprs.map(([f], i) => (
          <TungstenActor key={f} role="dealer" face={f} position={[(i - 2.5) * 0.62, 0, 0]} armL="down" armR="down" propR={null} />
        ))}
      </SheetStage>
      <div style={{
        position: 'absolute', bottom: 42, left: 72, right: 72,
        display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 14,
        fontFamily: 'Arial, sans-serif', pointerEvents: 'none',
      }}>
        {exprs.map(([, lbl]) => (
          <div key={lbl} style={{
            background: 'rgba(14, 18, 28, 0.88)', border: '1.5px solid #485C7E',
            borderRadius: 10, padding: '10px 6px', textAlign: 'center', color: '#FFE07A', fontSize: 16, fontWeight: 900,
          }}>{lbl}</div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ 4. ALL 5 WALK-IN 3D SETS (1920x1080)
export const TungstenSet01 = () => (
  <SheetStage title="SET 01 — GOLD SHOP COUNTER (Lines 1–8)" subtitle="Warm amber pendants vs deep teal-slate tiles · Scale · Magnet · XRF PURE GOLD · Open Safe">
    <Cam pos={[0.25, 1.82, 3.75]} target={[0.05, 1.18, -0.35]} fov={38} />
    <GoldShopSet showCast />
  </SheetStage>
);

export const TungstenSet02 = () => (
  <SheetStage title="SET 02 — BULLION STREET & WHISPER (Lines 9–11)" subtitle="Twin storefronts · Glowing green PURE GOLD windows · Golden sunbeam vs street rumor">
    <Cam pos={[-0.15, 1.72, 4.95]} target={[0.0, 1.32, -0.65]} fov={40} />
    <DiamondStreetSet showCast />
  </SheetStage>
);

export const TungstenSet03 = () => (
  <SheetStage title="SET 03 — BACKROOM DRILL BENCH (Lines 1, 12–14)" subtitle="Moody cobalt cinderblock vs hot amber shop lamp · Vise · Gold curls · Sparks on grey tungsten">
    <Cam pos={[0.28, 1.72, 2.78]} target={[0.0, 1.24, 0.15]} fov={38} />
    <DrillBenchSet showCast />
  </SheetStage>
);

export const TungstenSet04 = () => (
  <SheetStage title="SET 04 — TUNGSTEN CUTAWAY LAB (Lines 15–19)" subtitle="Hero sliced gold bar (6 tungsten rods) · Balance scale + foam bowling ball · < 1 hair X-ray cross-section">
    <Cam pos={[0, 1.82, 4.75]} target={[0, 1.36, -0.25]} fov={38} />
    <CutawayRevealSet showCast />
  </SheetStage>
);

export const TungstenSet05 = () => (
  <SheetStage title="SET 05 — BANK ULTRASOUND VAULT (Lines 20–22)" subtitle="3D steel vault door · Twin cutaway race: slow cyan gold echo vs 2x fast crimson tungsten echo">
    <Cam pos={[0, 1.94, 4.45]} target={[0, 1.46, -0.25]} fov={40} />
    <UltrasoundVaultSet showCast />
  </SheetStage>
);

// ------------------------------------------------------------------ 5. CLEAN BACKGROUND-ONLY BACKPLATES (No Characters)
export const TungstenBg01 = () => (
  <SheetStage title="BG 01 — GOLD SHOP COUNTER (Clean Backplate)" subtitle="Empty walk-in set · Open gold safe · Digital scale · Magnet · XRF assay counter">
    <Cam pos={[0.25, 1.82, 3.75]} target={[0.05, 1.18, -0.35]} fov={38} />
    <GoldShopSet showCast={false} />
  </SheetStage>
);

export const TungstenBg02 = () => (
  <SheetStage title="BG 02 — BULLION STREET (Clean Backplate)" subtitle="Empty walk-in street · Twin storefronts · Distant city skyline · Golden sunbeam">
    <Cam pos={[-0.15, 1.72, 4.95]} target={[0.0, 1.32, -0.65]} fov={40} />
    <DiamondStreetSet showCast={false} />
  </SheetStage>
);

export const TungstenBg03 = () => (
  <SheetStage title="BG 03 — BACKROOM DRILL BENCH (Clean Backplate)" subtitle="Empty walk-in workshop · Cobalt cinderblock · Oak bench · Vise & spark drill">
    <Cam pos={[0.28, 1.72, 2.78]} target={[0.0, 1.24, 0.15]} fov={38} />
    <DrillBenchSet showCast={false} />
  </SheetStage>
);

export const TungstenBg04 = () => (
  <SheetStage title="BG 04 — TUNGSTEN CUTAWAY LAB (Clean Backplate)" subtitle="Empty 3-pedestal cutaway studio · Sliced tungsten bar · Density scale · X-ray cross-section">
    <Cam pos={[0, 1.82, 4.75]} target={[0, 1.36, -0.25]} fov={38} />
    <CutawayRevealSet showCast={false} />
  </SheetStage>
);

export const TungstenBg05 = () => (
  <SheetStage title="BG 05 — BANK ULTRASOUND VAULT (Clean Backplate)" subtitle="Empty walk-in vault · Circular steel door · Flanking gold racks · Twin ultrasound race">
    <Cam pos={[0, 1.94, 4.45]} target={[0, 1.46, -0.25]} fov={40} />
    <UltrasoundVaultSet showCast={false} />
  </SheetStage>
);
