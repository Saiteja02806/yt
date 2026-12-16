// @ts-nocheck
// Face Lab (8 Dec 2026): experimental human-like head sculpted in code.
import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {FaceTurn, FaceExpr, FaceView} from './face_lab/FaceLabSheets';
import {SdfTurn, SdfExpr, SdfView, SdfEyes} from './face_lab/SdfSheets';
const Root = () => (<>
  <Composition id="FaceTurn" component={FaceTurn} durationInFrames={1} fps={30} width={1920} height={1080} />
  <Composition id="FaceExpr" component={FaceExpr} durationInFrames={1} fps={30} width={1920} height={1080} />
  <Composition id="FaceView" component={FaceView} durationInFrames={1} fps={30} width={1080} height={1080} />
  <Composition id="SdfTurn" component={SdfTurn} durationInFrames={1} fps={30} width={1920} height={1080} />
  <Composition id="SdfExpr" component={SdfExpr} durationInFrames={1} fps={30} width={1920} height={1080} />
  <Composition id="SdfView" component={SdfView} durationInFrames={1} fps={30} width={1080} height={1080} />
  <Composition id="SdfEyes" component={SdfEyes} durationInFrames={1} fps={30} width={1920} height={540} />
</>);
registerRoot(Root);
