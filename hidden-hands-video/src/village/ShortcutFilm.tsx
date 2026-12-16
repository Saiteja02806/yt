// @ts-nocheck
import React,{useLayoutEffect} from 'react';
import {createRoot} from 'react-dom/client';
import {Canvas,useThree} from '@react-three/fiber';
import {Vector3} from 'three';
import {StoryView} from './ShortcutStory';
import {paintHMFace,HM_CAST} from './HalfMoustacheCast';
const smooth=x=>(x=Math.max(0,Math.min(1,x)),x*x*(3-2*x));
const sin=Math.sin;
function Film({q,done,fail}){
 const {scene,camera,gl}=useThree();
 useLayoutEffect(()=>{
 const handle=requestAnimationFrame(()=>{
 try{
 const ctx=gl.getContext(),gpu=ctx.getParameter(ctx.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL);
 if(!/RTX 4050/.test(gpu))throw Error(gpu);
 const {beat:b,view:[eye,at,f],start,end}=q;
 const cast=[],marker=scene.getObjectByName('Marker');
 scene.traverse(o=>{
 if(!o.name.startsWith('HM · '))return;
 const [id,cfg]=Object.entries(HM_CAST).find(([k,c])=>o.name==='HM · '+c.label);
 const body=o.children[2],head=body.children.at(-1),face=head.children[0].children[2].material;
 const base=Object.entries({landlord:{rule:'furious',dismiss:'warning',threat:'furious',offer:'worried',agreement:'worried',toll:'warning'},clever:{rule:'wit_smirk',map:'resolve',refusal:'resolve',callFather:'calm',unroll:'resolve'},elder:{plea:'pleading',punchline:'wit_smirk'},barber:{buyer:'calm',lastCall:'warning'}}).find(([k])=>k===id)?.[1][b];
 cast.push({id,cfg,body,head,face,base,orig:face.map,h:head.rotation.clone(),r:body.rotation.clone(),arms:body.children.filter(a=>a.name==='Gesture'),basket:o.parent.name==='Father'?o.parent.children[1]:null});
 });
 gl.shadowMap.autoUpdate=false; gl.shadowMap.needsUpdate=true;
 window.framesFor=([a,z,probe])=>{
 const result=[];
 for(let i=a;i<z;i++){
 const t=i/24,u=(i-start)/(end-start),p=smooth(u),s=t-start/24;
 let focus=new Vector3(...at),zoom=1+.12*p;
 if(b==='rule'){
 const reply=t>=4.08;
 focus.lerp(new Vector3(...(reply?[-1.62,1.09,3.93]:[-.54,1.14,2.89])),reply||t>2.5?1:.25);
 zoom=reply?1.6+s*.03:t>2.5?2.02+.18*sin(s*2):1.04+.28*smooth(s/2.5);
 }
 if(b==='plea'){let m=t<17.7?.3*p:1;focus.lerp(new Vector3(-1.6,1.18,1.03),m);zoom=t<17.7?1+.3*p:1.69+.28*p}
 if(b==='peg'){let m=smooth((s-1.9)/1.15);focus.lerp(new Vector3(-2.02,.32,3.52),m); zoom=1+.98*m;marker.position.y=.244+.32*(1-smooth((s-2.72)/.36))}
 if(b==='map'){let m=smooth((s-1.9)/1.05);focus.lerp(new Vector3(-.58,.74,4.27),m);zoom=1+.65*m}
 if(b==='father'){focus.x-=.4*p;zoom=1+.28*p}
 if(b==='shock')zoom=1+.34*smooth(s/.4);
 if(b==='punchline')zoom=1+.23*smooth((s-1.75)/.6);
 if(b==='blocked'||b==='harvest'||b==='toll')zoom=1.14-.14*p;
 if(b==='toll'){const m=smooth((s-4.25)/.96);focus.lerp(new Vector3(1.17,1.46,0),m);zoom+=1.05*m}
 camera.position.set(...eye);camera.position.x+=.22*(p-.5);camera.position.y+=.045*sin(u*3.14);
 camera.lookAt(focus);camera.fov=f;camera.zoom=zoom;camera.far=400;camera.updateProjectionMatrix();camera.updateMatrixWorld();
 let visible=false;
 cast.forEach(({id,cfg,body,head,face,base,orig,h,r,arms,basket},j)=>{
 const [speaker,shape]=q.lips[i-start],plant=b==='peg';
 const lip=speaker===id?shape:'';
 const phase=t*(plant?4:1.95)+j*2,beat=sin(phase)*.5+.5;
 const cue=({dismiss:.58,offer:.8,refusal:1.13,agreement:1.56,threat:.88,callFather:.7,map:1.1,buyer:1.7,lastCall:1.1})[b];
 const nod=cue===undefined?0:Math.exp(-(((s-cue)/.32)**2));
 body.rotation.copy(r);body.rotation.x+=(plant?.024:.009)*sin(phase*.7)+.015*nod+(plant?.31*smooth((s-2.45)/.64):b==='threat'?.16*smooth(s-2):0);
 body.rotation.z+=(plant?.024:.005)*sin(phase*.9);
 head.rotation.copy(h);
 head.rotation.y+=(plant?.095:.042)*sin(phase*.63)+(b==='callFather'?-.28*p:b==='map'?.18*p:0);
 if(!basket){head.rotation.x+=(plant?.055:.012)*sin(phase*1.45)+.046*nod+(b==='map'?.28*p:0);head.rotation.z+=(plant?.048:.009)*sin(phase)}
 else basket.rotation.copy(body.rotation);
 arms.forEach((arm,k)=>{
 const pivot=arm.children[0].position;
 const amp=basket||['map','agreement','buyer','phone','lastCall','threat'].includes(b)?.012:cue!==undefined?.105:.065;
 arm.rotation.x=-amp*(beat+.45*nod)+(b==='unroll'?.45*(1-p):0);
 arm.rotation.z=(k?1:-1)*amp*.6*sin(phase+k);
 arm.position.copy(pivot).sub(pivot.clone().applyEuler(arm.rotation));
 if(b==='peg'&&k===0){
 const grip=marker.parent.worldToLocal(arm.getObjectByName('Left wrist anchor').getWorldPosition(new Vector3()));
 marker.position.copy(grip).add(new Vector3(-.018,-.123,.021)).lerp(new Vector3(-2.02,.244,.21),smooth((s-2.98)/.15));
 }
 });
 if(!probe)face.map=base?paintHMFace(id,cfg,[base,(i+31*j)%73<3?'blink':'',lip].join(':')):orig;
 const pos=head.getWorldPosition(new Vector3()).project(camera);
 if(probe&&speaker===id){
   const lat=(id==='landlord'?-.425:-.35)*1.06;
   const point=y=>head.children[0].localToWorld(new Vector3(0,.508*sin(y),.508*Math.cos(y))).project(camera);
   const m=point(lat),radius=m.distanceTo(point(lat+.19));
   result.push([i,Math.round((1+m.x)*360),Math.round((1-m.y)*640),Math.round(radius*640),id,lip]);
 }
 if(!Number.isFinite(pos.length()))throw Error('pose '+i);
 if(Math.abs(pos.x)<1&&Math.abs(pos.y)<1&&pos.z<1)visible=true;
 });
 if(probe){
 const [speaker,shape]=q.lips[i-start];
 if(shape&&cast.filter(c=>c.base&&c.id===speaker).length!==1)throw Error('speaker '+speaker+' '+i);
 if(cast.length&&!visible&&!['peg','map'].includes(b)&&!(b==='toll'&&s>4.25))throw Error('framing '+b+i);continue}
 gl.render(scene,camera);result.push(gl.domElement.toDataURL('image/jpeg',.94).split(',')[1]);
 }
 return result;
 };
 done(gpu)
 }catch(e){fail(e)}
 });return ()=>cancelAnimationFrame(handle)
 },[q]);return null
}
const root=createRoot(document.getElementById('app'));
window.mount=q=>new Promise((done,fail)=>root.render(<div style={{width:q.w,height:q.w*16/9}}>
<Canvas flat shadows dpr={1} frameloop="never" camera={{near:.05,far:400}} gl={{antialias:true,preserveDrawingBuffer:true,powerPreference:'high-performance'}}>
<StoryView key={q.beat} beat={q.beat} recorded/><Film q={q} done={done} fail={fail}/>
</Canvas></div>));
