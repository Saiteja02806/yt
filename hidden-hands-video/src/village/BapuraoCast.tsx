import {Contact} from './BapuraoDetails';
import React, {useLayoutEffect} from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {ThreeCanvas} from '@remotion/three';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {FreshMythPerson} from '../hh_myth/FreshMythCast';
import {VILLAGE_CAST} from './VillageCast';
import {VillageWorld2, VillageLight2} from './VillageMore';
import {makeBapuraoCast} from './bapurao-cast.mjs';
import {BapuraoWorld} from './BapuraoSets';

export const BAPURAO_CAST = makeBapuraoCast(VILLAGE_CAST);
const roles = ['bapurao','sangita','owner','neighbor','auntie','girl'] as const;
type Role = typeof roles[number];

// The profile revolves around the vessel axis. The wrist sits at the rolled lip.
const pot = [[0,-0.18],[0.072,-0.18],[0.112,-0.137],[0.12,-0.083],
  [0.10,-0.05],[0.052,-0.018],[0.054,0],[0.068,0.008],[0.063,0.013],
  [0.047,0],[0.046,-0.02],[0.088,-0.056],[0.106,-0.085],[0.064,-0.164],[0,-0.164]];
const cup = [[0,-0.122],[0.042,-0.122],[0.057,0],[0.052,0.004],[0.037,-0.114],[0,-0.114]];
const shape = (points: number[][]) => new THREE.LatheGeometry(points.map(([x,y]) => new THREE.Vector2(x,y)),32);
const vessels = {pot: shape(pot), cup: shape(cup)};
function Vessel({role, full}: {role: Role; full: boolean}) {
  const small = role === 'girl';
  const geometry = small ? vessels.cup : vessels.pot;
  return <group position={[small?-.051:.046,small?.061:.01,small ? .012 : .032]}>
    <mesh geometry={geometry} castShadow receiveShadow>
      <meshStandardMaterial color={role === 'auntie' ? '#d8a549' : '#cedbe6'} metalness={0.34} roughness={0.28}/>
    </mesh>
    <mesh geometry={geometry} scale={1.034}><meshBasicMaterial color="#160e13" side={THREE.BackSide}/></mesh>
    <mesh rotation={[Math.PI/2,0,0]} position={[0,.004,0]}>
      <torusGeometry args={[small?.054:.062,.005,8,40]}/><meshStandardMaterial color="#f7e6c4" metalness={.32} roughness={.23}/>
    </mesh>
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,full?.002:-.006,0]}>
      <circleGeometry args={[small ? 0.05 : 0.046,32]}/><meshStandardMaterial color={full?"#3ea1bf":"#302631"} roughness={0.15}/>
    </mesh>
  </group>;
}

type ActorProps = {role: Role; x: number; z?: number; yaw?: number; seconds: number; full?: boolean; refusing?: boolean; acting?: Partial<React.ComponentProps<typeof FreshMythPerson>>};
export function BapuraoActor({role,x,z=0,yaw=0,seconds,full=false,refusing=false,acting}: ActorProps) {
  const phase = seconds * Math.PI + roles.indexOf(role)*0.8;
  const carries = role === 'sangita' || role === 'auntie' || role === 'girl';
  const owner = role === 'owner';
  const stop = owner && refusing;
  const face = refusing && role === 'sangita' ? 'worried' : full && role === 'girl' ? 'laugh' : 'calm';
  return <group position={[x,0,z]} scale={role === 'girl' ? 0.73 : 1}>
    <Contact/><FreshMythPerson role={role} customSpec={BAPURAO_CAST[role]} face={face}
      rotY={yaw} headPitch={Math.sin(phase)*1.5} headYaw={Math.sin(phase*0.5)*3}
      motion={{lean: 0.012*Math.sin(phase), sway: 0.009*Math.cos(phase)}}
      armL={stop ? 'up' : 'rest'} palmL={stop ? 'clean' : undefined}
      armR={carries ? 'hold' : role === 'neighbor' ? 'hips' : 'rest'}
      propR={carries ? <Vessel role={role} full={full}/> : undefined} {...acting}/>
  </group>;
}

type View = 'lineup' | 'turn' | 'refusal' | 'couple';
export function Camera({view}: {view: View}) {
  const camera = useThree(s => s.camera);
  useLayoutEffect(() => {
    if (!(camera instanceof THREE.PerspectiveCamera)) return;
    const wide = view === 'lineup';
    const stage = wide || view === 'turn';
    const x = stage ? -17.4 : 0;
    const z = stage ? 1.6 : 1.1;
    camera.position.set(x,wide ? 1.02 : 1.18,z + (wide ? 4.85 : stage ? 3.4 : 4.55));
    camera.fov = wide ? 39 : stage ? 34 : 42;
    camera.near = 0.05;
    camera.far = 400;
    camera.lookAt(x,wide ? 0.73 : 0.75,z);
    camera.updateProjectionMatrix();
  },[camera,view]);
  return null;
}

export function BapuraoReview({view,role='bapurao'}: {view: View; role?: Role}) {
  const frame = useCurrentFrame();
  const {width,height,fps} = useVideoConfig();
  const seconds = frame/fps;
  const refusal = view === 'refusal';
  return <ThreeCanvas width={width} height={height} shadows dpr={1}
    gl={{antialias:true,preserveDrawingBuffer:true,toneMapping:THREE.NoToneMapping}}>
    <Camera view={view}/><VillageLight2/>
    {view === 'turn' || view === 'lineup' ? <VillageWorld2 dryField/> :
      <BapuraoWorld set={refusal ? 'Courtyard' : 'Water'}/>}
    {view === 'lineup' ? <group position={[-17.4,0,1.6]}>
      {roles.map((name,i) => <BapuraoActor key={name} role={name} x={(i-2.5)*0.88}
        yaw={(2.5-i)*4} seconds={seconds}/>)}
    </group> : view === 'turn' ?
      <BapuraoActor role={role} x={-17.4} z={1.6} yaw={seconds*90} seconds={seconds}/> :
      <group position={[0,0,1.4]}>
        <BapuraoActor role="sangita" x={-0.47} yaw={33} seconds={seconds} full={!refusal} refusing={refusal}/>
        <BapuraoActor role={refusal ? 'owner' : 'bapurao'} x={0.47} yaw={-35} seconds={seconds} refusing={refusal}/>
      </group>}
  </ThreeCanvas>;
}

export const reviewRoles = roles;
