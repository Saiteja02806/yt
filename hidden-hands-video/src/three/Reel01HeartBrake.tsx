// @ts-nocheck
/**
 * REEL #1 (v3) — "Your Heart's Hidden Brake" (Organic Heart/Lungs + Sleek Anime/Ricks Breath Swooshes!)
 * Fixes ALL visual issues from v2 user screenshot review:
 *   1. ZERO ugly cyan donut/sphere "rounding tangles" -> Replaced with sleek tapered white/ice-blue curved
 *      cartoon wind-swoosh ribbons (TubeGeometry on CatmullRomCurve3) sweeping cleanly sideways off Hero's mouth!
 *   2. ZERO factory machine gears/boxes/hot-dog capsules -> Replaced with sculpted organic cartoon Human Heart
 *      (asymmetric ventricles + curved aortic arch + vessels + thick #2D1E28 ink outline) & sculpted organic Lungs
 *      (real tapered lung lobes + branching trachea/bronchi) inside a clean human-chest silhouette cutaway!
 *   3. Fixed S08 & S09 sign margins so ZERO text ever clips the 9:16 screen edge.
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
import {MindPerson, MIND_CAST} from './MindCastKit';
import TIMING from './reel01_timing.json';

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

// ------------------------------------------------------------------ 1. SLEEK TAPERED CARTOON WIND-SWOOSH EXHALE (ZERO BLUNT PIPES OR DONUTS!)
/** Build a tapered organic TubeGeometry whose radius pinches cleanly to 0 at both ends (like hand-drawn Pixar/anime wind!) */
const makeTaperedRibbonGeo = (curve, segs = 32, maxR = 0.016, radialSegs = 8) => {
  const frames = curve.computeFrenetFrames(segs, false);
  const positions = [];
  const indices = [];
  const pt = new THREE.Vector3();
  const v = new THREE.Vector3();
  for (let i = 0; i <= segs; i++) {
    const u = i / segs;
    curve.getPointAt(u, pt);
    // Smooth organic pinch: needle-fine at u=0 and u=1, plump gentle curve across middle
    const r = Math.max(0.0005, maxR * Math.pow(Math.sin(Math.PI * u), 0.72));
    const N = frames.normals[i];
    const B = frames.binormals[i];
    for (let j = 0; j <= radialSegs; j++) {
      const a = (j / radialSegs) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      v.copy(pt).addScaledVector(N, ca * r).addScaledVector(B, sa * r);
      positions.push(v.x, v.y, v.z);
    }
  }
  const stride = radialSegs + 1;
  for (let i = 0; i < segs; i++) {
    for (let j = 0; j < radialSegs; j++) {
      const a = i * stride + j;
      const b = (i + 1) * stride + j;
      const c = (i + 1) * stride + (j + 1);
      const d = i * stride + (j + 1);
      indices.push(a, b, d, b, c, d);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
};

/**
 * Clean Pixar/Ricks animated exhale: 3 graceful tapered needle-tip air-ribbons + tiny drifting wisp dots.
 * Always flows smoothly AWAY from the face into open space — never covers the character's head or eyes!
 */
const CleanBreathSwoosh = ({origin = [0.06, 1.02, 0.24], dirX = 1, t = 0, color = '#E6FBFF', len = 1.10, scale = 1}) => {
  const {geometries, wisps} = useMemo(() => {
    const curves = [
      // Upper graceful S-curl wind ribbon
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(dirX * 0.02,  0.01, 0.00),
        new THREE.Vector3(dirX * 0.28 * len,  0.06, 0.05),
        new THREE.Vector3(dirX * 0.62 * len,  0.15, 0.03),
        new THREE.Vector3(dirX * 0.92 * len,  0.22, -0.02),
        new THREE.Vector3(dirX * 1.06 * len,  0.31, -0.04),
      ]),
      // Center main sleek breath wave
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(dirX * 0.00,  0.00, 0.00),
        new THREE.Vector3(dirX * 0.34 * len, -0.02, 0.07),
        new THREE.Vector3(dirX * 0.72 * len,  0.03, 0.04),
        new THREE.Vector3(dirX * 1.10 * len,  0.00, 0.00),
      ]),
      // Lower soft curl wind ribbon
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(dirX * 0.02, -0.02, 0.00),
        new THREE.Vector3(dirX * 0.30 * len, -0.08, 0.05),
        new THREE.Vector3(dirX * 0.66 * len, -0.15, 0.02),
        new THREE.Vector3(dirX * 0.98 * len, -0.23, -0.03),
      ]),
    ];
    const geos = curves.map((c, idx) => makeTaperedRibbonGeo(c, 32, idx === 1 ? 0.018 : 0.012, 8));
    const ws = [0.22, 0.48, 0.72].map((u, idx) => ({u, curve: curves[idx % 3]}));
    return {geometries: geos, wisps: ws};
  }, [dirX, len]);

  // Smooth animated grow-and-flow cycle (0..1)
  const flow = (t * 0.85) % 1.0;
  const drawFactor = smooth(flow, 0.0, 0.30) * (1 - smooth(flow, 0.74, 1.0));
  const slideX = dirX * flow * 0.14;

  return (
    <group position={[origin[0] + slideX, origin[1], origin[2]]} scale={scale}>
      {geometries.map((g, i) => (
        <mesh key={i} geometry={g} scale={[0.50 + 0.50 * smooth(flow, 0.0, 0.42), 1, 1]}>
          <meshBasicMaterial color={i === 1 ? '#FFFFFF' : color} transparent opacity={0.76 * drawFactor} depthWrite={false} toneMapped={false} />
        </mesh>
      ))}
      {/* Tiny crisp curling wisp particles trailing smoothly along the curves */}
      {wisps.map((w, i) => {
        const u = (w.u + t * 0.75) % 1.0;
        const p = w.curve.getPoint(u);
        const op = Math.sin(Math.PI * u) * 0.62;
        return (
          <mesh key={i} position={[p.x, p.y, p.z]} scale={0.018 * (1 - u * 0.45)}>
            <sphereGeometry args={[1, 10, 8]} />
            <meshBasicMaterial color="#FFFFFF" transparent opacity={op} depthWrite={false} toneMapped={false} />
          </mesh>
        );
      })}
    </group>
  );
};

// ------------------------------------------------------------------ 2. SCULPTED ORGANIC HUMAN HEART (NO MACHINE!)
/**
 * Clean anatomical-cartoon 3D Human Heart in true Ricks inked-toon style:
 *   - Organic plump asymmetric heart body (tilted naturally like a real human heart!)
 *   - Curved red Aortic Arch + Superior Vena Cava (blue-violet) + Pulmonary Artery + clean coronary vein line
 *   - Soft realistic lub-dub squash-and-stretch heartbeat — zero metal gears or robotic parts!
 */
const OrganicHeart3D = ({position = [0, 0, 0], scale = 1, beat = 0, calm = false}) => {
  const parts = useMemo(() => {
    // Seamless sculpted anatomical-cartoon 3D Human Heart (single smooth extruded organic silhouette — zero cone spikes or seams!)
    const s = new THREE.Shape();
    s.moveTo(0.06, -0.52);
    s.bezierCurveTo(-0.22, -0.44, -0.44, -0.14, -0.42, 0.16);
    s.bezierCurveTo(-0.40, 0.38, -0.22, 0.48, -0.02, 0.42);
    s.bezierCurveTo(0.16, 0.50, 0.42, 0.38, 0.44, 0.12);
    s.bezierCurveTo(0.46, -0.16, 0.26, -0.46, 0.06, -0.52);
    const body = new THREE.ExtrudeGeometry(s, {
      depth: 0.18,
      bevelEnabled: true,
      bevelThickness: 0.22,
      bevelSize: 0.12,
      bevelSegments: 8,
      curveSegments: 28,
    });
    body.center();

    // Curved Aortic Arch looping naturally over the top!
    const aortaCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.04, 0.28, 0.02),
      new THREE.Vector3(-0.08, 0.62, 0.04),
      new THREE.Vector3(0.08, 0.74, 0.00),
      new THREE.Vector3(0.22, 0.58, -0.06),
      new THREE.Vector3(0.18, 0.26, -0.10),
    ]);
    const aorta = new THREE.TubeGeometry(aortaCurve, 24, 0.092, 14, false);

    // Small upper aortic branches
    const br1 = new THREE.CylinderGeometry(0.032, 0.036, 0.16, 12);

    // Blue-slate Superior Vena Cava on right side
    const vcCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.28, 0.18, -0.02),
      new THREE.Vector3(-0.32, 0.48, -0.02),
      new THREE.Vector3(-0.30, 0.66, -0.02),
    ]);
    const venaCava = new THREE.TubeGeometry(vcCurve, 16, 0.072, 12, false);

    // Pulmonary trunk arcing diagonally across front-top
    const pulCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.04, 0.22, 0.20),
      new THREE.Vector3(0.10, 0.38, 0.22),
      new THREE.Vector3(0.28, 0.42, 0.14),
    ]);
    const pulmonary = new THREE.TubeGeometry(pulCurve, 16, 0.065, 12, false);

    // Delicate organic coronary vessel curving down the front of the ventricle
    const corCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.02, 0.24, 0.31),
      new THREE.Vector3(-0.06, 0.04, 0.33),
      new THREE.Vector3(0.04, -0.22, 0.30),
    ]);
    const coronary = new THREE.TubeGeometry(corCurve, 18, 0.016, 8, false);

    return {body, aorta, br1, venaCava, pulmonary, coronary};
  }, []);

  const redMat = useMemo(() => ricksToonMat(calm ? '#EB586E' : '#E62E44', {tint: 0.45, shadowLo: 0.74, rim: '#FFA4B2'}), [calm]);
  const aortaMat = useMemo(() => ricksToonMat('#D9283C', {tint: 0.42, shadowLo: 0.76, rim: '#FF8E9C'}), []);
  const veinMat = useMemo(() => ricksToonMat('#4676B8', {tint: 0.40, shadowLo: 0.76, rim: '#8CC0FF'}), []);
  const corMat = useMemo(() => ricksToonMat('#B51D32', {tint: 0.35, shadowLo: 0.78}), []);

  // Organic lub-dub squash & stretch (realistic muscle squeeze, NOT rigid uniform scaling!)
  const sx = 1.0 + 0.09 * beat;
  const sy = 1.0 - 0.04 * beat + 0.07 * beat;
  const sz = 1.0 + 0.07 * beat;

  return (
    <group position={position} scale={[scale * sx, scale * sy, scale * sz]} rotation={[0, 0, 0.10]}>
      <RicksInked geo={parts.body} mat={redMat} outline={0.022} position={[0, 0, 0]} />
      <RicksInked geo={parts.aorta} mat={aortaMat} outline={0.016} />
      <RicksInked geo={parts.br1} mat={aortaMat} outline={0.012} position={[-0.02, 0.78, 0.02]} rotation={[0, 0, 0.15]} />
      <RicksInked geo={parts.br1} mat={aortaMat} outline={0.012} position={[0.08, 0.79, 0.00]} rotation={[0, 0, -0.05]} />
      <RicksInked geo={parts.venaCava} mat={veinMat} outline={0.015} />
      <RicksInked geo={parts.pulmonary} mat={veinMat} outline={0.014} />
      <mesh geometry={parts.coronary} material={corMat} />
    </group>
  );
};

// ------------------------------------------------------------------ 3. SCULPTED ORGANIC HUMAN LUNGS (NO HOT-DOG CAPSULES!)
/**
 * Organic illustrated cartoon human lungs: curved sculpted left & right lung lobes + ridged trachea + branching bronchi!
 */
const OrganicLungs3D = ({position = [0, 0, 0], scale = 1, inflate = 1.0, glow = 0}) => {
  const geos = useMemo(() => {
    // Organic curved tear-drop lung lobe profile extruded smoothly with generous organic bevel!
    const makeLobe = (side) => {
      const s = new THREE.Shape();
      s.moveTo(0, 0.56);
      s.bezierCurveTo(side * 0.14, 0.56, side * 0.34, 0.32, side * 0.40, -0.04);
      s.bezierCurveTo(side * 0.44, -0.34, side * 0.34, -0.56, side * 0.16, -0.52);
      s.bezierCurveTo(side * 0.02, -0.48, side * 0.00, -0.26, side * 0.00, 0.02);
      s.bezierCurveTo(side * 0.00, 0.24, side * -0.02, 0.46, 0, 0.56);
      const g = new THREE.ExtrudeGeometry(s, {depth: 0.16, bevelEnabled: true, bevelThickness: 0.11, bevelSize: 0.075, bevelSegments: 6, curveSegments: 24});
      g.center();
      return g;
    };
    const trachea = new THREE.CylinderGeometry(0.068, 0.074, 0.56, 18);
    // Clean Y-fork bronchi entering the medial inner hilum cleanly (NEVER poking out the front of the pink lung lobes!)
    const bronchusL = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.34, -0.02), new THREE.Vector3(-0.14, 0.22, -0.02)]), 12, 0.044, 10, false);
    const bronchusR = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.34, -0.02), new THREE.Vector3(0.14, 0.22, -0.02)]), 12, 0.044, 10, false);
    return {lobeL: makeLobe(-1), lobeR: makeLobe(1), trachea, bronchusL, bronchusR};
  }, []);

  // Always natural organic rose-coral human lung color (brightens warmly with oxygen instead of turning neon cyan!)
  const lungMat = useMemo(() => ricksToonMat(glow > 0.3 ? '#F7A8B8' : '#EE8F9E', {tint: 0.38, shadowLo: 0.78, rim: glow > 0.3 ? '#FFE4EA' : '#FFD0DA'}), [glow > 0.3]);
  const pipeMat = useMemo(() => ricksToonMat('#EBDCD6', {tint: 0.35, shadowLo: 0.80}), []);

  return (
    <group position={position} scale={scale}>
      {/* Trachea + horizontal cartilage rings */}
      <RicksInked geo={geos.trachea} mat={pipeMat} outline={0.014} position={[0, 0.58, -0.02]} />
      {[0.44, 0.55, 0.66, 0.77].map((ry, i) => (
        <mesh key={i} position={[0, ry, -0.02]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.074, 0.010, 8, 18]} />
          <meshStandardMaterial color="#C8B2A8" />
        </mesh>
      ))}
      <RicksInked geo={geos.bronchusL} mat={pipeMat} outline={0.010} />
      <RicksInked geo={geos.bronchusR} mat={pipeMat} outline={0.010} />
      {/* Left & Right Sculpted Organic Lung Lobes inflating smoothly! */}
      <group position={[-0.36, -0.02, 0]} scale={[inflate, 0.94 + 0.08 * inflate, inflate]}>
        <RicksInked geo={geos.lobeL} mat={lungMat} outline={0.018} />
      </group>
      <group position={[0.36, -0.02, 0]} scale={[inflate, 0.94 + 0.08 * inflate, inflate]}>
        <RicksInked geo={geos.lobeR} mat={lungMat} outline={0.018} />
      </group>
    </group>
  );
};

/** Soft Stylized Translucent Human Torso Outline framing internal Heart/Lung Cutaways naturally! */
const BodySilhouetteBackdrop = () => (
  <group position={[0, 1.38, -0.45]}>
    {/* Soft warm peach-navy translucent upper torso + head outline */}
    <mesh position={[0, 0.05, 0]} scale={[1.18, 1.38, 0.42]}>
      <sphereGeometry args={[0.88, 28, 22]} />
      <meshStandardMaterial color="#36486E" transparent opacity={0.34} roughness={0.85} depthWrite={false} />
    </mesh>
    <mesh position={[0, 1.48, 0]} scale={[0.92, 0.96, 0.45]}>
      <sphereGeometry args={[0.52, 24, 20]} />
      <meshStandardMaterial color="#36486E" transparent opacity={0.34} roughness={0.85} depthWrite={false} />
    </mesh>
  </group>
);

/** Crisp 3D Room Corner Backdrop (Diagonal 3/4 Ricks Office/Studio Corner) */
const RicksRoomCorner = ({wallHex = '#5DC28C', groutHex = '#2E7250', floorHex = '#B67944', sun = true, night = false, showClock = true}) => {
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
        <>
          <group position={[-2.14, 2.15, -0.65]} rotation={[0, Math.PI / 2, 0]}>
            <MBox size={[1.55, 1.75, 0.12]} color="#FAF4E6" outline={0.010} />
            <mesh position={[0, 0, 0.068]}><planeGeometry args={[1.34, 1.54]} /><meshBasicMaterial color="#FFF6B8" toneMapped={false} /></mesh>
            {[-0.55, -0.35, -0.15, 0.05, 0.25, 0.45, 0.65].map((sy, i) => (
              <mesh key={i} position={[0, sy, 0.088]}><boxGeometry args={[1.34, 0.04, 0.04]} /><meshStandardMaterial color="#E6DEC8" /></mesh>
            ))}
          </group>
          <SunbeamWedge position={[-0.25, 1.95, -2.02]} rotation={[0, 0, -0.28]} size={[5.8, 1.45]} color="#FFE85A" opacity={0.34} />
          {showClock && <WallClock3D position={[-0.85, 2.38, -2.08]} radius={0.26} hour={10} minute={10} rimColor="#D93832" />}
        </>
      )}
    </group>
  );
};

// Mandatory ANGLE D3D11 Shader Sync Gate
const ShotSyncGate = ({shotId}) => {
  const [h] = useState(() => delayRender(`r1v3_shot_${shotId}`));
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
    const sx = shake ? Math.sin(t * 72) * 0.028 * shake : 0;
    const sy = shake ? Math.cos(t * 89) * 0.022 * shake : 0;
    camera.position.set(pos[0] + sx, pos[1] + sy, pos[2]);
    camera.fov = fov;
    camera.near = 0.05;
    camera.far = 80;
    camera.lookAt(target[0], target[1], target[2]);
    camera.updateProjectionMatrix();
  }, [pos[0], pos[1], pos[2], target[0], target[1], target[2], fov, shake, t]);
  return null;
};

// ------------------------------------------------------------------ 13 SHOTS (v3 — ORGANIC HEART/LUNGS + CLEAN EXHALE SWOOSHES)
const ShotScene = ({t}) => {
  const bpm96Tex = useMemo(() => makePanelTex('r1v3_bpm96', 384, 130, (c, W, H) => {
    c.fillStyle = '#1D1224'; c.fillRect(0, 0, W, H);
    c.strokeStyle = '#FF4C62'; c.lineWidth = 8; c.strokeRect(8, 8, W - 16, H - 16);
    c.fillStyle = '#FF5C70'; c.font = 'bold 54px monospace'; c.textAlign = 'center';
    c.fillText('96 BPM ▲', W / 2, 76);
    c.fillStyle = '#FFD0D6'; c.font = 'bold 21px Arial';
    c.fillText('HEART SPEEDS UP ON INHALE', W / 2, 110);
  }), []);

  const brakeReadyTex = useMemo(() => makePanelTex('r1v4_brake_ready', 540, 150, (c, W, H) => {
    c.fillStyle = '#221C14'; c.fillRect(0, 0, W, H);
    c.strokeStyle = '#FFE066'; c.lineWidth = 8; c.strokeRect(8, 8, W - 16, H - 16);
    c.fillStyle = '#FFE878'; c.font = 'bold 34px Arial'; c.textAlign = 'center';
    c.fillText('HEART BRAKE: STANDBY', W / 2, 68);
    c.fillStyle = '#FF9AA8'; c.font = 'bold 22px Arial';
    c.fillText('92 BPM · WAITING FOR EXHALE', W / 2, 114);
  }), []);

  const brakeBadgeTex = useMemo(() => makePanelTex('r1v3b_brake_badge', 540, 150, (c, W, H) => {
    c.fillStyle = '#112232'; c.fillRect(0, 0, W, H);
    c.strokeStyle = '#48F2C8'; c.lineWidth = 8; c.strokeRect(8, 8, W - 16, H - 16);
    c.fillStyle = '#48F2C8'; c.font = 'bold 34px Arial'; c.textAlign = 'center';
    c.fillText('NATURAL BRAKE: ON', W / 2, 68);
    c.fillStyle = '#FFE680'; c.font = 'bold 22px Arial';
    c.fillText('64 BPM ▼ · EXHALE CALMS HEART', W / 2, 114);
  }), []);

  const timer5Tex = useMemo(() => makePanelTex('r1v3_timer5', 256, 120, (c, W, H) => {
    c.fillStyle = '#141B2D'; c.fillRect(0, 0, W, H);
    c.strokeStyle = '#FFE066'; c.lineWidth = 8; c.strokeRect(6, 6, W - 12, H - 12);
    c.fillStyle = '#FFE878'; c.font = 'bold 56px monospace'; c.textAlign = 'center';
    c.fillText('5:00', W / 2, 74);
    c.fillStyle = '#B8E8FF'; c.font = 'bold 18px Arial';
    c.fillText('STANFORD · DAILY', W / 2, 104);
  }), []);

  // Smooth glowing Vagus Nerve calm pathway curving from upper-left neck down into the Heart (clear of top badge!)
  const nerveCurve = useMemo(() => new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.56, 2.24, 0.14),
    new THREE.Vector3(-0.52, 1.92, 0.18),
    new THREE.Vector3(-0.36, 1.66, 0.22),
    new THREE.Vector3(-0.14, 1.48, 0.28),
  ]), []);
  const nerveGeo = useMemo(() => new THREE.TubeGeometry(nerveCurve, 28, 0.022, 10, false), [nerveCurve]);

  // ========================== S01 (0.00 - 2.05): TIGHT 3/4 HERO CLOSE-UP — GIANT DEEP BREATH
  if (t < 2.05) {
    setRicksLight({dir: [-0.55, 0.68, 0.48], key: '#FFE288', keyI: 1.15, amb: '#6EB4D8', ambI: 0.45});
    const k = smooth(t, 0.0, 2.05);
    const puff = smooth(t, 0.25, 1.85);
    return (
      <>
        <ShotCam pos={lerp3([0.62, 1.24, 2.04], [0.46, 1.26, 1.82], k)} target={[0.02, 1.04, 0.0]} fov={44} />
        <color attach="background" args={['#46946E']} />
        <ambientLight intensity={0.55} color="#B8E4FF" />
        <hemisphereLight args={['#D8F2FF', '#6A543E', 0.85]} />
        <directionalLight position={[-3.5, 4.8, 3.0]} intensity={1.75} color="#FFE080" castShadow />
        <RicksRoomCorner />
        <group scale={[1 + 0.14 * puff, 1 + 0.08 * puff, 1 + 0.12 * puff]}>
          <MindPerson role="hero" spec={MIND_CAST.hero} face={t > 1.1 ? 'panic' : 'spiral'} position={[0, 0, 0]} rotY={16} armL="up" armR="up" lean={-5 * puff} headTilt={-8 * puff} />
        </group>
        {/* Clean sleek tapered white inhale wind streaks flowing gently into Hero's mouth */}
        <CleanBreathSwoosh origin={[0.76, 1.06, 0.26]} dirX={-1} t={t * 1.3} color="#FFFFFF" len={0.56} scale={0.78} />
      </>
    );
  }

  // ========================== S02 (2.05 - 4.15): ORGANIC HUMAN HEART INSIDE CHEST — BEATING FAST!
  if (t < 4.15) {
    setRicksLight({dir: [-0.35, 0.72, 0.60], key: '#FFE0B0', keyI: 1.15, amb: '#5A78C8', ambI: 0.50});
    const k = smooth(t, 2.05, 4.15);
    const beat = Math.pow(Math.max(0, Math.sin(t * Math.PI * 3.4)), 5);
    return (
      <>
        <ShotCam pos={lerp3([-0.26, 1.56, 3.78], [-0.10, 1.54, 3.44], k)} target={[0, 1.56, 0]} fov={46} shake={beat > 0.48 ? 0.85 : 0} t={t} />
        <color attach="background" args={['#1A1D36']} />
        <ambientLight intensity={0.52} color="#8CA4E8" />
        <directionalLight position={[-2.6, 4.6, 3.8]} intensity={1.65} color="#FFE4B4" />
        <pointLight position={[0, 1.48, 0.9]} color="#FF5066" intensity={2.2 + 1.8 * beat} distance={4.8} />
        <BodySilhouetteBackdrop />
        {/* Soft organic human lungs behind the sculpted beating Human Heart */}
        <group position={[0, 1.38, -0.26]} scale={1.06}>
          <OrganicLungs3D inflate={1.04 + 0.04 * Math.sin(t * 4)} glow={0} />
        </group>
        {/* Sculpted Organic Human Heart front & center! */}
        <OrganicHeart3D position={[0.04, 1.32, 0.16]} scale={0.96} beat={beat} calm={false} />
        <ImpactBurstLines position={[0.04, 1.36, 0.34]} radius={0.62 + 0.08 * beat} count={6} color="#FF586E" />
        {/* Crisp 96 BPM ▲ Readout cleanly ABOVE with zero overlap! */}
        <mesh position={[0, 2.66, -0.10]}>
          <planeGeometry args={[1.38, 0.46]} />
          <meshBasicMaterial map={bpm96Tex} toneMapped={false} />
        </mesh>
      </>
    );
  }

  // ========================== S03 (4.15 - 7.15): INTIMATE 3/4 CLOSE-UP — TWO FINGERS ON NECK!
  if (t < 7.15) {
    setRicksLight({dir: [-0.52, 0.70, 0.50], key: '#FFE288', keyI: 1.15, amb: '#6EB4D8', ambI: 0.45});
    const k = smooth(t, 4.15, 7.15);
    const beat = Math.pow(Math.max(0, Math.sin(t * Math.PI * 3.5)), 5);
    const fingerOn = t > 4.45;
    return (
      <>
        <ShotCam pos={lerp3([0.78, 1.18, 1.48], [0.58, 1.16, 1.24], k)} target={[0.06, 1.00, 0.04]} fov={40} shake={t > 6.3 && beat > 0.5 ? 0.55 : 0} t={t} />
        <color attach="background" args={['#46946E']} />
        <ambientLight intensity={0.55} color="#B8E4FF" />
        <hemisphereLight args={['#D8F2FF', '#6A543E', 0.85]} />
        <directionalLight position={[-3.5, 4.8, 3.0]} intensity={1.75} color="#FFE080" castShadow />
        <RicksRoomCorner />
        <MindPerson
          role="hero"
          spec={MIND_CAST.hero}
          face={t > 6.2 ? 'panic' : 'spiral'}
          position={[0, 0, 0]}
          rotY={26}
          armL="hips"
          armR={fingerOn ? 'neck' : 'show'}
          headTilt={fingerOn ? -6 : 0}
          headTurn={-10}
        />
        {/* Crisp small red pulse dot + thin clean ring right at his neck fingertips (not huge!) */}
        {fingerOn && (
          <group position={[0.16, 0.94, 0.16]} rotation={[0, 0.45, 0]}>
            <mesh scale={0.6 + 0.55 * beat}>
              <torusGeometry args={[0.075, 0.010, 10, 24]} />
              <meshBasicMaterial color="#FF3852" transparent opacity={0.45 + 0.55 * beat} toneMapped={false} />
            </mesh>
            <mesh scale={0.03 + 0.025 * beat}>
              <sphereGeometry args={[1, 12, 10]} />
              <meshBasicMaterial color="#FF4C64" toneMapped={false} />
            </mesh>
          </group>
        )}
      </>
    );
  }

  // ========================== S04 (7.15 - 9.75): CLEAN REVERSE 3/4 EXHALE — SLEEK WIND SWOOSHES!
  if (t < 9.75) {
    setRicksLight({dir: [-0.48, 0.72, 0.52], key: '#FFE6A0', keyI: 1.18, amb: '#7AD4C8', ambI: 0.48});
    const k = smooth(t, 7.15, 9.75);
    const slowBeat = Math.pow(Math.max(0, Math.sin(t * Math.PI * 1.9)), 4);
    return (
      <>
        <ShotCam pos={lerp3([-0.46, 1.18, 1.94], [-0.34, 1.20, 2.02], k)} target={[-0.08, 1.02, 0.04]} fov={43} />
        <color attach="background" args={['#3E8E78']} />
        <ambientLight intensity={0.58} color="#B8F0E8" />
        <hemisphereLight args={['#FFF4D6', '#4E6B5C', 0.88]} />
        <directionalLight position={[-3.2, 4.8, 3.2]} intensity={1.75} color="#FFE498" castShadow />
        <RicksRoomCorner wallHex="#52B892" groutHex="#286852" />
        {/* Hero fully framed right-of-center facing left so clean exhale swooshes sweep into open left space! */}
        <MindPerson
          role="hero"
          spec={MIND_CAST.hero}
          face="relieved"
          position={[0.08, 0, 0]}
          rotY={-32}
          armL="hips"
          armR="neck"
          headTilt={5}
          headTurn={-6}
        />
        {/* Small calm mint pulse indicator centered right on neck fingertip */}
        <mesh position={[0.04, 0.94, 0.20]} rotation={[0, -0.5, 0]} scale={0.7 + 0.32 * slowBeat}>
          <torusGeometry args={[0.070, 0.009, 10, 24]} />
          <meshBasicMaterial color="#38F2C0" transparent opacity={0.45 + 0.5 * slowBeat} toneMapped={false} />
        </mesh>
        {/* SLEEK CURVED WIND SWOOSH sweeping cleanly LEFT off Hero's mouth — ZERO coverage over face/hoodie! */}
        <CleanBreathSwoosh origin={[-0.14, 1.04, 0.18]} dirX={-1} t={t - 7.15} color="#D8FAFF" len={0.92} scale={0.90} />
      </>
    );
  }

  // ========================== S05 & S06 (9.75 - 13.20): ORGANIC HEART + VAGUS NERVE BRAKE WAVE (NO MACHINE!)
  if (t < 13.20) {
    setRicksLight({dir: [-0.35, 0.72, 0.60], key: '#FFE0B0', keyI: 1.15, amb: '#5482D8', ambI: 0.50});
    const isBrake = t >= 11.20;
    const calmK = smooth(t, 11.25, 12.25);
    const beatHz = isBrake ? lerp(1.75, 0.92, calmK) : 1.75;
    const beat = Math.pow(Math.max(0, Math.sin(t * Math.PI * 2 * beatHz)), 5);
    const camPos = isBrake
      ? lerp3([0.34, 1.56, 3.92], [0.16, 1.54, 3.60], smooth(t, 11.2, 13.2))
      : lerp3([-0.34, 1.54, 3.98], [-0.14, 1.56, 3.68], smooth(t, 9.75, 11.2));

    const pulsePt = nerveCurve.getPoint(((t * 1.1) % 1.0));
    const waveRing = (t * 0.8) % 1.0;

    return (
      <>
        <ShotCam pos={camPos} target={[0, 1.58, 0]} fov={46} />
        <color attach="background" args={[isBrake ? '#13263A' : '#1A1D36']} />
        <ambientLight intensity={0.54} color="#8CA4E8" />
        <directionalLight position={[-2.6, 4.8, 3.8]} intensity={1.65} color="#FFE4B4" />
        <pointLight position={[0, 1.48, 0.9]} color={calmK > 0.4 ? '#38F2C0' : '#FF5066'} intensity={2.6} distance={5.2} />
        <BodySilhouetteBackdrop />

        {/* Organic Lungs smoothly deflating on Exhale as Vagus Calm Nerve fires! */}
        <OrganicLungs3D position={[0, 1.38, -0.22]} scale={1.06} inflate={lerp(1.10, 0.88, calmK)} glow={calmK} />
        {/* Organic Sculpted Human Heart visibly slowing from rapid crimson to calm steady pulse! */}
        <OrganicHeart3D position={[0.04, 1.32, 0.16]} scale={0.96} beat={beat} calm={calmK > 0.45} />

        {/* Glowing Golden-Teal Vagus Nerve Pathway sending calm "BRAKE" pulses into the Heart! */}
        <mesh geometry={nerveGeo}>
          <meshBasicMaterial color={calmK > 0.3 ? '#48F2C8' : '#FFE066'} transparent opacity={0.88} toneMapped={false} />
        </mesh>
        <mesh position={[pulsePt.x, pulsePt.y, pulsePt.z]} scale={0.055}>
          <sphereGeometry args={[1, 14, 10]} />
          <meshBasicMaterial color="#FFFFFF" toneMapped={false} />
        </mesh>
        {/* Soft calm mint pulse ring radiating smoothly behind the Heart when brake engages! */}
        {calmK > 0.35 && (
          <mesh position={[0.04, 1.34, -0.02]} scale={0.75 + 0.55 * waveRing}>
            <ringGeometry args={[0.58, 0.63, 40]} />
            <meshBasicMaterial color="#48F2C8" transparent opacity={(1 - waveRing) * 0.55 * calmK} side={THREE.DoubleSide} toneMapped={false} />
          </mesh>
        )}

        {/* Clean Minimal Biological Readout Badge — switches cleanly from STANDBY (S05) to ON (S06)! */}
        <mesh position={[0, 2.72, -0.08]}>
          <planeGeometry args={[1.44, 0.40]} />
          <meshBasicMaterial map={isBrake ? brakeBadgeTex : brakeReadyTex} toneMapped={false} />
        </mesh>
      </>
    );
  }

  // ========================== S07 (13.20 - 15.35): COMEDIC CLOSE-UP — "NOT A BIGGER BREATH IN"
  if (t < 15.35) {
    setRicksLight({dir: [-0.55, 0.68, 0.48], key: '#FFE288', keyI: 1.15, amb: '#6EB4D8', ambI: 0.45});
    const k = smooth(t, 13.20, 15.35);
    const bloat = smooth(t, 13.35, 14.55);
    return (
      <>
        <ShotCam pos={lerp3([-0.46, 1.28, 2.48], [-0.34, 1.30, 2.28], k)} target={[0.0, 1.24, 0]} fov={46} shake={bloat > 0.7 ? 0.45 : 0} t={t} />
        <color attach="background" args={['#46946E']} />
        <ambientLight intensity={0.55} color="#B8E4FF" />
        <hemisphereLight args={['#D8F2FF', '#6A543E', 0.85]} />
        <directionalLight position={[-3.5, 4.8, 3.0]} intensity={1.75} color="#FFE080" castShadow />
        <RicksRoomCorner />
        <group scale={[1 + 0.30 * bloat, 1 + 0.08 * bloat, 1 + 0.24 * bloat]}>
          <MindPerson role="hero" spec={MIND_CAST.hero} face="panic" position={[0, 0, 0]} rotY={-14} armL="up" armR="up" lean={-6 * bloat} />
        </group>
        <ImpactBurstLines position={[0, 1.15, -0.08]} radius={0.34 + 0.04 * bloat} count={7} color="#FF4258" />
        {/* Sign framed cleanly INSIDE top & side 9:16 margins! */}
        <NeonSign3D position={[0, 2.06, -0.25]} size={[1.18, 0.30]} text="✕ BIG INHALE" border="#FF4258" textCol="#FF6C7E" bg="#1E0E18" />
      </>
    );
  }

  // ========================== S08 (15.35 - 17.10): CLEAN GRAPHIC EXHALE — "LONGER BREATH OUT"
  if (t < 17.10) {
    setRicksLight({dir: [-0.42, 0.74, 0.56], key: '#FFE6A0', keyI: 1.18, amb: '#38B8C8', ambI: 0.50});
    const k = smooth(t, 15.35, 17.10);
    return (
      <>
        <ShotCam pos={lerp3([0.22, 1.28, 2.74], [0.10, 1.30, 2.54], k)} target={[0.02, 1.22, 0]} fov={46} />
        <color attach="background" args={['#143A4E']} />
        <ambientLight intensity={0.55} color="#8CE8E8" />
        <directionalLight position={[-2.8, 4.8, 3.4]} intensity={1.65} color="#FFE498" />
        <pointLight position={[0, 1.4, 0.8]} color="#38F2C0" intensity={2.4} distance={5.5} />
        <RicksRoomCorner wallHex="#1E5872" groutHex="#10364A" floorHex="#3E4B5E" sun={false} night showClock={false} />
        {/* Hero fully inside left-of-center frame! */}
        <MindPerson role="hero" spec={MIND_CAST.hero} face="relieved" position={[-0.24, 0, 0]} rotY={34} armL="hips" armR="show" />
        {/* Tapered needle-tip wind swoosh flowing cleanly RIGHT across open blue wall! */}
        <CleanBreathSwoosh origin={[0.00, 1.06, 0.18]} dirX={1} t={t - 15.35} color="#A8FFF0" len={0.96} scale={0.95} />
        {/* Sign sized & centered cleanly inside 9:16 margins — ZERO left/right/top clipping! */}
        <NeonSign3D position={[0.02, 2.12, -0.35]} size={[1.22, 0.30]} text="✓ LONG EXHALE" border="#38F2C0" textCol="#78FFF0" bg="#0D222E" />
      </>
    );
  }

  // ========================== S09 (17.10 - 20.45): INTIMATE 3/4 LEAN-IN — "WEIRD DOUBLE BREATH IN"
  if (t < 20.45) {
    setRicksLight({dir: [-0.52, 0.70, 0.50], key: '#FFE288', keyI: 1.15, amb: '#6EB4D8', ambI: 0.46});
    const k = smooth(t, 17.10, 20.45);
    return (
      <>
        <ShotCam pos={lerp3([0.28, 1.28, 2.58], [0.16, 1.30, 2.38], k)} target={[0.02, 1.24, 0.0]} fov={46} />
        <color attach="background" args={['#46946E']} />
        <ambientLight intensity={0.55} color="#B8E4FF" />
        <hemisphereLight args={['#D8F2FF', '#6A543E', 0.85]} />
        <directionalLight position={[-3.5, 4.8, 3.0]} intensity={1.75} color="#FFE080" castShadow />
        <RicksRoomCorner />
        <MindPerson role="hero" spec={MIND_CAST.hero} face="calm" position={[-0.14, 0, 0.10]} rotY={14} armL="hips" armR="point" lean={4} headTilt={-4} headTurn={6} />
        {/* Sign centered cleanly INSIDE top & side margins! */}
        <group position={[0.02, 2.02 + Math.sin(t * 3) * 0.018, -0.22]}>
          <NeonSign3D position={[0, 0, 0]} size={[1.10, 0.36]} text="1 + 2" subtext="DOUBLE INHALE" border="#FFE066" textCol="#FFE878" bg="#142238" />
        </group>
      </>
    );
  }

  // ========================== S10 (20.45 - 23.85): ORGANIC 2-STAGE LUNGS INFLATION (NO HOT-DOG CAPSULES!)
  if (t < 23.85) {
    setRicksLight({dir: [-0.38, 0.74, 0.56], key: '#FFE0B0', keyI: 1.14, amb: '#4A7CE8', ambI: 0.50});
    const step1 = smooth(t, 20.56, 21.75);
    const step2 = smooth(t, 22.10, 22.85);
    const inflate = 0.80 + 0.18 * step1 + 0.14 * step2;
    const pop2 = smooth(t, 22.15, 22.45) * (1 - smooth(t, 22.90, 23.45));
    const k = smooth(t, 20.45, 23.85);
    return (
      <>
        <ShotCam pos={lerp3([-0.24, 1.56, 3.92], [-0.10, 1.58, 3.65], k)} target={[0, 1.58, 0]} fov={46} shake={pop2 > 0.4 ? 0.65 : 0} t={t} />
        <color attach="background" args={['#17223B']} />
        <ambientLight intensity={0.54} color="#8CAEE8" />
        <directionalLight position={[-2.6, 5.0, 3.8]} intensity={1.65} color="#FFE4B4" />
        <pointLight position={[0, 1.55, 0.9]} color={pop2 > 0.2 ? '#FFE066' : '#8CF4FF'} intensity={1.8 + 1.0 * pop2} distance={5.2} />
        <BodySilhouetteBackdrop />

        {/* Sculpted Organic Human Lungs cleanly framed inside 9:16 margins inflating smoothly in 2 clear steps! */}
        <OrganicLungs3D position={[0, 1.24, 0.08]} scale={1.00} inflate={inflate} glow={step2} />

        {/* Clean incoming air dots streaming down the trachea (below the top sign!) */}
        {[0, 1, 2].map((i) => {
          const ap = ((t * 1.9 + i * 0.33) % 1.0);
          return (
            <mesh key={i} position={[0, lerp(2.26, 1.62, ap), 0.22]} scale={0.044}>
              <sphereGeometry args={[1, 12, 10]} />
              <meshBasicMaterial color={t >= 22.0 ? '#FFE46B' : '#FFFFFF'} toneMapped={false} />
            </mesh>
          );
        })}

        <NeonSign3D
          position={[0, 2.72, -0.20]}
          size={[1.48, 0.34]}
          text={t >= 22.0 ? '2 · TOP-UP SNIFF' : '1 · NOSE INHALE'}
          border={t >= 22.0 ? '#FFE066' : '#78E8FF'}
          textCol={t >= 22.0 ? '#FFE878' : '#E2FAFF'}
          bg="#0E1B3A"
        />
        {pop2 > 0.3 && <StarSparkle position={[0.66, 1.72, 0.28]} scale={0.36} />}
        {pop2 > 0.3 && <StarSparkle position={[-0.66, 1.72, 0.28]} scale={0.36} />}
      </>
    );
  }

  // ========================== S11 (23.85 - 26.95): SERENE GOLDEN-HOUR EXHALE DRIFT (TAPERED WIND SWOOSH!)
  if (t < 26.95) {
    setRicksLight({dir: [-0.45, 0.72, 0.55], key: '#FFDC88', keyI: 1.22, amb: '#72C8D8', ambI: 0.48});
    const k = smooth(t, 23.85, 26.95);
    return (
      <>
        <ShotCam pos={lerp3([0.32, 1.22, 2.30], [0.16, 1.24, 2.14], k)} target={[0.04, 1.08, 0.04]} fov={44} />
        <color attach="background" args={['#D69448']} />
        <ambientLight intensity={0.58} color="#FFE4B4" />
        <hemisphereLight args={['#FFF4D2', '#6A4222', 0.90]} />
        <directionalLight position={[-3.5, 4.8, 3.0]} intensity={1.85} color="#FFE084" castShadow />
        <RicksRoomCorner wallHex="#E2A258" groutHex="#985E22" floorHex="#98582A" />
        <DustMotes center={[0.1, 1.4, 0.2]} spread={[2.6, 1.8, 1.8]} count={28} color="#FFF4B0" size={0.012} />
        {/* Hero fully framed inside left-of-center! */}
        <MindPerson role="hero" spec={MIND_CAST.hero} face="relieved" position={[-0.16, 0, 0]} rotY={30} armL="hips" armR="hips" lean={-3} headTilt={-8} />
        <CleanBreathSwoosh origin={[0.08, 1.08, 0.16]} dirX={1} t={t - 23.85} color="#E6FBFF" len={0.96} scale={0.92} />
      </>
    );
  }

  // ========================== S12 (26.95 - 32.55): STANFORD SIDE-BY-SIDE 3D STUDY
  if (t < 32.55) {
    setRicksLight({dir: [-0.55, 0.68, 0.48], key: '#FFE285', keyI: 1.15, amb: '#6EB4D8', ambI: 0.46});
    const k = smooth(t, 26.95, 32.55);
    const medH = lerp(0.10, 0.72, smooth(t, 27.5, 29.8));
    const sighH = lerp(0.10, 1.48, smooth(t, 30.2, 31.8));
    const win = t >= 31.3;
    return (
      <>
        <ShotCam pos={lerp3([-0.20, 1.48, 4.18], [0.18, 1.50, 3.92], k)} target={[0.0, 1.24, -0.25]} fov={52} />
        <color attach="background" args={['#46946E']} />
        <ambientLight intensity={0.55} color="#B8E4FF" />
        <hemisphereLight args={['#D8F2FF', '#6A543E', 0.85]} />
        <directionalLight position={[-3.5, 4.8, 3.0]} intensity={1.75} color="#FFE080" castShadow />
        {/* Clock hidden on S12 so nothing peeks half-behind the MEDITATION sign! */}
        <RicksRoomCorner showClock={false} />
        <mesh position={[0, 2.68, -0.95]}>
          <planeGeometry args={[1.15, 0.54]} />
          <meshBasicMaterial map={timer5Tex} toneMapped={false} />
        </mesh>
        <group position={[-0.58, 0, 0.18]}>
          <MCyl args={[0.38, 0.40, 0.12, 22]} color="#6E5298" outline={0.010} position={[0, 0.06, 0]} />
          {/* Doubter lifted cleanly ON TOP of cushion with crisp lotus legs & knee-resting hands */}
          <MindPerson role="doubter" spec={MIND_CAST.doubter} face="smirk" position={[0, 0.13, 0]} rotY={14} armL="meditate" armR="meditate" legs="meditate" />
          <MBox size={[0.44, medH, 0.28]} color="#6E82A8" outline={0.010} position={[0, medH * 0.5, -0.78]} />
          <NeonSign3D position={[0, 2.02, -0.78]} size={[0.84, 0.25]} text="MEDITATION" border="#7A90B8" textCol="#DCE6F8" bg="#141C2E" />
        </group>
        <group position={[0.58, 0, 0.18]}>
          <MindPerson role="hero" spec={MIND_CAST.hero} face="relieved" position={[0, 0, 0]} rotY={-16} armL="hips" armR="wave" />
          <MBox size={[0.48, sighH, 0.30]} color="#18C89E" outline={0.011} position={[0, sighH * 0.5, -0.78]} />
          <NeonSign3D position={[0, 2.02, -0.78]} size={[0.88, 0.25]} text="DOUBLE SIGH" border="#38F2C0" textCol="#78FFF0" bg="#0D2620" />
          {win && (
            <>
              <StarSparkle position={[0, sighH + 0.18, -0.52]} scale={0.48 + 0.08 * Math.sin(t * 14)} />
              <StarSparkle position={[0.32, sighH - 0.08, -0.52]} scale={0.32} />
            </>
          )}
        </group>
      </>
    );
  }

  // ========================== S13 (32.55 - 37.30): RICKS SIGNATURE COMEDIC FINALE (BOSS + HERO!)
  setRicksLight({dir: [-0.52, 0.70, 0.50], key: '#FFE288', keyI: 1.15, amb: '#6EB4D8', ambI: 0.46});
  const k = smooth(t, 32.55, 37.0);
  const flip = t >= 35.42;
  return (
    <>
      <ShotCam pos={lerp3([0.36, 1.32, 3.12], [0.10, 1.28, 2.90], k)} target={[lerp(-0.02, 0.04, smooth(t, 35.1, 36.0)), 1.06, 0.04]} fov={46} />
      <color attach="background" args={['#46946E']} />
      <ambientLight intensity={0.55} color="#B8E4FF" />
      <hemisphereLight args={['#D8F2FF', '#6A543E', 0.85]} />
      <directionalLight position={[-3.5, 4.8, 3.0]} intensity={1.75} color="#FFE080" castShadow />
      <RicksRoomCorner />
      <MindPerson
        role="boss"
        spec={MIND_CAST.boss}
        face={flip ? 'shock' : 'stern'}
        position={[-0.42, 0, -0.04]}
        rotY={28}
        armL="hips"
        armR={flip ? 'up' : 'point'}
        lean={flip ? -5 : 6}
      />
      <MindPerson
        role="hero"
        spec={MIND_CAST.hero}
        face={flip ? 'relieved' : 'calm'}
        position={[0.34, 0, 0.12]}
        rotY={flip ? 16 : -26}
        armL="hips"
        armR={flip ? 'show' : 'hips'}
        headTurn={flip ? -4 : -6}
      />
      {/* Sleek tapered wind swoosh sweeping cleanly RIGHT off Hero's mouth — fully visible inside 9:16! */}
      {flip && <CleanBreathSwoosh origin={[0.48, 1.06, 0.24]} dirX={1} t={t - 35.42} color="#E6FBFF" len={0.58} scale={0.85} />}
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
  if (t < 2.05) return 's01';
  if (t < 4.15) return 's02';
  if (t < 7.15) return 's03';
  if (t < 9.75) return 's04';
  if (t < 11.20) return 's05';
  if (t < 13.20) return 's06';
  if (t < 15.35) return 's07';
  if (t < 17.10) return 's08';
  if (t < 20.45) return 's09';
  if (t < 23.85) return 's10';
  if (t < 26.95) return 's11';
  if (t < 32.55) return 's12';
  return 's13';
};

export const Reel01HeartBrake = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const shotId = getShotId(t);

  return (
    <AbsoluteFill style={{background: '#141B2D'}}>
      <Audio src={staticFile('mind_reel01_mix.mp3')} />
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
