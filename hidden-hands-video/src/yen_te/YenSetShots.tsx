// @ts-nocheck
// Set review stills for the fake-cop robbery (8 Dec 2026): 9:16, each set with the cast placed as in the story.
import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {ModernPerson} from '../panic_modern_test/ModernPerson';
import {HQ} from '../heist_te/HeistHQShots';
import './YenCast';
import {PrisonWallRoad, BankYard, WarRoom, FactoryHall} from './YenSets';

const useT = () => useCurrentFrame() / useVideoConfig().fps + 0.5;
const PP = (p) => <ModernPerson blink={false} {...p} />;

// 1 hook + trick: the "cop" kneels at the car's nose, red smoke pours out from under it, the bank staff run toward camera
export const Y01_BombTrick = () => { const t = useT(); return (
  <HQ cam={[-0.4, 1.3, 7.4]} target={[1.0, 0.9, 0.0]} fov={58}><PrisonWallRoad t={t} smoke={0.9} bikeP={[4.6, 0, 1.4]} bikeLight={1} />
    {PP({role: 'fake_cop', t, position: [2.45, 0, 0.55], rotY: -120, face: 'determined', crouch: 0.3, lean: 16, armR: 'point', armL: 'hip'})}
    {PP({role: 'driver', t, position: [-3.2, 0, 2.6], rotY: -25, face: 'scared', armL: 'run', armR: 'run', walk: t * 9})}
    {PP({role: 'clerk', t, position: [-0.5, 0, 4.9], rotY: -20, face: 'shock', armL: 'cheeks', armR: 'cheeks'})}
    {PP({role: 'cashier', t, position: [-3.6, 0, 1.8], rotY: -30, face: 'scared', armL: 'up', armR: 'up', walk: t * 8})}</HQ>); };
// 1b wide establishing: the road along the prison wall, the white bike waves the car down
export const Y02_WallRoadWide = () => { const t = useT(); return (
  <HQ cam={[4.4, 1.9, 4.6]} target={[-0.3, 1.3, -1.0]} fov={58}><PrisonWallRoad t={t} carP={[-2.4, 0, -0.4]} bikeP={[2.4, 0, 1.7]} bikeRot={Math.PI * 0.85} bikeLight={1} />
    {PP({role: 'fake_cop', t, position: [0.7, 0, 0.75], rotY: 20, face: 'calm', armL: 'wave', armR: 'hip'})}</HQ>); };
// 2 bank loading yard: boxes go into the car
export const Y03_BankYard = () => { const t = useT(); return (
  <HQ cam={[4.2, 1.45, 5.8]} target={[-0.3, 1.75, -1.0]} fov={58}><BankYard boxesOnTrolley={3} />
    {PP({role: 'cashier', t, position: [0.7, 0, 1.4], rotY: 70, face: 'calm', propR: 'cash_box'})}
    {PP({role: 'driver', t, position: [2.6, 0, 1.9], rotY: -35, face: 'calm', propR: 'keys', armR: ['hold', 'point', 0.55]})}
    {PP({role: 'clerk', t, position: [-1.9, 0, 1.6], rotY: 40, face: 'calm', propL: 'ledger', armL: 'hold'})}</HQ>); };
// 3 police war room: suspects everywhere, no answer
export const Y04_WarRoom = () => { const t = useT(); return (
  <HQ cam={[0.2, 1.55, 3.0]} target={[0.4, 1.5, -2.6]} fov={54}><WarRoom />
    {PP({role: 'detective', t, position: [1.3, 0, -1.7], rotY: -10, face: 'determined', propR: 'magnifier', armR: ['show', 'point', 0.45], armL: 'hip'})}</HQ>); };
// 4 twist: bonus day at the factory
export const Y05_Factory = () => { const t = useT(); return (
  <HQ cam={[1.6, 1.7, 6.4]} target={[0.0, 2.2, -2.0]} fov={58}><FactoryHall />
    {PP({role: 'worker', t, position: [0.6, 0, 1.0], rotY: -20, face: 'laugh', propR: 'envelope', armR: 'point', armL: 'hip'})}
    {PP({role: 'cashier', t, position: [-0.9, 0, -1.45], rotY: 20, face: 'laugh', propR: 'envelope', armR: 'reach'})}
    {PP({role: 'clerk', t, position: [1.4, 0, -1.5], rotY: -15, face: 'calm', propL: 'ledger', armL: 'hold', armR: 'wave'})}</HQ>); };
export const Y_IDS = ['Y01_BombTrick', 'Y02_WallRoadWide', 'Y03_BankYard', 'Y04_WarRoom', 'Y05_Factory'];
