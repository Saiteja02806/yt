// @ts-nocheck
/**
 * Mind / Wellness / Future-Self / Manifestation — 6 Full Cinema-Grade Ricks 3D Background Sets (v3 · True 9:16 Instagram Reels)
 * Engineered specifically for 1080×1920 (9:16) vertical phone framing:
 *   - Tighter room width (side corner walls at x = ±2.45) & tall finished walls + ceiling molding (height 7.2) so ZERO empty void ever shows
 *   - Vertical 3-tier storytelling layout:
 *       Upper Third (y=2.3..3.5): Clocks, Neon Signs, Brain Scans, Age-70 Portrait, WOOP Board, Thought Cloud, Windows
 *       Middle Hero Zone (y=0.0..1.8): Characters big & crisp (40-55% height), Couch/Desk/fMRI/Heart Cutaway, Rugs
 *       Lower Anchor Zone (z=+1.1..1.4): Coffee Table, Lab Desk, Armchairs, Pylons (kept clean for IG bottom caption overlay!)
 */
import * as THREE from 'three';
import React, {useMemo} from 'react';
import {setRicksLight, RicksInked, ricksToonMat, PLUM_HEX} from './RicksThreeKit';
import {
  makeBrickTex, makeCinderblockTex, makeWoodPlankTex, makeTileFloorTex,
  SunbeamWedge, LampLightCone, DustMotes, StarSparkle, GlintGoldBar,
  ThermalPipeVFX, WallClock3D, WallSconce3D, ImpactBurstLines, NeonSign3D,
} from './RicksSetVFX';
import {MindPerson, MIND_CAST, WarmMugProp, ClipboardProp} from './MindCastKit';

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

const FramedBoard = ({pos, rot = [0, 0, 0], size = [1.4, 0.95], frameCol = '#4A2C16', tex, glow = false}) => {
  const frameGeo = useMemo(() => new THREE.BoxGeometry(size[0] + 0.13, size[1] + 0.13, 0.09), [size.join()]);
  const frameMat = useMemo(() => ricksToonMat(frameCol), [frameCol]);
  return (
    <group position={pos} rotation={rot}>
      <RicksInked geo={frameGeo} mat={frameMat} outline={0.011} />
      <mesh position={[0, 0, 0.05]}>
        <planeGeometry args={size} />
        {glow
          ? <meshBasicMaterial map={tex} toneMapped={false} />
          : <meshStandardMaterial map={tex} roughness={0.58} />}
      </mesh>
    </group>
  );
};

const Bookshelf3D = ({position = [0, 0, 0], rotation = [0, 0, 0], scale = 1, woodCol = '#8C5228', darkCol = '#5E3214'}) => (
  <group position={position} rotation={rotation} scale={scale}>
    <MBox size={[1.22, 2.38, 0.06]} color={darkCol} outline={0.010} position={[0, 1.19, -0.20]} />
    <MBox size={[0.08, 2.38, 0.44]} color={woodCol} outline={0.010} position={[-0.58, 1.19, 0]} />
    <MBox size={[0.08, 2.38, 0.44]} color={woodCol} outline={0.010} position={[0.58, 1.19, 0]} />
    <MBox size={[1.26, 0.09, 0.48]} color={woodCol} outline={0.010} position={[0, 2.38, 0]} />
    <MBox size={[1.26, 0.12, 0.48]} color={darkCol} outline={0.010} position={[0, 0.06, 0]} />
    {[0.56, 1.14, 1.72].map((sy, r) => (
      <group key={r} position={[0, sy, 0.02]}>
        <MBox size={[1.10, 0.06, 0.40]} color={woodCol} outline={0.007} />
        {[-0.38, -0.22, -0.06, 0.10, 0.26].map((bx, b) => (
          <MBox
            key={b}
            size={[0.12, 0.34 + ((r + b) % 3) * 0.05, 0.26]}
            color={['#D64045', '#2F6BC4', '#E6A82E', '#2A9D68', '#8648B8', '#E67A34'][(r * 3 + b) % 6]}
            outline={0.006}
            position={[bx, 0.20, 0.04]}
          />
        ))}
      </group>
    ))}
  </group>
);

const NightCityWindow3D = ({position = [0, 2.45, -2.35], rotation = [0, 0, 0], size = [1.45, 1.85], frameCol = '#482412'}) => (
  <group position={position} rotation={rotation}>
    <MBox size={[size[0] + 0.20, size[1] + 0.20, 0.16]} color={frameCol} outline={0.012} />
    <mesh position={[0, 0, 0.086]}><planeGeometry args={size} /><meshBasicMaterial color="#163994" /></mesh>
    <mesh position={[size[0] * 0.22, size[1] * 0.26, 0.094]}><circleGeometry args={[0.14, 22]} /><meshBasicMaterial color="#EEF6FF" toneMapped={false} /></mesh>
    {[[-0.50, 0.60], [-0.18, 0.72], [0.08, 0.56], [-0.38, 0.36], [0.50, 0.68]].map(([sx, sy], i) => (
      <mesh key={i} position={[sx * size[0] * 0.52, sy * size[1] * 0.44, 0.092]}>
        <circleGeometry args={[0.020, 10]} />
        <meshBasicMaterial color="#FFF6C8" toneMapped={false} />
      </mesh>
    ))}
    {[[-0.54, 0.52, 0.24], [-0.18, 0.78, 0.24], [0.18, 0.62, 0.26], [0.52, 0.86, 0.24]].map(([tx, th, tw], i) => (
      <group key={i} position={[tx * size[0] * 0.50, -size[1] * 0.5 + th * 0.5, 0.095]}>
        <mesh><planeGeometry args={[tw, th]} /><meshBasicMaterial color="#0A1A4C" /></mesh>
        {[-0.05, 0.05].map((wx, c) =>
          [0.14, 0.34, 0.54].filter((wy) => wy < th - 0.06).map((wy, r) => (
            ((i + r + c) % 2 === 0) && (
              <mesh key={`${c}_${r}`} position={[wx, -th * 0.5 + wy, 0.004]}>
                <planeGeometry args={[0.048, 0.068]} />
                <meshBasicMaterial color={(i + r) % 3 === 0 ? '#6CEBFF' : '#FFE07A'} toneMapped={false} />
              </mesh>
            )
          ))
        )}
      </group>
    ))}
    <mesh position={[0, 0, 0.112]}><boxGeometry args={[size[0] + 0.06, 0.065, 0.05]} /><meshStandardMaterial color={frameCol} /></mesh>
    <mesh position={[0, 0, 0.112]}><boxGeometry args={[0.065, size[1] + 0.06, 0.05]} /><meshStandardMaterial color={frameCol} /></mesh>
    <MBox size={[size[0] + 0.30, 0.10, 0.24]} color={frameCol} outline={0.010} position={[0, -size[1] * 0.5 - 0.11, 0.08]} />
  </group>
);

const SunlitBlindWindow3D = ({position = [-2.42, 2.68, -0.85], rotation = [0, Math.PI / 2, 0]}) => (
  <group position={position} rotation={rotation}>
    <MBox size={[1.75, 2.05, 0.14]} color="#FAF4E6" outline={0.011} />
    <mesh position={[0, 0, 0.076]}><planeGeometry args={[1.52, 1.82]} /><meshBasicMaterial color="#FFF6B8" toneMapped={false} /></mesh>
    {[-0.72, -0.52, -0.32, -0.12, 0.08, 0.28, 0.48, 0.68].map((sy, i) => (
      <mesh key={i} position={[0, sy, 0.095]}><boxGeometry args={[1.52, 0.045, 0.045]} /><meshStandardMaterial color="#E6DEC8" /></mesh>
    ))}
  </group>
);

const PottedPlant3D = ({position = [0, 0, 0], scale = 1, potCol = '#C65E38'}) => {
  const leafGeo = useMemo(() => new THREE.SphereGeometry(0.18, 16, 12), []);
  const leafMatA = useMemo(() => ricksToonMat('#2E8B57'), []);
  const leafMatB = useMemo(() => ricksToonMat('#3EA86B'), []);
  return (
    <group position={position} scale={scale}>
      <MCyl args={[0.24, 0.17, 0.42, 18]} color={potCol} outline={0.010} position={[0, 0.21, 0]} />
      <MCyl args={[0.26, 0.25, 0.07, 18]} color="#D66E46" outline={0.008} position={[0, 0.42, 0]} />
      <MCyl args={[0.025, 0.032, 0.42, 10]} color="#4B321C" outline={0.006} position={[0, 0.60, 0]} />
      {[[-0.18, 0.66, 0.06, 0.45, 0], [0.19, 0.72, -0.05, -0.42, 1], [-0.08, 0.88, -0.08, 0.18, 1], [0.10, 0.94, 0.08, -0.16, 0], [0, 1.06, 0.02, 0.04, 1]]
        .map(([x, y, z, rz, m], i) => (
          <RicksInked key={i} geo={leafGeo} mat={m ? leafMatB : leafMatA} position={[x, y, z]} rotation={[0, i * 0.7, rz]} scale={[1.18, 0.64, 0.82]} outline={0.009} />
        ))}
    </group>
  );
};

// ======================================================================================
// SET 1A: SUNLIT STANFORD PHYSIOLOGY STUDIO (9:16 Vertical · Reel #1)
// ======================================================================================
export const HeartLabSet = ({showCast = true}) => {
  setRicksLight({dir: [-0.58, 0.68, 0.45], key: '#FFE285', keyI: 1.12, amb: '#6EB4D8', ambI: 0.46});
  const mintWall = useMemo(() => makeCinderblockTex('#5DC28C', '#2E7250', [4.5, 3.6]), []);
  const woodFloor = useMemo(() => makeWoodPlankTex('#B67944', '#5A3418', [4.0, 4.0], 7), []);

  const ecgTex = useMemo(() => makePanelTex('ecg_monitor_v3', 640, 400, (c, W, H) => {
    c.fillStyle = '#0B1826'; c.fillRect(0, 0, W, H);
    c.strokeStyle = 'rgba(64,230,188,0.14)'; c.lineWidth = 2;
    for (let x = 0; x < W; x += 32) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); }
    for (let y = 0; y < H; y += 32) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
    c.fillStyle = '#E63946'; c.fillRect(28, 24, 276, 54);
    c.fillStyle = '#FFFFFF'; c.font = 'bold 28px Arial'; c.textAlign = 'center';
    c.fillText('INHALE  ▲ 96 BPM', 166, 61);
    c.fillStyle = '#18B692'; c.fillRect(336, 24, 276, 54);
    c.fillStyle = '#FFFFFF';
    c.fillText('EXHALE  ▼ 64 BPM', 474, 61);
    c.lineWidth = 7; c.lineCap = 'round'; c.lineJoin = 'round';
    c.strokeStyle = '#FF4D5E';
    c.beginPath();
    [[34, 242], [72, 242], [88, 134], [104, 286], [120, 242], [156, 242], [172, 128], [188, 290], [204, 242], [240, 242], [256, 138], [272, 284], [292, 242]]
      .forEach(([x, y], i) => i === 0 ? c.moveTo(x, y) : c.lineTo(x, y));
    c.stroke();
    c.strokeStyle = '#38F2C0';
    c.beginPath();
    [[298, 242], [386, 242], [408, 168], [430, 272], [452, 242], [552, 242], [574, 174], [596, 264]]
      .forEach(([x, y], i) => i === 0 ? c.moveTo(x, y) : c.lineTo(x, y));
    c.stroke();
    c.fillStyle = '#B8E0F2'; c.font = 'bold 22px Arial'; c.textAlign = 'center';
    c.fillText('BREATHE IN = FASTER   ·   LONG EXHALE = BRAKE', W / 2, 366);
  }), []);

  const chartTex = useMemo(() => makePanelTex('stanford_chart_v3', 512, 360, (c, W, H) => {
    c.fillStyle = '#FCF7EA'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#2D1E28'; c.font = 'bold 30px Georgia'; c.textAlign = 'center';
    c.fillText('DAILY MOOD LIFT', W / 2, 52);
    c.fillStyle = '#6A5B68'; c.font = 'bold 18px Arial';
    c.fillText('5 MIN / DAY · STANFORD STUDY', W / 2, 82);
    c.fillStyle = '#7A8CA8'; c.fillRect(68, 186, 148, 114);
    c.strokeStyle = '#2D1E28'; c.lineWidth = 5; c.strokeRect(68, 186, 148, 114);
    c.fillStyle = '#2D1E28'; c.font = 'bold 21px Arial'; c.fillText('MEDITATION', 142, 332);
    c.fillStyle = '#18B692'; c.fillRect(284, 114, 162, 186);
    c.strokeStyle = '#2D1E28'; c.lineWidth = 5; c.strokeRect(284, 114, 162, 186);
    c.fillStyle = '#FFFFFF'; c.font = 'bold 26px Arial'; c.fillText('WINNER', 365, 168);
    c.fillStyle = '#2D1E28'; c.font = 'bold 21px Arial'; c.fillText('DOUBLE SIGH', 365, 332);
  }), []);

  return (
    <group>
      <ambientLight intensity={0.52} color="#B8E4FF" />
      <hemisphereLight args={['#D8F2FF', '#6A543E', 0.85]} />
      <directionalLight position={[-3.8, 5.2, 3.2]} intensity={1.75} color="#FFE080" castShadow shadow-mapSize={[1024, 1024]} />

      {/* Floor + Woven Studio Rug */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[10, 10]} />
        <meshStandardMaterial map={woodFloor.map} bumpMap={woodFloor.bumpMap} bumpScale={0.025} roughness={0.62} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0.22]} receiveShadow>
        <planeGeometry args={[2.9, 2.4]} />
        <meshStandardMaterial color="#DFD2B2" roughness={0.90} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0.22]}>
        <planeGeometry args={[2.6, 2.1]} />
        <meshStandardMaterial color="#C8B994" roughness={0.90} />
      </mesh>

      {/* Tall 9:16 Finished Room Shell: Back Wall + Left Window Wall + Ceiling Crown Trim */}
      <mesh position={[0, 3.4, -2.35]} receiveShadow>
        <planeGeometry args={[10, 7.2]} />
        <meshStandardMaterial map={mintWall.map} bumpMap={mintWall.bumpMap} bumpScale={0.035} roughness={0.76} />
      </mesh>
      <mesh position={[-2.52, 3.4, 0.6]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[7, 7.2]} />
        <meshStandardMaterial map={mintWall.map} bumpMap={mintWall.bumpMap} bumpScale={0.035} roughness={0.78} />
      </mesh>
      <MBox size={[10, 0.78, 0.12]} color="#EFE8D8" outline={0.010} position={[0, 0.39, -2.29]} />
      <MBox size={[10, 0.09, 0.16]} color="#DDD4C0" outline={0.008} position={[0, 0.80, -2.27]} />
      <MBox size={[10, 0.22, 0.24]} color="#EFE8D8" outline={0.008} position={[0, 4.95, -2.25]} />

      {/* Left Venetian-Blind Window casting golden diagonal sunbeam across tall 9:16 room */}
      <SunlitBlindWindow3D position={[-2.44, 2.75, -0.95]} />
      <SunbeamWedge position={[-0.15, 2.55, -2.22]} rotation={[0, 0, -0.28]} size={[5.8, 1.55]} color="#FFE85A" opacity={0.34} />
      <SunbeamWedge position={[-0.45, 2.05, -0.65]} rotation={[0, 0.14, -0.30]} size={[4.8, 1.32]} color="#FFE666" opacity={0.15} />
      <DustMotes center={[0, 2.1, -0.5]} spread={[3.2, 2.6, 2.2]} count={30} color="#FFF4B0" size={0.012} />

      {/* UPPER VERTICAL TIER (Cleanly stacked inside 9:16 width!): Clock + Stanford Chart + Bookshelf */}
      <WallClock3D position={[-1.25, 3.48, -2.24]} radius={0.30} hour={10} minute={10} rimColor="#D93832" />
      <FramedBoard pos={[0.42, 3.38, -2.24]} size={[1.42, 0.98]} frameCol="#6B4020" tex={chartTex} />
      <Bookshelf3D position={[1.76, 0, -1.96]} scale={0.94} />

      {/* MID-PLANE HERO PROP: Rolling Steel Medical ECG Cart centered cleanly above characters! */}
      <group position={[-0.36, 0, -1.24]}>
        <MBox size={[1.82, 1.15, 0.16]} color="#263244" outline={0.012} position={[0, 2.08, 0]} />
        <mesh position={[0, 2.08, 0.088]}><planeGeometry args={[1.66, 1.02]} /><meshBasicMaterial map={ecgTex} toneMapped={false} /></mesh>
        <MCyl args={[0.04, 0.04, 1.48, 12]} color="#90A0B8" outline={0.006} position={[-0.64, 0.80, 0]} />
        <MCyl args={[0.04, 0.04, 1.48, 12]} color="#90A0B8" outline={0.006} position={[0.64, 0.80, 0]} />
        <MBox size={[1.46, 0.08, 0.56]} color="#425066" outline={0.009} position={[0, 0.72, 0]} />
        <MBox size={[1.46, 0.08, 0.56]} color="#323D50" outline={0.009} position={[0, 0.16, 0]} />
        <MBox size={[0.38, 0.22, 0.28]} color="#EAEFF5" outline={0.008} position={[-0.36, 0.87, 0.02]} />
        <mesh position={[-0.24, 0.90, 0.17]}><sphereGeometry args={[0.026, 10, 8]} /><meshBasicMaterial color="#38F2C0" toneMapped={false} /></mesh>
      </group>
      <PottedPlant3D position={[-1.78, 0, -1.55]} scale={1.10} />

      {/* FOREGROUND ANCHOR CORNERS (z = +1.45, clean framing for lower IG safe area!) */}
      <group position={[-1.45, 0, 1.55]} rotation={[0, 0.28, 0]}>
        <MBox size={[0.92, 0.62, 0.62]} color="#D2D9E4" outline={0.012} position={[0, 0.31, 0]} />
        <MBox size={[0.36, 0.06, 0.26]} color="#18B692" outline={0.006} position={[0.14, 0.65, -0.05]} rotation={[0, -0.2, 0]} />
      </group>
      <group position={[1.42, 0, 1.48]}>
        <MCyl args={[0.26, 0.24, 0.08, 22]} color="#2A9D8F" outline={0.010} position={[0, 0.54, 0]} />
        <MCyl args={[0.04, 0.05, 0.50, 14]} color="#526074" outline={0.007} position={[0, 0.27, 0]} />
        <MCyl args={[0.22, 0.24, 0.05, 20]} color="#323C4C" outline={0.008} position={[0, 0.03, 0]} />
      </group>

      {showCast && (
        <>
          <MindPerson role="rage_brain" spec={MIND_CAST.rage_brain} face="gritted" position={[-0.64, 0, 0.32]} rotY={22} armL="fist" armR="fist" legs="wide" lean={6} />
          <ImpactBurstLines position={[-0.64, 1.15, 0.38]} radius={0.30} count={5} color="#FF424E" />
          <MindPerson role="hero" spec={MIND_CAST.hero} face="relieved" position={[0.58, 0, 0.28]} rotY={-18} armL="hips" armR="show" />
        </>
      )}
    </group>
  );
};

// ======================================================================================
// SET 1B: BIOMEDICAL HEART-BRAKE CONTROL VAULT (9:16 Vertical · Reel #1)
// ======================================================================================
export const HeartBrakeCutawaySet = ({showCast = true}) => {
  setRicksLight({dir: [-0.35, 0.76, 0.56], key: '#FFCE80', keyI: 1.10, amb: '#2E6AF0', ambI: 0.52});
  const wallTile = useMemo(() => makeCinderblockTex('#1A3672', '#0B1A42', [4.5, 3.6]), []);
  const floorTile = useMemo(() => makeTileFloorTex('#224286', '#19326A', '#0D1C42', [6, 6], 4), []);

  const heartGeo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, -0.44);
    s.bezierCurveTo(0.62, -0.04, 0.64, 0.50, 0.26, 0.52);
    s.bezierCurveTo(0.08, 0.53, 0, 0.34, 0, 0.26);
    s.bezierCurveTo(0, 0.34, -0.08, 0.53, -0.26, 0.52);
    s.bezierCurveTo(-0.64, 0.50, -0.62, -0.04, 0, -0.44);
    const g = new THREE.ExtrudeGeometry(s, {depth: 0.20, bevelEnabled: true, bevelThickness: 0.07, bevelSize: 0.045, bevelSegments: 4});
    g.center();
    return g;
  }, []);
  const heartMat = useMemo(() => new THREE.MeshStandardMaterial({color: '#F2324A', emissive: '#B81026', emissiveIntensity: 0.42, roughness: 0.26}), []);

  const brakeDialTex = useMemo(() => makePanelTex('brake_dial_v3', 512, 260, (c, W, H) => {
    c.fillStyle = '#0A162C'; c.fillRect(0, 0, W, H);
    c.strokeStyle = '#38F2C0'; c.lineWidth = 10; c.strokeRect(10, 10, W - 20, H - 20);
    c.strokeStyle = '#FF4C5E'; c.lineWidth = 16;
    c.beginPath(); c.arc(118, 165, 68, Math.PI, Math.PI * 1.5); c.stroke();
    c.strokeStyle = '#38F2C0';
    c.beginPath(); c.arc(118, 165, 68, Math.PI * 1.5, Math.PI * 2); c.stroke();
    c.strokeStyle = '#FFE46B'; c.lineWidth = 7; c.lineCap = 'round';
    c.beginPath(); c.moveTo(118, 165); c.lineTo(166, 124); c.stroke();
    c.fillStyle = '#38F2C0'; c.font = 'bold 42px Arial'; c.textAlign = 'left';
    c.fillText('BRAKE: ON', 216, 118);
    c.fillStyle = '#FFE082'; c.font = 'bold 24px Arial';
    c.fillText('EXHALE ACTIVATED', 216, 162);
    c.fillStyle = '#8CC8FF'; c.font = 'bold 20px monospace';
    c.fillText('VAGUS SIGNAL: MAX', 216, 202);
  }), []);

  return (
    <group>
      <ambientLight intensity={0.46} color="#3E76F0" />
      <hemisphereLight args={['#62AEFF', '#0E1C44', 0.82]} />
      <directionalLight position={[-2.6, 5.2, 4.0]} intensity={1.55} color="#FFD896" castShadow />
      <pointLight position={[0, 2.25, -0.3]} color="#FF4862" intensity={3.8} distance={5.8} />
      <pointLight position={[1.2, 1.5, 0.5]} color="#32F5C4" intensity={2.8} distance={5.2} />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[10, 10]} />
        <meshStandardMaterial map={floorTile.map} bumpMap={floorTile.bumpMap} bumpScale={0.02} roughness={0.28} metalness={0.24} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0.72]}>
        <planeGeometry args={[4.2, 0.14]} />
        <meshBasicMaterial color="#FFD438" />
      </mesh>

      {/* Tall Cobalt Vault Walls + Overhead Cyan LED Strips */}
      <mesh position={[0, 3.4, -2.35]} receiveShadow>
        <planeGeometry args={[10, 7.2]} />
        <meshStandardMaterial map={wallTile.map} bumpMap={wallTile.bumpMap} bumpScale={0.04} roughness={0.60} />
      </mesh>
      {[-1.35, 0, 1.35].map((lx, i) => (
        <mesh key={i} position={[lx, 4.05, -1.65]}>
          <boxGeometry args={[1.05, 0.08, 0.14]} />
          <meshBasicMaterial color="#4CF0FF" toneMapped={false} />
        </mesh>
      ))}
      <NeonSign3D position={[0, 3.48, -2.22]} size={[2.55, 0.48]} text="HEART BRAKE" subtext="INHALE = FAST  ·  EXHALE = SLOW" border="#38F2C0" textCol="#FFFFFF" bg="#0E1B3A" />

      {/* Twin Pressurized Bio-Lung Cylinders tucked cleanly inside 9:16 width! */}
      {[-1.36, 1.36].map((lx, idx) => (
        <group key={idx} position={[lx, 0, -1.55]}>
          <MCyl args={[0.42, 0.46, 0.34, 24]} color="#283C68" outline={0.012} position={[0, 0.17, 0]} />
          <MCyl args={[0.42, 0.42, 0.24, 24]} color="#283C68" outline={0.012} position={[0, 2.86, 0]} />
          <mesh position={[0, 1.60, 0]}>
            <cylinderGeometry args={[0.36, 0.36, 2.38, 24]} />
            <meshStandardMaterial color="#70D6FF" emissive="#18609A" emissiveIntensity={0.38} roughness={0.18} transparent opacity={0.42} />
          </mesh>
          <mesh position={[0, 1.60, 0]}>
            <capsuleGeometry args={[0.20, 0.88, 12, 20]} />
            <meshStandardMaterial color="#48D8FF" emissive="#22A4E8" emissiveIntensity={0.62} roughness={0.28} />
          </mesh>
          {[1.05, 1.60, 2.15].map((ry, ri) => (
            <mesh key={ri} position={[0, ry, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.38, 0.022, 10, 28]} />
              <meshBasicMaterial color="#38F2C0" toneMapped={false} />
            </mesh>
          ))}
        </group>
      ))}

      <ThermalPipeVFX position={[-0.76, 2.14, -1.35]} length={0.78} radius={0.044} />
      <ThermalPipeVFX position={[0.76, 2.14, -1.35]} length={0.78} radius={0.044} />

      {/* Center Brass-Ringed Sculpted Heart */}
      <group position={[0, 2.08, -1.18]}>
        <RicksInked geo={heartGeo} mat={heartMat} outline={0.016} />
        <mesh position={[0, 0.02, -0.04]}>
          <torusGeometry args={[0.70, 0.052, 14, 36]} />
          <meshStandardMaterial color="#E6B230" metalness={0.78} roughness={0.22} />
        </mesh>
        <mesh position={[0, 0.02, 0.14]}>
          <torusGeometry args={[0.60, 0.020, 10, 36]} />
          <meshBasicMaterial color="#FF687A" toneMapped={false} />
        </mesh>
        <MCyl args={[0.14, 0.22, 1.32, 18]} color="#25365E" outline={0.011} position={[0, -1.36, 0]} />
        <MCyl args={[0.60, 0.66, 0.16, 24]} color="#1C2C50" outline={0.011} position={[0, -1.96, 0]} />
      </group>

      {/* Industrial HEART-BRAKE CONTROL CONSOLE (Lower-Right inside 9:16 safe zone!) */}
      <group position={[0.72, 0, 0.22]} rotation={[0, -0.24, 0]}>
        <MBox size={[1.12, 0.84, 0.62]} color="#243458" outline={0.012} position={[0, 0.42, 0]} />
        <MBox size={[1.16, 0.09, 0.68]} color="#364C7C" outline={0.010} position={[0, 0.86, 0]} />
        <FramedBoard pos={[0, 0.44, 0.33]} size={[0.98, 0.48]} frameCol="#14203C" tex={brakeDialTex} glow />
        <MBox size={[0.14, 0.08, 0.40]} color="#141C32" outline={0.006} position={[0.30, 0.93, 0]} />
        <group position={[0.30, 0.94, 0]} rotation={[-0.42, 0, 0]}>
          <MCyl args={[0.034, 0.042, 0.58, 14]} color="#E2EAF6" outline={0.008} position={[0, 0.28, 0]} />
          <MCyl args={[0.052, 0.052, 0.24, 16]} color="#2CE8B8" outline={0.009} position={[0, 0.58, 0]} rotation={[0, 0, Math.PI / 2]} />
        </group>
      </group>

      <DustMotes center={[0, 2.0, -0.3]} spread={[3.4, 2.8, 2.2]} count={28} color="#8AF5E4" size={0.012} />

      {showCast && (
        <MindPerson role="hero" spec={MIND_CAST.hero} face="calm" position={[-0.72, 0, 0.30]} rotY={24} armL="hips" armR="show" />
      )}
    </group>
  );
};

// ======================================================================================
// SET 2A: WARM AMBER GALLERY STUDY & NIGHT WINDOW (9:16 Vertical · Reel #2)
// ======================================================================================
export const AgedPhotoStudySet = ({showCast = true}) => {
  setRicksLight({dir: [-0.45, 0.72, 0.55], key: '#FFCA78', keyI: 1.14, amb: '#4D78D8', ambI: 0.42});
  const brick = useMemo(() => makeBrickTex('#A44A2B', '#4A2012', [4.5, 3.6], 20), []);
  const wood = useMemo(() => makeWoodPlankTex('#7E441E', '#301608', [3.2, 2.2], 7), []);
  const floor = useMemo(() => makeWoodPlankTex('#683618', '#281106', [4.5, 4.5], 8), []);

  const agedPortraitTex = useMemo(() => makePanelTex('aged_70_portrait_v3', 512, 640, (c, W, H) => {
    const gr = c.createRadialGradient(W / 2, H * 0.42, 40, W / 2, H * 0.42, W * 0.65);
    gr.addColorStop(0, '#2F5B64'); gr.addColorStop(1, '#10242A');
    c.fillStyle = gr; c.fillRect(0, 0, W, H);
    const aura = c.createRadialGradient(W / 2, H * 0.40, 20, W / 2, H * 0.40, 175);
    aura.addColorStop(0, 'rgba(255,222,126,0.48)'); aura.addColorStop(1, 'rgba(255,222,126,0)');
    c.fillStyle = aura; c.fillRect(0, 0, W, H);
    c.fillStyle = '#1A7C80'; c.strokeStyle = PLUM_HEX; c.lineWidth = 10;
    c.beginPath(); c.ellipse(W / 2, H * 0.86, 155, 130, 0, Math.PI, Math.PI * 2); c.fill(); c.stroke();
    c.fillStyle = '#FAF2E2'; c.beginPath(); c.moveTo(W / 2 - 46, H * 0.68); c.lineTo(W / 2 + 46, H * 0.68); c.lineTo(W / 2, H * 0.88); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#FFEBD2';
    c.beginPath(); c.ellipse(W / 2, H * 0.42, 118, 126, 0, 0, Math.PI * 2); c.fill(); c.stroke();
    c.fillStyle = '#DCE2EC';
    c.beginPath(); c.arc(W / 2, H * 0.35, 118, Math.PI * 1.06, Math.PI * 1.94); c.quadraticCurveTo(W / 2 + 40, H * 0.25, W / 2 - 120, H * 0.35); c.fill(); c.stroke();
    c.strokeStyle = PLUM_HEX; c.lineWidth = 7;
    [-44, 44].forEach((dx) => {
      c.beginPath(); c.arc(W / 2 + dx, H * 0.42, 28, 0, Math.PI * 2); c.stroke();
      c.fillStyle = PLUM_HEX; c.beginPath(); c.ellipse(W / 2 + dx, H * 0.42, 8, 12, 0, 0, Math.PI * 2); c.fill();
      c.strokeStyle = 'rgba(120,86,74,0.55)'; c.lineWidth = 3.5;
      c.beginPath(); c.arc(W / 2 + dx * 1.65, H * 0.43, 14, dx < 0 ? -0.6 : 2.5, dx < 0 ? 0.6 : 3.7); c.stroke();
      c.strokeStyle = PLUM_HEX; c.lineWidth = 7;
    });
    c.beginPath(); c.moveTo(W / 2 - 16, H * 0.42); c.lineTo(W / 2 + 16, H * 0.42); c.stroke();
    c.strokeStyle = '#BAC4D4'; c.lineWidth = 10; c.lineCap = 'round';
    c.beginPath(); c.moveTo(W / 2 - 66, H * 0.33); c.lineTo(W / 2 - 22, H * 0.32); c.stroke();
    c.beginPath(); c.moveTo(W / 2 + 22, H * 0.32); c.lineTo(W / 2 + 66, H * 0.33); c.stroke();
    c.strokeStyle = PLUM_HEX; c.lineWidth = 7;
    c.beginPath(); c.arc(W / 2, H * 0.48, 36, 0.22 * Math.PI, 0.78 * Math.PI); c.stroke();
    c.fillStyle = '#E6B230'; c.fillRect(88, H - 84, W - 176, 56);
    c.strokeStyle = PLUM_HEX; c.lineWidth = 6; c.strokeRect(88, H - 84, W - 176, 56);
    c.fillStyle = '#2D1E28'; c.font = 'bold 34px Georgia'; c.textAlign = 'center';
    c.fillText('YOU · AGE 70', W / 2, H - 44);
  }), []);

  return (
    <group>
      <ambientLight intensity={0.42} color="#6486D8" />
      <hemisphereLight args={['#FFD89A', '#341D12', 0.68]} />
      <directionalLight position={[-3.2, 5.2, 3.6]} intensity={1.70} color="#FFD28A" castShadow shadow-mapSize={[1024, 1024]} />
      <pointLight position={[1.8, 2.8, -1.6]} color="#3A7BFF" intensity={3.2} distance={6.5} />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[10, 10]} />
        <meshStandardMaterial map={floor.map} bumpMap={floor.bumpMap} bumpScale={0.025} roughness={0.60} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0.22]} receiveShadow>
        <planeGeometry args={[2.9, 2.5]} />
        <meshStandardMaterial color="#8E2430" roughness={0.88} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0.22]}>
        <planeGeometry args={[2.55, 2.15]} />
        <meshStandardMaterial color="#B53844" roughness={0.88} />
      </mesh>

      {/* Tall Brick Walls + Oak Wainscot + Dark Timber Ceiling Crown */}
      <mesh position={[0, 3.4, -2.4]} receiveShadow>
        <planeGeometry args={[10, 7.2]} />
        <meshStandardMaterial map={brick.map} bumpMap={brick.bumpMap} bumpScale={0.045} roughness={0.82} />
      </mesh>
      <mesh position={[-2.58, 3.4, 0.6]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[7, 7.2]} />
        <meshStandardMaterial map={brick.map} bumpMap={brick.bumpMap} bumpScale={0.045} roughness={0.84} />
      </mesh>
      <mesh position={[0, 0.62, -2.34]} receiveShadow>
        <boxGeometry args={[10, 1.24, 0.12]} />
        <meshStandardMaterial map={wood.map} bumpMap={wood.bumpMap} bumpScale={0.025} roughness={0.66} />
      </mesh>
      <MBox size={[10, 0.10, 0.18]} color="#4B2610" outline={0.008} position={[0, 1.26, -2.31]} />
      <MBox size={[10, 0.24, 0.26]} color="#4B2610" outline={0.008} position={[0, 4.95, -2.26]} />

      {/* Left Bookshelf + Right Cobalt Moon Window tucked cleanly into 9:16 vertical composition! */}
      <Bookshelf3D position={[-1.82, 0, -2.02]} scale={0.92} woodCol="#804620" darkCol="#4A2410" />
      <NightCityWindow3D position={[1.48, 2.95, -2.32]} size={[1.38, 1.72]} frameCol="#4B2610" />

      {/* Dual Amber Sconces + Centerpiece Museum-Lit "YOU · AGE 70" Portrait */}
      <WallSconce3D position={[-1.22, 3.35, -2.20]} coneHeight={2.5} />
      <WallSconce3D position={[0.45, 3.35, -2.20]} coneHeight={2.5} />
      <FramedBoard pos={[-0.38, 2.75, -2.24]} size={[1.18, 1.48]} frameCol="#DC9C24" tex={agedPortraitTex} />
      <MCyl args={[0.03, 0.03, 0.62, 14]} color="#E6B230" outline={0.006} position={[-0.38, 3.60, -2.08]} rotation={[0, 0, Math.PI / 2]} />
      <StarSparkle position={[0.22, 3.48, -2.10]} scale={0.34} />

      {/* MID-PLANE: Velvet 2X SAVINGS Gold Pedestal (Right-Back) + Cozy Lamp Table (Left-Back) */}
      <group position={[1.08, 0, -1.12]}>
        <MBox size={[1.12, 0.78, 0.72]} color="#4E2A14" outline={0.012} position={[0, 0.39, 0]} />
        <MBox size={[1.18, 0.08, 0.78]} color="#9E2434" outline={0.009} position={[0, 0.80, 0]} />
        <GlintGoldBar position={[-0.20, 0.89, 0.05]} scale={1.12} />
        <GlintGoldBar position={[0.20, 0.89, 0.05]} scale={1.12} />
        <GlintGoldBar position={[-0.20, 1.02, 0.05]} scale={1.12} />
        <GlintGoldBar position={[0.20, 1.02, 0.05]} scale={1.12} sparkle />
        <GlintGoldBar position={[0.0, 1.15, 0.05]} scale={1.12} sparkle />
        <NeonSign3D position={[0, 1.62, -0.15]} size={[1.18, 0.34]} text="2X SAVINGS" border="#F5B428" textCol="#FFE875" bg="#1E120E" />
      </group>
      <group position={[-1.18, 0, -0.95]}>
        <MCyl args={[0.46, 0.46, 0.08, 24]} color="#8F5226" outline={0.010} position={[0, 0.74, 0]} />
        <MCyl args={[0.06, 0.14, 0.72, 16]} color="#361E12" outline={0.010} position={[0, 0.36, 0]} />
        <MCyl args={[0.10, 0.18, 0.20, 18]} color="#F2D078" outline={0.008} position={[-0.10, 1.06, -0.06]} />
        <MCyl args={[0.04, 0.07, 0.22, 14]} color="#C88E28" outline={0.006} position={[-0.10, 0.88, -0.06]} />
      </group>

      {/* FOREGROUND ANCHOR CORNERS: Tufted Leather Armchairs */}
      <group position={[-1.48, 0, 1.48]} rotation={[0, 0.58, 0]}>
        <MBox size={[0.88, 0.42, 0.72]} color="#A85228" outline={0.012} position={[0, 0.22, 0]} />
        <MBox size={[0.88, 0.62, 0.18]} color="#8C401E" outline={0.012} position={[0, 0.58, -0.28]} />
      </group>
      <group position={[1.48, 0, 1.48]} rotation={[0, -0.58, 0]}>
        <MBox size={[0.88, 0.42, 0.72]} color="#A85228" outline={0.012} position={[0, 0.22, 0]} />
        <MBox size={[0.88, 0.62, 0.18]} color="#8C401E" outline={0.012} position={[0, 0.58, -0.28]} />
      </group>
      <DustMotes center={[0, 2.2, -0.4]} spread={[3.4, 2.6, 2.4]} count={26} color="#FFE49E" size={0.012} />

      {showCast && (
        <>
          <MindPerson role="hero" spec={MIND_CAST.hero} face="panic" position={[-0.62, 0, 0.32]} rotY={24} armL="hips" armR="show" />
          <MindPerson role="future_self" spec={MIND_CAST.future_self} face="warm" position={[0.62, 0, 0.28]} rotY={-24} armL="behind" armR="hold" propR={<WarmMugProp />} />
          <pointLight position={[0.62, 1.35, -0.20]} intensity={1.8} color="#FFD478" distance={2.8} />
        </>
      )}
    </group>
  );
};

// ======================================================================================
// SET 2B: ELECTRIC COBALT HOSPITAL fMRI SUITE (9:16 Vertical · Reel #2)
// ======================================================================================
export const BrainScanLabSet = ({showCast = true}) => {
  setRicksLight({dir: [-0.38, 0.74, 0.56], key: '#FFD48C', keyI: 1.12, amb: '#3A76F2', ambI: 0.48});
  const wall = useMemo(() => makeCinderblockTex('#1D3C8A', '#0E1F52', [4.5, 3.6]), []);
  const floor = useMemo(() => makeTileFloorTex('#1C3470', '#152A5C', '#0A1638', [6, 6], 4), []);

  const brainScreenTex = useMemo(() => makePanelTex('fmri_brain_compare_v3', 768, 360, (c, W, H) => {
    c.fillStyle = '#081226'; c.fillRect(0, 0, W, H);
    const drawBrain = (cx, cy, lit) => {
      if (lit) {
        const g = c.createRadialGradient(cx, cy, 12, cx, cy, 95);
        g.addColorStop(0, '#FFF8C4'); g.addColorStop(0.45, '#FFB828'); g.addColorStop(1, 'rgba(255,140,20,0)');
        c.fillStyle = g; c.beginPath(); c.arc(cx, cy, 95, 0, Math.PI * 2); c.fill();
      }
      c.fillStyle = lit ? '#FFCA48' : '#1E2C50';
      c.strokeStyle = lit ? '#FFF4B0' : '#4E6AA8';
      c.lineWidth = 5;
      [-26, 26].forEach((dx) => {
        c.beginPath(); c.ellipse(cx + dx, cy, 34, 52, 0, 0, Math.PI * 2); c.fill(); c.stroke();
      });
      if (lit) {
        c.fillStyle = '#FFFFFF';
        c.beginPath(); c.arc(cx, cy - 12, 16, 0, Math.PI * 2); c.fill();
      }
    };
    c.strokeStyle = '#FFD24C'; c.lineWidth = 7; c.strokeRect(20, 20, 348, 320);
    drawBrain(194, 140, true);
    c.fillStyle = '#FFE880'; c.font = 'bold 30px Arial'; c.textAlign = 'center';
    c.fillText('YOU TODAY', 194, 276);
    c.fillStyle = '#FFFFFF'; c.font = 'bold 20px Arial';
    c.fillText('"ME" SPOT: BRIGHT GOLD', 194, 312);
    c.strokeStyle = '#3F5C98'; c.lineWidth = 7; c.strokeRect(400, 20, 348, 320);
    drawBrain(574, 140, false);
    c.fillStyle = '#92AEE0'; c.font = 'bold 30px Arial';
    c.fillText('YOU IN 10 YEARS', 574, 276);
    c.fillStyle = '#FF5C6C'; c.font = 'bold 20px Arial';
    c.fillText('DARK = "STRANGER"', 574, 312);
  }), []);

  const ctrlTex = useMemo(() => makePanelTex('fmri_ctrl_win_v3', 384, 240, (c, W, H) => {
    c.fillStyle = '#2A3658'; c.fillRect(0, 0, W, H);
    const gr = c.createLinearGradient(0, 0, 0, H);
    gr.addColorStop(0, '#4E3C2C'); gr.addColorStop(1, '#242030');
    c.fillStyle = gr; c.fillRect(10, 10, W - 20, H - 20);
    c.fillStyle = '#102438'; c.fillRect(42, 84, 118, 82); c.strokeStyle = '#38F0FF'; c.lineWidth = 4; c.strokeRect(42, 84, 118, 82);
    c.fillStyle = '#102438'; c.fillRect(184, 84, 118, 82); c.strokeStyle = '#FFE066'; c.strokeRect(184, 84, 118, 82);
    c.fillStyle = '#FFCA62'; c.fillRect(24, 174, W - 48, 46);
    c.fillStyle = 'rgba(180,235,255,0.16)';
    c.beginPath(); c.moveTo(60, 0); c.lineTo(130, 0); c.lineTo(40, H); c.lineTo(-20, H); c.closePath(); c.fill();
  }), []);

  const cartScanTex = useMemo(() => makePanelTex('fmri_cart_screen_v3', 256, 160, (c, W, H) => {
    c.fillStyle = '#09182E'; c.fillRect(0, 0, W, H);
    c.strokeStyle = '#38F0FF'; c.lineWidth = 5; c.strokeRect(5, 5, W - 10, H - 10);
    c.fillStyle = '#38F0FF'; c.font = 'bold 18px monospace'; c.fillText('fMRI LIVE · 3.0T', 18, 32);
    c.strokeStyle = '#52FFAA'; c.lineWidth = 4; c.beginPath();
    for (let x = 18; x < W - 18; x += 10) {
      const y = 84 + Math.sin(x * 0.16) * 20 + Math.cos(x * 0.35) * 10;
      x === 18 ? c.moveTo(x, y) : c.lineTo(x, y);
    }
    c.stroke();
    c.fillStyle = '#FFE46B'; c.font = 'bold 16px monospace'; c.fillText('mPFC: LOW MATCH', 18, 138);
  }), []);

  return (
    <group>
      <ambientLight intensity={0.48} color="#447EFF" />
      <hemisphereLight args={['#7AB8FF', '#101C44', 0.84]} />
      <directionalLight position={[-2.8, 5.4, 3.8]} intensity={1.65} color="#FFD892" castShadow />
      <pointLight position={[0, 2.2, -0.3]} intensity={2.8} color="#3CE8FF" distance={6.5} />
      <pointLight position={[-2.2, 2.4, -1.0]} intensity={2.6} color="#FFC264" distance={5.0} />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[10, 10]} />
        <meshStandardMaterial map={floor.map} bumpMap={floor.bumpMap} bumpScale={0.018} roughness={0.30} metalness={0.22} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, -0.58]}>
        <ringGeometry args={[1.32, 1.42, 40]} />
        <meshBasicMaterial color="#FFD438" />
      </mesh>

      <mesh position={[0, 3.4, -2.35]}>
        <planeGeometry args={[10, 7.2]} />
        <meshStandardMaterial map={wall.map} bumpMap={wall.bumpMap} bumpScale={0.03} roughness={0.68} />
      </mesh>
      <mesh position={[-2.50, 3.4, 0.6]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[7, 7.2]} />
        <meshStandardMaterial map={wall.map} bumpMap={wall.bumpMap} bumpScale={0.03} roughness={0.72} />
      </mesh>
      {[-1.35, 0, 1.35].map((lx, i) => (
        <mesh key={i} position={[lx, 4.08, -1.65]}>
          <boxGeometry args={[1.05, 0.08, 0.14]} />
          <meshBasicMaterial color="#6CEBFF" toneMapped={false} />
        </mesh>
      ))}
      <FramedBoard pos={[-2.42, 2.32, -1.25]} rot={[0, Math.PI / 2, 0]} size={[1.55, 1.05]} frameCol="#2A3C6E" tex={ctrlTex} glow />

      {/* Overhead Dual-Hemisphere Brain Comparison Console (100% inside 9:16 width!) */}
      <FramedBoard pos={[0, 3.12, -2.22]} size={[2.76, 1.30]} frameCol="#1A2C58" tex={brainScreenTex} glow />

      {/* Sculpted Hospital fMRI Scanner Gantry + Sliding Patient Bed */}
      <group position={[0, 0, -1.25]}>
        <MBox size={[1.88, 1.62, 0.96]} color="#E8EEF8" outline={0.014} position={[0, 0.88, -0.18]} />
        <MBox size={[2.02, 0.24, 1.12]} color="#C8D4E8" outline={0.012} position={[0, 0.12, -0.14]} />
        <MBox size={[1.90, 0.14, 0.98]} color="#2094B8" outline={0.008} position={[0, 1.54, -0.18]} />
        <mesh position={[0, 0.86, 0.31]}><circleGeometry args={[0.55, 36]} /><meshBasicMaterial color="#0A142C" /></mesh>
        <mesh position={[0, 0.86, 0.32]}><torusGeometry args={[0.55, 0.055, 14, 36]} /><meshBasicMaterial color="#38F0FF" toneMapped={false} /></mesh>
        <MBox size={[0.66, 0.10, 1.14]} color="#32589C" outline={0.009} position={[0, 0.56, 0.68]} />
        <MBox size={[0.54, 0.46, 0.68]} color="#D6DFEE" outline={0.011} position={[0, 0.26, 0.80]} />
      </group>

      {/* Right Live Telemetry Cart tucked cleanly into 9:16 right edge */}
      <group position={[1.48, 0, -0.82]} rotation={[0, -0.35, 0]}>
        <MBox size={[0.82, 0.95, 0.50]} color="#283E72" outline={0.011} position={[0, 0.48, 0]} />
        <MBox size={[0.82, 0.54, 0.12]} color="#162448" outline={0.009} position={[0, 1.24, 0]} />
        <mesh position={[0, 1.24, 0.068]}><planeGeometry args={[0.72, 0.45]} /><meshBasicMaterial map={cartScanTex} toneMapped={false} /></mesh>
      </group>
      {[-1.52, 1.52].map((bx, i) => (
        <group key={i} position={[bx, 0, 1.48]}>
          <MCyl args={[0.08, 0.08, 0.78, 16]} color="#1C306E" outline={0.010} position={[0, 0.39, 0]} />
          <MCyl args={[0.086, 0.086, 0.12, 16]} color="#FFD63A" outline={0.006} position={[0, 0.62, 0]} />
        </group>
      ))}
      <DustMotes center={[0, 2.0, -0.3]} spread={[3.4, 2.6, 2.2]} count={24} color="#8CEBFF" size={0.012} />

      {showCast && (
        <>
          <MindPerson role="hero" spec={MIND_CAST.hero} face="spiral" position={[-0.78, 0, 0.36]} rotY={26} armL="hips" armR="show" />
          <MindPerson role="doubter" spec={MIND_CAST.doubter} face="smirk" position={[0.78, 0, 0.34]} rotY={-26} armL="hips" armR="behind" />
        </>
      )}
    </group>
  );
};

// ======================================================================================
// SET 3A: TWILIGHT DREAMER LOFT & CITY SKYLINE (9:16 Vertical · Reel #3)
// ======================================================================================
export const DaydreamLoungeSet = ({showCast = true}) => {
  setRicksLight({dir: [-0.42, 0.72, 0.56], key: '#FFCA82', keyI: 1.12, amb: '#5E72E8', ambI: 0.44});
  const wall = useMemo(() => makeBrickTex('#343266', '#1A193C', [4.5, 3.6], 16), []);
  const floor = useMemo(() => makeWoodPlankTex('#5E3A26', '#24140C', [4.5, 4.5], 7), []);
  const cloudPuffGeo = useMemo(() => new THREE.SphereGeometry(1, 20, 16), []);
  const cloudMat = useMemo(() => ricksToonMat('#F4F6FF', {tint: 0.14, shadowLo: 0.88}), []);

  const energyDownTex = useMemo(() => makePanelTex('energy_drop_v3', 360, 500, (c, W, H) => {
    c.fillStyle = '#0F162E'; c.fillRect(0, 0, W, H);
    c.strokeStyle = '#5C8AF0'; c.lineWidth = 9; c.strokeRect(10, 10, W - 20, H - 20);
    c.fillStyle = '#A8CCFF'; c.font = 'bold 28px Arial'; c.textAlign = 'center';
    c.fillText('BLOOD PRESSURE', W / 2, 58);
    c.fillStyle = '#6E9CFF'; c.font = 'bold 24px Arial';
    c.fillText('& DRIVE METER', W / 2, 90);
    c.fillStyle = '#1D294A'; c.fillRect(122, 120, 116, 252);
    c.fillStyle = '#4B8BFF'; c.fillRect(130, 300, 100, 64);
    c.fillStyle = '#FF5266'; c.font = 'bold 54px Arial'; c.fillText('▼', W / 2, 245);
    c.fillStyle = '#FF6C7E'; c.font = 'bold 28px Arial'; c.fillText('POWERING DOWN', W / 2, 424);
    c.fillStyle = '#D4E0F8'; c.font = 'bold 22px Arial'; c.fillText('JOB OFFERS: LOW', W / 2, 458);
  }), []);

  return (
    <group>
      <ambientLight intensity={0.44} color="#6E82E8" />
      <hemisphereLight args={['#9AB2FF', '#22183A', 0.78]} />
      <directionalLight position={[-2.8, 5.2, 3.6]} intensity={1.45} color="#FFD494" castShadow />
      <pointLight position={[-0.25, 2.85, 0.1]} intensity={2.8} color="#FFC266" distance={6.0} />
      <pointLight position={[-1.6, 2.6, -1.6]} intensity={2.6} color="#4A88FF" distance={6.0} />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[10, 10]} />
        <meshStandardMaterial map={floor.map} bumpMap={floor.bumpMap} bumpScale={0.02} roughness={0.74} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0.22]} receiveShadow>
        <planeGeometry args={[2.9, 2.5]} />
        <meshStandardMaterial color="#4B3E7A" roughness={0.90} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0.22]}>
        <planeGeometry args={[2.55, 2.15]} />
        <meshStandardMaterial color="#625298" roughness={0.90} />
      </mesh>

      <mesh position={[0, 3.4, -2.4]} receiveShadow>
        <planeGeometry args={[10, 7.2]} />
        <meshStandardMaterial map={wall.map} bumpMap={wall.bumpMap} bumpScale={0.04} roughness={0.82} />
      </mesh>
      <MBox size={[10, 0.30, 0.10]} color="#221E42" outline={0.008} position={[0, 0.15, -2.34]} />
      <MBox size={[10, 0.24, 0.24]} color="#221E42" outline={0.008} position={[0, 4.18, -2.26]} />

      {/* Midnight Skyline Window (Upper-Left) + Warm Brass Pendant */}
      <NightCityWindow3D position={[-1.35, 2.86, -2.32]} size={[1.40, 1.72]} frameCol="#2B244C" />
      <group position={[-1.08, 3.85, -0.55]}>
        <MCyl args={[0.018, 0.018, 0.72, 8]} color="#241820" outline={0.004} position={[0, 0.36, 0]} />
        <MCyl args={[0.10, 0.28, 0.22, 22]} color="#E6A23C" outline={0.010} />
        <LampLightCone position={[0, -0.10, 0]} topR={0.20} botR={1.35} height={3.2} color="#FFC668" opacity={0.16} />
      </group>

      {/* Mid-Century Plush Couch w/ Cushions & Throw Pillows */}
      <group position={[-0.36, 0, -1.25]}>
        <MBox size={[2.15, 0.36, 0.90]} color="#C86228" outline={0.012} position={[0, 0.34, 0]} />
        <MBox size={[0.98, 0.18, 0.84]} color="#E07A3C" outline={0.009} position={[-0.51, 0.58, 0.04]} />
        <MBox size={[0.98, 0.18, 0.84]} color="#E07A3C" outline={0.009} position={[0.51, 0.58, 0.04]} />
        <MBox size={[2.15, 0.66, 0.24]} color="#B85420" outline={0.012} position={[0, 0.84, -0.35]} />
        <MBox size={[0.22, 0.62, 0.92]} color="#C05A24" outline={0.011} position={[-1.02, 0.56, 0]} />
        <MBox size={[0.22, 0.62, 0.92]} color="#C05A24" outline={0.011} position={[1.02, 0.56, 0]} />
        {[[-0.96, -0.35], [0.96, -0.35], [-0.96, 0.35], [0.96, 0.35]].map(([lx, lz], i) => (
          <MCyl key={i} args={[0.04, 0.025, 0.18, 12]} color="#422210" outline={0.006} position={[lx, 0.09, lz]} />
        ))}
        <MBox size={[0.34, 0.32, 0.14]} color="#F2C038" outline={0.008} position={[-0.76, 0.82, -0.14]} rotation={[0, 0.18, 0.20]} />
        <MBox size={[0.34, 0.32, 0.14]} color="#2A9D8F" outline={0.008} position={[0.76, 0.82, -0.14]} rotation={[0, -0.18, -0.20]} />
      </group>

      {/* Floating 3D Dream Cloud Bubble stacked cleanly in Upper Center! */}
      <group position={[-0.25, 2.74, -1.05]}>
        {[[-0.42, 0, 0, 0.28], [0, 0.12, 0, 0.36], [0.42, 0, 0, 0.28], [-0.22, -0.14, 0.04, 0.24], [0.22, -0.14, 0.04, 0.24]].map(([x, y, z, r], i) => (
          <RicksInked key={i} geo={cloudPuffGeo} mat={cloudMat} position={[x, y, z]} scale={[r, r, r]} outline={0.01 / r} />
        ))}
        <RicksInked geo={cloudPuffGeo} mat={cloudMat} position={[-0.14, -0.54, 0.12]} scale={[0.09, 0.09, 0.09]} outline={0.09} />
        <RicksInked geo={cloudPuffGeo} mat={cloudMat} position={[-0.20, -0.76, 0.16]} scale={[0.06, 0.06, 0.06]} outline={0.12} />
        <GlintGoldBar position={[0, 0.08, 0.36]} scale={1.22} sparkle />
        <NeonSign3D position={[0, 0.72, 0.10]} size={[1.38, 0.32]} text="DREAM JOB" border="#FFE066" textCol="#FFE878" bg="#1E1838" />
      </group>

      {/* Standing Drive & Blood Pressure Kiosk raised cleanly above Boss's head! */}
      <group position={[1.26, 0, -1.32]} rotation={[0, -0.22, 0]}>
        <MBox size={[0.98, 1.24, 0.54]} color="#1C2648" outline={0.012} position={[0, 0.62, 0]} />
        <FramedBoard pos={[0, 2.08, 0]} size={[0.96, 1.34]} frameCol="#1C2648" tex={energyDownTex} glow />
      </group>

      {/* FOREGROUND Coffee Table w/ Laptop & Unread Résumé Envelopes + Plant */}
      <group position={[-0.28, 0, 1.36]}>
        <MBox size={[1.48, 0.08, 0.64]} color="#7D4822" outline={0.011} position={[0, 0.38, 0]} />
        {[[-0.64, -0.24], [0.64, -0.24], [-0.64, 0.24], [0.64, 0.24]].map(([lx, lz], i) => (
          <MCyl key={i} args={[0.03, 0.022, 0.36, 12]} color="#361E10" outline={0.006} position={[lx, 0.18, lz]} />
        ))}
        <MBox size={[0.36, 0.03, 0.24]} color="#CFD8E8" outline={0.007} position={[-0.32, 0.43, 0]} />
        <MBox size={[0.36, 0.24, 0.025]} color="#28385E" outline={0.007} position={[-0.32, 0.56, -0.11]} rotation={[-0.22, 0, 0]} />
        <MBox size={[0.24, 0.02, 0.16]} color="#FFF5DC" outline={0.005} position={[0.32, 0.43, 0.04]} rotation={[0, 0.25, 0]} />
        <MBox size={[0.24, 0.02, 0.16]} color="#FFE8B0" outline={0.005} position={[0.38, 0.45, -0.04]} rotation={[0, -0.18, 0]} />
      </group>
      <PottedPlant3D position={[-1.62, 0, 1.15]} scale={1.02} potCol="#B85636" />
      <DustMotes center={[0, 2.1, -0.4]} spread={[3.4, 2.6, 2.2]} count={24} color="#D8C4FF" size={0.012} />

      {showCast && (
        <>
          <MindPerson role="hero_f" spec={MIND_CAST.hero_f} face="manifest" position={[-0.48, 0, 0.24]} rotY={14} armL="hips" armR="wave" />
          <MindPerson role="boss" spec={MIND_CAST.boss} face="stern" position={[0.68, 0, 0.26]} rotY={-24} armL="behind" armR="hold" propR={<ClipboardProp />} />
        </>
      )}
    </group>
  );
};

// ======================================================================================
// SET 3B: GOLDEN SUNRISE ACTION WAR-ROOM (9:16 Vertical · Reel #3)
// ======================================================================================
export const ActionWarRoomSet = ({showCast = true}) => {
  setRicksLight({dir: [-0.55, 0.70, 0.46], key: '#FFDC84', keyI: 1.16, amb: '#6EA4E8', ambI: 0.44});
  const wall = useMemo(() => makeCinderblockTex('#E2A258', '#985E22', [4.5, 3.6]), []);
  const floor = useMemo(() => makeWoodPlankTex('#98582A', '#3E1F0C', [4.2, 4.2], 7), []);

  const woopBoardTex = useMemo(() => makePanelTex('woop_action_board_v3', 768, 420, (c, W, H) => {
    c.fillStyle = '#FFFBF2'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#2D1E28'; c.fillRect(0, 0, W, 68);
    c.fillStyle = '#FFE26A'; c.font = 'bold 34px Arial'; c.textAlign = 'center';
    c.fillText('TURN IMAGINATION INTO ACTION', W / 2, 46);
    const cols = [
      {x: 24,  bg: '#FFF2CC', bd: '#E6A21E', num: '1. THE WIN',   sub: 'Picture the goal', icon: '★', ic: '#E6A21E'},
      {x: 274, bg: '#FFE2E0', bd: '#D93832', num: '2. OBSTACLE',  sub: 'What stops you?',  icon: '■', ic: '#D93832'},
      {x: 524, bg: '#DDF7EC', bd: '#1AA678', num: '3. YOUR MOVE', sub: 'Exact first step', icon: '▶', ic: '#1AA678'},
    ];
    cols.forEach((col) => {
      c.fillStyle = col.bg; c.fillRect(col.x, 94, 220, 294);
      c.strokeStyle = col.bd; c.lineWidth = 7; c.strokeRect(col.x, 94, 220, 294);
      c.fillStyle = col.ic; c.font = 'bold 92px Arial'; c.fillText(col.icon, col.x + 110, 220);
      c.fillStyle = '#2D1E28'; c.font = 'bold 26px Arial'; c.fillText(col.num, col.x + 110, 294);
      c.fillStyle = '#584854'; c.font = 'bold 20px Arial'; c.fillText(col.sub, col.x + 110, 336);
    });
  }), []);

  const energyUpTex = useMemo(() => makePanelTex('energy_spike_v3', 360, 500, (c, W, H) => {
    c.fillStyle = '#1B1424'; c.fillRect(0, 0, W, H);
    c.strokeStyle = '#FF9F2E'; c.lineWidth = 9; c.strokeRect(10, 10, W - 20, H - 20);
    c.fillStyle = '#FFE278'; c.font = 'bold 28px Arial'; c.textAlign = 'center';
    c.fillText('DRIVE & ENERGY', W / 2, 58);
    c.fillStyle = '#2E2238'; c.fillRect(122, 92, 116, 266);
    const gr = c.createLinearGradient(0, 358, 0, 102);
    gr.addColorStop(0, '#FF5C28'); gr.addColorStop(0.55, '#FFA822'); gr.addColorStop(1, '#FFF056');
    c.fillStyle = gr; c.fillRect(130, 102, 100, 248);
    c.fillStyle = '#FFFFFF'; c.font = 'bold 48px Arial'; c.fillText('▲', W / 2, 165);
    c.fillStyle = '#48F5B4'; c.font = 'bold 28px Arial'; c.fillText('UNFINISHED', W / 2, 414);
    c.fillStyle = '#FFE875'; c.font = 'bold 26px Arial'; c.fillText('ACTION MODE!', W / 2, 452);
  }), []);

  return (
    <group>
      <ambientLight intensity={0.54} color="#FFE4B4" />
      <hemisphereLight args={['#FFF4D2', '#6A4222', 0.90]} />
      <directionalLight position={[-3.8, 5.2, 3.0]} intensity={1.82} color="#FFE084" castShadow shadow-mapSize={[1024, 1024]} />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[10, 10]} />
        <meshStandardMaterial map={floor.map} bumpMap={floor.bumpMap} bumpScale={0.02} roughness={0.68} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0.22]} receiveShadow>
        <planeGeometry args={[2.9, 2.4]} />
        <meshStandardMaterial color="#2A8A7E" roughness={0.90} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0.22]}>
        <planeGeometry args={[2.6, 2.1]} />
        <meshStandardMaterial color="#EAE2CE" roughness={0.90} />
      </mesh>

      <mesh position={[0, 3.4, -2.35]} receiveShadow>
        <planeGeometry args={[10, 7.2]} />
        <meshStandardMaterial map={wall.map} bumpMap={wall.bumpMap} bumpScale={0.035} roughness={0.78} />
      </mesh>
      <mesh position={[-2.52, 3.4, 0.6]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[7, 7.2]} />
        <meshStandardMaterial map={wall.map} bumpMap={wall.bumpMap} bumpScale={0.035} roughness={0.80} />
      </mesh>
      <MBox size={[10, 0.78, 0.12]} color="#FFF4E2" outline={0.010} position={[0, 0.39, -2.29]} />
      <MBox size={[10, 0.09, 0.16]} color="#E6DAC2" outline={0.008} position={[0, 0.80, -2.27]} />
      <MBox size={[10, 0.22, 0.24]} color="#FFF4E2" outline={0.008} position={[0, 4.95, -2.25]} />

      <SunlitBlindWindow3D position={[-2.44, 2.75, -0.95]} />
      <SunbeamWedge position={[-0.25, 2.55, -2.22]} rotation={[0, 0, -0.28]} size={[5.8, 1.55]} color="#FFE658" opacity={0.26} />
      <SunbeamWedge position={[-0.55, 2.05, -0.65]} rotation={[0, 0.14, -0.30]} size={[4.8, 1.32]} color="#FFE658" opacity={0.14} />
      <DustMotes center={[0, 2.1, -0.4]} spread={[3.2, 2.6, 2.2]} count={26} color="#FFF2A8" size={0.012} />

      {/* UPPER VERTICAL TIER: 7:00 AM Clock cleanly above-left + Giant 3-Step WOOP Board cleanly centered! */}
      <WallClock3D position={[-1.32, 4.02, -2.24]} radius={0.26} hour={7} minute={0} rimColor="#D93832" />
      <FramedBoard pos={[-0.08, 3.16, -2.24]} size={[2.38, 1.26]} frameCol="#4B2B16" tex={woopBoardTex} />
      <MBox size={[2.16, 0.07, 0.14]} color="#6B3E20" outline={0.007} position={[-0.08, 2.44, -2.18]} />

      {/* MID-PLANE RIGHT: Standing Drive & Energy Tower Kiosk (cleanly below WOOP board!) */}
      <group position={[1.28, 0, -1.24]} rotation={[0, -0.22, 0]}>
        <MBox size={[0.92, 0.68, 0.52]} color="#2A1D36" outline={0.012} position={[0, 0.34, 0]} />
        <FramedBoard pos={[0, 1.48, 0]} size={[0.88, 1.22]} frameCol="#2A1D36" tex={energyUpTex} glow />
        <StarSparkle position={[0.44, 2.10, 0.12]} scale={0.30} />
      </group>

      {/* MID-PLANE LEFT: Full Creative Studio Desk + Brass Lamp + Swivel Chair */}
      <group position={[-1.02, 0, -1.05]} rotation={[0, 0.18, 0]}>
        <MBox size={[1.42, 0.10, 0.74]} color="#7D4822" outline={0.011} position={[0, 0.78, 0]} />
        <MBox size={[0.38, 0.74, 0.68]} color="#5C3216" outline={0.010} position={[-0.48, 0.37, 0]} />
        <MBox size={[0.10, 0.74, 0.68]} color="#2D2634" outline={0.010} position={[0.62, 0.37, 0]} />
        <MBox size={[0.40, 0.03, 0.26]} color="#DCE2EE" outline={0.007} position={[0.04, 0.84, 0.04]} />
        <MBox size={[0.40, 0.26, 0.025]} color="#263456" outline={0.007} position={[0.04, 0.97, -0.09]} rotation={[-0.18, 0, 0]} />
        <mesh position={[0.04, 0.97, -0.074]} rotation={[-0.18, 0, 0]}><planeGeometry args={[0.34, 0.20]} /><meshBasicMaterial color="#72E8C8" toneMapped={false} /></mesh>
        <MCyl args={[0.09, 0.11, 0.04, 16]} color="#D89828" outline={0.006} position={[-0.44, 0.85, -0.16]} />
        <MCyl args={[0.02, 0.02, 0.36, 10]} color="#D89828" outline={0.005} position={[-0.44, 1.03, -0.16]} rotation={[0, 0, -0.25]} />
        <MCyl args={[0.07, 0.14, 0.15, 16]} color="#1F8A70" outline={0.007} position={[-0.35, 1.18, -0.12]} rotation={[0, 0, -0.55]} />
        <group position={[0.42, 0.84, 0.10]}><WarmMugProp /></group>
      </group>
      <group position={[-0.86, 0, -0.10]} rotation={[0, 0.55, 0]}>
        <MBox size={[0.52, 0.09, 0.48]} color="#2A8A7E" outline={0.010} position={[0, 0.46, 0]} />
        <MBox size={[0.52, 0.50, 0.09]} color="#227268" outline={0.010} position={[0, 0.74, -0.22]} />
        <MCyl args={[0.04, 0.05, 0.42, 12]} color="#343C4A" outline={0.007} position={[0, 0.23, 0]} />
        <MCyl args={[0.24, 0.26, 0.06, 18]} color="#2A303C" outline={0.008} position={[0, 0.03, 0]} />
      </group>

      {/* FOREGROUND ANCHOR CORNERS */}
      <PottedPlant3D position={[-1.56, 0, 1.38]} scale={1.02} potCol="#C65E38" />
      <group position={[1.45, 0, 1.48]} rotation={[0, -0.24, 0]}>
        <MBox size={[0.92, 0.62, 0.58]} color="#8C5228" outline={0.012} position={[0, 0.31, 0]} />
        <GlintGoldBar position={[0.05, 0.67, 0.04]} scale={0.92} sparkle />
      </group>

      {showCast && (
        <>
          <MindPerson role="hero_f" spec={MIND_CAST.hero_f} face="manifest" position={[0.22, 0, 0.36]} rotY={-16} armL="hips" armR="show" legs="wide" lean={6} />
          <ImpactBurstLines position={[0.22, 1.18, 0.42]} radius={0.32} count={5} color="#FF9F2E" />
        </>
      )}
    </group>
  );
};
