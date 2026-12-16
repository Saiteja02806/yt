import React from 'react';
import {ShortcutSet} from './ShortcutSets';
import {GateActor,gateRoles} from './GateTrapCast';
import {HalfMoustachePerson} from './HalfMoustacheCast';
import {VillageShop,Ground2,VillageSky2,CoconutPalm} from './VillageMore';
import {LedgerProp} from './VillageCast';
import {WeddingLight,Wood} from './WeddingFinish';
import {BasketFather,OnPhone} from './ShortcutVoiceCast';

function Market({buyer=true,phone=false,urgent=false}){
  const minute=urgent?58:50;
  return <>
    <WeddingLight/><Ground2/><VillageSky2/>
    <VillageShop position={[0,0,-3.2]}/>
    <CoconutPalm position={[-2.2,0,-3.4]} h={4.5}/>
    {buyer&&<group position={[-.39,0,-.28]} name="Orchard buyer">
      {phone?<OnPhone buyer urgent={urgent}/>:<HalfMoustachePerson id="barber" state="full" face="doubt" rotY={18} headYaw={10}
        armL="hold" armR="finger" propL={<LedgerProp/>} motion={{}}/>}
    </group>}
    <group position={[.49,1.41,-.68]}>
      <Wood p={[0,-.69,-.046]} s={[.086,1.44,.085]} c="#673b22"/>
      <mesh><circleGeometry args={[.336,48]}/><meshBasicMaterial color="#442322"/></mesh>
      <mesh position={[0,0,.004]}><circleGeometry args={[.302,48]}/><meshBasicMaterial color="#fff4cf"/></mesh>
      {Array.from({length:12},(_,i)=><group key={i} rotation={[0,0,i*Math.PI/6]}>
        <Wood p={[0,.258,.012]} s={[.019,.052,.01]} c="#3e2423"/>
      </group>)}
      {[7+minute/60,minute/5].map((n,i)=><group key={n} rotation={[0,0,-n*Math.PI/6]}>
        <Wood p={[0,i?.11:.072,.027+i*.02]} s={[i?.025:.039,i?.23:.15,.018]} c={i?'#b12722':'#34171d'}/>
      </group>)}
    </group>
  </>;
}
export const beats=['rule','toll','plea','peg','blocked','map','buyer','offer','refusal','father','road','gate'] as const;
export type Beat=typeof beats[number] | 'market-empty'|'lastCall'|'agreement'|'threat'|'unroll'|'callFather'|'shock'|'punchline'|'harvest'|'phone'|'sign'|'crowd'|'dismiss';
export function StoryView({beat,recorded=false}:{beat:Beat,recorded?:boolean}){
  if(beat==='buyer'||beat==='market-empty'||beat==='lastCall')return <Market buyer={beat!=='market-empty'} phone={recorded} urgent={beat==='lastCall'}/>;
  const estate=!['toll','plea','road','crowd','dismiss'].includes(beat);
  const open=['peg','road','gate','harvest'].includes(beat);
  return <>
    <ShortcutSet estate={estate} blocked={!open} cart={beat!=='peg'} marked={estate} verge perPerson={recorded}/>
    <group position={[0,0,estate?3.3096:0]}>
      {beat==='rule'&&<>
        <group position={[-.54,0,-.42]}><GateActor role="landlord" props={false} face="furious" yaw={-27}/></group>
        <group position={[-1.62,0,.62]}><GateActor role="clever" props={false} yaw={50}/></group>
      </>}
      {beat==='dismiss'&&<group position={[-.43,0,.57]}>
        <HalfMoustachePerson id="landlord" state="full" face="talk_warn" armL="finger" armR="hips" rotY={-29} motion={{}}/>
      </group>}
      {beat==='crowd'&&<>
        <group position={[-1.45,0,1.13]}><GateActor role="farmer" yaw={46}/></group>
        <group position={[-.49,0,.62]}><GateActor role="landlord" yaw={32} face="warning"/></group>
        <group position={[.56,0,1.34]}><GateActor role="carpenter" yaw={-44} props={false}/></group>
        <group position={[1.53,0,1.69]}><GateActor role="clever" props={false} yaw={-31} face="idea"/></group>
      </>}
      {beat==='toll'&&<>
        <group position={[-.57,0,.49]}><GateActor role="landlord" yaw={-11}/></group>
        <group position={[-1.66,0,.75]}><GateActor role="farmer" yaw={49}/></group>
      </>}
      {beat==='plea'&&<>
        <group position={[-1.6,0,1.03]}>
          {recorded?<BasketFather plead/>:<HalfMoustachePerson id="elder" state="full" face="pleading" armL="pray" armR="pray" rotY={34}
            headYaw={8} motion={{leftHand:[-.038,.64,.29],rightHand:[.038,.64,.29],lean:.065}}/>}
        </group>
        <group position={[-.43,0,.57]}><GateActor role="landlord" yaw={-44} face="warning"/></group>
      </>}
      {beat==='peg'&&<group position={[-1.45,0,.17]}>
        <HalfMoustachePerson id="clever" face="resolve" armL="show" armR="rest" state="full" rotY={-32}
          headPitch={33} motion={{lean:.21,drop:.04}}/>
      </group>}
      {beat==='map'&&<group position={[-1.33,0,.89]}><GateActor role="clever" reveal yaw={21}/></group>}
      {beat==='offer'&&<group position={[-.71,0,-.43]}>
        <HalfMoustachePerson id="landlord" face="worried" state="full" armL="palms" armR="show" rotY={-13}
          propR={gateRoles.landlord.propR} motion={{rightHand:[.34,.96,.42]}}/>
      </group>}
      {beat==='refusal'&&<group position={[-1.24,0,.81]}>
        <HalfMoustachePerson id="clever" state="full" face="resolve" rotY={24}
          armL="hips" armR="finger" motion={{}}/>
      </group>}
      {(beat==='phone'||beat==='agreement')&&<group position={[-.78,0,-.55]}><OnPhone urgent={beat==='agreement'}/></group>}
      {beat==='threat'&&<group position={[-.72,0,-.39]}>
        <HalfMoustachePerson id="landlord" state="full" face="furious" armL="up" armR="show" rotY={-5} motion={{lean:.06,leftHand:[-.29,.797,.46],rightHand:[.31,.797,.41]}}/>
      </group>}
      {beat==='unroll'&&<group position={[-1.38,0,.86]}>
        <HalfMoustachePerson id="clever" state="full" face="talk" armL="hold" armR="up" propL={gateRoles.clever.propL} rotY={24} motion={{}}/>
      </group>}
      {beat==='callFather'&&<group position={[-.84,0,.84]}>
        <HalfMoustachePerson id="clever" state="full" face="talk" armL="face" armR="rest" rotY={-38} motion={{}}/>
      </group>}
      {beat==='shock'&&<group position={[-.75,0,-.44]}><GateActor role="landlord" yaw={-23} face="shock" props={false}/></group>}
      {(beat==='father'||beat==='punchline')&&<>
        <group position={[-1.34,0,1.04]}>{recorded?<BasketFather/>:<GateActor role="elder" face="wit_smirk" yaw={14}/>}</group>
        {beat==='father'&&<group position={[-.31,0,.75]}><GateActor role="clever" props={false} face="pleased" yaw={-22}/></group>}
      </>}
      {beat==='road'&&<group position={[-1.67,0,.45]}><GateActor role="farmer" face="pleased" yaw={34}/></group>}
      {beat==='gate'&&<group position={[-1.78,0,.55]}><GateActor role="carpenter" yaw={28} face="pleased"/></group>}
    </group>
  </>;
}
