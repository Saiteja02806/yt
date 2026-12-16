import React,{useMemo} from 'react';
import * as T from 'three';
import {Location} from './HalfMoustache';
import {Wood,WeddingLight} from './WeddingFinish';
import {PaddyField,Bush,rnd,Hills,GrassTufts} from './VillageSets';
import {CoconutPalm,PaintedHouse,Fence,Ground2,VillageSky2,NeemTree} from './VillageMore';
import {Bullock} from './ShortcutBullocks';
import {GateActor,Peg} from './GateTrapCast';

const range=(n:number)=>Array.from({length:n},(_,i)=>i);
const timber='#884328',dark='#542624',gold='#ffbb43',jade='#15625c';
function Sign({estate,perPerson}){
  const map=useMemo(()=>{
    const canvas=document.createElement('canvas');
    canvas.width=1200; canvas.height=540;
    const c=canvas.getContext('2d')!;
    c.fillStyle=estate?'#901e26':'#124540'; c.fillRect(0,0,1200,540);
    c.strokeStyle='#ffcb68';c.lineWidth=9;c.strokeRect(20,20,1160,500);
    c.fillStyle='#ffcb68'; c.fillRect(70,267,1060,5);
    const prices=estate?[[perPerson?'మనిషికి':'అడుగుకి','₹1,000'],['బండికి','₹1,00,000']]:[['మనిషికి','₹100'],['బండికి','₹500']];
    prices.forEach(([label,sum],i)=>{
      c.fillStyle='#fff4d7';c.font='bold 117px "Nirmala UI"';c.textAlign='left';
      c.fillText(label,66,178+i*238,430);
      c.fillStyle='#ffdb67';c.font='bold 148px "Nirmala UI"';c.textAlign='right';
      c.fillText(sum,1134,189+i*238,617);
    });
    const t=new T.CanvasTexture(canvas); t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t;
  },[estate,perPerson]);
  React.useEffect(()=>()=>map.dispose(),[map]);
  return <group position={[1.17,0,0]}>
    <Wood p={[0,1,0]} s={[.16,2,.15]} c={timber}/>
    <Wood p={[0,1.46,0]} s={[2.08,.99,.18]} c={dark}/>
    {[0,Math.PI].map(a=><group key={a} rotation={[0,a,0]}>
      <mesh position={[0,1.46,.094]}><planeGeometry args={[1.98,.89]}/><meshBasicMaterial map={map}/></mesh>
    </group>)}
  </group>;
}
function Barrier({estate,perPerson}){
  return <group>
    {[-2.22,-.1,2.22].map(x=><group key={x} position={[x,0,0]}>
      <Wood p={[0,.51,0]} s={[.15,1.02,.17]} c={dark}/>
      <Wood p={[0,.97,0]} s={[.17,.055,.19]} c={gold}/>
    </group>)}
    {[.32,.78].map(y=><Wood key={y} p={[0,y,.114]} s={[4.66,.15,.09]} c={timber}/>)}
    {[-1,1].map(s=><Wood key={s} p={[1.1*s,.55,.052]} s={[2.13,.105,.048]} r={[0,0,s*.217]} c="#ac6434"/>)}
    {[-2.22,-.1,2.22].flatMap(x=>[.32,.78].map(y=><mesh key={x+'-'+y} position={[x,y,.165]}><sphereGeometry args={[.028,10,8]}/><meshStandardMaterial color={gold}/></mesh>))}
    <Sign estate={estate} perPerson={perPerson}/>
  </group>;
}
function Cart({mango=true}){
  return <group scale={.79}>
    <Wood p={[0,.75,0]} s={[2,.1,1.3]} c="#9a6c3e"/>
    <Wood p={[0,.658,0]} s={[.127,.128,1.59]} c={dark}/>
    <Wood p={[1.84,1.094,0]} s={[2.04,.094,.096]} r={[0,0,.315]} c={timber}/>
    <Wood p={[2.79,1.402,0]} s={[.134,.112,2.05]} c={timber}/>
    {[-1,1].map(s=><group key={s}>
      <group position={[0,.66,.75*s]}>
        <mesh castShadow><torusGeometry args={[.601,.059,12,48]}/><meshStandardMaterial color={dark}/></mesh>
        <mesh><torusGeometry args={[.559,.027,10,48]}/><meshStandardMaterial color="#bf803e"/></mesh>
        {range(8).map(i=><Wood key={i} p={[0,0,0]} s={[1.16,.042,.045]} r={[0,0,i*Math.PI/8]} c="#96552a"/>)}
      </group>
      {[.898,1.096].map(y=><Wood key={y} p={[0,y,.62*s]} s={[2,.194,.055]} c="#b37943"/>)}
      <group position={[2.13,0,s*.59]}><Bullock side={s}/></group>
      {[.19,.25,.91,.97].map(z=><mesh key={z} position={[2.79,1.402,s*z]}>
        <torusGeometry args={[.084,.02,9,24]}/><meshStandardMaterial color={z>.94||z<.2?gold:'#ac2422'}/>
      </mesh>)}
      <Wood p={[.98*s,1,0]} s={[.07,.39,1.26]} c={timber}/>
      <Wood p={[0,1.2,.62*s]} s={[2.08,.065,.085]} c={dark}/>
      <mesh position={[0,.66,.81*s]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[.13,.13,.129,20]}/><meshStandardMaterial color={dark}/></mesh>
    </group>)}
    {mango ? range(3).map(k=>range((9-k)*(5-k)).map(i=>
      <mesh key={k+'-'+i} position={[(i%(9-k)-(8-k)/2)*.209,1.146+k*.154+.027*rnd(i), (Math.floor(i/(9-k))-(4-k)/2)*.222]} rotation={[.26,i,.4]} scale={[.104,.136,.108]} castShadow>
        <sphereGeometry args={[1,12,10]}/><meshStandardMaterial color={['#ffb415','#ff8913','#f1bd1c','#bebe2a'][(i+3*k)%4]}/>
      </mesh>)) : range(6).map(i=><group key={i} position={[(i%3-1)*.59,1.25,i<3?-.3:.3]}>
        <mesh scale={[.31,.466,.31]} castShadow><sphereGeometry args={[1,18,14]}/><meshStandardMaterial color="#c79452"/></mesh>
        <mesh position={[0,.445,0]}><cylinderGeometry args={[.124,.059,.18,12]}/><meshStandardMaterial color="#e8bd80"/></mesh>
      </group>)}
  </group>;
}
function Entrance(){
  return <group position={[0,0,2.7]}>
    {[-1,1].map(s=><group key={s} position={[2.34*s,0,0]}>
      <Wood p={[s*2.65,.723,0]} s={[5.3,1.446,.31]} c="#d98951"/>
      <Wood p={[s*2.65,1.46,0]} s={[5.3,.135,.42]} c={dark}/>
      <Wood p={[0,1.21,0]} s={[.49,2.42,.49]} c="#f3b566"/>
      {[.15,2.15,2.37].map(y=><Wood key={y} p={[0,y,0]} s={[.64,.144,.64]} c={jade}/>)}
      <mesh position={[0,2.58,0]} castShadow><sphereGeometry args={[.17,24,16]}/><meshStandardMaterial color={gold}/></mesh>
      <group rotation={[0,-s*1.46,0]}>
        {range(8).map(i=><Wood key={i} p={[s*(-.14-.25*i),.943,0]} s={[.241,1.75,.09]} c={jade}/>)}
        {[.25,1.61].map(y=><Wood key={y} p={[-s,y,.058]} s={[2,.09,.04]} c={gold}/>)}
      </group>
    </group>)}
  </group>;
}
function Fields({cart}){
  return <>
    <VillageSky2/><Ground2/><Hills/>
    {[-1,1].map(s=><group key={s}>
      <PaddyField position={[s*6.15,0,-2.9]} size={[6,12]} rows={48} cols={24} seed={12+s}/>
      <Fence from={[2.36*s,0]} to={[8*s,0]} n={14}/>
      <CoconutPalm position={[s*3.9,0,-2.5]} seed={12+s} h={4.7+s*.6}/>
      <NeemTree position={[s*4.9,0,-4.2]} seed={13+s} s={.93}/>
      <PaintedHouse position={[s*3.8,0,-12]} wall={s>0?'#de9055':'#58a2a1'} rotY={-.31*s}/>
    </group>)}
    {cart&&<group position={[-1.37,0,-3.7]} rotation={[0,-1.16,0]}><Cart mango={false}/></group>}
  </>;
}
function MorningSky(){
  const sky=useMemo(()=>{
    const sheet=document.createElement('canvas');
    sheet.width=3072;sheet.height=2048;
    const ctx=sheet.getContext('2d')!;
    const gradient=ctx.createLinearGradient(0,0,0,1660);
    gradient.addColorStop(0,'#3789d2');gradient.addColorStop(.64,'#80c6f0');gradient.addColorStop(1,'#ffebbb');
    ctx.fillStyle=gradient;ctx.fillRect(0,0,3072,2048);
    for(const [x,y,s] of [[915,1028,1.1],[1240,812,.82],[1760,1080,.72],[2040,836,1.12],[1510,1250,.6],[1580,580,.57],[2300,1190,1]]){
      ctx.save();ctx.translate(x,y);ctx.scale(s,s);
      ctx.fillStyle='#fff8ee';
      ctx.beginPath();ctx.moveTo(-214,0);
      ctx.quadraticCurveTo(-188,-43,-128,-38);
      ctx.bezierCurveTo(-110,-94,-58,-87,-42,-77);
      ctx.bezierCurveTo(12,-192,117,-125,116,-57);
      ctx.quadraticCurveTo(189,-65,219,0);ctx.closePath();ctx.fill();
      ctx.fillStyle='#e3f2fa';ctx.beginPath();ctx.ellipse(1,0,217,12,0,0,Math.PI*2);ctx.fill();
      ctx.restore();
    }
    const t=new T.CanvasTexture(sheet);t.colorSpace=T.SRGBColorSpace;return t;
  },[]);
  React.useEffect(()=>()=>sky.dispose(),[sky]);
  return <mesh position={[0,18,-35]}><planeGeometry args={[90,60]}/><meshBasicMaterial map={sky} fog={false}/></mesh>;
}
function Verge({estate}){
  return <group>
    {[-1,1].map(s=><group key={s}>
      <GrassTufts n={265} seed={14+s} area={s<0?[-3.6,-2.32,-.1,4]:[2.32,3.6,-.1,4]}/>
      <CoconutPalm position={[s*3.46,0,estate?-4.65:-7.21]} h={5.55+s*.43} seed={6+s}/>
      {!estate&&<NeemTree position={[s*6.2,0,-7.32]} seed={19+s} s={.91}/>}
      {range(30).map(i=><group key={i} position={[s*(2.36+.6*rnd(i)),0,.12+3.24*rnd(i+4)]}>
        <mesh position={[0,.134,0]}><cylinderGeometry args={[.006,.008,.269,5]}/><meshStandardMaterial color="#678738"/></mesh>
        <mesh position={[0,.27,0]}><icosahedronGeometry args={[.04+.019*rnd(i+3),1]}/><meshStandardMaterial color={i%3?'#ffb30b':'#ff6526'}/></mesh>
      </group>)}
      {range(52).map(i=><mesh key={'stone'+i} position={[s*(1.5+.78*rnd(2*i)),.006,4*rnd(i+7)]} scale={[.02+.054*rnd(i),.012,.024]} rotation={[0,i,0]}>
        <icosahedronGeometry args={[1,0]}/><meshStandardMaterial color={i%3?'#c8935a':'#f3c383'}/>
      </mesh>)}
    </group>)}
  </group>;
}
export function ShortcutSet({estate=false,blocked=true,cast=false,marked=estate,cart=true,verge=false,perPerson=false}){
  return <group name={estate?'Mansion gate':'Market shortcut'}>
    <WeddingLight/>
    {verge&&<MorningSky/>}
    {estate&&<Location name="estate"/>}
    {estate?<><Entrance/>{cart&&<group position={[-1.28,0,.24]} rotation={[0,-.38,0]}><Cart/></group>}</>:<Fields cart={cart}/>}
    <group position={[0,0,estate?3.3096:0]}>
      {verge&&<Verge estate={estate}/>}
      {blocked&&<Barrier estate={estate} perPerson={perPerson}/>}
      {marked&&<group name="Marker" position={[-2.02,.244,.21]}><Peg/></group>}
      {[-1,1].map(s=><Bush key={s} position={[s*3.13,0,.68]} s={.79} seed={9+s}/>)}
      {cast&&(estate?<>
        <group position={[-.73,0,-.51]}><GateActor role="landlord" face="shock" props={false} yaw={25}/></group>
        <group position={[-1.64,0,.84]}><GateActor role="clever" reveal yaw={26}/></group>
        <group position={[2.32,0,1.03]}><GateActor role="carpenter" yaw={-36}/></group>
      </>:<>
        <group position={[-.61,0,.52]}><GateActor role="landlord" yaw={-26}/></group>
        <group position={[-1.93,0,1.12]}><GateActor role="elder" yaw={52}/></group>
        <group position={[2.27,0,1.13]}><GateActor role="farmer" yaw={-42}/></group>
      </>)}
    </group>
  </group>;
}
