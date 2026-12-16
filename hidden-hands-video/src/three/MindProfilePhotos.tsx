// @ts-nocheck
/**
 * 4 Studio-Matched 1080x1080 Instagram Profile Pictures (Circular-Crop Safe!)
 *   1. PfpUnifiedMindGlitch  — Unified Channel ("Mind Glitch"): Hero + Hero F smiling on vibrant emerald backdrop
 *   2. PfpCh1SecondBreath    — Channel 1 ("Second Breath"): Relieved Hero + sleek tapered exhale wind swooshes on calm teal
 *   3. PfpCh2FutureYou       — Channel 2 ("Future You Notes"): Hero + Aged-Hero (glasses, silver hair) on warm golden amber
 *   4. PfpCh3RealAction      — Channel 3 ("Real Action Lab"): Energized Hero F + gleaming Golden Trophy on sunrise gold
 */
import * as THREE from 'three';
import React, {useMemo, useRef, useState, useLayoutEffect} from 'react';
import {AbsoluteFill, continueRender, delayRender} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useFrame, useThree} from '@react-three/fiber';
import {EffectComposer, Bloom} from '@react-three/postprocessing';
import {setRicksLight, RicksInked, ricksToonMat} from './RicksThreeKit';
import {StarSparkle} from './RicksSetVFX';
import {MindPerson, MIND_CAST} from './MindCastKit';

const HERO_OLD = {...MIND_CAST.hero, label: 'Future You', hair_col: '#C4C9D2', glasses: true};

const SyncGate = ({id}) => {
  const [h] = useState(() => delayRender(`pfp_${id}`));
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

const PfpCam = ({pos, target, fov = 38}) => {
  const {camera} = useThree();
  useLayoutEffect(() => {
    camera.position.set(...pos);
    camera.fov = fov;
    camera.near = 0.05;
    camera.far = 50;
    camera.lookAt(...target);
    camera.updateProjectionMatrix();
  }, [pos.join(), target.join(), fov]);
  return null;
};

/** Clean Soft Radial Studio Backdrop Disc (pops cleanly inside Instagram's tiny circular avatar!) */
const RadialBackdrop = ({inner = '#72E4AE', outer = '#1B6E56', z = -1.6}) => {
  const tex = useMemo(() => {
    const cv = document.createElement('canvas');
    cv.width = 512; cv.height = 512;
    const c = cv.getContext('2d');
    const g = c.createRadialGradient(256, 236, 40, 256, 256, 260);
    g.addColorStop(0, inner);
    g.addColorStop(0.62, outer);
    g.addColorStop(1, outer);
    c.fillStyle = g;
    c.fillRect(0, 0, 512, 512);
    // Subtle decorative soft rings
    c.strokeStyle = 'rgba(255,255,255,0.12)';
    c.lineWidth = 6;
    c.beginPath(); c.arc(256, 256, 175, 0, Math.PI * 2); c.stroke();
    const tx = new THREE.CanvasTexture(cv);
    tx.colorSpace = THREE.SRGBColorSpace;
    return tx;
  }, [inner, outer]);
  return (
    <mesh position={[0, 1.15, z]}>
      <planeGeometry args={[5.5, 5.5]} />
      <meshBasicMaterial map={tex} toneMapped={false} />
    </mesh>
  );
};

/** Tapered Sleek Exhale Wind Ribbons for Second Breath PFP */
const PfpWindSwoosh = ({origin = [-0.14, 1.04, 0.22]}) => {
  const geos = useMemo(() => {
    const mk = (pts, maxR) => {
      const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
      const segs = 28, rSegs = 8;
      const frames = curve.computeFrenetFrames(segs, false);
      const pos = [], idx = [], pt = new THREE.Vector3(), v = new THREE.Vector3();
      for (let i = 0; i <= segs; i++) {
        const u = i / segs;
        curve.getPointAt(u, pt);
        const r = Math.max(0.0005, maxR * Math.pow(Math.sin(Math.PI * u), 0.72));
        for (let j = 0; j <= rSegs; j++) {
          const a = (j / rSegs) * Math.PI * 2;
          v.copy(pt).addScaledVector(frames.normals[i], Math.cos(a) * r).addScaledVector(frames.binormals[i], Math.sin(a) * r);
          pos.push(v.x, v.y, v.z);
        }
      }
      const st = rSegs + 1;
      for (let i = 0; i < segs; i++) for (let j = 0; j < rSegs; j++) {
        const a = i * st + j, b = (i + 1) * st + j, c = (i + 1) * st + j + 1, d = i * st + j + 1;
        idx.push(a, b, d, b, c, d);
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setIndex(idx);
      g.computeVertexNormals();
      return g;
    };
    return [
      mk([[0, 0.02, 0], [-0.20, 0.08, 0.04], [-0.46, 0.16, 0.02]], 0.014),
      mk([[0, 0.00, 0], [-0.24, -0.01, 0.06], [-0.52, 0.02, 0.02]], 0.020),
      mk([[0, -0.02, 0], [-0.20, -0.08, 0.04], [-0.46, -0.15, 0.01]], 0.013),
    ];
  }, []);
  return (
    <group position={origin}>
      {geos.map((g, i) => (
        <mesh key={i} geometry={g}>
          <meshBasicMaterial color={i === 1 ? '#FFFFFF' : '#B8FAFF'} transparent opacity={0.86} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
};

/** Proper Sculpted Cartoon Golden Trophy Cup (smooth Lathe chalice + fully connected inked handles + gold rim + plaque!) */
const PfpTrophy = ({position = [0.24, 0.86, 0.14], scale = 0.78}) => {
  const {cupG, rimG, stemG, baseG, plaqueG, handleL, handleR} = useMemo(() => {
    // Classic rounded chalice profile (LatheGeometry around Y!)
    const pts = [
      new THREE.Vector2(0.01, 0.00),
      new THREE.Vector2(0.09, 0.01),
      new THREE.Vector2(0.14, 0.07),
      new THREE.Vector2(0.175, 0.18),
      new THREE.Vector2(0.19, 0.30),
      new THREE.Vector2(0.165, 0.30),
      new THREE.Vector2(0.14, 0.16),
      new THREE.Vector2(0.01, 0.06),
    ];
    const cup = new THREE.LatheGeometry(pts, 28);
    const rim = new THREE.TorusGeometry(0.18, 0.018, 12, 28);
    const stem = new THREE.CylinderGeometry(0.042, 0.088, 0.14, 20);
    const base = new THREE.BoxGeometry(0.28, 0.095, 0.22);
    const plaque = new THREE.BoxGeometry(0.14, 0.046, 0.02);

    // Properly connected curved trophy handles starting & ending INSIDE the cup wall (zero floating gaps!)
    const mkHandle = (sx) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
      new THREE.Vector3(sx * 0.16, 0.44, 0),
      new THREE.Vector3(sx * 0.28, 0.42, 0),
      new THREE.Vector3(sx * 0.27, 0.30, 0),
      new THREE.Vector3(sx * 0.13, 0.24, 0),
    ]), 20, 0.022, 10, false);

    return {cupG: cup, rimG: rim, stemG: stem, baseG: base, plaqueG: plaque, handleL: mkHandle(-1), handleR: mkHandle(1)};
  }, []);

  const goldMat = useMemo(() => ricksToonMat('#FFD446', {tint: 0.42, shadowLo: 0.76, rim: '#FFF6B8'}), []);
  const goldDarkMat = useMemo(() => ricksToonMat('#E6AC24', {tint: 0.40, shadowLo: 0.76}), []);
  const baseMat = useMemo(() => ricksToonMat('#463228', {tint: 0.35, shadowLo: 0.78}), []);

  return (
    <group position={position} scale={scale} rotation={[0, -0.18, 0]}>
      <RicksInked geo={baseG} mat={baseMat} outline={0.011} position={[0, 0.048, 0]} />
      <RicksInked geo={plaqueG} mat={goldMat} outline={0.006} position={[0, 0.048, 0.112]} />
      <RicksInked geo={stemG} mat={goldDarkMat} outline={0.010} position={[0, 0.15, 0]} />
      <RicksInked geo={cupG} mat={goldMat} outline={0.012} position={[0, 0.20, 0]} />
      <RicksInked geo={rimG} mat={goldMat} outline={0.009} position={[0, 0.50, 0]} rotation={[Math.PI / 2, 0, 0]} />
      <RicksInked geo={handleL} mat={goldMat} outline={0.009} />
      <RicksInked geo={handleR} mat={goldMat} outline={0.009} />
    </group>
  );
};

const PfpShell = ({id, bg, children}) => (
  <AbsoluteFill style={{background: bg}}>
    <ThreeCanvas
      width={1080}
      height={1080}
      shadows
      gl={{antialias: true, preserveDrawingBuffer: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05}}
      dpr={1}
    >
      <SyncGate id={id} />
      <color attach="background" args={[bg]} />
      <ambientLight intensity={0.60} color="#D2F0FF" />
      <hemisphereLight args={['#FFF6DC', '#5A4A3E', 0.88]} />
      <directionalLight position={[-3.2, 4.8, 3.6]} intensity={1.78} color="#FFE498" />
      {children}
      <EffectComposer>
        <Bloom luminanceThreshold={0.95} mipmapBlur intensity={0.32} />
      </EffectComposer>
    </ThreeCanvas>
  </AbsoluteFill>
);

// 1. UNIFIED CHANNEL: "Mind Glitch" (Hero + Hero F smiling together, zero overlapping inner arms!)
export const PfpUnifiedMindGlitch = () => {
  setRicksLight({dir: [-0.45, 0.72, 0.56], key: '#FFE496', keyI: 1.20, amb: '#6ED4B8', ambI: 0.50});
  return (
    <PfpShell id="unified" bg="#1E7B5E">
      <PfpCam pos={[0.0, 1.12, 2.22]} target={[0.0, 1.04, 0.0]} fov={39} />
      <RadialBackdrop inner="#6CE6B4" outer="#1A6E54" />
      <MindPerson role="hero" spec={MIND_CAST.hero} face="relieved" position={[-0.31, 0.02, 0.06]} rotY={14} armL="wave" armR="behind" />
      <MindPerson role="hero_f" spec={MIND_CAST.hero_f} face="manifest" position={[0.31, 0.04, 0.02]} rotY={-14} armL="behind" armR="wave" />
      <StarSparkle position={[0.0, 1.50, 0.16]} scale={0.28} />
      <StarSparkle position={[-0.48, 1.42, 0.16]} scale={0.18} />
    </PfpShell>
  );
};

// 2. CHANNEL 1 / CLEAN HERO PFP: Centered smiling Hero on calm teal glow (zero star, zero air lines!)
export const PfpCh1SecondBreath = () => {
  setRicksLight({dir: [-0.45, 0.72, 0.56], key: '#FFE6A4', keyI: 1.20, amb: '#6ED8D0', ambI: 0.50});
  return (
    <PfpShell id="ch1" bg="#14646E">
      <PfpCam pos={[0.0, 1.08, 1.56]} target={[0.0, 1.02, 0.0]} fov={39} />
      <RadialBackdrop inner="#5EE2D4" outer="#125C68" />
      <MindPerson role="hero" spec={MIND_CAST.hero} face="relieved" position={[0.0, 0.0, 0.0]} rotY={-6} armL="hips" armR="hips" headTilt={2} />
    </PfpShell>
  );
};

// 3. CHANNEL 2: "Future You Notes" (Future Self — Present Hero + Aged Future Hero side-by-side, zero overlapping arms!)
export const PfpCh2FutureYou = () => {
  setRicksLight({dir: [-0.45, 0.72, 0.56], key: '#FFE288', keyI: 1.22, amb: '#88C8D8', ambI: 0.48});
  return (
    <PfpShell id="ch2" bg="#B86B24">
      <PfpCam pos={[0.0, 1.10, 2.22]} target={[0.0, 1.04, 0.0]} fov={39} />
      <RadialBackdrop inner="#FFD478" outer="#B86820" />
      <MindPerson role="hero" spec={MIND_CAST.hero} face="calm" position={[-0.31, 0.02, 0.06]} rotY={16} armL="hips" armR="behind" />
      <MindPerson role="hero_old" spec={HERO_OLD} face="relieved" position={[0.31, 0.02, 0.02]} rotY={-16} armL="behind" armR="wave" />
      <StarSparkle position={[0.0, 1.48, 0.16]} scale={0.26} />
    </PfpShell>
  );
};

// 4. CHANNEL 3: "Real Action Lab" (Clean Joyful Hero F + proper sculpted Golden Trophy — ZERO stars!)
export const PfpCh3RealAction = () => {
  setRicksLight({dir: [-0.45, 0.72, 0.56], key: '#FFE288', keyI: 1.22, amb: '#8C7AD8', ambI: 0.50});
  return (
    <PfpShell id="ch3" bg="#4A327A">
      <PfpCam pos={[0.02, 1.08, 1.78]} target={[0.02, 1.02, 0.0]} fov={39} />
      <RadialBackdrop inner="#9C78E8" outer="#382268" />
      <MindPerson role="hero_f" spec={MIND_CAST.hero_f} face="manifest" position={[-0.18, 0.0, 0.04]} rotY={16} armL="hips" armR="show" />
      <PfpTrophy position={[0.25, 0.78, 0.16]} scale={0.82} />
    </PfpShell>
  );
};
