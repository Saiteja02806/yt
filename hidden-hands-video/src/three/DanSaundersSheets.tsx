// @ts-nocheck
/**
 * Dan Saunders ("The Midnight ATM Bug") — 4 Three.js 1080p Production Sheets:
 *   1. DanCastLineup  - Full 8-character True-Ricks lineup + held props + centered nameplates
 *   2. DanExpressions - Dan Saunders 8 story expressions (broke -> shock -> scheme -> smug -> happy -> gritted -> panic -> guilt)
 *   3. DanTurnaround  - Mandatory 360° Turnaround Audit (0° / 42° / 90° / 180°) verifying zero hair/costume seams in Three.js
 *   4. DanAssetPack   - 2x3 3D Hero Asset Showcase (Glitch ATM, Midnight Server Cutaway, Private Jet, Pub Counter, Wealth Pack, 01:00 AM Clock + TV Cam)
 */
import * as THREE from 'three';
import React, {useMemo, useRef, useState, useLayoutEffect} from 'react';
import {AbsoluteFill, continueRender, delayRender} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useFrame, useThree} from '@react-three/fiber';
import {EffectComposer, Bloom} from '@react-three/postprocessing';
import {RicksPerson, DAN_CAST, setRicksLight} from './RicksThreeKit';
import {
  CocktailShakerProp, GoldCardProp, CashStackProp, BeerPintProp,
  AuditFolderProp, NewsMicProp, NotepadProp, HandcuffsProp,
  GlitchATM, ServerRackGlitch, PrivateJet, PubBarCounter,
  LuxuryWealthPack, MidnightMotifPack,
} from './DanSaundersAssets';

// Wait 5 WebGL frames so CanvasTextures & Bloom settle cleanly before Remotion grabs the still
const RenderGate = () => {
  const [h] = useState(() => delayRender('dan_three_draw'));
  const n = useRef(0);
  useFrame(() => {
    n.current += 1;
    if (n.current === 5) continueRender(h);
  });
  return null;
};

const SheetCam = ({pos = [0, 1.15, 6.2], target = [0, 0.96, 0], fov = 28}) => {
  const {camera} = useThree();
  useLayoutEffect(() => {
    camera.position.set(...pos);
    camera.fov = fov;
    camera.near = 0.05;
    camera.far = 100;
    camera.lookAt(...target);
    camera.updateProjectionMatrix();
  }, [pos.join(), target.join(), fov]);
  return null;
};

// Warm Rick's timber plank wall texture (matches our verified Blender Rick's look!)
const useWoodWallTex = () =>
  useMemo(() => {
    const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 512;
    const c = cv.getContext('2d');
    c.fillStyle = '#381B0B'; c.fillRect(0, 0, 1024, 512);
    const rows = 8, rh = 512 / rows;
    for (let r = 0; r < rows; r++) {
      const off = (r % 2) * 140;
      for (let x = -off; x < 1024; x += 280) {
        c.fillStyle = (r + Math.floor((x + 280) / 280)) % 2 === 0 ? '#7D401B' : '#6D3515';
        c.fillRect(x + 3, r * rh + 3, 274, rh - 6);
        c.fillStyle = 'rgba(0,0,0,0.08)';
        for (let g = 0; g < 6; g++) c.fillRect(x + 6, r * rh + 8 + g * 9, 268, 2);
      }
    }
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3.2, 1.6);
    return t;
  }, []);

const RicksWoodStage = ({darkMode = false, width = 12}) => {
  const wallTex = useWoodWallTex();
  return (
    <group>
      {/* Back wall */}
      <mesh position={[0, 2.0, -1.35]} receiveShadow>
        <planeGeometry args={[width, 5.2]} />
        {darkMode
          ? <meshStandardMaterial color="#18244A" roughness={0.82} />
          : <meshStandardMaterial map={wallTex} roughness={0.80} />}
      </mesh>
      {/* Wainscoting trim beam */}
      <mesh position={[0, 0.96, -1.28]}>
        <boxGeometry args={[width, 0.08, 0.08]} />
        <meshStandardMaterial color={darkMode ? '#101834' : '#3C1D0D'} roughness={0.75} />
      </mesh>
      {/* Ground floor */}
      <mesh position={[0, 0, 0.2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[width, 6.0]} />
        <meshStandardMaterial color={darkMode ? '#141B30' : '#705844'} roughness={0.88} />
      </mesh>
    </group>
  );
};

const StageLights = ({darkMode = false}) => {
  setRicksLight(darkMode
    ? {dir: [-0.4, 0.72, 0.56], key: '#FFD28E', keyI: 1.05, amb: '#4D74E0', ambI: 0.45}
    : {dir: [-0.52, 0.68, 0.52], key: '#FFCE96', keyI: 1.06, amb: '#6F96E8', ambI: 0.42});
  return (
    <>
      <hemisphereLight args={[darkMode ? '#7EA6FF' : '#FFF1DC', darkMode ? '#1B2244' : '#4E3828', darkMode ? 0.65 : 0.85]} />
      <directionalLight position={[-3.2, 4.6, 3.8]} intensity={darkMode ? 1.35 : 1.75} color="#FFD7A6" castShadow shadow-mapSize={[2048, 2048]} />
      <pointLight position={[3.2, 2.2, 2.4]} intensity={darkMode ? 1.2 : 0.85} color="#7DA6FF" />
    </>
  );
};

const Banner = ({title, subtitle}) => (
  <div style={{
    position: 'absolute', top: 22, left: '50%', transform: 'translateX(-50%)',
    background: 'rgba(34, 20, 16, 0.92)', border: '2px solid #C89B54', borderRadius: 10,
    padding: '10px 36px', textAlign: 'center', boxShadow: '0 8px 24px rgba(0,0,0,0.45)',
  }}>
    <div style={{fontFamily: 'Georgia, serif', fontWeight: 700, fontSize: 30, color: '#FFF0CC', letterSpacing: 1.2}}>{title}</div>
    {subtitle && <div style={{fontFamily: 'Arial, sans-serif', fontSize: 15, color: '#DEC59E', marginTop: 2}}>{subtitle}</div>}
  </div>
);

// ------------------------------------------------------------------ SHEET 1: Full 8-Character Lineup (1920x1080)
export const DanCastLineup = () => {
  const lineup = [
    {role: 'dan_bar',   face: 'scheme',   x: -2.45, rotY: 12,  armL: 'hips',  armR: 'hold', propR: <CocktailShakerProp />},
    {role: 'dan_vip',   face: 'vip_cool', x: -1.75, rotY: 8,   armL: 'show',  armR: 'show', propL: <GoldCardProp />, propR: <CashStackProp count={2} />},
    {role: 'pub_mate',  face: 'amazed',   x: -1.05, rotY: 5,   armL: 'hips',  armR: 'hold', propR: <BeerPintProp />},
    {role: 'bank_exec', face: 'sweat',    x: -0.35, rotY: 2,   armL: 'up',    armR: 'hold', propR: <AuditFolderProp />},
    {role: 'pilot',     face: 'cool',     x:  0.35, rotY: -2,  armL: 'hips',  armR: 'down'},
    {role: 'reporter',  face: 'news',     x:  1.05, rotY: -5,  armL: 'belly', armR: 'hold', propR: <NewsMicProp />},
    {role: 'therapist', face: 'listen',   x:  1.75, rotY: -8,  armL: 'hips',  armR: 'hold', propR: <NotepadProp />},
    {role: 'detective', face: 'confused', x:  2.45, rotY: -12, armL: 'hips',  armR: 'show', propR: <HandcuffsProp />},
  ];
  const camZ = 6.35, fov = 28;
  const halfW = camZ * Math.tan(THREE.MathUtils.degToRad(fov / 2)) * (1920 / 1080);

  return (
    <AbsoluteFill style={{background: '#221410'}}>
      <ThreeCanvas width={1920} height={1080} shadows gl={{antialias: true, preserveDrawingBuffer: true, toneMapping: THREE.NoToneMapping}} dpr={1}>
        <RenderGate />
        <SheetCam pos={[0, 1.12, camZ]} target={[0, 0.94, 0]} fov={fov} />
        <color attach="background" args={['#2E1A10']} />
        <StageLights />
        <RicksWoodStage width={13} />
        {lineup.map((item) => (
          <RicksPerson
            key={item.role}
            role={item.role}
            spec={DAN_CAST[item.role]}
            face={item.face}
            position={[item.x, 0, 0]}
            rotY={item.rotY}
            armL={item.armL}
            armR={item.armR}
            propL={item.propL}
            propR={item.propR}
          />
        ))}
        {/* Grounded foreground mini cash stacks */}
        <group position={[-2.02, 0.02, 0.72]} scale={1.25}><CashStackProp count={3} /></group>
        <group position={[-1.42, 0.02, 0.75]} scale={1.15}><GoldCardProp /></group>
      </ThreeCanvas>
      <Banner title="DAN SAUNDERS (THE MIDNIGHT ATM BUG) — 3D CAST LINEUP" subtitle="Three.js True-Ricks 360° Character System · 8 Story Roles · RTX 4050 WebGL" />
      {/* Bottom label bar with exact camera-projected X positions */}
      <div style={{position: 'absolute', bottom: 0, left: 0, right: 0, height: 68, background: 'rgba(24,15,20,0.92)', borderTop: '2px solid #5C3D2E'}}>
        {lineup.map((item) => {
          const px = (0.5 + item.x / (2 * halfW)) * 1920;
          return (
            <div key={item.role} style={{position: 'absolute', left: px - 105, top: 18, width: 210, textAlign: 'center', fontFamily: 'Arial, sans-serif', fontWeight: 700, fontSize: 19, color: '#FFF0CC'}}>
              {DAN_CAST[item.role].label}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ SHEET 2: Dan Saunders 8 Expressions (1920x1080)
export const DanExpressions = () => {
  const topRow = ['broke', 'shock', 'scheme', 'smug'];
  const botRow = ['happy', 'gritted', 'panic', 'guilt'];
  const xs = [-1.42, -0.47, 0.47, 1.42];
  const camZ = 4.95, fov = 32;
  const halfW = camZ * Math.tan(THREE.MathUtils.degToRad(fov / 2)) * (1920 / 1080);

  return (
    <AbsoluteFill style={{background: '#221410'}}>
      <ThreeCanvas width={1920} height={1080} shadows gl={{antialias: true, preserveDrawingBuffer: true, toneMapping: THREE.NoToneMapping}} dpr={1}>
        <RenderGate />
        <SheetCam pos={[0, 1.56, camZ]} target={[0, 1.46, 0]} fov={fov} />
        <color attach="background" args={['#2E1A10']} />
        <StageLights />
        <RicksWoodStage width={11} />
        {/* Wooden dais for top row */}
        <mesh position={[0, 0.56, -0.35]} receiveShadow>
          <boxGeometry args={[5.4, 1.12, 0.85]} />
          <meshStandardMaterial color="#683518" roughness={0.82} />
        </mesh>
        {topRow.map((fc, i) => (
          <RicksPerson key={fc} role="dan_bar" spec={DAN_CAST.dan_bar} face={fc}
            position={[xs[i], 1.12, -0.32]} armL="hips" armR="hips" />
        ))}
        {botRow.map((fc, i) => (
          <RicksPerson key={fc} role="dan_bar" spec={DAN_CAST.dan_bar} face={fc}
            position={[xs[i], 0.0, 0.25]} armL="belly" armR="belly" />
        ))}
      </ThreeCanvas>
      <Banner title="DAN SAUNDERS — 8 STORY EXPRESSIONS (ACT 1 → ACT 4 ARC)" subtitle="1. Broke ($3) · 2. ATM Shock · 3. Glitch Scheme · 4. VIP Smug · 5. Jet Party · 6. Bank Call · 7. 3 AM Panic · 8. Confess" />
      {topRow.map((fc, i) => {
        const px = (0.5 + xs[i] / (2 * halfW * 1.07)) * 1920;
        return <div key={fc} style={{position: 'absolute', left: px - 72, top: 505, width: 144, textAlign: 'center', background: 'rgba(24,15,20,0.88)', borderRadius: 6, padding: '4px 8px', fontFamily: 'Arial', fontWeight: 700, fontSize: 19, color: '#FFF0CC'}}>{i + 1}. {fc}</div>;
      })}
      {botRow.map((fc, i) => {
        const px = (0.5 + xs[i] / (2 * halfW * 0.95)) * 1920;
        return <div key={fc} style={{position: 'absolute', left: px - 72, bottom: 18, width: 144, textAlign: 'center', background: 'rgba(24,15,20,0.88)', borderRadius: 6, padding: '4px 8px', fontFamily: 'Arial', fontWeight: 700, fontSize: 19, color: '#FFF0CC'}}>{i + 5}. {fc}</div>;
      })}
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ SHEET 3: Mandatory 360° Turnaround Audit (0°/42°/90°/180°)
export const DanTurnaround = () => {
  const angles = [0, 42, 90, 180];
  const xs = [-1.46, -0.49, 0.49, 1.46];
  return (
    <AbsoluteFill style={{background: '#221410'}}>
      <ThreeCanvas width={1920} height={1080} shadows gl={{antialias: true, preserveDrawingBuffer: true, toneMapping: THREE.NoToneMapping}} dpr={1}>
        <RenderGate />
        <SheetCam pos={[0, 1.68, 5.45]} target={[0, 1.56, 0]} fov={32} />
        <color attach="background" args={['#2E1A10']} />
        <StageLights />
        <RicksWoodStage width={11} />
        <mesh position={[0, 0.65, -0.35]} receiveShadow>
          <boxGeometry args={[5.6, 1.30, 0.85]} />
          <meshStandardMaterial color="#683518" roughness={0.82} />
        </mesh>
        {angles.map((ang, i) => (
          <RicksPerson key={'bar_' + ang} role="dan_bar" spec={DAN_CAST.dan_bar} face="scheme"
            position={[xs[i], 1.30, -0.32]} rotY={ang} armL="hips" armR="down" />
        ))}
        {angles.map((ang, i) => (
          <RicksPerson key={'pil_' + ang} role="pilot" spec={DAN_CAST.pilot} face="cool"
            position={[xs[i], 0.0, 0.25]} rotY={ang} armL="hips" armR="down" />
        ))}
      </ThreeCanvas>
      <Banner title="360° THREE.JS TURNAROUND AUDIT (FRONT 0° · 3/4 42° · SIDE 90° · BACK 180°)" subtitle="Verifying Plump Side Profile (D=0.88W, BD=0.84BW) · Zero Temple Hair Gaps · Full 360° Apron, Belt & Hat Fit" />
      <div style={{position: 'absolute', bottom: 16, left: 0, right: 0, display: 'flex', justifyContent: 'space-around', padding: '0 220px', fontFamily: 'Arial', fontWeight: 700, fontSize: 20, color: '#FFF0CC'}}>
        {['FRONT (0°)', '3/4 VIEW (42°)', 'SIDE PROFILE (90°)', 'BACK VIEW (180°)'].map((t) => (
          <div key={t} style={{background: 'rgba(24,15,20,0.88)', padding: '6px 18px', borderRadius: 6}}>{t}</div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ SHEET 4: 2x3 3D Hero Asset Pack Showcase (1920x1080)
export const DanAssetPack = () => {
  const cells = [
    {title: '1. 1:00 AM Glitching ATM', sub: 'Glowing error screen + cash fan + receipt'},
    {title: '2. Midnight Server Sync Cutaway', sub: 'Credit -> Savings thermal offline glitch beam'},
    {title: '3. Chartered VIP Private Jet', sub: 'Act 2 island trips w/ glowing golden windows'},
    {title: '4. Wangaratta Pub Bar Counter', sub: 'Act 1 warm wood counter + neon BAR + shaker'},
    {title: '5. Luxury Cash, Gold & Champagne', sub: 'Act 2 ₹13 Cr spree: stacks + gold card + bubbly'},
    {title: '6. 01:00 AM Clock, TV Cam & Cuffs', sub: 'Act 3-4 glitch motif + viral interview + arrest'},
  ];

  return (
    <AbsoluteFill style={{background: '#0F162E'}}>
      <ThreeCanvas width={1920} height={1080} shadows gl={{antialias: true, preserveDrawingBuffer: true, toneMapping: THREE.NoToneMapping}} dpr={1}>
        <RenderGate />
        <SheetCam pos={[0, 1.88, 7.85]} target={[0, 1.62, 0]} fov={31} />
        <color attach="background" args={['#121C3B']} />
        <StageLights darkMode />
        <RicksWoodStage darkMode width={16} />
        {/* Upper display shelf for top 3 hero assets */}
        <mesh position={[0, 1.70, -0.35]} receiveShadow>
          <boxGeometry args={[8.8, 0.12, 1.75]} />
          <meshStandardMaterial color="#1E2B54" roughness={0.65} />
        </mesh>

        {/* TOP ROW: 1. Glitch ATM | 2. Midnight Server Cutaway | 3. Private Jet */}
        <GlitchATM position={[-2.55, 1.76, -0.20]} rotation={[0, 0.28, 0]} scale={0.72} />
        <ServerRackGlitch position={[0.0, 1.76, -0.25]} scale={0.82} />
        <PrivateJet position={[2.55, 1.84, -0.20]} rotation={[0.10, -0.96, 0.04]} scale={0.84} />

        {/* BOTTOM ROW: 4. Pub Bar Counter | 5. Luxury Wealth Pack | 6. 01:00 AM Clock + TV Camera + Handcuffs */}
        <PubBarCounter position={[-2.55, 0.0, 0.30]} scale={0.82} />
        <LuxuryWealthPack position={[0.0, 0.0, 0.35]} scale={1.10} />
        <MidnightMotifPack position={[2.55, 0.0, 0.35]} scale={1.08} />

        {/* Tight Rick's Bloom ONLY on bright emitters (>0.92) */}
        <EffectComposer>
          <Bloom luminanceThreshold={0.92} mipmapBlur intensity={0.42} />
        </EffectComposer>
      </ThreeCanvas>

      <Banner title="DAN SAUNDERS — THREE.JS 3D HERO ASSET PACK (ACT 1 → ACT 4)" subtitle="All 6 Core Story Assets Built in Three.js · Plum-Outlined Ricks Mode A/B Craft · Tight Selective Bloom" />

      {/* Crisp labels for all 6 assets */}
      {cells.map((cell, idx) => {
        const col = idx % 3;
        const row = Math.floor(idx / 3);
        const left = [245, 960, 1675][col] - 210;
        const top = row === 0 ? 520 : 1002;
        return (
          <div key={cell.title} style={{
            position: 'absolute', left, top, width: 420, textAlign: 'center',
            background: 'rgba(12,18,38,0.90)', border: '1px solid #4A66A8', borderRadius: 8, padding: '6px 10px',
          }}>
            <div style={{fontFamily: 'Arial', fontWeight: 700, fontSize: 19, color: '#FFE8A3'}}>{cell.title}</div>
            <div style={{fontFamily: 'Arial', fontSize: 14, color: '#C6D4F2'}}>{cell.sub}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
