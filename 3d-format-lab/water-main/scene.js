import {THREE as T,RW,RH} from './lib/core.js'
import {prop} from './lib/props.js'
import {light} from './lib/sets.js'
const r=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:true})
const gl=r.getContext()
window.driver=gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)
if(!driver.includes('4050'))throw Error(driver)
r.setSize(RW,RH);r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap
const scene=new T.Scene(),cam=new T.PerspectiveCamera(47,9/16,.045,100)
scene.background=new T.Color('#9ddfff');scene.fog=new T.Fog('#dbeaf2',13,44)
light({scene},'day',{kd:[-5,7,5],ki:2.35,hi:1.4,shadowSize:9})
const pi=Math.PI,s=Math.sin,c=Math.cos
function mesh(g,m,x,y,z,parent=scene){
 const o=new T.Mesh(g,typeof m==='string'?new T.MeshStandardMaterial({color:m}):m)
 o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;parent.add(o);return o
}
function box(x,y,z,w,h,d,m,p){return mesh(new T.BoxGeometry(w,h,d),m,x,y,z,p)}
function cyl(x,y,z,rad,len,m,axis='x',n=48,p){
 const o=mesh(new T.CylinderGeometry(rad,rad,len,n),m,x,y,z,p)
 if(axis==='x')o.rotation.z=pi/2
 if(axis==='z')o.rotation.x=pi/2
 return o
}
function asset(kind,x,y,z,ry,opt={}){
 const o=prop(kind,opt);o.position.set(x,y,z);o.rotation.y=ry;scene.add(o);return o
}
let seed=26
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
function surface(col,ratio,amp){
 const cv=document.createElement('canvas');cv.width=cv.height=512
 const ctx=cv.getContext('2d');ctx.fillStyle=col;ctx.fillRect(0,0,512,512)
 for(let k=0;k<95000;k++){
 ctx.fillStyle=rand()<.5?'rgba(255,219,163,.12)':'rgba(12,6,6,.22)'
 ctx.beginPath();ctx.arc(rand()*512,rand()*512,.3+rand()**6*amp,0,pi*2);ctx.fill()
 }
 const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(...ratio)
 return new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:.009,roughness:.9})
}
const soil=surface('#905336',[7,1],5),asphalt=surface('#343741',[10,2],2),cement=surface('#b9b2a8',[8,1],2)
box(0,-.105,-5,48,.21,10,asphalt)
box(0,-.345,-5,48,.27,10,cement)
box(0,-.84,-5,48,.72,10,soil)
box(0,-4.64,-5,48,3.62,10,soil)
box(0,-2.02,-5.65,48,1.66,8.7,surface('#45271c',[13,1],4))

for(let i=-6;i<=6;i++){
 box(i*3,.006,-3.1,1.45,.012,.105,'#fff4c4')
 box(i*3,.085,-7.2,2.98,.17,2.3,cement)
}
for(let i=0;i<10;i++)box(-3,.009,-.36-.58*i,2.2,.017,.33,'#f4f0df')
box(0,.008,-.19,45,.015,.085,'#ffca33')
for(let i=-3;i<=3;i++){
 asset('apartment',i*6.6,.12,-11.5,0,{color:['#bc5c44','#e4b985','#467b87','#db865c'][Math.abs(i)%4],w:6.4,d:5.7,floors:5,seed:i+6})
 asset('tree',i*6.6-2.3,.17,-7,0,{seed:17+i,detail:.36,scale:.84})
 asset('hydrant',i*6.6+1.7,.17,-6.45,.3)
}
asset('traffic-light',-1,.17,-6.4,.9,{state:'green'})
const cab=asset('taxi',0,0,-1.54,pi/2,{lit:true}),car=asset('car',0,0,-4.57,-pi/2,{color:'#e95234'})
const blue=new T.MeshStandardMaterial({color:'#126bbb',metalness:.24,roughness:.33}),steel=new T.MeshStandardMaterial({color:'#bfced4',metalness:.48,roughness:.28}),red='#e92c21',navy='#072745'
const cover=box(0,-2.02,-.099,48,1.66,.2,soil)
const Y=-2.21,Z=-.575
for(const d of [-1,1]){
 cyl(d*6.04,Y,Z,.39,9.65,blue)
 for(const [offset,rad,len,mat] of [[1.25,.47,.12,blue],[1.36,.45,.1,blue],[1.31,.445,.026,navy],[1.62,.41,.07,steel],[2.52,.407,.09,steel]]){
 cyl(d*offset,Y,Z,rad,len,mat)
 }
 for(let j=0;j<12;j++){
 const y=Y+.427*c(j*pi/6),z=Z+.427*s(j*pi/6)
 cyl(d*1.296,y,z,.024,.294,steel)
 cyl(d*1.17,y,z,.043,.058,steel,'x',6)
 cyl(d*1.425,y,z,.043,.055,steel,'x',6)
 }
}
const water=new T.ShaderMaterial({uniforms:{time:{value:0}},vertexShader:`varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`
uniform float time;varying vec3 p;
void main(){
 float x=p.y-time*1.75;float y=p.x+.034*sin(x*4.+p.x*10.)+.016*sin(x*10.-p.x*10.)+.007*sin(x*17.+p.x*18.);
 float l=pow(.5+.5*sin(y*72.+2.*sin(2.*x+12.*y)),9.);
 float k=pow(.5+.5*cos(37.*y-1.5*x),4.);
 vec3 a=mix(vec3(.002,.12,.48),vec3(.01,.58,.98),.45+.43*cos(y*7.+x*1.2));
 gl_FragColor=vec4(a+vec3(.5,.8,1.)*(.52*l+.23*k+.28*pow(.5+.5*sin(x*13.+sin(y*45.)*2.+y*162.),14.)),1.);
 #include <colorspace_fragment>
}`})
cyl(0,Y,Z,.337,2.47,water)
const sleeve=cyl(0,Y,Z,.39,2.44,blue)
const wheel=new T.Group();scene.add(wheel);wheel.position.set(.71,-1.62,Z)
cyl(.71,-1.812,Z,.068,.56,steel,'y')
cyl(.71,-1.844,Z,.164,.22,blue,'y')
cyl(.71,-1.72,Z,.18,.055,blue,'y')
mesh(new T.TorusGeometry(.278,.038,12,56),red,0,0,0,wheel).rotation.x=pi/2
for(let j=0;j<3;j++)box(0,0,0,.54,.036,.035,red,wheel).rotation.y=j*pi/3
cyl(.24,.037,0,.031,.05,'#ffde93','y',12,wheel)
cyl(0,0,0,.074,.106,steel,'y',6,wheel)
const gx=-.55,gy=-1.616
cyl(gx,-1.807,Z,.044,.28,steel,'y')
cyl(gx,gy,Z,.268,.128,navy,'z')
cyl(gx,gy,Z+.065,.243, .028,steel,'z')
cyl(gx,gy,Z+.083,.224,.015,'#fff8df','z')
for(let j=0;j<=32;j++){
 const a=(j/32-.5)*4.5
 box(gx+.186*s(a),gy+.186*c(a),Z+.099,.009,j%4?.024:.053,.01,j>26?red:navy).rotation.z=-a
}
const needle=new T.Group();scene.add(needle);needle.position.set(gx,gy,Z+.118)
box(0,.064,0,.018,.195,.022,red,needle);cyl(0,0,0,.036,.025,navy,'z',16,needle)
const lamp=new T.PointLight('#91dfff',2,4);lamp.position.set(-.8,-2,.92);scene.add(lamp)
const cv=document.createElement('canvas');cv.width=RW;cv.height=RH
const ctx=cv.getContext('2d')
function frame(i,draw=true){
 const t=i/30,E=(a,b)=>{const q=T.MathUtils.clamp((t-a)/(b-a),0,1);return q*q*(3-2*q)}
 const drop=E(.42,1.87),punch=E(1.78,2.77),back=E(3.52,4.79),open=E(2.27,2.98)
 cab.position.x=-3+t*3.32;car.position.x=15-t*3.37
 for(const o of [cab,car])for(const part of o.children)if(Math.abs(part.position.y-.35)<.001)part.rotation.x=t*(o===cab?3.32:3.37)/.35
 wheel.rotation.y=E(1.74,2.49)*4.4;needle.rotation.z=1.95-2.85*E(2.09,2.92)+.04*s(t*19)
 sleeve.scale.y=1-open*.999;sleeve.position.x=-1.22*open;sleeve.visible=open<1;water.uniforms.time.value=t
 cover.position.y=-2.02-1.81*E(.63,1.45)
 cover.visible=t<1.45
 cam.position.set(2.28-.73*drop-1.91*punch+1.26*back,1.09-2.14*drop-.57*punch+2.57*back,3.68+1.84*drop-1.38*punch+3.39*back)
 cam.lookAt((-2.63+3.06*t)*(1-drop)+.13*drop-.06*punch+.10*back,1.14-2.545*drop-.547*punch+1.36*back,-1.54+drop*.97)
 cam.updateMatrixWorld()
 if(!draw)return [cam.position.toArray(),[needle.position,wheel.position,new T.Vector3(0,Y,Z)].map(v=>v.clone().project(cam).toArray()),open]
 r.render(scene,cam);ctx.drawImage(r.domElement,0,0)
 ctx.save();ctx.scale(RW/1080,RH/1920);ctx.textAlign='center';ctx.lineJoin='round';ctx.lineWidth=14;ctx.strokeStyle='#111623';ctx.font='900 78px Arial'
 function line(st,y,col){ctx.strokeText(st,540,y);ctx.fillStyle=col;ctx.fillText(st,540,y)}
 if(t<1.42){ctx.globalAlpha=1-E(.94,1.17);line('What’s under',1335,'white');line('the road?',1420,'#ffcf2f')}
 else {ctx.globalAlpha=E(1.64,1.89)*(1-E(4.19,4.44));ctx.font='900 68px Arial';line('Water main',1490,'white')}
 ctx.restore()
 return cv.toDataURL('image/jpeg',.96).split(',')[1]
}
window.frame=frame
