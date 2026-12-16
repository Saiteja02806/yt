import React,{useMemo} from 'react';
import * as THREE from 'three';
import {canvasTex,tex,rnd} from './VillageSets';
import {Firewood} from './VillageMore';

export function VillageSunlight({t=0,inside=false}){
  const late=t>=35.25 && t<38;
  return <>
    <fog attach="fog" args={[late?'#ffba85':'#ffe3bb',6,32]}/>
    <hemisphereLight args={[inside?'#a4b8ef':'#c5deff','#be835e',inside?1.13:1.39]}/>
    <directionalLight color={late?'#ffa05b':'#ffdfac'} intensity={inside?1.3:2.35}
      position={[-4,inside?12:6,3]} castShadow shadow-mapSize={[2048,2048]}
      shadow-camera-left={-5} shadow-camera-right={5} shadow-camera-top={6} shadow-camera-bottom={-6}
      shadow-normalBias={.009} shadow-bias={-.00015} shadow-radius={3}/>
    <directionalLight position={[3,3,-5]} color="#ffeabb" intensity={1.38}/>
    <directionalLight position={[2,1,5]} color="#ddeaff" intensity={.55}/>
    {inside && <pointLight position={[-.45,-1.4,.47]} intensity={late?2.5:1.7} color={late?'#ff9949':'#ffe1a0'} distance={3.4}/>}
  </>;
}

export function shade(){
  return tex('bapurao-shadow',()=>canvasTex(128,128,c=>{
    const g=c.createRadialGradient(64,64,0,64,64,64);
    g.addColorStop(0,'rgba(46,17,24,.72)');g.addColorStop(.55,'rgba(62,29,22,.38)');g.addColorStop(1,'rgba(53,26,22,0)');
    c.fillStyle=g;c.fillRect(0,0,128,128);
  }));
}
export function Contact({size=1,z=0,y=.008}){
  return <mesh position={[0,y,z]} rotation={[-Math.PI/2,0,0]}>
    <planeGeometry args={[.78*size,.45*size]}/><meshBasicMaterial map={shade()} transparent depthWrite={false}/>
  </mesh>;
}

// Irregular Voronoi cells drawn once for the sun-baked field and the shaft wall.
export function earthMap(rock=false){
  return tex('bapurao-earth-'+rock,()=>canvasTex(1024,1024,c=>{
    const n=rock?8:19,d=1024/n;
    const pt=(x,y)=>[x*d+(rnd((x+n)%n+((y+n)%n)*n+2)-.5)*d*.7,
      y*d+(rnd((x+n)%n+((y+n)%n)*n+801)-.5)*d*.7];
    c.fillStyle=rock?'#4c302b':'#a27050';c.fillRect(0,0,1024,1024);
    for(let y=-1;y<=n;y++)for(let x=-1;x<=n;x++){
      const p=[pt(x,y),pt(x+1,y),pt(x+1,y+1),pt(x,y+1)];
      const center=p.reduce(([a,b],[u,v])=>[a+u/4,b+v/4],[0,0]);
      const r=rnd(((x+n)%n)+((y+n)%n)*n);
      c.beginPath();
      p.forEach(([u,v],i)=>{
        const a=rock?.079:.012+r*.035;
        c.lineTo(u+(center[0]-u)*a,v+(center[1]-v)*a);
        const [nx,ny]=p[(i+1)%4];
        c.lineTo((nx+u)/2+(center[0]-(nx+u)/2)*a*2,(ny+v)/2+(center[1]-(ny+v)/2)*a*2);
      });
      c.closePath();
      c.fillStyle=rock?['#ad7860','#916043','#a46c4b','#805345'][Math.floor(r*4)]:['#e1b57d','#dbae77','#eabe85','#e6b87e'][Math.floor(r*4)];
      c.fill();c.strokeStyle=rock?'#c3916a':'#e7c391';c.lineWidth=rock?3:1;c.stroke();
    }
    for(let i=0;i<23000;i++){c.fillStyle=i%2?'#5d2e2129':'#fff7c53d';c.fillRect(rnd(i+4)*1024,rnd(i+27)*1024,1+3*rnd(i+844),2)}
  },rock?[2,1]:[.14,.14]));
}

export function WaterSurface({t=0,radius=1,y=.16}){
  const uniforms=useMemo(()=>({time:{value:0}}),[]);
  uniforms.time.value=t;
  return <mesh position={[0,y,0]} rotation={[-Math.PI/2,0,0]} scale={radius}>
    <circleGeometry args={[1,96]}/>
    <shaderMaterial uniforms={uniforms} vertexShader={`
      varying vec2 p;
      void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
    `} fragmentShader={`
      varying vec2 p;uniform float time;
      void main(){
        float r=length(p);float d=length(p-vec2(.11,-.04));
        float q=sin(p.x*16.+time*2.)*.03+sin(p.x*41.-time*3.)*.012;
        float wave=sin(16.*d-4.*time+q*8.+sin(5.*p.y+time));
        float shine=sin((p.y+q)*49.+sin(p.x*12.+time)+time*2.+wave+2.*sin(p.x*9.-time+p.y*11.));
        float shards=smoothstep(.14,.87,sin(21.*p.x+time+3.*wave)*sin(7.*p.y+time)+.25);
        float sky=smoothstep(-.35,.5,p.y+.15*wave+.1*sin(11.*p.x));
        vec3 col=mix(vec3(.025,.21,.28),vec3(.34,.79,.78),.26+.135*wave+.45*sky);
        col+=vec3(.14,.24,.22)*smoothstep(.78,1.,shine)*shards;
        col+=vec3(.65,.72,.57)*smoothstep(.91,1.,shine)*shards*exp(-14.*pow(abs(p.x-.2+q+wave*.16),2.));
        col*=1.-.51*smoothstep(.65,1.,r);
        gl_FragColor=vec4(pow(col,vec3(2.1)),1.);
        #include <colorspace_fragment>
      }
    `}/>
  </mesh>;
}

export function StoneLip(){
  const geo=useMemo(()=>{const s=new THREE.Shape();
    s.absarc(0,0,1.066,0,.303,false);s.absarc(0,0,.887,.303,0,true);s.closePath();
    return new THREE.ExtrudeGeometry(s,{depth:.085,bevelSegments:1,bevelSize:.008,bevelThickness:.008,curveSegments:4});
  },[]);
  return <group position={[0,.405,0]} rotation={[-Math.PI/2,0,0]}>
    {Array.from({length:20},(_,i)=><mesh castShadow receiveShadow geometry={geo} key={i} rotation={[0,0,i*Math.PI/10]}>
      <meshStandardMaterial color={['#b8977e','#caa987','#a78974','#d6b593'][i%4]} roughness={.96}/>
    </mesh>)}
  </group>;
}

// Spaced, matte flower heads above continuous foliage. No tiny moving shadow islands.
function Marigolds({position,n,seed=8}){
  const count=Math.ceil(n/2);
  return <group position={position}>{Array.from({length:count},(_,i)=>{
    const x=(i-(count-1)/2)*.134, z=i%2?.094:-.095;
    const y=.19+.085*rnd(seed+i);
    return <group key={i} position={[x,0,z]}>
      <mesh position={[0,.076,0]} scale={[.158,.103,.16]}>
        <sphereGeometry args={[1,12,8]}/><meshLambertMaterial color={i%2?'#527631':'#637e32'}/>
      </mesh>
      <mesh position={[0,.148,0]} scale={[.082,y-.116,.088]}>
        <sphereGeometry args={[1,10,8]}/><meshLambertMaterial color="#55742c"/>
      </mesh>
      <mesh position={[0,y,0]} scale={[.083,.075,.084]}>
        <sphereGeometry args={[1,16,12]}/><meshLambertMaterial color={i%3?'#ef8e20':'#f6bc3b'}/>
      </mesh>
    </group>
  })}</group>;
}

export function VillageDetail({set}){
  const dry=set==='Field',home=set==='Home'||set==='Work';
  const x=home?.6:2.2;
  return <>
    {set==='Inside'&&Array.from({length:35},(_,i)=>{
      const a=i*2.4;
      return <mesh key={i} position={[.77*Math.cos(a),-2.97,.77*Math.sin(a)]} rotation={[i,i*.45,0]} castShadow>
        <dodecahedronGeometry args={[.035+.08*rnd(i+24)]}/><meshStandardMaterial color={i%3?'#9e6d4d':'#573830'}/>
      </mesh>;
    })}
    {!dry && <>
      <group position={[x,0,-5.7]} rotation={[0,-.17,0]}>
        {[-1,1].map(i=><mesh key={i} position={[i*.084,1.07,1.67]} rotation={[Math.PI/2,0,0]}>
          <torusGeometry args={[.047,.011,6,16]}/><meshStandardMaterial color="#efaf39"/></mesh>)}
        {Array.from({length:31},(_,i)=><mesh key={i} position={[-1.86+i*.124,1.58-.18*Math.abs(Math.sin(i*Math.PI/10)),2.85]}>
          <icosahedronGeometry args={[.068,0]}/><meshToonMaterial color={i%4===0?'#52903e':i%2?'#ffbf31':'#ff7529'}/>
        </mesh>)}
        <Firewood position={[1.58,0,3.42]}/>
      </group>
      <Marigolds position={[-1.83,0,-1.48]} n={14}/>
      <Marigolds position={[2.1,0,-1.27]} n={13} seed={27}/>
    </>}
    {Array.from({length:52},(_,i)=>{
      const a=i*2.4,r=1.76+rnd(i+6)*3.5;
      const x=Math.cos(a)*r,z=Math.sin(a)*r;
      if(Math.abs(x)<1.35||z>2.4)return null;
      return <mesh key={i} position={[x,.01,z]} scale={[1,.52,.74]} rotation={[0,i,0]} castShadow>
        <dodecahedronGeometry args={[.035+rnd(i+60)*.09]}/><meshToonMaterial color={i%2?'#b88058':'#926649'}/>
      </mesh>;
    })}
  </>;
}
