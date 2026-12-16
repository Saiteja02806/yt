// @ts-nocheck
import React from 'react';
import {registerRoot, Composition} from 'remotion';
import {MindCastLineup, MindExpressions, MindTurnaround} from './three/MindSheets';
import {
  MindSet01HeartLab,
  MindSet02HeartBrake,
  MindSet03AgedPhoto,
  MindSet04BrainScan,
  MindSet05Daydream,
  MindSet06ActionDesk,
} from './three/MindSetSheets';
import {Reel01HeartBrake} from './three/Reel01HeartBrake';
import REEL01_TIMING from './three/reel01_timing.json';
import {Reel02WrinkledPhoto} from './three/Reel02WrinkledPhoto';
import REEL02_TIMING from './three/reel02_timing.json';
import {Reel03DaydreamOffers} from './three/Reel03DaydreamOffers';
import REEL03_TIMING from './three/reel03_timing.json';
import {Reel04RememberPillow} from './three/Reel04RememberPillow';
import REEL04_TIMING from './three/reel04_timing.json';
import {
  PfpUnifiedMindGlitch,
  PfpCh1SecondBreath,
  PfpCh2FutureYou,
  PfpCh3RealAction,
} from './three/MindProfilePhotos';
import {WellnessAllySheet3D, WellnessAllyHeroTest916} from './three/WellnessAllyTest';

const MindRoot = () => (
  <>
    <Composition id="MindCastLineup" component={MindCastLineup} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="MindExpressions" component={MindExpressions} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="MindTurnaround" component={MindTurnaround} durationInFrames={1} fps={30} width={1920} height={1080} />
    {/* True 9:16 Instagram Reels (1080x1920) Background Sets */}
    <Composition id="MindSet01HeartLab" component={MindSet01HeartLab} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="MindSet02HeartBrake" component={MindSet02HeartBrake} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="MindSet03AgedPhoto" component={MindSet03AgedPhoto} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="MindSet04BrainScan" component={MindSet04BrainScan} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="MindSet05Daydream" component={MindSet05Daydream} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="MindSet06ActionDesk" component={MindSet06ActionDesk} durationInFrames={1} fps={30} width={1080} height={1920} />
    {/* Full Animated 9:16 Instagram Reels */}
    <Composition id="Reel01HeartBrake" component={Reel01HeartBrake} durationInFrames={REEL01_TIMING.durationInFrames} fps={30} width={1080} height={1920} />
    <Composition id="Reel02WrinkledPhoto" component={Reel02WrinkledPhoto} durationInFrames={REEL02_TIMING.durationInFrames} fps={30} width={1080} height={1920} />
    <Composition id="Reel03DaydreamOffers" component={Reel03DaydreamOffers} durationInFrames={REEL03_TIMING.durationInFrames} fps={30} width={1080} height={1920} />
    <Composition id="Reel04RememberPillow" component={Reel04RememberPillow} durationInFrames={REEL04_TIMING.durationInFrames} fps={30} width={1080} height={1920} />
    {/* 1080x1080 Instagram Profile Pictures */}
    <Composition id="PfpUnifiedMindGlitch" component={PfpUnifiedMindGlitch} durationInFrames={1} fps={30} width={1080} height={1080} />
    <Composition id="PfpCh1SecondBreath" component={PfpCh1SecondBreath} durationInFrames={1} fps={30} width={1080} height={1080} />
    <Composition id="PfpCh2FutureYou" component={PfpCh2FutureYou} durationInFrames={1} fps={30} width={1080} height={1080} />
    <Composition id="PfpCh3RealAction" component={PfpCh3RealAction} durationInFrames={1} fps={30} width={1080} height={1080} />
    {/* WellnessAlly 3D Companion Verification Shots */}
    <Composition id="WellnessAllySheet3D" component={WellnessAllySheet3D} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="WellnessAllyHeroTest916" component={WellnessAllyHeroTest916} durationInFrames={1} fps={30} width={1080} height={1920} />
  </>
);

registerRoot(MindRoot);
