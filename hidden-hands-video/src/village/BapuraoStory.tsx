import {WaterSurface} from './BapuraoDetails';
import React,{useLayoutEffect} from 'react';
import {useThree} from '@react-three/fiber';
import {BapuraoWorld} from './BapuraoSets';
import {BapuraoActor} from './BapuraoCast';

export const cues=[
  [0,'మూడు బావులు ఎండిపోయాయి.'],[2,'బోరులోనూ నీళ్లు లేవు.'],
  [3.7,'సరిగ్గా అక్కడే బాపూరావు'],[5.3,'మరో బావి తవ్వడం మొదలుపెట్టాడు.'],
  [7.2,'ఎందుకో తెలుసా?'],[8.6,'మహారాష్ట్రలో ఓ రోజు…'],
  [10,'ఆయన భార్య సంగీత'],[11.4,'నీళ్ల కోసం ఓ బావి దగ్గరికి వెళ్లింది.'],
  [13.5,'ఆ బావి యజమాని'],[14.8,'ఆమెను నీళ్లు తోడుకోనివ్వలేదు.'],
  [17,'తాము దళితులం కాబట్టే అలా'],[19,'చేశాడని బాపూరావు భావించాడు.'],
  [21,'ఇక నీళ్ల కోసం ఎవరి అనుమతీ'],[23,'అడగకూడదనుకున్నాడు.'],
  [24.5,'అప్పటిదాకా ఆయన ఒక్క బావి కూడా'],[26.5,'తవ్వలేదు.'],
  [27.5,'ఊళ్లో కొందరు నవ్వారు.'],[29.3,'ఆఖరికి సంగీత కూడా!'],
  [31,'రోజూ కూలి పనికి వెళ్లే ముందు'],[32.7,'నాలుగు గంటలు…'],
  [34,'ఇంటికొచ్చాక మరో రెండు గంటలు…'],[36.5,'ఒక్కడే తవ్వాడు.'],
  [38,'నలభై రోజులకి…'],[39.6,'నీళ్లు పడ్డాయి!'],
  [41.6,'ఆ రోజు సంగీత ఒక్క బిందె'],[43.1,'నీళ్ల కోసం వెళ్లింది.'],
  [44.4,'కానీ బాపూరావు తవ్విన బావి…'],[46.4,'వాళ్ల వాడంతటికీ నీళ్లిచ్చింది.'],
];
const ease=x=>{const a=Math.min(1,Math.max(0,x));return a*a*(3-2*a)};
const blend=(from,to,u)=>({from,to,u});
function Lens({from,to,fov=40}) {
  const camera=useThree(s=>s.camera);
  useLayoutEffect(()=>{
    camera.position.set(...from);camera.lookAt(...to);
    camera.userData.focus=Math.hypot(...from.map((v,i)=>v-to[i]));camera.fov=fov;camera.near=.022;camera.far=400;camera.updateProjectionMatrix();
  });
  return null;
}
function Digging({t}) {
  const phase=t*.84+.047*Math.sin(4.2*t);
  const cycle=phase%1;
  const down=ease((cycle-.135)/.245)-ease((cycle-.55)/.45);
  const load=Math.sin(Math.PI*ease(cycle/.22));
  const brace=ease((cycle-.08)/.27)-ease((cycle-.56)/.43);
  const hit=Math.max(0,cycle-.38);
  const settle=Math.sin(Math.PI*ease(hit/.19));
  const recoil=Math.sin(Math.PI*ease(hit/.48));
  return <>
    <BapuraoActor role="bapurao" x={-.15} yaw={22} seconds={t}
      acting={{face:settle>.82?'blink':'warning',headPitch:12+brace*9-6*load+4*settle,headRoll:4*load-5*recoil,headYaw:10+brace*11+4*Math.sin(3*t),motion:{
        lean:.04+.271*down-.065*load+.02*settle,drop:.018+.061*down+.012*settle,sway:.06*load-.028*brace,
        leftFoot:[-.045,0,-.095],rightFoot:[.038,0,.085],
        armR:{...blend('up','hold',down),off:[.035*load,.06*load,.055*recoil]},armL:blend('rest','reach',.18+.76*brace)},
        propR:<group rotation={[-.94+.45*down-.12*load-.12*recoil,.13*load,.46-.54*down]}>
          <mesh position={[0,-.124,0]} castShadow><cylinderGeometry args={[.018,.023,.44,10]}/><meshToonMaterial color="#874722"/></mesh>
          <mesh position={[0,-.39,0]} rotation={[.35,0,0]} castShadow><boxGeometry args={[.195,.17,.041]}/><meshToonMaterial color="#889399"/></mesh>
        </group>}}/>
    {hit>0 && hit<.45 && Array.from({length:21},(_,i)=>
      <mesh key={i} position={[.36+(.06+hit*1.11)*Math.sin(i*2.7),.022+hit*(1.14+(i%7)*.21-3.6*hit),.48+hit*Math.cos(i*2.7)]}
        rotation={[hit*10,i,hit*6]} scale={(.024+.008*(i%4))*(1-hit/.45)}><icosahedronGeometry/><meshToonMaterial color={i%2?'#783b28':'#bf8044'}/></mesh>)}
  </>;
}
// Beginning of each recorded clause in seconds, then the source pose range.
// Keep reveal cuts independent from the old silent preview's ordering.
const narrationCuts=[
  [0,3.7,7.19],             // beginning the well
  [3.62,7.2,8.59],
  [5.36,27.5,29.34],       // neighbors first
  [7.25,29.36,30.99],      // his wife joins in
  [9.06,8.6,13.49],
  [13.5,13.5,15.74],
  [15.89,15.75,16.99],
  [16.93,17,18.09],
  [18.14,18.1,19.24],
  [19.28,19.25,20.99],
  [21.38,21,24.49],
  [25.66,3.7,6.55],
  [28.53,0,1.99],
  [31.42,2,3.69],
  [33.39,24.5,27.49],
  [37.15,33.8,35.24],
  [38.38,31,33.79],
  [40.10,35.25,37.99],
  [42.13,31,33.79],
  [44.42,38,39.59],
  [47.55,39.6,40.959],
  [48.55,40.96,41.59],
  [49.08,41.6,44.39],
  [52.81,44.4,45.49],
  [53.84,45.5,48.99],
  [58.75,49,49],
];
export function poseTime(seconds:number) {
  const i=narrationCuts.findIndex(row=>row[0]>seconds)-1;
  if(i<0)return 48.99;
  const [start,a,b]=narrationCuts[i];
  return a+(b-a)*(seconds-start)/(narrationCuts[i+1][0]-start);
}
export function Story({t,voiceTime=-1}) {
  const u=(start,length)=>ease((t-start)/length);
  const A=(role,x,z,yaw,face,acting={},full=false)=><BapuraoActor key={role} role={role} x={x} z={z} yaw={yaw} seconds={t}
    full={full} acting={{headPitch:2*Math.sin(3*t),headRoll:1.4*Math.sin(t*2+x),...acting,motion:{sway:.025*Math.cos(2.8*t+x*3),lean:.018*Math.sin(t*3+x),drop:.006*(1+Math.sin(3*t+x)),...acting.motion},face:!['pleased','laugh','shock'].includes(face)&&(t+x*2+1)%3.7<.105?'blink':face}}/>;
  const scene=(set,from,to,fov,children=null)=><><Lens from={from} to={to} fov={fov}/><BapuraoWorld set={set} t={t}/>{children}</>;
  if(voiceTime>=7.25&&voiceTime<9.06){
    const b=voiceTime-7.25;
    return scene('Home',[.12+.17*b,1.24,2.4-.29*b],[.4,1.02,0],35,
      A('sangita',.4,0,-18,b<.24?'royal':'laugh',{headYaw:13*ease(b*2),headPitch:4-11*ease(b*2)+4*Math.sin(11*b),motion:{drop:.024*Math.abs(Math.sin(b*9)),armL:blend('rest','belly',ease(b*2))}}));
  }
  if(voiceTime>=25.66&&voiceTime<28.53){
    const a=voiceTime-25.66;
    return scene('Mark',[2.26-a*.35,.85,3.63+.22*a],[.1,.68,.11],37,<Digging t={a}/>);
  }
  if(voiceTime>=42.13&&voiceTime<44.42){
    const a=voiceTime-42.13;
    return scene('Inside',[.9-a*.32,-1.31,1.87],[0,-2.32,0],47,<group position={[0,-3,-.28]}><Digging t={a}/></group>);
  }
  if(voiceTime>=44.42&&voiceTime<47.55){
    const a=voiceTime-44.42;
    if(a<1.89)return scene('Inside',[.49,-1.9,1.89-.21*a],[0,-1.96,-.08],38,
      <group position={[0,-3,-.1]}>{A('bapurao',0,0,12,'worried',{headPitch:5+17*ease(a-.25),headYaw:-8*ease(a-.4),motion:{lean:.05*ease(a)}})}</group>);
  }
  if(t<2)return scene('Field',[.65-.48*u(0,2),6.35,8.6-u(0,2)],[-.12,0,-.6],48);
  if(t<2.91)return scene('Field',[1.62,1.3,4.12-u(2,.91)*.48],[.92,.6,1.6],39);
  if(t<3.7)return scene('Field',[.16,.48,2.94-u(2.91,.79)*.15],[.685,.61,1.46],38);
  if(t<7.2)return scene('Mark',[1.47-u(3.7,3.5)*1.74,1.34,3.69-u(3.7,3.5)*.59],[.04,.61,.14],41,<Digging t={t-3.7}/>);
  if(t<8.6)return scene('Mark',[.42,1.25,1.78-.32*u(7.2,1.4)],[0,1.07,0],35,A('bapurao',0,0,15,'royal',{headPitch:18-19*u(7.2,.8)}));
  if(t<13.5){
    const walk=Math.min(1,(t-8.6)/3.96),phase=walk*4,s=Math.sin(phase*2*Math.PI);
    const stride=(k)=>{
      const f=(phase+k)%1, swing=Math.max(0,2*f-1);
      const weight=ease(walk*10)*(1-ease((walk-.89)/.11));
      return [0,.076*Math.sin(Math.PI*swing)*weight,weight*(.115-.46*f+.46*ease(swing))];
    };
    const turn=u(12.16,1.27);
    return scene('Courtyard',[1.34-walk*.74,1.19+.31*walk,6.98-1.9*walk],[-.29,.8,2.5-1.2*walk],44,
      A('sangita',-.45,3.25-1.84*walk,178-130*turn,'calm',{headYaw:-28*(u(11.74,.6)-turn),headPitch:5+3*s-7*turn,motion:{leftFoot:stride(0),rightFoot:stride(.5),sway:.044*s,drop:.027*s*s,armR:{...blend('hold','show',.08+.27*turn),off:[0,.014*s,-.048*s]},armL:blend('rest','show',.26+.23*s)}}));
  }
  if(t>=15.75&&t<17)return scene('Courtyard',[.08,1.25,3.22-u(15.75,1.25)*.19],[-.52,1.04,1.4],36,
    A('sangita',-.53,1.4,38,'worried',{headPitch:4+14*u(15.75,1),headRoll:-6,headYaw:-11*u(15.9,.85),motion:{lean:-.045}}));
  if(t<17){
    const stop=u(13.94,.52),back=u(14.57,.48),flinch=Math.sin(Math.PI*back);
    return scene('Courtyard',[.12-.3*stop,1.28,6.42-.28*stop],[0,.88,1.38],37,<>
      {A('sangita',-.45-.085*back,1.4+.08*back,48-10*back,t>15.55?'worried':back>.2?'shock':'calm',{headPitch:-10*flinch+10*u(15.15,.6),headRoll:-6*back,motion:{lean:-.058*back-.084*flinch,drop:.04*flinch,leftFoot:[0,.07*flinch,-.06*back],armR:blend('hold','show',.35*(1-back)),armL:blend('rest','belly',back)}})}
      {A('owner',.45,1.4,-42,'warning',{palmL:'clean',headPitch:6*stop,headYaw:11*stop*Math.sin((t-14)*7),motion:{armL:blend('rest','up',stop-.09*back),lean:.095*stop-.05*back,armR:blend('rest','hips',stop)}})}
    </>);
  }
  if(t>=18.1&&t<19.25)return scene('Home',[.51,1.25,1.1-u(18.1,1.15)*.12],[.03,.51,.055],34,
    A('sangita',-.42,0,30,'worried',{motion:{armR:blend('hold','show',u(17,1.5))}}));
  if(t<21)return scene('Home',[-.25+.62*u(17,4),1.22,4.4-u(17,4)*.42],[0,.83,0],40,<>
    {A('sangita',-.42,0,30,'worried',{headPitch:8+9*u(17,1)-12*u(19,1),motion:{armR:blend('hold','show',u(17,1.5))}})}
    {A('bapurao',.45,0,-45,'worried',{headPitch:20*u(17.5,1)-16*u(19.2,1),headYaw:-8*u(19.4,1),motion:{armL:blend('rest','belly',u(18,1))}})}
  </>);
  if(t<24.5)return scene('Home',[.55-u(21,3.5)*.76,1.15,2.05-u(21,3.5)*.36],[0,1,0],35,
    A('bapurao',0,0,-5,t<22?'worried':'royal',{headPitch:20-23*u(21.6,1),headYaw:25*u(22.7,1)-9*u(23.9,.5),headRoll:-5+6*u(21.6,1),motion:{lean:.055-.11*u(21.65,1)+.09*u(23.5,.92),armR:blend('rest','hips',u(22.4,.7))}}));
  if(t<27.5)return scene('Mark',[1.3-u(24.5,3)*1.62,3.8-u(24.5,3)*2.24,3.6-1.65*u(24.5,3)],[-.32,.16+u(24.5,3)*.51,-.33],43,
    A('bapurao',-.39,-1.13,18,'worried',{headPitch:30-20*u(26,1),headYaw:-24*u(26,.8),motion:{armL:blend('rest','hips',u(25,.8)),armR:blend('rest','show',u(26,.75))}}));
  if(t<31)return scene('Home',[.68-u(27.5,3.5),1.25,4.35-.31*u(27.5,3.5)],[0,.78,0],42,<>
    {A('neighbor',-.42,0,19,'laugh',{headPitch:-9+6*Math.sin(t*10),motion:{drop:.04*Math.abs(Math.sin(t*8)),armL:blend('rest','belly',u(27.5,.5))}})}
    {A('sangita',.4,0,-22,t<29.35?'royal':'laugh',{headYaw:20*u(29,.6),headPitch:5*Math.cos(t*8)*u(29.3,.5)})}
  </>);
  if(t<33.8||t>=35.25&&t<38){
    const a=t<34?t-31:t-35.25;
    if(t>=35.25)return scene('Inside',[-1.05+a*.54,-2.43,2.14],[.03,-2.39,-.09],50,
      <group position={[0,-3,-.28]}><Digging t={a}/></group>);
    return scene('Inside',[1.77-a*.48,-2.24,2.02],[0,-2.43,-.09],49,
      <group position={[0,-3,-.28]}><Digging t={a}/></group>);
  }
  if(t<35.25)return scene('Work',[1.1,1.5,3.9],[0,.75,0],40,
    A('bapurao',.12,0,-38,'worried',{motion:{armR:blend('hold','reach',u(33.8,1)),lean:.2*u(33.8,1)},propR:<mesh><boxGeometry args={[.28,.105,.13]}/><meshToonMaterial color="#b24e34"/></mesh>}));
  if(t>=40.96&&t<41.6)return scene('Inside',[.5,-1.69,1.75],[0,-1.95,-.1],35,
    <group position={[0,-3,-.1]}>{A('bapurao',0,0,15,t<41.29?'shock':'pleased',{headPitch:19-25*u(41,.48),headRoll:4})}</group>);
  if(t<41.6){
    const water=u(39.6,1.45);
    return scene('Dig',[.23,1.97-water*.45,.34],[0,-3,0],40,<>
      <WaterSurface t={t} y={-2.985+water*.4} radius={.005+water*.9}/>
      {Array.from({length:34},(_,i)=>{
        const r=.31+.53*(i%9)/8;
        return <mesh key={i} position={[r*Math.sin(i*5),-2.98,r*Math.cos(i*5)]} scale={[1,.72,1]} castShadow>
          <dodecahedronGeometry args={[.042+.013*(i%6)]}/><meshStandardMaterial color={i%2?'#98583a':'#713f2c'}/>
        </mesh>;
      })}
      {water>0&&Array.from({length:16},(_,i)=>{
        const a=(t*2.4+i/16)%1;
        return <mesh key={i} position={[.11+a*.21*Math.sin(i*2),-2.985+water*.4+.72*a*(1-a),a*.24*Math.cos(i*2)]} scale={[1,1.5,1]}>
          <sphereGeometry args={[.013*(1-a),8,6]}/><meshBasicMaterial color="#d7fcff"/>
        </mesh>;
      })}
      {[0,.21,.42].map(k=><mesh key={k} position={[0,-2.98+water*.4,0]} rotation={[Math.PI/2,0,0]} scale={Math.max(.001,water-k)*.78}><torusGeometry args={[1,.004,6,48]}/><meshBasicMaterial color="#ace8f5"/></mesh>)}
    </>);
  }
  if(t<44.4)return scene('Courtyard',[.25,.96,3.36+u(41.6,2.8)*.50],[.08,.75,1],36,
    A('sangita',0,1,0,'worried',{headPitch:9+12*u(41.6,1.1),headYaw:19*u(41.6,1),motion:{armR:blend('hold','show',u(42.2,1.7))}}));
  const lift=u(44.4,.8)-u(46.4,1.2);
  const child=A('girl',-.06,1.83,6,t<45.1?'innocent':'pleased',{headPitch:17-19*u(44.85,.6),headYaw:13-32*u(45,1)+43*u(47,.85),
    motion:{armR:{from:'hold',to:'show',u:lift,off:[-.16*lift,.17*lift,.16*lift]}}},true);
  if(t<45.5)return scene('Water',[.32,1.04,3.57-u(44.4,1.1)*.12],[.02,.58,1.83],36,
    child);
  const reveal=u(45.5,3.13);
  return scene('Water',[.6-reveal*.65,1.22+reveal*4.05,6.12+reveal*2.31],[0,.72,.8],42,<>
    {A('sangita',.59,1.26,-20,'pleased',{headPitch:12*u(45,1)-14*u(46.9,.7),headYaw:-19*u(46.55,.8),motion:{armL:blend('rest','belly',u(46,.66)),armR:blend('hold','show',.6*u(47.2,.9))}},true)}
    {A('bapurao',-.63,1.31,25,t<47?'calm':'pleased',{headPitch:15*u(45,1)-16*u(46.5,.6)+6*Math.sin(Math.PI*u(47.15,.8)),headYaw:24*u(46.25,.65),motion:{armL:blend('rest','hips',u(45,1)),armR:blend('rest','show',u(46.3,1.03))}})}
    {child}
    {A('auntie',1.36,.62,-35,'calm',{headPitch:16*u(46,.95),motion:{armR:blend('hold','show',.55*u(46.22,1.3))}},true)}
    {A('neighbor',-1.36,.15,36,'pleased',{headPitch:8+6*Math.sin(t*4),motion:{armL:blend('rest','up',u(46.9,.72)-.32*u(47.7,.74))}})}
  </>);
}

