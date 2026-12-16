// @ts-nocheck
/**
 * Three.js + Remotion Character Approval Sheets for Wellness / Future-Self / Manifestation Channel:
 *   1. MindCastLineup  - Full 7-Character True-Ricks 360° Lineup + held props + projected nameplates
 *   2. MindExpressions - 8 Key Story Expressions across cast (2x4 grid on studio dais)
 *   3. MindTurnaround  - Mandatory 360° Turnaround Audit (0° / 42° / 90° / 180°) for Hero & Future Self
 */
import * as THREE from 'three';
import React, {useMemo, useRef, useState, useLayoutEffect} from 'react';
import {AbsoluteFill, continueRender, delayRender} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useFrame, useThree} from '@react-three/fiber';
import {setRicksLight, RICKS_LU} from './RicksThreeKit';
import {MindPerson, MIND_CAST, GlowPhoneProp, WarmMugProp, ClipboardProp} from './MindCastKit';

const RenderGate = () => {
  const [h] = useState(() => delayRender('mind_three_draw'));
  const {gl, scene, camera} = useThree();
  const n = useRef(0);
  useFrame(() => {
    n.current += 1;
    if (n.current === 2) {
      // Force Chrome ANGLE D3D11 parallel shader compilation to finish before Remotion grabs the frame!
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

const SheetCam = ({pos = [0, 1.12, 6.2], target = [0, 0.94, 0], fov = 28}) => {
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

// Warm Ricks painted brick/tile studio wall texture (breaks up flat walls like Ricks v3!)
const useBrickWallTex = (night = false) =>
  useMemo(() => {
    const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 512;
    const c = cv.getContext('2d');
    c.fillStyle = night ? '#1B2A4E' : '#3C6478';
    c.fillRect(0, 0, 1024, 512);
    const rows = 10, rh = 512 / rows;
    for (let r = 0; r < rows; r++) {
      const off = (r % 2) * 85;
      for (let x = -off; x < 1024; x += 170) {
        c.fillStyle = night
          ? ((r + Math.floor((x + 170) / 170)) % 2 === 0 ? '#243866' : '#20335C')
          : ((r + Math.floor((x + 170) / 170)) % 2 === 0 ? '#4D7E92' : '#457386');
        c.fillRect(x + 3, r * rh + 3, 164, rh - 6);
      }
    }
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2.4, 1.4);
    return t;
  }, [night]);

const MindStage = ({night = false, width = 12}) => {
  const wallTex = useBrickWallTex(night);
  return (
    <group>
      <mesh position={[0, 2.0, -1.35]} receiveShadow>
        <planeGeometry args={[width, 5.2]} />
        <meshStandardMaterial map={wallTex} roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.14, -1.30]}>
        <boxGeometry args={[width, 0.28, 0.06]} />
        <meshStandardMaterial color={night ? '#263352' : '#E6DFD2'} roughness={0.80} />
      </mesh>
      <mesh position={[0, 0, 0.2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[width, 6.0]} />
        <meshStandardMaterial color={night ? '#282436' : '#967658'} roughness={0.88} />
      </mesh>
    </group>
  );
};

const StageLights = ({night = false}) => {
  setRicksLight(night
    ? {dir: [-0.45, 0.70, 0.56], key: '#FFCA82', keyI: 1.12, amb: '#5A84E8', ambI: 0.44}
    : {dir: [-0.50, 0.68, 0.54], key: '#FFCE8C', keyI: 1.10, amb: '#6F9AE8', ambI: 0.42});
  return (
    <>
      <hemisphereLight args={[night ? '#88AEFF' : '#FFF3E0', night ? '#1E2542' : '#5E4432', night ? 0.72 : 0.88]} />
      <directionalLight position={[-3.0, 4.6, 3.8]} intensity={night ? 1.45 : 1.70} color="#FFD296" castShadow shadow-mapSize={[2048, 2048]} />
      <pointLight position={[3.2, 2.2, 2.4]} intensity={night ? 1.15 : 0.85} color="#7DA8FF" />
    </>
  );
};

const Banner = ({title, subtitle}) => (
  <div style={{
    position: 'absolute', top: 18, left: '50%', transform: 'translateX(-50%)',
    background: 'rgba(20, 22, 34, 0.92)', border: '2px solid #E2B866', borderRadius: 12,
    padding: '10px 36px', textAlign: 'center', boxShadow: '0 8px 24px rgba(0,0,0,0.42)',
    whiteSpace: 'nowrap',
  }}>
    <div style={{fontFamily: 'Arial, sans-serif', fontWeight: 800, fontSize: 27, color: '#FFF5E0', letterSpacing: 0.8}}>{title}</div>
    {subtitle && <div style={{fontFamily: 'Arial, sans-serif', fontSize: 15, color: '#CAD8EE', marginTop: 3}}>{subtitle}</div>}
  </div>
);

// ------------------------------------------------------------------ SHEET 1: Full 7-Character Three.js Lineup
export const MindCastLineup = () => {
  const lineup = [
    {role: 'hero',        face: 'spiral',   x: -2.25, rotY: 10,  armL: 'hips',   armR: 'hold', propR: <GlowPhoneProp />},
    {role: 'hero_f',      face: 'manifest', x: -1.50, rotY: 6,   armL: 'hips',   armR: 'wave'},
    {role: 'future_self', face: 'knowing',  x: -0.75, rotY: 3,   armL: 'behind', armR: 'hold', propR: <WarmMugProp />},
    {role: 'doubter',     face: 'mock',     x:  0.00, rotY: 0,   armL: 'hips',   armR: 'show', legs: 'wide'},
    {role: 'rage_brain',  face: 'gritted',  x:  0.75, rotY: -4,  armL: 'fist',   armR: 'fist', legs: 'wide', lean: 8},
    {role: 'boss',        face: 'stern',    x:  1.50, rotY: -6,  armL: 'behind', armR: 'show'},
    {role: 'bouncer',     face: 'deadpan',  x:  2.25, rotY: -10, armL: 'hips',   armR: 'hold', legs: 'wide', propR: <ClipboardProp />},
  ];
  const camZ = 6.15, fov = 28;
  const halfW = camZ * Math.tan(THREE.MathUtils.degToRad(fov / 2)) * (1920 / 1080);

  return (
    <AbsoluteFill style={{background: '#1C2434'}}>
      <ThreeCanvas width={1920} height={1080} shadows gl={{antialias: true, preserveDrawingBuffer: true, toneMapping: THREE.NoToneMapping}} dpr={1}>
        <RenderGate />
        <SheetCam pos={[0, 1.08, camZ]} target={[0, 0.90, 0]} fov={fov} />
        <color attach="background" args={['#24364A']} />
        <StageLights />
        <MindStage width={13} />
        {/* Warm golden aura behind Future Self */}
        <pointLight position={[-0.75, 1.35, -0.55]} intensity={1.8} color="#FFD478" distance={3.0} />
        {lineup.map((item) => (
          <MindPerson
            key={item.role}
            role={item.role}
            spec={MIND_CAST[item.role]}
            face={item.face}
            position={[item.x, 0, 0]}
            rotY={item.rotY}
            armL={item.armL}
            armR={item.armR}
            legs={item.legs || 'stand'}
            lean={item.lean || 0}
            propR={item.propR}
          />
        ))}
      </ThreeCanvas>
      <Banner
        title="WELLNESS · FUTURE SELF · MANIFESTATION — THREE.JS 360° CAST LINEUP"
        subtitle="True-Ricks Three.js + Remotion · 7 Distinct Roles (0 Sameness Conflicts) · Warm Peach-Ivory Ricks Shading · RTX 4050"
      />
      <div style={{position: 'absolute', bottom: 0, left: 0, right: 0, height: 78, background: 'rgba(18,20,30,0.93)', borderTop: '2px solid #4A6284'}}>
        {lineup.map((item) => {
          const px = (0.5 + item.x / (2 * halfW)) * 1920;
          const sp = MIND_CAST[item.role];
          return (
            <div key={item.role} style={{position: 'absolute', left: px - 122, top: 12, width: 244, textAlign: 'center', fontFamily: 'Arial, sans-serif'}}>
              <div style={{fontWeight: 800, fontSize: 18, color: '#FFF3D6'}}>{sp.label}</div>
              <div style={{fontSize: 13, color: '#B6C8E2', marginTop: 3}}>{sp.sub}</div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ SHEET 2: 8 Key Story Expressions (2x4 Grid)
export const MindExpressions = () => {
  const topRow = [
    {role: 'hero',        face: 'spiral',   label: '1. Hero — 2 AM Spiral',    armL: 'hips',   armR: 'chin'},
    {role: 'hero',        face: 'relieved', label: '2. Hero — Relieved',       armL: 'hips',   armR: 'wave'},
    {role: 'hero_f',      face: 'manifest', label: '3. Hero F — Manifest',     armL: 'hips',   armR: 'wave'},
    {role: 'future_self', face: 'knowing',  label: '4. Future Self — Knowing', armL: 'behind', armR: 'chin'},
  ];
  const botRow = [
    {role: 'doubter',    face: 'mock',    label: '5. Doubter — Mock Laugh', armL: 'hips',   armR: 'show'},
    {role: 'rage_brain', face: 'gritted', label: '6. Rage Brain — Gritted', armL: 'fist',   armR: 'fist'},
    {role: 'boss',       face: 'stern',   label: '7. Boss — Stern',         armL: 'behind', armR: 'show'},
    {role: 'bouncer',    face: 'deadpan', label: '8. Bouncer — Deadpan',    armL: 'hips',   armR: 'hips'},
  ];
  const xs = [-1.42, -0.47, 0.47, 1.42];
  const camZ = 5.05, fov = 32;
  const halfW = camZ * Math.tan(THREE.MathUtils.degToRad(fov / 2)) * (1920 / 1080);

  return (
    <AbsoluteFill style={{background: '#141B30'}}>
      <ThreeCanvas width={1920} height={1080} shadows gl={{antialias: true, preserveDrawingBuffer: true, toneMapping: THREE.NoToneMapping}} dpr={1}>
        <RenderGate />
        <SheetCam pos={[0, 1.56, camZ]} target={[0, 1.46, 0]} fov={fov} />
        <color attach="background" args={['#182542']} />
        <StageLights night />
        <MindStage night width={12} />
        <mesh position={[0, 0.56, -0.35]} receiveShadow>
          <boxGeometry args={[5.4, 1.12, 0.85]} />
          <meshStandardMaterial color="#27365A" roughness={0.82} />
        </mesh>
        {topRow.map((it, i) => (
          <MindPerson key={it.label} role={it.role} spec={MIND_CAST[it.role]} face={it.face}
            position={[xs[i], 1.12, -0.32]} armL={it.armL} armR={it.armR} />
        ))}
        {botRow.map((it, i) => (
          <MindPerson key={it.label} role={it.role} spec={MIND_CAST[it.role]} face={it.face}
            position={[xs[i], 0.0, 0.25]} armL={it.armL} armR={it.armR} />
        ))}
      </ThreeCanvas>
      <Banner
        title="THREE.JS CLOSE-UP EXPRESSION SHEET (8 CORE EMOTIONAL BEATS)"
        subtitle="Warm Peach-Ivory Ricks Shading · Visible Rage Vein · Thin Glasses · High Bun · Thick #2D1E28 Plum Ink"
      />
      {topRow.map((it, i) => {
        const px = (0.5 + xs[i] / (2 * halfW * 1.07)) * 1920;
        return <div key={it.label} style={{position: 'absolute', left: px - 135, top: 506, width: 270, textAlign: 'center', background: 'rgba(16,20,34,0.90)', borderRadius: 8, padding: '5px 8px', fontFamily: 'Arial', fontWeight: 700, fontSize: 17, color: '#FFF3D6'}}>{it.label}</div>;
      })}
      {botRow.map((it, i) => {
        const px = (0.5 + xs[i] / (2 * halfW * 0.95)) * 1920;
        return <div key={it.label} style={{position: 'absolute', left: px - 135, bottom: 16, width: 270, textAlign: 'center', background: 'rgba(16,20,34,0.90)', borderRadius: 8, padding: '5px 8px', fontFamily: 'Arial', fontWeight: 700, fontSize: 17, color: '#FFF3D6'}}>{it.label}</div>;
      })}
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ SHEET 3: Mandatory 360° Turnaround Audit
export const MindTurnaround = () => {
  const angles = [0, 42, 90, 180];
  const xs = [-1.46, -0.49, 0.49, 1.46];
  return (
    <AbsoluteFill style={{background: '#1C2434'}}>
      <ThreeCanvas width={1920} height={1080} shadows gl={{antialias: true, preserveDrawingBuffer: true, toneMapping: THREE.NoToneMapping}} dpr={1}>
        <RenderGate />
        <SheetCam pos={[0, 1.56, 5.15]} target={[0, 1.46, 0]} fov={32} />
        <color attach="background" args={['#24364A']} />
        <StageLights />
        <MindStage width={12} />
        <mesh position={[0, 0.56, -0.35]} receiveShadow>
          <boxGeometry args={[5.6, 1.12, 0.85]} />
          <meshStandardMaterial color="#344E63" roughness={0.82} />
        </mesh>
        {angles.map((ang, i) => (
          <MindPerson key={'hero_' + ang} role="hero" spec={MIND_CAST.hero} face="spiral"
            position={[xs[i], 1.12, -0.32]} rotY={ang} armL="hips" armR="down" />
        ))}
        {angles.map((ang, i) => (
          <MindPerson key={'fut_' + ang} role="future_self" spec={MIND_CAST.future_self} face="knowing"
            position={[xs[i], 0.0, 0.25]} rotY={ang} armL="behind" armR="down" />
        ))}
      </ThreeCanvas>
      <Banner
        title="360° THREE.JS TURNAROUND AUDIT — HERO (TOP) & FUTURE SELF (BOTTOM)"
        subtitle="FRONT (0°) · 3/4 VIEW (42°) · SIDE PROFILE (90°) · BACK VIEW (180°) — Zero Hair Gaps & Seamless 360° Hoodie/Overcoat"
      />
      <div style={{position: 'absolute', bottom: 16, left: 0, right: 0, display: 'flex', justifyContent: 'space-around', padding: '0 220px', fontFamily: 'Arial', fontWeight: 700, fontSize: 19, color: '#FFF3D6'}}>
        {['FRONT (0°)', '3/4 VIEW (42°)', 'SIDE PROFILE (90°)', 'BACK VIEW (180°)'].map((t) => (
          <div key={t} style={{background: 'rgba(16,20,34,0.90)', padding: '6px 18px', borderRadius: 8}}>{t}</div>
        ))}
      </div>
    </AbsoluteFill>
  );
};
