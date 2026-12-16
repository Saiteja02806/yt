// @ts-nocheck
import React,{useLayoutEffect,useMemo} from 'react'
import {createRoot} from 'react-dom/client'
import {Canvas,useThree} from '@react-three/fiber'
import * as T from 'three'
import {Player,Location} from './HalfMoustache'
import {WeddingLight,lensPass} from './WeddingFinish'
import {blocking,stepBack,cue,pulse} from './wedding-motion.mjs'
const arm=(from,to,u)=>({from,to,u})
export function Cast({i,t}){
 const u=(a,d)=>cue(t,a,d),p=(a,d)=>pulse(t,a,d)
 if(i===0){
  const focus=u(.04,.35),startle=p(.41,.55),lift=u(.78,.48)-u(2.04,.44),turn=u(2.04,.59)
  return <Player clock={t} id="landlord" x={-.24} z={1.11} yaw={180}
   face={t<.39?'smug':t<.49?'blink':t<1.47?'shock':t<2.16?'doubt':'warning'}
   headYaw={8*focus-18*lift-32*turn} headPitch={8*focus-18*startle-5*turn}
   headRoll={6*focus-15*lift} motion={{lean:.086*focus-.2*startle-.061*turn,drop:.044*startle,sway:.038*lift,
   armL:arm('rest','hips',u(.68,.53)),armR:arm('rest','face',lift)}}/>
 }
 if(i===1){
  const b=stepBack(t),shift=p(.38,.84)-.55*p(.91,.72),halt=u(.29,.36)-u(1.58,.55)
  return <>
   <Player clock={t} id="landlord" x={-.51} z={.37} yaw={42} face={t<.36?'warning':t<1.06?'talk_warn':t<1.89?'warning':'doubt'}
    headPitch={-8*p(.03,.54)+8*p(.56,.41)-6*u(1.28,.5)} headYaw={11*u(.27,.49)}
    motion={{lean:.12*halt-.044*u(1.64,.55),armL:arm('rest','hips',u(.18,.4)),armR:arm('rest','show',halt),
    leftFoot:[-.036,0,-.067],rightFoot:[.018,0,.09]}}/>
   <Player clock={t} id="barber" x={b.x} z={b.z} yaw={b.yaw} face={t<.51?'doubt':t<.61?'blink':t<1.61?'calm':'smug'}
    headYaw={-11+12*p(.47,.67)+4*u(1.26,.41)} headPitch={7-10*u(.28,.45)+7*p(1.38,.51)}
    headRoll={4*shift-7*u(1.62,.44)} motion={{leftFoot:b.leftFoot,rightFoot:b.rightFoot,
     sway:.053*shift,lean:-.073*shift+.02*u(1.6,.56),drop:.032*p(.59,.43)+.024*p(1.04,.39),
     leftHand:[-.34,.52+.041*p(.37,.67),.119+.066*p(.75,.66)-.042*p(1.24,.52)],
     armR:arm('rest','finger',u(1.48,.49))}}/>
  </>
 }
 if(i===2){
  const down=u(.89,.54),shake=Math.sin(t*9.7)*p(.035,.88)
  return <Player clock={t} id="barber" x={.54} z={.26} yaw={-19} face={t<.73?'smug':t<.83?'blink':t<1.34?'talk_smug':'wit_smirk'}
   headYaw={-11+shake*16+17*down} headRoll={-6+10*down} headPitch={-4+10*p(.85,.5)}
   motion={{lean:.076*p(.82,.9),sway:.026*shake,leftHand:[-.34,.524,.105],
    armR:{...arm('finger','show',down),off:[.045*shake,.021*p(.3,.37),.045*down]}}}/>
 }
 if(i===3){
  const check=u(.28,.43)-u(1.04,.32),search=u(1.08,.47)
  return <group position={[0,.264,0]}><Player clock={t} id="groom" x={-.14*Math.sin(17*Math.PI/180)*search} z={-.48+.14*Math.cos(17*Math.PI/180)*search} yaw={-17}
   face={t<.93?'worried':t<1.04?'blink':t<1.56?'shock':'talk_plead'}
   headYaw={-15+36*check+39*search} headPitch={5+18*check-14*search} headRoll={-6*check+5*p(1.28,.64)}
   motion={{armR:arm('hips','show',search),armL:arm('belly','palms',check),lean:.09*check+.07*search,
     drop:.033*p(1.16,.39),sway:-.057*search,leftFoot:[-.02,.036*p(1.53,.34),-.14*search+.1*u(1.53,.34)],rightFoot:[.035,.059*p(1.06,.43),.049-.14*search+.19*u(1.06,.43)]}}/></group>
 }
 if(i===4){
  return <>{['carpenter','farmer','elder'].map((id,j)=>{
   const f=.15+j*.43,look=u(f,.36),raise=u(f+.24,.45),nod=p(f+.52,.61)
   return <Player clock={t} key={id} id={id} x={-.97+.79*j} z={-.02+.08*Math.abs(j-1)} yaw={22-19*j}
    face={t<f?'worried':t<f+.1?'blink':t<f+.95?'doubt':j===1?'talk_plead':'pleading'}
    headYaw={-13+look*(26+7*j)} headPitch={20-25*look+10*nod} headRoll={(j-1)*7*look}
    motion={{lean:.06-.09*look+.082*nod,sway:.036*nod*(j-1),leftFoot:[-.02,0,-.036],
     armR:arm('rest',j===1?'palms':'show',raise),armL:arm('rest',j===1?'palms':'hips',u(f+.03,.58))}}/>
  })}</>
 }
 const sink=u(.28,.68),plead=u(.57,.65),agree=p(1.11,.49)+.66*p(1.57,.43)
 return <Player clock={t} id="landlord" x={-.1} z={.32} yaw={13} face={t<.26?'warning':t<.39?'blink':t<1.14?'worried':'pleading'}
  headPitch={-4+14*sink+15*agree-9*u(1.57,.42)} headYaw={15-24*sink+19*u(1.09,.42)} headRoll={7*p(.29,.72)}
  motion={{lean:-.052+.12*sink+.067*agree,drop:.047*sink,sway:-.029*sink,
   leftHand:[-.362+.297*plead,.438+.17*plead+.023*agree,.062+.238*plead],
   rightHand:[.424-.359*plead,.725-.117*plead+.023*agree,.137+.163*plead],
   armL:arm('hips','pray',plead),armR:arm('up','pray',plead)}}/>
}
export function Capture({req,plan}){
 const {gl,scene,camera}=useThree()
 const paint=useMemo(lensPass,[])
 useLayoutEffect(()=>{
  const [eye,target,fov]=plan.camera
  camera.position.set(...eye);camera.lookAt(...target)
  Object.assign(camera,{near:.026,far:350,fov});camera.updateProjectionMatrix()
  const id=requestAnimationFrame(()=>{
   try{
    const g=gl.getContext(),gpu=g.getParameter(g.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)
    if(!gpu.includes('4050'))throw Error(gpu)
    camera.userData.focus=camera.position.distanceTo(new T.Vector3(...target))
    paint(gl,scene,camera,req.s)
    const bag=scene.getObjectByName('case')
    req.resolve([gpu,gl.domElement.toDataURL('image/jpeg',.957).split(',')[1],bag?bag.getWorldPosition(new T.Vector3()).toArray():null])
   }catch(e){req.reject(e)}
  })
  return ()=>cancelAnimationFrame(id)
 },[req])
 return null
}
