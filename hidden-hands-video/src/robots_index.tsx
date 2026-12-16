// @ts-nocheck
// Entry for the "8 billion robots" Short. Render with --public-dir D:\robots-work\public
import React from 'react';
import {registerRoot, Composition, Freeze, useCurrentFrame} from 'remotion';
import {GpuCheck} from './GpuCheck';
import {CastLineup, RobotFaces, WalkTest} from './robots/CastSheets';
import {RobotsShort, ROBOTS_FRAMES, ShotAt} from './robots/Shots';
import {RoboThumbA, RoboThumbB, RoboThumbClean} from './robots/Thumbnails';

// pre-render probe: one frame per key moment of every shot
export const PROBE = [192];
const Probe = () => { const i = useCurrentFrame(); return <ShotAt g={PROBE[i]} />; };

const RobotsRoot = () => (
  <>
    <Composition id="GpuCheck" component={GpuCheck} durationInFrames={1} fps={30} width={1280} height={200} />
    <Composition id="CastLineup" component={CastLineup} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="RobotFaces" component={RobotFaces} durationInFrames={1} fps={30} width={1920} height={640} />
    <Composition id="WalkTest" component={WalkTest} durationInFrames={60} fps={30} width={1080} height={1920} />
    <Composition id="RobotsShort" component={RobotsShort} durationInFrames={ROBOTS_FRAMES} fps={30} width={1080} height={1920} defaultProps={{audio: true, only: null}} />
    <Composition id="Probe" component={Probe} durationInFrames={PROBE.length} fps={30} width={1080} height={1920} />
    <Composition id="RoboThumbA" component={RoboThumbA} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="RoboThumbB" component={RoboThumbB} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="RoboThumbClean" component={RoboThumbClean} durationInFrames={1} fps={30} width={1080} height={1920} />
  </>
);
registerRoot(RobotsRoot);
