import {THREE as T,RW,RH} from './lib/core.js'
import {Toon,POSE0} from './lib/rig.js'
import {loadFaces} from './lib/faces.js'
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
light({scene},'day',{kd:[-4,5,5],key:'#ffe0b1',ki:2.45,hi:1.32,ri:2.5,rim:'#ffce8a',shadowSize:3})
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
await loadFaces()
const girl=new Toon('juno',{skin:'#cf895c',hair:{type:'bun',color:'#271823'},top:{type:'tunic',color:'#127e79',trim:'#ffbc55'},bottom:{type:'pants',color:'#f9ddaa'},limbs:{arm:1.65}})
scene.add(girl.root)
const red='#a41c3f',gold='#ffb52e'
bead(girl.head,red,0,.083,.228,.012,.013,.009)
for(const s of [-1,1]){
 bead(girl.head,gold,.238*s,-.059,.042,.014)
 bead(girl.head,gold,.238*s,-.094,.042,.025,.024,.025)
 bead(girl.head,red,.238*s,-.12,.042,.009)
}
function trim(points,c,rad){
 const curve=new T.CatmullRomCurve3(points.map(a=>new T.Vector3(...a)))
 mesh(girl.chest,new T.TubeGeometry(curve,36,rad,12,false),c,0,0,0)
}
const scarf=[[-.135,.18,-.05],[-.134,.2,.075],[-.085,.14,.15],[.01,.098,.164],[.119,.156,.105],[.13,.19,0],[.155,-.16,-.08],[.16,-.4,-.08]]
trim(scarf,red,.035);trim(scarf.map(([x,y,z])=>[x,y-.014,z+.032]),gold,.004)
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
 txt('INDIA   •   ₹100',155,72);txt('LOAN BOND',280,60);txt('2021',482,206);txt('₹2,00,000',620,100)
 for(let j=0;j<5;j++)g.fillRect(98,690+j*36,310-j%2*54,7)
 for(let j=1;j<14;j++){g.beginPath();g.ellipse(560,763,j*5,j*8,.32,0,7);g.stroke()}
 }else{
 g.translate(384,480);g.rotate(-.12);g.translate(-384,-480)
 for(let rad of [308,289]){g.beginPath();g.arc(384,480,rad,0,7);g.stroke()}
 txt('VENDOR',350,65);txt('2026',555,190);txt('SOLD',670,65)
 for(let y of [385,584])g.fillRect(125,y,518,8)
 }
 const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 const geo=new T.PlaneGeometry(.32,.40,24,24)
 const m=mesh(paper,geo,new T.MeshStandardMaterial({map,roughness:1}),0,0,back?-.001:.001)
 if(back)m.rotation.x=Math.PI
 return [geo,back?-1:1]
}
const sheets=[side(false),side(true)]
const pi=Math.PI,s=Math.sin
function frame(i,draw=true){
 const t=i/24,E=(a,b)=>{let x=T.MathUtils.clamp((t-a)/(b-a),0,1);return x*x*(3-2*x)}
 const lift=E(1.45,3.08),flip=E(3.36,4.43),swing=s(pi*flip),show=E(4.92,6.31),up=E(4.66,5.46),scan=E(.34,1.2)-up
 const x=.035*s(t*1.8)-.005*show,y=.792+.124*lift+.049*swing+.035*show+.006*s(4*t),z=.34+.047*swing+.115*show
 paper.position.set(x,y,z);paper.rotation.set(-.42+.30*lift+pi*flip+.105*show,.19*s(t*1.4),-.1+.15*lift-.13*show,'YXZ')
 for(const [geo,dir] of sheets){
 const a=geo.attributes.position
 for(let j=0;j<a.count;j++)a.setZ(j,dir*(.009+.046*swing)*(1-(a.getX(j)/.16)**2)*(1+.5*dir*a.getY(j)/.2))
 a.needsUpdate=true;geo.computeVertexNormals()
 }
 const P={...POSE0(),lean:.025+.081*scan+.041*show,bob:.005*s(3*t)-.016*swing,px:.026*s(1.42*t),twist:.085*s(1.6*t),nod:.04+.256*scan+.052*swing+.05*s(5*t)*up,turn:.19*(1-lift)-.145*up+.07*s(2*t),tilt:.093*s(t*1.96),roll:.03*s(1.6*t)}
 for(const [k,d] of [['L',1],['R',-1]]){
 P['h'+k+'w']=paper.localToWorld(new T.Vector3(.16*d,0,0)).toArray();P['h'+k+'k']=1
 }
 girl.apply(P)
 const blink=Math.max(0,...[.32,3.23,4.76,5.97].map(b=>1-Math.abs(t-b)/.086))
 girl.face.set(t<.34?'worried':t<3.26?'skeptical':t<4.77?'surprised':'determined').lids(blink).lookAt(.48*s(t*2.3)*scan-.34*up,-.56*scan)
 const push=E(0,2.2),detail=E(4.83,6.46)
 cam.position.set(.39-.56*push+.24*detail,1.37+.13*push-.35*detail,2.89-.59*push-.36*detail)
 cam.lookAt(.01+x*.54,1.085+.114*push-.082*detail,.18+.22*detail);cam.updateMatrixWorld()
 const head=girl.headPos(),focus=cam.position.distanceTo(head)-.16-.22*detail
 const corners=[-1,1].flatMap(a=>[-1,1].map(b=>paper.localToWorld(new T.Vector3(a*.16,b*.2,0)).project(cam).toArray()))
 if(!draw)return [head.toArray(),corners,flip]
 r.setRenderTarget(post.rtA);r.render(scene,cam);post.dof(post.rtA,cam,{focus,aperture:.36,radius:16},post.rtDA)
 post.finish(post.rtDA,{bloom:.15,sat:1.08,contrast:1.045,vignette:.31,grain:.003},null,t)
 return r.domElement.toDataURL('image/jpeg',.965).split(',')[1]
}
window.frame=frame
