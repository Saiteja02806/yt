// @ts-nocheck
import React,{useLayoutEffect,useMemo} from 'react';
import {createPortal,useThree} from '@react-three/fiber';
import * as T from 'three';
import {CashStack,DeliveryActor} from './DeliveryCast';
import {CorridorSet,CctvRoomSet,NightThrillerLight} from './DeliverySets';

// Two matched, paused views of the same rider. Use the actual rig, not a diagram.
export function EvidenceDesk(){
  const {scene,gl}=useThree();
  const pair=useMemo(()=>[new T.Scene(),new T.Scene()],[]);
  const texture=useMemo(()=>{
    const cv=document.createElement('canvas');cv.width=1440;cv.height=836;
    const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;return map;
  },[]);
  useLayoutEffect(()=>{
    scene.userData.prepareFootage=()=>{
      const canvas=texture.image,c=canvas.getContext('2d');
      c.fillStyle='#0b2527';c.fillRect(0,0,1440,836);
      const aspect=gl.domElement.width/gl.domElement.height;
      // A 1.92 m wide insert with the same physical scale on both axes.
      const fov=2*Math.atan(.96/(2.746*Math.min(1.08,aspect)))*180/Math.PI;
      const cam=new T.PerspectiveCamera(fov,aspect,.03,50);
      cam.position.set(-1.35,1.9,2.08);cam.lookAt(-1.35,.72,-.4);
      pair.forEach((world,k)=>{
        gl.render(world,cam);
        const offset=720*k,source=gl.domElement;
        const side=Math.min(source.width,source.height*1.08),height=side*650/704;
        c.drawImage(source,(source.width-side)/2,(source.height-height)/2,side,height,offset+8,82,704,650);
        c.textAlign='center';c.fillStyle='#90f8db';c.font='bold 48px Consolas';
        c.fillText(k?'OUT  23:27:04':'IN   23:26:12',offset+360,60);
        c.fillStyle=k?'#ff996e':'#ffdf8a';c.font='bold 52px Arial';
        c.fillText(k?'2 HANDS  /  HEAVY':'1 HAND  /  FLAT',offset+360,803);
      });
      texture.needsUpdate=true;
    };
    return ()=>{delete scene.userData.prepareFootage;texture.dispose()};
  },[scene,gl,pair,texture]);
  return <>
    {pair.map((world,k)=>createPortal(<>
      <NightThrillerLight mood="corridor"/><CorridorSet/>
      <DeliveryActor role="delivery" paused position={[-1.35,0,-.4]} rotY={k?-16:18}
        face={k?'worried':'calm'} walk={k?1.1:.7} lean={k?8:0} blink={false}
        propR={k?'bag_heavy':'bag_light'} />
    </>,world))}
    <CctvRoomSet replay={texture} monitorY={2.07}/>
  </>;
}

function Block({p,s,color}){
  return <mesh position={p} castShadow receiveShadow><boxGeometry args={s}/><meshStandardMaterial color={color}/></mesh>
}
export function CashRoom({empty=false}){
  return <>
    <NightThrillerLight mood="balcony"/>
    <pointLight position={[-.75,1.45,.36]} color="#ffbf68" intensity={2.5} distance={3.2}/>
    <Block p={[0,-.06,0]} s={[6,.12,6]} color="#746252"/>
    <Block p={[0,1.5,-1.35]} s={[6,3,.12]} color="#314566"/>
    {[-.9,-.42,.06,.54,1.02].map(x=><Block key={x} p={[x,1.45,-1.278]} s={[.015,2.9,.018]} color="#496184"/>)}
    <group position={[-.18,1.788,-1.244]}>
      <mesh><cylinderGeometry args={[.012,.012,.05]}/><meshStandardMaterial color="#6f381d"/></mesh>
      <mesh><circleGeometry args={[.393,64]}/><meshBasicMaterial color="#17202a"/></mesh>
      <mesh position={[0,0,.004]}><circleGeometry args={[.36,64]}/><meshBasicMaterial color="#ffedc8"/></mesh>
      {Array.from({length:12},(_,i)=><group key={i} rotation={[0,0,i*Math.PI/6]}>
        <Block p={[0,.312,.01]} s={[.015,.054,.006]} color="#281c17"/>
      </group>)}
      <group rotation={[0,0,(empty?.5:5/6)*Math.PI/6]}><Block p={[0,.094,.021]} s={[.038,.205,.012]} color="#1e242c"/></group>
      <group rotation={[0,0,empty?-Math.PI:-Math.PI/3]}><Block p={[0,.135,.035]} s={[.024,.293,.014]} color="#ab2819"/></group>
      <mesh position={[0,0,.048]}><circleGeometry args={[.033,20]}/><meshBasicMaterial color="#371b1e"/></mesh>
    </group>
    <group position={[-.584,.731,-.539]}>
      <mesh position={[0,.026,0]}><cylinderGeometry args={[.086,.11,.052,24]}/><meshStandardMaterial color="#35251a"/></mesh>
      <mesh position={[0,.19,0]}><cylinderGeometry args={[.014,.021,.32,16]}/><meshStandardMaterial color="#d49e52"/></mesh>
      <mesh position={[0,.4,0]}><cylinderGeometry args={[.108,.173,.2,24]}/><meshBasicMaterial color="#ffde95"/></mesh>
      <pointLight position={[0,.29,.038]} color="#ffb342" intensity={.53} distance={1.55}/>
    </group>
    <Block p={[-.18,.34,-.56]} s={[1.18,.68,.64]} color="#713d2c"/>
    <Block p={[-.18,.705,-.56]} s={[1.24,.05,.7]} color="#b16b3f"/>
    <Block p={[-.18,.46,.042]} s={[1.06,.04,.57]} color="#542c22"/>
    {[-.695,.335].map(x=><Block key={x} p={[x,.549,.044]} s={[.04,.2,.57]} color="#9b5633"/>)}
    <Block p={[-.18,.545,.335]} s={[1.10,.21,.036]} color="#a65c37"/>
    <Block p={[-.18,.55,.374]} s={[.226,.029,.061]} color="#efbd54"/>
    {!empty&&Array.from({length:15},(_,i)=><group key={i} position={[-.538+.22*(i%3),.506+.05*Math.floor(i/6),-.067+.224*(Math.floor(i/3)%2)]} rotation={[0,.08*(i%4-2),0]}><CashStack/></group>)}
    <DeliveryActor role={empty?'owner402':'vikram'} position={[.56,0,.095]} rotY={-47} lean={empty?7:9}
      headPitch={empty?9:12} face={empty?'shock':'smug'} armL={empty?'chest':{at:[-.18,.367,.299]}} armR={empty?'show':'hip'}
      propL={empty?null:'alibi_notes'} blink={false}/>
  </>
}
