import React from 'react';
import {Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {LiftCabin} from './CaseSets';
import {ReviewStage} from './RandomReview';
import {CASE_VIEWS} from './caseLayout.mjs';
import {LIFT_FPS, LIFT_LINES, liftAction} from './liftMotion.mjs';
import {examinerPerformance} from './casePerformance.mjs';

export function LiftMotion({withAudio = true, cinematic = false}: {withAudio?: boolean; cinematic?: boolean}) {
  const frame = useCurrentFrame();
  const {litFloors, acting, push} = liftAction(frame);
  const performance = examinerPerformance(frame);
  const cinematicActing = {
    ...acting,
    gesture: performance.gesture,
    yaw: acting.yaw + performance.yawDelta,
    lean: acting.lean + performance.leanDelta,
    headTilt: acting.headTilt + performance.tiltDelta,
    reachL: performance.reachL,
    reachR: performance.reachR,
    weightShift: performance.weightShift,
  };
  const base = cinematic ? {position: [0.13, 1.45, 2.54], target: [-0.08, 1.10, -0.47], fov: 59} : CASE_VIEWS.elevator;
  const end = cinematic ? {position: [0.07, 1.42, 2.20], target: [-0.075, 1.16, -0.45], fov: 66} : CASE_VIEWS.elevatorProof;
  const blend = (a: number[], b: number[]) => a.map((value, axis) => value + push * (b[axis] - value));
  const cameraView = {
    position: blend(base.position, end.position), target: blend(base.target, end.target),
    fov: base.fov + push * (end.fov - base.fov),
  };
  return <>
    <ReviewStage cameraView={cameraView}>
      <LiftCabin litFloors={litFloors} acting={cinematic ? cinematicActing : acting} cinematic={cinematic} />
    </ReviewStage>
    {withAudio && LIFT_LINES.map((line, index) => <Sequence key={line.frame} from={line.frame} premountFor={LIFT_FPS / 2}>
      <Audio src={staticFile(`cue-${index}.mp3`)} />
    </Sequence>)}
  </>;
}
