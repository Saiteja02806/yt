// @ts-nocheck
import React from 'react';
import {registerRoot, Composition, useCurrentFrame} from 'remotion';
import {BridgeShort, BR_FRAMES, BR_PROBE} from './railway_bridge/BridgeShort';
const BridgeProbe = () => { const i = useCurrentFrame(); return <BridgeShort still={BR_PROBE[i]} />; };

const RailwayRoot = () => (
  <>
    <Composition id="BridgeShort" component={BridgeShort} durationInFrames={BR_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="BridgeProbe" component={BridgeProbe} durationInFrames={BR_PROBE.length} fps={30} width={1080} height={1920} />
  </>
);
registerRoot(RailwayRoot);
