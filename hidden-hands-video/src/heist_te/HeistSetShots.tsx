// @ts-nocheck
// 9:16 review shots for the grass-shop heist sets, with the cast placed as in the story beats (7 Dec 2026).
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {ModernPerson} from '../panic_modern_test/ModernPerson';
import {Aim} from './HeistSheets';
import {VaultRoom, StreetSet, CutawaySet, ShopBackroom, CarLot, HighwaySet} from './HeistSets';

const Shot = ({cam, target, fov = 40, children}) => {
  const {width, height} = useVideoConfig();
  return (
    <AbsoluteFill style={{backgroundColor: '#222'}}>
      <ThreeCanvas width={width} height={height} shadows camera={{position: cam, fov}} gl={{antialias: true, toneMapping: THREE.NoToneMapping}}>
        <Aim target={target} />{children}
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
const useT = () => useCurrentFrame() / useVideoConfig().fps + 0.5;
const PP = (p) => <ModernPerson blink={false} {...p} />;

export const SetVaultMonday = () => { const t = useT(); return (
  <Shot cam={[-1.4, 2.0, 6.0]} target={[1.0, 1.1, -1.0]} fov={48}>
    <VaultRoom full={false} />
    {PP({role: 'guard', t, position: [-0.6, 0, 2.2], rotY: 25, face: 'shock', armL: 'cheeks', propR: 'coffee', armR: 'hold'})}
  </Shot>); };
export const SetVaultFull = () => { const t = useT(); return (
  <Shot cam={[3.6, 2.3, 5.2]} target={[-0.2, 0.8, -0.8]} fov={46}>
    <VaultRoom full />
    {PP({role: 'digger_big', t, position: [0.4, 0, 1.0], rotY: -30, face: 'laugh', propR: 'shovel'})}
    {PP({role: 'digger_thin', t, position: [2.1, 0, 0.6], rotY: -60, face: 'determined', propL: 'sack', walk: t * 7})}
  </Shot>); };
export const SetStreetShop = () => { const t = useT(); return (
  <Shot cam={[2.0, 2.3, -4.6]} target={[-3.4, 1.4, 7.5]} fov={50}>
    <StreetSet />
    {PP({role: 'shopman', t, position: [-2.0, 0.16, 6.2], rotY: 200, face: 'friendly', armR: 'wave'})}
    {PP({role: 'digger_thin', t, position: [-0.6, 0.16, 5.6], rotY: 160, face: 'calm', propL: 'sack'})}
  </Shot>); };
export const SetStreetBank = () => { const t = useT(); return (
  <Shot cam={[-4.4, 2.0, 6.4]} target={[2.4, 2.6, -8.0]} fov={50}>
    <StreetSet />
    {PP({role: 'boss', t, position: [-2.6, 0.16, 0.0], rotY: 120, face: 'smug', propR: 'map', armL: 'hip'})}
  </Shot>); };
export const SetCutawayTall = () => { const t = useT(); return (
  <Shot cam={[-1.0, -2.6, 4.4]} target={[-1.0, -2.8, -0.6]} fov={40}>
    <CutawaySet dug={0.62} />
    <group scale={0.62}>{PP({role: "digger_big", t, position: [-0.3 / 0.62, -3.35 / 0.62, -0.6 / 0.62], rotY: 90, face: "determined", propR: "shovel", armR: "up", crouch: 0.06, lean: 10})}
      {PP({role: "digger_thin", t, position: [-1.75 / 0.62, -3.35 / 0.62, -0.6 / 0.62], rotY: -90, face: 'tired', propL: 'sack', walk: t * 6, crouch: 0.05, lean: 10})}</group>
  </Shot>); };
export const SetCutawayWide = () => { const t = useT(); return (
  <Shot cam={[0, 0.2, 21]} target={[0, -1.0, -1]} fov={38}>
    <CutawaySet dug={1} />
    <group scale={0.62}>{PP({role: 'digger_big', t, position: [6.3 / 0.62, -3.35 / 0.62, -0.6 / 0.62], rotY: 90, face: 'determined', propR: 'shovel', armR: 'up'})}
      {PP({role: 'digger_thin', t, position: [0.5 / 0.62, -3.35 / 0.62, -0.6 / 0.62], rotY: -90, face: 'calm', propL: 'sack', walk: t * 6})}</group>
  </Shot>); };
export const SetBackroom = () => { const t = useT(); return (
  <Shot cam={[3.2, 2.2, 4.6]} target={[-0.4, 0.8, -0.6]} fov={48}>
    <ShopBackroom />
    {PP({role: 'digger_thin', t, position: [0.9, 0, 0.6], rotY: -40, face: 'determined', propL: 'sack'})}
    {PP({role: 'shopman', t, position: [-2.2, 0, -0.8], rotY: 30, face: 'worried', headYaw: 25})}
  </Shot>); };
export const SetCarLot = () => { const t = useT(); return (
  <Shot cam={[5.4, 2.0, 6.4]} target={[-0.6, 1.0, -2.6]} fov={50}>
    <CarLot />
    {PP({role: 'boss', t, position: [0.4, 0, 0.4], rotY: -30, face: 'smug', propR: 'cash', armR: 'show'})}
    {PP({role: 'cardealer', t, position: [-1.0, 0, 0.6], rotY: 40, face: 'laugh', propL: 'keys', armR: 'wave'})}
  </Shot>); };
export const SetHighway = () => { const t = useT(); return (
  <Shot cam={[-15.5, 2.0, 8.2]} target={[-5.5, 1.4, 0]} fov={46}>
    <HighwaySet lights={t * 2} />
    {PP({role: 'cop', t, position: [-8.6, 0, 1.6], rotY: 70, face: 'serious', propR: 'notebook', armR: 'show', armL: 'point'})}
  </Shot>); };
