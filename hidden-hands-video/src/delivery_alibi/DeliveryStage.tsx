// @ts-nocheck
import React from 'react';
import {Finale,finaleCameras} from './Finale';
import {EvidenceDesk,CashRoom} from './Evidence';
import {DeliveryActor} from './DeliveryCast';
import {NightThrillerLight, CorridorSet, BalconySet, LivingRoomSet} from './DeliverySets';

export const VIEWS = {
  portrait: [[.04,1.08,3.16],[0,.77,0],32],
  corridor_doors: [[.28,1.81,5.38],[.0,1.38,-.8],46],
  entry_light: [[-.92,1.46,3.08],[-1.15,.99,-.65],41],
  exit_heavy: [[-.97,1.32,2.43],[-1.33,.91,-.5],40],
  cctv_room: [[.08,1.68,3.34],[0,1.49,-.81],45],
  balcony: [[.78,2.82,4.36],[0,1.41,0],54],
  living_reveal: [[.19,1.36,4.57],[.02,1.04,-.15],43],
  phone_detail: [[.23,1.21,1.94],[.62,1.12,.48],46],
  missing: [[-.39,2.13,3.21],[.072,.84,.02],51],
  theft: [[-.39,2.13,3.21],[.072,.84,.02],51],
};

export function BoardScene({view, role = 'vikram', angle = 0, prop = null, face = 'calm', armL = 'rest', armR = 'rest'}) {
  if(Object.hasOwn(finaleCameras,view))return <Finale view={view}/>;
  if(view==='theft'||view==='missing')return <CashRoom empty={view==='missing'}/>;
  if(view==='phone_detail')return <><NightThrillerLight mood="corridor"/><LivingRoomSet/></>;
  if (view === 'portrait') {
    return (
      <>
        <NightThrillerLight mood="studio" />
        <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[10, 10]} />
          <meshStandardMaterial color="#383F52" roughness={0.85} />
        </mesh>
        <DeliveryActor role={role} rotY={angle} face={face} armL={armL} armR={armR==='point'?'show':armR} lean={prop==='bag_heavy'?8:0} propL={role==='alibiRider'?'alibi_meal':prop === 'phone_live' ? 'phone_live' : null} propR={role==='alibiRider'?'alibi_ear':prop && prop !== 'phone_live' ? prop : null} blink={false} />
      </>
    );
  }
  if (view === 'corridor_doors') {
    return (
      <>
        <NightThrillerLight mood="corridor" />
        <CorridorSet />
        <DeliveryActor role="subinspector" position={[-0.43, 0, 0.15]} rotY={16} face="determined" armL="hips" armR="point" blink={false} />
        <DeliveryActor role="owner402" position={[0.62, 0, 0.35]} rotY={-24} face="shock" armL="rest" armR="chest" blink={false} />
      </>
    );
  }
  if (view === 'entry_light') {
    return (
      <>
        <NightThrillerLight mood="corridor" />
        <CorridorSet />
        <DeliveryActor role="delivery" position={[-1.45, 0, -0.45]} rotY={29} face="calm" walk={0.7} armL="rest" armR="hold" propR="bag_light" blink={false} />
        <DeliveryActor role="vikram" position={[-0.78, 0, -0.95]} rotY={-32} face="smug" armL="hips" armR="rest" blink={false} />
      </>
    );
  }
  if (view === 'exit_heavy') {
    return (
      <>
        <NightThrillerLight mood="corridor" />
        <CorridorSet />
        <DeliveryActor role="delivery" position={[-1.35, 0, -0.42]} rotY={-19} face="worried" lean={8} walk={1.1} propR="bag_heavy" blink={false} />
      </>
    );
  }
  if (view === 'cctv_room') {
    return (
      <>
        <NightThrillerLight mood="cctv" />
        <EvidenceDesk/>
        <DeliveryActor role="subinspector" position={[-.44, 0, -.04]} rotY={153} face="idea" armL="hips" armR="show" blink={false} />
      </>
    );
  }
  if (view === 'balcony') {
    return (
      <>
        <NightThrillerLight mood="balcony" />
        <group rotation={[0,Math.PI,0]}><BalconySet/></group>
        <DeliveryActor role="vikram" position={[.008,1.10,-.08]} rotY={-69} headYaw={26} headPitch={9}
          crouch={.132} stride={.86} walk={.09} face="worried" lean={11} armL="reach" armR="rest" blink={false} />
      </>
    );
  }
  return (
    <>
      <NightThrillerLight mood="corridor" />
      <LivingRoomSet showPhoneHero phonePosition={[.59,1.14,.34]} />
      <DeliveryActor role="vikram" position={[-0.65, 0, -0.52]} rotY={16} face="shock" armL="rest" armR="chest" blink={false} />
      <DeliveryActor role="subinspector" position={[.017, 0, -.24]} rotY={13} face="smug" armL="hips" armR="point" blink={false} />
    </>
  );
}

