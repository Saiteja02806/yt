import {VillageDetail, StoneLip, WaterSurface, earthMap} from './BapuraoDetails';
import React, {useLayoutEffect, useMemo} from 'react';
import * as THREE from 'three';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {useVideoConfig} from 'remotion';
import {VillageSky2, PaintedHouse, NeemTree, VillageLight2} from './VillageMore';
import {Well, Hills, ClayPots, Charpai, canvasTex, tex, rnd, stoneTex, Bush, ToddyPalm} from './VillageSets';

type Point = [number,number,number];
export const sets = ['Field','Courtyard','Home','Work','Mark','Dig','Inside','Water'] as const;
type SetName = typeof sets[number];
const cameras: Record<SetName,[Point,Point,number]> = {
  Field:[[0.65,6.35,8.6],[-0.12,0,-0.6],48],
  Courtyard:[[1.15,1.9,5.5],[0,0.9,0],43],
  Home:[[-1.15,1.55,5.7],[0,1.15,-2],44],
  Work:[[1.25,1.7,6],[0,1,-1],45],
  Mark:[[1.1,2.65,5.7],[0,0.65,0],44],
  Dig:[[1.1,2.65,5.7],[0,0.65,0],44],
  Inside:[[0,-2.46,0.8],[0,-1.97,-0.4],89],
  Water:[[1.1,2.65,5.7],[0,0.65,0],44],
};
const field: Point[] = [[-0.85,0,1.05],[1,0,-1.1],[-1.35,0,-3.6]];
const center: Point[] = [[0,0,0]];
const closed: Point[] = [];
export function SetCamera({set}: {set:SetName}) {
  const camera = useThree(s => s.camera);
  useLayoutEffect(() => {
    if (!(camera instanceof THREE.PerspectiveCamera)) return;
    const [from,to,fov] = cameras[set];
    camera.position.set(...from);
    camera.lookAt(...to);
    camera.fov=fov;
    camera.near=0.025;
    camera.far=400;
    camera.updateProjectionMatrix();
  },[camera,set]);
  return null;
}

// Cut every shaft out of the ground. A flat plane would conceal the floor and water.
function Earth({holes}: {holes:Point[]}) {
  const geometry = useMemo(() => {
    const outline = new THREE.Shape();
    outline.moveTo(-90,-90);
    outline.lineTo(-90,90);
    outline.lineTo(90,90);
    outline.lineTo(90,-90);
    outline.closePath();
    for (const [x,,z] of holes) {
      const h = new THREE.Path();
      h.absarc(x,-z,0.93,0,Math.PI*2,false);
      outline.holes.push(h);
    }
    return new THREE.ShapeGeometry(outline,24).rotateX(-Math.PI/2);
  },[holes]);
  const sand = tex('bapurao-sand',()=>{
    const map = canvasTex(512,512,(c,w,h)=>{
      c.fillStyle='#dcb37d'; c.fillRect(0,0,w,h);
      for(let i=0;i<3600;i++){
        c.fillStyle=i%2?'#b4895c':'#efd19d';
        c.fillRect(rnd(i)*w,rnd(i+8000)*h,1+3*rnd(i+4000),1.5);
      }
    });
    map.wrapS=map.wrapT=THREE.RepeatWrapping;
    map.repeat.set(0.25,0.25);
    return map;
  });
  return <mesh geometry={geometry} receiveShadow><meshToonMaterial map={holes===field?earthMap():sand}/></mesh>;
}

function Shaft({state,t=0}: {t?:number;state:'dry'|'open'|'wet'}) {
  const lined=state!=='open';
  const wall=tex('bapurao-basalt',()=>stoneTex('#907465'));
  return <group>
    <mesh position={[0,lined?-1.275:-1.5,0]} receiveShadow>
      <cylinderGeometry args={[0.93,0.88,lined?3.45:3,48,1,true]}/>
      <meshToonMaterial map={lined?wall:earthMap(true)} color={lined?'#c9bcb2':'#e7b598'} side={THREE.BackSide}/>
    </mesh>
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,-3,0]} receiveShadow>
      <circleGeometry args={[lined?0.9:5,48]}/><meshToonMaterial color="#754631"/>
    </mesh>
    {lined && <><StoneLip/>
      <mesh rotation={[-Math.PI/2,0,0]} position={[0,.45,0]}><ringGeometry args={[.92,1,48]}/><meshToonMaterial color="#a3816a"/></mesh>
      <mesh position={[0,0.225,0]} castShadow receiveShadow>
        <cylinderGeometry args={[1,1.04,0.45,48,1,true]}/>
        <meshToonMaterial map={wall} side={THREE.DoubleSide}/>
      </mesh>
      <mesh rotation={[Math.PI/2,0,0]} position={[0,0.45,0]} castShadow>
        <torusGeometry args={[0.97,0.075,8,48]}/><meshToonMaterial color="#bca58c"/>
      </mesh>
    </>}
    {state==='wet' && <WaterSurface t={t} radius={.93} y={.25}/>}
  </group>;
}

function Pump({stroke=0}) {
  return <group position={[0.85,0,1.6]} rotation={[0,-0.55,0]}>
    <mesh position={[0,1.018,0]} rotation={[Math.PI/2,0,0]} castShadow><cylinderGeometry args={[.112,.112,.19,16]}/><meshStandardMaterial color="#285465"/></mesh>
    <mesh position={[0,1.018,.104]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[.044,.044,.045,6]}/><meshStandardMaterial color="#ca8b46"/></mesh>
    {[.2,.69,.92].map(h=><mesh key={h} position={[0,h,0]}><cylinderGeometry args={[.111,.111,.044,20]}/><meshStandardMaterial color="#20455a"/></mesh>)}
    <mesh position={[0,0.52,0]} castShadow><cylinderGeometry args={[0.073,0.105,1.04,16]}/><meshToonMaterial color="#38748a"/></mesh>
    <mesh position={[0,0.06,0]}><cylinderGeometry args={[0.22,0.25,0.12,16]}/><meshToonMaterial color="#796f64"/></mesh>
    <mesh position={[-0.15,0.73,0]} rotation={[0,0,1.57]}><cylinderGeometry args={[0.04,0.04,0.3,12]}/><meshToonMaterial color="#356578"/></mesh>
    <mesh position={[-0.29,0.68,0]}><cylinderGeometry args={[0.043,0.043,0.13,12]}/><meshToonMaterial color="#356578"/></mesh>
    <group position={[0,1.02,0]} rotation={[0,0,0.95+stroke]}><mesh position={[0,-.31,0]} castShadow><boxGeometry args={[0.045,0.62,0.05]}/><meshToonMaterial color="#294654"/></mesh></group>
  </group>;
}

export function BapuraoWorld({set,stroke=0,t=0}: {t?:number;set:SetName;stroke?:number}) {
  const isField=set==='Field', privateWell=set==='Courtyard', home=set==='Home'||set==='Work';
  const excavated=set==='Dig'||set==='Inside'||set==='Water';
  return <>
    <VillageSky2/><VillageDetail set={set}/><Hills/><Earth holes={isField?field:excavated?center:closed}/>
    {[-10,-6,-1,5,9].map((x,i)=><ToddyPalm key={x} position={[x,0,-13-i]} h={5+i%3} seed={i+5}/>)}
    {[-4,-2.1,-1.55,2.7,4.5].map((x,i)=><Bush key={x} position={[x,0,isField?-6:-2.6]} s={0.48+i*.07} seed={i+14}/>)}
    <PaintedHouse position={[7,0,-11]} wall="#ca7c54" door="#476348"/>
    <NeemTree position={[-2.55,0,isField?-6:-1.9]} s={0.83} seed={7}/>
    <PaintedHouse position={[home?0.6:2.2,0,isField?-11:-5.7]} rotY={-0.17}
      wall={privateWell?'#df983f':home?'#7ebba4':'#6996be'}
      door={privateWell?'#216562':home?'#274965':'#d69536'}/>
    <PaintedHouse position={[-3.5,0,-9]} wall="#d9a485" door="#61443e" rotY={0.21}/>
    {privateWell && <><Well water={0.44} bucketDepth={0.37}/><WaterSurface t={t} radius={.73} y={.48}/></>}
    {isField && <><Pump stroke={stroke}/>{field.map(p=><group key={p[0]} position={p}><Shaft state="dry"/></group>)}</>}
    {home && <><Charpai position={[1.75,0,-1.5]} rotY={0.32}/><ClayPots position={[-1.3,0,-2.1]}/></>}
    {set==='Work' && <group position={[-1.55,0,-0.3]} rotation={[0,0.75,0]}>
      {Array.from({length:42},(_,i)=><mesh key={i} position={[(i%7)*0.33,0.066+0.135*Math.floor(i/7),0]} castShadow receiveShadow>
        <boxGeometry args={[0.318,0.124,0.17]}/><meshToonMaterial color={i%3?'#ad4c32':'#ca6741'}/>
      </mesh>)}
    </group>}
    {set==='Mark' && <group position={[-.93,0,.57]} rotation={[0,.4,0]}>
      <mesh position={[0,.105,0]} castShadow><cylinderGeometry args={[.25,.16,.19,24]}/><meshToonMaterial color="#89502b"/></mesh>
      {Array.from({length:10},(_,i)=><mesh key={i} rotation={[Math.PI/2,0,0]} position={[0,.018+.021*i,0]}>
        <torusGeometry args={[.16+i*.01,i===9?.017:.011,6,32]}/><meshStandardMaterial color={i%2?'#c68743':'#e0a85d'}/>
      </mesh>)}
      {Array.from({length:17},(_,i)=><mesh key={i} position={[.17*Math.sin(i*2.4),.203,.17*Math.cos(i*2.4)]} rotation={[i,i,0]} castShadow>
        <dodecahedronGeometry args={[.045+i%4*.011]}/><meshToonMaterial color={i%2?'#a56037':'#7d422c'}/>
      </mesh>)}
    </group>}
    {set==='Mark' && Array.from({length:28},(_,i)=><mesh key={i} position={[.17+.41*Math.sin(i*2.4),.01,.44+.18*Math.cos(i*3.8)]} rotation={[i,i*3,0]} castShadow>
      <icosahedronGeometry args={[.012+i%6*.008]}/><meshToonMaterial color={i%2?'#aa6232':'#884b2d'}/>
    </mesh>)}
    {set==='Mark' && <mesh rotation={[-Math.PI/2,0,0]} position={[0,0.006,0]}><ringGeometry args={[0.9,0.94,64]}/><meshBasicMaterial color="#fff6d7"/></mesh>}
    {excavated && <Shaft t={t} state={set==='Water'?'wet':'open'}/>}
    {set==='Water' && <ClayPots position={[1.22,0,0.1]}/>}
    {set==='Dig' && Array.from({length:18},(_,i)=><mesh key={i} position={[1.1+rnd(i)*0.49,0.055,-0.65+rnd(i+20)]} rotation={[i,0,i]} castShadow>
      <dodecahedronGeometry args={[0.08+0.13*rnd(i+40)]}/><meshToonMaterial color={i%2?'#965938':'#ac7758'}/>
    </mesh>)}
  </>;
}

export function BapuraoSet({set}: {set:SetName}) {
  const {width,height}=useVideoConfig();
  return <ThreeCanvas width={width} height={height} shadows dpr={1} gl={{antialias:true,toneMapping:THREE.NoToneMapping}}>
    <SetCamera set={set}/><VillageLight2/><BapuraoWorld set={set}/>
  </ThreeCanvas>;
}
