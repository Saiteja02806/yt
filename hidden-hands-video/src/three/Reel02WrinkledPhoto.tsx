// @ts-nocheck
/**
 * REEL #2 — "The Wrinkled Photo" (Track 1: Pure Fact · 9:16 1080x1920 @ 30fps)
 * Script v8 (~34s, 119 words) — 12 tight, dynamic 3/4 RicksClips shots:
 *   - Uses fixed MindCastKit.tsx (zero hands merging into heads/bodies!)
 *   - Reads ALL shot boundaries dynamically from reel02_timing.json so real voiceover alignment snaps automatically
 *   - Organic sculpted 3D cartoon Brain Cutaway (NO machines!), custom AGE 70 Polaroid portrait of Hero,
 *     glowing bills, gold coins, 3 AM bedroom phone, and 3D glass savings jars (BEFORE vs AFTER 2x+).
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
  WallClock3D, ImpactBurstLines, NeonSign3D,
} from './RicksSetVFX';
import {MindPerson, MIND_CAST, GlowPhoneProp} from './MindCastKit';
import TIMING from './reel02_timing.json';

// FUTURE YOU = Hero aged (same orange hoodie & tufts, silver hair, glasses) so viewers instantly read 'that is ME, older'
const HERO_OLD = {...MIND_CAST.hero, label: 'Future You (Hero aged)', hair_col: '#C4C9D2', glasses: true};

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

// ------------------------------------------------------------------ 1. CUSTOM CANVAS TEXTURES (AGED 70 POLAROID, BILLS, BADGES)
const makeAgedPolaroidTex = () => makePanelTex('r2_polaroid_70_v9', 512, 620, (c, W, H) => {
  // Warm ivory Polaroid paper frame
  c.fillStyle = '#FAF5E8';
  c.fillRect(0, 0, W, H);
  c.strokeStyle = PLUM_HEX; c.lineWidth = 14;
  c.strokeRect(7, 7, W - 14, H - 14);

  // Soft warm teal studio backdrop inside photo window
  const px = 38, py = 38, pw = W - 76, ph = 420;
  const grad = c.createLinearGradient(px, py, px, py + ph);
  grad.addColorStop(0, '#5FA89E');
  grad.addColorStop(1, '#2E626A');
  c.fillStyle = grad;
  c.fillRect(px, py, pw, ph);
  c.strokeStyle = PLUM_HEX; c.lineWidth = 8;
  c.strokeRect(px, py, pw, ph);

  // Orange hoodie shoulders (matches Hero, so the portrait reads as Hero aged)
  c.fillStyle = '#EC623B';
  c.beginPath();
  c.ellipse(W / 2, py + ph + 30, 140, 110, 0, Math.PI, 0);
  c.fill();
  c.strokeStyle = PLUM_HEX; c.lineWidth = 10; c.stroke();

  // Warm plump Ricks face (aged 70!)
  const cx = W / 2, cy = py + 215;
  c.fillStyle = '#FFF0DC';
  c.beginPath();
  c.ellipse(cx, cy, 132, 122, 0, 0, Math.PI * 2);
  c.fill();
  c.strokeStyle = PLUM_HEX; c.lineWidth = 12; c.stroke();

  // Silver-grey messy hair tufts (aged version of Hero's dark hair!)
  c.fillStyle = '#B8BEC8';
  c.beginPath();
  c.arc(cx, cy - 18, 128, Math.PI * 1.08, Math.PI * 1.92);
  c.lineTo(cx + 115, cy - 52);
  c.quadraticCurveTo(cx + 65, cy - 32, cx + 28, cy - 55);
  c.quadraticCurveTo(cx - 10, cy - 28, cx - 55, cy - 52);
  c.quadraticCurveTo(cx - 95, cy - 34, cx - 122, cy - 48);
  c.closePath();
  c.fill();
  c.strokeStyle = PLUM_HEX; c.lineWidth = 10; c.stroke();
  // Silver highlight streaks
  c.strokeStyle = '#E8ECF2'; c.lineWidth = 7; c.lineCap = 'round';
  c.beginPath(); c.arc(cx, cy - 22, 102, Math.PI * 1.25, Math.PI * 1.72); c.stroke();

  // Gentle forehead wrinkles
  c.strokeStyle = '#B89A88'; c.lineWidth = 4.5;
  c.beginPath(); c.moveTo(cx - 46, cy - 26); c.quadraticCurveTo(cx, cy - 34, cx + 46, cy - 26); c.stroke();
  c.beginPath(); c.moveTo(cx - 32, cy - 14); c.quadraticCurveTo(cx, cy - 20, cx + 32, cy - 14); c.stroke();

  // Warm kind eyes + thin round glasses + crow's feet wrinkles!
  [-1, 1].forEach((sx) => {
    const ex = cx + sx * 44, ey = cy + 12;
    // Kind smiling eyes
    c.fillStyle = PLUM_HEX;
    c.beginPath(); c.ellipse(ex, ey, 11, 14, 0, 0, Math.PI * 2); c.fill();
    // Glasses lens rim
    c.strokeStyle = PLUM_HEX; c.lineWidth = 6.5;
    c.beginPath(); c.arc(ex, ey, 28, 0, Math.PI * 2); c.stroke();
    // Crow's feet laugh wrinkles
    c.strokeStyle = '#B89A88'; c.lineWidth = 4;
    c.beginPath(); c.moveTo(ex + sx * 33, ey - 6); c.lineTo(ex + sx * 48, ey - 14); c.stroke();
    c.beginPath(); c.moveTo(ex + sx * 33, ey + 5); c.lineTo(ex + sx * 48, ey + 11); c.stroke();
    // Cheek laugh folds
    c.beginPath(); c.arc(cx + sx * 64, cy + 54, 18, sx > 0 ? -0.5 : Math.PI - 0.7, sx > 0 ? 0.9 : Math.PI + 0.5); c.stroke();
  });
  // Glasses bridge
  c.strokeStyle = PLUM_HEX; c.lineWidth = 6;
  c.beginPath(); c.moveTo(cx - 16, cy + 12); c.lineTo(cx + 16, cy + 12); c.stroke();

  // Warm knowing smile
  c.strokeStyle = PLUM_HEX; c.lineWidth = 9; c.lineCap = 'round';
  c.beginPath(); c.arc(cx, cy + 44, 34, 0.22 * Math.PI, 0.78 * Math.PI); c.stroke();

  // Handwritten Polaroid footer: "YOU · AGE 70"
  c.fillStyle = PLUM_HEX;
  c.font = 'bold 46px "Segoe UI", Arial, sans-serif';
  c.textAlign = 'center';
  c.fillText('YOU · AGE 70', W / 2, H - 62);
});

const makeBillTex = () => makePanelTex('r2_bill_tex', 256, 320, (c, W, H) => {
  c.fillStyle = '#FFF8F0'; c.fillRect(0, 0, W, H);
  c.strokeStyle = '#E03E52'; c.lineWidth = 10; c.strokeRect(8, 8, W - 16, H - 16);
  c.fillStyle = '#E03E52'; c.fillRect(24, 26, W - 48, 52);
  c.fillStyle = '#FFFFFF'; c.font = 'bold 34px Arial'; c.textAlign = 'center';
  c.fillText('BILL DUE', W / 2, 64);
  c.fillStyle = '#4A3A48';
  [112, 148, 184, 220].forEach((y, i) => {
    c.fillRect(32, y, W - 64 - (i % 2) * 38, 12);
  });
  c.fillStyle = '#D92E42'; c.font = 'bold 42px monospace';
  c.fillText('$$$', W / 2, 286);
});

// ------------------------------------------------------------------ 2. SCULPTED 3D PROPS (COINS, POLAROID, BILL, DUMBBELL, GLASS JARS, SIDE-PROFILE BRAIN)
const makeCoinFaceTex = () => makePanelTex('r2_coin_face', 256, 256, (c, W, H) => {
  c.fillStyle = '#FFD246'; c.fillRect(0, 0, W, H);
  c.strokeStyle = '#C88E14'; c.lineWidth = 14;
  c.beginPath(); c.arc(W / 2, H / 2, 102, 0, Math.PI * 2); c.stroke();
  c.fillStyle = '#FFE882';
  c.beginPath(); c.arc(W / 2, H / 2, 92, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#B87A0A'; c.font = 'bold 124px Arial'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText('$', W / 2, H / 2 + 6);
});

const GoldCoin3D = ({position = [0, 0, 0], rot = [Math.PI / 2, 0, 0], scale = 0.78}) => {
  const geo = useMemo(() => new THREE.CylinderGeometry(0.072, 0.072, 0.020, 22), []);
  const rimMat = useMemo(() => ricksToonMat('#E8A820', {tint: 0.40, shadowLo: 0.76}), []);
  const faceTex = useMemo(() => makeCoinFaceTex(), []);
  const faceMat = useMemo(() => new THREE.MeshBasicMaterial({map: faceTex, toneMapped: false}), [faceTex]);
  return (
    <group position={position} rotation={rot} scale={scale}>
      <RicksInked geo={geo} mat={rimMat} outline={0.007} />
      <mesh position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]} material={faceMat}><circleGeometry args={[0.068, 22]} /></mesh>
      <mesh position={[0, -0.012, 0]} rotation={[Math.PI / 2, 0, 0]} material={faceMat}><circleGeometry args={[0.068, 22]} /></mesh>
    </group>
  );
};

const PolaroidProp3D = ({position = [0, 0, 0], rotation = [0, 0, 0], scale = 1}) => {
  const tex = useMemo(() => makeAgedPolaroidTex(), []);
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <MBox size={[0.52, 0.63, 0.024]} color="#FAF5E8" outline={0.010} />
      <mesh position={[0, 0, 0.015]}>
        <planeGeometry args={[0.49, 0.60]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
    </group>
  );
};

const BillSheet3D = ({position = [0, 0, 0], rotation = [0, 0, 0], scale = 1}) => {
  const tex = useMemo(() => makeBillTex(), []);
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <MBox size={[0.26, 0.32, 0.012]} color="#FFF8F0" outline={0.008} />
      <mesh position={[0, 0, 0.009]}>
        <planeGeometry args={[0.24, 0.30]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
    </group>
  );
};

const Dumbbell3D = ({position = [0, 0, 0], rotation = [0, 0, 0], scale = 1}) => (
  <group position={position} rotation={rotation} scale={scale}>
    <MCyl args={[0.04, 0.04, 0.56, 14]} color="#9EA6B8" outline={0.010} rotation={[0, 0, Math.PI / 2]} />
    <MCyl args={[0.16, 0.16, 0.11, 20]} color="#343B4E" outline={0.012} position={[-0.26, 0, 0]} rotation={[0, 0, Math.PI / 2]} />
    <MCyl args={[0.16, 0.16, 0.11, 20]} color="#343B4E" outline={0.012} position={[0.26, 0, 0]} rotation={[0, 0, Math.PI / 2]} />
  </group>
);

const SavingsJar3D = ({position = [0, 0, 0], fillFrac = 0.35, label = 'BEFORE', accent = '#7E96BA', coinCount = 8}) => {
  const jarGeo = useMemo(() => new THREE.CylinderGeometry(0.28, 0.30, 0.74, 24), []);
  const rimGeo = useMemo(() => new THREE.CylinderGeometry(0.24, 0.24, 0.09, 22), []);
  const fillH = Math.max(0.08, 0.58 * fillFrac);
  const layers = Math.max(2, Math.round(fillH / 0.062));
  return (
    <group position={position}>
      {/* Layered stacked gold coin discs inside glass jar (reads clearly as coins, not butter!) */}
      {Array.from({length: layers}).map((_, li) => (
        <MCyl
          key={li}
          args={[0.25, 0.25, 0.048, 22]}
          color={li % 2 === 0 ? '#FFD042' : '#EAB226'}
          outline={0.007}
          position={[0, 0.055 + li * 0.056, 0]}
        />
      ))}
      {Array.from({length: Math.min(coinCount, 6)}).map((_, i) => {
        const a = (i / 6) * Math.PI * 2;
        return (
          <GoldCoin3D
            key={i}
            position={[Math.cos(a) * 0.11, 0.05 + layers * 0.056 + (i % 2) * 0.018, Math.sin(a) * 0.11]}
            rot={[0.14 * (i % 2), a, 0.10]}
            scale={0.72}
          />
        );
      })}
      {/* Translucent clean glass jar wall + metallic rim */}
      <mesh geometry={jarGeo} position={[0, 0.40, 0]}>
        <meshStandardMaterial color="#D8F2FF" transparent opacity={0.28} roughness={0.15} metalness={0.1} depthWrite={false} />
      </mesh>
      <RicksInked geo={rimGeo} mat={ricksToonMat('#C4CEDE')} outline={0.009} position={[0, 0.80, 0]} />
      <MCyl args={[0.31, 0.32, 0.05, 24]} color="#52607A" outline={0.008} position={[0, 0.025, 0]} />
      <NeonSign3D position={[0, 1.12, -0.05]} size={[0.74, 0.22]} text={label} border={accent} textCol="#FFFFFF" bg="#121D32" />
    </group>
  );
};

/** Unmistakable SIDE-PROFILE Cartoon 3D Brain inside Human Head Profile — ZERO ambiguity! */
const OrganicBrainCutaway3D = ({position = [0, 1.32, 0], isStranger = false, pulse = 0}) => {
  const geos = useMemo(() => {
    // Classic side-profile cerebral cortex silhouette (facing LEFT: forehead on left, occipital on right!)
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

    // Cerebellum tucked neatly under lower-right back of cortex
    const cereb = new THREE.SphereGeometry(0.19, 22, 16);
    cereb.scale(1.18, 0.78, 0.90);
    // Brainstem angled gently downward
    const stem = new THREE.CylinderGeometry(0.075, 0.095, 0.36, 16);

    // Classic cartoon wavy brain folds (gyri) cleanly across the side surface!
    const mkFold = (pts) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), 24, 0.020, 8, false);
    const folds = [
      mkFold([[-0.38, 0.20, 0.21], [-0.18, 0.32, 0.22], [0.02, 0.22, 0.22], [0.24, 0.30, 0.21], [0.42, 0.18, 0.20]]),
      mkFold([[-0.42, 0.02, 0.22], [-0.22, 0.08, 0.23], [-0.04, -0.02, 0.23], [0.18, 0.06, 0.22], [0.42, -0.02, 0.21]]),
      mkFold([[-0.18, -0.12, 0.22], [0.02, -0.16, 0.22], [0.22, -0.10, 0.21]]),
      mkFold([[-0.06, 0.34, 0.21], [-0.04, 0.14, 0.23], [0.06, -0.06, 0.23]]),
    ];

    // Stylized human side-profile head silhouette behind brain
    const hs = new THREE.Shape();
    hs.moveTo(-0.72, -0.58);
    hs.bezierCurveTo(-0.78, -0.30, -0.82, -0.18, -0.90, -0.08); // nose tip
    hs.bezierCurveTo(-0.82, 0.02, -0.78, 0.18, -0.76, 0.38);     // forehead
    hs.bezierCurveTo(-0.70, 0.72, -0.25, 0.86, 0.18, 0.82);      // crown
    hs.bezierCurveTo(0.66, 0.76, 0.88, 0.42, 0.82, -0.06);       // back of skull
    hs.bezierCurveTo(0.76, -0.38, 0.48, -0.56, 0.36, -0.88);     // back neck
    hs.lineTo(-0.34, -0.88);
    hs.bezierCurveTo(-0.40, -0.68, -0.66, -0.66, -0.72, -0.58);  // chin
    const headSil = new THREE.ExtrudeGeometry(hs, {depth: 0.08, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 4});
    headSil.center();

    return {cortex, cereb, stem, folds, headSil};
  }, []);

  const brainMat = useMemo(() => ricksToonMat('#F49CB0', {tint: 0.40, shadowLo: 0.78, rim: '#FFD8E2'}), []);
  const cerebMat = useMemo(() => ricksToonMat('#E4869C', {tint: 0.38, shadowLo: 0.78}), []);
  const foldMat = useMemo(() => ricksToonMat('#BE5E76', {tint: 0.35, shadowLo: 0.80}), []);

  return (
    <group position={position}>
      {/* Clean side-profile Human Head silhouette behind Brain */}
      <mesh geometry={geos.headSil} position={[-0.04, -0.02, -0.32]}>
        <meshStandardMaterial color="#34466E" transparent opacity={0.40} roughness={0.85} depthWrite={false} />
      </mesh>
      {/* Brainstem + Cerebellum + Sculpted Cortex */}
      <RicksInked geo={geos.stem} mat={cerebMat} outline={0.014} position={[0.08, -0.44, -0.04]} rotation={[0, 0, 0.22]} />
      <RicksInked geo={geos.cereb} mat={cerebMat} outline={0.015} position={[0.32, -0.28, -0.02]} />
      <RicksInked geo={geos.cortex} mat={brainMat} outline={0.020} position={[0, 0.08, 0]} />
      {geos.folds.map((f, i) => <mesh key={i} geometry={f} material={foldMat} />)}

      {/* Prefrontal Forehead "ME" Light on FRONT-LEFT of Cortex! */}
      <mesh position={[-0.36, 0.14, 0.24]} scale={isStranger ? 0.12 : 0.16 + 0.03 * pulse}>
        <sphereGeometry args={[1, 20, 16]} />
        <meshBasicMaterial color={isStranger ? '#4E5C78' : '#FFE46B'} toneMapped={false} />
      </mesh>
      {!isStranger && (
        <mesh position={[-0.36, 0.14, 0.23]} scale={0.26 + 0.07 * pulse}>
          <ringGeometry args={[0.80, 1.0, 32]} />
          <meshBasicMaterial color="#FFE46B" transparent opacity={0.62} side={THREE.DoubleSide} toneMapped={false} />
        </mesh>
      )}
    </group>
  );
};

/** Crisp 3D Room Corner Backdrop (Reusable across daylight, night 3 AM, and golden hour!) */
const RicksRoomCorner = ({wallHex = '#5DC28C', groutHex = '#2E7250', floorHex = '#B67944', sun = true, night = false, showClock = true, clockHr = 10, clockMin = 10}) => {
  const wall = useMemo(() => makeCinderblockTex(wallHex, groutHex, [4.5, 3.2]), [wallHex, groutHex]);
  const floor = useMemo(() => makeWoodPlankTex(floorHex, '#482812', [4.5, 4.5], 7), [floorHex]);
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
      <MBox size={[10, 0.65, 0.10]} color={night ? '#222848' : '#EFE8D8'} outline={0.008} position={[0, 0.32, -2.15]} />
      <MBox size={[0.10, 0.65, 8]} color={night ? '#222848' : '#EFE8D8'} outline={0.008} position={[-2.15, 0.32, 0.8]} />
      {sun && (
        <SunbeamWedge position={[-0.25, 1.95, -2.02]} rotation={[0, 0, -0.28]} size={[5.8, 1.45]} color="#FFE85A" opacity={0.34} />
      )}
      {showClock && <WallClock3D position={[-0.78, 2.34, -2.08]} radius={0.26} hour={clockHr} minute={clockMin} rimColor={night ? '#6C84C8' : '#D93832'} />}
    </group>
  );
};

// Mandatory ANGLE D3D11 Shader Sync Gate (0 black frames across all 12 shots!)
const ShotSyncGate = ({shotId}) => {
  const [h] = useState(() => delayRender(`r2_shot_${shotId}`));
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
    const sx = shake ? Math.sin(t * 72) * 0.025 * shake : 0;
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

// ------------------------------------------------------------------ 11 SHOTS (REEL #2 v9: THE WRINKLED PHOTO — PLAIN & CLEAR)
const S = TIMING.shots;

const DayLights = ({bg = '#46946E'}) => (
  <>
    <color attach="background" args={[bg]} />
    <ambientLight intensity={0.55} color="#B8E4FF" />
    <hemisphereLight args={['#D8F2FF', '#6A543E', 0.85]} />
    <directionalLight position={[-3.5, 4.8, 3.0]} intensity={1.75} color="#FFE080" castShadow />
  </>
);

const ShotScene = ({t}) => {
  const scanBadgeTex = useMemo(() => makePanelTex('r2v9_scan_badge', 540, 130, (c, W, H) => {
    c.fillStyle = '#141B2E'; c.fillRect(0, 0, W, H);
    c.strokeStyle = '#9AC0FF'; c.lineWidth = 8; c.strokeRect(8, 8, W - 16, H - 16);
    c.fillStyle = '#D2E2FF'; c.font = 'bold 50px Arial'; c.textAlign = 'center';
    c.fillText('BRAIN SCAN', W / 2, 84);
  }), []);

  // ========================== S01: "Your brain thinks the future you is a total stranger."
  if (t < S.s01_end) {
    setRicksLight({dir: [-0.50, 0.72, 0.52], key: '#FFE288', keyI: 1.15, amb: '#6EB4D8', ambI: 0.46});
    const k = smooth(t, 0, S.s01_end);
    const q = smooth(t, 1.9, 2.3);
    return (
      <>
        <ShotCam pos={lerp3([0.14, 1.32, 3.42], [0.04, 1.30, 3.18], k)} target={[0, 1.18, 0.04]} fov={46} />
        <DayLights bg="#2E6E78" />
        <RicksRoomCorner wallHex="#3E8C88" groutHex="#1E5452" floorHex="#8C5B32" showClock={false} />
        {/* Present Hero, confused, looking at an older version of himself */}
        <MindPerson role="hero" spec={MIND_CAST.hero} face={q > 0.5 ? 'panic' : 'calm'} position={[-0.36, 0, 0.06]} rotY={30} armL="hips" armR="hips" headTilt={-5} />
        {/* FUTURE YOU = Hero aged: same orange hoodie, grey hair, glasses */}
        <MindPerson role="hero_old" spec={HERO_OLD} face="calm" position={[0.36, 0, 0.02]} rotY={-30} armL="hips" armR="wave" lean={5} />
        <NeonSign3D position={[0.42, 1.82, -0.22]} size={[0.64, 0.20]} text="FUTURE YOU" border="#38F2C0" textCol="#E6FFF8" bg="#0D2620" />
        {q > 0.05 && (
          <group scale={q}>
            <NeonSign3D position={[-0.42, 1.82 + 0.02 * Math.sin(t * 6), -0.22]} size={[0.64, 0.20]} text="STRANGER?" border="#FFE066" textCol="#FFE878" bg="#142238" />
          </group>
        )}
      </>
    );
  }

  // ========================== S02: "Brain scans show it. Picture yourself ten years from now, and your brain reacts like it's picturing someone else."
  if (t < S.s02_end) {
    setRicksLight({dir: [-0.36, 0.72, 0.60], key: '#FFE0B4', keyI: 1.15, amb: '#5482D8', ambI: 0.50});
    const k = smooth(t, S.s01_end, S.s02_end);
    const futAt = S.s02_futAt || (S.s01_end + 1.3);   // exact word "Picture yourself..."
    const elseAt = S.s02_elseAt || (S.s01_end + 4.3); // exact word "someone else"
    const futK = smooth(t, futAt, futAt + 0.35);
    const isElse = t >= elseAt;
    const pulse = 0.5 + 0.5 * Math.sin(t * 7);
    return (
      <>
        <ShotCam pos={lerp3([0, 1.50, 3.80], [0, 1.50, 3.60], k)} target={[0, 1.52, 0]} fov={46} />
        <color attach="background" args={['#121A30']} />
        <ambientLight intensity={0.54} color="#8CAEE8" />
        <directionalLight position={[-2.6, 4.8, 3.8]} intensity={1.65} color="#FFE4B4" />
        <mesh position={[0, 2.62, -0.10]}>
          <planeGeometry args={[1.10, 0.265]} />
          <meshBasicMaterial map={scanBadgeTex} toneMapped={false} />
        </mesh>
        {/* LEFT: YOU NOW — "ME" light glowing */}
        <group position={[-0.40, 1.46, 0]} scale={0.42}>
          <OrganicBrainCutaway3D position={[0, 0, 0]} isStranger={false} pulse={pulse} />
        </group>
        <NeonSign3D position={[-0.40, 2.10, 0]} size={[0.74, 0.22]} text="YOU NOW" border="#FFE066" textCol="#FFE878" bg="#1E1A10" />
        {/* RIGHT: FUTURE YOU — "ME" light dark, label flips to SOMEONE ELSE */}
        {futK > 0.01 && (
          <>
            <group position={[0.40, 1.46, 0]} scale={0.42 * futK}>
              <OrganicBrainCutaway3D position={[0, 0, 0]} isStranger pulse={0} />
            </group>
            <NeonSign3D
              position={[0.40, 2.10, 0]}
              size={[0.74, 0.22]}
              text={isElse ? 'SOMEONE ELSE' : 'FUTURE YOU'}
              border="#7AA2E8"
              textCol="#D2E2FF"
              bg="#141B2E"
            />
          </>
        )}
      </>
    );
  }

  // ========================== S03: "And nobody makes sacrifices for a stranger."
  if (t < S.s03_end) {
    setRicksLight({dir: [-0.50, 0.72, 0.52], key: '#FFE288', keyI: 1.15, amb: '#6EB4D8', ambI: 0.46});
    const k = smooth(t, S.s02_end, S.s03_end);
    const pull = smooth(t, S.s02_end + 0.4, S.s02_end + 1.2);
    return (
      <>
        <ShotCam pos={lerp3([0.22, 1.30, 3.00], [0.10, 1.28, 2.80], k)} target={[0, 1.10, 0.04]} fov={46} />
        <DayLights />
        <RicksRoomCorner showClock={false} />
        {/* Future You holds out an empty hand */}
        <MindPerson role="hero_old" spec={HERO_OLD} face="spiral" position={[-0.36, 0, 0.04]} rotY={30} armL="hips" armR="show" lean={6} />
        {/* Hero clutches his coin and turns away */}
        <MindPerson
          role="hero"
          spec={MIND_CAST.hero}
          face="calm"
          position={[0.36, 0, 0.06]}
          rotY={lerp(-30, 35, pull)}
          armL="hold"
          armR="hips"
          propL={<GoldCoin3D position={[0, 0.02, 0.05]} rot={[0.2, 0, 0]} scale={0.95} />}
        />
      </>
    );
  }

  // ========================== S04: "So you skip the gym," (Dumbbell abandoned ON FLOOR with red ✕ while Hero turns & walks away!)
  if (t < S.s04_end) {
    setRicksLight({dir: [-0.52, 0.70, 0.50], key: '#FFE288', keyI: 1.15, amb: '#6EB4D8', ambI: 0.46});
    const k = smooth(t, S.s03_end, S.s04_end);
    return (
      <>
        <ShotCam pos={lerp3([0.24, 1.24, 2.98], [0.12, 1.24, 2.82], k)} target={[0.0, 1.06, 0]} fov={46} />
        <DayLights />
        <RicksRoomCorner showClock={false} />
        {/* Dumbbell resting cleanly ON THE FLOOR (never floating into Hero's hand!) + crisp red ✕ right over it */}
        <group position={[-0.44, 0.12, 0.14]} rotation={[0, 0.35, 0]}>
          <Dumbbell3D scale={0.62} />
          <group position={[0, 0.26, 0.08]}>
            <MBox size={[0.38, 0.055, 0.03]} color="#FF3850" outline={0.008} rotation={[0, 0, Math.PI / 4]} />
            <MBox size={[0.38, 0.055, 0.03]} color="#FF3850" outline={0.008} rotation={[0, 0, -Math.PI / 4]} />
          </group>
        </group>
        {/* Hero cheerfully turning & strolling AWAY from the gym dumbbell! */}
        <MindPerson
          role="hero"
          spec={MIND_CAST.hero}
          face="relieved"
          position={[lerp(0.14, 0.32, k), 0, 0.06]}
          rotY={44}
          armL="hips"
          armR="wave"
          lean={4}
        />
        <NeonSign3D position={[0, 2.08, -0.35]} size={[1.12, 0.28]} text="✕ SKIP GYM" border="#FF4C62" textCol="#FF7888" bg="#1E0E18" />
      </>
    );
  }

  // ========================== S05: "spend your savings,"
  if (t < S.s05_end) {
    setRicksLight({dir: [-0.52, 0.70, 0.50], key: '#FFE288', keyI: 1.15, amb: '#6EB4D8', ambI: 0.46});
    const k = smooth(t, S.s04_end, S.s05_end);
    return (
      <>
        <ShotCam pos={lerp3([-0.28, 1.26, 2.76], [-0.14, 1.28, 2.56], k)} target={[0.0, 1.18, 0]} fov={46} />
        <DayLights />
        <RicksRoomCorner showClock={false} />
        <MindPerson role="hero" spec={MIND_CAST.hero} face="relieved" position={[0, 0, 0.04]} rotY={-16} armL="wave" armR="wave" />
        {[-0.42, -0.16, 0.16, 0.42].map((cx, i) => (
          <GoldCoin3D key={i} position={[cx, 1.36 + ((t * 1.4 + i * 0.25) % 0.55), 0.22]} rot={[Math.PI / 2, 0.2 * Math.sin(t * 3 + i), 0.15]} scale={0.78} />
        ))}
        <NeonSign3D position={[0, 2.14, -0.35]} size={[1.18, 0.28]} text="✕ SPEND SAVINGS" border="#FF4C62" textCol="#FF7888" bg="#1E0E18" />
      </>
    );
  }

  // ========================== S06: "stay up till 3 AM… and leave the mess for future you."
  if (t < S.s06_end) {
    setRicksLight({dir: [-0.40, 0.70, 0.55], key: '#8CB4FF', keyI: 1.05, amb: '#2E447A', ambI: 0.48});
    const k = smooth(t, S.s05_end, S.s06_end);
    const sendStart = S.s06_sendAt || (S.s05_end + 1.5);
    const sendK = smooth(t, sendStart, S.s06_end - 0.15);
    const billShow = smooth(t, sendStart - 0.15, sendStart + 0.15);
    return (
      <>
        <ShotCam pos={lerp3([0.30, 1.32, 3.06], [0.08, 1.28, 2.86], k)} target={[0.0, 1.12, 0.04]} fov={46} />
        <color attach="background" args={['#101830']} />
        <ambientLight intensity={0.44} color="#7696DC" />
        <pointLight position={[-0.25, 1.15, 0.55]} color="#78C2FF" intensity={2.2} distance={3.5} />
        <RicksRoomCorner wallHex="#182648" groutHex="#0C142B" floorHex="#363242" sun={false} night showClock clockHr={3} clockMin={0} />
        <MindPerson role="hero" spec={MIND_CAST.hero} face="spiral" position={[-0.36, 0, 0.08]} rotY={24} armL="hips" armR="hold" propR={<GlowPhoneProp />} />
        {/* Bill pops in cleanly ONLY when "and leave the mess for future you" begins — never covers Hero's face during 3 AM! */}
        {billShow > 0.02 && (
          <BillSheet3D
            position={[lerp(-0.08, 0.32, sendK), 1.22 + Math.sin(sendK * Math.PI) * 0.26, 0.32]}
            rotation={[0, 0, -0.12 + 0.22 * sendK]}
            scale={1.02 * billShow}
          />
        )}
        <MindPerson role="hero_old" spec={HERO_OLD} face="spiral" position={[0.40, 0, -0.02]} rotY={-32} armL="hold" armR="hips" lean={6} />
        <NeonSign3D position={[0.34, 1.84, -0.22]} size={[0.64, 0.20]} text="FUTURE YOU" border="#38F2C0" textCol="#E6FFF8" bg="#0D2620" />
      </>
    );
  }

  // ========================== S07: "So how do you make your brain care? Not willpower. A photo."
  if (t < S.s07_end) {
    setRicksLight({dir: [-0.52, 0.70, 0.50], key: '#FFE288', keyI: 1.15, amb: '#6EB4D8', ambI: 0.46});
    const k = smooth(t, S.s06_end, S.s07_end);
    const photoAt = S.s07_photoAt || (S.s06_end + 2.6);
    const isPhoto = t >= photoAt;
    const isWill = t >= (photoAt - 1.15);
    return (
      <>
        <ShotCam pos={lerp3([0.22, 1.28, 2.86], [0.10, 1.28, 2.66], k)} target={[0.02, 1.22, 0]} fov={46} />
        <DayLights />
        <RicksRoomCorner showClock={false} />
        <MindPerson role="hero" spec={MIND_CAST.hero} face="calm" position={[-0.22, 0, 0.08]} rotY={16} armL="hips" armR="point" lean={4} />
        {isPhoto && (
          <group position={[0.26, 1.46 + Math.sin(t * 4) * 0.025, 0.20]}>
            <PolaroidProp3D rotation={[0, -0.14, 0.05]} scale={0.84} />
            <StarSparkle position={[0.22, 0.28, 0.10]} scale={0.30} />
          </group>
        )}
        <NeonSign3D
          position={[0.0, 2.16, -0.35]}
          size={[1.16, 0.28]}
          text={isPhoto ? '✓ ONE PHOTO' : isWill ? '✕ NOT WILLPOWER' : 'HOW TO CARE?'}
          border={isPhoto ? '#FFE066' : isWill ? '#FF4C62' : '#7AA2E8'}
          textCol={isPhoto ? '#FFE878' : isWill ? '#FF7888' : '#DCE8FF'}
          bg="#142034"
        />
      </>
    );
  }

  // ========================== S08: "In one study, people saw their own face, aged to look seventy."
  if (t < S.s08_end) {
    setRicksLight({dir: [-0.46, 0.72, 0.55], key: '#FFE6A4', keyI: 1.18, amb: '#6EB4D8', ambI: 0.48});
    const k = smooth(t, S.s07_end, S.s08_end);
    return (
      <>
        <ShotCam pos={lerp3([-0.22, 1.32, 2.86], [-0.08, 1.32, 2.62], k)} target={[0.02, 1.24, 0.08]} fov={46} />
        <DayLights bg="#2E766C" />
        <RicksRoomCorner wallHex="#449C8C" groutHex="#205C54" showClock={false} />
        <MindPerson role="hero" spec={MIND_CAST.hero} face={k > 0.45 ? 'calm' : 'panic'} position={[-0.36, 0, 0.02]} rotY={32} armL="hips" armR="show" />
        <PolaroidProp3D position={[0.20, 1.38, 0.22]} rotation={[0.02, -0.14, 0.04]} scale={1.16} />
      </>
    );
  }

  // ========================== S09: "Then they decided how much money to save. They saved more than twice as much as people who saw their normal face."
  if (t < S.s09_end) {
    setRicksLight({dir: [-0.50, 0.72, 0.52], key: '#FFE288', keyI: 1.18, amb: '#6EB4D8', ambI: 0.46});
    const k = smooth(t, S.s08_end, S.s09_end);
    const winAt = S.s09_winAt || (S.s08_end + 3.6);
    const fill1 = lerp(0.12, 0.40, smooth(t, S.s08_end + 0.4, winAt - 0.8));
    const fill2 = lerp(0.12, 0.92, smooth(t, winAt - 0.7, winAt + 0.55));
    const win = t >= winAt;
    return (
      <>
        <ShotCam pos={lerp3([0.12, 1.44, 4.12], [-0.06, 1.44, 3.88], k)} target={[0, 1.24, -0.10]} fov={48} />
        <DayLights />
        <RicksRoomCorner showClock={false} />
        <MBox size={[2.35, 0.14, 1.05]} color="#9E6234" outline={0.012} position={[0, 0.52, -0.05]} />
        <SavingsJar3D position={[-0.48, 0.59, 0.05]} fillFrac={fill1} label="NORMAL PHOTO" accent="#7A94B8" coinCount={5} />
        <SavingsJar3D position={[0.48, 0.59, 0.05]} fillFrac={fill2} label="AGED PHOTO" accent="#38F2C0" coinCount={6} />
        {win && (
          <>
            <StarSparkle position={[0.48, 1.96, 0.20]} scale={0.42 + 0.06 * Math.sin(t * 14)} />
            <StarSparkle position={[0.78, 1.56, 0.20]} scale={0.28} />
          </>
        )}
        {win && <NeonSign3D position={[0, 2.38, -0.35]} size={[1.44, 0.34]} text="SAVED 2× MORE" border="#FFE066" textCol="#FFE878" bg="#142238" />}
      </>
    );
  }

  // ========================== S10: "A stranger is easy to ignore."
  if (t < S.s10_end) {
    setRicksLight({dir: [-0.45, 0.72, 0.55], key: '#8CC4E8', keyI: 1.05, amb: '#3A5284', ambI: 0.45});
    const k = smooth(t, S.s09_end, S.s10_end);
    return (
      <>
        <ShotCam pos={lerp3([0.18, 1.30, 3.16], [0.08, 1.28, 2.98], k)} target={[0, 1.10, 0.04]} fov={46} />
        <color attach="background" args={['#142438']} />
        <ambientLight intensity={0.46} color="#7898D0" />
        <directionalLight position={[-2.8, 4.6, 3.2]} intensity={1.50} color="#B8DCFF" castShadow />
        <RicksRoomCorner wallHex="#1E3C56" groutHex="#102438" floorHex="#4A3E36" sun={false} night showClock={false} />
        {/* Future You waves; Hero looks away at his phone (fully inside right margin!) */}
        <MindPerson role="hero_old" spec={HERO_OLD} face="calm" position={[-0.38, 0, -0.08]} rotY={28} armL="hips" armR="wave" />
        <MindPerson role="hero" spec={MIND_CAST.hero} face="calm" position={[0.24, 0, 0.10]} rotY={42} armL="hips" armR="hold" propR={<GlowPhoneProp />} />
      </>
    );
  }

  // ========================== S11: "Your own wrinkled face isn't." (GOLDEN-HOUR FINALE)
  setRicksLight({dir: [-0.48, 0.72, 0.54], key: '#FFDC88', keyI: 1.24, amb: '#72C8D8', ambI: 0.48});
  const k = smooth(t, S.s10_end, S.s11_end);
  const giveK = smooth(t, S.s10_end + 0.6, S.s11_end - 0.4);
  return (
    <>
      <ShotCam pos={lerp3([0.16, 1.34, 3.28], [0.04, 1.32, 3.06], k)} target={[0, 1.18, 0.05]} fov={46} />
      <color attach="background" args={['#D69448']} />
      <ambientLight intensity={0.58} color="#FFE4B4" />
      <hemisphereLight args={['#FFF4D2', '#6A4222', 0.90]} />
      <directionalLight position={[-3.5, 4.8, 3.0]} intensity={1.85} color="#FFE084" castShadow />
      <RicksRoomCorner wallHex="#E2A258" groutHex="#985E22" floorHex="#98582A" showClock={false} />
      <DustMotes center={[0.0, 1.4, 0.2]} spread={[2.6, 1.8, 1.8]} count={26} color="#FFF4B0" size={0.012} />
      {/* The aged photo above Future You — same face */}
      <MindPerson role="hero_old" spec={HERO_OLD} face="relieved" position={[-0.38, 0, 0.04]} rotY={24} armL="hips" armR="show" />
      <PolaroidProp3D position={[-0.24, 1.96, 0.10]} rotation={[0, 0.10, -0.05]} scale={0.84} />
      {/* Hero hands the coins back to Future You */}
      <MindPerson role="hero" spec={MIND_CAST.hero} face="relieved" position={[0.38, 0, 0.08]} rotY={-26} armL="show" armR="hips" />
      {[0, 1, 2].map((i) => {
        const p = clamp01(giveK * 1.15 - i * 0.28);
        return (
          <GoldCoin3D
            key={i}
            position={[lerp(0.18, -0.14, p), 0.96 + Math.sin(p * Math.PI) * 0.26, 0.28]}
            rot={[Math.PI / 2, 0.15 * Math.sin(t * 3 + i), 0.1]}
            scale={0.78}
          />
        );
      })}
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

export const Reel02WrinkledPhoto = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const shotId = getShotId(t);

  return (
    <AbsoluteFill style={{background: '#141B2D'}}>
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
