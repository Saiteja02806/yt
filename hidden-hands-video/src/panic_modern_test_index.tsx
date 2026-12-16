// Standalone Remotion entry for Panic Labs Modern Shirt & Pants Concept Test.
// 100% isolated — zero edits to Hidden Hands or existing Panic Lab files!
import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {
  PanicModernLineup,
  PanicModernCloseUp,
  PanicModernTurnaround,
  PanicModernFaceID,
  PanicModernMotion,
  makeExpr,
} from './panic_modern_test/ModernCastSheets';

const PanicModernTestRoot: React.FC = () => (
  <>
    <Composition id="PanicModernLineup"     component={PanicModernLineup}     durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="PanicModernCloseUp"    component={PanicModernCloseUp}    durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="PanicModernTurnaround" component={PanicModernTurnaround} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="PanicModernFaceID" component={PanicModernFaceID} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="PanicModernMotion" component={PanicModernMotion} durationInFrames={150} fps={30} width={1920} height={1080} />
    {['everyday', 'dealer', 'executive', 'engineer', 'inspector', 'woman'].map((r) => (
      <Composition key={r} id={`PanicModernExpr-${r}`} component={makeExpr(r)} durationInFrames={1} fps={30} width={1920} height={1080} />
    ))}
  </>
);

registerRoot(PanicModernTestRoot);
