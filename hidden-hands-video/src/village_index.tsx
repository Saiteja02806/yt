// @ts-nocheck
// Village story ("బావి అమ్మాను… నీళ్లు కాదు!"), cast and set review stills (8 Dec 2026).
import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {VillageCastLineup, VillageSet, VillageMap} from './village/VillageSheets';
import {TreeShadowCast, TreeShadowSet} from './village/TreeShadowShowcase';
import {WhiteTrailCast, WhiteTrailSetCottage, WhiteTrailSetTrail, WhiteTrailSetMill} from './village/WhiteTrailShowcase';
import {WellShort, WELL_SHORT_SECONDS, FPS, PoseTest} from './village/WellShort';
const Root = () => (<>
  <Composition id="VillageCastLineup" component={VillageCastLineup} durationInFrames={1} fps={30} width={1920} height={1080} />
  <Composition id="TreeShadowCast" component={TreeShadowCast} durationInFrames={1} fps={30} width={1920} height={1080} />
  <Composition id="TreeShadowSet" component={TreeShadowSet} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="WhiteTrailCast" component={WhiteTrailCast} durationInFrames={1} fps={30} width={1920} height={1080} />
  <Composition id="WhiteTrailSetCottage" component={WhiteTrailSetCottage} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="WhiteTrailSetTrail" component={WhiteTrailSetTrail} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="WhiteTrailSetMill" component={WhiteTrailSetMill} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="VillageMap" component={VillageMap} durationInFrames={1} fps={30} width={1920} height={1080} />
  <Composition id="VillageSet" component={VillageSet} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{shot: 'well', people: true, dry: true}} />
  <Composition id="WellShort" component={WellShort} durationInFrames={Math.round(WELL_SHORT_SECONDS * FPS)} fps={FPS} width={1080} height={1920} defaultProps={{audio: true}} />
  <Composition id="PoseTest" component={PoseTest} durationInFrames={1} fps={30} width={1600} height={900} defaultProps={{pose: 'rest', yaw: 30}} />
</>);
registerRoot(Root);
