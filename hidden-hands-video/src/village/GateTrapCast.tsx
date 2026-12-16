import React from 'react';
import {CanvasTexture,SRGBColorSpace,BackSide} from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {HalfMoustachePerson, HM_CAST} from './HalfMoustacheCast';

const brass = '#eda831', wood = '#984822', ink = '#44251c';
function Rod({y=0,r,h,c}:{y?:number,r:number,h:number,c:string}) {
  return <mesh position={[0,y,0]} castShadow>
    <cylinderGeometry args={[r,r,h,24]}/><meshStandardMaterial color={c}/>
  </mesh>;
}
function Band({y,r,c=brass}:{y:number,r:number,c?:string}) {
  return <Rod y={y} r={r} h={.018} c={c}/>;
}
const tooth = new RoundedBoxGeometry(.054,.031,.026,2,.004);
const mallet = new RoundedBoxGeometry(.212,.092,.099,3,.016);
function WellKey(){
  return <group rotation={[0,0,-.22]}>
    <mesh position={[0,.09,0]}><torusGeometry args={[.046,.014,12,36]}/><meshStandardMaterial color={brass}/></mesh>
    <Rod y={-.058} r={.014} h={.207} c={brass}/>
    <Band y={-.074} r={.022}/>
    {[-.11,-.152].map(y=><mesh key={y} geometry={tooth} position={[.023,y,0]}><meshStandardMaterial color={brass}/></mesh>)}
  </group>;
}
export function Peg(){
  return <group rotation={[0,0,-.14]}>
    <Rod r={.034} h={.415} c="#ffcd07"/>
    <Band y={.16} r={.035} c={ink}/><Band y={.194} r={.036} c="#ffe66b"/>
    <mesh position={[0,-.25,0]} rotation={[Math.PI,0,0]}><coneGeometry args={[.034,.09,16]}/><meshStandardMaterial color="#d78a43"/></mesh>
  </group>;
}
function Deed(){
  return <group rotation={[.18,0,.36]}>
    <Rod h={.33} r={.041} c="#ffedbf"/>
    {[-1,1].map(s=><group key={s}>
      <Band y={s*.084} r={.043} c="#ad3123"/>
      <mesh position={[0,s*.166,0]} rotation={[Math.PI/2,0,0]}><torusGeometry args={[.026,.004,8,24]}/><meshBasicMaterial color="#ad7742"/></mesh>
    </group>)}
  </group>;
}
function Mallet(){
  return <group rotation={[0,.28,-.24]}>
    <Rod r={.021} h={.355} c={wood}/><Band y={-.156} r={.025} c={ink}/>
    <mesh geometry={mallet} position={[0,.175,0]}><meshStandardMaterial color="#bc713c"/></mesh>
    {[-.074,.074].map(x=><group key={x} position={[x,.175,0]} rotation={[0,0,Math.PI/2]}><Rod r={.066} h={.019} c={ink}/></group>)}
  </group>;
}
function Pail(){
  return <group rotation={[0,-.22,0]}>
    <mesh position={[0,-.145,0]}><torusGeometry args={[.144,.009,10,40,Math.PI]}/><meshStandardMaterial color={ink}/></mesh>
    <mesh position={[0,-.247,0]}><cylinderGeometry args={[.145,.108,.218,32,1,true]}/><meshStandardMaterial side={2} color="#668697"/></mesh>
    <Rod y={-.35} r={.11} h={.014} c="#394b58"/>
    <Band y={-.145} r={.151} c="#b3c9ca"/><Band y={-.33} r={.116} c="#364455"/>
  </group>;
}
function Cane(){
  const {legH,robeH}=HM_CAST.elder;
  const grip=legH + .008 + robeH * (.60 - .085);
  return <group>
    <Rod y={(.034-grip)/2} r={.019} h={grip+.034} c={wood}/>
    <Band y={.009-grip} r={.022} c={ink}/><Band y={-.071} r={.022}/>
    <mesh position={[0,.056,0]}><sphereGeometry args={[.039,24,16]}/><meshStandardMaterial color={brass}/></mesh>
  </group>;
}
function Purse(){
  return <group rotation={[0,0,.12]}>
    <mesh position={[0,-.135,0]} scale={[.119,.122,.098]} castShadow><sphereGeometry args={[1,28,20]}/><meshStandardMaterial color="#9f1631"/></mesh>
    <Rod y={-.028} r={.045} h={.108} c="#71112a"/><Band y={-.049} r={.055}/>
    {[-1,1].map(s=><mesh key={s} position={[s*.049,-.068,.043]} rotation={[0,0,s*.72]}><torusGeometry args={[.035,.007,8,24]}/><meshStandardMaterial color={brass}/></mesh>)}
    <group position={[0,-.148,.094]} rotation={[Math.PI/2,0,0]}><Rod r={.05} h={.014} c={brass}/><Rod r={.037} h={.017} c="#ffdf65"/></group>
  </group>;
}
function Rope(){
  return <group position={[0,-.12,0]} rotation={[0,-.3,0]}>
    {[-2,-1,0,1,2].map(i=><mesh key={i} position={[0,0,i*.017]} scale={[.72,1,1]}><torusGeometry args={[.119,.01,8,32]}/><meshStandardMaterial color={i%2?'#bd762c':'#e6a64e'}/></mesh>)}
  </group>;
}
export const wellRoles = {
  landlord: {face:'smug',armL:'hips',armR:'up',propR:<WellKey/>,headRoll:-5},
  clever: {face:'wit_smirk',armL:'hold',armR:'show',propL:<Deed/>,propR:<Peg/>,headRoll:5},
  carpenter: {face:'warning',armL:'hips',armR:'hold',propR:<Mallet/>,headRoll:3},
  farmer: {face:'pleading',armL:'palms',armR:'show',propR:<Pail/>,headRoll:-6},
  elder: {face:'doubt',armL:'belly',armR:'hold',propR:<Cane/>,headRoll:4},
};
export const gateRoles = {
  ...wellRoles,
  landlord:{...wellRoles.landlord,propR:<Purse/>},
  elder:{...wellRoles.elder,face:'pleading',armL:'palms'},
  farmer:{...wellRoles.farmer,face:'worried',propR:<Rope/>},
};
export type GateRole = keyof typeof gateRoles;
function SurveyMap(){
  const map=React.useMemo(()=>{
    const sheet=document.createElement('canvas');
    sheet.width=600;sheet.height=410;
    const ctx=sheet.getContext('2d')!;
    ctx.fillStyle='#ffedbc';ctx.fillRect(0,0,600,410);
    ctx.strokeStyle='#815131';ctx.lineWidth=7;ctx.strokeRect(11,11,578,388);
    ctx.fillStyle='#98b769';ctx.fillRect(34,36,128,338);ctx.fillRect(443,36,122,338);
    ctx.fillStyle='#d89658';ctx.fillRect(181,38,245,157);
    ctx.strokeRect(181,38,245,157);ctx.strokeRect(266,150,78,45);
    ctx.fillStyle='#bf2422';ctx.fillRect(163,205,280,46);
    ctx.fillStyle='#432821';ctx.font='bold 88px Arial';ctx.fillText('2 ft',224,347);
    const t=new CanvasTexture(sheet);t.colorSpace=SRGBColorSpace;return t;
  },[]);
  React.useEffect(()=>()=>map.dispose(),[map]);
  return <group rotation={[-.16,-.42,-.05]}>
    <mesh position={[.249,.008,0]} castShadow>
      <planeGeometry args={[.53,.363]}/><meshBasicMaterial map={map}/>
    </mesh>
    <mesh position={[.249,.008,-.001]}>
      <planeGeometry args={[.53,.363]}/><meshBasicMaterial color="#ffedbc" side={BackSide}/>
    </mesh>
  </group>;
}
export function GateActor({role,yaw=0,props=true,face,headYaw=0,reveal=false}:{
  role:GateRole,yaw?:number,props?:boolean,face?:string,headYaw?:number,reveal?:boolean
}){
  const pose = gateRoles[role];
  const showMap=props && reveal && role==='clever';
  return <group name={'GateTrap-'+role}>
    <HalfMoustachePerson {...pose} id={role} state="full" rotY={yaw}
      headYaw={headYaw} face={face ?? pose.face}
      propL={!showMap && props && 'propL' in pose ? pose.propL : undefined}
      propR={showMap?<SurveyMap/>:props ? pose.propR : undefined}
      motion={{leftFoot:[-.012,0,-.024],rightFoot:[.018,0,.04]}}/>
  </group>;
}
