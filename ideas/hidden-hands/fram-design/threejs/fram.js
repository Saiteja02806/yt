import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const {Vector3, Color, Group, Mesh, BufferGeometry, Float32BufferAttribute} = THREE;
const v=(x,y,z)=>new Vector3(x,y,z);
const TAU=Math.PI*2;
let seed=1893;
function rand(){ seed=(Math.imul(1664525,seed)+1013904223)>>>0; return seed/4294967296; }
function range(a,b){return a+(b-a)*rand();}
function smooth(t){t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);}
const options=new URLSearchParams(location.search);
const width=Number(options.get('width'))||720, height=Math.round(width*16/9);
const renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,alpha:false,powerPreference:'high-performance'});
renderer.debug.onShaderError=(gl,program,vert,frag)=>{throw Error([gl.getProgramInfoLog(program),gl.getShaderInfoLog(vert),gl.getShaderInfoLog(frag)].join('\n'));};
renderer.setSize(width,height);renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);
const scene=new THREE.Scene(), ship=new Group(), iceBanks=[new Group(),new Group()], distant=new Group();
scene.add(ship,...iceBanks,distant);
const cam=new THREE.PerspectiveCamera(40,9/16,.10,600);
scene.fog=new THREE.FogExp2(0xaab6c8,.008);
scene.add(new THREE.HemisphereLight(0xe5ecff,0x7794a9,1.28));
const sun=new THREE.DirectionalLight(0xffc28d,2.8);sun.position.set(22,13,38);scene.add(sun);
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-29,right:29,top:26,bottom:-23,near:.1,far:110});
sun.shadow.bias=-.00019;sun.shadow.normalBias=.027;
const rim=new THREE.DirectionalLight(0x99caff,1.05);rim.position.set(-15,7,-10);scene.add(rim);
function standard(color,opts={}){return new THREE.MeshStandardMaterial({color,roughness:.8,side:THREE.DoubleSide,...opts});}
function part(group,geometry,material,pos){
 const o=new Mesh(geometry,material); if(pos)o.position.copy(pos);group.add(o);return o;
}
function beam(group,a,b,r1,r2,material,n=8){
 const delta=b.clone().sub(a);const o=part(group,new THREE.CylinderGeometry(r2,r1,delta.length(),n),material,a.clone().lerp(b,.5));
 o.quaternion.setFromUnitVectors(v(0,1,0),delta.normalize());return o;
}
function box(group,x,y,z,w,h,d,m){return part(group,new THREE.BoxGeometry(w,h,d),m,v(x,y,z));}
function rope(group,a,b,r,m,sag=0){
 const mid=a.clone().lerp(b,.5);mid.y-=sag;
 const curve=new THREE.QuadraticBezierCurve3(a,mid,b);
 return part(group,new THREE.TubeGeometry(curve,sag?7:1,r,5,false),m);
}
function blockMesh(group,points,uv,idx,m){
 const geom=new BufferGeometry();geom.setAttribute('position',new Float32BufferAttribute(points,3));
 if(uv)geom.setAttribute('uv',new Float32BufferAttribute(uv,2));
 geom.setIndex(idx);geom.computeVertexNormals();return part(group,geom,m);
}
function canvasTexture(w,h,paint,wrap=true){
 const c=document.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d'),w,h);
 const texture=new THREE.CanvasTexture(c);texture.colorSpace=THREE.SRGBColorSpace;
 if(wrap)texture.wrapS=texture.wrapT=THREE.RepeatWrapping;
 texture.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy()); return texture;
}
// Weathered boards have longitudinal grain, caulk, staggered butt joints and iron fastenings.
function strakes(){
 return canvasTexture(2048,1024,(g,w,h)=>{
  for(let j=0;j<16;j++){
   const y=64*j,light=range(29,36);g.fillStyle='hsl(22 26% '+light+'%)';g.fillRect(0,y,w,64);
   g.save();g.beginPath();g.rect(0,y,w,64);g.clip();
   for(let i=0;i<335;i++){
    const x=range(-150,w),py=y+range(0,64),len=range(28,430),bend=range(-5,5);
    g.beginPath();g.moveTo(x,py);g.bezierCurveTo(x+len*.34,py+bend,x+len*.72,py-bend,x+len,py+.5*bend);
    g.lineWidth=range(.6,2.4);g.strokeStyle=rand()<.53?'rgba(22,20,23,.13)':'rgba(238,173,112,.095)';g.stroke();
   }
   g.fillStyle='#322e2e';g.fillRect(0,y,w,3);g.fillStyle='rgba(220,170,120,.47)';g.fillRect(0,y+3,w,2);
   for(let q=0;q<4;q++){
    const x=(q*512+j*173)%w;g.fillStyle='#443732';g.fillRect(x,y+2,3,62);
    for(let a of [-12,13])for(let dy of [14,49]){
     g.fillStyle='rgba(51,41,38,.80)';g.beginPath();g.ellipse(x+a,y+dy,3.9,3.2,0,0,TAU);g.fill();
     g.fillStyle='rgba(186,142,98,.63)';g.fillRect(x+a-2,y+dy-2,2.5,1.5);
    }
   }g.restore();
  }
 });
}
const plank=strakes(), hullWood=standard(0xf5dfc7,{map:plank,bumpMap:plank,bumpScale:.035});
const wetWood=standard(0x8a9da1,{map:plank,roughness:.39});
// Freeze splash and a tide-darkened band remain attached to the hull as the ship lifts.
for(const mat of [hullWood,wetWood]){
 mat.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 hullPos;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nhullPos=position;');
  shader.fragmentShader='varying vec3 hullPos;\n'+noiseGLSL+shader.fragmentShader;
  shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   vec2 p=hullPos.zy;
   float iceNoise=.56*noise2(p*vec2(1.9,5.3))+.28*noise2(p*vec2(7.7,16.))+.16*noise2(p*43.);
   float band=1.-smoothstep(.055,.48,abs(hullPos.y-.18-.09*sin(p.x*2.1)));
   float crust=smoothstep(.40,.70,iceNoise+.15*band-.19*noise2(vec2(p.x*.84,1.7)))*band;
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.43,.57,.60),crust*.83);
   float scrub=noise2(p*vec2(.82,18.))*.65+noise2(p*vec2(3.0,82.))*.35;
   float rub=(1.-smoothstep(.18,.86,abs(p.y-.44-.11*sin(p.x*.74))))*smoothstep(.57,.81,scrub);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.22,.18,.14),rub*.40);
  `);
 };
}
const tar=standard(0x322f32), darkTimber=standard(0x543728), brightTimber=standard(0xae8053), spar=standard(0xb9976b);
const ivory=standard(0xe5cfaa), snowPaint=standard(0xdde4dc), brass=standard(0xad8748,{metalness:.42}), blackIron=standard(0x343b3c,{metalness:.38});
const cord=standard(0x463e36), running=standard(0x87765d), canvas=standard(0xd7c7ad);
const glass=standard(0xf1ae5e,{emissive:0xff9d39,emissiveIntensity:.95});
const deckWood=standard(0xf7e0bf,{map:plank});
function profile(z,y){
 // Stations narrow towards both ends. At the stem the waterline is shorter than the rail.
 const t=Math.max(.00001,Math.min(.99999,(z+19.5)/39));
 const waist=Math.pow(Math.sin(Math.PI*t),.72)*(1.0+.07*Math.sin(TAU*t));
 const u=Math.max(.001,Math.min(1,(y+5)/7.6));
 return 5.5*waist*Math.pow(Math.sin(u*Math.PI*.5),.94);
}
const sheer=z=>2.37+.94*Math.pow(Math.abs(z/19.5),2.8)+.18*z/19.5;
function station(z,y){
 const t=z/19.5;
 return z-Math.sign(t)*Math.pow(Math.abs(t),3.6)*.105*Math.pow(Math.max(0,sheer(z)-y),1.75);
}
function at(z,y,side=1){return v(side*profile(z,y),y,station(z,y));}
function skin(side,low,high,material,rows){
 const pos=[],uv=[],idx=[];const nz=90;
 for(let j=0;j<=rows;j++)for(let k=0;k<=nz;k++){
  const z=-19.5+39*k/nz,y=THREE.MathUtils.lerp(low(z),high(z),j/rows);
  pos.push(...at(z,y,side).toArray());uv.push((z+20)/13,y/3.8);
  if(j&&k){let i=j*(nz+1)+k;idx.push(i-nz-2,i-nz-1,i,i-nz-2,i,i-1);}
 }
 if(side<0)idx.reverse();
 blockMesh(ship,pos,uv,idx,material);
}
function alongHull(yfun,side,r,m,offset=0){
 const pts=[];
 for(let i=0;i<=65;i++){const z=-19.49+i*38.98/65;const p=at(z,yfun(z),side);p.x+=side*offset;pts.push(p);}
 return part(ship,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),76,r,6,false),m);
}
for(const s of [-1,1]){
 skin(s,()=>-4.99,()=>.12,wetWood,11);skin(s,()=>.12,sheer,hullWood,12);
 alongHull(z=>sheer(z)-.04,s,.115,brightTimber);alongHull(z=>sheer(z)-.31,s,.092,ivory,.018);
 alongHull(z=>sheer(z)-.55,s,.075,tar,.018);alongHull(z=>sheer(z)-.81,s,.042,brightTimber);
 // Scuppers interrupt the pale sheer, letting the eye read the curve.
 for(let z=-16;z<=17;z+=1.62){
  const p=at(z,sheer(z)-.49,s); p.x+=s*.034;
  const hole=box(ship,p.x,p.y,p.z,.08,.105,.31,tar);
  hole.rotation.y=Math.atan((profile(z+.08,p.y)-profile(z-.08,p.y))/.16)*s;
 }
}
// Deck crown shares the stations of the shell.
{
 const pos=[],uv=[],idx=[];for(let i=0;i<=90;i++){
  let z=-19.49+38.98*i/90;for(let k=0;k<5;k++){
   const x=(k-2)/2*profile(z,sheer(z));pos.push(x,sheer(z)+.045+.085*(1-Math.abs(k-2)/2),z);
   uv.push(z/11,x/3.7);if(i&&k){let n=5*i+k;idx.push(n-6,n-5,n,n-6,n,n-1);}
  }
 }blockMesh(ship,pos,uv,idx,deckWood);
}
for(let end of [-19.49,19.49]){
 const pts=[];for(let i=0;i<=20;i++){const y=-4.88+(sheer(end)+4.88)*i/20;pts.push(at(end,y,0));}
 part(ship,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),30,.115,8,false),darkTimber);
}
for(const s of [-1,1]){
 let prev;
 for(let i=0;i<=30;i++){
  const z=-18.5+i*36.9/30,p=at(z,sheer(z),s),q=p.clone().add(v(0,.71,0));
  beam(ship,p,q,.055,.047,ivory);if(prev){beam(ship,prev,q,.066,.066,brightTimber);beam(ship,prev.clone().add(v(0,-.34,0)),q.clone().add(v(0,-.34,0)),.026,.026,cord);}prev=q;
 }
}
function cabin(z,w,d,h){
 const y=2.52;box(ship,0,y+h/2,z,w,h,d,ivory);
 for(let zz=z-d/2+.28;zz<z+d/2-.12;zz+=.83)for(let s of [-1,1]){
  box(ship,s*(w/2+.025),y+.65*h,zz,.075,.62,.58,darkTimber);
  box(ship,s*(w/2+.071),y+.65*h,zz,.032,.47,.44,glass);
  box(ship,s*(w/2+.1),y+.65*h,zz,.03,.47,.035,brass);
 }
 box(ship,0,y+h+.03,z,w+.26,.17,d+.34,darkTimber);
 box(ship,0,y+h+.14,z,w+.29,.075,d+.37,snowPaint);
 for(let s of [-1,1]){
   for(let u=0;u<=6;u++)box(ship,s*(w/2+.013),y+.08+u*h/8,z,.032,.015,d,brightTimber);
   box(ship,s*(w/2+.04),y+.20,z,.08,.11,d+.08,brightTimber);
 }
 for(let zz of [z-d/2+.07,z+d/2-.07])for(let s of [-1,1]){
   box(ship,s*(w/2+.022),y+h/2,zz,.09,h,.12,ivory);
 }
}
cabin(-7.4,5.6,5.5,1.76);cabin(2,4.1,3.4,1.16);
// Open clinker-built boats with sheer at either end, thwarts and visible interiors.
for(const side of [-1,1]){
 const bx=side*3.48,bz=-5.2,by=3.70;
 for(let flank of [-1,1])for(let strake=0;strake<4;strake++){
  const p=[],uv=[],ix=[];for(let j=0;j<=25;j++){
   const t=j/25,b=Math.sin(t*Math.PI)**.71;
   for(let k of [strake,strake+1]){
    let f=k/4;p.push(bx+flank*b*(.13+.54*f),by+.49*f+.29*(1-b),bz+(t-.5)*5.05);
    uv.push(t*1.8,f); }
   if(j){let n=2*j;ix.push(n-2,n-1,n+1,n-2,n+1,n);}
  }blockMesh(ship,p,uv,ix,strake%2?brightTimber:darkTimber);
 }
 for(let j of [-1.05,0,1.05])box(ship,bx,by+.35,bz+j,1.04,.092,.21,brightTimber);
 for(let j of [-1.60,1.60]){
  rope(ship,v(bx+side*.69,3.05,bz+j),v(bx+side*.69,5.1,bz+j),.043,blackIron);
  rope(ship,v(bx+side*.69,5.1,bz+j),v(bx,4.95,bz+j),.043,blackIron,.06);
  beam(ship,v(bx,4.95,bz+j),v(bx,by+.32,bz+j),.024,.024,running);
 }
}
beam(ship,v(.75,3.1,-2.45),v(.75,7.15,-2.53),.45,.40,tar);
beam(ship,v(.75,6.8,-2.53),v(.75,6.97,-2.53),.423,.423,brass);
const mastSpecs=[[-12.3,14.2],[-2.1,21.3],[9.0,18.6]];
for(const [z,h] of mastSpecs){
 const foot=v(0,sheer(z)+.08,z),top=v(0,h,z-.60);
 beam(ship,foot,top,.215,.085,spar,12);
 for(let level of [.39,.65,.83]){let p=foot.clone().lerp(top,level);beam(ship,p,p.clone().add(v(0,.17,0)),.176*(1-level*.47),.176*(1-level*.47),tar);}
 for(const side of [-1,1]){
  let knots=[];for(let i=0;i<4;i++){
   const zz=z-1.9+i*.85, p=at(zz,sheer(zz)+.08,side);p.x*=.98;
   const t=foot.clone().lerp(top,.76);rope(ship,p,t,.033,cord);knots.push(p);
   beam(ship,p,p.clone().add(v(0,.29,0)),.085,.082,darkTimber);
  }
  let up=foot.clone().lerp(top,.76);for(let i=1;i<20;i++){
   let u=i/24;beam(ship,knots[0].clone().lerp(up,u),knots[3].clone().lerp(up,u),.017,.017,cord,5);
  }
 }
 const boomA=v(0,4.45,z-.32),boomB=v(0,4.8,z-5.8);
 beam(ship,boomA,boomB,.112,.079,spar);rope(ship,top,boomB,.024,running,.18);
 const yard=foot.clone().lerp(top,.62), span=z>0?4.4:2.6;
 beam(ship,yard.clone().add(v(-span,0,0)),yard.clone().add(v(span,0,.26)),.077,.077,darkTimber);
 if(z>0){
  for(let j=0;j<11;j++){
   const x=-span+(2*j+1)*span/11;
   const roll=part(ship,new THREE.SphereGeometry(1,12,7),canvas,yard.clone().add(v(x,-.12,.13)));
   roll.scale.set(span/9,.135+.045*Math.cos(j*1.3),.17);
  }
 }
}
const bowTip=v(0,4.75,23.0);
beam(ship,v(0,3.16,15.15),bowTip,.175,.088,spar);
for(let j=0;j<4;j++){const t=.45+.14*j;const p=v(0,3.16,15.15).lerp(bowTip,t);beam(ship,p,p.clone().add(v(0,.024,.114)),.123,.123,cord);}
rope(ship,v(0,18.6,8.4),bowTip,.032,cord,.10);
rope(ship,v(0,15.5,8.5),v(0,4.46,21.5),.028,running,.13);
rope(ship,bowTip,v(0,.82,station(19.49,.82)),.030,cord,.09);
rope(ship,v(0,18.6,8.4),v(0,21.3,-2.7),.03,cord,.20);
rope(ship,v(0,21.3,-2.7),v(0,14.2,-12.9),.03,cord,.20);
// Grated hatches, capstan and turned bollards on the forecastle.
for(let z of [5.7,11.6]){
 box(ship,0,sheer(z)+.25,z,2.2,.4,1.35,darkTimber);
 for(let i=-5;i<=5;i++)box(ship,i*.18,sheer(z)+.46,z,.07,.06,1.19,brightTimber);
}
for(let side of [-1,1]){
 let p=at(14,sheer(14),side);p.x*=.72;
 for(let dz of [0,.55]){let a=p.clone().add(v(0,.08,dz));beam(ship,a,a.clone().add(v(0,.49,0)),.11,.13,tar);}
}
const nameMap=canvasTexture(1024,170,(g,w,h)=>{
 g.fillStyle='#273337';g.fillRect(0,0,w,h);g.strokeStyle='#b99560';g.lineWidth=7;g.strokeRect(10,10,w-20,h-20);
 g.font='bold 123px Georgia';g.textAlign='center';g.fillStyle='#e6c790';g.fillText('F R A M',w/2,126);
},false);
const nameMat=standard(0xffffff,{map:nameMap});
for(let s of [-1,1]){
 const p=at(14.8,sheer(14.8)-.9,s),t=at(14.9,sheer(14.9)-.9,s).sub(p).normalize();
 const n=v(s*t.z,0,-s*t.x).normalize();p.addScaledVector(n,.055);
 const plaque=part(ship,new THREE.PlaneGeometry(2.75,.48),nameMat,p);
 plaque.lookAt(p.clone().add(n));
}
// Polished inner lip and the last two cable links show the depth of the hawse.
const hawseZ=17.9, hawseHeight=1.07;
const marker=at(hawseZ,hawseHeight);
for(let s of [-1,1]){
 const p=at(hawseZ,hawseHeight,s),delta=at(hawseZ+.04,hawseHeight,s).sub(p);
 const outward=v(s*delta.z,0,-s*delta.x).normalize();p.addScaledVector(outward,.09);
 const ring=part(ship,new THREE.TorusGeometry(.22,.057,9,28),blackIron,p);
 ring.lookAt(p.clone().add(outward));
 const hole=part(ship,new THREE.CircleGeometry(.21,32),standard(0x10171b),p.clone().addScaledVector(outward,-.015));hole.quaternion.copy(ring.quaternion);
 const worn=standard(0x7d8380,{metalness:.44,roughness:.48});
 const lip=part(ship,new THREE.TorusGeometry(.172,.009,6,34),worn,p.clone().addScaledVector(outward,.03));lip.quaternion.copy(ring.quaternion);
 for(let j=0;j<2;j++){
  const local=v(.032-j*.038,-.046-j*.055,.017+j*.014).applyQuaternion(ring.quaternion);
  const link=part(ship,new THREE.TorusGeometry(.056,.014,7,18),worn,p.clone().add(local));link.scale.set(.75,1.28,1);
  link.quaternion.copy(ring.quaternion);link.rotateZ(-.34+j*.40);link.rotateY(j*.88);
 }
 for(let i=0;i<8;i++){const a=i*TAU/8;const offset=v(.245*Math.cos(a),.245*Math.sin(a),.031).applyQuaternion(ring.quaternion);
  part(ship,new THREE.SphereGeometry(.024,8,5),brass,p.clone().add(offset));}
}
// Batching keeps a full schooner with individual spars, fastenings and rigging playable.
function batch(parent){
 const groups=new Map();for(const obj of [...parent.children]){
  if(!obj.isMesh)continue;obj.updateMatrix();const geo=obj.geometry.index?obj.geometry.toNonIndexed():obj.geometry.clone();
  geo.applyMatrix4(obj.matrix);if(!geo.attributes.uv)geo.setAttribute('uv',new Float32BufferAttribute(new Float32Array(geo.attributes.position.count*2),2));
  const list=groups.get(obj.material)||[];list.push(geo);groups.set(obj.material,list);
  parent.remove(obj);obj.geometry.dispose();
 }
 for(const [mat,geos] of groups){const merged=mergeGeometries(geos);part(parent,merged,mat);geos.forEach(g=>g.dispose());}
}
batch(ship);
for(const m of ship.children){m.castShadow=true;m.receiveShadow=true;}
// Tessellate each sheet in clearance/length coordinates. The clipped cell boundaries are shared,
// then bevelled and separated into dark leads. Close banks follow the actual shell at ice level.
function widthAtWorldZ(worldZ,y){
 if(worldZ<station(-19.5,y)||worldZ>station(19.5,y))return 0;
 let a=-19.5,b=19.5;for(let i=0;i<18;i++){let m=(a+b)/2;if(station(m,y)<worldZ)a=m;else b=m;}
 return profile((a+b)/2,y);
}
function clip(poly,nx,nz,k){
 let out=[];for(let i=0;i<poly.length;i++){
  const a=poly[i],b=poly[(i+1)%poly.length],da=a[0]*nx+a[1]*nz-k,db=b[0]*nx+b[1]*nz-k;
  if(da<=0)out.push(a);
  if((da<0)!==(db<0)){let t=da/(da-db);out.push([a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])]);}
 }return out;
}
const frost=canvasTexture(512,512,(g,w,h)=>{
 g.fillStyle='#e1e6e8';g.fillRect(0,0,w,h);
 for(let i=0;i<26000;i++){g.fillStyle=rand()<.5?'rgba(87,124,153,.12)':'rgba(255,255,255,.43)';g.fillRect(rand()*w,rand()*h,range(.5,4),range(.6,2));}
 for(let i=0;i<530;i++){let x=rand()*w,y=rand()*h;
 g.strokeStyle='rgba(139,168,187,.14)';g.lineWidth=range(.5,2);g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+12,y-6,x+range(17,51),y-range(4,12));g.stroke();}
});
const iceMat=standard(0xffffff,{map:frost,vertexColors:true,roughness:.76,bumpMap:frost,bumpScale:.04});
iceMat.onBeforeCompile=shader=>{
 shader.vertexShader='varying vec3 icePoint;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nicePoint=position;');
 shader.fragmentShader='varying vec3 icePoint;\n'+noiseGLSL+shader.fragmentShader;
 shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
  vec2 coord=icePoint.xz+vec2(.47,-.32)*icePoint.y;
  float drift=noise2(coord*vec2(.56,1.12))*.56+noise2(coord*2.6)*.29+noise2(coord*9.3)*.15;
  float exposed=smoothstep(.49,.71,drift);
  diffuseColor.rgb*=mix(vec3(1.04,1.04,1.04),vec3(.49,.70,.83),exposed*.79);
  float seam=noise2(coord*vec2(1.12,.57)+.21*sin(coord.yx*4.));
  float hairline=1.-smoothstep(.003,.016,abs(seam-.53));
  float streak=noise2(coord*vec2(7.2,1.05)+.13*sin(coord.yx*6.));
  float scuff=smoothstep(.51,.76,streak)*smoothstep(.36,.56,drift);
  diffuseColor.rgb*=1.-hairline*.33*smoothstep(.40,.62,drift);
  diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.63,.82,.92),scuff*.62);
 `);
};
const darkIce=new Color('#345e78'),midIce=new Color('#80aabc'),lipIce=new Color('#cedde2');
function icePiece(parent,outline,peak,base,thick,options={}){
 const cx=outline.reduce((a,p)=>a+p[0],0)/outline.length,cz=outline.reduce((a,p)=>a+p[1],0)/outline.length;
 const size=options.size||1, margin=options.margin??.02,topColor=new Color().setHSL(range(.53,.61),range(.05,.105),range(.79,.94),THREE.SRGBColorSpace);
 const verts=[],cols=[],uv=[],inds=[];
 function vertex(x,y,z,color){verts.push(x,y,z);cols.push(color.r,color.g,color.b);uv.push(x*.67,z*.67);}
 for(let layer=0;layer<4;layer++)for(const [ox,oz] of outline){
  const dx=ox-cx,dz=oz-cz,len=Math.max(.035,Math.hypot(dx,dz));
  const broken=.5+.5*Math.sin(ox*21.24+oz*31.92);
  const bevel=[.095,.00,.053,.15][layer]*Math.min(1,size)*(.37+.89*broken),inset=margin+bevel;
  const x=ox-dx*inset/len,z=oz-dz*inset/len;
  const tilt=(options.tx||0)*dx+(options.tz||0)*dz;
  const wave=.030*Math.sin(x*2.1+z*.5)+.023*Math.sin(z*2.7)+.012*Math.sin(z*7.4+x*9.);
  const y=base+tilt+wave+[ -thick,-thick*(.09+broken*.18),thick*(.07+.10*broken),thick*.26][layer];
  vertex(x,y,z,[darkIce,midIce,lipIce,topColor][layer]);
 }
 const n=outline.length;vertex(cx,base+thick*.26+peak,cz,topColor.clone().multiplyScalar(1.025));
 for(let i=0;i<n;i++){const j=(i+1)%n;
 for(let l=0;l<3;l++)inds.push(l*n+i,l*n+j,(l+1)*n+j,l*n+i,(l+1)*n+j,(l+1)*n+i);
 inds.push(3*n+i,3*n+j,n*4);}
 // Orient snow triangles skyward on either bank.
 const a=outline[0],b=outline[1];
 if((b[1]-a[1])*(cx-a[0])-(b[0]-a[0])*(cz-a[1])<0)inds.reverse();
 const obj=blockMesh(parent,verts,uv,inds,iceMat);
 const indexed=obj.geometry;indexed.setAttribute('color',new Float32BufferAttribute(cols,3));
 // Snow keeps its continuous surface. Fresh fracture faces retain the angle of the break.
 const flat=indexed.toNonIndexed(),smoothNormals=flat.attributes.normal.array.slice();
 flat.computeVertexNormals();
 const normals=flat.attributes.normal.array;
 for(let i=0;i<normals.length;i+=3){
  const mix=normals[i+1]>.75?.84:.20;
  for(let k=0;k<3;k++)normals[i+k]=normals[i+k]*(1-mix)+smoothNormals[i+k]*mix;
 }
 flat.normalizeNormals();obj.geometry=flat;indexed.dispose();
}
function unevenEdge(poly){
 const result=[];
 for(let i=0;i<poly.length;i++){
  const a=poly[i],b=poly[(i+1)%poly.length],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);
  result.push(a);if(len<.4)continue;
  let steps=Math.min(10,Math.ceil(len/.95));
  for(let j=1;j<steps;j++){
   const t=j/steps, x=a[0]+t*dx,z=a[1]+t*dz, sign=(dx>0||(dx===0&&dz>0))?1:-1;
    const crack=.19*sign*Math.sin(x*4.3+z*3.2)*Math.sin(Math.PI*t);
   result.push([x+crack*dz/len,z-crack*dx/len]);
  }
 }return result;
}
function chip(parent,x,z,r,base,tilt){
 const poly=[],angle=range(0,TAU),ratio=range(.22,.83);
 const forms=[
  [[-1,-.45],[.55,-.98],[1,.16],[.32,.39],[-.29,.93],[-.84,.49]],
  [[-.94,-.94],[.66,-.52],[1,-.28],[-.55,1.00]],
  [[-.83,-.9],[-.32,-.85],[-.12,-.39],[.95,-.51],[.76,.44],[-.68,.9],[-1,.23]],
  [[-.97,-.36],[.16,-.91],[1,-.61],[.6,.51],[.07,.66],[-.70,1.01],[-.57,.48]]
 ];
 const corners=forms[Math.floor(rand()*forms.length)];
 for(let i=0;i<corners.length;i++){
  const start=corners[i],end=corners[(i+1)%corners.length];
  const steps=r>.21?4:2;
  for(let j=0;j<steps;j++){
   const u=j/steps,jag=j===0?0:range(-.08,.08);
   const rx=r*(start[0]+(end[0]-start[0])*u+(end[1]-start[1])*jag);
   const rz=r*ratio*(start[1]+(end[1]-start[1])*u-(end[0]-start[0])*jag);
   poly.push([x+rx*Math.cos(angle)-rz*Math.sin(angle),z+rx*Math.sin(angle)+rz*Math.cos(angle)]);
  }
 }
 icePiece(parent,poly,r*.11,base,Math.min(.34,r*.40),{size:r,margin:.001,tx:Math.cos(angle)*tilt,tz:Math.sin(angle)*tilt});
}
function bank(side,parent){
 const sites=[];for(let col=0;col<9;col++)for(let row=0;row<23;row++){
  const x=(col+range(.10,.90))*4.3,z=-45+(row+range(.10,.90))*4.1;
  sites.push([x,z]);
 }
 function project(p){
  const [u,z]=p;
  const edge=widthAtWorldZ(z,.13);
  const rough=.09+.14*(1+Math.sin(.95*z+.7*Math.sin(z*2)))+.05*Math.sin(z*3.15);
  return [side*(u+edge+rough*Math.exp(-u*.08)),z];
 }
 for(const a of sites){
  let poly=[[0,-45],[38.6,-45],[38.6,49.3],[0,49.3]];
  for(const b of sites){if(b===a)continue;const dx=b[0]-a[0],dz=b[1]-a[1];
   if(Math.abs(dx)>11||Math.abs(dz)>11)continue;
   poly=clip(poly,dx,dz,(dx*(a[0]+b[0])+dz*(a[1]+b[1]))*.5);if(!poly.length)break;}
  if(poly.length<3)continue;
  const out=unevenEdge(poly).map(project);
  icePiece(parent,out,range(.015,.14),range(.018,.18),range(.29,.69),{margin:range(.035,.18),size:2,tx:range(-.018,.018),tz:range(-.029,.029)});
 }
 // Broken pressure rubble collects in ragged clusters. Across each cluster the size and tilt taper off.
 for(let j=0;j<48;j++){
  const centerZ=range(-36,37),clearance=range(.08,3.4);
  for(let i=0;i<range(4,13);i++){
   const z=centerZ+range(-1.55,1.55),[x]=project([Math.abs(clearance+range(-.65,.8)),z]);
   const r=range(.10,.63);chip(parent,x,z,r,range(.17,.38)+r*.19,range(-.48,.52));}
 }
}
bank(1,iceBanks[0]);bank(-1,iceBanks[1]);
for(const group of iceBanks)batch(group);
for(const group of iceBanks)for(const m of group.children){m.castShadow=true;m.receiveShadow=true;}
const crush=[];
// Thin flakes at the live edge ride up over the adjoining pieces on contact.
for(let i=0;i<90;i++){
 const z=range(12.8,21.8),g=new Group();iceBanks[0].add(g);
 const r=range(.085,.41),x=widthAtWorldZ(z,.10)+range(.07,.67);
 chip(g,0,0,r,0,range(-.12,.36));g.position.set(x,range(.11,.34),z);
 g.children[0].castShadow=true;g.children[0].receiveShadow=true;
 crush.push({g,initial:g.position.y,tilt:range(-.45,.51),gain:range(.035,.12),lag:range(4.75,5.95)});
}
for(let i=0;i<340;i++){
 let x=range(-120,120),z=range(-120,120);
 if(Math.abs(x)<34&&z>-42&&z<46)continue;
 chip(distant,x,z,range(2.1,9.8),range(.03,.34),range(-.11,.11));
}batch(distant);
const noiseGLSL=`
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
`;
const skyMat=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,vertexShader:`
 varying vec3 dir;
 void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
`,fragmentShader:`varying vec3 dir;`+noiseGLSL+`
 void main(){vec3 d=normalize(dir);float h=max(0.,d.y);vec3 bg=mix(vec3(.57,.63,.76),vec3(.055,.18,.36),pow(h,.54));
 vec2 p=d.xz/max(.055,h+.07);float cloud=.53*noise2(p*vec2(.83,2.3))+.29*noise2(p*vec2(1.8,4.7))+.18*noise2(p*8.);
 bg=mix(bg,vec3(.69,.65,.72),smoothstep(.42,.78,cloud)*.63*exp(-h*1.2));
 float warmth=pow(max(0.,dot(d,normalize(vec3(.7,.035,.75)))),14.);
 bg+=vec3(.52,.22,.065)*warmth*exp(-h*2.);
 gl_FragColor=vec4(bg,1.);
 #include <colorspace_fragment>
 }`});
const sky=part(scene,new THREE.SphereGeometry(280,38,25),skyMat);
const oceanMat=new THREE.ShaderMaterial({uniforms:{time:{value:0}},vertexShader:`
 varying vec3 wp;void main(){wp=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}
 `,fragmentShader:`varying vec3 wp;uniform float time;`+noiseGLSL+`
 void main(){vec2 site=wp.xz, drift=vec2(.030*time,.014*time);
 float broad=noise2(site*vec2(.85,1.38)+drift);
 float swell=noise2(site*vec2(3.3,4.8)+vec2(broad,broad*.65)+drift);
 float wave=noise2(site*vec2(11.,18.)+vec2(swell,broad)*.78+drift);
 float glint=smoothstep(.55,.82,wave*.49+swell*.30+broad*.21);
 float f=pow(1.-max(0.,normalize(cameraPosition-wp).y),3.);
 vec3 col=mix(vec3(.013,.045,.062),vec3(.15,.23,.30),f)+vec3(.070,.096,.11)*glint;
 col=mix(col,vec3(.43,.51,.65),smoothstep(38.,166.,length(wp.xz-cameraPosition.xz)));
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
 }`});
const water=part(scene,new THREE.PlaneGeometry(460,460),oceanMat,v(0,-.12,0));water.rotation.x=-Math.PI/2;
const duration=9,cut=2.35;
function animate(t){
  const closure=.12*smooth(t/2.35)+.88*smooth((t-2.63)/2.68), lift=smooth((t-5.28)/2.35), compression=smooth((t-5.05)/2.3);
 ship.position.y=.2286*lift;
 ship.rotation.x=-Math.atan(.1524/39)*lift;
 for(let i=0;i<2;i++)iceBanks[i].position.x=(i===0?1:-1)*(2.30*(1-closure)-.28*compression);
 for(const c of crush){const u=smooth((t-c.lag)/1.7);c.g.rotation.z=c.tilt*u;c.g.position.y=c.initial+c.gain*u;}
 if(t<cut){
   cam.fov=39;cam.position.set(29.6-.9*smooth(t/cut),12.6,60.5);
   cam.lookAt(0,7.8,2.7);
 }else{
   cam.fov=39;cam.position.set(4.85,2.52,22.65);cam.lookAt(.96,.69,17.88);
 }
 cam.updateProjectionMatrix();cam.updateMatrixWorld();
 sky.position.copy(cam.position);oceanMat.uniforms.time.value=t;renderer.render(scene,cam);
}
function measure(t){
 animate(t);ship.updateMatrixWorld(true);
 const p=ship.localToWorld(marker.clone()).project(cam);
 return {x:(p.x+1)*width/2,y:(1-p.y)*height/2};
}
window.fram={render:animate,measure,canvas:renderer.domElement,duration,cut};
animate(0);
if(!options.has('capture')){const start=performance.now();renderer.setAnimationLoop(ms=>animate(((ms-start)/1000)%duration));}
