import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {BapuraoReview, reviewRoles} from './village/BapuraoCast';
import {BapuraoSet, sets} from './village/BapuraoSets';

const portrait = {width:1080, height:1920, fps:30, durationInFrames:120};
const Root = () => <>
  {sets.map(set => <Composition key={set} id={`BapuraoSet-${set}`} {...portrait}
    durationInFrames={1} component={() => <BapuraoSet set={set}/>}/>)}
  <Composition id="BapuraoLineup" {...portrait} width={1920} height={1080}
    component={() => <BapuraoReview view="lineup"/>}/>
  {reviewRoles.map(role => <Composition key={role} id={`BapuraoTurn-${role}`} {...portrait}
    component={() => <BapuraoReview view="turn" role={role}/>}/>)}
  <Composition id="BapuraoRefusal" {...portrait} component={() => <BapuraoReview view="refusal"/>}/>
  <Composition id="BapuraoCouple" {...portrait} component={() => <BapuraoReview view="couple"/>}/>
</>;
registerRoot(Root);
