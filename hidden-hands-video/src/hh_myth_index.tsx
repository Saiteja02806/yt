// Standalone Remotion entry for Hidden Hands mythology character sheets and set studies.
// Completely separate from Panic Lab (`PanicCast*.tsx`), Robots, Dan Saunders & Root.tsx!
import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {SootOpening} from './hh_myth/SootOpening';
import {SOOT_OPENING_DURATION} from './hh_myth/soot-opening-motion.mjs';
import {
  MythCloseUpProof,
  MythCastLineup,
  TenaliExpressions,
  MythTurnaround360,
} from './hh_myth/IndianCastSheets';
import {
  SootRoad,
  SootCourt,
  SootCoins,
  SootThreshold,
  SootChamber,
  SootBell,
  SootPanditPalms,
  SootMerchantPalms,
  SootOwnerPalms,
  SootCharcoal,
} from './hh_myth/SootStainedPalms';

const sootStills = {
  SootRoad, SootCourt, SootCoins, SootThreshold, SootChamber, SootBell,
  SootPanditPalms, SootMerchantPalms, SootOwnerPalms, SootCharcoal,
};

const HiddenHandsMythRoot: React.FC = () => (
  <>
    <Composition id="MythCloseUpProof"  component={MythCloseUpProof}  durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="MythCastLineup"    component={MythCastLineup}    durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="TenaliExpressions" component={TenaliExpressions} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="MythTurnaround360" component={MythTurnaround360} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="SootOpening" component={SootOpening} durationInFrames={SOOT_OPENING_DURATION * 24}
      fps={24} width={1080} height={1920} />
    {Object.entries(sootStills).map(([id, component]) => (
      <Composition key={id} id={id} component={component} durationInFrames={1} fps={30} width={1080} height={1920} />
    ))}
  </>
);

registerRoot(HiddenHandsMythRoot);
