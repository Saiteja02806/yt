// @ts-nocheck
// Entry for the Ep 11 Telugu version (new Ricks cast). Render with --public-dir D:\ep11-te\public
import React from 'react';
import {registerRoot, Composition, useCurrentFrame} from 'remotion';
import {GpuCheck} from './GpuCheck';
import {CastLineup11, Faces11} from './casino_te/CastSheetsTe';
import {ShortCasinoTe, CASINO_TE_FRAMES, PROBE_TE} from './casino_te/ShortCasinoTe';
const ProbeTe = () => { const i = useCurrentFrame(); return <ShortCasinoTe still={PROBE_TE[i]} />; };

const Root = () => (
  <>
    <Composition id="GpuCheck" component={GpuCheck} durationInFrames={1} fps={30} width={1280} height={200} />
    <Composition id="CastLineup11" component={CastLineup11} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="Faces11" component={Faces11} durationInFrames={1} fps={30} width={1920} height={640} defaultProps={{role: 'c11_star'}} />
    <Composition id="ShortCasinoTe" component={ShortCasinoTe} durationInFrames={CASINO_TE_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="ProbeTe" component={ProbeTe} durationInFrames={PROBE_TE.length} fps={30} width={1080} height={1920} />
  </>
);
registerRoot(Root);
