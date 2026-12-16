// @ts-nocheck
// Walk test: a side view and a 3/4 view of the new walk cycle, on a floor with a grid so foot sliding shows.
import React from 'react';
import * as THREE from 'three';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {EffectComposer, N8AO} from '@react-three/postprocessing';
import {InkPerson3D, Gate, Cam, walkPhase} from './Ink3D';
import {INK_MONA} from './MonaCast';
import {EnvLight} from './materials4';

const grid = () => {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#C8B89A';
  g.fillRect(0, 0, 256, 256);
  g.strokeStyle = '#8A7A5A';
  g.lineWidth = 3;
  g.strokeRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(20, 20);
  return t;
};
export const WalkTest = ({view = 'side'}) => {
  const f = useCurrentFrame();
  const speed = 1.1; // m/s
  const x = -2 + (f / 30) * speed;
  const T = React.useMemo(grid, []);
  const cam = view === 'side' ? {pos: [x * 0.6, 1.0, 4.2], tgt: [x, 0.8, 0], fov: 40} : {pos: [x + 2.2, 1.3, 2.6], tgt: [x, 0.8, 0], fov: 40};
  return (
    <AbsoluteFill style={{background: '#DDE6EE'}}>
      <ThreeCanvas width={1280} height={720} shadows gl={{antialias: true, preserveDrawingBuffer: true}}>
        <Gate />
        <Cam {...cam} />
        <EnvLight intensity={0.5} />
        <hemisphereLight args={['#FFF2E0', '#6A5A48', 0.7]} />
        <directionalLight position={[3, 6, 4]} intensity={2.6} color="#FFE4C0" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-6} shadow-camera-right={6} shadow-camera-top={6} shadow-camera-bottom={-6} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[20, 20]} />
          <meshStandardMaterial map={T} roughness={0.9} />
        </mesh>
        <InkPerson3D spec={INK_MONA.artist} pose={{expr: 'neutral', armL: [12, 6], armR: [12, 6], walk: walkPhase(x + 2, INK_MONA.artist)}} position={[x, 0, 0]} rotY={Math.PI / 2} />
        <InkPerson3D spec={INK_MONA.guard} pose={{expr: 'neutral', armL: [12, 6], armR: [12, 6], walk: walkPhase(x + 2, INK_MONA.guard)}} position={[x - 1.2, 0, -0.8]} rotY={Math.PI / 2} />
        <EffectComposer multisampling={0}>
          <N8AO aoRadius={0.5} intensity={2} halfRes />
        </EffectComposer>
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
