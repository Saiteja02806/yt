import React from 'react';
import * as T from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {HalfMoustachePerson,HM_CAST} from './HalfMoustacheCast';
import {LedgerProp} from './VillageCast';

const red='#ce1926',trim='#ffe3a6',ink='#381b21';
const box=new RoundedBoxGeometry(.085,.179,.024,4,.011);
function Mobile(){
  return <group rotation={[0,1.08,-.16]} position={[0,.058,0]}>
    <mesh geometry={box} castShadow><meshStandardMaterial color="#202336"/></mesh>
    <mesh position={[0,0,.013]}><planeGeometry args={[.071,.149]}/><meshBasicMaterial color="#366472"/></mesh>
    <mesh position={[-.021,.06,-.014]}><circleGeometry args={[.012,18]}/><meshBasicMaterial color="#7aa3ab" side={T.DoubleSide}/></mesh>
  </group>;
}
export function OnPhone({buyer=false,urgent=false}){
  return <HalfMoustachePerson id={buyer?'barber':'landlord'} state="full"
    face={buyer?(urgent?'talk_warn':'talk'):(urgent?'talk_plead':'worried')}
    rotY={buyer?-16:-27} headRoll={-5} armL={buyer?'hold':'palms'} armR="hold"
    propL={buyer?<LedgerProp/>:undefined} propR={<Mobile/>}
    motion={{rightHand:[buyer?.256:.271,buyer?.986:.972,.049]}}/>;
}
function Basket(){
  return <group name="Woven market basket">
    <mesh position={[0,.108,0]} castShadow>
      <cylinderGeometry args={[.33,.182,.216,48]}/><meshStandardMaterial color="#ac6129"/>
    </mesh>
    {Array.from({length:10},(_,i)=><mesh key={i} rotation={[Math.PI/2,0,0]} position={[0,.012+i*.0214,0]}>
      <torusGeometry args={[.191+i*.0147,.0128,8,56]}/><meshStandardMaterial color={i%3?'#df9b46':'#bb6b26'}/>
    </mesh>)}
    {Array.from({length:28},(_,i)=><group key={i} rotation={[0,i*Math.PI/14,0]}>
      <mesh position={[0,.108,.263]} rotation={[.601,0,0]}>
        <cylinderGeometry args={[.007,.006,.263,6]}/><meshStandardMaterial color="#88451f"/>
      </mesh>
    </group>)}
    {[0,.218].map(y=><mesh key={y} rotation={[Math.PI/2,0,0]} position={[0,y,0]}>
      <torusGeometry args={[y?.33:.181,.018,10,64]}/><meshStandardMaterial color="#713719"/>
    </mesh>)}
    {Array.from({length:8},(_,i)=><mesh key={i} position={[.195*Math.cos(i*.785),.213,.195*Math.sin(i*.785)]} scale={[.082,.067,.078]} castShadow>
      <sphereGeometry args={[1,16,12]}/><meshStandardMaterial color={i%2?'#89a03a':'#db5720'}/>
    </mesh>)}
    <mesh position={[0,.247,0]} scale={[.139,.089,.135]}><sphereGeometry args={[1,18,14]}/><meshStandardMaterial color="#8cb347"/></mesh>
  </group>;
}
const cloth=new RoundedBoxGeometry(.128,.414,.049,4,.018);
function Towel(){
  return <group position={[-.136,.888,0]} name="Red shoulder towel">
    <mesh scale={[.076,.074,.198]}><sphereGeometry args={[1,24,16]}/><meshStandardMaterial color={red}/></mesh>
    {[-1,1].map(s=><group key={s} position={[0,-.158,s*.163]} rotation={[-s*.107,0,0]}>
      <mesh geometry={cloth} castShadow><meshStandardMaterial color={red}/></mesh>
      {[-.175,-.153].map(y=><mesh key={y} position={[0,y,0]}><boxGeometry args={[.127,.009,.052]}/><meshStandardMaterial color={trim}/></mesh>)}
      {Array.from({length:8},(_,i)=><mesh key={i} position={[(i-3.5)*.015,-.213,0]}>
        <cylinderGeometry args={[.004,.006,.03,6]}/><meshStandardMaterial color={i%2?red:trim}/>
      </mesh>)}
    </group>)}
  </group>;
}
export function BasketFather({plead=false}){
  const cfg=HM_CAST.elder;
  const torso=cfg.legH-.085*cfg.robeH+.008;
  const crown=cfg.robeH+cfg.headD*(.42+.61);
  return <group name="Father" rotation={[0,T.MathUtils.degToRad(plead?34:14),0]}>
    <HalfMoustachePerson id="elder" state="full" face={plead?'pleading':'wit_smirk'}
      armL={plead?'pray':'show'} armR={plead?'pray':'hips'} headYaw={plead?8:0}
      motion={plead?{leftHand:[-.038,.64,.29],rightHand:[.038,.64,.29]}:{}}/>
    <group position={[0,torso,0]}>
      <Towel/>
      <group position={[0,crown-.014,.011]}>
        <mesh rotation={[Math.PI/2,0,0]}><torusGeometry args={[.142,.036,12,40]}/><meshStandardMaterial color={ink}/></mesh>
        <Basket/>
      </group>
    </group>
  </group>;
}
