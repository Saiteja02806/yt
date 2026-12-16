// @ts-nocheck
import React,{useMemo,useEffect} from 'react'
import * as T from 'three'
import {sculptHand,palmRotation,last,gripAt,contour} from './wedding-anatomy.mjs'
const ink='#351d25'
const softSkin=new T.DataTexture(new Uint8Array([135,142,148,158,173,192,213,238]),8,1,T.RedFormat)
softSkin.minFilter=softSkin.magFilter=T.LinearFilter
softSkin.needsUpdate=true
function Solid({geometry,color,edge=0,ramp}){
 useEffect(()=>()=>geometry.dispose(),[geometry])
 return <><mesh geometry={geometry} castShadow receiveShadow>{ramp?<meshToonMaterial color={color} gradientMap={softSkin}/>:<meshStandardMaterial color={color} roughness={.84}/>}</mesh>
 {edge>0&&<mesh scale={1+edge} geometry={geometry}><meshBasicMaterial color={ink} side={T.BackSide}/></mesh>}</>
}
export function WeddingHand({ramp,radius,skin,side,along,kind,blend,prop}){
 const carry=prop?.props?.grip==='case'
 const r=radius*1.24
 const g=useMemo(()=>sculptHand(r,side,kind,blend,carry),[r,side,kind,blend?.from,blend?.to,blend?.u,carry])
 const q=palmRotation(side,along.toArray(),kind,blend,carry)
 const anchor=new T.Vector3(...gripAt(r)).applyQuaternion(q)
 return <>
   <group quaternion={q.toArray()}><Solid geometry={g} color={skin} edge={.024} ramp={ramp}/></group>
   {carry?<group position={anchor.toArray()} rotation={[0,side*Math.PI/2,0]}>{prop}</group>:prop}
 </>
}
WeddingHand.skinRamp=softSkin
function Strap({z,color,trim}){
 const h=z>.3?.213:.362
 return <group position={[0,.081,z]}>
  {Array.from({length:11},(_,i)=>{
   const t=(i+1)*Math.PI/12
   return <mesh key={i} position={[.349*Math.cos(t),(h+.017)*Math.sin(t),-.018]} scale={[.012,.012,.026]}><sphereGeometry args={[1,8,6]}/><meshStandardMaterial color={trim}/></mesh>
  })}
  <mesh castShadow scale={[.331,h,1]} rotation={[0,0,0]}>
    <torusGeometry args={[1,.072,8,28,Math.PI]}/><meshStandardMaterial color={color}/>
  </mesh>
  <mesh scale={[.341,h+.008,1]} position={[0,0,.047]}>
    <torusGeometry args={[1,.011,6,28,Math.PI]}/><meshStandardMaterial color={trim}/>
  </mesh>
 </group>
}
function Foot({side,style,skin}){
 const closed=style==='groom'||style==='landlord'
 const upper=useMemo(()=>last(side,false,closed),[side,closed])
 const sole=useMemo(()=>last(side,true),[side])
 const leather=style==='groom'?'#953528':style==='landlord'?'#632d27':'#713e2e'
 return <group>
  <group position={[0,.034,0]} scale={[1,.64,1]}><mesh geometry={sole}><meshStandardMaterial color="#a16e45"/></mesh></group>
  <Solid geometry={sole} color={ink}/><Solid geometry={upper} color={closed?leather:skin}/>
  {closed?<><Strap z={.2} color="#bf8036" trim="#f6cf79"/>
  <mesh position={[0,.464,.208]} scale={[.094,.037,.076]}><sphereGeometry args={[1,16,9]}/><meshStandardMaterial color="#d59c49" metalness={.4}/></mesh>
  {[-1,1].map(j=>[0,1,2].map(i=><mesh key={j*(i+1)} position={[j*(.042+.042*i),.284-.019*i,.415+.084*i]} rotation={[-.18,0,j*.62]} scale={[.024,.019,.078]}>
    <sphereGeometry args={[1,12,8]}/><meshStandardMaterial color="#ecb458" metalness={.3}/>
  </mesh>))}
  </>:
  <><Strap z={.49} color={leather} trim="#b88352"/><Strap z={.105} color={leather} trim="#aa774a"/>
  {[0,1,2,3,4].map(i=><mesh key={i} position={[side*(-.213+.101*i),.184-i*.004,.795-i*.023]} scale={[.067-i*.005,.064-i*.005,.089-.006*i]}>
    <sphereGeometry args={[1,12,9]}/><meshStandardMaterial color={skin}/>
  </mesh>)}</>}
 </group>
}
export function WeddingLeg({side,offset,socket,width,headD,skin,style}){
 const [dx,dy,dz]=offset
 const size=headD*.323
 const x=side*(width*.19+.015)+dx,angle=side*(style==='elder'?.16:.21)
 const ankle=new T.Vector3(x,dy+size*.27,dz)
 const mid=socket.clone().lerp(ankle,.44)
 mid.z+=.021+Math.max(dy,0)*.43
 const calf=mid.clone().lerp(ankle,.37)
 calf.z-=.008
 const g=useMemo(()=>contour([socket.toArray(),mid.toArray(),calf.toArray(),ankle.toArray()],
 [headD*.093,headD*.078,headD*.079,headD*.055]),[socket.x,socket.y,socket.z,x,dy,dz,headD])
 return <group>
  <Solid geometry={g} color={skin}/>
  <group position={[x,dy,dz]} rotation={[0,angle,0]} scale={size}>
    <Foot side={side} skin={skin} style={style}/>
  </group>
 </group>
}
