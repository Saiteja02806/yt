// @ts-nocheck
// "Fake gold bars filled with tungsten" — Telugu Short.
// Shots cut on voice word times (words_te.json). Sets: TungstenSets.tsx. Cast: TungstenActor.
// Render with --public-dir D:\tungsten-work\public
import * as THREE from 'three';
import React, {useLayoutEffect, useRef, useState} from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig, continueRender, delayRender} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useFrame, useThree} from '@react-three/fiber';
import {StoryProp, TungstenActor} from './TungstenCast';
import {GoldShopSet, DiamondStreetSet, DrillBenchSet, UltrasoundVaultSet, SlicedTungstenBar, ForgerWorkpiece} from './TungstenSets';
import {GoldBar, goldMetal} from './goldMetal';
import {supplierEntrance, SUPPLIER_STOP, tungstenCamera, VAULT_TECH, vaultProbePose, forgerAction, FORGER_ACTOR, FORGER_BAR} from './blocking.mjs';

export const TUNG_END = 62.6;
export const TUNG_FRAMES = Math.round(TUNG_END * 30);

const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
const lerp = (a, b, t) => a + (b - a) * t;
const lerpV = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const kf = (t, keys) => {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [t0, v0] = keys[i], [t1, v1] = keys[i + 1];
    if (t <= t1) {
      const u = ease((t - t0) / Math.max(1e-6, t1 - t0));
      return Array.isArray(v0) ? lerpV(v0, v1, u) : lerp(v0, v1, u);
    }
  }
  return keys[keys.length - 1][1];
};
const drift = (T, s = 1, a = 0.008) => [Math.sin(T * 1.1 + s) * a, Math.sin(T * 0.85 + s * 2) * a * 0.65, 0];
const add = (a, b) => a.map((v, i) => v + b[i]);

const Gate = () => {
  const [h] = useState(() => delayRender('tungsten_short'));
  const n = useRef(0);
  useFrame(() => { n.current += 1; if (n.current === 3) continueRender(h); });
  return null;
};

const Cam = ({pos, target, fov}) => {
  const {camera} = useThree();
  useLayoutEffect(() => {
    camera.fov = fov; camera.near = 0.03; camera.far = 200;
    camera.position.set(...pos); camera.lookAt(...target); camera.updateProjectionMatrix();
  }, [pos.join(), target.join(), fov]);
  return null;
};

const Live = ({T, seed = 0, face, blinkOk = true, energy = 1.0, intent = 0, ...p}) => {
  const blink = blinkOk && face !== 'shock' && ((Math.floor(T * 30) + seed * 41) % 103) < 3;
  const breathe = Math.sin(T * 2.3 + seed) * energy;
  return (
    <TungstenActor
      {...p}
      face={blink ? 'blink' : face}
      lean={(p.lean || 0) + 2.6 * breathe + 4 * intent}
      headTilt={(p.headTilt || 0) + 2.2 * breathe + 8 * intent}
      headTurn={(p.headTurn || 0) + 2.8 * Math.sin(T * 1.6 + seed) * energy}
      headNod={(p.headNod || 0) + 5 * intent}
      bodyRoll={(p.bodyRoll || 0) + 0.018 * breathe + 0.045 * intent}
    />
  );
};

// Ricks dual-tone lighting: warm amber key upper-left + cool blue-violet fill + soft wall pool
const Patch = ({at, k}) => {
  const tgt = React.useMemo(() => { const o = new THREE.Object3D(); o.position.set(...at); return o; }, [at.join()]);
  return (
    <>
      <primitive object={tgt} />
      <spotLight position={[at[0] - 1.5, at[1] + 2.5, at[2] + 3.0]} target={tgt} color="#FFC46E" intensity={9 * k} angle={0.34} penumbra={0.75} distance={9} decay={1.4} />
    </>
  );
};
const Fill = ({k = 1, warm = '#FFE2B4', patch = null}) => (
  <>
    <hemisphereLight args={['#9AB9FF', '#634658', 0.48 * k]} />
    <directionalLight position={[-2.4, 4.2, 3.4]} color={warm} intensity={0.72 * k} />
    <directionalLight position={[3, 1.6, 2]} color="#89A6FF" intensity={0.39 * k} />
    {patch && <Patch at={patch} k={Math.min(k, 1.6)} />}
  </>
);
const osc = (T, f = 1.8, s = 0) => 0.5 + 0.5 * Math.sin(T * f * Math.PI * 2 + s);

// Real ballistic drill sparks flung out of the cut + hot point-light flicker
const rnd = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const SPARK_GEO = new THREE.CylinderGeometry(0.0036, 0.0018, 1, 5);
const SPARK_HOT = new THREE.MeshBasicMaterial({color: '#FFF6CC', toneMapped: false, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false});
const SPARK_ORANGE = new THREE.MeshBasicMaterial({color: '#FF9424', toneMapped: false, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false});
const UP = new THREE.Vector3(0, 1, 0);
const DrillSparks = ({T, t0, origin, n = 72}) => {
  if (T < t0) return null;
  const out = [];
  for (let i = 0; i < n; i++) {
    const life = 0.34, age = ((T - t0) + i * (life / n)) % life;
    if (T - t0 < i * (life / n) * 0.35) continue;
    const az = rnd(i, 1) * Math.PI * 2, el = 0.18 + rnd(i, 2) * 0.92, sp = 1.35 + rnd(i, 3) * 1.65;
    const v0 = [Math.cos(az) * Math.cos(el) * sp, Math.sin(el) * sp, Math.sin(az) * Math.cos(el) * sp];
    const v = [v0[0], v0[1] - 6.2 * age, v0[2]];
    const pos = [origin[0] + v0[0] * age, origin[1] + v0[1] * age - 3.1 * age * age, origin[2] + v0[2] * age];
    const vv = new THREE.Vector3(...v);
    const len = Math.min(0.075, vv.length() * 0.024);
    const q = new THREE.Quaternion().setFromUnitVectors(UP, vv.clone().normalize());
    out.push(<mesh key={i} geometry={SPARK_GEO} material={age < 0.13 ? SPARK_HOT : SPARK_ORANGE} position={pos} quaternion={q} scale={[1, len, 1]} />);
  }
  return (
    <group>
      {out}
      <pointLight position={origin} color="#FFB45A" intensity={1.6 + 0.9 * Math.abs(Math.sin(T * 52))} distance={1.8} decay={2} />
    </group>
  );
};

// Brass balance scale on counter: gold block vs tungsten block. Drop at tDrop, swing, settle dead-level!
const BRASS = new THREE.MeshStandardMaterial({color: '#C9963A', metalness: 0.85, roughness: 0.28});
const GREYM = new THREE.MeshStandardMaterial({color: '#8C94A2', metalness: 0.72, roughness: 0.32});
const balanceState = (t, tDrop) => {
  const a = t < tDrop ? -0.24 : -0.24 * Math.exp(-(t - tDrop) * 2.5) * Math.cos((t - tDrop) * 10);
  const drop = t < tDrop ? 0.26 * (1 - ease(cl((t - 0.28) / (tDrop - 0.28)))) : 0;
  return {a, drop};
};

const BalanceScale = ({p, s = 0.62, a, drop}) => {
  return (
    <group position={p} scale={s}>
      <mesh position={[0, 0.02, 0]} material={BRASS}><cylinderGeometry args={[0.16, 0.2, 0.04, 28]} /></mesh>
      <mesh position={[0, 0.34, 0]} material={BRASS}><cylinderGeometry args={[0.025, 0.035, 0.64, 16]} /></mesh>
      <group position={[0, 0.66, 0]} rotation={[0, 0, a]}>
        <mesh material={BRASS}><boxGeometry args={[0.92, 0.035, 0.04]} /></mesh>
        {[-0.42, 0.42].map((x, i) => (
          <group key={i} position={[x, 0, 0]} rotation={[0, 0, -a]}>
            {[-1, 1].map((sx) => (
              <mesh key={sx} position={[sx * 0.07, -0.1, 0]} rotation={[0, 0, sx * 0.55]} material={BRASS}>
                <cylinderGeometry args={[0.004, 0.004, 0.24, 6]} />
              </mesh>
            ))}
            <mesh position={[0, -0.2, 0]} material={BRASS}><cylinderGeometry args={[0.16, 0.12, 0.025, 28]} /></mesh>
            {i === 0 && <mesh position={[0, -0.13, 0]} material={goldMetal('polished')}><boxGeometry args={[0.16, 0.11, 0.1]} /></mesh>}
            {i === 1 && <mesh position={[0, -0.13 + drop, 0]} material={GREYM}><boxGeometry args={[0.105, 0.11, 0.1]} /></mesh>}
          </group>
        ))}
      </group>
    </group>
  );
};

// Animated XRF Laser Scanner Sweep (#14): sweeping cone + glowing razor-thin surface scan line stopping at top gold skin!
const XRF_CONE_MAT = new THREE.MeshBasicMaterial({color: '#34FF9A', toneMapped: false, transparent: true, opacity: 0.30, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide});
const SURFACE_SCAN_MAT = new THREE.MeshBasicMaterial({color: '#52CF96', toneMapped: false, transparent: true, opacity: 0.12, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide});
const XRayScannerSweep = ({barCenter, topY, t}) => {
  const active = cl(t / 0.45);
  const sweepX = Math.sin(t * 2.4) * 0.17;
  const px = barCenter[0] + 0.08 + sweepX;
  const pz = barCenter[2];
  const h = 0.65 * active;
  return (
    <group>
      {/* Sweeping green-cyan conical laser from overhead XRF nozzle */}
      <mesh position={[px, topY + 0.65 - h / 2, pz]} material={SURFACE_SCAN_MAT}>
        <cylinderGeometry args={[0.003, 0.022, Math.max(0.01, h), 24, 1, true]} />
      </mesh>
      {active > 0.85 && (
        <>
          {/* Razor-thin glowing surface scan line hugging ONLY the outer gold coating (never entering tungsten below!) */}
          <mesh position={[barCenter[0] + 0.08, topY + 0.003, pz + 0.122]}>
            <planeGeometry args={[0.37, 0.011]} />
            <meshBasicMaterial color="#48FFB0" toneMapped={false} transparent opacity={0.95} depthWrite={false} />
          </mesh>
          {/* Bright scanning laser dot & ripple on top skin */}
          <mesh position={[px, topY + 0.004, pz]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.012, 0.034 + 0.01 * Math.sin(t * 14) ** 2, 32]} />
            <meshBasicMaterial color="#7BFFCA" toneMapped={false} transparent opacity={0.95} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[px, topY + 0.005, pz]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.012, 20]} />
            <meshBasicMaterial color="#FFFFFF" toneMapped={false} />
          </mesh>
          {/* Subtle scanning vertical crosshair line on front face of thin gold top lip only */}
          <mesh position={[px, topY - 0.006, pz + 0.124]}>
            <planeGeometry args={[0.012, 0.022]} />
            <meshBasicMaterial color="#FFFFFF" toneMapped={false} />
          </mesh>
          <pointLight position={[px, topY + 0.12, pz + 0.02]} color="#34FF9A" intensity={0.24} distance={0.32} decay={2} />
        </>
      )}
    </group>
  );
};

// Short laser pulse from Dealer's XRF gun onto the bar (Shot 7)
const GunBeam = ({from, to, on}) => {
  if (!on) return null;
  const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to);
  const mid = a.clone().add(b).multiplyScalar(0.5);
  const dir = b.clone().sub(a);
  const len = dir.length();
  const q = new THREE.Quaternion().setFromUnitVectors(UP, dir.normalize());
  return (
    <group>
      <mesh position={mid.toArray()} quaternion={q} material={XRF_CONE_MAT}>
        <cylinderGeometry args={[0.006, 0.026, len, 16, 1, true]} />
      </mesh>
      <mesh position={to} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.03, 20]} />
        <meshBasicMaterial color="#5BFFB0" toneMapped={false} />
      </mesh>
    </group>
  );
};

const MAG_RED = new THREE.MeshStandardMaterial({color: '#D62E2E', roughness: 0.4});
const MAG_TIP = new THREE.MeshStandardMaterial({color: '#C8D2DE', metalness: 0.7, roughness: 0.25});
const Magnet = ({position}) => (
  <group position={position}>
    {[-0.06, 0.06].map((x) => <mesh key={x} position={[x, 0.05, 0]} material={MAG_RED}><boxGeometry args={[0.04, 0.14, 0.05]} /></mesh>)}
    <mesh position={[0, 0.13, 0]} material={MAG_RED}><boxGeometry args={[0.16, 0.04, 0.05]} /></mesh>
    {[-0.06, 0.06].map((x) => <mesh key={x} position={[x, -0.025, 0]} material={MAG_TIP}><boxGeometry args={[0.042, 0.03, 0.052]} /></mesh>)}
  </group>
);

// World coordinates of key props (synced to TungstenSets.tsx)
const DEALER_SHOP = [-0.42, 0.22, -0.52];
const DEALER_MID = [-0.08, 0.22, -0.55];
const SCALE = [-0.78, 1.12, 0.33];
const BAR = [0.04, 1.08, 0.29];
const VISE = [0.05, 1.30, 0.31];
const CUT = [0.05, 1.335, 0.31];
const COUNTER = [0.04, 1.01, 0.30];
const SUP_SPOT = SUPPLIER_STOP;

// Every shot has clamped framing (ZERO stacked global orbit/zoom!), 35-55% hero height, and active hand gestures!
const SHOTS = [
  // 1. అన్ని టెస్టులూ పాస్… (HOOK FRAME 1: Hero Dealer BIG + beaming right behind 311.0 g & PURE GOLD + full GOLD SHOP sign!)
  [0.0, 1.5, (t, T) => ({
    set: (
      <>
        <GoldShopSet showCast={false} />
        <Fill k={1.7} patch={[-0.3, 1.7, -2.45]} />
        <Live T={T} role="dealer" face="happy" position={[-0.22, 0.22, -0.52]} rotY={8} armL="hips" armR={['show', 'point', osc(T, 2.2)]} propR={null} seed={1} energy={1.2} />
      </>
    ),
    cam: tungstenCamera('hook', t),
  })],

  // 2. …అయినా బంగారం నకిలీ. (HOOK PART 2: Macro sparks on grey tungsten + shocked Dealer reacting behind — Ricks Frame-1 style!)
  [1.5, 3.3, (t, T) => ({
    set: (
      <>
        <DrillBenchSet showCast={false} stage={2} T={T} />
        <Fill k={1.8} patch={[-0.3, 1.7, -2.05]} />
        <DrillSparks T={T} t0={1.5} origin={CUT} />
        <Live T={T} role="dealer" face="shock" position={[-0.44, 0.28, -0.45]} rotY={18} armL="up" armR="up" lean={-6} propR={null} seed={1} energy={1.3} />
      </>
    ),
    cam: {
      pos: add(kf(t, [[0, [0.34, 1.56, 1.48]], [1.8, [0.28, 1.53, 1.38]]]), [Math.sin(T * 62) * 0.006, Math.cos(T * 51) * 0.004, 0]),
      target: [-0.10, 1.32, 0.14], fov: 44,
    },
  })],

  // 3. మీరు ఒక గోల్డ్ షాప్ ఓనర్ అనుకోండి. Cut in to the dealer's greeting.
  [3.3, 5.2, (t, T) => ({
    set: (
      <>
        <GoldShopSet showCast={false} />
        <Fill k={1.7} patch={[-0.2, 1.7, -2.45]} />
        <Live T={T} role="dealer" face="happy" position={[-0.20, 0.22, -0.52]} rotY={-10} armL="hips" armR={['show', 'wave', kf(t, [[0, 0], [0.38, 1], [0.65, 0.55], [0.92, 1], [1.55, 0]])]} propR={null} seed={1} energy={1.25} />
      </>
    ),
    cam: tungstenCamera('owner', t),
  })],

  // 4. ఒకతను స్టాంప్ ఉన్న గోల్డ్ బిస్కెట్లు అమ్ముతానని వస్తాడు. (#1 & #9 FIXED: Both inside frame, GOLD SHOP uncropped, Seller eyes & smirk visible!)
  [5.2, 8.1, (t, T) => {
    const entrance = supplierEntrance(t, 0.43 * 0.62 * 0.24);
    const notice = kf(t, [[0.35, 0], [0.75, 1], [1.23, 0.3], [1.8, 0]]);
    const present = kf(t, [[1.28, 0], [1.45, -0.23], [2.10, 1], [2.38, 0.75], [2.8, 0.62]]);
    return {
      set: (
        <>
          <GoldShopSet showCast={false} entrance />
          <Fill k={1.2} patch={[-0.70, 1.65, -2.45]} />
          <Live T={T} role="dealer" face={t > 1.65 ? 'doubt' : 'happy'} position={DEALER_SHOP}
            rotY={kf(t, [[0, 8], [0.85, 27], [2.9, 22]])} headTurn={12 * notice}
            intent={notice - 0.55 * Math.max(present, 0)} armL="hips"
            armR={['hips', 'hold', kf(t, [[1.28, 0], [1.83, 0.94], [2.9, 0.67]])]}
            propR={null} seed={1} energy={1.15} />
          <Live T={T} role="supplier" face="smug" position={entrance.root} rotY={entrance.yaw} footTargets={entrance.feet}
            walk={entrance.walking ? t * 9 : null} headTurn={kf(t, [[0.6, 0], [1.18, 23], [1.75, 5], [2.9, 18]])}
            lean={-7 * present} intent={present}
            armL={['carry', 'hold', kf(t, [[1.4, 0], [2, 1], [2.75, 0.5]])]}
            armR={['carry', 'show', Math.max(present, 0)]} propR="briefcase" seed={2} energy={1.15} />
        </>
      ),
      cam: tungstenCamera('arrival', t),
    };
  }],

  // 5. మీరు జాగ్రత్తగా ముందు బరువు చూస్తారు. గ్రాము కూడా తేడా లేదు. (#2 & #8 FIXED: "311.0 g" 100% whole + Dealer tapping/pointing behind!)
  [8.1, 11.6, (t, T) => ({
    set: (
      <>
        <GoldShopSet showCast={false} />
        <Fill k={1.7} patch={[-0.5, 1.7, -2.45]} />
        <Live T={T} role="dealer" face={t > 2.2 ? 'happy' : 'doubt'} position={[-0.56, 0.22, -0.34]} rotY={-12} lean={kf(t, [[0, 2], [0.8, 10], [2.4, 4]])}
          armL="hips" armR={t < 1.4 ? ['show', 'tap', cl(t * 1.4)] : ['tap', 'point', osc(T, 1.8)]} propR={null} seed={1} energy={1.2} />
      </>
    ),
    cam: tungstenCamera('weighing', t),
  })],

  // 6. మాగ్నెట్ పెడతారు. అంటుకోదు. (#8 FIXED: Dealer's OWN HAND holds & lowers the red horseshoe magnet — ZERO floating magnet!)
  [11.6, 13.5, (t, T) => {
    const magnet = [0.04, kf(t, [[0, 1.29], [0.63, 1.18], [1.05, 1.18], [1.9, 1.29]]), 0.11];
    return {set: (
      <>
        <GoldShopSet showCast={false} bare />
        <Fill k={1.7} patch={[-0.2, 1.7, -2.45]} />
        <GoldBar position={[magnet[0], 1.066, magnet[2]]} scale={1.18} />
        <Live T={T} role="dealer" face={t > 1.2 ? 'happy' : 'doubt'} position={[-0.25, 0.41, -0.36]} rotY={11}
          lean={kf(t, [[0, 10], [0.63, 21], [1.05, 21], [1.9, 9]])} headTurn={24}
          armL="hips" armR="reach" handR={[magnet[0], magnet[1] + 0.139, magnet[2]]} propR={null} seed={1} energy={1.2} />
        <Magnet position={magnet} />
      </>
    ),
    cam: {pos: kf(t, [[0, [0.43, 1.69, 1.83]], [1.9, [0.53, 1.63, 1.71]]]), target: [-0.1, 1.25, 0.02], fov: 48}};
  }],

  // 7. ఎక్స్‌రే గన్‌తో చెక్ చేస్తారు. (Dealer holds yellow XRF gun clearly visible above counter with LIVE green laser pulse!)
  [13.5, 15.0, (t, T) => {
    const pivot = new THREE.Vector3(-0.06, kf(t, [[0, 1.33], [0.41, 1.29], [1.5, 1.29]]), -0.03);
    const hit = new THREE.Vector3(BAR[0], BAR[1] + 0.073, BAR[2]);
    const aim = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), hit.clone().sub(pivot).normalize());
    const anchor = (offset) => new THREE.Vector3(...offset).applyQuaternion(aim).add(pivot).toArray();
    return {set: (
      <>
        <GoldShopSet showCast={false} />
        <Fill k={1.7} patch={[-0.3, 1.7, -2.45]} />
        <Live T={T} role="dealer" face="calm" position={[-0.40, 0.30, -0.38]} rotY={21} armL="hips" armR="reach"
          handR={anchor([0, -0.10, -0.17])} propR={null} lean={kf(t, [[0, 4], [0.5, 17]])} seed={1} energy={1.2} />
        <group position={pivot.toArray()} quaternion={aim}>
          <group position={[0, -0.10, -0.23]}><StoryProp kind="xrf_gun" /></group>
        </group>
        <GunBeam from={anchor([0, 0, 0.061])} to={hit.toArray()} on={t > 0.36} />
      </>
    ),
    cam: {pos: kf(t, [[0, [0.47, 1.72, 1.99]], [1.5, [0.36, 1.65, 1.85]]]), target: [-0.16, 1.26, 0.05], fov: 46}};
  }],

  // 8. స్క్రీన్ మీద ప్యూర్ గోల్డ్. (#3 FIXED: PURE GOLD screen + gold bar 100% uncropped & centered!)
  [15.0, 16.6, (t, T) => ({
    set: (
      <>
        <GoldShopSet showCast={false} />
        <Fill k={1.7} patch={[-0.2, 1.7, -2.45]} />
        <Live T={T} role="dealer" face="happy" position={[-0.28, 0.22, -0.52]} rotY={16} armL="hips" armR={['show', 'up', cl(t * 1.5)]} propR={null} seed={1} energy={1.1} />
      </>
    ),
    cam: {pos: add(kf(t, [[0, [0.14, 1.40, 1.48]], [1.6, [0.10, 1.38, 1.36]]]), drift(T, 7, 0.004)), target: [0.05, 1.18, 0.06], fov: 42},
  })],

  // 9. ఇంకేం కావాలి? లక్షలు ఇచ్చి కొనేస్తారు. (#1 & #9 FIXED: Both characters BIG, inside frame, Seller's scheming eyes & grin clear!)
  [16.6, 19.0, (t, T) => ({
    set: (
      <>
        <GoldShopSet showCast={false} />
        <Fill k={1.7} patch={[-0.2, 1.7, -2.45]} />
        <Live T={T} role="dealer" face="happy" position={DEALER_SHOP} rotY={30} armL="hips" armR={['hold', 'point', cl((t - 0.3) * 2.4)]} lean={kf(t, [[0.3, 0], [0.9, 8]])} propR={null} seed={1} energy={1.2} />
        <Live T={T} role="supplier" face={t > 0.9 ? 'scheme' : 'smug'} position={SUP_SPOT} rotY={-26} armL="hips" armR={['carry', 'show', osc(T, 1.8)]} propR="briefcase" seed={2} energy={1.25} />
      </>
    ),
    cam: tungstenCamera('sale', t),
  })],

  // 10. అతను మళ్ళీ మళ్ళీ వస్తాడు. ప్రతిసారీ అన్ని టెస్టులూ పాస్. (#12 FIXED: Quilted crimson velvet safe + stocked shelf + stacking bars!)
  [19.0, 22.7, (t, T) => ({
    set: (
      <>
        <GoldShopSet showCast={false} safeFill={Math.min(8, 2 + Math.floor(t / 0.52))} />
        <Fill k={1.7} />
      </>
    ),
    cam: {pos: add(kf(t, [[0, [1.58, 1.52, -0.05]], [3.7, [1.74, 1.42, -0.42]]]), drift(T, 9, 0.005)), target: [1.95, 1.18, -2.0], fov: 44},
  })],

  // 11. ఒక రోజు మార్కెట్‌లో మాట వినిపిస్తుంది. నకిలీ బిస్కెట్లు తిరుగుతున్నాయని. (#7 & #13 FIXED: Both BIG, detailed doors + uncropped WE BUY GOLD sign!)
  [22.7, 26.6, (t, T) => ({
    set: (
      <>
        <DiamondStreetSet showCast={false} />
        <Fill k={1.4} patch={[1.2, 1.6, -1.2]} />
        <Live T={T} role="neighbor" face="whisper" position={[1.15, 0, 0.55]} rotY={38} armL="hips" armR={['hold', 'show', osc(T, 2.1)]} propR="assay_card" lean={kf(t, [[0.3, 2], [1.1, 11]])} seed={4} energy={1.25} />
        <Live T={T} role="dealer" face={t > 2.0 ? 'doubt' : 'calm'} position={[1.88, 0, 0.62]} rotY={-42} armL="hips" armR={t > 2.0 ? ['hips', 'chin', cl((t - 2.0) * 3)] : ['hips', 'hold', osc(T, 1.4)]} headTurn={kf(t, [[1.7, 0], [2.3, -12]])} lean={kf(t, [[2.0, 0], [2.6, -5]])} propR={null} seed={1} energy={1.2} />
      </>
    ),
    cam: {pos: add(kf(t, [[0, [1.74, 1.54, 3.60]], [3.9, [1.78, 1.50, 3.40]]]), drift(T, 10)), target: [1.76, 1.38, 0.20], fov: 48},
  })],

  // 12. మీకు డౌట్ వస్తుంది. మీ దగ్గరున్న ఒక బిస్కెట్‌ని డ్రిల్ చేస్తారు. (#4, #7, #8 FIXED: Dealer BIG & centered on left, reaching for drill press handle!)
  [26.6, 29.9, (t, T) => ({
    set: (
      <>
        <DrillBenchSet showCast={false} stage={0} T={T} bitDepth={kf(t, [[0, 0.36], [2.2, 0.34], [3.3, 0.27]])} />
        <Fill k={1.8} patch={[-0.3, 1.7, -2.05]} />
        <Live T={T} role="dealer" face="grim" position={[-0.58, 0.24, -0.36]} rotY={kf(t, [[0, 6], [1.0, 26]])}
          armL="hips" armR={t < 1.2 ? ['hips', 'reach', cl(t / 1.2)] : ['reach', 'pull', cl((t - 1.2) / 1.8)]} propR={null} seed={1} energy={1.2} />
      </>
    ),
    cam: {pos: add(kf(t, [[0, [-0.14, 1.60, 2.38]], [3.3, [-0.18, 1.56, 2.22]]]), drift(T, 11, 0.005)), target: [-0.24, 1.26, -0.02], fov: 46},
  })],

  // 13. మొదట పసుపు బంగారం వస్తుంది. (#10 FIXED: Chipped cast-iron vise + steel jaws + 3D recessed hole & spinning curls!)
  [29.9, 32.0, (t, T) => ({
    set: (
      <>
        <DrillBenchSet showCast={false} stage={1} T={T} bitDepth={kf(t, [[0, 0.25], [2.1, 0.215]])} />
        <Fill k={1.8} patch={[-0.3, 1.7, -2.05]} />
      </>
    ),
    cam: {pos: add(kf(t, [[0, [0.34, 1.56, 1.18]], [2.1, [0.28, 1.52, 1.06]]]), drift(T, 12, 0.004)), target: VISE, fov: 36},
  })],

  // 14. కొంచెం లోపలికి వెళ్ళగానే డ్రిల్ కీచుమంటుంది. (#4, #7, #8 FIXED: Dealer BIG inside left frame, pulls handle -> recoils in shock on sparks!)
  [32.0, 34.6, (t, T) => {
    const spark = T >= 33.7;
    const recoil = kf(t, [[1.7, 0], [1.80, 1], [2.08, 0.38], [2.45, 0.2]]);
    return {
      set: (
        <>
          <DrillBenchSet showCast={false} stage={spark ? 2 : 1} T={T} />
          <Fill k={1.8} patch={[-0.3, 1.7, -2.05]} />
          {spark && <DrillSparks T={T} t0={33.7} origin={CUT} />}
          <Live T={T} role="dealer" face={spark ? 'shock' : 'grim'} position={[-0.58, 0.24, -0.36]} rotY={24}
            armL={['hips', 'up', recoil]}
            armR={spark ? ['pull', 'up', kf(t, [[1.7, 0], [1.86, 1], [2.4, 0.70]])] : ['reach', 'pull', cl(t / 1.4)]}
            lean={6 - recoil * 23} headTurn={recoil * 14} intent={-recoil * 0.5} propR={null} seed={1} energy={1.15} />
        </>
      ),
      cam: {
        pos: kf(t, [[0, [-0.22, 1.61, 2.23]], [1.7, [-0.20, 1.59, 2.20]], [2.6, [-0.05, 1.54, 2.04]]]),
        target: [-0.22, 1.28, 0.02], fov: 46,
      },
    };
  }],

  // 15. లోపల ఉన్నది బూడిద రంగు మెటల్. (#10 FIXED: True 3D recessed bore revealing swirled machined grey tungsten!)
  [34.6, 36.6, (t, T) => ({
    set: (
      <>
        <DrillBenchSet showCast={false} stage={3} T={T} />
        <Fill k={1.8} patch={[-0.3, 1.7, -2.05]} />
      </>
    ),
    cam: tungstenCamera('bore', t),
  })],

  // 16. దాని పేరు టంగ్‌స్టన్. (Cutaway bar on rich walnut counter + BIG shocked Dealer behind!)
  [36.6, 38.0, (t, T) => ({
    set: (
      <>
        <GoldShopSet showCast={false} bare />
        <Fill k={1.7} patch={[-0.2, 1.7, -2.45]} />
        <SlicedTungstenBar position={[COUNTER[0], COUNTER[1] + 0.07, COUNTER[2]]} rotation={[0, -0.42, 0]} scale={0.55} />
        <Live T={T} role="dealer" face="shock" position={DEALER_MID} rotY={0} armL="up" armR="up" lean={-5} propR={null} seed={1} energy={1.3} />
      </>
    ),
    cam: {pos: add(kf(t, [[0, [0.36, 1.54, 1.78]], [1.4, [0.28, 1.50, 1.62]]]), drift(T, 14, 0.004)), target: [-0.02, 1.24, 0.10], fov: 44},
  })],

  // బిస్కెట్ మధ్యలో తొలిచి, టంగ్‌స్టన్ నింపి, పైన అసలు బంగారం పూశారు.
  [38.0, 42.0, (t, T) => {
    const action = forgerAction(t);
    // Bring the forger up and forward for the drilling angle so the grip stays
    // within reach and the raised drill stays below the face.
    const actorPosition = action.stage === 'hollow' ? add(FORGER_ACTOR, [-0.04, 0.22, 0.09]) : FORGER_ACTOR;
    const inspect = kf(t, [[0, 0.2], [0.89, 0.88], [1.29, 0.6], [2.09, 0.94], [2.4, 0.4], [3.64, 1], [4.0, 0.36]]);
    return {
      set: (
        <>
          <DrillBenchSet showCast={false} stage={0} T={T} />
          <Fill k={1.2} patch={[0.90, 1.68, -2.05]} />
          <pointLight position={[1.14, 1.79, 0.94]} color="#EAF2FF" intensity={1.2} distance={1.7} decay={2} />
          <ForgerWorkpiece position={FORGER_BAR} actorPosition={actorPosition} action={action} time={t} />
          <Live T={T} role="scammer" face={t < 3.80 ? 'scheme' : 'grin'} position={actorPosition} rotY={14} scale={1.16}
            armL="hips" armR="reach" handR={add(FORGER_BAR, action.hand)} propR={null}
            lean={8 + inspect * 7} headTilt={8 + inspect * 12} headTurn={-7 + 4 * action.coat} seed={6} energy={0.53} />
        </>
      ),
      cam: action.cam,
    };
  }],

  // The dealer lowers the tungsten sample, withdraws, and reacts as the scale levels.
  [42.0, 46.2, (t, T) => {
    const p = [0.09, COUNTER[1], 0.25];
    const scale = 0.59;
    const release = 1.34;
    const {a, drop} = balanceState(t, release);
    const held = balanceState(Math.min(t, release), release);
    const handAtRelease = [
      p[0] + Math.cos(held.a) * 0.42 * scale + 0.024,
      p[1] + (0.66 + Math.sin(held.a) * 0.42 - 0.13 + held.drop) * scale + 0.048,
      p[2],
    ];
    const hand = kf(t, [[release, handAtRelease],
      [1.55, [0.18, 1.62, 0.17]], [1.91, [0.06, 1.52, 0.00]], [2.8, [-0.12, 1.41, -0.10]]]);
    const react = kf(t, [[1.8, 0], [2.2, 1], [2.65, 0.38], [4.2, 0.2]]);
    return {
      set: (
        <>
          <GoldShopSet showCast={false} bare assay />
          <Fill k={0.84} patch={[-0.8, 1.63, -2.45]} />
          <BalanceScale p={p} s={scale} a={a} drop={drop} />
          <Live T={T} role="dealer" face={t > 2.05 ? 'shock' : 'doubt'} position={[-0.31, 0.48, -0.30]} rotY={23}
            armL={['hips', 'show', react]} armR="reach" handR={hand} lean={18 - react * 32}
            headTurn={12 - 19 * react} intent={-react} lighting="shopSun" propR={null} seed={1} energy={1.0} />
        </>
      ),
      cam: tungstenCamera('balance', t),
    };
  }],

  // 19. మరి ఎక్స్‌రే ఎందుకు పట్టుకోలేదు? అది పైన పూతని మాత్రమే చూస్తుంది. (#14 FIXED: Animated sweeping laser + glowing hair-thin scan line!)
  [46.2, 50.2, (t, T) => ({
    set: (
      <>
        <GoldShopSet showCast={false} bare assay />
        <Fill k={0.84} patch={[-0.8, 1.63, -2.45]} />
        <SlicedTungstenBar position={[COUNTER[0], COUNTER[1] + 0.066, COUNTER[2]]} rotation={[0, 0, 0]} scale={0.55} />
        <XRayScannerSweep barCenter={[COUNTER[0], COUNTER[1] + 0.066, COUNTER[2]]} topY={COUNTER[1] + 0.066 + 0.12 * 0.55 + 0.001} t={t - 0.35} />
      </>
    ),
    cam: tungstenCamera('coating', t),
  })],

  // 20. అంటే మీరు చేసిన ప్రతి టెస్టూ బయట బంగారాన్నే చూసింది. లోపల దాన్ని కాదు. (Smooth arc, Dealer BIG pointing straight at grey rods!)
  [50.2, 55.3, (t, T) => {
    const indicate = kf(t, [[0, 0], [0.88, 1], [1.75, 1], [2.38, 0.26], [2.98, 1], [4.12, 1], [5.1, 0.24]]);
    const hand = kf(t, [[0, [-0.26, 1.30, -0.06]], [0.88, [-0.19, 1.23, 0.24]],
      [1.75, [-0.19, 1.23, 0.24]], [2.38, [-0.29, 1.27, 0.17]], [2.98, [-0.06, 1.14, 0.46]],
      [4.12, [-0.06, 1.14, 0.46]], [5.1, [-0.24, 1.29, -0.08]]]);
    return {
      set: (
        <>
          <GoldShopSet showCast={false} bare assay />
          <Fill k={0.84} patch={[-0.8, 1.63, -2.45]} />
          <SlicedTungstenBar position={[COUNTER[0], COUNTER[1] + 0.066, COUNTER[2]]} rotation={[0, -0.40, 0]} scale={0.55} />
          <Live T={T} role="dealer" face={t < 2.6 ? 'doubt' : 'grim'} position={[-0.35, 0.25, -0.30]} rotY={15}
            armL={['hips', 'hold', indicate * 0.5]} armR="point" handR={hand}
            lean={7 + 17 * indicate} headTilt={-4 - 8 * indicate} headTurn={t < 2.6 ? 22 : 13}
            lighting="shopSun" propR={null} seed={1} energy={0.85} />
        </>
      ),
      cam: tungstenCamera('core', t),
    };
  }],

  // 21. అందుకే ఇప్పుడు బ్యాంకులు శబ్దంతో చెక్ చేస్తాయి. (#6, #7, #8, #15 FIXED: Vault tech BIG 48% height, pressing probe, T={T} live waves, gold racks!)
  [55.3, 58.0, (t, T) => {
    const {hand, down, notice} = vaultProbePose(t);
    return {
      set: (
        <>
          <UltrasoundVaultSet showCast={false} T={T} inspection />
          <Live T={T} role="vault_tech" face={t < 1.60 ? 'focused' : 'calm'}
            position={VAULT_TECH} rotY={27} scale={1.27} legs="wide"
            armL={['hold', 'hips', notice]} armR="reach" handR={hand}
            lean={4 + 19 * down} headTilt={7 * down} headTurn={10 + 23 * notice}
            headNod={-6 * notice} lighting="vaultLamp" propR={null} seed={7} energy={0.8} />
        </>
      ),
      cam: tungstenCamera('contact', t),
    };
  }],

  // 22. టంగ్‌స్టన్‌లో శబ్దం వేగంగా వెళ్తుంది. (LIVE sweeping oscilloscope monitor + pulsing red early-echo blip!)
  [58.0, 60.4, (t, T) => ({
    set: (
      <>
        <UltrasoundVaultSet showCast={false} T={T} inspection />
      </>
    ),
    cam: tungstenCamera('echo', t),
  })],

  // 23. ఎకో ముందే వస్తే, అది నకిలీ. (#15 & #16 FIXED: Travelling 3D yellow->crimson ultrasound wavefront + red alarm flash + ZERO trailing black!)
  [60.4, 999, (t, T) => ({
    set: (
      <>
        <UltrasoundVaultSet showCast={false} T={T} inspection />
      </>
    ),
    cam: tungstenCamera('alarm', t),
  })],
];

export const TUNG_STARTS = SHOTS.map((s) => s[0]);
const STARTS = [0, 1.5, 3.3, 5.2, 8.1, 11.6, 13.5, 15.0, 16.6, 19.0, 22.7, 26.6, 29.9, 32.0, 34.6, 36.6, 38.0, 42.0, 46.2, 50.2, 55.3, 58.0, 60.4];

export const TungstenShort = ({still = null}) => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const T = still ?? Math.min(f / 30, TUNG_END - 0.001);
  const s = SHOTS.find((x) => T >= x[0] && T < x[1]) || SHOTS[SHOTS.length - 1];
  const r = s[2](T - s[0], T);
  return (
    <AbsoluteFill style={{background: '#0E1420'}}>
      <ThreeCanvas width={width} height={height} shadows dpr={1} gl={{antialias: true, preserveDrawingBuffer: true, toneMapping: THREE.NoToneMapping}}>
        <Gate />
        <Cam pos={r.cam.pos} target={r.cam.target} fov={r.cam.fov} />
        {r.set}
      </ThreeCanvas>
      {still === null && <Audio src={staticFile('audio/vo_te.mp3')} />}
    </AbsoluteFill>
  );
};

export const TUNG_PROBE = [0.7, 2.4, 4.3, 6.2, 7.6, 9.8, 12.4, 14.2, 15.8, 17.8, 21.0, 24.8, 28.3, 31.0, 34.0, 35.6, 37.3, 40.0, 44.2, 48.2, 52.7, 56.6, 59.2, 61.5];
