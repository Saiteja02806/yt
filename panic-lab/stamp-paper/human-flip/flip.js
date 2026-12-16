import {THREE as T,RW,RH} from './lib/core.js'


import {light} from './lib/sets.js'
import {prop} from './lib/props.js'
import {createPost} from './lib/post.js'
const r=new T.WebGLRenderer({powerPreference:'high-performance',preserveDrawingBuffer:true})
const gl=r.getContext()
window.driver=gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)
if(!driver.includes('4050'))throw Error(driver)
r.setSize(RW,RH);r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap
const post=createPost(r),scene=new T.Scene(),cam=new T.PerspectiveCamera(36,9/16,.04,50)
scene.background=new T.Color('#ffe6b6');scene.fog=new T.FogExp2('#ffe3b0',.052)
light({scene},'day',{kd:[-4,4,5],key:'#ffe0b1',ki:2.1,hi:1.32,ri:2.5,rim:'#ffce8a',shadowSize:2.1})
function mesh(parent,geo,c,x,y,z){
 const m=new T.Mesh(geo,typeof c==='string'?new T.MeshStandardMaterial({color:c}):c)
 m.position.set(x,y,z);parent.add(m);m.receiveShadow=true;return m
}
function bead(p,c,x,y,z,a,b=a,d=a){
 const m=mesh(p,new T.SphereGeometry(1,24,16),c,x,y,z);m.scale.set(a,b,d);return m
}
mesh(scene,new T.PlaneGeometry(40,40),'#be8957',0,0,0).rotation.x=-Math.PI/2
function place(name,x,z,scale,opts={}){
 const g=prop(name,{scale,seed:Math.round(x*13+110),...opts});scene.add(g);g.position.set(x,0,z);return g
}
place('house',1.4,-6,.85,{color:'#f2b35e',roof:'#ae4027',door:'#227970'}).rotation.y=-.28
place('tree',-1.55,-1.95,1.07,{detail:.45})
place('palm',2.45,-4,1.18)
place('palm',-2.9,-5,1.2)
for(let i=-4;i<=4;i++)place('bush',i*.83,-2.9,.82,{flowers:i%2?'#f1723e':false})
for(let j=0;j<=88;j++){
 const x=-3+j*.068,y=2.12+.19*Math.cos(x*2.7)
 bead(scene,j%7<2?'#a5232a':'#ff951c',x,y,-1.56,.058,.08,.053)
 if(j%5===0)bead(scene,'#4c782f',x,y-.125,-1.56,.041,.125,.04).rotation.z=.18
}
import {GLTFLoader} from './vendor/jsm/loaders/GLTFLoader.js'
import {attachToSkeleton} from './library/tools/anim-runtime.js'
const loader=new GLTFLoader(),load=async id=>(await loader.loadAsync('./library/characters/'+id+'.glb')).scene
const body=await load('base_f_black')
scene.add(body)
attachToSkeleton(T,body,await load('hair/hair_long'))
const V=(...a)=>new T.Vector3(...a),Q=()=>new T.Quaternion(),bone=n=>body.getObjectByName(n),pos=o=>o.getWorldPosition(V()),rot=o=>o.getWorldQuaternion(Q())
body.updateMatrixWorld(true)

const rest={}
body.traverse(o=>{if(o.isBone)rest[o.name]={p:pos(o),q:rot(o),local:o.quaternion.clone()}
 if(o.isMesh){o.frustumCulled=false;o.castShadow=true;o.receiveShadow=true}})
const skin=bone('Superhero_Female'),eyes=bone('Eyes'),brows=bone('Eyebrows')
bone('Hair_Long').material.color.set('#291e1a')
brows.material=new T.MeshStandardMaterial({color:'#241411',roughness:.95,side:T.DoubleSide})
eyes.material.roughness=.25
const soft=new T.DirectionalLight('#ffe8d5',.68);soft.position.set(1,1,5);scene.add(soft)
skin.material.roughness=.73
const attr=skin.geometry.attributes.position,base=attr.clone(),eyeBase=eyes.geometry.attributes.position.clone(),browBase=brows.geometry.attributes.position.clone()
skin.material.onBeforeCompile=sh=>{
 sh.vertexShader='varying vec3 restPos;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nrestPos=position;')
 sh.fragmentShader='varying vec3 restPos;\n'+sh.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
 vec3 p=restPos;float x=abs(p.x);
 float neck=1.484-.105*exp(-x*x*110.);
 if(p.y<neck && (x<.555||p.y<1.25)){
 float n=sin(1800.*p.x)*sin(1840.*p.y)*.07+sin(p.y*163.+p.x*44.)*.035;
 vec3 cloth=vec3(.007,.19,.165)*(1.+n);
 if(x>.512&&p.y>1.3)cloth=vec3(.32,.012,.041);
 if((x>.50&&x<.507&&p.y>1.3)||abs(p.y-neck)<.009)cloth=vec3(.94,.45,.072);
 diffuseColor.rgb=cloth;
 }else if(p.y>1.735){diffuseColor.rgb=vec3(.009,.004,.002);}else{diffuseColor.rgb*=vec3(1.04,.79,.64);}
 `)
}
const face=[]
for(let i=0;i<attr.count;i++){
 const x=base.getX(i),y=base.getY(i),z=base.getZ(i)
 if(y<1.43&&y>1.24&&z>0&&Math.abs(x)<.15)attr.setZ(i,z+.012*Math.exp(-x*x*320)*Math.sin((y-1.24)*Math.PI/.19))
 if(y>1.62&&y<1.68&&z>.046&&Math.abs(x)<.065)face.push(i)
}
skin.geometry.computeVertexNormals()
const red='#a81034',gold='#e79a36'
const anchored=(node,object)=>{node.attach(object);return object}
function onHead(c,x,y,z,a,b=a,d=a){return anchored(bone('Head'),bead(scene,c,x,y,z,a,b,d))}
onHead('#a70e1d',0,1.683,.092,.004,.005,.0023)
for(const d of [-1,1]){
 onHead(gold,.082*d,1.603,.005,.006)
 onHead(gold,.082*d,1.585,.005,.011,.014,.011)
 onHead(red,.082*d,1.569,.005,.004)
}
const skirt=new T.CylinderGeometry(.256,.126,.49,80,28, true)
const sp=skirt.attributes.position
for(let i=0;i<sp.count;i++){
 const y=sp.getY(i),ph=Math.atan2(sp.getX(i),sp.getZ(i)),k=1+.026*Math.sin(ph*17)*(.7-y)+ .136*Math.exp(-((y-.018)**2)/.011)
 sp.setXYZ(i,sp.getX(i)*k, -y, sp.getZ(i)*k*.815)
}
skirt.computeVertexNormals()
const skirtMat=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.8});skirtMat.color.setRGB(.007,.19,.165)
anchored(bone('pelvis'),mesh(scene,skirt,skirtMat,0,.898,-.016))
const scarf=[[-.13,1.39,-.11],[-.115,1.468,-.055],[-.12,1.454,.03],[-.108,1.388,.115],[-.035,1.335,.155],[.062,1.354,.15],[.123,1.423,.077],[.123,1.46,-.025],[.13,1.404,-.11]]
function ribbon(offset,width,c){
 const curve=new T.CatmullRomCurve3(scarf.map(a=>V(...a)))
 const v=[],idx=[]
 for(let i=0;i<=64;i++){
 const t=i/64,pt=curve.getPoint(t),tan=curve.getTangent(t),out=V(pt.x*.4,pt.y-1.34,pt.z+.02).normalize(),across=tan.clone().cross(out).normalize()
 for(let j=0;j<=12;j++){const u=offset+width*(j/12-.5),p=pt.clone().addScaledVector(across,u).addScaledVector(out,.005*Math.cos(u*200)+.01+(offset?.001:0))
 v.push(...p.toArray())
 const k=i*13+j;if(i*j)idx.push(k-14,k-13,k,k-14,k,k-1)}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(idx);g.computeVertexNormals()
 anchored(bone('spine_03'),mesh(scene,g,new T.MeshStandardMaterial({color:c,side:T.DoubleSide,roughness:.82}),0,0,0))
}
ribbon(0,.105,red);ribbon(.043,.005,gold);ribbon(-.043,.005,gold)
const world=(o,q)=>o.quaternion.copy(rot(o.parent).invert().multiply(q))
function delta(n,q){world(bone(n),q.multiply(rest[n].q))}
function aim(n,end,target){
 const a=bone(n),dir=target.clone().sub(pos(a)).normalize(),orig=rest[end].p.clone().sub(rest[n].p).normalize()
 delta(n,Q().setFromUnitVectors(orig,dir))
}
function arm(d,turn,flex){
 const k=d>0?'l':'r',u='upperarm_'+k,f='lowerarm_'+k,h='hand_'+k
 const grip=paper.localToWorld(V(.122*d,0,0))
 const wrist=grip.clone().add(V((.094+.024*flex)*d,-.026+.026*turn,-.074+.042*flex))
 const sh=pos(bone(u)),axis=wrist.clone().sub(sh),len=axis.length();axis.normalize()
 const a=rest[u].p.distanceTo(rest[f].p),b=rest[h].p.distanceTo(rest[f].p),along=(a*a-b*b+len*len)/(2*len)
 const el=sh.clone().addScaledVector(axis,along).addScaledVector(V(.52*d,-1,-.3).projectOnPlane(axis).normalize(),Math.sqrt(Math.max(0,a*a-along*along)))
 aim(u,f,el);aim(f,h,wrist)
 const xx=V(-.59,(.18-.34*turn)*d,.79*d).normalize(),zz=V(.035*d,1,.47*turn).projectOnPlane(xx).normalize(),yy=zz.clone().cross(xx)
 const handQ=Q().setFromRotationMatrix(new T.Matrix4().makeBasis(xx,yy,zz))
 const foreQ=rot(bone(f)).multiply(rest[f].q.clone().invert())
 const axisF=wrist.clone().sub(el).normalize()
 const rel=handQ.clone().multiply(foreQ.clone().invert())
 const twist=2*Math.atan2(V(rel.x,rel.y,rel.z).dot(axisF),rel.w)
 const wrapped=Math.atan2(Math.sin(twist),Math.cos(twist))
 delta(f,Q().setFromAxisAngle(axisF,wrapped*.68).multiply(foreQ))
 delta(h,handQ)
 for(const [j,name] of ['index','middle','ring','pinky','thumb'].entries()){
 const id=num=>name+'_'+num+'_'+k
 const thumb=j===4
 const p=grip.clone().add(V(-.024*d,thumb?.035:.028-j*.019,thumb?-.014:.022))
 p.z+=turn*(p.y-grip.y)*.58
 p.y+=.006*turn
 if(!thumb){p.x+=.031*d*flex;p.z+=.028*flex}
 const mid=grip.clone().add(V(.016*d,thumb?.024:.03-j*.019,thumb?-.015:.029))
 mid.z+=turn*(mid.y-grip.y)*.58+.032*flex
 mid.x+=.031*d*flex
 aim(id('01'),id('02'),mid)
 aim(id('02'),id('03'),p)
 aim(id('03'),id('04_leaf'),p.clone().add(V(-.019*d,.001,thumb?.005:-.008)))
 }
 return len
}
const paper=new T.Group();scene.add(paper)
function side(back){
 const cv=document.createElement('canvas');cv.width=768;cv.height=960
 const g=cv.getContext('2d'),ink=back?'#922438':'#382225'
 g.fillStyle='#ffe5ae';g.fillRect(0,0,768,960)
 for(let j=0;j<21000;j++){g.fillStyle='rgba(98,45,10,.08)';g.fillRect((j*137.87)%768,(j*j*3.14)%960,3,2)}
 g.textAlign='center';g.fillStyle=g.strokeStyle=ink;g.lineWidth=6
 g.strokeRect(23,23,722,914);g.strokeRect(36,36,696,888)
 const txt=(s,y,size)=>{g.font='bold '+size+'px Georgia';g.fillText(s,384,y)}
 if(!back){
 txt('INDIA   •   ₹100',155,72);txt('LOAN BOND',280,60);txt('2021',423,168);txt('₹2,00,000',620,100)
 for(let j=0;j<5;j++)g.fillRect(98,690+j*36,310-j%2*54,7)
 for(let j=1;j<14;j++){g.beginPath();g.ellipse(560,763,j*5,j*8,.32,0,7);g.stroke()}
 }else{
 g.translate(384,480);g.rotate(-.12);g.translate(-384,-480)
 for(let rad of [308,289]){g.beginPath();g.arc(384,480,rad,0,7);g.stroke()}
 txt('VENDOR',350,65);txt('2026',545,152);txt('SOLD',670,65)
 for(let y of [385,584])g.fillRect(125,y,518,8)
 }
 const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 const geo=new T.PlaneGeometry(.244,.305,24,24)
 const m=mesh(paper,geo,new T.MeshStandardMaterial({map,roughness:1}),0,0,back?-.001:.001)
 if(back)m.rotation.x=Math.PI
 return [geo,back?-1:1]
}
const sheets=[side(false),side(true)]
const pi=Math.PI,s=Math.sin
function frame(i,draw=true){
 const t=i/24,E=(a,b)=>{let x=T.MathUtils.clamp((t-a)/(b-a),0,1);return x*x*(3-2*x)}
 const lift=E(1.45,3.08),flip=E(3.36,4.43),swing=s(pi*flip),show=E(4.92,6.31),up=E(4.66,5.46),scan=E(.34,1.2)-up
 const x=.021*s(t*1.7)-.016*show,y=1.118+.112*lift+.032*swing+.033*show+.006*s(4*t),z=.321+.044*swing+.062*show
 paper.position.set(x,y,z);paper.rotation.set(-.42+.30*lift+pi*flip+.105*show,.19*s(t*1.4),-.1+.15*lift-.13*show,'YXZ')
 for(const [geo,dir] of sheets){
 const a=geo.attributes.position
 for(let j=0;j<a.count;j++)a.setZ(j,dir*(.005+.022*swing)*(1-(a.getX(j)/.122)**2)*(1+.5*dir*a.getY(j)/.1525))
 a.needsUpdate=true;geo.computeVertexNormals()
 }

 const blink=Math.max(0,...[.36,3.21,4.8,6.1].map(b=>Math.exp(-((t-b)**2)/.0026)))
 const shock=E(3.29,3.65)-E(4.72,5.32)
 function tilt(n,a,b,c){bone(n).quaternion.copy(rest[n].local);const q=rot(bone(n));world(bone(n),Q().setFromEuler(new T.Euler(a,b,c,'YXZ')).multiply(q))}
 tilt('spine_01',.022*scan+.009*s(t*3),.044*s(t*1.55),.024*s(1.8*t))
 tilt('spine_03',.021*show+.012*s(t*3),-.052+.032*s(t*1.88),.012*s(2*t))
 tilt('neck_01',.09*scan,.041*s(2*t),.038*s(1.7*t))
 tilt('Head',.038+.35*scan-.049*shock+.028*s(3*t),.18*(1-E(.05,.66))-.19*up+.045*s(t*2),-.06*s(2*t))
 for(const i of face){const x=Math.abs(base.getX(i)),y=base.getY(i),z=base.getZ(i),w=Math.exp(-((x-.034)**2)/.00043-((y-1.656)**2)/.00022)
 attr.setY(i,y+w*(1.654-y)*blink*1.58);attr.setZ(i,z+.006*blink*w)}
 attr.needsUpdate=true
 for(const [m,src] of [[eyes,eyeBase],[brows,browBase]]){
 const a=m.geometry.attributes.position
 for(let i=0;i<a.count;i++){
 const x=src.getX(i),y=src.getY(i),z=src.getZ(i)
 if(m===eyes){
 const v=V(x-Math.sign(x)*.0345,y-1.656,z-.059).applyEuler(new T.Euler(.32*scan,.075*s(t*4)-.10*up,0))
 a.setXYZ(i,v.x+Math.sign(x)*.0345,1.656+v.y*(1-.8*blink),v.z+.059-.014*blink)
 }else a.setY(i,y+.007*shock-.002*up+.002*s(3*t)*Math.sign(x))
 }a.needsUpdate=true
 }
 const reach=[arm(-1,s(2*pi*flip),swing),arm(1,s(2*pi*flip),swing)]
 const push=E(0,2.2),detail=E(4.83,6.46)
 cam.position.set(.28-.42*push+.19*detail,1.53+.11*push-.23*detail,2.08-.30*push-.027*detail)
 cam.lookAt(x*.49,1.354+.064*push-.032*detail,.18+.1*detail);cam.updateMatrixWorld()
 const head=pos(bone('Head')),focus=cam.position.distanceTo(head)-.13-.18*detail
 const corners=[-1,1].flatMap(a=>[-1,1].map(b=>paper.localToWorld(new T.Vector3(a*.122,b*.1525,0)).project(cam).toArray()))
 if(!draw)return [head.toArray(),corners,flip,reach]
 r.setRenderTarget(post.rtA);r.render(scene,cam);post.dof(post.rtA,cam,{focus,aperture:.41,radius:17},post.rtDA)
 post.finish(post.rtDA,{bloom:.12,sat:.95,contrast:1.02,vignette:.31,grain:.003},null,t)
 return r.domElement.toDataURL('image/jpeg',.965).split(',')[1]
}
window.frame=frame
