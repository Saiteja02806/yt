// @ts-nocheck
import React,{useMemo} from 'react'
import {createRoot} from 'react-dom/client'
import {Canvas} from '@react-three/fiber'
import * as T from 'three'
import {Player,Location} from './HalfMoustache'
import {WeddingLight} from './WeddingFinish'
import {Cast,Capture} from './WeddingCast'
import {film,old} from './film-plan.mjs'
import {pulse,cue} from './wedding-motion.mjs'
const each=n=>Array.from({length:n},(_,j)=>j)
const INSERT_INK='#0A0807'
const INSERT_RAMP=(()=>{const t=new T.DataTexture(new Uint8Array([224,246]),2,1,T.RedFormat);t.minFilter=T.NearestFilter;t.magFilter=T.NearestFilter;t.needsUpdate=true;return t})()
function InsertHand({barber=false}){
 const color=barber?'#D39464':'#E6AE7E'
 return <group>
 {/* Clean bold-outlined cartoon palm + thumb + smooth forearm matching HalfMoustacheCast v7 */}
 <mesh position={[0,.032,0]} scale={[1.05,1.12,.92]} castShadow><sphereGeometry args={[.058,24,16]}/><meshToonMaterial color={color} gradientMap={INSERT_RAMP}/></mesh>
 <mesh position={[0,.032,0]} scale={[1.05,1.12,.92]}><sphereGeometry args={[.066,24,16]}/><meshBasicMaterial color={INSERT_INK} side={T.BackSide} toneMapped={false}/></mesh>
 <group position={[-.044,.012,.018]} rotation={[.12,0,.38]} scale={[.74,1.16,.80]}>
  <mesh castShadow><sphereGeometry args={[.028,16,12]}/><meshToonMaterial color={color} gradientMap={INSERT_RAMP}/></mesh>
  <mesh><sphereGeometry args={[.035,16,12]}/><meshBasicMaterial color={INSERT_INK} side={T.BackSide} toneMapped={false}/></mesh>
 </group>
 <mesh position={[0,-.30,0]} castShadow><cylinderGeometry args={[.038,.056,.62,24]}/><meshToonMaterial color={color} gradientMap={INSERT_RAMP}/></mesh>
 <mesh position={[0,-.30,0]}><cylinderGeometry args={[.046,.064,.628,24]}/><meshBasicMaterial color={INSERT_INK} side={T.BackSide} toneMapped={false}/></mesh>
 {!barber&&<group position={[0,-.046,0]} rotation={[Math.PI/2,0,0]}>
  <mesh castShadow><torusGeometry args={[.044,.011,10,32]}/><meshToonMaterial color="#F2C24E" gradientMap={INSERT_RAMP}/></mesh>
  <mesh><torusGeometry args={[.044,.0165,10,32]}/><meshBasicMaterial color={INSERT_INK} side={T.BackSide} toneMapped={false}/></mesh>
 </group>}
 </group>
}
function Money({t,paid}){
 const slide=cue(t,.68,.88),arrive=cue(t,.04,.52),leave=cue(t,1.68,.58)
 const x=.343+.53*(paid?1-slide:slide)
 const lift=0
 return <group position={[-.32,0,.65]} rotation={[0,.24,0]}>
 <mesh position={[.924,.56,0]} receiveShadow><boxGeometry args={[.63,.083,.59]}/><meshStandardMaterial color="#763b29"/></mesh>
 <group position={[x,.602+lift,.056]}>
 {each(5).map(j=><group key={j} position={[0,.014+.03*j,0]}>
 <mesh castShadow><cylinderGeometry args={[.082,.082,.028,48]}/><meshStandardMaterial color="#e3a545" metalness={.32} roughness={.55}/></mesh>
 <mesh rotation={[-Math.PI/2,0,0]} position={[0,.014,0]}><torusGeometry args={[.066,.003,6,36]}/><meshStandardMaterial color="#ffd478"/></mesh></group>)}
 </group>
 <group position={[x+.059,.79+lift+.39*(1-arrive+leave),.056]} rotation={[Math.PI/2,0,Math.PI/2]}><InsertHand/></group>
 </group>
}
function Wipe({t,finish}){
 const d=finish?-1:1
 const reach=cue(t,.07,.55),sweep=cue(t,.62,.6),away=cue(t,1.21,.48)
 const state=t<.94?(finish?'half':'full'):(finish?'clean':'half')
 return <>
 <Player id="landlord" state={state} clock={t} face={t<.52?'calm':t<1.38?'blink':finish?'pleased':'smug'} headYaw={d*(6*(1-reach)-10*away)} headPitch={-6*away} armR="rest" armL="hips"/>
 <group position={[d*(.65*(1-reach)+.146-.127*sweep+.68*away),1.064+.013*Math.sin(t*9)-.22*away,.273+.08*away]}>
 <group rotation={[0,0,-d*.22]}>
 {each(9).map(j=><group key={j} position={[(j-4)*.027,0,.006*Math.cos(j*1.9)]} scale={[.038,.081,.039]}>
  <mesh castShadow><sphereGeometry args={[1,16,12]}/><meshToonMaterial color={j===1||j===7?'#1EA098':'#FFF5DC'} gradientMap={INSERT_RAMP}/></mesh>
  <mesh scale={[1.15,1.08,1.15]}><sphereGeometry args={[1,16,12]}/><meshBasicMaterial color={INSERT_INK} side={T.BackSide} toneMapped={false}/></mesh>
 </group>)}
 </group>
 <group position={[d*.077,0,.054]} rotation={[0,0,d*Math.PI/2]}><InsertHand barber/></group>
 </group></>
}
function Story({n,t}){
 const u=(a,d)=>cue(t,a,d),p=(a,d)=>pulse(t,a,d)
 if(old[n]!=null)return <Cast i={old[n]} t={t}/>
 if(n===2||n===10)return <Money t={t} paid={n===10}/>
 if(n===3)return <Player id="landlord" clock={t} state="full" x={-.17} face={t<.47?'smug':t<.59?'blink':'laugh'} headPitch={16-28*u(.21,.53)+5*Math.sin(t*16)*u(.65,.24)} headYaw={-24+45*u(.19,.69)} armL="hips" motion={{drop:.026*p(.5,.42)+.023*p(1,.39),lean:.06-.15*u(.31,.4),armR:{from:'show',to:'belly',u:u(.35,.65)}}}/>
 if(n===4)return <Player id="barber" kit={false} clock={t} face={t<.52?'doubt':t<.64?'blink':t<1.2?'idea':'wit_smirk'} headYaw={-28+34*u(.13,.56)} headPitch={11-21*u(.47,.38)+12*p(1,.53)} armL="hips" motion={{sway:.052*p(.46,.68),armR:{from:'rest',to:'finger',u:u(.54,.52)}}}/>
 if(n===6||n===12)return <Wipe t={t} finish={n===12}/>
 if(n===11)return <>{['carpenter','farmer','elder'].map((id,j)=>{
 const r=.1+.19*j,l=u(r,.42)
 return <Player id={id} key={id} x={-.97+.79*j} clock={t} yaw={19-j*21} face={t<r?'doubt':t<r+.6?'idea':'pleased'} headPitch={21-30*l+9*p(r+.6,.46)} headYaw={-12+26*u(.86,.6)} motion={{sway:.046*Math.sin(5*t+j),drop:.026*p(r,.37),armL:{from:'show',to:'up',u:l},armR:{from:'rest',to:'up',u:u(r+.38,.42)}}}/>
 })}</>
 return <group position={[0,.264,-.27]}>
 {['landlord','groom'].map((id,j)=><Player key={id} id={id} state="clean" x={j?.407:-.412} yaw={j?-21:23} clock={t} face={t<.66?(j?'doubt':'calm'):t<1.26?(j?'idea':'blink'):t<2.25?'laugh':'pleased'} headYaw={(j?-1:1)*(20*p(.03,1.56)-22*u(1.71,.6))} headPitch={8*p(.3,.57)-8*p(1,.63)+7*p(2,.58)} motion={{drop:.03*p(1.12+.14*j,.33)+.023*p(1.55+.14*j,.29),sway:.035*Math.sin(t*4+j),armL:{from:'rest',to:j?'belly':'up',u:u(1.24,.54)},armR:{from:'hips',to:j?'up':'belly',u:u(.9,.48)}}}/>)}
 {each(80).map(j=><mesh key={j} position={[Math.sin(13*j)*1.48+.1*Math.sin(4*t+j),3.6-((t*(.95+.26*Math.sin(j))+j*.613)%5.3),.49+Math.sin(j*7)*.76]} rotation={[t*5+j,t*3,j]} scale={[.027,.01,.049]}><sphereGeometry args={[1,8,6]}/><meshStandardMaterial color={['#ffb31e','#f54558','#fff5c1'][j%3]}/></mesh>)}
 </group>
}
const root=createRoot(document.getElementById('app'))
window.frame=([s,w,h])=>new Promise((resolve,reject)=>{
 const plan=film(s),{n,where}=plan
 root.render(<div style={{width:w,height:h}}><Canvas flat shadows dpr={1} frameloop="never" gl={{preserveDrawingBuffer:true,powerPreference:'high-performance',antialias:true}}>
 <WeddingLight/><Location name={where} stacks={[2,3,10].includes(n)?1:2} occupied={n===0?'acting':false}/>
 <Story key={n} {...plan}/><Capture req={{resolve,reject,s}} plan={plan}/>
 </Canvas></div>)
})

