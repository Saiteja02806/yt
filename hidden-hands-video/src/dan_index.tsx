// @ts-nocheck
import React from 'react';
import {registerRoot, Composition} from 'remotion';
import {DanCastLineup, DanExpressions, DanTurnaround, DanAssetPack} from './three/DanSaundersSheets';
import {
  DanSet01Pub, DanSet02AtmAlley, DanSet03ServerVault,
  DanSet04JetTarmac, DanSet05Penthouse, DanSet06Therapy,
} from './three/DanSaundersSetSheets';

const DanRoot = () => (
  <>
    <Composition id="DanCastLineup" component={DanCastLineup} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="DanExpressions" component={DanExpressions} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="DanTurnaround" component={DanTurnaround} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="DanAssetPack" component={DanAssetPack} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="DanSet01Pub" component={DanSet01Pub} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="DanSet02AtmAlley" component={DanSet02AtmAlley} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="DanSet03ServerVault" component={DanSet03ServerVault} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="DanSet04JetTarmac" component={DanSet04JetTarmac} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="DanSet05Penthouse" component={DanSet05Penthouse} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="DanSet06Therapy" component={DanSet06Therapy} durationInFrames={1} fps={30} width={1920} height={1080} />
  </>
);

registerRoot(DanRoot);
