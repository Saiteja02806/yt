// @ts-nocheck
import React,{useMemo,useLayoutEffect} from 'react'
import * as T from 'three'
import {useThree} from '@react-three/fiber'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
const gold='#df9c36',dark='#542633',teal='#185652'
const list=n=>Array.from({length:n},(_,i)=>i)
function bead(p,s,c,k,r=[0,0,0]){
 return <mesh key={k} position={p} scale={s} rotation={r} castShadow><sphereGeometry args={[1,18,12]}/><meshStandardMaterial color={c} metalness={c===gold?.32:0} roughness={.58}/></mesh>
}
let grain
function timber(){
 if(grain)return grain
 const data=new Uint8Array(256*256*4)
 for(let i=0;i<65536;i++){
  const x=i%256/256,y=i>>8
  const phase=y*.65+.94*Math.cos(x*6.283+y*.1)+.4*Math.sin(y*.35+x*12.566)
  const b=213+18*Math.sin(phase)+8*Math.sin(phase*3)+9*Math.sin(y*2.56+x*6.283)
  data.set([b,b-4,b-12,255],i*4)
 }
 grain=new T.DataTexture(data,256,256);grain.wrapS=grain.wrapT=T.RepeatWrapping
 grain.magFilter=T.LinearFilter;grain.minFilter=T.LinearMipmapLinearFilter;grain.generateMipmaps=true;grain.needsUpdate=true;return grain
}
export function Wood({p,s,c,r=[0,0,0]}){
 const geo=useMemo(()=>new RoundedBoxGeometry(...s,2,Math.min(.023,Math.min(...s)*.19)),s)
 return <mesh geometry={geo} position={p} rotation={r} receiveShadow castShadow><meshStandardMaterial color={c} map={timber()} roughness={.68}/></mesh>
}
export function Arch(){
 return <group>
  {[-1,1].map(j=><group key={j}>
   <Wood p={[.236*j,1.119,-3.54]} s={[.455,1.642,.08]} c={teal}/>
   {[.69,1.18,1.65].map(y=><group position={[j*.236,y,-3.487]} key={y}>
    <Wood p={[0,0,0]} s={[.367,.399,.038]} c="#318078"/>
    {bead([0,0,.033],[.046,.046,.026],gold)}
   </group>)}
   <Wood p={[j*.541,1.11,-3.54]} s={[.128,1.83,.18]} c="#643326"/>
   <Wood p={[j*1.61,2.286,-1.7]} s={[.736,.126,.165]} c="#965331" r={[0,0,j*.77]}/>
   {list(9).map(i=><group key={i} position={[j*1.45,.56+i*.206,-1.72]}>
     <mesh rotation={[Math.PI/2,0,0]}><torusGeometry args={[.142,.015,8,30]}/><meshStandardMaterial color={gold}/></mesh>
   </group>)}
  </group>)}
  <Wood p={[0,2.047,-3.54]} s={[1.38,.154,.23]} c="#733823"/>
  {list(3).map(i=><Wood key={i} p={[0,.048+i*.09,-3.09-i*.162]} s={[1.65-i*.09,.094,.52]} c="#ae7157"/>)}
 </group>
}
export function Backdrop(){
 return <group position={[-1.4,0,5.85]} rotation={[0,Math.PI,0]}>
 <Wood p={[0,1.37,0]} s={[7.2,2.84,.15]} c="#448485"/>
 {list(11).map(i=><Wood key={i} p={[(i-5)*.67,1.42,.101]} s={[.042,2.84,.044]} c="#236164"/>)}
 {[.4,.55,2.47].map(y=><Wood key={y} p={[0,y,.144]} s={[7.3,.08,.066]} c="#eeae59"/>)}
 {list(39).map(i=>bead([(i-19)*.18,2.35-.34*Math.abs(Math.sin(i*.26)),.16],[.122,.125,.108],i%4?'#ffab23':'#c53929',i))}
 </group>
}
export function Finery({id,headD}){
 const h=headD
 return <group scale={h}>
 {id==='groom'&&<group position={[0,.313,.511]}>
 {list(10).map(i=>bead([.078*Math.cos(.628*i),.078*Math.sin(.628*i),0],[.033,.033,.022],gold,i))}
 {bead([0,0,.01],[.064,.066,.037],'#b11135')}
 {[-1,1].map(j=>list(9).map(i=>bead([j*(.09+.04*i),-.039*Math.sin(i*.39),-.019*i*i/6],[.025,.025,.025],'#fff0c3',j*(i+1))))}
 {bead([0,-.115,.024],[.027,.045,.024],gold)}
 </group>}
 {id==='landlord'&&<>
 {[-1,1].map(j=><group key={j} position={[j*.466,-.134,.144]}>
 {bead([0,0,0],[.042,.047,.048],gold)}
 {bead([0,-.058,0],[.028,.039,.029],'#961e29')}
 </group>)}
 {bead([.253,-.156,.412],[.015,.015,.015],'#622e25')}
 </>}
 {id==='carpenter'&&<group position={[.451,.074,.142]} rotation={[-.72,0,-.07]}>
   <mesh><cylinderGeometry args={[.018,.018,.44,10]}/><meshStandardMaterial color="#ffb827"/></mesh>
   <mesh position={[0,.216,0]}><cylinderGeometry args={[.019,.019,.066,10]}/><meshStandardMaterial color="#e76259"/></mesh>
 </group>}
 {id==='barber'&&<group position={[-.214,.322,.268]} rotation={[.15,.22,.278]}>
  {list(3).map(i=>bead([.092*i,.015*i,.012*i],[.161,.064,.089],'#27191c',i))}
 </group>}
 </group>
}
export function PortraitFloor(){
 const geo=useMemo(()=>{
  const pts=[[6,0],[-1,0],[-1.38,.073],[-1.707,.293],[-1.924,.617],[-2,1],[-2,5]]
  const v=[],tri=[]
  pts.forEach(([z,y],i)=>{v.push(-8,y,z,8,y,z);const j=2*i;if(i)tri.push(j-2,j-1,j,j,j-1,j+1)})
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(tri);g.computeVertexNormals();return g
 },[])
 return <mesh position={[0,-.005,0]} geometry={geo} receiveShadow><meshStandardMaterial color="#b1a4a3" roughness={.98} side={T.DoubleSide}/></mesh>
}
function woven(shader){
 shader.vertexShader='varying vec3 weaveP;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nweaveP=position;')
 shader.fragmentShader='varying vec3 weaveP;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  vec2 thread=vec2(weaveP.x+weaveP.z*.53,weaveP.y)*815.;
  vec2 fade=1.-smoothstep(vec2(.8),vec2(3.),fwidth(thread));
  float fold=sin(weaveP.x*77.+weaveP.z*35.+sin(weaveP.y*8.));
  diffuseColor.rgb*=.96+.038*dot(fade,sin(thread))+.064*fold;
 `)
}
export function WeddingLight({studio=false}){
 const scene=useThree(s=>s.scene)
 useLayoutEffect(()=>{scene.traverse(o=>{
   const m=o.material
   if(!m?.isMeshStandardMaterial||m.emissiveIntensity!==.19||m.userData.woven)return
   m.userData.woven=true;m.onBeforeCompile=woven;m.needsUpdate=true
 })})
 return <>
 {!studio&&<fog attach="fog" args={['#ffdfb9',5.2,23]}/>}
 <hemisphereLight args={['#e2efff','#d69774',studio?1.12:1.26]}/>
 <directionalLight position={[-3.7,5.7,3.6]} intensity={studio?1.98:2.15} color="#ffe0b4" castShadow shadow-mapSize={[2048,2048]}
 shadow-camera-left={studio?-2:-5} shadow-camera-right={studio?2:5} shadow-camera-top={studio?2.8:6} shadow-camera-bottom={studio?-1.2:-5}
 shadow-normalBias={.005} shadow-bias={-.00013} shadow-radius={3}/>
 <directionalLight position={[2,2,-4]} color="#ffe8c3" intensity={studio?2.13:1.82}/>
 <directionalLight position={[3,1,4]} color="#b5d6ff" intensity={.71}/>
 </>
}

export function lensPass(){
  const target=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,samples:4});
  target.depthTexture=new T.DepthTexture(1,1);
  const quad=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,0,1);
  const uniforms={frame:{value:target.texture},depthImage:{value:target.depthTexture},
    lens:{value:new T.Vector4()},pixel:{value:new T.Vector2()},time:{value:0}};
  quad.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    uniforms,depthTest:false,depthWrite:false,
    vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:`
      varying vec2 v;
      uniform sampler2D frame, depthImage;
      uniform vec2 pixel;
      uniform vec4 lens;
      uniform float time;
      void main(){
        float z=texture2D(depthImage,v).x;
        float dist=lens.x*lens.y/(lens.y-z*(lens.y-lens.x));
        float blur=smoothstep(.11,.88,(dist-lens.z)/lens.z)*lens.w;
        vec3 rgb=texture2D(frame,v).rgb;
        if(blur>.1){
          for(int i=0;i<16;i++){
            float n=float(i)+.5;
            vec2 delta=vec2(cos(n*2.4),sin(n*2.4))*sqrt(n/16.)*pixel*blur;
            rgb+=texture2D(frame,v+delta).rgb;
          }
          rgb/=17.;
        }
        float lum=dot(rgb,vec3(.2126,.7152,.0722));
        rgb=mix(vec3(lum),rgb,1.09);
        rgb+=vec3(.007,.005,.019)*(1.-smoothstep(.015,.35,lum));
        rgb*=1.-.23*smoothstep(.32,.74,length(v-.5));
        rgb=rgb/(1.+.13*rgb)*1.055;
        gl_FragColor=vec4(max(rgb,0.),1.);
        #include <colorspace_fragment>
      }`,
  })));
  return (gl,scene,camera,t)=>{
    const {width:w,height:h}=gl.domElement;
    target.setSize(w,h);
    uniforms.time.value=t;
    uniforms.lens.value.set(camera.near,camera.far,camera.userData.focus||4,
      (t<2.8?1.2:6.5)*w/720);
    uniforms.pixel.value.set(1/w,1/h);
    gl.setRenderTarget(target);
    gl.render(scene,camera);
    gl.setRenderTarget(null);
    gl.render(quad,cam);
  };
}
