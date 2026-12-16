import React, {useLayoutEffect} from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {RandomActor} from './RandomCast';
import {CoinBoard, DemoRoom, DigitBoard, DigitResultBoard} from './RandomSets';
import {RANDOM_VIEWS} from './layout.mjs';

type View = keyof typeof RANDOM_VIEWS;
type Vector = [number, number, number];
type CameraView = (typeof RANDOM_VIEWS)[View];

function ReviewCamera({view}: {view: CameraView}) {
  const {camera} = useThree();
  useLayoutEffect(() => {
    if (!(camera instanceof THREE.PerspectiveCamera)) return;
    const {position, target, fov} = view;
    camera.position.set(...(position as Vector));
    camera.fov = fov;
    camera.near = 0.04;
    camera.far = 30;
    camera.lookAt(...(target as Vector));
    camera.updateProjectionMatrix();
  }, [camera, view]);
  return null;
}

export const CAST_VIEWS = [0, 45, 90, 180] as const;
export const SET_VIEWS = ['room', 'digitPick', 'digitResult', 'coinQuiz', 'coinResult', 'coinFinish'] as const;

export function ReviewStage({cameraView, children}: {cameraView: CameraView; children: React.ReactNode}) {
  const {width, height} = useVideoConfig();
  return <AbsoluteFill style={{backgroundColor: '#294859'}}>
    <ThreeCanvas width={width} height={height} shadows
      gl={{antialias: true, preserveDrawingBuffer: true, toneMapping: THREE.NoToneMapping}}>
      <ReviewCamera view={cameraView} />
      {children}
    </ThreeCanvas>
  </AbsoluteFill>;
}

export function RandomReview({kind, view}: {kind: 'cast' | 'sets'; view?: View}) {
  const frame = useCurrentFrame();
  const selected = view ?? (kind === 'cast' ? 'lineup' : SET_VIEWS[frame]);
  const yaw = CAST_VIEWS[frame] ?? 0;
  return <ReviewStage cameraView={RANDOM_VIEWS[selected]}>
      <DemoRoom bench={selected !== 'lineup'} />
      {selected === 'lineup' && <>
        <RandomActor role="host" face="calm" position={[-0.46, 0, 0]} yaw={yaw} left="hips" right="show" />
        <RandomActor role="participant" face="curious" position={[0.46, 0, 0]} yaw={yaw} right="hips" />
      </>}
      {selected === 'digitPick' && <>
        <DigitBoard />
        <RandomActor role="host" face="curious" position={[-0.41, 0, -0.63]} yaw={15} nod={10} />
        <RandomActor role="participant" face="curious" position={[0.41, 0, -0.64]} yaw={-18} nod={12} />
      </>}
      {selected === 'digitResult' && <DigitResultBoard />}
      {selected === 'coinQuiz' && <CoinBoard stage="quiz" />}
      {selected === 'coinResult' && <CoinBoard stage="result" />}
      {selected === 'coinFinish' && <CoinBoard stage="finish" />}
  </ReviewStage>;
}
