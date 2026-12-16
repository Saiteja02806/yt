// @ts-nocheck
/**
 * REEL #3 — "Why Daydreamers Get Fewer Offers" (Track 1: Pure Fact · 9:16 1080x1920 @ 30fps)
 * Script v7 (~34s, 120 words) — 11 tight, dynamic 3/4 RicksClips shots:
 *   - Stars Hero F (Lavender Knit · High Bun) + Boss (Hiring Manager) + Hero (Co-demonstrator)
 *   - Uses fixed MindCastKit.tsx (zero hands merging into heads/bodies!)
 *   - 3 visual worlds: Twilight Dreamer Loft, Organic Brain Energy Cutaway, Sunrise Action Studio
 *   - Custom 3D props: Fluffy Daydream Cloud, Golden Trophy, Job Offer Envelope, Brick Obstacle Wall +
 *     Curved Green Plan Arrow, and animated Blood Pressure / Energy Battery Meter.
 */
import * as THREE from 'three';
import React, {useMemo, useRef, useState, useLayoutEffect} from 'react';
import {
  AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig,
  continueRender, delayRender,
} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useFrame, useThree} from '@react-three/fiber';
import {EffectComposer, Bloom} from '@react-three/postprocessing';
import {setRicksLight, RicksInked, ricksToonMat, PLUM_HEX} from './RicksThreeKit';
import {
  makeCinderblockTex, makeWoodPlankTex,
  SunbeamWedge, DustMotes, StarSparkle,
  ImpactBurstLines, NeonSign3D,
} from './RicksSetVFX';
import {MindPerson, MIND_CAST, ClipboardProp} from './MindCastKit';
import TIMING from './reel03_timing.json';

// ------------------------------------------------------------------ Helpers
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const smooth = (t, a, b) => {
  const x = clamp01((t - a) / Math.max(0.0001, b - a));
  return x * x * (3 - 2 * x);
};
const lerp = (a, b, k) => a + (b - a) * k;
const lerp3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];

const _texCache = {};
const makePanelTex = (key, w, h, drawFn) => {
  if (_texCache[key]) return _texCache[key];
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  drawFn(cv.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  t.needsUpdate = true;
  _texCache[key] = t;
  return t;
};

const MBox = ({size, color, outline = 0.011, mat, ...p}) => {
  const g = useMemo(() => new THREE.BoxGeometry(...size), [size.join()]);
  const m = useMemo(() => mat || ricksToonMat(color), [color, mat]);
  return <RicksInked geo={g} mat={m} outline={outline} {...p} />;
};
const MCyl = ({args, color, outline = 0.010, mat, ...p}) => {
  const g = useMemo(() => new THREE.CylinderGeometry(...args), [args.join()]);
  const m = useMemo(() => mat || ricksToonMat(color), [color, mat]);
  return <RicksInked geo={g} mat={m} outline={outline} {...p} />;
};

// ------------------------------------------------------------------ 1. CUSTOM 3D PROPS FOR REEL #3
const makeOfferEnvelopeTex = () => makePanelTex('r3_offer_env', 384, 256, (c, W, H) => {
  c.fillStyle = '#FFF7DE'; c.fillRect(0, 0, W, H);
  c.strokeStyle = PLUM_HEX; c.lineWidth = 14; c.strokeRect(7, 7, W - 14, H - 14);
  // Golden envelope flap V
  c.fillStyle = '#FFE48E';
  c.beginPath(); c.moveTo(12, 12); c.lineTo(W / 2, 118); c.lineTo(W - 12, 12); c.closePath(); c.fill();
  c.strokeStyle = PLUM_HEX; c.lineWidth = 10; c.stroke();
  // Emerald wax seal + bold label
  c.fillStyle = '#18C89E';
  c.beginPath(); c.arc(W / 2, 116, 28, 0, Math.PI * 2); c.fill();
  c.strokeStyle = PLUM_HEX; c.lineWidth = 7; c.stroke();
  c.fillStyle = '#FFFFFF'; c.font = 'bold 30px Arial'; c.textAlign = 'center'; c.fillText('✓', W / 2, 126);
  c.fillStyle = '#142034'; c.font = 'bold 42px Arial';
  c.fillText('JOB OFFER', W / 2, 214);
});

const JobOfferEnvelope3D = ({position = [0, 0, 0], rotation = [0, 0, 0], scale = 1}) => {
  const tex = useMemo(() => makeOfferEnvelopeTex(), []);
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <MBox size={[0.52, 0.35, 0.026]} color="#FFF7DE" outline={0.010} />
      <mesh position={[0, 0, 0.016]}>
        <planeGeometry args={[0.49, 0.32]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
    </group>
  );
};

/** Gleaming Sculpted Cartoon Golden Trophy */
const GoldenTrophy3D = ({position = [0, 0, 0], scale = 1, rotY = 0}) => {
  const goldMat = useMemo(() => ricksToonMat('#FFD446', {tint: 0.44, shadowLo: 0.76, rim: '#FFF6B8'}), []);
  const baseMat = useMemo(() => ricksToonMat('#463228', {tint: 0.35, shadowLo: 0.78}), []);
  const handleGeo = useMemo(() => new THREE.TorusGeometry(0.11, 0.022, 10, 20, Math.PI), []);
  return (
    <group position={position} scale={scale} rotation={[0, rotY, 0]}>
      <MBox size={[0.28, 0.09, 0.22]} mat={baseMat} outline={0.010} position={[0, 0.045, 0]} />
      <MCyl args={[0.045, 0.085, 0.14, 16]} mat={goldMat} outline={0.009} position={[0, 0.15, 0]} />
      <MCyl args={[0.19, 0.11, 0.28, 22]} mat={goldMat} outline={0.012} position={[0, 0.34, 0]} />
      {/* Left & Right Trophy Handles */}
      <mesh geometry={handleGeo} material={goldMat} position={[-0.17, 0.36, 0]} rotation={[0, 0, Math.PI / 2]} />
      <mesh geometry={handleGeo} material={goldMat} position={[0.17, 0.36, 0]} rotation={[0, 0, -Math.PI / 2]} />
    </group>
  );
};

/** Fluffy 3D Cartoon Daydream Thought Cloud with trailing thought bubbles */
const DaydreamCloud3D = ({position = [0, 1.85, -0.05], scale = 1, showTrophy = true, t = 0}) => {
  const mat = useMemo(() => ricksToonMat('#FAF6FF', {tint: 0.25, shadowLo: 0.86, rim: '#FFFFFF'}), []);
  const puffs = [
    [0, 0.06, 0, 0.30],
    [-0.26, 0.00, 0.02, 0.22],
    [0.26, 0.00, 0.02, 0.22],
    [-0.14, 0.18, -0.02, 0.20],
    [0.14, 0.18, -0.02, 0.20],
  ];
  return (
    <group position={[position[0], position[1] + Math.sin(t * 2.4) * 0.025, position[2]]} scale={scale}>
      {puffs.map(([x, y, z, r], i) => (
        <mesh key={i} position={[x, y, z]} material={mat}>
          <sphereGeometry args={[r, 20, 16]} />
        </mesh>
      ))}
      {/* Trailing small thought bubbles */}
      <mesh position={[-0.14, -0.28, 0.04]} material={mat}><sphereGeometry args={[0.075, 14, 12]} /></mesh>
      <mesh position={[-0.22, -0.42, 0.04]} material={mat}><sphereGeometry args={[0.048, 12, 10]} /></mesh>
      {showTrophy && <GoldenTrophy3D position={[0, -0.14, 0.24]} scale={0.78} rotY={Math.sin(t * 1.8) * 0.25} />}
    </group>
  );
};

/** Chunky 3D Red-Brick OBSTACLE Wall + Glowing Curved Green Bypass Plan Arrow */
const ObstacleAndPlan3D = ({position = [0, 0, 0], showPlan = false, planK = 0}) => {
  const wallTex = useMemo(() => makeCinderblockTex('#C94A42', '#6E221E', [3.0, 2.2]), []);
  const arrowCurve = useMemo(() => new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.62, 0.26, 0.16),
    new THREE.Vector3(-0.34, 0.92, 0.18),
    new THREE.Vector3(0.02, 1.18, 0.18),
    new THREE.Vector3(0.38, 0.92, 0.18),
    new THREE.Vector3(0.58, 0.42, 0.16),
  ]), []);
  const arrowGeo = useMemo(() => new THREE.TubeGeometry(arrowCurve, 32, 0.052, 12, false), [arrowCurve]);
  const tipMat = useMemo(() => ricksToonMat('#2CF0B8', {tint: 0.35, shadowLo: 0.80}), []);
  return (
    <group position={position}>
      {/* Solid 3D Brick Obstacle Wall */}
      <mesh position={[0, 0.42, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.74, 0.84, 0.24]} />
        <meshStandardMaterial map={wallTex.map} bumpMap={wallTex.bumpMap} bumpScale={0.03} roughness={0.78} />
      </mesh>
      <MBox size={[0.78, 0.08, 0.28]} color="#A83832" outline={0.009} position={[0, 0.86, 0]} />
      <NeonSign3D position={[0, 0.42, 0.15]} size={[0.64, 0.22]} text="OBSTACLE" border="#FF5266" textCol="#FFD6DC" bg="#240D14" />

      {/* Sleek Curved Green Bypass Arrow arcing right over the obstacle wall! */}
      {showPlan && (
        <group scale={[1, Math.max(0.05, planK), 1]}>
          <mesh geometry={arrowGeo}>
            <meshBasicMaterial color="#38F2C0" toneMapped={false} />
          </mesh>
          {/* Arrowhead pointing down-right past the wall */}
          <mesh position={[0.60, 0.36, 0.16]} rotation={[0, 0, -2.55]} material={tipMat}>
            <coneGeometry args={[0.13, 0.24, 16]} />
          </mesh>
          <StarSparkle position={[0.02, 1.24, 0.22]} scale={0.34} />
        </group>
      )}
    </group>
  );
};

/** Sculpted Side-Profile Cartoon 3D Brain + Animated Energy/Blood-Pressure Meter (NO mechanical gears!) */
const BrainEnergyCutaway3D = ({position = [0, 1.32, 0], energy = 1.0, activeMode = false, wonMode = false, pulse = 0}) => {
  const geos = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.56, -0.04);
    s.bezierCurveTo(-0.58, 0.26, -0.34, 0.48, 0.04, 0.48);
    s.bezierCurveTo(0.42, 0.48, 0.62, 0.26, 0.58, -0.04);
    s.bezierCurveTo(0.56, -0.24, 0.36, -0.30, 0.16, -0.24);
    s.bezierCurveTo(0.02, -0.22, -0.14, -0.26, -0.34, -0.24);
    s.bezierCurveTo(-0.48, -0.22, -0.56, -0.14, -0.56, -0.04);
    const cortex = new THREE.ExtrudeGeometry(s, {
      depth: 0.16, bevelEnabled: true, bevelThickness: 0.14, bevelSize: 0.09, bevelSegments: 7, curveSegments: 28,
    });
    cortex.center();
    const cereb = new THREE.SphereGeometry(0.19, 22, 16);
    cereb.scale(1.18, 0.78, 0.90);
    const stem = new THREE.CylinderGeometry(0.075, 0.095, 0.36, 16);
    const mkFold = (pts) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), 24, 0.020, 8, false);
    const folds = [
      mkFold([[-0.38, 0.20, 0.21], [-0.18, 0.32, 0.22], [0.02, 0.22, 0.22], [0.24, 0.30, 0.21], [0.42, 0.18, 0.20]]),
      mkFold([[-0.42, 0.02, 0.22], [-0.22, 0.08, 0.23], [-0.04, -0.02, 0.23], [0.18, 0.06, 0.22], [0.42, -0.02, 0.21]]),
      mkFold([[-0.18, -0.12, 0.22], [0.02, -0.16, 0.22], [0.22, -0.10, 0.21]]),
      mkFold([[-0.06, 0.34, 0.21], [-0.04, 0.14, 0.23], [0.06, -0.06, 0.23]]),
    ];
    const hs = new THREE.Shape();
    hs.moveTo(-0.72, -0.58);
    hs.bezierCurveTo(-0.78, -0.30, -0.82, -0.18, -0.90, -0.08);
    hs.bezierCurveTo(-0.82, 0.02, -0.78, 0.18, -0.76, 0.38);
    hs.bezierCurveTo(-0.70, 0.72, -0.25, 0.86, 0.18, 0.82);
    hs.bezierCurveTo(0.66, 0.76, 0.88, 0.42, 0.82, -0.06);
    hs.bezierCurveTo(0.76, -0.38, 0.48, -0.56, 0.36, -0.88);
    hs.lineTo(-0.34, -0.88);
    hs.bezierCurveTo(-0.40, -0.68, -0.66, -0.66, -0.72, -0.58);
    const headSil = new THREE.ExtrudeGeometry(hs, {depth: 0.08, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 4});
    headSil.center();
    return {cortex, cereb, stem, folds, headSil};
  }, []);

  const brainMat = useMemo(() => ricksToonMat(energy < 0.45 ? '#C88EA0' : '#F49CB0', {tint: 0.40, shadowLo: 0.78, rim: '#FFD8E2'}), [energy < 0.45]);
  const cerebMat = useMemo(() => ricksToonMat(energy < 0.45 ? '#B4788C' : '#E4869C', {tint: 0.38, shadowLo: 0.78}), [energy < 0.45]);
  const foldMat = useMemo(() => ricksToonMat('#9E4E68', {tint: 0.35, shadowLo: 0.80}), []);

  const barH = Math.max(0.08, 0.86 * clamp01(energy));
  const barCol = activeMode ? '#38F2C0' : energy < 0.45 ? '#5894E8' : '#FFD446';

  return (
    <group position={position}>
      {/* Side-profile Brain slightly left-of-center, sleek Energy Bar cleanly on the right! */}
      <group position={[-0.22, 0, 0]} scale={0.84}>
        <mesh geometry={geos.headSil} position={[-0.04, -0.02, -0.32]}>
          <meshStandardMaterial color="#34466E" transparent opacity={0.40} roughness={0.85} depthWrite={false} />
        </mesh>
        <RicksInked geo={geos.stem} mat={cerebMat} outline={0.014} position={[0.08, -0.44, -0.04]} rotation={[0, 0, 0.22]} />
        <RicksInked geo={geos.cereb} mat={cerebMat} outline={0.015} position={[0.32, -0.28, -0.02]} />
        <RicksInked geo={geos.cortex} mat={brainMat} outline={0.020} position={[0, 0.08, 0]} />
        {geos.folds.map((f, i) => <mesh key={i} geometry={f} material={foldMat} />)}

        {/* Inner visual state: Golden Trophy when "already won", or crisp compact glowing energy core in Action Mode! */}
        {wonMode && <GoldenTrophy3D position={[0.0, -0.10, 0.26]} scale={0.68} />}
        {activeMode && (
          <>
            <mesh position={[0, 0.08, 0.26]} scale={0.11 + 0.025 * pulse}>
              <sphereGeometry args={[1, 18, 14]} />
              <meshBasicMaterial color="#38F2C0" toneMapped={false} />
            </mesh>
            <mesh position={[0, 0.08, 0.24]} scale={0.26 + 0.06 * pulse}>
              <ringGeometry args={[0.80, 1.0, 32]} />
              <meshBasicMaterial color="#FFE46B" transparent opacity={0.78} side={THREE.DoubleSide} toneMapped={false} />
            </mesh>
          </>
        )}
      </group>

      {/* Clean Vertical Energy / Blood Pressure Bar on right side */}
      <group position={[0.58, -0.04, 0.05]}>
        <MBox size={[0.26, 0.96, 0.14]} color="#162038" outline={0.010} position={[0, 0.04, 0]} />
        <MBox size={[0.14, 0.07, 0.10]} color="#8FA2C8" outline={0.008} position={[0, 0.56, 0]} />
        <mesh position={[0, -0.40 + barH * 0.5, 0.08]}>
          <boxGeometry args={[0.19, barH, 0.04]} />
          <meshBasicMaterial color={barCol} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
};

/** Reusable Crisp 3D Room Corner Backdrop (Twilight Loft / Daylight / Sunrise Action Studio!) */
const RicksRoomCorner = ({wallHex = '#382C56', groutHex = '#201836', floorHex = '#52382C', sun = false, night = true}) => {
  const wall = useMemo(() => makeCinderblockTex(wallHex, groutHex, [4.5, 3.2]), [wallHex, groutHex]);
  const floor = useMemo(() => makeWoodPlankTex(floorHex, '#382012', [4.5, 4.5], 7), [floorHex]);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[12, 12]} />
        <meshStandardMaterial map={floor.map} bumpMap={floor.bumpMap} bumpScale={0.02} roughness={0.65} />
      </mesh>
      <mesh position={[0, 2.8, -2.2]} receiveShadow>
        <planeGeometry args={[10, 6.2]} />
        <meshStandardMaterial map={wall.map} bumpMap={wall.bumpMap} bumpScale={0.035} roughness={0.78} />
      </mesh>
      <mesh position={[-2.2, 2.8, 0.8]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[8, 6.2]} />
        <meshStandardMaterial map={wall.map} bumpMap={wall.bumpMap} bumpScale={0.035} roughness={0.80} />
      </mesh>
      <mesh position={[2.6, 2.8, 0.8]} rotation={[0, -Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[8, 6.2]} />
        <meshStandardMaterial map={wall.map} bumpMap={wall.bumpMap} bumpScale={0.035} roughness={0.80} />
      </mesh>
      <MBox size={[10, 0.65, 0.10]} color={night ? '#221C38' : '#EFE8D8'} outline={0.008} position={[0, 0.32, -2.15]} />
      <MBox size={[0.10, 0.65, 8]} color={night ? '#221C38' : '#EFE8D8'} outline={0.008} position={[-2.15, 0.32, 0.8]} />
      {sun && <SunbeamWedge position={[-0.25, 1.95, -2.02]} rotation={[0, 0, -0.28]} size={[5.8, 1.45]} color="#FFE85A" opacity={0.34} />}
    </group>
  );
};

// Mandatory ANGLE D3D11 Shader Sync Gate (0 black frames across all 11 shots!)
const ShotSyncGate = ({shotId}) => {
  const [h] = useState(() => delayRender(`r3_shot_${shotId}`));
  const {gl, scene, camera} = useThree();
  const n = useRef(0);
  const done = useRef(false);
  useFrame(() => {
    if (done.current) return;
    n.current += 1;
    if (n.current === 2) {
      gl.compile(scene, camera);
      const ctx = gl.getContext();
      for (const p of (gl.info.programs || [])) {
        if (p.program) ctx.getProgramParameter(p.program, ctx.LINK_STATUS);
      }
      gl.render(scene, camera);
    }
    if (n.current >= 4) {
      done.current = true;
      continueRender(h);
    }
  });
  return null;
};

const ShotCam = ({pos, target, fov, shake = 0, t = 0}) => {
  const {camera} = useThree();
  useLayoutEffect(() => {
    const sx = shake ? Math.sin(t * 72) * 0.024 * shake : 0;
    const sy = shake ? Math.cos(t * 89) * 0.020 * shake : 0;
    camera.position.set(pos[0] + sx, pos[1] + sy, pos[2]);
    camera.fov = fov;
    camera.near = 0.05;
    camera.far = 80;
    camera.lookAt(target[0], target[1], target[2]);
    camera.updateProjectionMatrix();
  }, [pos[0], pos[1], pos[2], target[0], target[1], target[2], fov, shake, t]);
  return null;
};

// ------------------------------------------------------------------ 11 SHOTS (REEL #3: WHY DAYDREAMERS GET FEWER OFFERS)
const S = TIMING.shots;

const TwilightLights = () => (
  <>
    <color attach="background" args={['#221A3A']} />
    <ambientLight intensity={0.50} color="#9E92D8" />
    <directionalLight position={[-2.8, 4.8, 3.2]} intensity={1.55} color="#FFD898" castShadow />
  </>
);

const SunriseLights = () => (
  <>
    <color attach="background" args={['#D6964A']} />
    <ambientLight intensity={0.58} color="#FFE4B4" />
    <hemisphereLight args={['#FFF4D2', '#6A4222', 0.90]} />
    <directionalLight position={[-3.5, 4.8, 3.0]} intensity={1.82} color="#FFE084" castShadow />
  </>
);

const ShotScene = ({t}) => {
  // All canvas badge textures hoisted cleanly at top (zero conditional hooks!)
  const brainWonTex = useMemo(() => makePanelTex('r3_brain_won', 540, 150, (c, W, H) => {
    c.fillStyle = '#241C10'; c.fillRect(0, 0, W, H);
    c.strokeStyle = '#FFE066'; c.lineWidth = 8; c.strokeRect(8, 8, W - 16, H - 16);
    c.fillStyle = '#FFE878'; c.font = 'bold 34px Arial'; c.textAlign = 'center';
    c.fillText('BRAIN: "ALREADY WON!"', W / 2, 68);
    c.fillStyle = '#FFF0B8'; c.font = 'bold 22px Arial';
    c.fillText('DAYDREAM FEELS LIKE VICTORY', W / 2, 114);
  }), []);

  const brainLowTex = useMemo(() => makePanelTex('r3_brain_low', 540, 150, (c, W, H) => {
    c.fillStyle = '#121B30'; c.fillRect(0, 0, W, H);
    c.strokeStyle = '#5CA0F0'; c.lineWidth = 8; c.strokeRect(8, 8, W - 16, H - 16);
    c.fillStyle = '#8CC2FF'; c.font = 'bold 34px Arial'; c.textAlign = 'center';
    c.fillText('ENERGY: POWERING DOWN', W / 2, 68);
    c.fillStyle = '#FFD0D6'; c.font = 'bold 22px Arial';
    c.fillText('BLOOD PRESSURE DROPS ▼', W / 2, 114);
  }), []);

  const brainGoTex = useMemo(() => makePanelTex('r3_brain_go', 540, 150, (c, W, H) => {
    c.fillStyle = '#0F2620'; c.fillRect(0, 0, W, H);
    c.strokeStyle = '#38F2C0'; c.lineWidth = 8; c.strokeRect(8, 8, W - 16, H - 16);
    c.fillStyle = '#52FFD0'; c.font = 'bold 34px Arial'; c.textAlign = 'center';
    c.fillText('ACTION MODE: ON ▲', W / 2, 68);
    c.fillStyle = '#FFE878'; c.font = 'bold 22px Arial';
    c.fillText('UNSOLVED PROBLEM = DRIVE', W / 2, 114);
  }), []);

  // ========================== S01: "Daydreaming about your dream job actually makes you less likely to get it."
  if (t < S.s01_end) {
    setRicksLight({dir: [-0.45, 0.72, 0.55], key: '#FFE098', keyI: 1.15, amb: '#7A6CB8', ambI: 0.48});
    const k = smooth(t, 0, S.s01_end);
    const flip = t >= (S.s01_flipAt || 2.0);
    return (
      <>
        <ShotCam pos={lerp3([0.24, 1.34, 2.95], [0.10, 1.36, 2.74], k)} target={[0.0, 1.28, 0.0]} fov={46} />
        <TwilightLights />
        <RicksRoomCorner wallHex="#362A56" groutHex="#1F1638" floorHex="#4E382C" night />
        <DustMotes center={[0, 1.5, 0.2]} spread={[2.4, 1.8, 1.4]} count={22} color="#E6D8FF" size={0.011} />
        <MindPerson role="hero_f" spec={MIND_CAST.hero_f} face={flip ? 'spiral' : 'manifest'} position={[-0.14, 0, 0.08]} rotY={16} armL="hips" armR={flip ? 'up' : 'wave'} />
        <DaydreamCloud3D position={[0.16, 1.84, -0.06]} scale={0.95} showTrophy t={t} />
        <NeonSign3D
          position={[0, 2.40, -0.25]}
          size={[1.26, 0.30]}
          text={flip ? '✕ LESS LIKELY' : 'DREAM JOB'}
          border={flip ? '#FF4C62' : '#FFE066'}
          textCol={flip ? '#FF7888' : '#FFE878'}
          bg={flip ? '#240D16' : '#1A1636'}
        />
      </>
    );
  }

  // ========================== S02: "In a real study, the people who pictured success the most got fewer job offers… and lower pay."
  if (t < S.s02_end) {
    setRicksLight({dir: [-0.48, 0.72, 0.54], key: '#FFE288', keyI: 1.15, amb: '#6EB4D8', ambI: 0.46});
    const k = smooth(t, S.s01_end, S.s02_end);
    const pullK = smooth(t, S.s01_end + 1.0, S.s02_end - 0.6);
    return (
      <>
        <ShotCam pos={lerp3([0.22, 1.32, 3.16], [0.06, 1.30, 2.94], k)} target={[0.0, 1.16, 0.04]} fov={46} />
        <color attach="background" args={['#3E7E74']} />
        <ambientLight intensity={0.55} color="#B8E4FF" />
        <hemisphereLight args={['#D8F2FF', '#6A543E', 0.85]} />
        <directionalLight position={[-3.5, 4.8, 3.0]} intensity={1.75} color="#FFE080" castShadow />
        <RicksRoomCorner wallHex="#4C9B8A" groutHex="#286458" floorHex="#A26B3E" sun night={false} />
        {/* Hero F watching dismayed as Boss pulls the golden JOB OFFER envelope away (cleanly ABOVE faces!) */}
        <MindPerson role="hero_f" spec={MIND_CAST.hero_f} face="spiral" position={[-0.38, 0, 0.06]} rotY={26} armL="hips" armR="show" />
        <MindPerson role="boss" spec={MIND_CAST.boss} face="stern" position={[0.40, 0, 0.02]} rotY={-28} armL="hold" armR="hips" propL={<ClipboardProp />} />
        <JobOfferEnvelope3D position={[lerp(-0.10, 0.22, pullK), 1.72, 0.18]} rotation={[0, 0, -0.10 * pullK]} scale={0.82} />
        <NeonSign3D position={[0, 2.28, -0.32]} size={[1.26, 0.28]} text="FEWER OFFERS ▼" border="#FF4C62" textCol="#FF7888" bg="#220E18" />
      </>
    );
  }

  // ========================== S03: "Wait — isn't visualizing your goal supposed to help?"
  if (t < S.s03_end) {
    setRicksLight({dir: [-0.48, 0.72, 0.54], key: '#FFE288', keyI: 1.15, amb: '#6EB4D8', ambI: 0.46});
    const k = smooth(t, S.s02_end, S.s03_end);
    return (
      <>
        <ShotCam pos={lerp3([-0.24, 1.28, 2.52], [-0.08, 1.28, 2.30], k)} target={[0.0, 1.20, 0.04]} fov={45} />
        <TwilightLights />
        <RicksRoomCorner wallHex="#362A56" groutHex="#1F1638" floorHex="#4E382C" night />
        <MindPerson role="hero_f" spec={MIND_CAST.hero_f} face="spiral" position={[0, 0, 0.06]} rotY={-14} armL="hips" armR="up" headTilt={-6} />
        <NeonSign3D position={[0, 2.12, -0.30]} size={[1.18, 0.30]} text="WAIT — WHY?" border="#FFE066" textCol="#FFE878" bg="#1A1636" />
      </>
    );
  }

  // ========================== S04: "Here's the problem. Your brain treats a vivid daydream like you already won."
  if (t < S.s04_end) {
    setRicksLight({dir: [-0.36, 0.72, 0.60], key: '#FFE0B4', keyI: 1.15, amb: '#5482D8', ambI: 0.50});
    const k = smooth(t, S.s03_end, S.s04_end);
    return (
      <>
        <ShotCam pos={lerp3([-0.22, 1.50, 3.86], [0.10, 1.50, 3.60], k)} target={[0, 1.52, 0]} fov={46} />
        <color attach="background" args={['#1A1834']} />
        <ambientLight intensity={0.54} color="#9CA4E8" />
        <directionalLight position={[-2.6, 4.8, 3.8]} intensity={1.65} color="#FFE4B4" />
        <pointLight position={[0, 1.44, 0.9]} color="#FFE066" intensity={2.2} distance={5.2} />
        <BrainEnergyCutaway3D position={[0, 1.32, 0.06]} energy={0.92} wonMode pulse={0.5 + 0.5 * Math.sin(t * 5)} />
        <mesh position={[0, 2.66, -0.10]}>
          <planeGeometry args={[1.44, 0.40]} />
          <meshBasicMaterial map={brainWonTex} toneMapped={false} />
        </mesh>
      </>
    );
  }

  // ========================== S05: "When people fantasized about winning, their blood pressure actually dropped. Their brain felt done — and powered down."
  if (t < S.s05_end) {
    setRicksLight({dir: [-0.36, 0.72, 0.60], key: '#CFE0FF', keyI: 1.05, amb: '#3A589C', ambI: 0.48});
    const k = smooth(t, S.s04_end, S.s05_end);
    const drain = lerp(0.88, 0.16, smooth(t, S.s04_end + 0.3, S.s05_end - 0.5));
    return (
      <>
        <ShotCam pos={lerp3([0.18, 1.50, 3.82], [-0.08, 1.50, 3.58], k)} target={[0, 1.52, 0]} fov={46} />
        <color attach="background" args={['#10182E']} />
        <ambientLight intensity={0.48} color="#7898D8" />
        <directionalLight position={[-2.6, 4.8, 3.8]} intensity={1.45} color="#C8DEFF" />
        <BrainEnergyCutaway3D position={[0, 1.32, 0.06]} energy={drain} />
        <mesh position={[0, 2.66, -0.10]}>
          <planeGeometry args={[1.44, 0.40]} />
          <meshBasicMaterial map={brainLowTex} toneMapped={false} />
        </mesh>
      </>
    );
  }

  // ========================== S06: "So how do you use your imagination the right way? Add one extra step."
  if (t < S.s06_end) {
    setRicksLight({dir: [-0.48, 0.72, 0.54], key: '#FFDC88', keyI: 1.22, amb: '#72C8D8', ambI: 0.48});
    const k = smooth(t, S.s05_end, S.s06_end);
    const isStep = t >= (S.s06_stepAt || (S.s05_end + 1.5));
    return (
      <>
        <ShotCam pos={lerp3([0.24, 1.28, 2.74], [0.10, 1.28, 2.52], k)} target={[0, 1.20, 0]} fov={46} />
        <SunriseLights />
        <RicksRoomCorner wallHex="#E2A458" groutHex="#985E24" floorHex="#98582A" sun night={false} />
        <DustMotes center={[0, 1.4, 0.2]} spread={[2.4, 1.8, 1.4]} count={20} color="#FFF4B0" size={0.011} />
        <MindPerson role="hero_f" spec={MIND_CAST.hero_f} face="calm" position={[-0.14, 0, 0.08]} rotY={16} armL="hips" armR="point" lean={4} />
        <NeonSign3D
          position={[0, 2.14, -0.32]}
          size={[1.22, 0.30]}
          text={isStep ? '+1 EXTRA STEP' : 'THE RIGHT WAY?'}
          border={isStep ? '#38F2C0' : '#FFE066'}
          textCol={isStep ? '#78FFF0' : '#FFE878'}
          bg="#142236"
        />
      </>
    );
  }

  // ========================== S07: "First, picture the win."
  if (t < S.s07_end) {
    setRicksLight({dir: [-0.48, 0.72, 0.54], key: '#FFDC88', keyI: 1.22, amb: '#72C8D8', ambI: 0.48});
    const k = smooth(t, S.s06_end, S.s07_end);
    return (
      <>
        <ShotCam pos={lerp3([-0.20, 1.30, 2.86], [-0.06, 1.30, 2.64], k)} target={[0, 1.22, 0]} fov={46} />
        <SunriseLights />
        <RicksRoomCorner wallHex="#E2A458" groutHex="#985E24" floorHex="#98582A" sun night={false} />
        <MindPerson role="hero_f" spec={MIND_CAST.hero_f} face="manifest" position={[-0.32, 0, 0.06]} rotY={26} armL="hips" armR="show" />
        <group position={[0.22, 1.06 + Math.sin(t * 4) * 0.03, 0.16]}>
          <GoldenTrophy3D scale={1.06} rotY={t * 1.1} />
          <StarSparkle position={[0.20, 0.44, 0.12]} scale={0.32} />
          <StarSparkle position={[-0.20, 0.38, 0.12]} scale={0.26} />
        </group>
        <NeonSign3D position={[0, 2.18, -0.32]} size={[1.12, 0.28]} text="1 · THE WIN" border="#FFE066" textCol="#FFE878" bg="#1C1A12" />
      </>
    );
  }

  // ========================== S08: "Then picture the exact obstacle that could stop you… and decide what you'll do when it hits."
  if (t < S.s08_end) {
    setRicksLight({dir: [-0.48, 0.72, 0.54], key: '#FFDC88', keyI: 1.22, amb: '#72C8D8', ambI: 0.48});
    const k = smooth(t, S.s07_end, S.s08_end);
    const planAt = S.s08_planAt || (S.s07_end + 2.1);
    const showPlan = t >= planAt;
    const planK = smooth(t, planAt, planAt + 0.55);
    return (
      <>
        <ShotCam pos={lerp3([0.16, 1.36, 3.44], [-0.04, 1.38, 3.22], k)} target={[0, 1.22, 0]} fov={46} />
        <SunriseLights />
        <RicksRoomCorner wallHex="#E2A458" groutHex="#985E24" floorHex="#98582A" sun night={false} />
        {/* 3D Brick Obstacle Wall + Glowing Curved Green Bypass Plan Arrow leaping right over it! */}
        <ObstacleAndPlan3D position={[0, 0.42, 0.08]} showPlan={showPlan} planK={planK} />
        <NeonSign3D
          position={[0, 2.28, -0.32]}
          size={[1.30, 0.30]}
          text={showPlan ? '3 · YOUR MOVE' : '2 · THE OBSTACLE'}
          border={showPlan ? '#38F2C0' : '#FF5266'}
          textCol={showPlan ? '#78FFF0' : '#FF8694'}
          bg="#142034"
        />
      </>
    );
  }

  // ========================== S09: "Now your brain sees an unsolved problem — and gives you the energy to move."
  if (t < S.s09_end) {
    setRicksLight({dir: [-0.36, 0.72, 0.60], key: '#FFE4A8', keyI: 1.20, amb: '#38B8A8', ambI: 0.52});
    const k = smooth(t, S.s08_end, S.s09_end);
    const surge = lerp(0.22, 1.0, smooth(t, S.s08_end + 0.2, S.s08_end + 1.5));
    const pulse = 0.5 + 0.5 * Math.sin(t * 10);
    return (
      <>
        <ShotCam pos={lerp3([-0.16, 1.50, 3.84], [0.06, 1.50, 3.54], k)} target={[0, 1.52, 0]} fov={46} />
        <color attach="background" args={['#102628']} />
        <ambientLight intensity={0.56} color="#98F0DC" />
        <directionalLight position={[-2.6, 4.8, 3.8]} intensity={1.70} color="#FFE4B4" />
        <pointLight position={[0, 1.44, 0.9]} color="#38F2C0" intensity={2.8} distance={5.5} />
        <BrainEnergyCutaway3D position={[0, 1.32, 0.06]} energy={surge} activeMode pulse={pulse} />
        <ImpactBurstLines position={[-0.22, 1.36, 0.20]} radius={0.62 + 0.06 * pulse} count={7} color="#FFE46B" />
        <mesh position={[0, 2.66, -0.10]}>
          <planeGeometry args={[1.44, 0.40]} />
          <meshBasicMaterial map={brainGoTex} toneMapped={false} />
        </mesh>
      </>
    );
  }

  // ========================== S10: "Daydreaming doesn't fail because you dreamed too big."
  if (t < S.s10_end) {
    setRicksLight({dir: [-0.45, 0.72, 0.55], key: '#FFE098', keyI: 1.15, amb: '#7A6CB8', ambI: 0.48});
    const k = smooth(t, S.s09_end, S.s10_end);
    return (
      <>
        <ShotCam pos={lerp3([0.20, 1.34, 2.94], [0.08, 1.34, 2.74], k)} target={[0, 1.26, 0]} fov={46} />
        <TwilightLights />
        <RicksRoomCorner wallHex="#362A56" groutHex="#1F1638" floorHex="#4E382C" night />
        <MindPerson role="hero_f" spec={MIND_CAST.hero_f} face="manifest" position={[-0.14, 0, 0.08]} rotY={16} armL="hips" armR="wave" />
        <DaydreamCloud3D position={[0.16, 1.84, -0.06]} scale={1.04} showTrophy t={t} />
        <NeonSign3D position={[0, 2.40, -0.25]} size={[1.18, 0.28]} text="BIG DREAM = GOOD" border="#FFE066" textCol="#FFE878" bg="#1A1636" />
      </>
    );
  }

  // ========================== S11: "It fails because you stopped at the good part." (GOLDEN-HOUR FINALE!)
  setRicksLight({dir: [-0.48, 0.72, 0.54], key: '#FFDC88', keyI: 1.24, amb: '#72C8D8', ambI: 0.48});
  const k = smooth(t, S.s10_end, S.s11_end);
  const handK = smooth(t, S.s10_end + 0.35, S.s11_end - 0.35);
  return (
    <>
      <ShotCam pos={lerp3([0.20, 1.32, 3.16], [0.04, 1.30, 2.94], k)} target={[0, 1.12, 0.04]} fov={46} />
      <SunriseLights />
      <RicksRoomCorner wallHex="#E2A458" groutHex="#985E24" floorHex="#98582A" sun night={false} />
      <DustMotes center={[0, 1.4, 0.2]} spread={[2.6, 1.8, 1.8]} count={26} color="#FFF4B0" size={0.012} />
      {/* Hero F energized receiving crisp golden JOB OFFER envelope cleanly framed ABOVE their hands (zero face overlap!) */}
      <MindPerson role="hero_f" spec={MIND_CAST.hero_f} face="manifest" position={[-0.38, 0, 0.06]} rotY={26} armL="hips" armR="show" />
      <MindPerson role="boss" spec={MIND_CAST.boss} face="stern" position={[0.40, 0, 0.04]} rotY={-26} armL="show" armR="hips" />
      <JobOfferEnvelope3D
        position={[lerp(0.14, -0.06, handK), 1.72 + Math.sin(handK * Math.PI) * 0.08, 0.18]}
        rotation={[0, 0, 0.06 - 0.08 * handK]}
        scale={0.86}
      />
      <StarSparkle position={[lerp(0.14, -0.06, handK) + 0.24, 1.94, 0.24]} scale={0.34 + 0.05 * Math.sin(t * 14)} />
    </>
  );
};

// ------------------------------------------------------------------ CLEAN RICKSCLIPS CAPTIONS
const RicksCaptionOverlay = ({t}) => {
  const active = TIMING.captions.find((c) => t >= c.s - 0.02 && t <= c.e + 0.08);
  if (!active) return null;
  const age = Math.max(0, t - active.s);
  const pop = age < 0.07 ? lerp(0.90, 1.03, age / 0.07) : 1.0;

  return (
    <div style={{
      position: 'absolute', top: '69%', left: '50%',
      transform: `translate(-50%, -50%) scale(${pop.toFixed(3)})`,
      textAlign: 'center', width: '86%', pointerEvents: 'none',
    }}>
      <span style={{
        fontFamily: '"Segoe UI", "Arial Rounded MT Bold", Arial, sans-serif',
        fontWeight: 800,
        fontSize: 52,
        lineHeight: 1.12,
        color: '#FFFFFF',
        WebkitTextStroke: '10px #1A1218',
        paintOrder: 'stroke fill',
        filter: 'drop-shadow(0 5px 10px rgba(0, 0, 0, 0.55))',
      }}>
        {active.text}
      </span>
    </div>
  );
};

const getShotId = (t) => {
  if (t < S.s01_end) return 's01';
  if (t < S.s02_end) return 's02';
  if (t < S.s03_end) return 's03';
  if (t < S.s04_end) return 's04';
  if (t < S.s05_end) return 's05';
  if (t < S.s06_end) return 's06';
  if (t < S.s07_end) return 's07';
  if (t < S.s08_end) return 's08';
  if (t < S.s09_end) return 's09';
  if (t < S.s10_end) return 's10';
  return 's11';
};

export const Reel03DaydreamOffers = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const shotId = getShotId(t);

  return (
    <AbsoluteFill style={{background: '#181430'}}>
      {TIMING.hasAudio && <Audio src={staticFile(TIMING.audioFile)} />}
      <ThreeCanvas
        width={1080}
        height={1920}
        shadows
        gl={{antialias: true, preserveDrawingBuffer: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.04}}
        dpr={1}
      >
        <ShotSyncGate key={shotId} shotId={shotId} />
        <ShotScene t={t} />
        <EffectComposer>
          <Bloom luminanceThreshold={0.95} mipmapBlur intensity={0.34} />
        </EffectComposer>
      </ThreeCanvas>
      <RicksCaptionOverlay t={t} />
    </AbsoluteFill>
  );
};
