// @ts-nocheck
import React,{useMemo,useEffect} from 'react';
import * as T from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {PROP_EXT} from '../panic_modern_test/ModernPerson';
import {DeliveryActor} from './DeliveryCast';
import {NightThrillerLight,CorridorSet,LivingRoomSet} from './DeliverySets';

function Slab({p,d,c,lit=false,r=[0,0,0]}){
  return <mesh position={p} rotation={r} castShadow={!lit} receiveShadow>
    <boxGeometry args={d}/>{lit?<meshBasicMaterial color={c}/>:<meshStandardMaterial color={c} roughness={.76}/>}
  </mesh>
}
function Lettering({mode,p,w,h}){
  const map=useMemo(()=>{
    const cv=document.createElement('canvas'),gate=mode==='gate',order=mode==='order';
    cv.width=768;cv.height=gate?148:1440;
    const c=cv.getContext('2d');
    const label=(text,y,size,color)=>{
      c.fillStyle=color;c.font='bold '+size+'px Arial';c.textAlign='center';c.fillText(text,384,y,710);
    };
    const dot=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()};
    const bar=(x,y,w,h,r,col)=>{c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()};
    bar(0,0,768,cv.height,0,gate?'#102633':'#0e1826');
    if(gate){
      label('MAIN  GATE',108,98,'#ffe6a1');
    }else{
      label(order?'11:00 PM':'11:36 PM',82,40,'#adc3d4');
      label(order?'ORDER CONFIRMED':'CALL IN PROGRESS',216,52,'#5ce6be');
      dot(384,419,126,'#fa682f');
      c.fillStyle='#fff2ce';c.beginPath();c.arc(384,425,82,0,Math.PI);c.fill();
      for(const x of [354,384,414])bar(x-6,362,12,45,6,'#fff2ce');
      label(order?'Chicken biryani':'Delivery rider',675,74,'#fff6da');
      label('ORDER  #8841',754,44,'#a3bbcf');
      if(order){
        bar(65,843,638,272,32,'#203345');
        label('Deliver to',923,46,'#a6bdce');label('FLAT 401',1038,84,'#ffffff');
        label('Preparing your order',1264,46,'#ffcf6a');
      }else{
        label('00:02',861,51,'#c8deea');
        bar(93,956,582,132,66,'#9ff1c9');label('SPEAKER  ON',1041,50,'#113830');
        dot(384,1248,82,'#eb514c');c.strokeStyle='white';c.lineCap='round';c.lineWidth=19;
        c.beginPath();c.moveTo(345,1256);c.quadraticCurveTo(384,1218,423,1256);c.stroke();
      }
    }
    const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t
  },[mode]);
  useEffect(()=>()=>map.dispose(),[map]);
  return <mesh position={p}><planeGeometry args={[w,h]}/><meshBasicMaterial map={map} toneMapped={false}/></mesh>
}

function MiniPhone({mode}){
  return <group position={[0,.028,.047]} rotation={[-.14,mode==='order'?-.4:.5,0]} scale={.221}>
    <mesh geometry={body}><meshBasicMaterial color="#090a0f"/></mesh>
    <Lettering mode={mode} p={[0,0,.026]} w={.45} h={.844}/>
  </group>
}
PROP_EXT.order8841=()=> <MiniPhone mode="order"/>;
PROP_EXT.speaker8841=()=> <MiniPhone mode="speaker"/>;
function Gate(){
  return <>
    <NightThrillerLight mood="balcony"/>
    <hemisphereLight args={['#bddaff','#6f5242',.64]}/>
    <Slab p={[0,-.09,-1.55]} d={[18,.18,12]} c="#445165"/>
    {Array.from({length:12},(_,i)=><Slab key={i} p={[i*.6-3.3,.001,-.9]} d={[.59,.17,.32]} c={i%2?'#edb234':'#1c242c'}/>)}
    {[-3,-1.15,.66,2.52].map((x,j)=><group key={x} position={[x,0,-5-j*.18]}>
      <Slab p={[0,2,0]} d={[1.68,5.4+j%2,.8]} c="#1e2e49"/>
      {Array.from({length:30},(_,i)=><Slab key={i} p={[(i%3-1)*.46,.33+Math.floor(i/3)*.48,.407]} d={[.25,.25,.01]}
       c={((i*7+j*3)%11)<3?'#ffcf82':'#334868'} lit/>)}
    </group>)}
    {[-1.09,1.09].map(x=><group key={x} position={[x,0,-1.3]}>
      <Slab p={[0,1.24,0]} d={[.36,2.48,.44]} c="#b6a589"/>
      <Slab p={[0,1.69,.236]} d={[.182,.44,.05]} c="#ffe89f" lit/>
      <pointLight position={[0,1.62,.48]} intensity={2.2} distance={2.4} color="#ffbd6a"/>
      {[.19,2.13,2.43].map(y=><Slab key={y} p={[0,y,0]} d={[.44,.09,.52]} c="#213345"/>)}
    </group>)}
    <Slab p={[0,2.32,-1.28]} d={[2.9,.43,.61]} c="#203849"/>
    <Lettering mode="gate" p={[0,2.32,-.966]} w={1.87} h={.36}/>
    <Slab p={[0,2.09,-1.21]} d={[1.61,.036,.15]} c="#ffde91" lit/>
    <Slab p={[0,1.15,-1.44]} d={[2.1,.07,.056]} c="#173047"/>
    {Array.from({length:17},(_,i)=><Slab key={i} p={[(i-8)*.134,.72,-1.44]} d={[.032,1.44,.035]} c="#101d29"/>)}
    {[-.82,.83].map(x=><group key={x} position={[x,.06,-.56]}>
      <mesh position={[0,.18,0]}><cylinderGeometry args={[.17,.113,.36,14]}/><meshStandardMaterial color="#b65b38"/></mesh>
      {Array.from({length:13},(_,i)=><group key={i} rotation={[0,i*2.4,0]} position={[0,.34,0]}>
        <mesh rotation={[.31+i*.067,0,0]} position={[0,.128,.09]} scale={[.065,.165+.085*(i%3),.038]}><sphereGeometry args={[1,8,8]}/><meshStandardMaterial color={i%2?'#469366':'#176855'}/></mesh>
      </group>)}
    </group>)}
    <DeliveryActor role="alibiRider" position={[.01,0,.06]} rotY={-10} face="friendly" armL="hold" propL="alibi_meal" propR="alibi_ear" blink={false}/>
  </>
}
const body=new RoundedBoxGeometry(.505,.923,.048,4,.042);
export const finaleCameras={
 lift:[[-.22,1.58,-.013],[-3.15,1.24,-.35],53],
 order:[[.14,1.27,1.63],[0,1.08,.33],48],
 alibi:[[-.18,1.36,3.13],[-.19,.97,-.36],44],
 challenge:[[.07,1.28,1.79],[-.56,1.01,-.41],42],
 answer:[[-.45,1.48,1.99],[.07,1.09,-.21],39],
 speaker:[[.14,1.27,1.63],[0,1.08,.33],48],
 gate:[[-.34,1.19,3.56],[0,1.04,-.23],42],
 rider:[[.26,1.25,1.96],[0,.96,.05],46],
 final_line:[[.19,1.32,2.82],[-.23,1.02,-.35],45],
};
export function Finale({view}){
  if(view==='lift')return <><NightThrillerLight/><CorridorSet liftOpen/>
    <DeliveryActor role="delivery" position={[-2.96,0,-.35]} rotY={74} face="calm" walk={1.2} propR="bag_light" blink={false}/></>;
  if(view==='gate'||view==='rider')return <Gate/>;
  const insert=view==='order'||view==='speaker',close=view==='answer',last=view==='final_line',challenge=view==='challenge';
  return <>
    <NightThrillerLight/><LivingRoomSet showPhoneHero={false}/>
    {insert?<group position={[0,1.08,.33]} rotation={[-.09,.08,-.035]}>
      <mesh geometry={body}><meshStandardMaterial color="#141820"/></mesh>
      <Lettering mode={view} p={[0,0,.026]} w={.45} h={.844}/>
    </group>:<>
      {!close&&<DeliveryActor role="vikram" position={[-.57,0,-.41]} rotY={last?39:26}
       face={last?'shock':'smug'} armL={challenge?'hip':'rest'} armR={last?'chest':'show'} propR={view==='alibi'?'order8841':null} blink={false}/>}
      {!challenge&&<DeliveryActor role="subinspector" position={[.11,0,-.245]} rotY={close?-8:-36}
       face={last?'smug':'serious'} armL="hip" armR={last?'show':'rest'} propR={close?'alibi_ear':last?'speaker8841':null} blink={false}/>}
    </>}
  </>
}
