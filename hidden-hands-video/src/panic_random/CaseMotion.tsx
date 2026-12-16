import React from 'react';
import {Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {AccountsDesk} from './CaseSets';
import {CoinBoard, DemoRoom} from './RandomSets';
import {ReviewStage} from './RandomReview';
import {CoinStudyDetails} from './SceneArt';
import {CoinForeground, TossedCoins} from './CoinHandling';
import {coinCamera} from './coinCamera.mjs';
import {CoinOddsInsert} from './CoinOddsInsert';
import {ODDS_INSERT_START, ODDS_INSERT_END, oddsCamera} from './coinOddsLayout.mjs';
import {LiftMotion} from './LiftMotion';
import {LIFT_FRAMES} from './liftMotion.mjs';
import {CASE_AUDIO, COIN_FRAMES, COIN_START, OFFICE_FRAMES, coinAction, officeAction} from './caseMotion.mjs';

function OfficeMotion() {
  const frame = useCurrentFrame();
  const motion = officeAction(frame);
  const base = motion.insert
    ? {position: [0.26, 1.79, 1.16], target: [-0.009, 0.834, 0.13], fov: 50}
    : {position: [0.29, 1.49, 1.89], target: [-0.12, 1.15, -0.20], fov: 48};
  const progress = motion.insert ? (frame - 41) / 114 : (frame >= 155 ? (frame - 155) / 74 : frame / 41);
  const cameraView = {...base, position: [base.position[0] - 0.11 * progress, base.position[1], base.position[2] - 0.07 * progress]};
  return <ReviewStage cameraView={cameraView}>
    <AccountsDesk insert={motion.insert} motion={motion} />
  </ReviewStage>;
}

function CoinMotion() {
  const frame = useCurrentFrame();
  const motion = coinAction(frame);
  if (frame >= ODDS_INSERT_START && frame < ODDS_INSERT_END) return <ReviewStage cameraView={oddsCamera(frame)}>
    <CoinOddsInsert elapsed={frame - ODDS_INSERT_START} showOdds={motion.odds} />
  </ReviewStage>;
  const cameraView = coinCamera(frame);
  return <ReviewStage cameraView={cameraView}>
    <DemoRoom look="coins" />
    <CoinBoard stage={motion.finish ? 'finish' : 'result'} motion={{...motion, handled: true}} />
    <CoinStudyDetails finish={motion.finish} />
    <CoinForeground finish={motion.finish} />
    <TossedCoins frame={frame} finish={motion.finish} />
  </ReviewStage>;
}

export function CaseMotion() {
  return <>
    <Sequence durationInFrames={OFFICE_FRAMES}><OfficeMotion /></Sequence>
    <Sequence from={OFFICE_FRAMES} durationInFrames={LIFT_FRAMES}><LiftMotion withAudio={false} cinematic /></Sequence>
    <Sequence from={COIN_START} durationInFrames={COIN_FRAMES}><CoinMotion /></Sequence>
    {CASE_AUDIO.map(({frame, file}) => <Sequence key={file} from={frame}>
      <Audio src={staticFile(file)} />
    </Sequence>)}
  </>;
}
