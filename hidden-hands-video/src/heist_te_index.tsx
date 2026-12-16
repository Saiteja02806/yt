// @ts-nocheck
// Grass-shop tunnel heist, Telugu Short (7 Dec 2026): cast and set review compositions.
import React from 'react';
import {Composition, registerRoot} from 'remotion';
import './heist_te/HeistCast';
import {HeistCastLineup, HeistCastBack, HeistFaces} from './heist_te/HeistSheets';
import * as S from './heist_te/HeistSetShots';
import * as HQ from './heist_te/HeistHQShots';
import * as RS from './heist_te/HeistSetShotsHQ';
import {HeistShort, HeistProbe, S as SHOTS, END, FPS} from './heist_te/HeistShort';

const Root = () => (<>
  <Composition id="HeistCastLineup" component={HeistCastLineup} durationInFrames={1} fps={30} width={1920} height={1080} />
  <Composition id="HeistCastBack" component={HeistCastBack} durationInFrames={1} fps={30} width={1920} height={1080} />
  <Composition id="HeistFaces" component={HeistFaces} durationInFrames={1} fps={30} width={1920} height={1080} />
  {['SetVaultMonday', 'SetVaultFull', 'SetStreetShop', 'SetStreetBank', 'SetCutawayTall', 'SetBackroom', 'SetCarLot', 'SetHighway'].map((id) => (
    <Composition key={id} id={id} component={S[id]} durationInFrames={1} fps={30} width={1080} height={1920} />))}
  <Composition id="SetCutawayWide" component={S.SetCutawayWide} durationInFrames={1} fps={30} width={1920} height={1080} />
  {['HQCutawayWide', 'HQCutawayDigging'].map((id) => <Composition key={id} id={id} component={HQ[id]} durationInFrames={1} fps={30} width={1920} height={1080} />)}
  <Composition id="HQCutawayTall" component={HQ.HQCutawayTall} durationInFrames={1} fps={30} width={1080} height={1920} />
  {RS.R_IDS.map((id) => <Composition key={id} id={id.replace("_", "-")} component={RS[id]} durationInFrames={1} fps={30} width={1080} height={1920} />)}
  <Composition id="HeistShort" component={HeistShort} durationInFrames={Math.round(END * FPS)} fps={FPS} width={1080} height={1920} />
  <Composition id="HeistProbe" component={HeistProbe} durationInFrames={SHOTS.length} fps={FPS} width={1080} height={1920} />
</>);
registerRoot(Root);
