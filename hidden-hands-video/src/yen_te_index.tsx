// @ts-nocheck
// Fake-cop "bomb under the car" robbery, Telugu Short (8 Dec 2026): cast and set review compositions.
import React from 'react';
import {Composition, registerRoot} from 'remotion';
import './yen_te/YenCast';
import {YenCastLineup, YenCastBack, YenFaces} from './yen_te/YenSheets';
import * as YS from './yen_te/YenSetShots';
import {YenShort, YenProbe, S as SHOTS, END, FPS} from './yen_te/YenShort';

const Root = () => (<>
  <Composition id="YenCastLineup" component={YenCastLineup} durationInFrames={1} fps={30} width={1920} height={1080} />
  <Composition id="YenCastBack" component={YenCastBack} durationInFrames={1} fps={30} width={1920} height={1080} />
  <Composition id="YenFaces" component={YenFaces} durationInFrames={1} fps={30} width={1920} height={1080} />
  {YS.Y_IDS.map((id) => <Composition key={id} id={id.replace('_', '-')} component={YS[id]} durationInFrames={1} fps={30} width={1080} height={1920} />)}
  <Composition id="YenShort" component={YenShort} durationInFrames={Math.round(END * FPS)} fps={FPS} width={1080} height={1920} />
  <Composition id="YenProbe" component={YenProbe} durationInFrames={SHOTS.length} fps={FPS} width={1080} height={1920} />
</>);
registerRoot(Root);
