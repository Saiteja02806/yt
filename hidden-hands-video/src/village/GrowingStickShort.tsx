import React, {useEffect, useLayoutEffect, useMemo, useRef} from 'react';
import * as THREE from 'three';
import {useFrame, useThree} from '@react-three/fiber';
import {ThreeCanvas} from '@remotion/three';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {FreshMythPerson} from '../hh_myth/FreshMythCast';
import {handArticulation, makeVillageHand} from '../hh_myth/village-hands.mjs';
import {PouchProp, VILLAGE_CAST} from './VillageCast';
import {Banyan2, Firewood, Ground2, Marigolds, NeemTree, PaintedHouse, VillageSky2, VillageTemple} from './VillageMore';
import {FestivalDress, OilLamp, VillageFraming, VillageSun, VillageWorktable} from './GrowingStickLook';
import {CUT_X, HANDLE_CONTACT, HANDLE_RADIUS, PALM_RADIUS, TABLE_Y, TOOL_HEAD_ROTATION, TOOL_ROOT_OFFSET, nightToolPose} from './growing-stick-grip.mjs';
import {CUT_LENGTH, FPS, STICK_LENGTH, SUSPECTS, THIEF, VOICE_RATE, captionAt, searchStride, shotAt, stickRow} from './growing-stick-timing.mjs';
import {MOUTH_LEVEL} from './growing-stick-voice.mjs';

type V3 = [number, number, number];
type Camera = {from: V3; to: V3; fov: number};
type Role = keyof typeof VILLAGE_CAST;

const castLook = {
  elder: {eyes: 0.87, iris: '#683d2c', base: '#e1d5bf', drape: '#4c745a', trim: '#c5a87c'},
  ramayya: {eyes: 0.88, iris: '#4b342e', base: '#527b97', drape: '#9e4b3c', trim: '#d3b170'},
  lakshmi: {eyes: 0.89, iris: '#69402a', base: '#36775d', drape: '#af5137', trim: '#e7ba5f'},
  villagerA: {eyes: 0.91, iris: '#593b2f', base: '#547554', drape: '#9c753a', trim: '#b4995f'},
  villagerB: {eyes: 0.91, iris: '#704d35', base: '#e2cfb1', drape: '#705a88', trim: '#caa56a'},
  subbayya: {eyes: 0.95, iris: '#633825', base: '#bd873e', drape: '#79374d', trim: '#e8b975'},
};

const shortCast = Object.fromEntries(Object.entries(VILLAGE_CAST).map(([name, spec]) => {
  const {eyes, iris, ...garment} = castLook[name as Role];
  return [name, {...spec, key: `growing-stick-${name}`, profile: {...spec.profile, eyeScale: eyes, iris},
    garment: {...spec.garment, ...garment}}];
}));

const cameras: Record<string, Camera> = {
  hook: {from: [0.92, 1.55, 2.92], to: [0.23, 1.04, -0.16], fov: 36},
  'hook-hands': {from: [0.74, 1.67, 7.72], to: [0.11, 1.01, 0.15], fov: 47},
  festival: {from: [3.1, 3.45, 8.2], to: [-0.76, 1.75, -1.34], fov: 44},
  bangle: {from: [0.86, 1.75, 2.10], to: [-0.77, 0.48, 0.66], fov: 37},
  missing: {from: [0.79, 1.82, 2.04], to: [-0.74, 0.47, 0.52], fov: 40},
  suspects: {from: [0.80, 1.71, 7.35], to: [0.02, 0.91, 0], fov: 44},
  search: {from: [0.40, 1.57, 3.38], to: [0.08, 0.89, 0.06], fov: 39},
  handout: {from: [0.68, 1.52, 3.20], to: [-0.15, 1.02, -0.21], fov: 39},
  received: {from: [0.67, 1.68, 7.70], to: [0.11, 1.01, 0.15], fov: 47},
  rule: {from: [1.82, 1.67, 3.53], to: [-0.57, 1.18, -0.62], fov: 38},
  night: {from: [3.58, 2.04, 6.45], to: [-0.24, 1.15, -2.21], fov: 42},
  sickle: {from: [0.75, 1.47, 2.31], to: [0.27, 0.92, 0.18], fov: 37},
  cut: {from: [0.68, 1.34, 1.80], to: [0.30, 0.91, 0.19], fov: 37},
  lineup: {from: [0.07, 1.45, 2.79], to: [0, 1.10, 0.24], fov: 41},
  'short-stick': {from: [0.04, 1.55, 2.56], to: [0, 1.17, 0.24], fov: 46},
  owner: {from: [1.06, 1.68, 3.41], to: [0.03, 1.05, 0.25], fov: 40},
  elder: {from: [1.0, 1.57, 3.20], to: [-0.20, 1.13, -0.11], fov: 40},
};

const smooth = (t: number, a: number, b: number) => THREE.MathUtils.smoothstep(t, a, b);

function SceneCamera({shot, progress}: {shot: string; progress: number}) {
  const {camera} = useThree();
  useLayoutEffect(() => {
    const view = cameras[shot];
    const lens = camera as THREE.PerspectiveCamera;
    lens.position.set(...view.from);
    lens.position.lerp(new THREE.Vector3(...view.to), 0.055 * smooth(progress, 0, 1));
    lens.lookAt(...view.to);
    lens.fov = view.fov;
    lens.updateProjectionMatrix();
  }, [camera, progress, shot]);
  return null;
}

type Gesture = {from: string; to: string; u: number; off?: V3};
type Acting = {
  lean?: number; drop?: number; sway?: number; look?: number; pitch?: number; roll?: number;
  armL?: Gesture; armR?: Gesture; leftFoot?: V3; rightFoot?: V3;
};

function Person({role, at, t, yaw = 0, face = 'calm', arm = 'rest', stick = false, holdBase = -0.24, speak = false, acting = {}}: {
  role: Role; at: V3; t: number; yaw?: number; face?: string; arm?: string; stick?: boolean; holdBase?: number; speak?: boolean; acting?: Acting;
}) {
  const phase = t + Object.keys(VILLAGE_CAST).indexOf(role) * 0.49;
  const blink = phase % 3.92 < 0.11;
  const expression = blink ? 'blink' : face;
  const lip = speak ? MOUTH_LEVEL[Math.round(t * FPS)] : '0';
  return <FreshMythPerson role={role} customSpec={shortCast[role]} position={at} rotY={yaw}
    face={lip && lip !== '0' ? `lip${lip}:${expression}` : expression} armR={stick ? 'hold' : arm}
    propR={stick ? <ClueStick base={holdBase} front={0.023} /> : undefined}
    headYaw={(acting.look ?? 0) + Math.sin(phase * 1.15) * 2.1}
    headPitch={(acting.pitch ?? 0) + Math.sin(phase * 1.5) * 1.4} headRoll={acting.roll ?? 0}
    motion={{...acting, lean: (acting.lean ?? 0) + 0.010 * Math.sin(phase * 2.1),
      sway: (acting.sway ?? 0) + 0.008 * Math.cos(phase * 1.43)}} />;
}

const denial = [
  {face: 'doubt', hand: 'show', look: -17, pitch: -4},
  {face: 'worried', hand: 'palms', look: 14, pitch: 5},
  {face: 'resolve', hand: 'show', look: -10, pitch: 4},
  {face: 'hesitate', hand: 'belly', look: 16, pitch: 8},
  {face: 'warning', hand: 'hips', look: -12, pitch: -6},
];

function DenialGroup({name, t, progress}: {name: string; t: number; progress: number}) {
  return <>{SUSPECTS.map((role, index) => {
    const response = denial[index];
    const denying = name === 'suspects';
    const onset = 0.66 + index * 0.043;
    const u = smooth(progress, onset, onset + 0.055) * (1 - smooth(progress, onset + 0.10, onset + 0.15));
    const raise = smooth(progress, 0.10 + index * 0.048, 0.47 + index * 0.048);
    return <Person key={role} role={role as Role} at={[(index - 2) * 0.61, 0, 0.34 * (index % 2)]}
      yaw={(2 - index) * 8} t={t} stick={!denying} holdBase={-0.085} face={denying ? response.face : 'calm'}
      acting={denying ? {look: response.look * u, pitch: response.pitch * u, sway: response.look * -0.0017 * u,
        armL: {from: 'rest', to: response.hand, u}} : {
        armR: {from: 'hold', to: 'show', u: raise, off: [0, 0.066 * raise, 0.022 * raise]},
      }} />;
  })}</>;
}

function Search({t, progress}: {t: number; progress: number}) {
  const yaw = 36;
  const radians = THREE.MathUtils.degToRad(yaw);
  const {travel, leftFoot, rightFoot, weight, armSwing} = searchStride(progress);
  const crouch = smooth(progress, 0.61, 0.83);
  const lookAcross = smooth(progress, 0.76, 0.98);
  return <Person role={THIEF} at={[-0.08 + Math.sin(radians) * travel, 0, -0.06 + Math.cos(radians) * travel]}
    yaw={yaw} t={t} face="resolve" acting={{
      look: -7 - 25 * lookAcross, pitch: 5 + 15 * crouch, lean: 0.07 + 0.20 * crouch,
      sway: 0.046 * weight, drop: 0.065 * crouch,
      leftFoot: leftFoot as V3, rightFoot: rightFoot as V3,
      armL: {from: 'rest', to: 'reach', u: 0.23 * armSwing},
      armR: {from: 'rest', to: 'ground', u: crouch},
    }} />;
}

function ClueStick({length = STICK_LENGTH, base = 0, front = 0, endIsFresh = false}: {length?: number; base?: number; front?: number; endIsFresh?: boolean}) {
  return <group name="clue stick" position={[0, base, front]} userData={{length}}>
    <mesh position={[0, length / 2, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[0.024, 0.027, length, 14]} />
      <meshStandardMaterial color="#885332" roughness={0.94} />
    </mesh>
    <mesh position={[0, length + 0.0004, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[0.0238, 14]} /><meshStandardMaterial color={endIsFresh ? '#dcaa70' : '#9c6945'} roughness={0.86} />
    </mesh>
    {endIsFresh && <mesh position={[0.002, length + 0.0009, -0.001]} rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[0.011, 0.0134, 14]} /><meshStandardMaterial color="#aa7543" roughness={0.86} />
    </mesh>}
  </group>;
}

function StickBoard() {
  return <group name="five-stick comparison" position={[0, 0.71, 0.32]} rotation={[-0.16, 0, 0]}>
    <mesh position={[0, 0.445, -0.065]} castShadow receiveShadow>
      <boxGeometry args={[1.33, 1.03, 0.10]} /><meshStandardMaterial color="#baa27a" roughness={0.92} />
    </mesh>
    <mesh position={[0, -0.022, -0.025]} castShadow>
      <boxGeometry args={[1.40, 0.046, 0.18]} /><meshStandardMaterial color="#624330" roughness={0.94} />
    </mesh>
    {stickRow(true).map(({owner, x, length}) => <group key={owner} position={[x, 0, 0]}>
      <ClueStick length={length} endIsFresh={owner === THIEF} />
    </group>)}
  </group>;
}

function Stage({festival, dark, morning, time}: {festival: boolean; dark: boolean; morning: boolean; time: number}) {
  return <>
    {!dark && <VillageSky2 />}
    <Ground2 />
    {festival ? <>
      <VillageTemple position={[-0.86, 0, -3.5]} />
      <FestivalDress time={time} />
      <Marigolds position={[1.75, 0, -0.7]} n={14} seed={8} />
    </> : <>
      {dark ? <>
        <PaintedHouse position={[-0.65, 0, -4]} wall="#4d566d" band="#2e4454" door="#356566" />
        <Firewood position={[-1.65, 0, -1.75]} rotY={0.32} />
        <OilLamp position={[-1.53, 0.31, -1.52]} />
        {[-0.86, -0.66, -0.46].map((x) => <mesh key={x} position={[x, 1.14, -2.362]} receiveShadow>
          <boxGeometry args={[0.012, 1.34, 0.011]} /><meshStandardMaterial color="#203f43" roughness={0.95} />
        </mesh>)}
        <mesh position={[-0.44, 1.045, -2.348]}>
          <sphereGeometry args={[0.028, 12, 8]} /><meshStandardMaterial color="#b18456" metalness={0.32} roughness={0.53} />
        </mesh>
      </>
        : <Banyan2 position={[-1.5, 0, -3.95]} />}
    </>}
    <PaintedHouse position={[4.6, 0, -5.9]} rotY={-0.34} roof="thatch" />
    {!dark && <>
      <VillageFraming festival={festival} />
      <PaintedHouse position={[-3.90, 0, -8.7]} rotY={0.24} wall="#E0AE75" band="#A95E44" />
      <PaintedHouse position={[2.0, 0, -10.6]} rotY={-0.16} wall="#7AA8A1" band="#416D69" />
      <NeemTree position={[4.2, 0, -11.4]} s={0.88} seed={11} />
    </>}
    {dark ? <>
      <color attach="background" args={['#15213f']} />
      <fog attach="fog" args={['#283551', 6.5, 27]} />
      <hemisphereLight args={['#aec7ff', '#493447', 0.72]} />
      <directionalLight position={[2.2, 4.5, -3.7]} color="#95b9fe" intensity={1.92} />
      <pointLight position={[-0.44, 1.44, 0.55]} color="#ffd7a1" intensity={3.8} distance={3.1} />
    </> : <VillageSun morning={morning} />}
  </>;
}

const blade = (() => {
  const section = Array.from({length: 30}, (_, i) => i / 29);
  const edge = (t: number, r: number) => new THREE.Vector2(Math.cos(t * Math.PI * 1.10) * r, Math.sin(t * Math.PI * 1.10) * r);
  const path = new THREE.Shape([
    ...section.map((t) => edge(t, 0.104 + 0.008 * Math.sin(t * Math.PI))),
    ...[...section].reverse().map((t) => edge(t, 0.081 + 0.023 * t * t * t)),
  ]);
  return new THREE.ExtrudeGeometry(path, {depth: 0.006, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.002, bevelSegments: 2});
})();

function Sickle() {
  return <group position={TOOL_ROOT_OFFSET} rotation={[0, 0, TOOL_HEAD_ROTATION]}>
    <mesh position={HANDLE_CONTACT} castShadow receiveShadow>
      <cylinderGeometry args={[HANDLE_RADIUS, HANDLE_RADIUS * 1.04, 0.16, 16]} />
      <meshStandardMaterial color="#925f38" roughness={0.81} />
    </mesh>
    <mesh position={[0, 0.026, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.019, 0.004, 8, 16]} /><meshStandardMaterial color="#b48757" metalness={0.53} roughness={0.46} />
    </mesh>
    <mesh geometry={blade} position={[0.09, 0.08, -0.003]} rotation={[0, 0, 0.20]} castShadow receiveShadow>
      <meshStandardMaterial color="#bdcde0" metalness={0.49} roughness={0.43} />
    </mesh>
  </group>;
}

function NightWork({frame, showCut}: {frame: number; showCut: boolean}) {
  const pose = nightToolPose(frame, showCut);
  const clench = Math.round(pose.clench * 16) / 16;
  const grip = useMemo(() => makeVillageHand(PALM_RADIUS, 1, handArticulation('grip', false, undefined, clench),
    {radius: HANDLE_RADIUS, clench}), [clench]);
  useEffect(() => () => grip.dispose(), [grip]);
  const forearmStart = new THREE.Vector3(0, 0.005, 0).applyQuaternion(pose.palmRotation).add(pose.palm);
  const forearmEnd = new THREE.Vector3(1.15, 1.06, 0.39);
  const forearm = forearmEnd.clone().sub(forearmStart);
  const forearmRotation = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), forearm.clone().normalize());
  const armLength = forearm.length();
  const cuff = Math.min(armLength * 0.53, 0.155);
  return <>
    <VillageWorktable />
    <group position={[-STICK_LENGTH / 2, TABLE_Y, 0.18]} rotation={[0, 0, -Math.PI / 2]}>
      <ClueStick length={pose.cut ? STICK_LENGTH - CUT_LENGTH : STICK_LENGTH} endIsFresh={pose.cut} />
    </group>
    {pose.cut && <group position={[CUT_X + 0.15 * pose.tip, TABLE_Y + 0.034 * Math.sin(Math.PI * pose.tip), 0.18 + 0.095 * pose.tip]}
      rotation={[0.50 * pose.tip, 0, -Math.PI / 2]}>
      <ClueStick length={CUT_LENGTH} endIsFresh />
    </group>}
    <group name="sickle" position={pose.tool} quaternion={pose.toolRotation}><Sickle /></group>
    {pose.visible && <>
      <mesh name="hand on sickle handle" geometry={grip} position={pose.palm} quaternion={pose.palmRotation} castShadow receiveShadow>
        <meshStandardMaterial color="#9e7354" roughness={0.76} />
      </mesh>
      <group position={forearmStart} quaternion={forearmRotation}>
        <mesh position={[0, cuff / 2, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.038, 0.022, cuff + 0.013, 16]} /><meshStandardMaterial color="#9e7354" roughness={0.76} />
        </mesh>
        <mesh position={[0, (cuff + armLength) / 2, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.058, 0.048, armLength - cuff, 16]} /><meshStandardMaterial color="#323b47" roughness={0.94} />
        </mesh>
        <mesh position={[0, cuff + 0.016, 0]} castShadow>
          <cylinderGeometry args={[0.052, 0.050, 0.032, 16]} /><meshStandardMaterial color="#465260" roughness={0.91} />
        </mesh>
      </group>
    </>}
  </>;
}

function Staging({name, frame, progress}: {name: string; frame: number; progress: number}) {
  const t = frame / FPS;
  const dark = name === 'night' || name === 'sickle' || name === 'cut';
  const group = name === 'suspects' || name === 'received' || name === 'hook-hands';
  const board = name === 'lineup' || name === 'short-stick';
  const owner = name === 'owner' || name === 'elder';
  const festival = name === 'festival' || name === 'bangle' || name === 'missing';
  const relief = smooth(progress, 0.26, 0.72);
  return <>
    <Stage festival={festival || name === 'search' || name === 'suspects'} dark={dark} morning={board || owner} time={t} />
    {board && <><VillageWorktable /><StickBoard /></>}
    {name === 'hook' && <Person role="elder" at={[0.09, 0, -0.16]} yaw={9} t={t} stick speak
      acting={{look: 11 * relief, pitch: 7 - 13 * relief, lean: 0.06 * relief,
        armL: {from: 'rest', to: 'show', u: relief}}} />}
    {festival && <>
      <Person role="lakshmi" at={[-0.73, 0, 0.33]} yaw={-12} t={t} face={name === 'missing' ? 'worried' : 'calm'}
        acting={name === 'missing' ? {pitch: 12 * relief, lean: 0.12 * relief, armR: {from: 'rest', to: 'ground', u: relief}} : undefined} />
      <Person role="ramayya" at={[0.63, 0, 0.12]} yaw={-38} t={t} />
      <group position={[-0.87, 0.10, 0.76]}>
        <mesh position={[0, -0.051, 0]} castShadow receiveShadow><boxGeometry args={[0.54, 0.10, 0.59]} /><meshStandardMaterial color="#b89e78" roughness={0.88} /></mesh>
        {name !== 'missing' && <group position={[0, 0.215, 0]} scale={1.45}><PouchProp />
          <mesh position={[0.044, 0.042, 0.087]} rotation={[0.40, 0.28, 0.20]}><torusGeometry args={[0.053, 0.014, 12, 32]} /><meshStandardMaterial color="#edb537" metalness={0.46} roughness={0.27} /></mesh>
        </group>}
      </group>
    </>}
    {group && <DenialGroup name={name} t={t} progress={progress} />}
    {name === 'handout' && <>
      <Person role="elder" at={[-0.58, 0, -0.19]} yaw={28 + 16 * smooth(progress, 0, 0.74)} t={t} stick
        acting={{pitch: 5 * relief, armR: {from: 'hold', to: 'show', u: relief}}} />
      <Person role="ramayya" at={[0.19, 0, -0.26]} yaw={-65} t={t}
        acting={{lean: 0.10 * relief, look: -12 * relief, pitch: 8 * relief, armL: {from: 'rest', to: 'reach', u: relief}}} />
    </>}
    {name === 'search' && <Search t={t} progress={progress} />}
    {name === 'rule' && <>
      <Person role="elder" at={[-0.46, 0, -0.52]} yaw={16} t={t} stick speak
        acting={{look: 10 * relief, pitch: -5 * relief, armL: {from: 'rest', to: 'finger', u: relief}}} />
      <Person role="ramayya" at={[0.55, 0, 0.38]} yaw={-52} t={t} stick
        acting={{look: 10 * relief, pitch: 6 * (1 - relief), lean: 0.035 * relief}} />
    </>}
    {(name === 'sickle' || name === 'cut') && <NightWork frame={frame} showCut={name === 'cut'} />}
    {owner && <>
      <VillageWorktable />
      <Person role={THIEF} at={[0.26, 0, -0.72]} yaw={-15} t={t} face={name === 'owner' ? 'worried' : 'hesitate'}
        acting={{look: name === 'owner' ? -22 * relief : -22 + 12 * relief, pitch: name === 'owner' ? 16 - 11 * relief : 5 + 5 * relief,
          lean: 0.047 * (name === 'owner' ? relief : 1), drop: 0.026 * (name === 'owner' ? relief : 1)}} />
      <Person role="elder" at={[-0.70, 0, -0.66]} yaw={24} t={t} speak={name === 'elder'}
        acting={{look: 12 * relief, pitch: 6 * (1 - relief),
          armR: {from: 'point', to: name === 'elder' ? 'show' : 'point', u: name === 'elder' ? relief : 1}}} />
      <mesh position={[-0.05, 0.717, 0.437]} receiveShadow>
        <boxGeometry args={[0.82, 0.006, 0.27]} /><meshStandardMaterial color="#bfab86" roughness={0.96} />
      </mesh>
      <group position={[-0.36, TABLE_Y, 0.54]} rotation={[0, 0, -Math.PI / 2]}><ClueStick length={STICK_LENGTH - CUT_LENGTH} endIsFresh /></group>
    </>}
  </>;
}

function Capture({frame}: {frame: number}) {
  const {gl, scene, camera} = useThree();
  useFrame(() => {Object.assign(window, {growingStickCapture: {frame, gl, scene, camera}});});
  return null;
}

function Captions({text, width, height}: {text: string; width: number; height: number}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const context = canvas.current?.getContext('2d');
    if (!context) return;
    context.clearRect(0, 0, width, height);
    if (!text) return;
    const lines = text.split('\n');
    const font = (size: number) => `700 ${size}px "Nirmala UI", Gautami, sans-serif`;
    context.font = font(width * 0.054);
    const longest = Math.max(...lines.map((line) => context.measureText(line).width));
    const size = width * 0.054 * Math.min(1, width * 0.81 / longest);
    context.font = font(size);
    context.textAlign = 'center';
    context.textBaseline = 'alphabetic';
    context.lineJoin = 'round';
    context.lineWidth = size * 0.15;
    context.strokeStyle = '#1a1417';
    context.fillStyle = '#fff1d7';
    for (const [i, line] of lines.entries()) {
      const y = height * 0.85 + (i - (lines.length - 1)) * size * 1.21;
      context.strokeText(line, width * 0.5, y);
      context.fillText(line, width * 0.5, y);
    }
  }, [text, width, height]);
  return <canvas ref={canvas} data-growing-stick-caption width={width} height={height}
    style={{position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none'}} />;
}

export function GrowingStickShort({audio = true, capture = false}: {audio?: boolean; capture?: boolean}) {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const shot = shotAt(frame);
  return <AbsoluteFill>
    <ThreeCanvas width={width} height={height} shadows dpr={1} gl={{antialias: true, toneMapping: THREE.NoToneMapping}}>
      <SceneCamera shot={shot.name} progress={shot.progress} />
      <Staging key={shot.name} name={shot.name} progress={shot.progress} frame={frame} />
      {capture && <Capture frame={frame} />}
    </ThreeCanvas>
    <Captions text={captionAt(frame)} width={width} height={height} />
    {audio && <Audio src={staticFile('growing-stick-vo.mp3')} playbackRate={VOICE_RATE} />}
  </AbsoluteFill>;
}
