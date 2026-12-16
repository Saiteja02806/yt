import React, {useLayoutEffect, useMemo} from 'react';
import {useThree} from '@react-three/fiber';
import {ThreeCanvas} from '@remotion/three';
import {AbsoluteFill, useVideoConfig} from 'remotion';
import * as THREE from 'three';
import {FreshMythPerson} from './FreshMythCast';
import {RoyalSpearProp, setMythLight} from './HiddenHandsMythKit';
import {configureSootCamera, createSootStage, SOOT_SHOTS} from './soot-sets.mjs';

type Shot = keyof typeof SOOT_SHOTS;
type Claimant = 'pandit' | 'thief' | 'sarada';

const claimants = {
  pandit: {face: 'smug', palm: 'clean', yaw: 5, roll: 4},
  thief: {face: 'hesitate', palm: 'clean', yaw: -10, roll: -5},
  sarada: {face: 'resolve', palm: 'soot', yaw: 2, roll: 1},
} as const;

const Stage = ({shot}: {shot: Shot}) => {
  const camera = useThree((state) => state.camera);
  const set = useMemo(() => createSootStage(shot), [shot]);
  useLayoutEffect(() => {
    configureSootCamera(camera, shot);
    if (shot === 'road') {
      setMythLight({keyDir: [-0.50, 0.62, 0.60], shadTint: '#5a4b43'});
    } else if (shot === 'threshold') {
      setMythLight({keyDir: [0.58, 0.60, 0.55], shadTint: '#49323d'});
    } else {
      setMythLight({keyDir: [0.31, 0.65, 0.68], shadTint: '#49373a'});
    }
  }, [camera, shot]);

  return <primitive object={set} />;
};

const CourtCast = () => (
  <>
    <FreshMythPerson role="tenali" face="calm" position={[-0.64, 0, -1.40]} rotY={31}
      armR="reach" headYaw={4} headPitch={-6} />
    <FreshMythPerson role="krishnadevaraya" face="royal" position={[0.27, 0.376, -2.66]}
      rotY={14} headYaw={-10} headPitch={7} />
  </>
);

const ThresholdCast = () => (
  <>
    <FreshMythPerson role="tenali" face="warning" position={[-0.47, 0, 0.08]} rotY={21}
      armR="show" headYaw={8} headRoll={-4} />
    <FreshMythPerson role="guard" face="royal" position={[0.83, 0, -0.27]} rotY={1}
      armR="staff" propR={<RoyalSpearProp />} headYaw={-12} />
  </>
);

const RevealCast = ({claimant}: {claimant: Claimant}) => {
  const {face, palm, yaw, roll} = claimants[claimant];
  return (
    <FreshMythPerson role={claimant} face={face} rotY={yaw} headPitch={5} headYaw={6} headRoll={roll}
      armL="palms" armR="palms" palmL={palm} palmR={palm} />
  );
};

const SootStill = ({shot, children}: {shot: Shot; children?: React.ReactNode}) => {
  const {width, height} = useVideoConfig();
  const style = SOOT_SHOTS[shot];
  const background = 'background' in style ? style.background : '#30231e';
  return (
    <AbsoluteFill>
      <ThreeCanvas width={width} height={height} dpr={1} shadows
        gl={{antialias: true, preserveDrawingBuffer: true, toneMapping: THREE.ACESFilmicToneMapping}}>
        <color attach="background" args={[background]} />
        {'fog' in style && <fog attach="fog" args={[background, style.fog[0], style.fog[1]]} />}
        <Stage shot={shot} />
        {children}
      </ThreeCanvas>
    </AbsoluteFill>
  );
};

export const SootRoad = () => (
  <SootStill shot="road">
    <FreshMythPerson role="tenali" face="idea" position={[-0.57, 0, -0.36]} rotY={25}
      headPitch={14} headYaw={8} armR="reach" />
  </SootStill>
);
export const SootCourt = () => <SootStill shot="court"><CourtCast /></SootStill>;
export const SootCoins = () => <SootStill shot="coins" />;
export const SootThreshold = () => <SootStill shot="threshold"><ThresholdCast /></SootStill>;
export const SootChamber = () => <SootStill shot="chamber" />;
export const SootBell = () => <SootStill shot="bell" />;
export const SootCharcoal = () => <SootStill shot="charcoal" />;
export const SootPanditPalms = () => <SootStill shot="palms"><RevealCast claimant="pandit" /></SootStill>;
export const SootMerchantPalms = () => <SootStill shot="palms"><RevealCast claimant="thief" /></SootStill>;
export const SootOwnerPalms = () => <SootStill shot="palms"><RevealCast claimant="sarada" /></SootStill>;
