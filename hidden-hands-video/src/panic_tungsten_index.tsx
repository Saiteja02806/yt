// @ts-nocheck
import React from 'react';
import {registerRoot, Composition, useCurrentFrame} from 'remotion';
import {TungstenShort, TUNG_FRAMES, TUNG_PROBE} from './panic_tungsten/TungstenShort';
const TungProbe = () => { const i = useCurrentFrame(); return <TungstenShort still={TUNG_PROBE[i]} />; };
import {
  TungstenCastLineupLabeled,
  TungstenTurnaround,
  TungstenExpressions,
  TungstenSet01,
  TungstenSet02,
  TungstenSet03,
  TungstenSet04,
  TungstenSet05,
  TungstenBg01,
  TungstenBg02,
  TungstenBg03,
  TungstenBg04,
  TungstenBg05,
} from './panic_tungsten/TungstenSheets';

const PanicTungstenRoot = () => (
  <>
    <Composition id="TungstenCastLineup" component={TungstenCastLineupLabeled} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="TungstenTurnaround" component={TungstenTurnaround} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="TungstenExpressions" component={TungstenExpressions} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="TungstenSet01" component={TungstenSet01} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="TungstenSet02" component={TungstenSet02} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="TungstenSet03" component={TungstenSet03} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="TungstenSet04" component={TungstenSet04} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="TungstenSet05" component={TungstenSet05} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="TungstenBg01" component={TungstenBg01} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="TungstenBg02" component={TungstenBg02} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="TungstenBg03" component={TungstenBg03} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="TungstenBg04" component={TungstenBg04} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="TungstenBg05" component={TungstenBg05} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="TungstenShort" component={TungstenShort} durationInFrames={TUNG_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="TungProbe" component={TungProbe} durationInFrames={TUNG_PROBE.length} fps={30} width={1080} height={1920} />
  </>
);

registerRoot(PanicTungstenRoot);
