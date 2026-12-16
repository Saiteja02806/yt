import React from 'react';
import {useCurrentFrame} from 'remotion';
import {CaseActor} from './CaseCast';
import {AccountsDesk, CornerShop, EvidenceBench, InterviewRoom, LiftCabin} from './CaseSets';
import {DemoRoom} from './RandomSets';
import {CAST_VIEWS, ReviewStage} from './RandomReview';
import {CASE_VIEWS} from './caseLayout.mjs';
import {RANDOM_VIEWS} from './layout.mjs';

const scenes = {
  accounts: <AccountsDesk />, cheque: <AccountsDesk insert />, storefront: <CornerShop />,
  elevator: <LiftCabin />, elevatorProof: <LiftCabin highlight />, evidence: <EvidenceBench />,
  interview: <InterviewRoom />,
};
export const CASE_SET_COUNT = Object.keys(scenes).length;

export function CaseSetReview() {
  const frame = useCurrentFrame();
  const name = Object.keys(scenes)[frame] as keyof typeof scenes;
  return <ReviewStage cameraView={CASE_VIEWS[name]}>{scenes[name]}</ReviewStage>;
}

export function CaseCastReview() {
  const yaw = CAST_VIEWS[useCurrentFrame()] ?? 0;
  return <ReviewStage cameraView={RANDOM_VIEWS.lineup}>
    <DemoRoom bench={false} />
    <CaseActor role="clerk" at={[-0.46, 0, 0]} face="calm" yaw={yaw} />
    <CaseActor role="examiner" at={[0.46, 0, 0]} face="curious" yaw={yaw} clipboard />
  </ReviewStage>;
}
