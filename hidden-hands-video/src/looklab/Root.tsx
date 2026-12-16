// @ts-nocheck
import React from 'react';
import {Composition} from 'remotion';
import {LookLab} from '../three/LookLab';
import {GpuCheck} from '../GpuCheck';
export const LookRoot = () => (
  <>
    <Composition id="LookLab" component={LookLab} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{look: 'new', cam: 'medium', props: true}} />
    <Composition id="GpuCheck" component={GpuCheck} durationInFrames={1} fps={30} width={1200} height={200} />
  </>
);
