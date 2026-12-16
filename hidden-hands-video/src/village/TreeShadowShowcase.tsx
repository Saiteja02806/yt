// @ts-nocheck
import React, {useLayoutEffect} from 'react';
import * as THREE from 'three';
import {AbsoluteFill} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {HalfMoustachePerson, HM_CAST} from './HalfMoustacheCast';
import {VillageWorld2 as VillageWorld, VillageLight2 as VillageLight} from './VillageMore';

const Cam = ({pos, target, fov = 32}) => {
  const {camera} = useThree();
  useLayoutEffect(() => {
    camera.position.set(...pos);
    camera.fov = fov;
    camera.near = 0.05;
    camera.far = 400;
    camera.lookAt(...target);
    camera.updateProjectionMatrix();
  }, [pos.join(), target.join(), fov]);
  return null;
};

const GL = {antialias: true, preserveDrawingBuffer: true, toneMapping: THREE.NoToneMapping};
const INK = '#0A0807';

const OutlinedBox = ({size, pos = [0, 0, 0], rot = [0, 0, 0], color, outline = 1.04}) => (
  <group position={pos} rotation={rot}>
    <mesh castShadow receiveShadow>
      <boxGeometry args={size} />
      <meshToonMaterial color={color} />
    </mesh>
    <mesh scale={[outline, outline, outline]}>
      <boxGeometry args={size} />
      <meshBasicMaterial color={INK} side={THREE.BackSide} />
    </mesh>
  </group>
);

const MangoTree = ({position = [-1.8, 0, -1.2]}) => (
  <group position={position}>
    <mesh position={[0, 1.35, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[0.22, 0.36, 2.7, 10]} />
      <meshToonMaterial color="#6D4428" />
    </mesh>
    <mesh position={[-0.45, 2.55, 0.1]} rotation={[0, 0, 0.55]} castShadow>
      <cylinderGeometry args={[0.12, 0.18, 1.3, 8]} />
      <meshToonMaterial color="#6D4428" />
    </mesh>
    <mesh position={[0.45, 2.6, -0.1]} rotation={[0, 0, -0.5]} castShadow>
      <cylinderGeometry args={[0.12, 0.18, 1.3, 8]} />
      <meshToonMaterial color="#6D4428" />
    </mesh>
    {[
      [0, 3.55, 0, 1.35, '#3A7D2C'],
      [-0.95, 3.1, 0.35, 0.98, '#468F35'],
      [0.95, 3.15, -0.2, 1.0, '#468F35'],
      [0.15, 3.25, 0.8, 0.9, '#53A03E'],
      [-0.15, 4.1, -0.1, 0.95, '#60AE46'],
    ].map(([x, y, z, r, col], idx) => (
      <group key={idx} position={[x, y, z]}>
        <mesh castShadow>
          <dodecahedronGeometry args={[r, 1]} />
          <meshToonMaterial color={col} />
        </mesh>
        <mesh scale={[1.04, 1.04, 1.04]}>
          <dodecahedronGeometry args={[r, 1]} />
          <meshBasicMaterial color={INK} side={THREE.BackSide} />
        </mesh>
      </group>
    ))}
    {[
      [-0.85, 2.08, 0.65, '#F5A623'],
      [-0.25, 2.02, 0.88, '#84B835'],
      [0.45, 2.05, 0.82, '#F5A623'],
      [0.92, 2.15, 0.32, '#F5A623'],
    ].map(([mx, my, mz, col], idx) => (
      <group key={idx} position={[mx, my, mz]}>
        <mesh position={[0, 0.1, 0]}>
          <cylinderGeometry args={[0.015, 0.015, 0.15, 6]} />
          <meshToonMaterial color="#4A6B28" />
        </mesh>
        <mesh scale={[0.85, 1.25, 0.85]} castShadow>
          <sphereGeometry args={[0.11, 12, 12]} />
          <meshToonMaterial color={col} />
        </mesh>
      </group>
    ))}
  </group>
);

const DoraMansion = ({position = [2.1, 0, -2.0], rotY = -0.35}) => (
  <group position={position} rotation={[0, rotY, 0]}>
    <OutlinedBox size={[3.6, 2.5, 2.4]} pos={[0, 1.45, -0.5]} color="#F3E5C8" outline={1.02} />
    <OutlinedBox size={[4.0, 0.16, 1.75]} pos={[0, 2.95, -1.2]} rot={[0.45, 0, 0]} color="#B84B32" outline={1.02} />
    <OutlinedBox size={[4.0, 0.16, 1.75]} pos={[0, 2.95, 0.2]} rot={[-0.45, 0, 0]} color="#C9563B" outline={1.02} />
    {/* Raised Front Porch (Arugu) */}
    <OutlinedBox size={[3.7, 0.34, 1.55]} pos={[0, 0.17, 1.4]} color="#D2BE9E" outline={1.02} />
    <OutlinedBox size={[1.35, 0.17, 0.45]} pos={[0, 0.085, 2.3]} color="#BDAA8B" outline={1.03} />
    {/* Porch overhang + pillars */}
    <OutlinedBox size={[3.85, 0.14, 1.65]} pos={[0, 2.32, 1.4]} rot={[-0.12, 0, 0]} color="#A6432C" outline={1.02} />
    {[-1.55, -0.6, 0.6, 1.55].map((px, i) => (
      <mesh key={i} position={[px, 1.32, 2.02]} castShadow>
        <cylinderGeometry args={[0.08, 0.095, 1.95, 10]} />
        <meshToonMaterial color="#6B3E26" />
      </mesh>
    ))}
    {/* Open Doorway */}
    <OutlinedBox size={[1.0, 1.72, 0.14]} pos={[0, 1.22, 0.72]} color="#2A1810" outline={1.02} />
    <OutlinedBox size={[0.4, 1.58, 0.06]} pos={[-0.55, 1.15, 0.94]} rot={[0, 0.85, 0]} color="#7C4728" outline={1.04} />
    <OutlinedBox size={[0.4, 1.58, 0.06]} pos={[0.55, 1.15, 0.94]} rot={[0, -0.85, 0]} color="#7C4728" outline={1.04} />
  </group>
);

const NavaruCot = ({position = [1.45, 0.34, -0.85], rotY = -0.35}) => (
  <group position={position} rotation={[0, rotY, 0]}>
    {[[-0.62, -0.32], [0.62, -0.32], [-0.62, 0.32], [0.62, 0.32]].map(([lx, lz], i) => (
      <mesh key={i} position={[lx, 0.17, lz]} castShadow>
        <cylinderGeometry args={[0.04, 0.035, 0.34, 8]} />
        <meshToonMaterial color="#6B3E26" />
      </mesh>
    ))}
    <OutlinedBox size={[1.38, 0.07, 0.72]} pos={[0, 0.35, 0]} color="#7D4A2D" outline={1.03} />
    <OutlinedBox size={[1.24, 0.04, 0.6]} pos={[0, 0.38, 0]} color="#E8DCC4" outline={1.02} />
    <mesh position={[-0.45, 0.46, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
      <cylinderGeometry args={[0.085, 0.085, 0.42, 12]} />
      <meshToonMaterial color="#D9534F" />
    </mesh>
  </group>
);

const ToonGoat = ({position = [0.2, 0, 0.3], rotY = 0.6, coat = '#F4EFE6'}) => (
  <group position={position} rotation={[0, rotY, 0]}>
    <OutlinedBox size={[0.32, 0.3, 0.56]} pos={[0, 0.42, 0]} color={coat} outline={1.05} />
    {[[-0.1, 0.18], [0.1, 0.18], [-0.1, -0.18], [0.1, -0.18]].map(([lx, lz], i) => (
      <mesh key={i} position={[lx, 0.15, lz]} castShadow>
        <cylinderGeometry args={[0.035, 0.03, 0.3, 8]} />
        <meshToonMaterial color={coat} />
      </mesh>
    ))}
    <OutlinedBox size={[0.18, 0.18, 0.25]} pos={[0, 0.68, 0.33]} color={coat} outline={1.06} />
    <mesh position={[-0.05, 0.82, 0.28]} rotation={[-0.25, 0, 0.2]}>
      <coneGeometry args={[0.025, 0.14, 6]} />
      <meshToonMaterial color="#6B5544" />
    </mesh>
    <mesh position={[0.05, 0.82, 0.28]} rotation={[-0.25, 0, -0.2]}>
      <coneGeometry args={[0.025, 0.14, 6]} />
      <meshToonMaterial color="#6B5544" />
    </mesh>
  </group>
);

const TREE_SHADOW_CAST = [
  {id: 'farmer', label: 'రాజు (రైతు)', sub: 'Raju · Sharp Farmer', face: 'wit_smirk', state: 'full', x: -1.4, rotY: 16, armL: 'hips', armR: 'point'},
  {id: 'landlord', label: 'పెద్ద దొర', sub: 'Dora · Greedy Landlord', face: 'furious', state: 'full', x: 0.0, rotY: 0, armL: 'hips', armR: 'up'},
  {id: 'elder', label: 'ఊరి పెద్ద', sub: 'Elder · Witness', face: 'calm', state: 'full', x: 1.4, rotY: -16, armL: 'rest', armR: 'chin'},
];

export const TreeShadowCast = () => (
  <AbsoluteFill>
    <ThreeCanvas width={1920} height={1080} shadows dpr={1} gl={GL}>
      <Cam pos={[-17.4, 1.05, 1.6 + 4.0]} target={[-17.4, 0.86, 1.6]} fov={36} />
      <VillageLight />
      <VillageWorld />
      <group position={[-17.4, 0, 1.6]}>
        {TREE_SHADOW_CAST.map((c) => (
          <group key={c.id} position={[c.x, 0, 0]}>
            <HalfMoustachePerson id={c.id} state={c.state} face={c.face} rotY={c.rotY} armL={c.armL} armR={c.armR} />
          </group>
        ))}
      </group>
    </ThreeCanvas>
    <div style={{position: 'absolute', bottom: 0, left: 0, right: 0, height: 92, background: 'rgba(24,18,12,0.92)', display: 'flex', justifyContent: 'space-around', alignItems: 'center', padding: '0 180px'}}>
      {TREE_SHADOW_CAST.map((c) => (
        <div key={c.id} style={{textAlign: 'center'}}>
          <div style={{font: '700 24px "Nirmala UI"', color: '#F6E2B8'}}>{c.label}</div>
          <div style={{font: '600 16px Arial', color: '#D2B694', marginTop: 4}}>{c.sub}</div>
        </div>
      ))}
    </div>
  </AbsoluteFill>
);

export const TreeShadowSet = () => (
  <AbsoluteFill>
    <ThreeCanvas width={1080} height={1920} shadows dpr={1} gl={GL}>
      <Cam pos={[-17.4 + 0.4, 1.75, 1.6 + 4.6]} target={[-17.4, 1.0, 1.6 - 1.2]} fov={46} />
      <VillageLight />
      <VillageWorld />
      <group position={[-17.4, 0, 1.6]}>
        <MangoTree position={[-1.75, 0, -1.6]} />
        <NavaruCot position={[1.1, 0.22, -1.9]} rotY={0.0} />
        <ToonGoat position={[-0.25, 0, -0.5]} rotY={0.75} coat="#F4EFE6" />
        <ToonGoat position={[1.75, 0, -0.35]} rotY={-0.85} coat="#8C6239" />
        <group position={[-0.75, 0, -0.1]}>
          <HalfMoustachePerson id="farmer" state="full" face="wit_smirk" rotY={32} armL="hips" armR="point" />
        </group>
        <group position={[0.95, 0, -0.25]}>
          <HalfMoustachePerson id="landlord" state="full" face="furious" rotY={-38} armL="hips" armR="up" />
        </group>
      </group>
    </ThreeCanvas>
  </AbsoluteFill>
);
