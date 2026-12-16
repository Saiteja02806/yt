import React,{useLayoutEffect,useMemo} from 'react'
import * as T from 'three'
import {useThree} from '@react-three/fiber'
import {Actor} from 'boris:anim'
import {loadFaces,expressions} from 'boris:faces'
import {BapuraoWorld} from './BapuraoSets'
window.readyB=loadFaces().then(()=>{if(!expressions().includes('laugh'))throw Error('sprites')})
const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
const V=(...x)=>new T.Vector3(...x)
const spec={
 man:{skin:'#b9764c',hair:{type:'sweep',color:'#24191d'},acc:['mustache'],top:{type:'tee',color:'#354276'},bottom:{type:'pants',color:'#ebd7af'},shoes:'#613c2a'},
 wife:{skin:'#ba734a',hair:{type:'bun',color:'#251820'},top:{type:'tee',color:'#efa331'},bottom:{type:'skirt',color:'#126461'},shoes:'#723722'},
 friend:{skin:'#925537',hair:{type:'messy',color:'#211b1b'},top:{type:'tee',color:'#aa4b35'},bottom:{type:'pants',color:'#344054'},shoes:'#613c2a'},
 boss:{skin:'#ba8056',body:'round',hair:{type:'short',color:'#423129'},top:{type:'shirt',color:'#fff2d4'},bottom:{type:'pants',color:'#c8ae86'},acc:['mustache'],shoes:'#482a20'}
}
function mesh(parent,geo,color,p){
 const m=new T.Mesh(geo,new T.MeshStandardMaterial({color,roughness:.75,side:T.DoubleSide}));m.position.set(...p);m.castShadow=true;parent.add(m);return m
}
function make(id,x,z,ry){
 const a=new Actor(null,id==='wife'?'juno':'milo',{at:[x,z],ry,look:spec[id]})
 if(id==='wife'||id==='man'){
  const w=id==='wife',cloth=w?'#13716f':'#a04331'
  const pts=[[.16,.46,-.07],[.16,.49,.053],[.105,.415,.161],[0,.30,.185],[-.115,.19,.142],[-.158,.125,.03]]
  const path=new T.CatmullRomCurve3(pts.map(p=>V(...p)))
  const sash=mesh(a.toon.torso,new T.TubeGeometry(path,28,w?.069:.042,10,false),cloth,[0,0,0])
  sash.scale.z=.76
  if(w){const seam=mesh(a.toon.torso,new T.TubeGeometry(path,25,.009,7,false),'#4d9c91',[.023,-.024,.04]);seam.scale.z=.79}
 }
 if(id==='boss'){
   for(let i=0;i<3;i++){
    const fold=mesh(a.toon.head,new T.SphereGeometry(.27-i*.013,32,16),i===1?'#e6d6b8':'#fff2d6',[0,.17+i*.055,0])
    fold.scale.set(1,.37,1.02);fold.rotation.z=i===1?.12:-.075
   }
 }
 return a
}
function stage(k){
 let group=new T.Group(),actors=[],after=()=>{}
 function add(...args){let a=make(...args);group.add(a.root);actors.push(a);return a}
 if(k===0){
  const a=add('man',-.12,0,-.36)
  a.face('determined',0).face('effort',.41).face('determined',1.04).face('effort',1.83).face('determined',2.3).face('effort',3.12).face('confused',3.8).look(-.7,.13,4.13).blink(4.62)
  const tool=new T.Group(); a.root.add(tool)
  mesh(tool,new T.CylinderGeometry(.021,.024,.98,14),'#95512c',[0,.54,0])
  mesh(tool,new T.BoxGeometry(.188,.212,.036),'#758997',[0,.107,0])
  mesh(tool,new T.CylinderGeometry(.032,.037,.14,12),'#414759',[0,.216,0])
  const dust=Array.from({length:25},(_,i)=>mesh(a.root,new T.DodecahedronGeometry(.022+.006*(i%4)),i%2?'#8d4e27':'#bb682c',[0,0,0]))
  const apply=a.toon.apply.bind(a.toon)
  a.toon.apply=P=>{
   const t=a._lastT||0,hit=t<1.32?.54:t<2.7?1.94:3.22,h=t-hit
   const d=ease((h+.36)/.36)-ease((h-.19)/.67),look=ease((t-3.59)/.5)
   const bottom=V(.27,.38*(1-d)-.035,.71+.13*(1-d)),up=V(-.34,1,-.35-.31*(1-d)).normalize()
   let r=bottom.clone().addScaledVector(up,.94),l=bottom.clone().addScaledVector(up,.69)
   Object.assign(P,{lean:.08+.51*d,roll:.04+.07*d,bob:-.09*d,nod:.19-.18*d-.29*look,turn:-.55*look,tilt:.12*look,hRw:r.toArray(),hLw:l.toArray(),hRk:1,hLk:1,gR:'hold',gL:'hold',fR:[-.16,0,-.13],fL:[.165,0,.13]})
   if(t>=3.62){P.hRk=0;P.hLw=[.34,.72,.29];P.lean=.085;P.nod=.08-.14*look}
   apply(P)
   const right=a.root.worldToLocal(a.toon.handPos('R')),left=a.root.worldToLocal(a.toon.handPos('L'))
   const axis=right.sub(left).normalize()
   axis.lerp(V(.13,1,-.03),t>=3.62?1:0).normalize()
   tool.position.copy(left).addScaledVector(axis,-.69);tool.quaternion.setFromUnitVectors(V(0,1,0),axis)
   dust.forEach((m,i)=>{m.visible=h>0&&h<.51;m.position.set(tool.position.x+h*Math.sin(i*7)*1.15,.015+h*(1.2+i%7*.28-4*h),tool.position.z+h*Math.cos(i*7));m.scale.setScalar(Math.max(.01,1-h*1.94))})
  }
 }else if(k===1){
  let f=add('friend',-.46,0,.42),w=add('wife',.43,.07,-.45)
  f.face('smile',0).face('laugh',5.57).pose('point',5.42).pose('hips',6.6)
  w.face('sideglance',0).face('smile',7.24).face('laugh',7.67).pose('hips',6.6).pose('shrug',7.54).blink(7.41)
  for(const [a,at] of [[f,5.55],[w,7.58]]){
   const apply=a.toon.apply.bind(a.toon)
   a.toon.apply=P=>{const t=a._lastT-at,q=ease(t/.2),b=Math.sin(t*14)*q;apply({...P,nod:.05-.21*q+.085*b,lean:.08*b,bob:.03*b,turn:.24*(1-q),tilt:-.1*q})}
  }
 }else{
  const w=add('wife',-.54,k===2?4.4:1.49,k===2?Math.PI:1.04)
  if(k===2)w.walk([[-.54,1.49]],9.08,{until:12.68}).turn(1.04,12.65,{dur:.68}).face('neutral',0)
  else{
    const b=add('boss',.56,1.4,-1.04)
    b.face('annoyed',0).face('angry',14.16).pose('hips',13.48).pose({hL:[-.52,.28,.84],gL:'flat',pL:[0,0,1],lean:.1},13.91,{dur:.29}).nod(14.29)
    w.face('neutral',0).face('surprised',14.27).face('worried',14.8).pose({lean:-.14,nod:-.08},14.23)
  }
  const apply=w.toon.apply.bind(w.toon)
  w.toon.apply=P=>{let t=w._lastT,show=ease((t-12.62)/.69)-ease((t-14.21)/.43);apply({...P,hL:[.45,-.71+.22*show,.46+.18*show],gL:'hold',turn:t<12.6?.08:0})}
  const pot=mesh(group,new T.LatheGeometry([[0,-.24],[.1,-.235],[.151,-.17],[.159,-.103],[.08,-.03],[.08,0],[.098,.005],[.097,.017],[.069,.017],[.063,-.023],[.11,-.15],[0,-.203]].map(p=>new T.Vector2(...p)),36),'#a8b6c9',[0,0,0])
  pot.material.metalness=.37;pot.material.roughness=.29
  after=()=>{pot.position.copy(w.toon.handPos('L')).add(V(.079,-.019,.02).applyQuaternion(w.root.quaternion))}
 }
 return {group,actors,after}
}
export function Pilot({t}){
 const camera=useThree(s=>s.camera),k=t<5.36?0:t<9.06?1:t<13.5?2:3
 const st=useMemo(()=>stage(k),[k])
 useLayoutEffect(()=>{
   for(const a of st.actors)a.update(t)
   st.after()
   let from,to,fov=39
   if(t<3.62){from=[1.54-.32*t,1.06+.19*t,4.07-.17*t];to=[-.09,.8,.18];fov=41}
   else if(t<5.36){from=[-1.03+.18*(t-3.62),1.47,2.14-.19*(t-3.62)];to=[-.12,1.34,0];fov=34}
   else if(t<7.25){from=[.38-.31*(t-5.36),1.5,4.7-.2*(t-5.36)];to=[0,1.07,0]}
   else if(t<9.06){from=[-.39+.14*(t-7.25),1.44,2.37-.22*(t-7.25)];to=[.43,1.26,.07];fov=36}
   else if(t<13.5){const u=ease((t-9.06)/4.44);from=[1.27-u*.64,1.28+.5*u,8.38-3*u];to=[-.25,.88,st.actors[0].root.position.z-.35];fov=42}
   else {from=[.12-.17*(t-13.5),1.36,6.55-.32*(t-13.5)];to=[0,.99,1.4];fov=39}
   camera.position.set(...from);camera.lookAt(...to);camera.fov=fov;camera.near=.025;camera.far=320;camera.userData.focus=camera.position.distanceTo(V(...to));camera.updateProjectionMatrix()
 })
 return <><BapuraoWorld set={['Mark','Home','Courtyard','Courtyard'][k]} t={t}/><primitive object={st.group}/></>
}
