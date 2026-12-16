import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {CAST_VIEWS, RandomReview, SET_VIEWS} from './panic_random/RandomReview';
import {CASE_SET_COUNT, CaseCastReview, CaseSetReview} from './panic_random/CaseReview';
import {LiftMotion} from './panic_random/LiftMotion';
import {LIFT_FPS, LIFT_FRAMES} from './panic_random/liftMotion.mjs';
import {CaseMotion} from './panic_random/CaseMotion';
import {CASE_FRAMES} from './panic_random/caseMotion.mjs';

const RandomCastReview = () => <RandomReview kind="cast" />;
const RandomSetReview = () => <RandomReview kind="sets" />;

function RandomNumbersRoot() {
  return <>
    <Composition id="RandomCastTurnaround" component={RandomCastReview}
      durationInFrames={CAST_VIEWS.length} fps={30} width={1440} height={1080} />
    <Composition id="RandomSetReview" component={RandomSetReview}
      durationInFrames={SET_VIEWS.length} fps={30} width={1080} height={1920} />
    <Composition id="RandomCaseCastTurnaround" component={CaseCastReview}
      durationInFrames={CAST_VIEWS.length} fps={30} width={1440} height={1080} />
    <Composition id="RandomCaseSetReview" component={CaseSetReview}
      durationInFrames={CASE_SET_COUNT} fps={30} width={1080} height={1920} />
    <Composition id="RandomLiftMotion" component={LiftMotion}
      durationInFrames={LIFT_FRAMES} fps={LIFT_FPS} width={1080} height={1920} />
    <Composition id="RandomFullCaseMotion" component={CaseMotion}
      durationInFrames={CASE_FRAMES} fps={LIFT_FPS} width={1080} height={1920} />
  </>;
}
registerRoot(RandomNumbersRoot);
