import React, {useLayoutEffect, useMemo} from 'react';
import {useThree} from '@react-three/fiber';
import {ThreeCanvas} from '@remotion/three';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import * as THREE from 'three';
import {FreshMythPerson} from './FreshMythCast';
import {createSootStage, SOOT_SHOTS} from './soot-sets.mjs';
import {doorwayMotion, openingCamera, roadsideMotion, SOOT_OPENING_CUT} from './soot-opening-motion.mjs';

const DoorwayCast = ({time}: {time: number}) => {
  const {look, nod, reaction} = doorwayMotion(time);
  return (
    <>
      <FreshMythPerson role="pandit" face={time < 1.33 ? 'smug' : 'doubt'} position={[-0.89, 0, 0.035]} rotY={52}
        headYaw={-15 + 27 * reaction} motion={{sway: 0.025 * Math.sin(time * 2.2)}} />
      <FreshMythPerson role="thief" face="hesitate" position={[-0.35, 0, 0.2]} rotY={49}
        headYaw={-18 + 32 * reaction} headPitch={4 + 8 * reaction}
        motion={{lean: 0.08 * reaction + 0.017 * Math.sin(time * 2.0)}} />
      <FreshMythPerson role="sarada" face="resolve" position={[0.24, 0, 0.67]} rotY={50}
        headYaw={-16 + 12 * reaction + 4 * Math.sin(time * 1.25 + 2)}
        motion={{sway: 0.025 * Math.sin(time * 1.5 + 1)}} />
      <FreshMythPerson role="tenali" face={time < 4.2 ? 'warning' : 'wit_smirk'}
        position={[0.74, 0, 0.0]} rotY={7} headYaw={look} headPitch={nod}
        motion={{sway: -0.018 * Math.sin(time * 2)}} />
    </>
  );
};

const OpeningStage = ({shot, time}: {shot: 'threshold' | 'road'; time: number}) => {
  const camera = useThree((state) => state.camera);
  const stage = useMemo(() => createSootStage(shot), [shot]);
  const props = useMemo(() => {
    if (shot === 'threshold') return {hinge: stage.getObjectByName('Inward door hinge')!};
    const pouch = stage.getObjectByName('Soft flax coin pouch')!;
    const knot = pouch.getObjectByName('Drawstring knot')!;
    return {pouch, base: pouch.position.clone(), knotOffset: knot.position.clone()};
  }, [shot, stage]);
  const road = props.pouch ? roadsideMotion(time, props.base, props.knotOffset) : null;

  useLayoutEffect(() => {
    openingCamera(camera, shot, time);
    if (props.hinge) {
      props.hinge.rotation.y = doorwayMotion(time).hinge;
    } else if (props.pouch && road) {
      props.pouch.position.copy(road.pouch);
      props.pouch.rotation.y = road.pouchYaw;
    }
  }, [camera, props, road, shot, time]);

  return (
    <>
      <primitive object={stage} />
      {road ? <FreshMythPerson role="tenali" armR="reach" {...road.actor} /> : <DoorwayCast time={time} />}
    </>
  );
};

export const SootOpening = () => {
  const frame = useCurrentFrame();
  const {width, height, fps} = useVideoConfig();
  const time = frame / fps;
  const shot = time < SOOT_OPENING_CUT ? 'threshold' : 'road';
  const localTime = shot === 'road' ? time - SOOT_OPENING_CUT : time;
  const background = shot === 'road' ? SOOT_SHOTS.road.background : '#221c23';
  return (
    <AbsoluteFill>
      <ThreeCanvas width={width} height={height} shadows dpr={1}
        gl={{antialias: true, preserveDrawingBuffer: true, toneMapping: THREE.ACESFilmicToneMapping}}>
        <color attach="background" args={[background]} />
        {shot === 'road' && <fog attach="fog" args={[background, SOOT_SHOTS.road.fog[0], SOOT_SHOTS.road.fog[1]]} />}
        <OpeningStage key={shot} shot={shot} time={localTime} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
