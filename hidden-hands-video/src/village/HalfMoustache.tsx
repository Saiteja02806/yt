// @ts-nocheck
import React,{useMemo,useEffect} from 'react'
import * as T from 'three'
import {WeddingHand,WeddingLeg} from './WeddingLimbs'
import {handleRadius} from './wedding-anatomy.mjs'
import {WeddingLight,Finery,Wood,Backdrop,Arch,PortraitFloor} from './WeddingFinish'
import {Reflector} from 'three/examples/jsm/objects/Reflector.js'
import {HalfMoustachePerson,BoldMoustache} from './HalfMoustacheCast'
import {VILLAGE_CAST as village} from './VillageCast'
import {Contact,VillageSunlight} from './BapuraoDetails'
import {VillageSky2,Ground2,PaintedHouse,NeemTree,CoconutPalm,Fence,BullockCart,Firewood} from './VillageMore'
import {ClayPots,Charpai,PaddyField} from './VillageSets'

const wood='#763b29',ink='#381f29',brass='#e3a545',rose='#aa2244',jade='#096560',cream='#ffe8b8'
const range=n=>Array.from({length:n},(_,i)=>i)
function Box({p,s,c,r=[0,0,0]}){if(c===wood||c==='#9b5632')return <Wood p={p} s={s} c={c} r={r}/>;return <mesh position={p} rotation={r} castShadow receiveShadow><boxGeometry args={s}/><meshStandardMaterial color={c}/></mesh>}
function Lathe({p,h,a,b=a,c,r=[0,0,0]}){return <mesh position={p} rotation={r} castShadow receiveShadow><cylinderGeometry args={[a,b,h,24]}/><meshStandardMaterial color={c} metalness={c===brass?.32:0} roughness={.55}/></mesh>}
function Oval({p,s,c,r=[0,0,0]}){return <mesh position={p} scale={s} rotation={r} castShadow><sphereGeometry args={[1,20,14]}/><meshStandardMaterial color={c}/></mesh>}
function Curl({side}){
 const g=useMemo(()=>{
   const path=new T.CatmullRomCurve3([[.002,-.109,.512],[.08,-.108,.511],[.19,-.139,.477],[.288,-.131,.435],[.334,-.065,.411],[.306,-.025,.422],[.266,-.052,.441]].map(([x,y,z])=>new T.Vector3(side*x,y,z)))
   const geo=new T.TubeGeometry(path,48,1,14,false),p=geo.attributes.position
   for(let i=0;i<p.count;i++){
     const u=Math.floor(i/15)/48,center=path.getPointAt(u)
     const radius=.001+.053*Math.pow(Math.sin(Math.PI*Math.pow(u,.56)),.65)*(1-.55*u)
     const v=new T.Vector3().fromBufferAttribute(p,i).sub(center).multiplyScalar(radius).add(center)
     p.setXYZ(i,v.x,v.y,v.z)
   }
   geo.computeVertexNormals();return geo
 },[side])
 return <mesh geometry={g} castShadow><meshStandardMaterial color="#21141a" roughness={.52}/></mesh>
}
export function Moustache({headD,state='half'}){
 return <BoldMoustache headD={headD} state={state}/>
}
function Case({grip}){return <group name={grip}>
 <Box p={[0,-.166,0]} s={[.31,.178,.135]} c={wood}/>
 <Box p={[0,-.105,0]} s={[.317,.052,.143]} c="#9b5632"/>
 <Box p={[0,-.133,0]} s={[.32,.009,.146]} c={ink}/>
 <Lathe p={[0,0,0]} a={handleRadius} h={.148} r={[0,0,Math.PI/2]} c={ink}/>
 {[-1,1].map(j=><group key={j}>
  <Lathe p={[j*.07,-.039,0]} a={.007} h={.083} c={brass}/>
  <Lathe p={[j*.07,-.077,0]} a={.016} h={.01} c={brass}/>
  <Box p={[j*.109,-.166,0]} s={[.026,.185,.148]} c="#4d2821"/>
  {[-1,1].map(k=><Oval key={k} p={[j*.109,-.211,k*.075]} s={[.005,.005,.003]} c={brass}/>)}
 </group>)}
 <Box p={[0,-.139,.076]} s={[.049,.046,.012]} c={brass}/>
 <Box p={[0,-.139,.083]} s={[.019,.014,.005]} c={ink}/>
 </group>}
function Towel({width,height,depth}){
 const geo=useMemo(()=>{
   const path=new T.CatmullRomCurve3([[.53,.64],[.60,.83],[.46,.965],[.03,.998],[-.39,.95],[-.54,.79],[-.54,.60]].map(([z,y])=>new T.Vector3(-width*.32,height*y,depth*z)))
   const g=new T.PlaneGeometry(1,1,24,42),p=g.attributes.position
   for(let i=0;i<p.count;i++){
     const u=p.getX(i),v=.5-p.getY(i),c=path.getPointAt(v),a=path.getTangentAt(v)
     const wave=.009*Math.sin(17*u+v*2)+.0018*Math.cos(36*u)
     p.setXYZ(i,c.x+u*.123,c.y-a.z*wave+.007*u,c.z+a.y*wave)
   }
   g.computeVertexNormals();return g
 },[width,height,depth])
 const map=useMemo(()=>{
   const data=new Uint8Array(128*128*4)
   for(let i=0;i<128*128;i++){
    const x=i%128,y=i>>7,k=(x%24<6?.22:0)+(y%24<6?.22:0)+(x%8===0||y%8===0?.12:0)
    data.set([244-k*94,215-k*227,176-k*187,255],4*i)
   }
   const tex=new T.DataTexture(data,128,128)
   tex.colorSpace=T.SRGBColorSpace;tex.wrapT=T.RepeatWrapping;tex.repeat.y=7;tex.magFilter=T.LinearFilter
   tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true;return tex
 },[])
 useEffect(()=>()=>map.dispose(),[map])
 return <group><mesh geometry={geo} castShadow receiveShadow><meshStandardMaterial map={map} side={T.DoubleSide} roughness={.98}/></mesh>
 {range(10).map(i=>{const p=geo.attributes.position,n=i*2+3;return <Lathe key={i} p={[p.getX(n),p.getY(n)-.011,p.getZ(n)]} a={.0021} h={.027} c={i%3?cream:'#ad4a34'}/>})}
 </group>}
function Garland({width,height,depth,legacy}){
 return <group>{[-1,1].map(j=>range(14).map(i=><Oval key={j*20+i} p={[j*width*(.057+.35*Math.sqrt(i/13)),height*(.58+.4*i/13),depth*(.69-.37*i/13)+(legacy?0:.041*(1-i/13))]} s={[.032,.034,.033]} c={i%6<2?rose:i%6===3?'#f2aa33':cream}/>))}</group>
}
const patch=(id,base,o)=>{const a=village[base];return {...a,...o,key:'wedding-'+id,detailHand:WeddingHand,detailLeg:WeddingLeg,detailStyle:id,build:{...a.build,sleeveStyle:'village_shirt',...o.build},garment:{...a.garment,...o.garment},profile:{...a.profile,...o.profile}}}
export const cast={
 landlord:patch('landlord','subbayya',{facialHair:'none',garment:{base:'#fff1cb',lower:'#fff3d7',drape:'#901932',trim:'#f1bc4f',edge:'#692233'}}),
 barber:patch('barber','ramayya',{hat:null,hairExtra:false,mark:'none',facialHair:'none',profile:{hair:'side_sweep',hairCol:'#261b22',eyeScale:.9,browStyle:'playful'},build:{robeW:.34,robeH:.91},bodyExtras:p=><Towel {...p}/>,garment:{noThread:true,base:'#298783',drape:'#206461',trim:'#9cd5bd',lower:'#dfc9a6',plainCloth:true}}),
 groom:patch('groom','ramayya',{facialHair:'none',mark:'red_tilak',bodyExtras:p=><Garland {...p}/>,build:{robeW:.461,robeH:.895},hat:{shape:'timmarusu',cloth:'#f9d185',lip:'#9d2b29',lean:-.05},garment:{base:'#fcd687',lower:'#ffe9c0',drape:'#b4263f',edge:'#992837',trim:'#e49a38',fabric:'silk'}}),
 farmer:patch('farmer','ramayya',{garment:{noThread:true,base:'#647c37',drape:'#a04929',plainCloth:true}}),
 carpenter:patch('carpenter','villagerA',{build:{robeW:.408,legH:.195},garment:{base:'#934029',lower:'#415068',plainCloth:true}}),
 elder:patch('elder','elder',{mark:'none',build:{robeW:.37,legH:.185},garment:{base:'#9eb6b0',drape:'#444865',plainCloth:true}})
}
export function Player({id,x=0,z=0,yaw=0,state='half',face,kit=true,clock=0,legacy=false,...acting}){
 const poses={landlord:['shock','hips','up'],barber:['smug','hold','finger'],groom:['worried','belly','hips'],farmer:['worried','rest','show'],carpenter:['warning','hips','rest'],elder:['calm','rest','belly']}
 const [f,l,r]=poses[id]
 const breath=clock?Math.sin(clock*2.15+id.length*1.37)*.0032:0
 const baseMotion={
  leftFoot:[-.008,0,id==='barber'?-.048:-.022],
  rightFoot:[.012,0,id==='elder'?.016:.049],
  ...(id==='barber'&&kit?{leftHand:[-.345,.519,.122]}:{}),
 }
 const mergedMotion={...baseMotion,...(acting.motion||{}),drop:((acting.motion?.drop)||0)+Math.max(0,breath)}
 const {motion:_ignored,...restActing}=acting
 return <group position={[x,0,z]}><Contact/><HalfMoustachePerson key={id} id={id} state={state} rotY={yaw} face={face||f} armL={l} armR={r}
 motion={mergedMotion}
 headRoll={id==='barber'?-4:id==='landlord'?5:0}
 propL={id==='barber'&&kit?<Case grip="case"/>:undefined} {...restActing}/></group>
}
function Festoon({x=0,y,z,w,count=36}){
 return <group position={[x,y,z]}>{range(count+1).map(i=>{
 const t=i/count,h=-.32*Math.abs(Math.sin(t*Math.PI*3))
 return <group key={i} position={[(t-.5)*w,h,0]}>
 <Oval p={[0,0,0]} s={[w/count*.64,.069,.061]} c={i%6===0?rose:i%2?'#ffbf24':'#e76818'}/>
 {i%2===0&&<Oval p={[0,-.114,0]} s={[.044,.113,.022]} r={[0,0,.3]} c="#41662a"/>}</group>
 })}</group>
}
function Pillar({x,z}){
 return <group position={[x,0,z]}>
 <Lathe p={[0,1.35,0]} a={.104} b={.14} h={2.7} c={jade}/>
 {[.11,.27,2.44,2.61].map((y,i)=><Lathe key={y} p={[0,y,0]} a={i%2?.168:.19} h={i%2?.095:.18} c={i%2?brass:wood}/>)}
 <Box p={[0,.08,0]} s={[.46,.16,.46]} c="#9d6651"/>
 </group>
}
function Estate(){return <group><Arch/>
 <PaintedHouse position={[0,0,-5.25]} w={7.8} wall="#e3ac70" band="#884834" door="#183e44" verandah={false}/>
 <PaintedHouse position={[0,2.25,-5.45]} w={5.5} wall="#f3cf95" band="#97503b" door={jade} verandah={false} kolam={false}/>
 <Box p={[0,2.67,-2.6]} s={[8.1,.25,2.45]} c={wood}/>
 <Box p={[0,2.59,-1.35]} s={[8.18,.085,.075]} c={brass}/>
 {[-3.54,-1.45,1.45,3.54].map(x=><Pillar key={x} x={x} z={-1.72}/>)}
 <Box p={[0,2.88,-2.34]} s={[6,.086,.103]} c={brass}/>
 <Box p={[0,3.33,-2.34]} s={[6,.078,.103]} c={wood}/>
 {range(25).map(i=><Lathe key={i} p={[(i-12)*.24,3.096,-2.34]} a={.028} b={.045} h={.455} c={wood}/>)}
 <Festoon y={2.52} z={-1.29} w={7.9} count={60}/>
 {[-1,1].map(j=><group key={j} position={[j*1.91,0,-1.11]}>
 <Lathe p={[0,.22,0]} h={.44} a={.24} b={.146} c="#ac4f2c"/>
 {range(8).map(i=><Oval key={i} p={[Math.sin(3*i)*.25,1.1+.23*Math.cos(i),Math.cos(i)*.2]} s={[.15,.88,.055]} r={[.21*i,.41*i,.68*Math.cos(i)]} c={i%2?'#467932':'#76a62f'}/>)}
 </group>)}
 </group>}
function Rangoli(){
 return <group position={[0,.006,1.91]} rotation={[-Math.PI/2,0,0]}>
  {[.18,.56,.614].map(r=><mesh key={r}><ringGeometry args={[r,r+.013,64]}/><meshBasicMaterial color="#ffedca"/></mesh>)}
  {range(12).map(i=><group key={i} rotation={[0,0,i*Math.PI/6]}>
    <mesh position={[0,.365,.002]} scale={[.068,.163,1]}><ringGeometry args={[.84,1,24]}/><meshBasicMaterial color={cream}/></mesh>
    <mesh position={[0,.366,.003]}><circleGeometry args={[.03,16]}/><meshBasicMaterial color={i%2?rose:'#ffb934'}/></mesh>
  </group>)}
 </group>
}
function Wedding(){return <group>
 <Rangoli/>
 {[-1,1].map(j=><group key={j} position={[j*1.57,.29,-.7]}>
  <Lathe p={[0,.126,0]} h={.25} a={.15} b={.102} c={brass}/>
  <Oval p={[0,.327,0]} s={[.106,.164,.106]} c="#79412a"/>
  {range(7).map(i=><group key={i} rotation={[0,i*.898,0]}><Oval p={[.118,.267,0]} r={[0,0,-1.09]} s={[.045,.129,.04]} c="#417333"/></group>)}
 </group>)}

 <Box p={[0,.12,-.65]} s={[4.6,.24,3.3]} c="#b56d49"/>
 <Box p={[0,.252,-.65]} s={[4.51,.024,3.24]} c="#b92143"/>
 {[-1,1].map(j=><group key={j}>
 <Pillar x={j*1.78} z={.64}/><Pillar x={j*1.78} z={-2.02}/>
 <Box p={[j*1.96,.28,-.6]} s={[.06,.024,3.14]} c={brass}/>
 <Lathe p={[j*1.26,.59,.24]} a={.032} b={.06} c={brass} h={.66}/>
 {[.31,.9].map(y=><Lathe key={y} p={[j*1.26,y,.24]} h={.08} a={.135} b={.099} c={brass}/>)}
 <Oval p={[j*1.26,1.02,.24]} s={[.042,.096,.042]} c="#ffb924"/>
 </group>)}
 {range(2).map(i=><Festoon key={i} x={0} y={2.515-.055*i} z={-1.76-.02*i} w={3.61} count={30}/>)}
 {[-1,1].map(j=><group key={j} position={[j*1.39,1.38,-1.73]}>
 {range(5).map(i=><Lathe key={i} p={[j*(i-2)*.097,0,.03*Math.sin(i)]} h={2.28} a={.076} c={i%2?'#c32248':'#922140'}/>)}
 <Lathe p={[0,-.12,.105]} h={.54} a={.035} c={brass} r={[0,0,1.57]}/>
 </group>)}
 <Box p={[0,2.77,-.66]} s={[4.44,.21,3.36]} c={rose}/>
 <Festoon y={2.62} z={1.03} w={4.4}/>
 {range(19).map(i=><Lathe key={i} p={[(i-9)*.205,1.46,-2.13]} a={.148} h={2.4} c={i%3===0?'#db8126':'#ffbf45'}/>)}
 {[-1,1].map(j=><Oval key={j} p={[j*.51,.34,-.86]} s={[.41,.11,.35]} c={jade}/>)}
 {[-1,1].map(j=><group key={j} position={[j*.766,.277,-.226]}>
  <Lathe p={[0,.016,0]} a={.216} h={.033} c={brass}/>
  {range(8).map(i=><Oval key={i} p={[.124*Math.sin(i*.785),.052,.124*Math.cos(i*.785)]} s={[.048,.044,.047]} c={i%2?'#d22c47':'#ffb41d'}/>)}
 </group>)}
 <Box p={[0,.36,.01]} s={[.65,.18,.55]} c="#8f3729"/>
 {range(7).map(i=><Oval key={i} p={[.2*Math.cos(i),.51,.14*Math.sin(i)]} s={[.06,.12+.075*Math.cos(i),.067]} c={i%2?'#ff6f11':'#ffe581'}/>)}
 </group>}

function Farm(){
 return <>
 <PaddyField position={[0,0,-5.15]} size={[4.4,3.55]} rows={8} cols={12}/>
 <CoconutPalm position={[-1.58,0,-7.32]} h={4.11} seed={16}/>
 <Fence from={[-5,-3.1]} to={[5,-3.1]} n={15}/>
 <group position={[-1.84,0,-1.42]} rotation={[0,.41,0]}>
  {range(5).map(i=><group key={i} position={[i*.35-.69,1.16,.14*Math.sin(i)]} rotation={[0,.28*i,.14*Math.cos(i)]}>
   <Oval p={[0,0,0]} s={[.25,.43,.32]} c={i%2?'#d2a45f':'#bb894a'}/>
   <Lathe p={[0,.35,0]} a={.091} b={.046} h={.17} c="#d6b481"/>
   <Lathe p={[0,.308,0]} a={.083} h={.034} c={wood}/>
  </group>)}
 </group>
 {[-1,1].map(j=><group key={j} position={[j*1.09,0,1.18+j*.42]}>
  <Lathe p={[0,.142,0]} h={.26} a={.296} b={.2} c="#ac6e35"/>
  {range(10).map(i=><mesh key={i} position={[0,.029+i*.026,0]} rotation={[1.57,0,0]}>
   <torusGeometry args={[.209+i*.01,.015,7,32]}/><meshStandardMaterial color={i%2?'#d09549':'#a26031'}/>
  </mesh>)}
  {range(17).map(i=><Oval key={i} p={[.215*Math.cos(i*2.4)*Math.sqrt(i/17),.335-.048*i/17,.215*Math.sin(i*2.4)*Math.sqrt(i/17)]} s={[.077,.069,.072]} c={i%3?'#c84824':'#efa527'}/>)}
 </group>)}
 <BullockCart position={[-1.84,0,-1.42]} rotY={.41}/>
 <PaintedHouse position={[2.75,0,-6.9]} wall="#f4bc85"/>
 {[-1,1].map(j=>range(5).map(i=><group key={j*(i+1)} position={[j*(1.57+i*.6),0,.52]}>
  <Box p={[0,.044,0]} s={[.43,.089,5]} c="#955431"/>
  {range(14).map(k=><group key={k} position={[Math.sin(k)*.085,.12,k*.354-2.37]}>
   {[-1,1].map(v=><Oval key={v} p={[v*.065,.082,0]} r={[.22*k,0,-v*.68]} s={[.05,.196,.042]} c={k%2?'#81962f':'#47763c'}/>)}
  </group>)}
 </group>))}
 <ClayPots position={[.94,0,-1.85]}/>
 </>
}
// Each stack represents half the promised wage. Remove the second after the handoff.
export function PayTable({stacks=2}){
 return <group>
  <Box p={[0,.56,0]} s={[1.22,.083,.59]} c={wood}/>
  {[-1,1].map(x=>[-1,1].map(z=><Box key={x*2+z} p={[x*.52,.27,z*.22]} s={[.075,.54,.075]} c={ink}/>))}
  <Box p={[-.302,.64,0]} s={[.38,.072,.402]} c="#882333"/>
  <Box p={[-.302,.646,.009]} s={[.369,.04,.405]} c={cream}/>
  <Box p={[-.31,.681,0]} s={[.034,.012,.408]} c={brass}/>
  {range(stacks).map(i=>range(5).map(j=><Lathe key={i*5+j} p={[.12+i*.223,.616+j*.03,.056]} a={.082} h={.028} c={brass}/>))}
 </group>
}
function Site({stacks=2}){
 return <>
 <PaintedHouse position={[-2.8,0,-5.5]} wall="#c36448" verandah={false}/>
 {range(9).map(row=>range(15).map(i=>i<11-row*.58||i>12?<Box key={i+row*15} p={[-2.65+i*.38+row%2*.19,.084+row*.178,-1.74]} s={[.371,.17,.21]} c={['#ba5837','#d07349','#ac4a32'][(i+row*2)%3]}/>:null))}
 {[-2.14,.18,2.39].map(x=><Lathe key={x} p={[x,1.23,-1.32]} a={.049} h={2.46} c="#ad803f"/>)}
 {[.65,1.71,2.31].map(y=><Lathe key={y} p={[.09,y,-1.26]} a={.041} h={5.6} r={[0,0,1.57]} c="#cd9f5c"/>)}
 {range(7).map(i=><Box key={i} p={[1.4,.05+.094*i,-.24]} s={[1.38,.088,.27]} c={i%2?'#965127':'#ba7040'}/>)}
 {[-2.14,.18,2.39].map(x=>[.65,1.71,2.31].map(y=><group key={x+'-'+y} position={[x,y,-1.256]}>
   {[-1,1].map(j=><Lathe key={j} p={[.02*j,0,.048]} a={.015} h={.224} r={[0,0,.66]} c="#684429"/>)}
 </group>))}
 {range(15).map(i=><Box key={i} p={[1.47+.39*(i%3),.094+Math.floor(i/3)*.19,.58]} s={[.374,.18,.28]} c={i%2?'#a7462c':'#c96037'}/>)}
 <Firewood position={[-1.62,0,.29]}/><group position={[-.32,0,.65]} rotation={[0,.24,0]}><PayTable stacks={stacks}/></group>
 <Lathe p={[-.88,.175,-.6]} a={.202} b={.141} h={.35} c="#707984"/>
 </>
}
function Clock(){
 return <group position={[-.913,1.485,.017]}>
   <Lathe p={[0,0,0]} a={.189} h={.055} c={ink} r={[Math.PI/2,0,0]}/>
   <Lathe p={[0,0,.033]} a={.169} h={.018} c={cream} r={[Math.PI/2,0,0]}/>
   {range(12).map(i=><group key={i} rotation={[0,0,i*Math.PI/6]}>
    <Box p={[0,.134,.045]} s={[.01,i%3===0?.04:.02,.006]} c={ink}/>
   </group>)}
   {/* Ten minutes to nine, hands pivot on the central pin. */}
   <group rotation={[0,0,Math.PI/3]}><Box p={[0,.058,.056]} s={[.012,.123,.008]} c={rose}/></group>
   <group rotation={[0,0,Math.PI*19/36]}><Box p={[0,.039,.063]} s={[.019,.088,.008]} c={ink}/></group>
   <Oval p={[0,0,.072]} s={[.019,.019,.011]} c={brass}/>
   <Box p={[.167,0,-.038]} s={[.157,.04,.048]} c={wood}/>
 </group>
}
function Mirror(){
 const obj=useMemo(()=>new Reflector(new T.PlaneGeometry(1.15,1.11),{textureWidth:1536,textureHeight:1536,color:0xe9ddd0,clipBias:.002}),[])
 useEffect(()=>()=>{obj.geometry.dispose();obj.dispose()},[obj])
 return <group position={[0,1.12,0]}>
 <primitive object={obj}/>
 {[-1,1].map(x=>[-1,1].map(y=><group key={2*x+y} position={[x*.61,y*.584,.051]}>
  <Box p={[0,0,0]} s={[.099,.099,.013]} c={brass} r={[0,0,.785]}/>
  <Oval p={[0,0,.011]} s={[.032,.032,.016]} c={rose}/>
 </group>))}
 {range(11).map(j=><Box key={j} p={[(j-5)*.088,.589,.043]} s={[.026,.026,.007]} r={[0,0,.785]} c={brass}/>)}
 <Box p={[0,0,-.055]} s={[1.31,1.27,.081]} c={wood}/>
 {[-1,1].map(j=><group key={j}>
 <Box p={[j*.61,0,.009]} s={[.068,1.258,.048]} c={wood}/>
 <Box p={[0,j*.589,.011]} s={[1.235,.07,.054]} c={wood}/>
 <Box p={[j*.572,0,.034]} s={[.013,1.125,.016]} c={brass}/>
 <Box p={[0,j*.552,.034]} s={[1.15,.012,.016]} c={brass}/>
 <Lathe p={[j*.699,-.09,0]} h={1.54} a={.038} c={wood}/>
 <Oval p={[j*.699,.71,0]} s={[.055,.078,.055]} c={brass}/>
 <Oval p={[j*.68,0,.04]} s={[.048,.048,.053]} c={brass}/>
 </group>)}
 </group>
}
function BarberYard({occupied}){
 return <>
 <group scale={[occupied?.70:1,1,1]}><Mirror/><Clock/></group>
 <Box p={[0,.477,.074]} s={[1.6,.098,.55]} c={wood}/>
 {[-1,1].map(j=><group key={j}>
 <Box p={[j*.67,.223,.1]} s={[.103,.458,.385]} c={wood}/>
 <Box p={[j*.51,.623,.13]} s={[.148,.185,.132]} c={j===1?jade:'#bc6740'}/>
 <Lathe p={[j*.51,.737,.13]} a={.036} h={.055} c={brass}/>
 </group>)}
 {range(9).map(i=><Oval key={i} p={[.088*Math.sin(i*2.34),.615+.015*(i%3),.19+.066*Math.cos(i*2.34)]} s={[.04,.035,.034]} c="#fff9e9"/>)}
 <group position={[.305,.539,.215]} rotation={[0,-.18,0]}>
   <Box p={[0,0,0]} s={[.188,.015,.023]} c={ink}/>
   {range(16).map(i=><Box key={i} p={[(i-7.5)*.011,0,.031]} s={[.005,.01,.053]} c={ink}/>)}
 </group>
 <Lathe p={[0,.566,.19]} a={.153} b={.084} h={.078} c="#c7d2d7"/>
 <Lathe p={[0,.607,.19]} a={.136} h={.011} c="#fff2d8"/>
 <Lathe p={[-.29,.608,.14]} a={.026} b={.043} h={.16} c={wood}/>
 <Lathe p={[-.29,.72,.14]} a={.057} b={.03} h={.067} c="#f3dbb6"/>
 {!occupied&&<group position={[0,0,1.23]}>
 <Lathe p={[0,.048,0]} a={.261} b={.32} h={.082} c={ink}/>
 <Lathe p={[0,.236,0]} a={.077} h={.322} c={brass}/>
 <Box p={[0,.427,0]} s={[.73,.145,.62]} c={wood}/>
 <Lathe p={[0,.182,-.4]} a={.027} h={.31} c={brass} r={[1.57,0,0]}/>
 <Box p={[0,.205,-.534]} s={[.521,.047,.183]} c={ink}/>
 {range(9).map(i=><Box key={i} p={[(i-4)*.055,.231,-.533]} s={[.016,.009,.15]} c={wood}/>)}
 {[-1,1].map(j=>range(6).map(i=><Oval key={j*(i+1)} p={[j*.279,.603+.087*i,.334+i*.01]} s={[.015,.015,.013]} c={brass}/>))}
 <Box p={[0,.496,0]} s={[.68,.097,.57]} c="#97343b"/>
 <Box p={[0,.817,.297]} s={[.67,.69,.114]} r={[.12,0,0]} c={wood}/>
 <Box p={[0,.83,.24]} s={[.58,.6,.111]} r={[.12,0,0]} c="#ae3d42"/>
 {[-1,1].map(j=><group key={j}><Lathe p={[j*.341,.593,-.164]} h={.259} a={.026} c={brass}/><Box p={[j*.341,.736,0]} s={[.083,.067,.59]} c={wood}/></group>)}
 </group>}
 <Charpai position={[-2.18,0,-.34]} rotY={.38}/><ClayPots position={[1.28,0,.39]}/>
 <Backdrop/><NeemTree position={[-3.55,0,7.15]} seed={21} s={.86}/>
 <Fence from={[-7,6.8]} to={[6.25,6.8]} n={15}/>
 <PaintedHouse position={[-5.5,0,10.11]} rotY={Math.PI+.28} wall="#e29b76" door="#76392c"/>
 <PaintedHouse position={[0,0,9.7]} rotY={Math.PI} wall="#e7ad66" door={jade}/>
 {occupied===true&&<Player id="landlord" x={-.24} z={1.11} yaw={180} headPitch={1} headRoll={0} armL="rest" armR="rest"/>}
 </>
}
export const sets=['estate','farm','site','courtyard','mandapam']
export function Location({name,occupied=false,stacks=2}){
 return <><VillageSky2/><Ground2/>
 {[[-7,-10,5,2.1],[-1,-13,6,2.2],[6,-11,6,1.9],[11,-6,5,2.3]].map(([x,z,r,h])=><Oval key={x} p={[x,-.18,z]} s={[r,h,r*.54]} c="#729466"/>)}
 <NeemTree position={[3.28,0,-5.05]} seed={6} s={.86}/><NeemTree position={[-4.36,0,-2.91]} seed={12}/>
 <CoconutPalm position={[3.91,0,-4.25]} h={5.38} seed={3}/>
 <PaintedHouse position={[-4.73,0,-8.4]} wall="#ce986d" rotY={.36}/>
 {name==='estate'&&<><Estate/><Rangoli/><ClayPots position={[-2.5,0,-.25]}/></>}
 {name==='farm'&&<Farm/>}{name==='site'&&<Site stacks={stacks}/>}
 {name==='courtyard'&&<><Estate/><BarberYard occupied={occupied}/></>}
 {name==='mandapam'&&<><Wedding/><PaintedHouse position={[0,0,-6.67]} wall="#eda964"/></>}
 </>
}
export const views={
 grip:[[-1.07,.737,.68],[-.32,.467,.133],31],
 gesture:[[.21,1.25,.93],[.34,1.101,.1],27],
 sandals:[[.31,.297,.97],[0,.163,.028],36],
 shape:[[0,.81,2.76],[0,.777,.05],35],
 oldshape:[[0,.81,2.76],[0,.777,.05],35],
 costume:[[.29,.82,1.83],[0,.586,.016],28],
 tailoring:[[-.31,.94,1.588],[0,.706,.08],36],
 wages:[[.19,1.32,1.78],[-.32,.611,.65],47],
 estate:[[2.8,1.98,7.72],[0,1.74,-1.86],36],
 farm:[[.62,1.85,6.2],[-.27,.77,-.88],42],
 site:[[-1.68,1.41,5.85],[0,1.01,-.54],37],
 courtyard:[[2.36,1.62,3.48],[0,.9,.59],39],
 mandapam:[[-1.85,1.55,6.4],[0,1.31,-.26],44],
 reveal:[[.52,1.28,1.62],[.095,1.122,0],42],
}
export function Design({view,role='landlord',state='half',angle=0}){
 return <><WeddingLight studio={!!role&&view!=='reveal'&&!sets.includes(view)&&view!=='wages'}/>
 {['shape','oldshape','portrait','detail','grip','gesture','sandals','tailoring','costume','palm','knuckles','handle','open'].includes(view)?<>
 <PortraitFloor/>
 <Player id={role} yaw={angle} kit={!view.endsWith('shape')} legacy={view==='oldshape'} {...(view.endsWith('shape')?{armL:'rest',armR:'rest',headRoll:0}:{})} {...(view==='detail'?{armR:'rest',headRoll:0}:{})} state={state} face={role==='landlord'?(state==='full'?'smug':state==='clean'?'worried':'shock'):undefined}/>
 </>:<Location name={view==='reveal'?'courtyard':view==='wages'?'site':view} occupied={view==='reveal'}/>}
 </>
}

