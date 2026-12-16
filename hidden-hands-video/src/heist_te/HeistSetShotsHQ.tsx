// @ts-nocheck
// Review stills for every storyboard set in the realistic look (7 Dec 2026). 9:16, one still per set, cast placed as in the shot plan.
import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {ModernPerson} from '../panic_modern_test/ModernPerson';
import {HQ} from './HeistHQShots';
import {HeistWorld, L, Car, PickupHQ, TimeLight} from './HeistCutawayHQ';
import {Hideout, CarLotHQ, HighwayHQ, PoliceRoom} from './HeistSetsHQ';

const useT = () => useCurrentFrame() / useVideoConfig().fps + 0.5;
const PP = (p) => <ModernPerson blink={false} {...p} />;
const k = 0.62;

export const R01_StreetDusk = () => { const t = useT(); return (   // shots 1-2: boss looks up at the bank
  <HQ cam={[-3.9, 1.3, -0.4]} target={[4.6, 2.6, -3.2]} fov={60}><HeistWorld dug={0} time="dusk" pickup={false} cut={false} />
    {PP({role: 'boss', t, position: [-2.3, 0, -1.1], rotY: 80, face: 'smug', headPitch: -12, propR: 'map'})}</HQ>); };
export const R02_StreetDrone = () => { const t = useT(); return (   // shot 4: shop opposite the bank
  <HQ cam={[0.6, 8.5, 13]} target={[0, 0.6, -3.5]} fov={58}><HeistWorld dug={0} time="day" cut={false} />
    {PP({role: 'boss', t, position: [-4.0, 0.16, -2.2], rotY: 90, face: 'smug'})}</HQ>); };
export const R03_ShopInside = () => { const t = useT(); return (   // shots 5-7: shopman with the turf, no customers
  <HQ cam={[-9.4, 1.6, -0.5]} target={[-5.8, 1.0, -3.4]} fov={52}><HeistWorld dug={0.3} time="day" />
    {PP({role: 'shopman', t, position: [-6.0, 0.08, -3.6], rotY: -40, face: 'friendly', propR: 'grass_roll', armR: 'show'})}</HQ>); };
export const R04_StreetNight = () => { const t = useT(); return (   // shots 8-9: sacks onto the pickup at night
  <HQ cam={[0.9, 1.5, -9.2]} target={[-3.0, 1.0, -4.4]} fov={54}><HeistWorld dug={0.5} time="night" cut={false} />
    {PP({role: 'digger_thin', t, position: [-2.4, 0, -6.3], rotY: 180, face: 'worried', propL: 'sack', armR: 'reach'})}
    {PP({role: 'digger_big', t, position: [-4.0, 0.16, -3.9], rotY: 110, face: 'determined', propR: 'sack', armL: 'reach'})}</HQ>); };
export const R05_CutawayNight = () => { const t = useT(); return (   // shots 17-21: guard above, diggers below, the slab between
  <HQ cam={[7.2, -1.0, 7.0]} target={[6.6, -2.2, -1.3]} fov={50}><HeistWorld dug={0.985} time="night" vault="full" />
    {PP({role: 'guard', t, position: [8.0, 0.1, -2.4], rotY: -70, face: 'calm', propR: 'coffee', walk: t * 5})}
    <group scale={k}>{PP({role: 'digger_big', t, position: [6.5 / k, L.TY0 / k, -0.65 / k], rotY: 90, face: 'determined', propR: 'sledgehammer', armR: 'up', crouch: 0.06})}
      {PP({role: 'digger_thin', t, position: [5.4 / k, L.TY0 / k, -0.65 / k], rotY: 90, face: 'worried', headPitch: -20, crouch: 0.05})}</group></HQ>); };
export const R06_LobbyNight = () => { const t = useT(); return (   // shot 19: guard strolls with coffee
  <HQ cam={[6.0, 1.6, -0.4]} target={[9.4, 1.2, -3.2]} fov={52}><HeistWorld dug={0.9} time="night" />
    {PP({role: 'guard', t, position: [8.6, 0.1, -2.5], rotY: -110, face: 'calm', propR: 'coffee', walk: t * 5})}</HQ>); };
export const R07_VaultBroken = () => { const t = useT(); return (   // shot 24: head pops up through the hole
  <HQ cam={[6.3, -1.05, 1.3]} target={[7.3, -2.0, -0.9]} fov={52}><HeistWorld dug={1} time="night" vault="full" />
    {PP({role: 'digger_thin', t, position: [7.4, L.SL - 1.22, -0.45], rotY: -20, face: 'shock'})}</HQ>); };
export const R08_VaultEmpty = () => { const t = useT(); return (   // shot 27: Monday, guard finds it empty
  <HQ cam={[8.9, -1.0, 0.9]} target={[6.6, -1.7, -1.7]} fov={56}><HeistWorld dug={1} time="morning" vault="empty" shop="empty" pickup={false} />
    {PP({role: 'guard', t, position: [6.5, L.SL, -2.1], rotY: 30, face: 'shock', armL: 'cheeks', armR: 'cheeks'})}</HQ>); };
export const R09_ShopEmpty = () => { const t = useT(); return (   // shots 28-29: cop, powder, no fingerprints
  <HQ cam={[-9.2, 1.4, -0.4]} target={[-6.4, 0.5, -2.8]} fov={54}><HeistWorld dug={1} time="morning" vault="empty" shop="empty" pickup={false} />
    {PP({role: 'cop', t, position: [-6.2, 0.08, -2.6], rotY: -50, face: 'serious', propR: 'magnifier', armR: 'reach', crouch: 0.25, lean: 22})}</HQ>); };
export const R10_Hideout = () => { const t = useT(); return (   // shots 30-34: boss with the cash
  <HQ cam={[2.4, 1.5, 2.4]} target={[0.2, 1.0, -0.4]} fov={54}><Hideout />
    {PP({role: 'boss', t, position: [0.2, 0, -0.5], rotY: 40, face: 'smug', propR: 'cash', armR: 'show', propL: 'cash_bag'})}</HQ>); };
export const R11_CarLot = () => { const t = useT(); return (   // shot 35: boss buys car after car
  <HQ cam={[2.6, 1.8, 7.6]} target={[0.0, 1.3, -1.6]} fov={54}><CarLotHQ />
    {PP({role: 'boss', t, position: [0.6, 0, 1.2], rotY: -30, face: 'smug', armR: 'point', propL: 'cash_bag'})}
    {PP({role: 'cardealer', t, position: [-0.8, 0, 1.6], rotY: 40, face: 'laugh', propL: 'keys', armR: 'wave'})}</HQ>); };
export const R12_DealerDesk = () => { const t = useT(); return (   // shots 36-38: notes on the desk, the dealer turns suspicious
  <HQ cam={[4.6, 2.3, 4.0]} target={[6.6, 1.0, 1.1]} fov={50}><CarLotHQ />
    {PP({role: 'cardealer', t, position: [6.75, 0, 0.9], rotY: -20, face: 'serious', headYaw: -20, propL: 'phone', armL: 'show'})}</HQ>); };
export const R13_Highway = () => { const t = useT(); return (   // shots 39-40: the carrier is stopped
  <HQ cam={[16.5, 1.7, 9.5]} target={[8.6, 1.4, 1.6]} fov={50}><HighwayHQ flash={0.2} />
    {PP({role: 'cop', t, position: [9.4, 0, 3.8], rotY: -120, face: 'serious', armR: 'up'})}</HQ>); };
export const R14_PoliceRoom = () => { const t = useT(); return (   // shots 43-44: the small heap
  <HQ cam={[1.9, 1.7, 2.7]} target={[0, 0.9, 0]} fov={52}><PoliceRoom />
    {PP({role: 'cop', t, position: [-0.4, 0, -1.1], rotY: 10, face: 'worried', propR: 'notebook', armR: 'hold'})}</HQ>); };
// vehicle look test: sedan, SUV, police car, pickup with sacks, carrier cab (close, 3/4 front and rear)
export const V00_Vehicles = () => (
  <HQ cam={[8.5, 3.6, 10.5]} target={[0.4, 0.6, -0.3]} fov={46}><TimeLight time="day" fog={[40, 120]} shadow={[10, 8, 8]} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[80, 80]} /><meshStandardMaterial color="#55575A" roughness={0.9} /></mesh>
    <Car p={[-3.2, 0, -2.2]} rotY={0.5} color="#B0372C" />
    <Car p={[1.6, 0, -2.6]} rotY={2.4} color="#2F5E9E" kind="suv" />
    <PickupHQ p={[0.2, 0, 1.6]} rotY={0.45} />
    <Car p={[4.6, 0, 1.0]} rotY={-0.9} color="#F2F2EE" livery="police" />
  </HQ>);
export const V01_Front = () => (
  <HQ cam={[6.0, 1.5, 4.2]} target={[0, 0.8, 0]} fov={40}><TimeLight time="day" fog={[40, 120]} shadow={[10, 8, 8]} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[80, 80]} /><meshStandardMaterial color="#55575A" roughness={0.9} /></mesh>
    <Car p={[0, 0, 0.9]} rotY={0} color="#B0372C" s={1} />
    <PickupHQ p={[-1.0, 0, -2.0]} rotY={Math.PI} />
  </HQ>);
export const R_IDS = ['V00_Vehicles', 'V01_Front', 'R01_StreetDusk', 'R02_StreetDrone', 'R03_ShopInside', 'R04_StreetNight', 'R05_CutawayNight', 'R06_LobbyNight', 'R07_VaultBroken',
  'R08_VaultEmpty', 'R09_ShopEmpty', 'R10_Hideout', 'R11_CarLot', 'R12_DealerDesk', 'R13_Highway', 'R14_PoliceRoom'];
