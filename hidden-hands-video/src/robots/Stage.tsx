// @ts-nocheck
// Shared canvas, camera, gate and look for the robots video (Three.js, rendered on the RTX through installed Chrome).
import * as THREE from 'three';
import React, {useLayoutEffect, useRef, useState} from 'react';
import {continueRender, delayRender, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useFrame, useThree} from '@react-three/fiber';
import {setRicksLight} from '../three/RicksThreeKit';

// wait a few GL frames so textures upload before the frame is captured
export const Gate = () => {
  const [h] = useState(() => delayRender('robots_gl'));
  const n = useRef(0);
  useFrame(() => { n.current += 1; if (n.current === 3) continueRender(h); });
  return null;
};

// Blender coords -> Three coords
export const B = (x, y, z) => [x, z, -y];

// camera from Blender-style lens (mm on a 36 mm VERTICAL sensor for 9:16, horizontal for 16:9)
export const Cam = ({pos, target, lens = 30, roll = 0}) => {
  const {camera, size} = useThree();
  const vertical = size.height > size.width;
  const sensor = 36;
  const vfov = vertical ? 2 * Math.atan(sensor / 2 / lens) : 2 * Math.atan((sensor / 2 / lens) * (size.height / size.width));
  useLayoutEffect(() => {
    camera.fov = THREE.MathUtils.radToDeg(vfov);
    camera.near = 0.05; camera.far = 300;
    camera.position.set(...pos);
    camera.up.set(Math.sin(roll), Math.cos(roll), 0);
    camera.lookAt(...target);
    camera.updateProjectionMatrix();
  }, [pos.join(), target.join(), vfov, roll]);
  return null;
};

// mood presets (match the Blender ricks moods): key direction + colours for the character shader, plus scene lights
export const MOODS = {
  indoor_warm: {key: '#FFC98E', keyI: 1.05, amb: '#6F96E8', ambI: 0.42, dir: [-0.5, 0.7, 0.55], sky: '#2A3350', hemi: ['#9FB4E0', '#4A3A2C', 0.9], sun: ['#FFD3A0', 2.2]},
  office_sunbeam: {key: '#FFF1D8', keyI: 1.05, amb: '#86B4F0', ambI: 0.5, dir: [0.45, 0.7, 0.55], sky: '#7FB0EA', hemi: ['#CFE2FF', '#8A7A66', 1.3], sun: ['#FFF0D8', 2.4]},
  night_cobalt: {key: '#6E9BFF', keyI: 0.9, amb: '#2A44B8', ambI: 0.55, dir: [0.5, 0.65, 0.55], sky: '#0A1440', hemi: ['#3050B0', '#101830', 0.8], sun: ['#7FA6FF', 1.2]},
  day_street: {key: '#FFF0D6', keyI: 1.1, amb: '#8DB8F2', ambI: 0.5, dir: [-0.45, 0.75, 0.5], sky: '#8EC0F0', hemi: ['#D6E8FF', '#7C705E', 1.4], sun: ['#FFF0D8', 2.6]},
};

export const Lights = ({mood = 'indoor_warm', sunPos = [-6, 10, 8], shadowSize = 14}) => {
  const m = MOODS[mood];
  setRicksLight({dir: m.dir, key: m.key, keyI: m.keyI, amb: m.amb, ambI: m.ambI});
  return (
    <>
      <color attach="background" args={[m.sky]} />
      <hemisphereLight args={[m.hemi[0], m.hemi[1], m.hemi[2]]} />
      <directionalLight position={sunPos} color={m.sun[0]} intensity={m.sun[1]} castShadow
        shadow-mapSize={[2048, 2048]} shadow-bias={-0.0002} shadow-normalBias={0.035}
        shadow-camera-left={-shadowSize} shadow-camera-right={shadowSize} shadow-camera-top={shadowSize} shadow-camera-bottom={-shadowSize} />
    </>
  );
};

export const Canvas9x16 = ({children}) => {
  const {width, height} = useVideoConfig();
  return (
    <ThreeCanvas width={width} height={height} shadows dpr={1}
      gl={{antialias: true, preserveDrawingBuffer: true, toneMapping: THREE.NoToneMapping}}>
      <Gate />
      {children}
    </ThreeCanvas>
  );
};
