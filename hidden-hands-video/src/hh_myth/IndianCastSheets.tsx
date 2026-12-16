// @ts-nocheck
/**
 * Hidden Hands (Clean Modular Wearable 3D Indian Mythology) — 4 Production Character Sheets (1920x1080)
 * Uses the rebuilt Three.js cast on a neutral review stage.
 *   0. MythCloseUpProof  - Face and complexion comparison (King, Tenali, Sarada)
 *   1. MythCastLineup    - Full-Body 8-Character Modular Cast Lineup (every prop cleanly held inside the hand!)
 *   2. TenaliExpressions - Clean Zero-Overlap 2x4 Portrait Grid of Tenali's 8 Soulful Expressions
 *   3. MythTurnaround360 - Mandatory 360° turnaround (0° / 42° / 90° / 180°) verifying 3D Beards, Kullayi & Sikha!
 */
import * as THREE from 'three';
import React, {useMemo, useRef, useState, useLayoutEffect} from 'react';
import {AbsoluteFill, continueRender, delayRender} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useFrame, useThree} from '@react-three/fiber';
import {DustMotes} from '../three/RicksSetVFX';
import {FreshMythPerson} from './FreshMythCast';
import {
  VIJAYANAGARA_CAST, setMythLight,
  PalmLeafProp, RoyalScrollProp, IvoryStaffProp, ScriptureStackProp,
  RoyalSpearProp, BrassPotProp, CoinSackProp,
} from './HiddenHandsMythKit';

const Gate = () => {
  const [h] = useState(() => delayRender('hh_myth_v4_draw'));
  const n = useRef(0);
  useFrame(() => { n.current += 1; if (n.current === 5) continueRender(h); });
  return null;
};

const Cam = ({pos, target, fov = 26}) => {
  const {camera} = useThree();
  useLayoutEffect(() => {
    camera.position.set(...pos);
    camera.fov = fov; camera.near = 0.05; camera.far = 100;
    camera.lookAt(...target);
    camera.updateProjectionMatrix();
  }, [pos.join(), target.join(), fov]);
  return null;
};

const SHEET_STAGE = {
  background: '#181a23',
  labelBackground: 'rgba(19, 20, 28, 0.97)',
  edge: '#8b795c',
  keyDirection: [0.33, 0.55, 0.77],
  neutralShadow: '#453b48',
};

// Cool-neutral staging separates complexion, hair and cloth for design review.
const makeDarkDarbarTex = () => {
  const cv = document.createElement('canvas');
  cv.width = 1024; cv.height = 512;
  const ctx = cv.getContext('2d');
  const vg = ctx.createLinearGradient(0, 0, 0, 512);
  vg.addColorStop(0.0, '#12141c');
  vg.addColorStop(0.45, '#222631');
  vg.addColorStop(0.82, '#30323b');
  vg.addColorStop(1.0, '#20212a');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, 1024, 512);

  const rg = ctx.createRadialGradient(512, 310, 20, 512, 300, 420);
  rg.addColorStop(0.0, 'rgba(105, 111, 124, 0.28)');
  rg.addColorStop(0.55, 'rgba(76, 83, 103, 0.12)');
  rg.addColorStop(1.0, 'rgba(38, 42, 55, 0.0)');
  ctx.fillStyle = rg;
  ctx.fillRect(0, 0, 1024, 512);

  // Very subtle dark carved temple arch silhouettes fading into nocturnal depth
  ctx.strokeStyle = 'rgba(22, 24, 33, 0.40)';
  ctx.lineWidth = 10;
  for (const cx of [170, 512, 854]) {
    ctx.beginPath();
    ctx.moveTo(cx - 120, 512);
    ctx.lineTo(cx - 120, 210);
    ctx.quadraticCurveTo(cx - 120, 110, cx, 78);
    ctx.quadraticCurveTo(cx + 120, 110, cx + 120, 210);
    ctx.lineTo(cx + 120, 512);
    ctx.stroke();
    ctx.fillStyle = 'rgba(22, 24, 33, 0.24)';
    ctx.fill();
  }

  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

const makeDarkFloorTex = () => {
  const cv = document.createElement('canvas');
  cv.width = 1024; cv.height = 512;
  const ctx = cv.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, '#26252b');
  g.addColorStop(0.5, '#39343b');
  g.addColorStop(1, '#22222a');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1024, 512);
  ctx.strokeStyle = 'rgba(18, 18, 24, 0.28)';
  ctx.lineWidth = 3;
  for (let x = 0; x <= 1024; x += 128) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 512); ctx.stroke(); }
  for (let y = 0; y <= 512; y += 128) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1024, y); ctx.stroke(); }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

const makeBokehTex = () => {
  const cv = document.createElement('canvas');
  cv.width = 128; cv.height = 128;
  const ctx = cv.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 60);
  g.addColorStop(0.0, 'rgba(255, 200, 110, 0.72)');
  g.addColorStop(0.42, 'rgba(205, 104, 34, 0.30)');
  g.addColorStop(1.0, 'rgba(180, 82, 24, 0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

const DarkDarbarStage = ({width = 16}) => {
  setMythLight({
    keyDir: SHEET_STAGE.keyDirection,
    shadTint: SHEET_STAGE.neutralShadow,
  });
  const wallTex  = useMemo(() => makeDarkDarbarTex(), []);
  const floorTex = useMemo(() => makeDarkFloorTex(), []);
  const bokehTex = useMemo(() => makeBokehTex(), []);

  const bokehOrbs = [
    [-3.1, 1.55, -2.1, 0.72, 0.34],
    [ 0.1, 1.65, -2.2, 0.80, 0.26],
    [ 3.0, 1.48, -2.1, 0.75, 0.34],
    [-2.2, 0.72, -2.0, 0.45, 0.28],
    [ 2.2, 0.75, -2.0, 0.48, 0.28],
  ];

  return (
    <group>
      <fog attach="fog" args={[SHEET_STAGE.background, 6.5, 15.0]} />
      <ambientLight intensity={0.40} color="#d5dbe5" />
      <hemisphereLight args={['#c1cadd', '#514747', 0.57]} />
      <directionalLight position={[4.5, 5.4, 4.0]} intensity={1.38} color="#fff0dd" castShadow shadow-mapSize={[1024, 1024]} />
      <pointLight position={[2.6, 2.2, 2.2]} color="#d1d9ee" intensity={0.65} distance={10} />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[width, 10]} />
        <meshStandardMaterial map={floorTex} roughness={0.62} />
      </mesh>

      <mesh position={[0, 2.5, -2.55]}>
        <planeGeometry args={[width, 6.2]} />
        <meshBasicMaterial map={wallTex} />
      </mesh>

      {/* Deep shadowed pillar silhouettes receding cleanly behind cast */}
      {[-3.6, -1.25, 1.25, 3.6].map((px, i) => (
        <group key={i} position={[px, 0, -2.20]}>
          <mesh position={[0, 2.0, 0]}>
            <cylinderGeometry args={[0.17, 0.21, 4.0, 18]} />
            <meshStandardMaterial color="#242733" roughness={0.88} />
          </mesh>
          <mesh position={[0, 1.55, 0]}>
            <cylinderGeometry args={[0.22, 0.22, 0.10, 18]} />
            <meshStandardMaterial color="#68451C" roughness={0.50} metalness={0.35} />
          </mesh>
          <mesh position={[0, 0.54, 0.30]}>
            <cylinderGeometry args={[0.085, 0.05, 0.065, 14]} />
            <meshStandardMaterial color="#9E7028" metalness={0.55} roughness={0.38} />
          </mesh>
          <mesh position={[0, 0.63, 0.30]}>
            <sphereGeometry args={[0.036, 10, 8]} />
            <meshBasicMaterial color="#d7b789" toneMapped={false} />
          </mesh>
        </group>
      ))}

      {bokehOrbs.map(([x, y, z, s, op], i) => (
        <mesh key={i} position={[x, y, z]}>
          <planeGeometry args={[s, s]} />
          <meshBasicMaterial map={bokehTex} transparent opacity={op} depthWrite={false} blending={THREE.AdditiveBlending} />
        </mesh>
      ))}

      <DustMotes center={[0, 1.6, -0.4]} spread={[7.2, 2.4, 2.4]} count={9} color="#b5a891" size={0.009} />
    </group>
  );
};

const Banner = ({title, subtitle}) => (
  <div style={{
    position: 'absolute', top: 24, left: '50%', transform: 'translateX(-50%)',
    padding: '8px 34px', textAlign: 'center',
    whiteSpace: 'nowrap',
  }}>
    <div style={{fontFamily: 'Georgia, "Nirmala UI", serif', fontWeight: 700, fontSize: 30, color: '#f7e9d5', letterSpacing: 0.3}}>{title}</div>
    {subtitle && <div style={{fontFamily: '"Nirmala UI", Arial, sans-serif', fontSize: 13.5, color: '#D8BA8E', marginTop: 3}}>{subtitle}</div>}
  </div>
);

// ------------------------------------------------------------------ SHEET 0: Dramatic Dark-Stage Close-Up Proof (Tirumala Kullayi + 3D Beard + Strong Key Light!)
export const MythCloseUpProof = () => {
  const cards = [
    {role: 'tenali',          face: 'wit_smirk', x: -0.92, rotY:  12, te: 'తెనాలి రామకృష్ణుడు', en: 'Tenali Ramakrishna'},
    {role: 'krishnadevaraya', face: 'royal',     x:  0.00, rotY:  -8, te: 'శ్రీకృష్ణదేవరాయలు', en: 'Sri Krishnadevaraya'},
    {role: 'sarada',          face: 'calm',      x:  0.92, rotY: -12, te: 'శారద', en: 'Sarada'},
  ];

  return (
    <AbsoluteFill style={{background: SHEET_STAGE.background}}>
      <ThreeCanvas width={1920} height={1080} shadows dpr={1} gl={{antialias: true, preserveDrawingBuffer: true, toneMapping: THREE.NoToneMapping}}>
        <Gate />
        <Cam pos={[0, 1.38, 3.22]} target={[0, 1.32, 0]} fov={26} />
        <color attach="background" args={[SHEET_STAGE.background]} />
        <DarkDarbarStage width={14} />
        {cards.map((c, idx) => (
          <FreshMythPerson
            key={idx}
            role={c.role}
            face={c.face}
            position={[c.x, 0, 0]}
            rotY={c.rotY}
            armL="rest"
            armR="rest"
          />
        ))}
      </ThreeCanvas>

      <div style={{
        position: 'absolute', inset: 0, pointerEvents: 'none',
        background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 68%, rgba(13,14,21,0.27) 100%)',
      }} />

      <Banner
        title="Hidden Hands — Character Close-ups"
        subtitle="Face shapes, complexions and costume details"
      />

      <div style={{
        position: 'absolute', bottom: 0, left: 0, right: 0, height: 82,
        background: SHEET_STAGE.labelBackground, borderTop: `1px solid ${SHEET_STAGE.edge}`,
        display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', alignItems: 'center',
      }}>
        {cards.map((c, i) => (
          <div key={i} style={{textAlign: 'center', padding: '0 14px', whiteSpace: 'nowrap'}}>
            <div style={{fontFamily: '"Nirmala UI", sans-serif', fontWeight: 700, fontSize: 18, color: '#F6E2B8'}}>{c.te}</div>
            <div style={{fontFamily: 'Arial, sans-serif', fontWeight: 600, fontSize: 13.5, color: '#D2B694', marginTop: 4}}>{c.en}</div>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ SHEET 1: Full-Body 8-Character Modular Cast Lineup
export const MythCastLineup = () => {
  const lineup = [
    {role: 'tenali',          face: 'wit_smirk', x: -2.73, rotY:  10, armL: 'rest',  armR: 'hold',  propR: <PalmLeafProp />},
    {role: 'krishnadevaraya', face: 'royal',     x: -1.92, rotY:   7, armL: 'hips',  armR: 'hold',  propR: <RoyalScrollProp />},
    {role: 'tatacharya',      face: 'smug',      x: -1.14, rotY:   4, armL: 'belly', armR: 'staff', propR: <IvoryStaffProp />},
    {role: 'timmarusu',       face: 'calm',      x: -0.38, rotY:   2, armL: 'rest',  armR: 'hold',  propR: <RoyalScrollProp />},
    {role: 'pandit',          face: 'smug',      x:  0.37, rotY:  -2, armL: 'hips',  armR: 'hold',  propR: <ScriptureStackProp />},
    {role: 'guard',           face: 'calm',      x:  1.22, rotY:  -4, armL: 'rest',  armR: 'staff', propR: <RoyalSpearProp />},
    {role: 'sarada',          face: 'calm',      x:  2.00, rotY:  -7, armL: 'rest',  armR: 'hold',  propR: <BrassPotProp />},
    {role: 'thief',           face: 'wit_smirk', x:  2.77, rotY: -10, armL: 'rest',  armR: 'belly', propR: <CoinSackProp />},
  ];
  const camZ = 7.76, fov = 26;
  const halfW = camZ * Math.tan(THREE.MathUtils.degToRad(fov / 2)) * (1920 / 1080);

  return (
    <AbsoluteFill style={{background: SHEET_STAGE.background}}>
      <ThreeCanvas width={1920} height={1080} shadows dpr={1} gl={{antialias: true, preserveDrawingBuffer: true, toneMapping: THREE.NoToneMapping}}>
        <Gate />
        <Cam pos={[0, 0.96, camZ]} target={[0, 0.88, 0]} fov={fov} />
        <color attach="background" args={[SHEET_STAGE.background]} />
        <DarkDarbarStage width={16} />
        {lineup.map((item) => (
          <FreshMythPerson
            key={item.role}
            role={item.role}
            face={item.face}
            position={[item.x, 0, 0]}
            rotY={item.rotY}
            armL={item.armL}
            armR={item.armR}
            propL={item.propL || null}
            propR={item.propR || null}
          />
        ))}
      </ThreeCanvas>

      <Banner
        title="Hidden Hands — Vijayanagara Cast"
      />

      <div style={{position: 'absolute', bottom: 0, left: 0, right: 0, height: 82, background: SHEET_STAGE.labelBackground, borderTop: `1px solid ${SHEET_STAGE.edge}`}}>
        {lineup.map((item) => {
          const px = (0.5 + item.x / (2 * halfW)) * 1920;
          const sp = VIJAYANAGARA_CAST[item.role];
          return (
            <div key={item.role} style={{position: 'absolute', left: px - 122, top: 14, width: 244, textAlign: 'center', whiteSpace: 'nowrap'}}>
              <div style={{fontFamily: '"Nirmala UI", sans-serif', fontWeight: 700, fontSize: 17, color: '#F6E2B8'}}>{sp.teLabel}</div>
              <div style={{fontFamily: 'Arial, sans-serif', fontWeight: 600, fontSize: 13.5, color: '#D2B694', marginTop: 4}}>{sp.label}</div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ SHEET 2: ZERO-OVERLAP 2x4 Expression Grid (Clean Masked Rows!)
export const TenaliExpressions = () => {
  const topRow = [
    {k: 'pleading',  lbl: '1. pleading (అమాయకపు విన్నపం)'},
    {k: 'wit_smirk', lbl: '2. wit_smirk (వికటకవి)'},
    {k: 'calm',      lbl: '3. calm (ప్రశాంతం)'},
    {k: 'idea',      lbl: '4. idea (ఉపాయం!)'},
  ];
  const botRow = [
    {k: 'laugh',     lbl: '5. laugh (నవ్వు)'},
    {k: 'shock',     lbl: '6. shock (ఆశ్చర్యం!)'},
    {k: 'worried',   lbl: '7. worried (కంగారు)'},
    {k: 'furious',   lbl: '8. furious (కోపం!)'},
  ];
  const xs = [-1.44, -0.48, 0.48, 1.44];
  const camZ = 4.85, fov = 26;
  const halfW = camZ * Math.tan(THREE.MathUtils.degToRad(fov / 2)) * (1920 / 1080);

  return (
    <AbsoluteFill style={{background: SHEET_STAGE.background}}>
      <ThreeCanvas width={1920} height={1080} shadows dpr={1} gl={{antialias: true, preserveDrawingBuffer: true, toneMapping: THREE.NoToneMapping}}>
        <Gate />
        <Cam pos={[0, 1.28, camZ]} target={[0, 1.28, 0]} fov={fov} />
        <color attach="background" args={[SHEET_STAGE.background]} />
        <DarkDarbarStage width={14} />

        {/* TOP ROW & BOTTOM ROW perspective-matched so all 8 portrait busts share the EXACT same crisp studio size! */}
        {topRow.map((e, i) => (
          <group key={e.k} position={[xs[i], 0.48, -0.25]} scale={[1.07, 1.07, 1.07]}>
            <FreshMythPerson role="tenali" face={e.k} rotY={5} armL="rest" armR="rest" />
          </group>
        ))}

        {/* Clean dark stage occluder panel cleanly separating Row 1 chest bust from Row 2 heads! */}
        <mesh position={[0, 0.40, 0.02]}>
          <planeGeometry args={[12, 1.92]} />
          <meshBasicMaterial color={SHEET_STAGE.background} />
        </mesh>

        {/* BOTTOM ROW standing cleanly in front of the occluder panel with identical bust framing! */}
        {botRow.map((e, i) => (
          <group key={e.k} position={[xs[i], -0.28, 0.25]} scale={[0.93, 0.93, 0.93]}>
            <FreshMythPerson role="tenali" face={e.k} rotY={5} armL="rest" armR="rest" />
          </group>
        ))}
      </ThreeCanvas>

      {/* Clean horizontal antique-gold divider bar aligning seamlessly with the Row 1 bust crop */}
      <div style={{
        position: 'absolute', left: 0, right: 0, top: 498, height: 54,
        background: SHEET_STAGE.labelBackground,
        borderTop: `1px solid ${SHEET_STAGE.edge}`, borderBottom: `1px solid ${SHEET_STAGE.edge}`,
      }} />

      <Banner
        title="Tenali Ramakrishna — Expressions"
      />

      {topRow.map((e, i) => {
        const px = (0.5 + xs[i] / (2 * halfW)) * 1920;
        return (
          <div key={e.k} style={{
            position: 'absolute', left: px - 140, top: 511, width: 280, textAlign: 'center',
            fontFamily: '"Nirmala UI", sans-serif', fontWeight: 700, fontSize: 16, color: '#F6E2B8', whiteSpace: 'nowrap',
          }}>{e.lbl}</div>
        );
      })}

      <div style={{
        position: 'absolute', left: 0, right: 0, bottom: 0, height: 58,
        background: SHEET_STAGE.labelBackground, borderTop: `1px solid ${SHEET_STAGE.edge}`,
      }} />
      {botRow.map((e, i) => {
        const px = (0.5 + xs[i] / (2 * halfW)) * 1920;
        return (
          <div key={e.k} style={{
            position: 'absolute', left: px - 140, top: 1036, width: 280, textAlign: 'center',
            fontFamily: '"Nirmala UI", sans-serif', fontWeight: 700, fontSize: 16, color: '#F6E2B8', whiteSpace: 'nowrap',
          }}>{e.lbl}</div>
        );
      })}
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ SHEET 3: Mandatory 360° Turnaround Verification (Proving 3D Beard + Tirumala Kullayi!)
export const MythTurnaround360 = () => {
  const angles = [
    {deg: 0,   lbl: '0° Front'},
    {deg: 42,  lbl: '42° Hero 3/4'},
    {deg: 90,  lbl: '90° Side Profile'},
    {deg: 180, lbl: '180° Rear 360° Check'},
  ];
  const xs = [-1.62, -0.54, 0.54, 1.62];
  const camZ = 6.45, fov = 28;
  const halfW = camZ * Math.tan(THREE.MathUtils.degToRad(fov / 2)) * (1920 / 1080);

  return (
    <AbsoluteFill style={{background: SHEET_STAGE.background}}>
      <ThreeCanvas width={1920} height={1080} shadows dpr={1} gl={{antialias: true, preserveDrawingBuffer: true, toneMapping: THREE.NoToneMapping}}>
        <Gate />
        <Cam pos={[0, 1.44, camZ]} target={[0, 1.32, 0]} fov={fov} />
        <color attach="background" args={[SHEET_STAGE.background]} />
        <DarkDarbarStage width={16} />
        {angles.map((a, i) => (
          <group key={`t_${a.deg}`} position={[xs[i], 1.44, -0.35]} scale={[0.72, 0.72, 0.72]}>
            <FreshMythPerson role="tenali" face="wit_smirk" rotY={a.deg} armL="rest" armR="show" propR={<PalmLeafProp />} />
          </group>
        ))}
        {angles.map((a, i) => (
          <group key={`k_${a.deg}`} position={[xs[i], 0.02, 0.15]} scale={[0.68, 0.68, 0.68]}>
            <FreshMythPerson role="krishnadevaraya" face="royal" rotY={a.deg} armL="rest" armR="show" propR={<RoyalScrollProp />} />
          </group>
        ))}
      </ThreeCanvas>

      <Banner
        title="Tenali Ramakrishna & Sri Krishnadevaraya — Turnarounds"
      />

      <div style={{position: 'absolute', left: 24, top: 240, background: 'rgba(12,5,4,0.92)', border: '1.5px solid #C69640', borderRadius: 8, padding: '8px 14px', color: '#F6E2B8', fontFamily: '"Nirmala UI", sans-serif', fontWeight: 700, fontSize: 16}}>
        తెనాలి రామకృష్ణుడు<br/><span style={{fontSize: 12.5, color: '#D2B694'}}>Oval-Youth · Smooth Saffron Silk</span>
      </div>
      <div style={{position: 'absolute', left: 24, top: 755, background: 'rgba(12,5,4,0.92)', border: '1.5px solid #C69640', borderRadius: 8, padding: '8px 14px', color: '#F6E2B8', fontFamily: '"Nirmala UI", sans-serif', fontWeight: 700, fontSize: 16}}>
        శ్రీకృష్ణదేవరాయలు<br/><span style={{fontSize: 12.5, color: '#D2B694'}}>Tirumala Kullayi · 3D Beard & Cape</span>
      </div>

      <div style={{position: 'absolute', bottom: 0, left: 0, right: 0, height: 64, background: SHEET_STAGE.labelBackground, borderTop: `1px solid ${SHEET_STAGE.edge}`}}>
        {angles.map((a, i) => {
          const px = (0.5 + xs[i] / (2 * halfW)) * 1920;
          return (
            <div key={a.deg} style={{position: 'absolute', left: px - 120, top: 18, width: 240, textAlign: 'center', fontFamily: 'Arial, sans-serif', fontWeight: 700, fontSize: 18, color: '#F6E2B8'}}>
              {a.lbl}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
