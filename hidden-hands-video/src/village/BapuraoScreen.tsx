import React,{useLayoutEffect,useMemo} from 'react';
import {createRoot} from 'react-dom/client';
import {Canvas,useThree} from '@react-three/fiber';
import {BapuraoActor,Camera,reviewRoles} from './BapuraoCast';
import {BapuraoWorld,sets,SetCamera} from './BapuraoSets';
import {VillageSunlight} from './BapuraoDetails';
import {Story,cues,poseTime} from './BapuraoStory';
import * as THREE from 'three';

// Use actual scene depth so the background falls out of focus behind a face.
function lensPass(){
  const target=new THREE.WebGLRenderTarget(1,1,{type:THREE.HalfFloatType,samples:4});
  target.depthTexture=new THREE.DepthTexture(1,1);
  const quad=new THREE.Scene(),cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
  const uniforms={frame:{value:target.texture},depthImage:{value:target.depthTexture},
    lens:{value:new THREE.Vector4()},pixel:{value:new THREE.Vector2()},time:{value:0}};
  quad.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({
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
        float blur=smoothstep(.19,1.12,(dist-lens.z)/lens.z)*lens.w;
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
        if(time>=35.25 && time<38.) rgb*=vec3(1.05,.79,.74);
        gl_FragColor=vec4(max(rgb,0.),1.);
        #include <colorspace_fragment>
      }`,
  })));
  return (gl,scene,camera,t)=>{
    const {width:w,height:h}=gl.domElement;
    target.setSize(w,h);
    uniforms.time.value=t;
    uniforms.lens.value.set(camera.near,camera.far,camera.userData.focus||4,
      (t<=3.7||t>=38&&t<41.6?1.5:5)*w/720);
    uniforms.pixel.value.set(1/w,1/h);
    gl.setRenderTarget(target);
    gl.render(scene,camera);
    gl.setRenderTarget(null);
    gl.render(quad,cam);
  };
}
function Capture({request}) {
  const {gl,scene,camera}=useThree();
  const pass=useMemo(lensPass,[]);
  useLayoutEffect(()=>{
    requestAnimationFrame(()=>{
      if(request.id==='story')pass(gl,scene,camera,request.t);
      else gl.render(scene,camera);
      let canvas=gl.domElement;
      if(request.id==='story' && window.captioned){
        window.captionCount=(window.captionCount||0)+1;
        const out=document.createElement('canvas');
        const w=out.width=canvas.width,h=out.height=canvas.height;
        const ctx=out.getContext('2d');
        ctx.drawImage(canvas,0,0);
        const line=cues.filter(([at])=>request.t>=at).at(-1)[1];
        ctx.font='bold '+w*.056+'px "Nirmala UI"';
        const tw=Math.min(ctx.measureText(line).width,w*.89);
        ctx.fillStyle='rgba(27,15,27,.82)';
        ctx.beginPath();ctx.roundRect((w-tw)/2-w*.032,h*.863,tw+w*.064,w*.116,w*.026);ctx.fill();
        ctx.fillStyle='#ffea9c';ctx.textAlign='center';ctx.fillText(line,w/2,h*.863+w*.079,w*.89);
        canvas=out;
      }
      request.resolve(canvas.toDataURL('image/jpeg',.956).split(',')[1]);
    });
  },[request]);
  return null;
}
const root=createRoot(document.querySelector('#app'));
window.shot=(id,t,w,h)=>new Promise(resolve=>{
  const voiceTime=window.recorded?t:-1;
  if(window.recorded)t=poseTime(t);
  const req={resolve,id,t};
  root.render(<div style={{width:w,height:h}}><Canvas key={w} shadows dpr={1} frameloop="never"
    gl={{preserveDrawingBuffer:true,powerPreference:'high-performance',antialias:true}} flat
    onCreated={({gl})=>{gl.toneMapping=THREE.NoToneMapping;const g=gl.getContext();
      window.device=g.getParameter(g.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)}}>
    <VillageSunlight t={t} inside={id===6||id==='story'&&((t>=31&&t<33.8)||t>=35.25&&t<41.6)}/>
    {id==='story'?<Story t={t} voiceTime={voiceTime}/>:id==='cast'?<>
      <Camera view="lineup"/><BapuraoWorld set="Home"/>
      <group position={[0,0,0]}>{reviewRoles.map((role,i)=>
        <BapuraoActor key={role} role={role} x={(i-2.5)*.9} yaw={(2.5-i)*5} seconds={t}/>)}</group>
      <CastCamera/>
    </>:<><SetCamera set={sets[id]}/><BapuraoWorld set={sets[id]}/></>}
    <Capture request={req}/>
  </Canvas></div>);
});
function CastCamera(){
  const {camera}=useThree();
  useLayoutEffect(()=>{camera.position.set(0,1.04,4.8);camera.lookAt(0,.72,0);camera.updateProjectionMatrix()},[]);
  return null;
}
