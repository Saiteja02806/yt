import React,{useLayoutEffect} from 'react'
import {createRoot} from 'react-dom/client'
import {Canvas,useThree} from '@react-three/fiber'
import * as T from 'three'
import {Design,views,cast,sets} from './HalfMoustache'
const root=createRoot(document.getElementById('app')!)
function Camera({req}){
 const {gl,scene,camera}=useThree()
 useLayoutEffect(()=>{
   const {view,resolve,reject}=req
   const [eye,at,fov]=views[view]??(view==='detail'?[[0,1.08,1.32],[0,1.052,0],33]:[[0,1.06,3.13],[0,.749,0],32])
   camera.position.set(...eye);camera.lookAt(...at)
   Object.assign(camera,{fov,near:.024,far:350});camera.updateProjectionMatrix()
   if(['palm','knuckles','handle','open'].includes(view)){
     scene.updateMatrixWorld(true)
     const target=scene.getObjectByName(view==='handle'?'Left wrist anchor':'Right wrist anchor').getWorldPosition(new T.Vector3())
     const [offset,dy]=view==='handle'?[[-.37,.087,.247],-.06]:view==='open'?[[.184,.42,.235],-.008]:view==='knuckles'?[[-.117,.05,.41],.032]:[[.058,.067,.4],.023]
     target.y+=dy
     camera.position.copy(target).add(new T.Vector3(...offset))
     camera.lookAt(target);camera.fov=27;camera.updateProjectionMatrix()
   }
   const frame=requestAnimationFrame(()=>{
    try{
     const g=gl.getContext(),renderer=g.getParameter(g.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)
     if(!renderer.includes('4050'))throw Error(renderer)
     gl.render(scene,camera)
     resolve([renderer,gl.domElement.toDataURL('image/jpeg',.975).split(',')[1]])
    }catch(e){reject(e)}
   })
   return ()=>cancelAnimationFrame(frame)
 },[req])
 return null
}
Object.assign(window,{roles:Object.keys(cast),sets,shot:({view,role,state,angle,w,h})=>new Promise((resolve,reject)=>{
 root.render(<div style={{width:w,height:h}}><Canvas key={w+'x'+h} flat dpr={1} shadows frameloop="never"
 gl={{preserveDrawingBuffer:true,powerPreference:'high-performance',antialias:true}} onCreated={({gl})=>gl.toneMapping=T.NoToneMapping}>
 <Design view={view} role={role} state={state} angle={angle}/>
 <Camera req={{view,resolve,reject}}/>
 </Canvas></div>)
})})

