// @ts-nocheck
// Review sheets for the village cast and sets (8 Dec 2026).
import React, {useLayoutEffect} from 'react';
import * as THREE from 'three';
import {AbsoluteFill} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {FreshMythPerson} from '../hh_myth/FreshMythCast';
import {VILLAGE_CAST, BucketProp, StickProp, PaperProp, PouchProp, PotProp, LedgerProp, SickleProp, MilkCanProp} from './VillageCast';
import {VillageWorld2 as VillageWorld, VillageLight2 as VillageLight, VILLAGE2 as VILLAGE} from './VillageMore';

const Cam = ({pos, target, fov = 30}) => {
  const {camera} = useThree();
  useLayoutEffect(() => { camera.position.set(...pos); camera.fov = fov; camera.near = 0.05; camera.far = 400; camera.lookAt(...target); camera.updateProjectionMatrix(); }, [pos.join(), target.join(), fov]);
  return null;
};
const GL = {antialias: true, preserveDrawingBuffer: true, toneMapping: THREE.NoToneMapping};
const P = (o) => <FreshMythPerson key={o.k} role={o.k} customSpec={VILLAGE_CAST[o.k]} {...o} />;

const LINEUP = [
  {k: 'villagerB', face: 'laugh', x: -2.35, rotY: 12, armL: 'rest', armR: 'hold', propR: <MilkCanProp />},
  {k: 'ramayya', face: 'worried', x: -1.55, rotY: 8, armL: 'rest', armR: 'hold', propR: <BucketProp />},
  {k: 'lakshmi', face: 'calm', x: -0.6, rotY: 4, armL: 'rest', armR: 'hold', propR: <PotProp />},
  {k: 'elder', face: 'calm', x: 0.4, rotY: -2, armL: 'rest', armR: 'staff', propR: <StickProp />},
  {k: 'subbayya', face: 'smug', x: 1.5, rotY: -6, armL: 'hold', armR: 'hold', propL: <LedgerProp />, propR: <PouchProp />},
  {k: 'villagerA', face: 'wit_smirk', x: 2.35, rotY: -16, armL: 'rest', armR: 'hold', propR: <SickleProp />},
];

export const VillageCastLineup = ({zoom = null}) => {
  const camZ = 4.6, fov = 40, halfW = camZ * Math.tan(THREE.MathUtils.degToRad(fov / 2)) * (1920 / 1080);
  return (
    <AbsoluteFill>
      <ThreeCanvas width={1920} height={1080} shadows dpr={1} gl={GL}>
        {zoom ? <Cam pos={[-17.4 + (zoom === 'L' ? -1.55 : zoom === 'R' ? 1.5 : Number(zoom)), 1.2, 1.6 + 2.7]} target={[-17.4 + (zoom === 'L' ? -1.55 : zoom === 'R' ? 1.5 : Number(zoom)), 1.02, 1.6]} fov={26} />
          : <Cam pos={[-17.4, 0.98, 1.6 + camZ]} target={[-17.4, 0.86, 1.6]} fov={fov} />}
        <VillageLight />
        <VillageWorld />
        <group position={[-17.4, 0, 1.6]}>{LINEUP.map((o) => P({...o, position: [o.x, 0, 0]}))}</group>
      </ThreeCanvas>
      {!zoom && <div style={{position: 'absolute', bottom: 0, left: 0, right: 0, height: 84, background: 'rgba(24,18,12,0.92)'}}>
        {LINEUP.map((o) => { const px = (0.5 + o.x / (2 * halfW)) * 1920; const sp = VILLAGE_CAST[o.k]; return (
          <div key={o.k} style={{position: 'absolute', left: px - 130, top: 12, width: 260, textAlign: 'center'}}>
            <div style={{font: '700 22px "Nirmala UI"', color: '#F6E2B8'}}>{sp.teLabel}</div>
            <div style={{font: '600 15px Arial', color: '#D2B694', marginTop: 4}}>{sp.label}</div>
          </div>); })}
      </div>}
    </AbsoluteFill>
  );
};

// 9:16 set stills, framed like Short shots, with the cast placed where the story needs them
const SHOTS = {
  well: {pos: [-0.5, 1.8, 5.6], target: [0.1, 1.0, -0.2], fov: 44, cast: [
    {k: 'ramayya', face: 'worried', position: [-0.9, 0, 0.75], rotY: 70, armR: 'reach', propR: <BucketProp rope />},
    {k: 'subbayya', face: 'smug', position: [1.0, 0, 0.85], rotY: -60, armL: 'hold', armR: 'up', propL: <LedgerProp />},
  ]},
  field: {pos: [0.4, 1.6, 6.0], target: [4.6, 0.7, -1.5], fov: 44, cast: [
    {k: 'ramayya', face: 'worried', position: [2.6, 0, 2.6], rotY: 30, armL: 'rest', armR: 'belly'},
  ]},
  rachabanda: {pos: [-7.6, 2.6, 17.6], target: [-9.5, 2.0, 7.6], fov: 50, cast: [
    {k: 'elder', face: 'calm', position: [-9, 0.66, 7.4], rotY: 10, armR: 'staff', propR: <StickProp />},
    {k: 'subbayya', face: 'smug', position: [-8.0, 0, 9.2], rotY: -30, armL: 'hips', armR: 'show', propR: <PaperProp />},
    {k: 'ramayya', face: 'worried', position: [-10.0, 0, 9.2], rotY: 30},
    {k: 'villagerA', face: 'laugh', position: [-7.1, 0, 10.2], rotY: -45, armR: 'hold', propR: <SickleProp />},
    {k: 'lakshmi', face: 'worried', position: [-10.8, 0, 10.0], rotY: 40, propR: <PotProp />, armR: 'hold'},
    {k: 'villagerB', face: 'laugh', position: [-11.5, 0, 10.8], rotY: 50, armR: 'hold', propR: <MilkCanProp />},
  ]},
  hut: {pos: [-1.4, 1.7, 2.4], target: [-3.6, 1.0, -3.6], fov: 44, cast: [
    {k: 'lakshmi', face: 'worried', position: [-2.6, 0, -0.5], rotY: 30, armR: 'hold', propR: <PotProp />},
  ]},
};

export const VillageSet = ({shot = 'well', people = true, dry = true}) => {
  const s = SHOTS[shot];
  return (
    <AbsoluteFill>
      <ThreeCanvas width={1080} height={1920} shadows dpr={1} gl={GL}>
        <Cam pos={s.pos} target={s.target} fov={s.fov} />
        <fog attach="fog" args={['#E6EEF2', 45, 150]} />
        <VillageLight />
        <VillageWorld dryField={dry} />
        {people && s.cast.map((o) => P(o))}
      </ThreeCanvas>
    </AbsoluteFill>
  );
};

export const VillageMap = () => (
  <AbsoluteFill>
    <ThreeCanvas width={1920} height={1080} shadows dpr={1} gl={GL}>
      <Cam pos={[12, 22, 26]} target={[-8, 0, 0]} fov={44} />
      <VillageLight />
      <VillageWorld />
    </ThreeCanvas>
  </AbsoluteFill>
);
