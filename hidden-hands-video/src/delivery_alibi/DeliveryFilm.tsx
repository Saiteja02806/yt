// @ts-nocheck
// Mount inside a portrait R3F Canvas. Timing is supplied by the matching 24 fps take.
import React,{useLayoutEffect} from 'react';
import {useThree} from '@react-three/fiber';
import {DeliveryActor} from './DeliveryCast';
import {NightThrillerLight,CorridorSet,BalconySet,LivingRoomSet} from './DeliverySets';
import {BoardScene,VIEWS} from './DeliveryStage';
import {finaleCameras} from './Finale';
import {Performance,frameCue,ease} from './DeliveryTiming.mjs';

const inserts={
 number402:[[1.02,1.73,.22],[1.15,1.88,-1.23],36],
 number401:[[-1.04,1.75,.23],[-1.15,1.88,-1.23],36],
 drawer:[[-.21,1.77,1.89],[-.18,.54,.05],53],
 dome:[[.29,2.23,.16],[0,2.69,-1.1],40],
 closed:[[.91,1.49,1.89],[1.15,1.15,-1.27],46],
 depart:[[-.76,1.28,1.14],[-1.41,1.13,-.44],35],
 inspect:[[-.18,1.32,1.75],[.04,1.02,-.23],43],
 replay:[[-1.11,2.68,2.37],[-1.35,.88,-.46],52],
 thin:[[-.77,1.03,.92],[-1.18,.57,-.26],42],
 heavy:[[-1.53,1.07,1.26],[-1.46,.52,-.12],45],
 reaction:finaleCameras.challenge,
 approach:[[.33,1.7,3.25],[.29,.96,-.24],49],
 wall:VIEWS.balcony,
 divider:[[1.12,2.36,2.72],[0,.96,-.14],47],
 returnCash:VIEWS.balcony,
 incoming:[[.24,1.49,3.54],[-.1,1.05,-.38],42],
 question:[[-.42,1.3,1.45],[.108,1.15,-.24],42],
};
function Scene({cue}){
 const {view:v,u,t}=cue;
 if(['number401','number402','dome','closed'].includes(v))return <><NightThrillerLight/><CorridorSet/></>;
 if(v==='drawer')return <BoardScene view="missing"/>;
 if(v==='thin'||v==='heavy')return <BoardScene view={v==='thin'?'entry_light':'exit_heavy'}/>;
 if(v==='depart'||v==='replay'){
   const back=v==='replay',f=back?1-ease((t-42.92)/.98):u;
   return <><NightThrillerLight/><CorridorSet/>
     <DeliveryActor role="delivery" position={[-1.26-.38*f,0,-.55+.18*f]} rotY={back?36:-44}
       walk={back?1.1-4*f:1+4*f} stride={.76} paused={back} blink={false}
       propR={back?'bag_light':'bag_heavy'} face={back?'calm':'worried'}/>
   </>
 }
 if(['inspect','question','incoming'].includes(v))return <>
   <NightThrillerLight/><LivingRoomSet showPhoneHero={false}/>
   {v==='incoming'?<DeliveryActor role="vikram" position={[-.23,0,-.39]} rotY={10} armR="show" armL="hip" propR="phone_live" face="worried"/>:
    <DeliveryActor role="subinspector" position={[.07,0,-.23]} rotY={-19} armL="hip" armR="show"
     propR={v==='question'?'speaker8841':null} face={v==='question'?'smug':'determined'}/>}
 </>;
 if(v==='reaction')return <BoardScene view="challenge"/>;
 if(['approach','wall','divider','returnCash'].includes(v))return <>
   <NightThrillerLight mood="balcony"/><group rotation={[0,Math.PI,0]}><BalconySet/></group>
   {v==='approach'&&<DeliveryActor role="subinspector" position={[.51,.07,-.78+.94*u]} rotY={-22} face="serious" walk={u*12.56} stride={.96} armL="swing" armR="swing"/>}
   {v==='returnCash'&&<DeliveryActor role="vikram" position={[.004,1.1,-.1]} rotY={74} face="worried"
     armL="show" propL="alibi_notes" armR="reach" lean={12} walk={-.3+.61*u} stride={.69}/>}
 </>;
 return <BoardScene view={v}/>;
}
function Lens({cue}){
 const {camera,scene}=useThree();
 useLayoutEffect(()=>{
   const {view:v,u,t}=cue;
   const [eye,at,fov]=inserts[v]??finaleCameras[v]??VIEWS[v];
   const stable=['phone_detail','order','speaker','cctv_room','corridor_doors','wall','replay','exit_heavy','entry_light','gate','lift'].includes(v);
   const scale=v==='challenge'&&t>74?1+.22*ease((t-74)/6):1+(stable?.018:.104)*u;
   camera.position.set(...eye);camera.position.x+=(stable?0:.055)*(u-.5);
   camera.lookAt(...at);
   if(v==='exit_heavy'){
     camera.position.x-=.094*cue.age;
     camera.position.z+=.24*cue.age;
   }
   Object.assign(camera,{fov,zoom:scale,near:.024,far:350});
   camera.updateProjectionMatrix();camera.updateMatrixWorld();
   if(v==='cctv_room')scene.userData.prepareFootage?.();
 },[cue,scene,camera]);
 return null;
}
export function DeliveryFilm({timing,frame}){
 const cue=frameCue(timing,frame);
 return <Performance.Provider value={cue}>
   <Scene key={cue.start} cue={cue}/><Lens cue={cue}/>
 </Performance.Provider>
}
