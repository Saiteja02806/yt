import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {GrowingStickShort} from './village/GrowingStickShort';
import {FPS, SHORT_FRAMES} from './village/growing-stick-timing.mjs';

const Root = () => <Composition id="GrowingStickShort" component={GrowingStickShort}
  durationInFrames={SHORT_FRAMES} fps={FPS} width={1080} height={1920} defaultProps={{audio: true}} />;

registerRoot(Root);
