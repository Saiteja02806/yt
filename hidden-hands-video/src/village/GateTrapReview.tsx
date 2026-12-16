import React, {useLayoutEffect} from 'react';
import {createRoot} from 'react-dom/client';
import {Canvas, useThree} from '@react-three/fiber';
import {GateActor, gateRoles, type GateRole} from './GateTrapCast';
import {WeddingLight} from './WeddingFinish';
import {ShortcutSet} from './ShortcutSets';
import {StoryView,type Beat} from './ShortcutStory';

type View = {role:GateRole, yaw:number, props:boolean, face?:string, reveal?:boolean, set?:string, blocked?:boolean, cast?:boolean,eye?:[number,number,number],at?:[number,number,number],fov?:number,portrait?:boolean,cart?:boolean,marked?:boolean};
function Capture({view,done,fail}:{view:View,done:Function,fail:Function}) {
  const {scene,camera,gl}=useThree();
  useLayoutEffect(()=>{
    const frame=requestAnimationFrame(()=>{
      try {
        const ctx=gl.getContext();
        const info=ctx.getExtension('WEBGL_debug_renderer_info');
        const gpu=info && ctx.getParameter(info.UNMASKED_RENDERER_WEBGL);
        if(!/RTX 4050/.test(gpu)) throw Error(String(gpu));
        if(!view.set&&!scene.getObjectByName('GateTrap-'+view.role)) throw Error(view.role);
        camera.position.set(...(view.eye??[0,1.12,4.5] as const));
        camera.lookAt(...(view.at??[0,.807,0] as const));
        const mapPose=!view.set && view.role==='clever' && view.reveal && view.props;
        Object.assign(camera,{fov:view.fov??(mapPose?38:23),far:400});
        camera.updateProjectionMatrix();
        gl.render(scene,camera);
        done([gpu,gl.domElement.toDataURL('image/jpeg',.98).split(',')[1]]);
      } catch(e){fail(e)}
    });
    return ()=>cancelAnimationFrame(frame);
  },[view]);
  return null;
}
const root=createRoot(document.getElementById('app')!);
Object.assign(window,{shot:(view:View & {beat?:Beat,recorded?:boolean})=>new Promise((done,fail)=>{
  if(!view.set&&!Object.hasOwn(gateRoles,view.role)) throw Error(view.role);
  root.render(<div style={{width:view.portrait?1080:view.set?1920:800,height:view.portrait?1920:1200}}>
    <Canvas flat shadows dpr={1} frameloop="never" camera={{position:[0,1.12,4.5],fov:23,near:.05,far:30}}
      gl={{antialias:true,preserveDrawingBuffer:true,powerPreference:'high-performance'}}>
      {view.beat?<StoryView beat={view.beat} recorded={view.recorded}/>:view.set?<ShortcutSet estate={view.set==='estate'} blocked={view.blocked} cast={view.cast} marked={view.marked} cart={view.cart} verge={view.portrait}/>:<>
      <color attach="background" args={['#ffedcd']}/>
      <WeddingLight studio/>
      <mesh rotation={[-Math.PI/2,0,0]} receiveShadow>
        <planeGeometry args={[50,50]}/><shadowMaterial opacity={.17}/>
      </mesh>
      <GateActor key={view.role} {...view}/>
      </>}
      <Capture view={view} done={done} fail={fail}/>
    </Canvas>
  </div>);
})});
