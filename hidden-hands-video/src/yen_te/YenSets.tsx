// @ts-nocheck
// Sets for the fake-cop robbery Short (8 Dec 2026). Rules from ricks-sets-and-3d-vfx: Mode A outdoors (textured, no ink on
// terrain), Mode B interiors (one coloured wall tone + one warm practical), 3 depth planes, warm key vs cool fill.
import React from 'react';
import * as THREE from 'three';
import {letterTex} from './YenCast';
import {TIMES, TimeLight, SceneEnv, RB, WBox, Cyl, std, emis, gc, tex, noise, rnd, asphaltT, pavingT, plasterT, stoneT, steelT, woodT,
  signTex, Tree, Car} from '../heist_te/HeistCutawayHQ';

// grey rainy morning (the robbery happened on a rainy December morning)
TIMES.rain = {sky: ['#3E5E86', '#7FA2C2', '#C6D6DE'], fog: '#A8BAC6', sun: {p: [-10, 14, 12], c: '#FFF0DC', i: 1.7},
  fill: {p: [12, 6, 10], c: '#8EB0E0', i: 0.6}, hemi: ['#D4E2F0', '#4A4036', 1.15], lamps: false, win: 0, stars: false};

const concreteT = () => tex('concreteWall', 512, 512, (g, W) => { const bg = g.createLinearGradient(0, 0, 0, W); bg.addColorStop(0, '#C9B89A'); bg.addColorStop(0.7, '#BCA888'); bg.addColorStop(1, '#8E8A62'); g.fillStyle = bg; g.fillRect(0, 0, W, W); noise(g, W, W, 40000, 0.1, 71, 2);
  const r = rnd(72); g.filter = 'blur(7px)';
  for (let i = 0; i < 9; i++) { const x = r() * W, w = 18 + r() * 40, h = 90 + r() * 200; const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(70,64,50,0.28)'); gr.addColorStop(1, 'rgba(70,64,50,0)'); g.fillStyle = gr; g.fillRect(x, 0, w, h); }
  for (let i = 0; i < 14; i++) { g.fillStyle = 'rgba(70,100,50,0.35)'; g.beginPath(); g.ellipse(r() * W, W - 10 - r() * 50, 30 + r() * 50, 14 + r() * 26, 0, 0, Math.PI * 2); g.fill(); }   // moss at the foot
  g.filter = 'none'; for (let x = 0; x < W; x += 128) { g.fillStyle = 'rgba(60,50,40,0.45)'; g.fillRect(x, 0, 3, W); } });   // panel joints
const wetAsphaltT = () => tex('wetAsph', 1024, 1024, (g, W) => { g.fillStyle = '#3A3C42'; g.fillRect(0, 0, W, W); noise(g, W, W, 90000, 0.2, 73, 2); const r = rnd(74); for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(20,22,26,0.25)'; g.beginPath(); g.ellipse(r() * W, r() * W, 20 + r() * 60, 8 + r() * 20, r() * 3, 0, Math.PI * 2); g.fill(); } });

// ------------------------------------------------------------------ props
export const CashBox = ({p, r = 0}) => <group position={p} rotation={[0, r, 0]}>
  <RB s={[0.5, 0.32, 0.3]} p={[0, 0.16, 0]} m={std('cbox', {map: steelT(), color: '#B8C0C6', metalness: 0.55, roughness: 0.38})} rad={0.02} />
  <RB s={[0.51, 0.03, 0.31]} p={[0, 0.3, 0]} m={std('cboxLid', {color: '#8E969C', metalness: 0.6, roughness: 0.35})} rad={0.01} />
  <RB s={[0.06, 0.06, 0.02]} p={[0, 0.2, 0.155]} m={std('brass', {color: '#C9A24A', metalness: 0.8, roughness: 0.3})} rad={0.008} />
</group>;
// white police-style motorbike (length along local x, nose at +x)
export const Motorbike = ({p, rotY = 0, lean = 0, light = 0, scratch = false}) => {
  const white = std('bikeW', {color: '#F2F2EE', metalness: 0.25, roughness: 0.3}), dark = std('bikeD', {color: '#1C1E22', metalness: 0.4, roughness: 0.45}),
    chrome = std('chrome', {color: '#D8DCE0', metalness: 0.9, roughness: 0.18}), tyre = std('tyre', {color: '#151515', roughness: 0.85});
  const wheel = (x) => <group position={[x, 0.32, 0]}>
    <mesh material={tyre} castShadow><torusGeometry args={[0.27, 0.065, 12, 32]} /></mesh>
    <mesh material={chrome}><cylinderGeometry args={[0.2, 0.2, 0.03, 24]} /></mesh>
    <mesh material={dark} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.05, 0.05, 0.16, 12]} /></mesh>
  </group>;
  return <group position={p} rotation={[lean, rotY, 0]}>
    <group rotation={[Math.PI / 2, 0, 0]}>{wheel(0.68)}{wheel(-0.62)}</group>
    {/* frame, engine, tank, seat, fairing, bars */}
    <RB s={[1.1, 0.08, 0.08]} p={[0.02, 0.5, 0]} r={[0, 0, 0.08]} m={dark} rad={0.03} />
    <RB s={[0.42, 0.3, 0.26]} p={[-0.02, 0.42, 0]} m={dark} rad={0.06} />
    <Cyl rt={0.05} h={0.6} p={[-0.35, 0.3, 0.14]} r={[0, 0, 1.45]} m={chrome} seg={12} />
    <mesh position={[0.18, 0.78, 0]} scale={[1.5, 0.75, 0.9]} material={white} castShadow><sphereGeometry args={[0.2, 24, 16]} /></mesh>
    <RB s={[0.6, 0.1, 0.28]} p={[-0.32, 0.76, 0]} m={std('seat', {color: '#16171A', roughness: 0.6})} rad={0.04} />
    <RB s={[0.5, 0.06, 0.24]} p={[-0.62, 0.62, 0]} r={[0, 0, 0.12]} m={white} rad={0.03} />
    <mesh position={[0.6, 0.95, 0]} rotation={[0, 0, -0.35]} scale={[0.5, 1.0, 1.1]} material={white} castShadow><sphereGeometry args={[0.26, 24, 16, 0, Math.PI]} /></mesh>
    <mesh position={[0.62, 1.28, 0]} rotation={[0, 0, -0.35]} material={std('screen', {color: '#BFD8E6', metalness: 0.2, roughness: 0.05, transparent: true, opacity: 0.55})}><planeGeometry args={[0.04, 0.3]} /></mesh>
    <Cyl rt={0.018} h={0.62} p={[0.5, 1.06, 0]} r={[Math.PI / 2, 0, 0]} m={chrome} seg={8} />
    <Cyl rt={0.025} h={0.62} p={[0.66, 0.62, 0]} r={[0, 0, -0.35]} m={chrome} seg={8} />
    {/* scraped patch on the tank: the old dark-red paint under the white */}
    {scratch && [-1, 1].map((sd) => <group key={'sc' + sd} position={[0.2, 0.8, sd * 0.182]} rotation={[0, sd > 0 ? 0 : Math.PI, -0.15]}>
      {[[0, 0, 0.05], [0.05, 0.015, 0.04], [-0.045, -0.01, 0.035], [0.09, -0.012, 0.025], [-0.085, 0.012, 0.022], [0.02, -0.03, 0.028]].map(([x, y, r], i) =>
        <mesh key={i} position={[x, y, 0.004 + i * 0.0006]} scale={[1.4, 0.8, 1]} material={std('oldPaint', {color: '#2E6CB4', roughness: 0.45})}><circleGeometry args={[r, 9]} /></mesh>)}
      {[-0.06, -0.02, 0.03, 0.07].map((x, i) => <mesh key={'l' + i} position={[x, 0.045 - i * 0.012, 0.007]} rotation={[0, 0, -0.5]} material={std('oldPaint', {})}><planeGeometry args={[0.006, 0.07]} /></mesh>)}
    </group>)}
    {/* white panniers with a red stripe, front fender */}
    {[-1, 1].map((sd) => <group key={sd} position={[-0.6, 0.5, sd * 0.24]}><RB s={[0.46, 0.34, 0.16]} m={white} rad={0.05} /><RB s={[0.47, 0.06, 0.165]} p={[0, 0.04, 0]} m={std('bikeRed', {color: '#C8302A', roughness: 0.4})} rad={0.02} /></group>)}
    <mesh position={[0.68, 0.62, 0]} rotation={[Math.PI / 2, 0, 0]} material={white}><torusGeometry args={[0.31, 0.05, 8, 20, Math.PI * 0.8]} /></mesh>
    {/* red police lamp on a short stalk + headlight */}
    <Cyl rt={0.015} h={0.16} p={[0.66, 1.18, 0]} m={chrome} seg={8} />
    <mesh position={[0.66, 1.3, 0]} material={emis('#FF3A2E', 1.4 + light * 3)}><cylinderGeometry args={[0.06, 0.07, 0.11, 14]} /></mesh>
    <mesh position={[0.86, 0.86, 0]} rotation={[0, Math.PI / 2, 0]} material={emis('#FFF4D0', 1.6)}><circleGeometry args={[0.08, 18]} /></mesh>
    {light > 0 && <pointLight position={[0.66, 1.45, 0]} color="#FF4A3A" intensity={light * 2.5} distance={3} decay={2} />}
  </group>;
};
// smoke + red flare glow under a car (k = 0..1 how far the smoke has grown)
export const FlareSmoke = ({p, k = 1, t = 0}) => { const r = rnd(5);
  const puffs = gc('puffGeo', () => new THREE.IcosahedronGeometry(1, 2));
  return <group position={p}>
    <pointLight position={[0, 0.12, 0]} color="#FF4A2A" intensity={14 * k} distance={4.5} decay={2} />
    <mesh position={[0, 0.06, 0]} material={emis('#FF6A3A', 4)}><sphereGeometry args={[0.05, 12, 8]} /></mesh>
    {Array.from({length: 34}, (_, i) => { const a = r() * Math.PI * 2, d = r() * 2.0 * k, rise = (r() * 0.9 + 0.1) * k, s = (0.25 + r() * 0.45) * (0.3 + k);
      const drift = 0.15 * Math.sin(t * 0.8 + i);
      const zz = -Math.abs(Math.sin(a)) * d * 0.8 - 0.5, front = false; return <mesh key={i} geometry={puffs} position={[Math.cos(a) * d * 1.2 + drift, front ? 0.12 + 0.1 * r() : 0.4 + rise * 1.6, front ? 0.9 + r() * 0.4 : zz]} scale={front ? s * 0.55 : s}>
        <meshStandardMaterial color={i % 3 ? '#E2D6D0' : '#F09080'} emissive={i % 3 ? '#401010' : '#802018'} transparent opacity={0.7 * k} roughness={1} depthWrite={false} />
      </mesh>; })}
  </group>; };
// falling rain: thin streaks in a box around `at`
export const Rain = ({at = [0, 0, 0], n = 700, t = 0, box = [24, 9, 16]}) => { const r = rnd(9);
  const geo = gc('rainGeo', () => new THREE.BoxGeometry(0.006, 0.3, 0.006)), mat = gc('rainMat', () => new THREE.MeshBasicMaterial({color: '#E6EEF6', transparent: true, opacity: 0.3, depthWrite: false}));
  return <group position={at}>{Array.from({length: n}, (_, i) => { const x = (r() - 0.5) * box[0], z = (r() - 0.5) * box[2], y0 = r() * box[1];
    const y = ((y0 - t * 9) % box[1] + box[1]) % box[1];
    return <mesh key={i} geometry={geo} material={mat} position={[x + y * 0.04, y, z]} rotation={[0, 0, 0.04]} />; })}</group>; };
const Puddle = ({p, s = [1.2, 0.7], r = 0}) => <mesh position={[p[0], 0.006, p[2]]} rotation={[-Math.PI / 2, 0, r]} scale={[s[0], s[1], 1]}
  material={gc('puddle', () => new THREE.MeshStandardMaterial({color: '#4A5462', metalness: 0.9, roughness: 0.06}))} receiveShadow><circleGeometry args={[1, 28]} /></mesh>;
const AutumnTree = ({p, s = 1, seed = 1}) => { const r = rnd(seed * 7); const cols = ['#E8A030', '#D9782A', '#F2C447', '#C8582A'];
  const blob = gc('ablob', () => new THREE.IcosahedronGeometry(0.6, 1));
  return <group position={p} scale={s}>
    <Cyl rt={0.07} rb={0.12} h={2.1} p={[0, 1.05, 0]} m={std('bark2', {color: '#4E3A2C', roughness: 1})} seg={10} />
    {Array.from({length: 8}, (_, i) => <mesh key={i} geometry={blob} material={std('aleaf' + ((seed + i) % 4), {color: cols[(seed + i) % 4], roughness: 0.9, flatShading: true})} castShadow receiveShadow position={[(r() - 0.5) * 1.1, 2.1 + r() * 1.0, (r() - 0.5) * 1.0]} scale={0.6 + r() * 0.5} rotation={[r() * 3, r() * 3, 0]} />)}
  </group>; };
const UtilityPole = ({p}) => <group position={p}>
  <Cyl rt={0.09} rb={0.13} h={7} p={[0, 3.5, 0]} m={std('pole', {color: '#6A6660', roughness: 0.95})} seg={12} />
  <RB s={[1.6, 0.08, 0.08]} p={[0, 6.4, 0]} m={std('poleArm', {color: '#3A3836'})} rad={0.02} />
  {[-0.6, 0, 0.6].map((x) => <Cyl key={x} rt={0.04} h={0.12} p={[x, 6.5, 0]} m={std('insul', {color: '#E8E4DA'})} seg={10} />)}
  <RB s={[0.34, 0.5, 0.3]} p={[0.25, 5.4, 0.1]} m={std('xfmr', {color: '#7C8488', metalness: 0.4})} rad={0.03} />
</group>;

// ------------------------------------------------------------------ SET 1: the road along the prison wall, rainy morning
// road runs along x; prison wall on the far side (z = -5); utility poles on the near side (z = +4.6)
export const PrisonWallRoad = ({t = 0, car = true, carP = [0, 0, -0.4], bike = true, bikeP = [3.6, 0, 1.0], bikeRot = Math.PI, smoke = 0, smokeP = null, rain = true, bikeLight = 0, rainX = null, bikeScratch = false, flare = 0, children = null}) => {
  const wall = std('prisonWall', {map: concreteT(), roughness: 0.92});
  return <group>
    <TimeLight time="rain" fog={[18, 70]} shadow={[16, 12, 12]} />
    {/* road + kerbs + pavements */}
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={gc('wetAsphM', () => new THREE.MeshStandardMaterial({map: wetAsphaltT(), roughness: 0.4, metalness: 0.15}))}><planeGeometry args={[90, 8]} /></mesh>
    {[-1, 1].map((s) => <WBox key={s} s={[90, 0.14, 0.25]} p={[0, 0.07, s * 4.1]} m={std('kerb', {color: '#A8A49C'})} cast={false} />)}
    <WBox s={[90, 0.12, 1.6]} p={[0, 0.06, -4.95]} m={std('paveW', {map: pavingT(), roughness: 0.6})} cast={false} />
    <WBox s={[90, 0.12, 2.6]} p={[0, 0.06, 5.45]} m={std('paveS', {map: pavingT(), roughness: 0.6})} cast={false} />
    {[-0.09, 0.09].map((z) => <mesh key={z} position={[0, 0.009, z + 1.6]} rotation={[-Math.PI / 2, 0, 0]} material={std('laneY', {color: '#E8B830', roughness: 0.5})}><planeGeometry args={[90, 0.1]} /></mesh>)}
    {[-3.75, 3.75].map((z) => <mesh key={z} position={[0, 0.009, z]} rotation={[-Math.PI / 2, 0, 0]} material={std('laneW', {color: '#ECE8DC', roughness: 0.5})}><planeGeometry args={[90, 0.14]} /></mesh>)}
    {/* hedge along the wall foot */}
    {Array.from({length: 34}, (_, i) => <mesh key={'h' + i} position={[-44 + i * 2.7, 0.55, -5.4]} scale={[1.7, 0.55, 0.45]} material={std('hedge' + (i % 2), {color: i % 2 ? '#4E7A36' : '#5E8A3E', roughness: 0.95, flatShading: true})} castShadow receiveShadow><icosahedronGeometry args={[0.8, 1]} /></mesh>)}
    {/* street lamps (lit: it is a dark rainy morning) + a speed sign */}
    {[-12, 7, 18].map((x) => <group key={'l' + x} position={[x, 0.12, 4.5]}><Cyl rt={0.08} rb={0.1} h={4.2} p={[0, 2.1, 0]} m={std('lampP', {color: '#3A4A44', metalness: 0.1, roughness: 0.8})} seg={14} />
      <RB s={[0.12, 0.1, 1.2]} p={[0, 4.15, -0.55]} m={std('lampP', {})} /><RB s={[0.34, 0.14, 0.5]} p={[0, 4.08, -1.1]} m={std('lampP', {})} />
      <mesh position={[0, 4.0, -1.1]} rotation={[-Math.PI / 2, 0, 0]} material={emis('#FFE0A8', 3)}><planeGeometry args={[0.26, 0.4]} /></mesh>
      <pointLight position={[0, 3.6, -1.1]} color="#FFC888" intensity={7} distance={8} decay={2} /></group>)}
    <group position={[5.5, 0.12, 4.4]}><Cyl rt={0.04} h={2.4} p={[0, 1.2, 0]} m={std('signP', {color: '#8A9096', metalness: 0.3})} seg={10} />
      <mesh position={[0, 2.4, 0.03]} material={gc('spd', () => new THREE.MeshBasicMaterial({map: tex('spdT', 128, 128, (g, W) => { g.fillStyle = '#C8302A'; g.beginPath(); g.arc(64, 64, 62, 0, 7); g.fill(); g.fillStyle = '#FFF'; g.beginPath(); g.arc(64, 64, 48, 0, 7); g.fill(); g.fillStyle = '#1A2A5A'; g.font = '900 52px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('40', 64, 68); }), toneMapped: true}))}><circleGeometry args={[0.32, 28]} /></mesh></group>
    {[[-5, 1.6, [1.6, 0.6]], [2.4, -2.2, [1.1, 0.5]], [7, 2.4, [1.4, 0.7]], [-11, -1.5, [1.8, 0.8]]].map(([x, z, s], i) => <Puddle key={i} p={[x, 0, z]} s={s} r={i} />)}
    {/* the prison wall: tall concrete, coping, barbed wire on brackets, one watch tower */}
    <WBox s={[90, 5.0, 0.5]} p={[0, 2.5, -6.0]} m={wall} rep={3} />
    <WBox s={[90, 0.2, 0.7]} p={[0, 5.1, -6.0]} m={std('coping', {color: '#8E8C86'})} />
    {Array.from({length: 30}, (_, i) => <RB key={i} s={[0.06, 0.7, 0.06]} p={[-44 + i * 3, 5.5, -5.8]} r={[0.5, 0, 0]} m={std('wirePost', {color: '#3A3A3C', metalness: 0.5})} rad={0.01} />)}
    {[0, 1].map((k) => <Cyl key={k} rt={0.012} h={90} p={[0, 5.62 + k * 0.17, -5.55 + k * 0.1]} r={[0, 0, Math.PI / 2]} m={std('barb', {color: '#5A5C60', metalness: 0.6, roughness: 0.4})} seg={5} />)}
    <group position={[-14, 0, -6.6]}>
      <WBox s={[1.6, 8, 1.6]} p={[0, 4, 0]} m={wall} />
      <WBox s={[2.6, 1.6, 2.6]} p={[0, 8.8, 0]} m={std('towerTop', {color: '#8C8A84'})} />
      <mesh position={[0, 8.9, 1.31]} material={std('towerWin', {color: '#20262C', metalness: 0.4, roughness: 0.2})}><planeGeometry args={[2.0, 0.6]} /></mesh>
      <mesh position={[0, 10.0, 0]} material={std('towerRoof', {color: '#4A4E52'})}><coneGeometry args={[2.1, 0.9, 4]} /></mesh>
    </group>
    {/* trees behind the wall (tops above it) and a row of street trees on the near side */}
    {[-30, -21, -9, -2, 6, 15, 24].map((x, i) => <AutumnTree key={i} p={[x, 2.2, -8.5 - (i % 2)]} s={1.5} seed={i + 3} />)}
    {[-16, 10, 22].map((x, i) => <AutumnTree key={'n' + i} p={[x, 0.12, 6.2]} s={1.1} seed={i + 1} />)}
    {[-22, -8, 6, 20].map((x) => <UtilityPole key={x} p={[x, 0.12, 4.6]} />)}
    {/* the near side (seen in reverse shots): grass verge, a low stone wall, autumn trees, a far hill */}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 26.75]} receiveShadow material={std('verge', {color: '#6E8A48', roughness: 0.95})}><planeGeometry args={[90, 40]} /></mesh>
    <WBox s={[90, 0.75, 0.4]} p={[0, 0.375, 7.25]} m={std('lowWall', {map: concreteT(), color: '#B8A890', roughness: 0.9})} />
    <WBox s={[90, 0.08, 0.5]} p={[0, 0.79, 7.25]} m={std('lowWallCap', {color: '#9C9080', roughness: 0.8})} />
    {[-13, -8.5, -4.2, 0.6, 5.2, 9.8, 14.5].map((x, i) => <AutumnTree key={'nt' + i} p={[x, 0, 9.2 + (i % 2) * 1.4]} s={1.0 + (i % 3) * 0.15} seed={20 + i} />)}
    <mesh position={[0, -6, 46]} scale={[60, 12, 6]} material={std('hill', {color: '#6A7E58', roughness: 1})}><sphereGeometry args={[1, 24, 12]} /></mesh>
    {[-0.6, 0, 0.6].map((dz) => <Cyl key={dz} rt={0.012} h={90} p={[0, 6.48, 4.6 + dz * 0]} r={[0, 0, Math.PI / 2]} m={std('pWire', {color: '#1A1A1A'})} seg={4} />)}
    {/* the cash car + the white motorbike */}
    {car && <Car p={carP} color="#1E2A44" s={0.88} />}
    {bike && <Motorbike p={bikeP} rotY={bikeRot} light={bikeLight} scratch={bikeScratch} />}
    {smoke > 0 && <FlareSmoke p={smokeP || [carP[0] - 0.3, 0, carP[2]]} k={smoke} t={t} />}
    {flare > 0 && <GroundFlare p={[carP[0] + 1.25, 0, carP[2] + 0.1]} k={flare} t={t} />}
    {rain && <Rain at={[rainX ?? carP[0], 0, -2.4]} t={t} box={[26, 9, 7]} n={650} />}
    {bikeScratch && <PaintTin p={[bikeP[0] + 0.2, 0, bikeP[2] + 0.75]} />}
    {children}
  </group>;
};

// ------------------------------------------------------------------ SET 2: bank loading yard, morning (cash boxes onto the car)
export const BankYard = ({boxesOnTrolley = 4, car = true, postbox = false}) => {
  const wall = std('bankBack', {map: stoneT(), roughness: 0.85});
  return <group>
    <TimeLight time="morning" fog={[22, 80]} shadow={[12, 10, 10]} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={std('yardFloor', {map: pavingT(), roughness: 0.7})}><planeGeometry args={[40, 30]} /></mesh>
    <WBox s={[16, 7, 0.6]} p={[0, 3.5, -4]} m={wall} rep={2} />
    <WBox s={[0.6, 7, 10]} p={[-8, 3.5, 1]} m={wall} rep={2} />
    {/* back door with a steel frame and a small awning, sign over it */}
    <WBox s={[1.8, 2.6, 0.1]} p={[-1.5, 1.3, -3.66]} m={std('steelDoor', {color: '#56606A', metalness: 0.5, roughness: 0.45})} />
    <RB s={[2.4, 0.12, 1.0]} p={[-1.5, 2.95, -3.2]} m={std('awnYard', {color: '#2C3E6A'})} rad={0.03} />
    <group position={[-1.5, 3.6, -3.66]}>
      <RB s={[3.0, 0.7, 0.1]} p={[0, 0, 0]} m={std('bankSignBox', {color: '#1E2A44'})} rad={0.02} />
      <mesh position={[0, 0, 0.06]} material={gc('bankSign', () => new THREE.MeshBasicMaterial({map: signTex('bankYard', 'BANK', {bg: ['#24365C', '#1A2848'], fg: '#F2D98A', font: '900 $px Georgia, serif', size: 150, border: '#C9A24A'})}))}><planeGeometry args={[2.9, 0.62]} /></mesh>
    </group>
    {/* barred windows */}
    {[2.2, 4.6].map((x) => <group key={x} position={[x, 3.2, -3.68]}>
      <mesh material={std('yardWin', {color: '#2A3036', metalness: 0.3, roughness: 0.2})}><planeGeometry args={[1.2, 1.4]} /></mesh>
      {[-0.4, -0.13, 0.13, 0.4].map((dx) => <Cyl key={dx} rt={0.02} h={1.4} p={[dx, 0, 0.04]} m={std('bars', {color: '#1E1E20', metalness: 0.6})} seg={6} />)}
    </group>)}
    {/* the cash car, rear to camera, and the trolley with steel boxes */}
    {car && <Car p={[2.2, 0, 0.4]} rotY={-Math.PI / 2 + 0.25} color="#1E2A44" s={0.88} />}
    {postbox && <PostBox p={[4.2, 0, -1.6]} />}
    <group position={[-0.6, 0, 0.6]} rotation={[0, 0.3, 0]}>
      <RB s={[1.2, 0.06, 0.7]} p={[0, 0.3, 0]} m={std('trolley', {color: '#5A646C', metalness: 0.6, roughness: 0.4})} rad={0.02} />
      <Cyl rt={0.02} h={0.9} p={[-0.62, 0.72, 0]} r={[0, 0, 0.12]} m={std('trolley', {})} seg={8} />
      {[[-0.45, -0.28], [0.45, -0.28], [-0.45, 0.28], [0.45, 0.28]].map(([x, z], i) => <mesh key={i} position={[x, 0.08, z]} rotation={[Math.PI / 2, 0, 0]} material={std('tyre', {color: '#151515'})}><torusGeometry args={[0.06, 0.025, 8, 14]} /></mesh>)}
      {Array.from({length: boxesOnTrolley}, (_, i) => <CashBox key={i} p={[(i % 2) * 0.54 - 0.27, 0.33 + Math.floor(i / 2) * 0.34, 0]} />)}
    </group>
    {/* granite plinth + cornice bands, upper floor of warm-lit windows, drainpipes, AC boxes */}
    <WBox s={[16, 0.9, 0.7]} p={[0, 0.45, -3.95]} m={std('granite', {map: stoneT(), color: '#7A746C', roughness: 0.7})} rep={1} />
    <WBox s={[16.2, 0.22, 0.9]} p={[0, 4.4, -3.85]} m={std('cornice', {color: '#E8DCC4', roughness: 0.7})} />
    {[-6.2, -4.2, 0.6, 2.6, 4.6, 6.6].map((x) => <group key={'w' + x} position={[x, 5.5, -3.68]}>
      <RB s={[1.15, 1.35, 0.12]} m={std('winFrame', {color: '#EDE4D0'})} rad={0.02} />
      <mesh position={[0, 0, 0.07]} material={emis('#FFD9A0', 0.9)}><planeGeometry args={[0.95, 1.15]} /></mesh>
      <RB s={[0.05, 1.15, 0.04]} p={[0, 0, 0.09]} m={std('winFrame', {})} rad={0.01} /><RB s={[0.95, 0.05, 0.04]} p={[0, 0.1, 0.09]} m={std('winFrame', {})} rad={0.01} />
      <RB s={[1.3, 0.08, 0.3]} p={[0, -0.72, 0.1]} m={std('sill', {color: '#D8CCB4'})} rad={0.02} /></group>)}
    {[-3.4, 6.0].map((x) => <Cyl key={'dp' + x} rt={0.07} h={7} p={[x, 3.5, -3.6]} m={std('drain', {color: '#5A6A5E', metalness: 0.3, roughness: 0.6})} seg={12} />)}
    {[[5.6, 1.6], [-5.4, 2.0]].map(([x, y]) => <group key={'ac' + x} position={[x, y, -3.45]}><RB s={[0.9, 0.62, 0.42]} m={std('ac', {color: '#E4E6E2', roughness: 0.5})} rad={0.03} />
      <mesh position={[0.12, 0, 0.215]} material={std('acFan', {color: '#3A3E42'})}><circleGeometry args={[0.22, 24]} /></mesh></group>)}
    {/* door: steel panels, small window, handle, steps */}
    <RB s={[2.1, 2.8, 0.14]} p={[-1.5, 1.4, -3.62]} m={std('doorFrame', {color: '#2C3540', metalness: 0.4})} rad={0.02} />
    {[0.7, 1.9].map((y) => <RB key={'dpn' + y} s={[1.5, 0.9, 0.04]} p={[-1.5, y, -3.56]} m={std('doorPanel', {color: '#6A7682', metalness: 0.5, roughness: 0.4})} rad={0.02} />)}
    <RB s={[0.06, 0.4, 0.06]} p={[-0.8, 1.25, -3.5]} m={std('brass', {color: '#C9A24A', metalness: 0.8, roughness: 0.3})} rad={0.02} />
    {[0, 1].map((k) => <WBox key={'st' + k} s={[2.8 - k * 0.4, 0.14, 0.7 - k * 0.3]} p={[-1.5, 0.07 + k * 0.14, -3.3 - k * 0.05]} m={std('step', {color: '#B8B2A6', roughness: 0.8})} />)}
    {/* yellow-black bollards, parking lines, plants, a guard booth */}
    {[-3.2, 0.3].map((x) => <group key={'bo' + x} position={[x, 0, -1.6]}><Cyl rt={0.11} h={0.9} p={[0, 0.45, 0]} m={std('boll', {color: '#E8B830', roughness: 0.5})} seg={16} />
      {[0.2, 0.5].map((y) => <Cyl key={y} rt={0.113} h={0.12} p={[0, y, 0]} m={std('bollK', {color: '#1A1A1A'})} seg={16} />)}</group>)}
    {[1.0, 3.6, 6.2].map((x) => <mesh key={'pl' + x} position={[x, 0.006, 0.6]} rotation={[-Math.PI / 2, 0, 0]} material={std('pline', {color: '#F2EEE2'})}><planeGeometry args={[0.1, 4.6]} /></mesh>)}
    {[-4.4, 1.4].map((x) => <group key={'pot' + x} position={[x, 0, -3.1]}><Cyl rt={0.32} rb={0.26} h={0.6} p={[0, 0.3, 0]} m={std('pot', {color: '#B0563A', roughness: 0.8})} seg={18} />
      <mesh position={[0, 0.95, 0]} scale={[1, 1.2, 1]} material={std('shrub', {color: '#3E7A3A', flatShading: true})} castShadow><icosahedronGeometry args={[0.42, 1]} /></mesh></group>)}
    <group position={[-6.2, 0, -1.2]}><RB s={[1.4, 2.3, 1.4]} p={[0, 1.15, 0]} m={std('booth', {color: '#2C3E6A'})} rad={0.04} />
      <mesh position={[0, 1.5, 0.71]} material={std('boothWin', {color: '#BFD8E6', metalness: 0.3, roughness: 0.1})}><planeGeometry args={[1.0, 0.7]} /></mesh>
      <RB s={[1.6, 0.14, 1.6]} p={[0, 2.37, 0]} m={std('boothRoof', {color: '#E8DCC4'})} rad={0.03} /></group>
    <Tree p={[7.2, 0, -2.4]} s={1.3} seed={4} />
  </group>;
};

// ------------------------------------------------------------------ SET 3: police war room (Mode B: cobalt walls, one amber lamp)
export const WarRoom = ({letter = false, stackK = 1, lamp = 1}) => {
  const wall = std('warWall', {map: plasterT('#2E4274', 9), roughness: 0.95}), r = rnd(31);
  const floor = std('warFloor', {map: tex('warLino', 512, 512, (g, W) => { for (let y = 0; y < W; y += 64) for (let x = 0; x < W; x += 64) { g.fillStyle = ((x + y) / 64) % 2 ? '#4A4C52' : '#3E4046'; g.fillRect(x, y, 64, 64); } noise(g, W, W, 9000, 0.12, 62, 2); }, [3, 3]), roughness: 0.6});
  const photo = (i) => gc('mug' + (i % 6), () => new THREE.MeshBasicMaterial({map: tex('mugT' + (i % 6), 96, 120, (g, W, H) => { g.fillStyle = '#E8E2D2'; g.fillRect(0, 0, W, H);
    g.fillStyle = ['#6A5A4E', '#4E4A46', '#7A6656', '#5A4E44', '#3E3A36', '#6E625A'][i % 6]; g.beginPath(); g.arc(W / 2, H * 0.4, W * 0.24, 0, Math.PI * 2); g.fill(); g.fillRect(W * 0.22, H * 0.62, W * 0.56, H * 0.3);
    g.fillStyle = '#1A1A1A'; g.fillRect(W * 0.1, H * 0.9, W * 0.8, 6); }), toneMapped: true}));
  const pins = Array.from({length: 28}, (_, i) => [-2.3 + (i % 7) * 0.76 + (r() - 0.5) * 0.15, 2.45 - Math.floor(i / 7) * 0.5 + (r() - 0.5) * 0.1]);
  return <group>
    <SceneEnv bg="#1A2032" fog={null} />
    <hemisphereLight args={['#8A9CD8', '#2A2A30', 1.5]} />
    <pointLight position={[1.2, 2.2, 2.4]} intensity={6} distance={9} color="#B8C8F0" />
    <spotLight position={[1.0, 2.6, 1.2]} angle={0.6} penumbra={0.6} intensity={10} distance={7} color="#FFC888" target-position={[1.3, 1.4, -1.7]} castShadow />
    <WBox s={[8, 0.1, 7]} p={[0, -0.05, 0]} m={floor} cast={false} />
    <WBox s={[8, 3.4, 0.15]} p={[0, 1.7, -3.5]} m={wall} /><WBox s={[0.15, 3.4, 7]} p={[-4, 1.7, 0]} m={wall} /><WBox s={[0.15, 3.4, 7]} p={[4, 1.7, 0]} m={wall} />
    <WBox s={[8, 0.12, 7]} p={[0, 3.46, 0]} m={std('warCeil', {color: '#5A6480'})} cast={false} />
    {[-1.6, 1.6].map((x) => <group key={'pl' + x} position={[x, 3.4, -1.2]}><Cyl rt={0.006} h={0.6} p={[0, -0.3, 0]} m={std('wire', {color: '#111'})} seg={6} />
      <mesh position={[0, -0.66, 0]} material={std('shadeG', {color: '#2E6A4A', metalness: 0.3, roughness: 0.4, side: THREE.DoubleSide})}><coneGeometry args={[0.3, 0.2, 24, 1, true]} /></mesh>
      <mesh position={[0, -0.74, 0]} material={emis('#FFE2B0', 3)}><sphereGeometry args={[0.07, 12, 8]} /></mesh>
      <pointLight position={[0, -0.85, 0]} color="#FFD49A" intensity={5 * lamp} distance={5} decay={2} /></group>)}
    {/* window with blinds on the left wall (cool daylight) */}
    <group position={[-3.92, 1.9, -1.6]} rotation={[0, Math.PI / 2, 0]}>
      <mesh material={emis('#BFD8F0', 1.1)}><planeGeometry args={[1.6, 1.4]} /></mesh>
      {Array.from({length: 12}, (_, i) => <RB key={i} s={[1.62, 0.07, 0.02]} p={[0, -0.64 + i * 0.116, 0.03]} r={[0.5, 0, 0]} m={std('blind', {color: '#E8E0CE'})} rad={0.005} />)}
    </group>
    <pointLight position={[-3.2, 1.9, -1.6]} intensity={4} distance={5} decay={2} color="#C8DCF4" />
    {/* green filing cabinets + wall clock */}
    {[-3.4, -2.75].map((x) => <group key={'fc' + x} position={[x, 0, -3.05]}><RB s={[0.6, 1.35, 0.6]} p={[0, 0.675, 0]} m={std('cab', {color: '#4E6A5A', metalness: 0.3, roughness: 0.5})} rad={0.02} />
      {[0.35, 0.75, 1.15].map((y) => <RB key={y} s={[0.2, 0.04, 0.04]} p={[0, y, 0.31]} m={std('brass', {color: '#C9A24A', metalness: 0.8, roughness: 0.3})} rad={0.01} />)}</group>)}
    <group position={[2.9, 3.0, -3.4]}><Cyl rt={0.22} h={0.05} r={[Math.PI / 2, 0, 0]} m={std('clockR', {color: '#2A2A2A'})} seg={24} />
      <mesh position={[0, 0, 0.03]} material={std('clockF', {color: '#F4EEDC'})}><circleGeometry args={[0.19, 24]} /></mesh>
      <RB s={[0.02, 0.14, 0.01]} p={[0, 0.06, 0.04]} m={std('clockH', {color: '#111'})} rad={0.004} /><RB s={[0.1, 0.02, 0.01]} p={[0.04, 0, 0.04]} m={std('clockH', {})} rad={0.004} /></group>
    {/* the suspects board: cork, 28 photos, red strings between them */}
    <RB s={[5.6, 2.2, 0.06]} p={[0, 1.95, -3.38]} m={std('cork', {color: '#A87E50', roughness: 1})} rad={0.02} />
    {pins.map(([x, y], i) => <group key={i} position={[x, y - 0.55, -3.33]} rotation={[0, 0, (r() - 0.5) * 0.2]}>
      <mesh material={photo(i)}><planeGeometry args={[0.32, 0.4]} /></mesh>
      <mesh position={[0, 0.17, 0.01]} material={std('pin', {color: '#D02A2A'})}><sphereGeometry args={[0.025, 8, 6]} /></mesh></group>)}
    {Array.from({length: 18}, (_, i) => { const a = pins[(i * 5) % 28], b = pins[(i * 11 + 3) % 28]; const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy);
      return <mesh key={'s' + i} position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 0.38, -3.31]} rotation={[0, 0, Math.atan2(dy, dx)]} material={emis('#C8282A', 0.9)}><planeGeometry args={[L, 0.012]} /></mesh>; })}
    {letter && <group position={[2.35, 1.95, -3.34]} rotation={[0, 0, 0.06]}><mesh material={gc('letterPin', () => new THREE.MeshBasicMaterial({map: letterTex(), toneMapped: true}))}><planeGeometry args={[0.5, 0.66]} /></mesh>
      <mesh position={[0, 0.3, 0.01]} material={std('pin', {color: '#D02A2A'})}><sphereGeometry args={[0.03, 8, 6]} /></mesh>
      <mesh position={[0.42, 0.02, 0.012]} rotation={[0, 0, -0.08]} material={emis('#C8282A', 0.9)}><planeGeometry args={[0.5, 0.016]} /></mesh></group>}
    {/* wanted sketch: a helmet + goggles face */}
    <group position={[3.2, 1.9, -3.38]}>
      <mesh material={gc('wanted', () => new THREE.MeshBasicMaterial({map: tex('wantedT', 256, 340, (g, W, H) => { g.fillStyle = '#EFE6CC'; g.fillRect(0, 0, W, H); g.strokeStyle = '#2A2622'; g.lineWidth = 6;
        g.beginPath(); g.arc(W / 2, H * 0.5, 70, 0, Math.PI * 2); g.stroke(); g.fillStyle = '#F4F4F0'; g.beginPath(); g.arc(W / 2, H * 0.44, 80, Math.PI, 0); g.fill(); g.stroke();
        for (const s of [-1, 1]) { g.beginPath(); g.arc(W / 2 + s * 30, H * 0.36, 18, 0, Math.PI * 2); g.stroke(); }
        g.fillStyle = '#2A2622'; g.font = '900 46px Georgia'; g.textAlign = 'center'; g.fillText('?', W / 2, H * 0.62); g.font = '900 40px Georgia'; g.fillStyle = '#A0201E'; g.fillText('WANTED', W / 2, 52); }), toneMapped: true}))}><planeGeometry args={[0.8, 1.06]} /></mesh>
    </group>
    {/* desk, lamp, phone, mountains of files */}
    <RB s={[2.4, 0.08, 1.1]} p={[0, 0.78, -0.4]} m={std('warDesk', {map: woodT(), color: '#8A6440'})} rad={0.02} />
    {[[-1.1, -0.85], [1.1, -0.85], [-1.1, 0.05], [1.1, 0.05]].map(([x, z], i) => <RB key={i} s={[0.07, 0.76, 0.07]} p={[x, 0.38, z]} m={std('warDesk', {})} rad={0.01} />)}
    <group position={[-0.8, 0.82, -0.6]}>
      <Cyl rt={0.1} h={0.03} p={[0, 0.015, 0]} m={std('lampBase', {color: '#2A2C30', metalness: 0.5})} seg={16} />
      <Cyl rt={0.012} h={0.5} p={[0.06, 0.27, 0]} r={[0, 0, -0.3]} m={std('lampBase', {})} seg={8} />
      <mesh position={[0.2, 0.5, 0.05]} rotation={[0.4, 0, 0.5]} material={std('lampShadeA', {color: '#C9A24A', metalness: 0.5, roughness: 0.35, side: THREE.DoubleSide})}><coneGeometry args={[0.14, 0.18, 20, 1, true]} /></mesh>
      <mesh position={[0.22, 0.44, 0.06]} material={emis('#FFD9A0', 3)}><sphereGeometry args={[0.04, 10, 8]} /></mesh>
    </group>
    <spotLight position={[-0.55, 1.3, -0.5]} angle={0.9} penumbra={0.7} intensity={5} distance={4} color="#FFB868" target-position={[-0.6, 0.8, -0.2]} castShadow />
    <pointLight position={[2.5, 2.4, 2.5]} intensity={2.2} distance={8} color="#7A90D0" />
    <RB s={[0.24, 0.09, 0.18]} p={[0.7, 0.87, -0.7]} m={std('phone', {color: '#141416', roughness: 0.4})} rad={0.03} />
    {[[-1.05, -0.2, 3], [-0.7, -0.15, 4], [-1.9, -2.7, 14], [-1.4, -2.9, 9], [2.9, -2.7, 19], [3.3, -2.2, 12]].map(([x, z, n], k) => <group key={k} position={[x, k < 2 ? 0.82 : 0, z]}>
      {Array.from({length: Math.max(1, Math.round(n * stackK))}, (_, i) => <RB key={i} s={[0.34, 0.07, 0.25]} p={[(r() - 0.5) * 0.04, 0.035 + i * 0.072, (r() - 0.5) * 0.04]} r={[0, (r() - 0.5) * 0.3, 0]}
        m={std('file' + (i % 3), {color: ['#D8C08A', '#C8B07A', '#E2D2A2'][i % 3], roughness: 0.9})} rad={0.008} />)}</group>)}
  </group>;
};

// ------------------------------------------------------------------ SET 4: factory payday hall (warm sunbeams, envelopes on a table)
const corrugT = () => tex('corrug', 256, 256, (g, W) => { for (let x = 0; x < W; x += 16) { const gr = g.createLinearGradient(x, 0, x + 16, 0); gr.addColorStop(0, '#8A9AA0'); gr.addColorStop(0.5, '#B4C2C6'); gr.addColorStop(1, '#7A8A90'); g.fillStyle = gr; g.fillRect(x, 0, 16, W); } noise(g, W, W, 4000, 0.1, 81, 2); });
export const FactoryHall = ({envelopes = 40}) => { const r = rnd(41);
  const wall = std('factWall', {map: corrugT(), roughness: 0.6, metalness: 0.2});
  return <group>
    <SceneEnv bg="#3A342C" fog={null} />
    <hemisphereLight args={['#FFF0D8', '#5A4A38', 1.25]} />
    <pointLight position={[0, 4.6, 1]} intensity={8} distance={14} color="#FFE4BC" />
    <WBox s={[14, 0.1, 10]} p={[0, -0.05, 0]} m={std('factFloor', {map: plasterT('#7A766C', 11), roughness: 0.8})} cast={false} />
    <WBox s={[14, 6, 0.15]} p={[0, 3, -5]} m={wall} rep={2} /><WBox s={[0.15, 6, 10]} p={[-7, 3, 0]} m={wall} rep={2} /><WBox s={[0.15, 6, 10]} p={[7, 3, 0]} m={wall} rep={2} />
    {/* high windows + sunbeams */}
    {[-4.5, -1.5, 1.5, 4.5].map((x) => <group key={x}>
      <mesh position={[x, 4.6, -4.9]} material={emis('#E8F2FF', 0.95)}><planeGeometry args={[2.0, 1.1]} /></mesh>
      <mesh position={[x + 0.6, 2.4, -2.6]} rotation={[-0.75, 0, 0.12]} material={gc('beam', () => new THREE.MeshBasicMaterial({color: '#FFE2A8', transparent: true, opacity: 0.09, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending}))}><planeGeometry args={[1.9, 6.0]} /></mesh>
    </group>)}
    <directionalLight position={[2, 9, -8]} intensity={1.6} color="#FFE0B0" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-8} shadow-camera-right={8} shadow-camera-top={8} shadow-camera-bottom={-8} />
    <pointLight position={[0, 3, 3]} intensity={3} distance={12} color="#A8B8D8" />
    {/* painted dado: factory green below, cream above (back + sides) */}
    <WBox s={[13.9, 1.4, 0.04]} p={[0, 0.7, -4.9]} m={std('dado', {color: '#3E7A5E', roughness: 0.6})} cast={false} />
    <WBox s={[13.9, 0.1, 0.06]} p={[0, 1.42, -4.89]} m={std('dadoT', {color: '#E8B830'})} cast={false} />
    {[-1, 1].map((sd) => <WBox key={'dd' + sd} s={[0.04, 1.4, 9.9]} p={[sd * 6.9, 0.7, 0]} m={std('dado', {})} cast={false} />)}
    <WBox s={[14, 0.15, 10]} p={[0, 6.0, 0]} m={std('factRoof', {color: '#6A6458'})} cast={false} />
    {/* skylights */}
    {[-3, 1.5].map((z) => <mesh key={'sk' + z} position={[0, 5.92, z]} rotation={[Math.PI / 2, 0, 0]} material={emis('#F4F8FF', 1.2)}><planeGeometry args={[9, 1.2]} /></mesh>)}
    {/* bunting across the hall */}
    {[-3.6, -2.0].map((z, zi) => { const N = 22; return <group key={'bt' + z}>{Array.from({length: N}, (_, i) => { const x = -6.4 + i * (12.8 / (N - 1)), sag = 4.7 - 0.55 * (1 - Math.pow((x / 6.4), 2));
      return <mesh key={i} position={[x, sag - 0.16, z]} material={std('flag' + ((i + zi) % 5), {color: ['#C8302A', '#E8B830', '#2E6AB0', '#3E9A5A', '#E8722A'][(i + zi) % 5], side: THREE.DoubleSide, roughness: 0.8})}><circleGeometry args={[0.18, 3, -Math.PI / 2]} /></mesh>; })}</group>; })}
    {/* yellow safety lines + crates */}
    {[-2.2, 2.2].map((x) => <mesh key={'sl' + x} position={[x, 0.006, 0.8]} rotation={[-Math.PI / 2, 0, 0]} material={std('safety', {color: '#E8B830', roughness: 0.6})}><planeGeometry args={[0.12, 6]} /></mesh>)}
    {[[-4.4, -1.6, 0], [-3.8, -1.2, 1], [-4.2, -1.4, 2], [4.3, -0.4, 0], [4.9, -0.8, 1]].map(([x, z, k], i) => <RB key={'cr' + i} s={[0.7, 0.55, 0.6]} p={[x, 0.275 + (k === 2 ? 0.55 : 0), z]} r={[0, i * 0.3, 0]} m={std('crate', {map: woodT(), color: '#C89A60'})} rad={0.02} />)}
    {/* steel roof trusses */}
    {[-4, 0, 4].map((z) => <RB key={z} s={[14, 0.18, 0.18]} p={[0, 5.6, z]} m={std('truss', {color: '#3E4448', metalness: 0.5})} rad={0.02} />)}
    {/* banner (Telugu): bonus day */}
    <group position={[0, 3.3, -4.86]} scale={1.15}>
      <mesh material={gc('banner', () => new THREE.MeshBasicMaterial({map: signTex('bonusTe', 'బోనస్ రోజు', {bg: ['#C8302A', '#A82420'], fg: '#FFF4D6', font: '900 $px "Nirmala UI", "Gautami", sans-serif', size: 140, border: '#F2C84A'}), toneMapped: true}))}><planeGeometry args={[4.6, 1.0]} /></mesh>
    </group>
    {/* machines in the back */}
    {[-5, 5].map((x) => <group key={x} position={[x, 0, -3.6]}>
      <RB s={[2.2, 1.6, 1.4]} p={[0, 0.8, 0]} m={std('machine' + x, {color: x < 0 ? '#E8722A' : '#2E6AB0', metalness: 0.3, roughness: 0.45})} rad={0.06} />
      <Cyl rt={0.35} h={0.3} p={[0, 1.75, 0]} r={[Math.PI / 2, 0, 0]} m={std('machineW', {color: '#2A2C2E', metalness: 0.5})} seg={20} />
    </group>)}
    {/* the pay table with stacks of bonus envelopes */}
    <RB s={[3.2, 0.08, 1.0]} p={[0, 0.78, -0.6]} m={std('payTable', {map: woodT(), color: '#9A7448'})} rad={0.02} />
    {[[-1.5, -1.0], [1.5, -1.0], [-1.5, -0.2], [1.5, -0.2]].map(([x, z], i) => <RB key={i} s={[0.07, 0.76, 0.07]} p={[x, 0.38, z]} m={std('payTable', {})} rad={0.01} />)}
    {Array.from({length: envelopes}, (_, i) => { const col = i % 8, row = Math.floor(i / 8);
      return <RB key={i} s={[0.2, 0.012, 0.28]} p={[-1.2 + col * 0.34, 0.83 + (row % 5) * 0.014, -0.6 + (Math.floor(row / 5) - 0.5) * 0.0]} r={[0, (r() - 0.5) * 0.15, 0]} m={std('env', {color: '#C9A46A', roughness: 0.9})} rad={0.003} />; })}
    <RB s={[0.5, 0.3, 0.35]} p={[1.3, 0.97, -0.75]} m={std('cashboxT', {color: '#9AA2A8', metalness: 0.5, roughness: 0.4})} rad={0.02} />
  </group>;
};

// ------------------------------------------------------------------ added for the Short (8 Dec 2026)
// road flare lying on the wet road (the "bomb"): red stick, glowing tip, thin smoke trail
export const GroundFlare = ({p, k = 1, t = 0}) => <group position={p} rotation={[0, 0.6, 0]}>
  <Cyl rt={0.03} h={0.3} p={[0, 0.03, 0]} r={[0, 0, Math.PI / 2]} m={std('flareR', {color: '#C8302A', roughness: 0.5})} seg={12} />
  <Cyl rt={0.032} h={0.05} p={[-0.16, 0.03, 0]} r={[0, 0, Math.PI / 2]} m={std('flareW', {color: '#F2F0EA'})} seg={12} />
  <mesh position={[0.17, 0.03, 0]} material={emis('#FF6A3A', 5)}><sphereGeometry args={[0.035, 12, 8]} /></mesh>
  <pointLight position={[0.2, 0.15, 0]} color="#FF4A2A" intensity={6 * k} distance={2.5} decay={2} />
  {Array.from({length: 9}, (_, i) => { const u = ((t * 0.6 + i / 9) % 1); return <mesh key={i} position={[0.18 + u * 0.25, 0.06 + u * 0.9, Math.sin(i * 2.1 + t) * 0.08 * u]} scale={0.04 + u * 0.16}>
    <sphereGeometry args={[1, 10, 8]} /><meshStandardMaterial color="#E8C8C0" transparent opacity={0.5 * k * (1 - u)} depthWrite={false} /></mesh>; })}
</group>;
export const PaintTin = ({p}) => <group position={p}>
  <Cyl rt={0.11} h={0.2} p={[0, 0.1, 0]} m={std('tin', {color: '#B8BEC4', metalness: 0.7, roughness: 0.35})} seg={18} />
  <mesh position={[0, 0.201, 0]} rotation={[-Math.PI / 2, 0, 0]} material={std('tinPaint', {color: '#F6F6F2', roughness: 0.3})}><circleGeometry args={[0.1, 18]} /></mesh>
  <mesh position={[0, 0.1, 0.111]} material={std('tinLabel', {color: '#F6F6F2'})}><planeGeometry args={[0.12, 0.1]} /></mesh>
  <group position={[0.2, 0.02, 0.05]} rotation={[0, 0.7, Math.PI / 2]}><Cyl rt={0.012} h={0.26} m={std('brushH', {map: woodT()})} seg={8} />
    <RB s={[0.07, 0.08, 0.025]} p={[0, 0.16, 0]} m={std('brushB', {color: '#F2F2EE'})} rad={0.01} /></group>
</group>;
// red pillar post box
export const PostBox = ({p, r = 0}) => <group position={p} rotation={[0, r, 0]}>
  <Cyl rt={0.24} h={1.25} p={[0, 0.625, 0]} m={std('postR', {color: '#C42A22', roughness: 0.45, metalness: 0.1})} seg={28} />
  <mesh position={[0, 1.25, 0]} scale={[1, 0.45, 1]} material={std('postR', {})} castShadow><sphereGeometry args={[0.26, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
  <Cyl rt={0.27} h={0.06} p={[0, 1.24, 0]} m={std('postK', {color: '#8A1A14'})} seg={28} />
  <RB s={[0.24, 0.035, 0.05]} p={[0, 1.08, 0.225]} m={std('slot', {color: '#120A08'})} rad={0.01} />
  <Cyl rt={0.27} h={0.12} p={[0, 0.06, 0]} m={std('postBase', {color: '#2A2A2A'})} seg={28} />
  <mesh position={[0, 0.8, 0.243]} material={std('postPlate', {color: '#F2D98A'})}><planeGeometry args={[0.16, 0.1]} /></mesh>
</group>;
// wall calendar showing a big day number
const calTex = (d) => tex('calday' + d, 256, 300, (g, W, H) => { g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, W, H); g.fillStyle = '#C0302A'; g.fillRect(0, 0, W, 70);
  g.fillStyle = '#1A1A1A'; g.font = '900 170px Georgia'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(d), W / 2, 190); });
export const WallCalendar = ({p, day = 10, flip = 0}) => <group position={p}>
  <RB s={[0.5, 0.6, 0.02]} p={[0, 0, -0.012]} m={std('calB', {color: '#2A2A2A'})} rad={0.01} />
  <mesh position={[0, -0.02, 0.002]} material={gc('calm' + day, () => new THREE.MeshBasicMaterial({map: calTex(day), toneMapped: true}))}><planeGeometry args={[0.46, 0.54]} /></mesh>
  {flip > 0 && <group position={[0, 0.25, 0.006]} rotation={[-flip * Math.PI * 0.9, 0, 0]}><mesh position={[0, -0.27, 0]} material={gc('calm' + (day + 1), () => new THREE.MeshBasicMaterial({map: calTex(day + 1), side: THREE.DoubleSide, toneMapped: true}))}><planeGeometry args={[0.46, 0.54]} /></mesh></group>}
</group>;
// office: bank manager (or the insurance company); open at +z, desk centred at z -0.6
export const Office = ({sign = null, wallCol = '#6A4A32', day = 6, flip = 0, letterOnDesk = false, light = 1}) => {
  const panel = std('offWall' + wallCol, {map: plasterT(wallCol, 17), roughness: 0.9});
  return <group>
    <SceneEnv bg="#2A2420" fog={null} />
    <hemisphereLight args={['#FFF0DC', '#4A3A2C', 1.3 * light]} />
    <directionalLight position={[-3, 4, 4]} intensity={1.4 * light} color="#FFF0DC" castShadow shadow-mapSize={[2048, 2048]} />
    <pointLight position={[0.8, 2.4, 1.6]} intensity={4 * light} distance={7} color="#FFE0B8" />
    <WBox s={[7, 0.1, 6]} p={[0, -0.05, 0]} m={std('offFloor', {map: woodT(), color: '#8A5A38', roughness: 0.6})} cast={false} />
    <WBox s={[7, 3.2, 0.15]} p={[0, 1.6, -2.6]} m={panel} /><WBox s={[0.15, 3.2, 6]} p={[-3.5, 1.6, 0]} m={panel} /><WBox s={[0.15, 3.2, 6]} p={[3.5, 1.6, 0]} m={panel} />
    <WBox s={[7, 0.1, 6]} p={[0, 3.25, 0]} m={std('offCeil', {color: '#E8DCC8'})} cast={false} />
    <WBox s={[6.9, 1.0, 0.04]} p={[0, 0.5, -2.51]} m={std('wainscot', {map: woodT(), color: '#5A3A24'})} cast={false} />
    {/* window with daylight, framed picture, plant, cabinet, calendar, sign */}
    <group position={[-1.7, 1.85, -2.5]}><RB s={[1.3, 1.1, 0.08]} m={std('winF', {color: '#EDE4D0'})} rad={0.02} />
      <mesh position={[0, 0, 0.045]} material={emis('#CFE4F4', 1.1)}><planeGeometry args={[1.12, 0.92]} /></mesh>
      <RB s={[0.05, 0.92, 0.04]} p={[0, 0, 0.07]} m={std('winF', {})} rad={0.01} /></group>
    <WallCalendar p={[0.9, 1.95, -2.5]} day={day} flip={flip} />
    <group position={[2.3, 1.8, -2.51]}><RB s={[0.7, 0.5, 0.04]} m={std('frame', {color: '#C9A24A', metalness: 0.6, roughness: 0.3})} rad={0.01} />
      <mesh position={[0, 0, 0.025]} material={std('painting', {color: '#5A8A6A'})}><planeGeometry args={[0.6, 0.4]} /></mesh></group>
    {sign && <group position={[0, 2.75, -2.5]}><mesh material={gc('offSign' + sign, () => new THREE.MeshBasicMaterial({map: signTex('off' + sign, sign, {bg: ['#1E2A44', '#16203A'], fg: '#F2D98A', font: '900 $px "Nirmala UI", "Gautami", sans-serif', size: 120, border: '#C9A24A'}), toneMapped: true}))}><planeGeometry args={[2.4, 0.5]} /></mesh></group>}
    <group position={[-2.9, 0, -2.0]}><Cyl rt={0.22} rb={0.17} h={0.45} p={[0, 0.225, 0]} m={std('pot', {color: '#B0563A'})} seg={16} />
      <mesh position={[0, 0.85, 0]} scale={[1, 1.4, 1]} material={std('shrub', {color: '#3E7A3A', flatShading: true})} castShadow><icosahedronGeometry args={[0.35, 1]} /></mesh></group>
    <group position={[2.8, 0, -2.2]}><RB s={[0.6, 1.3, 0.55]} p={[0, 0.65, 0]} m={std('cab', {color: '#4E6A5A', metalness: 0.3, roughness: 0.5})} rad={0.02} /></group>
    {/* desk: top 0.78 high, 1.9 x 0.9; nameplate, lamp, papers, phone */}
    <RB s={[1.9, 0.08, 0.9]} p={[0, 0.78, -0.6]} m={std('offDesk', {map: woodT(), color: '#6A4428'})} rad={0.02} />
    <RB s={[1.84, 0.72, 0.06]} p={[0, 0.38, -0.2]} m={std('offDesk', {})} rad={0.02} />
    {[[-0.9, -0.95], [0.9, -0.95]].map(([x, z], i) => <RB key={i} s={[0.07, 0.76, 0.07]} p={[x, 0.38, z]} m={std('offDesk', {})} rad={0.01} />)}
    <RB s={[0.34, 0.09, 0.06]} p={[0.45, 0.865, -0.32]} r={[-0.3, 0, 0]} m={std('nameplate', {color: '#C9A24A', metalness: 0.7, roughness: 0.3})} rad={0.01} />
    <RB s={[0.22, 0.08, 0.17]} p={[-0.6, 0.86, -0.7]} m={std('phone', {color: '#141416', roughness: 0.4})} rad={0.03} />
    {[0, 1, 2].map((i) => <RB key={i} s={[0.3, 0.012, 0.22]} p={[0.15 + i * 0.02, 0.825 + i * 0.013, -0.75]} r={[0, i * 0.15, 0]} m={std('paper', {color: '#F2EEE2'})} rad={0.003} />)}
    {letterOnDesk && <mesh position={[-0.15, 0.823, -0.45]} rotation={[-Math.PI / 2, 0, 0.1]} material={gc('letterDesk', () => new THREE.MeshBasicMaterial({map: letterTex(), toneMapped: false}))}><planeGeometry args={[0.3, 0.4]} /></mesh>}
  </group>;
};
