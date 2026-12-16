import {GLTFLoader} from './vendor/jsm/loaders/GLTFLoader.js'
import {THREE as T,RW,RH} from './lib/core.js'


const r=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:true})
const gl=r.getContext()
window.driver=gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)
if(!driver.includes('4050'))throw Error(driver)
r.setSize(RW,RH);r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap
const scene=new T.Scene(),cam=new T.PerspectiveCamera(47,9/16,.045,100)

const loader=new GLTFLoader()
async function load(id){return (await loader.loadAsync('./library/'+id+'.glb')).scene}
const taxi=await load('vehicles/q.normal_car1'),storefront=await load('sets/city/kkcity.building_a')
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
let seed=26
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)

const V=(...a)=>new T.Vector3(...a),mat=(color,roughness=.6,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness})
const tex=async name=>{let m=await new T.TextureLoader().loadAsync('./library/textures/'+name+'.webp');m.colorSpace=T.SRGBColorSpace;m.anisotropy=8;m.wrapS=m.wrapT=T.RepeatWrapping;return m}
const [sky,dirt,road,rock,brick]=await Promise.all(['skies/sky_day','dirt','asphalt','concrete','brickwall'].map(tex))
sky.mapping=T.EquirectangularReflectionMapping
scene.background=scene.environment=sky;scene.backgroundIntensity=1.24;scene.backgroundRotation.y=1.53;scene.environmentIntensity=.57
scene.fog=new T.FogExp2('#a9c1d4',.023)
r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.13
const sun=new T.DirectionalLight('#fff1d6',3.3)
sun.position.set(-7,14,1);sun.target.position.set(0,0,-7)
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048)
Object.assign(sun.shadow.camera,{left:-12,right:12,top:12,bottom:-12,near:.5,far:39})
sun.shadow.bias=-.00018;sun.shadow.normalBias=.012;sun.shadow.radius=3
scene.add(sun,sun.target,new T.HemisphereLight('#c9e1ff','#846f61',.83))
function grain(map,color,scale,bump=.009,metal=.02){
 const m=mat(color,.82,metal)
 m.map=map;m.bumpMap=map;m.bumpScale=bump;m.roughnessMap=map
 m.onBeforeCompile=h=>{
 h.vertexShader='varying vec3 wp;\n'+h.vertexShader.replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nwp=(modelMatrix*vec4(transformed,1.)).xyz;')
 h.fragmentShader='varying vec3 wp;\n'+h.fragmentShader.replace('#include <map_fragment>',`
 vec3 nn=abs(normalize(cross(dFdx(wp),dFdy(wp))));
 vec2 u=(nn.y>.7?wp.xz:nn.x>.7?wp.zy:wp.xy)*${scale.toFixed(4)};
 vec3 st=texture2D(map,u).rgb;vec3 fine=texture2D(map,u*4.137).rgb;
 diffuseColor.rgb*=.68*st+.32*fine;
 float speck=fract(sin(dot(floor(u*581.),vec2(12.713,71.621)))*47314.11);
 diffuseColor.rgb*=.74+.51*speck;
 if(nn.z>.8&&wp.y<-.436){
 float w=texture2D(map,wp.xy*.47).g;
 diffuseColor.rgb*=.87+.11*sin(8.*wp.y+1.65*sin(1.3*wp.x+wp.y)+w*6.)+.088*sin(wp.y*29.+wp.x+st.r*12.);
 diffuseColor.rgb*=.89+.43*texture2D(map,u*18.).r;
 diffuseColor.rgb*=mix(.61,1.,smoothstep(0.,.23,abs(wp.y+.448)));
 }
 roughnessX
 `.replace('roughnessX','')).replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(.7+.31*fine.g,.65,.97);').replace('#include <normal_fragment_maps>','normal=perturbNormalArb(-vViewPosition,normal,vec2(dFdx(st.g+fine.r),dFdy(st.g+fine.r))*bumpScale,faceDirection);')
 }
 m.customProgramCacheKey=()=>String(scale)
 return m
}
const asphalt=grain(road,'#c2c5c9',.32,.004),cement=grain(rock,'#d2cabe',.47,.004),soil=grain(dirt,'#a17258',.27,.011),iron=mat('#344353',.33,.65)
const white=grain(rock,'#ffffff',.91,.002)
box(0,-.081,-36,30,.162,72,asphalt)
box(0,-.25,-36,30,.178,72,cement)
box(0,-.386,-36,30,.098,72,grain(road,'#d2bc98',.89))
for(let j=0;j<8;j++)box(-2.78+j*.847,.004,-1.65,.49,.008,2.13,white)
for(let d of [-1,1])box(1.66+d*.10,.004,-37,.093,.009,67,'#e8ad2f')
box(-.18,.005,-3.31,3.49,.009,.23,white)
for(let j=0;j<40;j++)for(let d of [-1,1]){
 const x=1.65+d*4.94
 box(x,.085,-.75-1.5*j,3.14,.17,1.491,cement)
 box(x-d*1.48,.103,-.75-1.5*j,.19,.206,1.486,white)
}
function label(text,w,h,bg,fg,fs=95){
 const cv=document.createElement('canvas');cv.width=512;cv.height=160
 const g=cv.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,512,160)
 g.fillStyle=fg;g.font='900 '+fs+'px Arial';g.textAlign='center';g.textBaseline='middle';g.fillText(text,256,87,480)
 const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 return new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}))
}
function sign(p,text,x,y,z,w,h,bg,fg,fs){
 const a=label(text,w,h,bg,fg,fs);p.add(a);a.position.set(x,y,z);return a
}
function fit(o,width){
 const b=new T.Box3().setFromObject(o,true),g=new T.Group(),p=b.getCenter(V());o.position.sub(V(p.x,b.min.y,p.z));g.add(o);g.scale.setScalar(width/(b.max.x-b.min.x))
 g.traverse(a=>{if(a.isMesh){a.castShadow=a.receiveShadow=true}})
 return g
}
const buildings=await Promise.all(['a','b','e','g','d','h'].map(k=>load('sets/city/kkcity.building_'+k)))
const street=async n=>load('props/street/kkcity.'+n)
const [hydrant,bench,trash]=await Promise.all(['firehydrant','bench','trash_a'].map(street))
const trees=new T.InstancedMesh(new T.CircleGeometry(.097,5),new T.MeshStandardMaterial({side:T.DoubleSide,roughness:1}),55000)
const dummy=new T.Object3D()
let it=0
function branch(a,b,rad){
 const v=b.clone().sub(a),p=b.clone().add(a).multiplyScalar(.5)
 const m=mesh(new T.CylinderGeometry(rad*.57,rad,v.length(),7),bark,...p.toArray());m.quaternion.setFromUnitVectors(V(0,1,0),v.normalize())
}
const bark=grain(rock,'#554431',1.7)
function tree(x,z){
 branch(V(x,.16,z),V(x,2.9,z),.135)
 for(let b=0;b<11;b++){
 const a=V(x,1.76+rand()*1.1,z),theta=b*2.4,rr=.46+rand()*.85
 const end=V(x+c(theta)*rr,3.13+rand()*1.94,z+s(theta)*rr)
 branch(a,end,.055)
 for(let k=0;k<290;k++){
 const p=end.clone().add(V(rand()-.5,rand()-.5,rand()-.5).normalize().multiplyScalar(.17+.96*rand()))
 dummy.position.copy(p);dummy.scale.set(.58,.9,1);dummy.rotation.set(rand()*6,rand()*6,rand()*6);dummy.updateMatrix()
 trees.setMatrixAt(it,dummy.matrix);trees.setColorAt(it++,new T.Color().setHSL(.215+rand()*.075,.39+rand()*.27,.081+rand()*.186))
 }
 }
}
for(const d of [-1,1]){
 const x=1.65+d*6.05
 for(let j=0;j<7;j++){
 const z=-4.67-9.23*j,b=fit(buildings[(j+(d>0?2:0))%6].clone(),9.25)
 b.rotation.y=-d*pi/2;b.position.set(1.65+d*11.25,.15,z);b.scale.y*=1.38;scene.add(b)
 b.traverse(o=>{if(!o.isMesh)return
 o.material=o.material.clone()
 o.material.roughness=.8
 o.material.onBeforeCompile=h=>{
 h.vertexShader='varying vec3 coord;\n'+h.vertexShader.replace('#include <worldpos_vertex>','#include <worldpos_vertex>\ncoord=(modelMatrix*vec4(transformed,1.)).xyz;')
 h.uniforms.bricks={value:brick}
 h.fragmentShader='varying vec3 coord;uniform sampler2D bricks;\n'+h.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
 vec3 al=diffuseColor.rgb;
 vec2 uvM=vec2(coord.z+coord.x,coord.y);
 vec3 detail=texture2D(bricks,uvM*.42).rgb;
 diffuseColor.rgb*=mix(vec3(.86),.52+detail*1.92,step(al.b,al.r));
 if(al.b>al.r&&al.g<.34)diffuseColor.rgb*=.54+.41*smoothstep(0.,3.,coord.y);
 `)
 }
 })
 const sh=fit(bench.clone(),1.68);sh.position.set(x+.26*d,.17,z+1.2);sh.rotation.y=-d*pi/2;scene.add(sh)
 if(j<5)tree(x-1.88*d,z-1.7-(j===0?2.6:0))
 if(j<4){
 const name=['BOOKS','CAFE','MARKET','BAKERY'][j]
 const sg=sign(scene,name,x-.52*d,3.17,z+1.9,1.62,.49,['#702616','#1e4c47','#32432c','#802816'][j],'#fff6da',115)
 box(sg.position.x,3.17,z+1.835,1.68,.56,.117,iron)
 }
 const pole=x-d*2.15
 cyl(pole,2.55,z+.3,.052,4.95,iron,'y',12)
 const bar=new T.CatmullRomCurve3([V(pole,4.86,z+.3),V(pole-.12*d,5.28,z+.3),V(pole-.51*d,5.48,z+.3),V(pole-1.18*d,5.54,z+.3)])
 mesh(new T.TubeGeometry(bar,14,.042,8,false),iron,0,0,0)
 box(pole-1.31*d,5.54,z+.3,.65,.114,.25,iron)
 }
}
trees.count=it;trees.receiveShadow=true;trees.castShadow=true;scene.add(trees)
for(let i=0;i<140;i++){
 const x=rand()*8-4,y=-.54-rand()*4.32
 if(Math.abs(x)<2.86&&y> -2.69&&y<-.72)continue
 const size=.012+rand()**4*.057
 const o=mesh(new T.DodecahedronGeometry(size),i%2?'#685141':'#84654c',x,y,-size*.22)
 o.scale.y=.45+rand()*.5;o.rotation.z=rand()*pi
}
const hy=fit(hydrant,.68);hy.position.set(-1.87,.17,-.87);scene.add(hy)
const poleX=-2.06
cyl(poleX,1.91,-1.68,.062,3.51,iron,'y')
sign(scene,'WEST  9 ST',poleX,3.32,-1.57,1.44,.385,'#14573e','#ffffff',107)
box(poleX,2.75,-1.55,.35,1.02,.31,iron)
for(let i=0;i<3;i++)cyl(poleX,3.07-i*.32,-1.374,.122,.076,i===0?new T.MeshBasicMaterial({color:'#f5261c'}):'#18232b','z')
const cab=new T.Group();scene.add(cab);cab.add(taxi);taxi.scale.y=1.15
taxi.traverse(o=>{if(o.isMesh){
 const k=o.material.name
 o.material=({Blue:mat('#ffb505',.25,.22),Windows:mat('#253343',.25,.34),Headlights:new T.MeshStandardMaterial({color:'#fffedc',emissive:'#ffedbb',emissiveIntensity:2.8}),Black:mat('#17191c',.79),Grey:mat('#979da2',.29,.72)})[k]||o.material
 o.castShadow=o.receiveShadow=true
}})
const traffic=[]
for(let j=0;j<5;j++){
 const o=taxi.clone()
 o.traverse(a=>{if(a.isMesh&&a.name==='Cube012')a.material=mat(['#334858','#902312','#999b98','#28333e','#82929f'][j],.29,.31)})
 o.rotation.y=pi;o.position.set(3.35,0,-4-j*9);scene.add(o);traffic.push(o)
}

// Keep traffic on its own meshes. Adapt the licensed Quaternius sedan for the close view.
const paint=new T.MeshPhysicalMaterial({color:'#ffbf02',metalness:.14,roughness:.29,clearcoat:.8,clearcoatRoughness:.19})
const black=mat('#10141a',.39,.34),rubber=mat('#18191b',.73),alloy=mat('#d5dbe0',.24,.74),gunmetal=mat('#535962',.34,.65)
const pane=new T.MeshPhysicalMaterial({color:'#243850',roughness:.29,metalness:.34,clearcoat:.72,clearcoatRoughness:.17})
const lens=new T.MeshStandardMaterial({color:'#fffbe2',emissive:'#fff8df',emissiveIntensity:3.6})
const gold=new T.MeshStandardMaterial({color:'#ff9208',emissive:'#ff7b04',emissiveIntensity:.62})
const smooth=(a,b,v)=>T.MathUtils.smoothstep(v,a,b)
const nose=x=>2.095-.052*x*x-.235*smooth(.53,.96,Math.abs(x))
taxi.updateMatrixWorld(true)
taxi.traverse(o=>{
 if(!o.isMesh)return
 if(/wheel/i.test(o.parent.name)||o.name==='Cube012_4'){o.visible=false;return}
 if(o.name==='Cube012')o.material=paint
 if(o.name==='Cube012_1')o.material=pane
 const g=o.geometry=o.geometry.clone(),p=g.attributes.position,inv=o.matrixWorld.clone().invert()
 for(let i=0;i<p.count;i++){
 const v=V().fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld)
 const d=Math.sign(v.x),x=Math.abs(v.x),z=v.z
 if(x>.4&&v.y<.714&&z>1.55)v.x*=1+.081*smooth(1.55,1.88,z)
 if(z>1.65){
 const h=smooth(1.65,1.935,z)
 v.z=T.MathUtils.lerp(z,nose(v.x)-.017-.051*smooth(.47,.75,v.y),h)
 v.y+=.067*smooth(.4,.693,v.y)*smooth(1.58,1.94,z)
 }
 if(v.y>.883){v.z+=smooth(.883,1.24,v.y)*.162*smooth(-.48,.12,z);v.y+=.036*smooth(.883,1.24,v.y)}
 if(x>.74&&v.y<.755)v.x+=d*.021
 v.applyMatrix4(inv);p.setXYZ(i,v.x,v.y,v.z)
 }
 if(o.name==='Cube012'){
  const pts=Array.from({length:p.count},(_,i)=>V().fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld))
  const idx=g.index?Array.from(g.index.array):pts.map((_,i)=>i),keep=[]
  for(let j=0;j<idx.length;j+=3){
   const tri=idx.slice(j,j+3),verts=tri.map(k=>pts[k])
   if(verts.every(a=>Math.abs(a.x)>.724&&a.y>.779&&a.y<.929&&a.z>.58&&a.z<.811)&&verts.some(a=>Math.abs(a.x)>.79))continue
   keep.push(...tri)
  }
  g.setIndex(keep)
 }
 g.computeVertexNormals()
 if(o.name==='Cube012_1'||o.name==='Cube012'){
  const normals=g.attributes.normal,orig=normals.clone(),positions=new Map()
  for(let i=0;i<p.count;i++){
   const key=V().fromBufferAttribute(p,i).toArray().map(a=>Math.round(10000*a)).join()
   if(!positions.has(key))positions.set(key,[])
   positions.get(key).push(i)
  }
  for(const ids of positions.values())for(const i of ids){
   const v=V().fromBufferAttribute(orig,i),n=V()
   for(const j of ids){const a=V().fromBufferAttribute(orig,j);if(v.dot(a)>.71)n.add(a)}
   if(n.lengthSq()>0)normals.setXYZ(i,...n.normalize().toArray())
  }
 }
 g.computeBoundingSphere()
})
function line3(points,rad,material,parent=cab){
 const curve=new T.CatmullRomCurve3(points.map(a=>V(...a)))
 return mesh(new T.TubeGeometry(curve,Math.max(4,points.length*3),rad,8,false),material,0,0,0,parent)
}
function oval(p,x,y,z,rx,ry,rz,m){
 const a=mesh(new T.SphereGeometry(1,32,16),m,x,y,z,p);a.scale.set(rx,ry,rz);return a
}
// Sweep the trim over the crown of the bumper using a rounded profile.
function fascia(xa,xb,y,h,offset,depth,m){
 const pts=[],tri=[],N=42,M=20
 for(let i=0;i<=N;i++){
 const x=T.MathUtils.lerp(xa,xb,i/N)
 for(let j=0;j<M;j++){
 const a=j*pi*2/M,f=u=>Math.sign(u)*Math.pow(Math.abs(u),.32)
 pts.push(x,y+f(s(a))*h*.5,nose(x)+offset+(f(c(a))-1)*depth*.5)
 const k=i*M+j,l=i*M+(j+1)%M
 if(i)tri.push(k-M,k,l,l,l-M,k-M)
 }
 }
 for(let j=1;j<M-1;j++)tri.push(0,j,j+1,N*M,N*M+j+1,N*M+j)
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(tri);g.computeVertexNormals()
 m.side=T.DoubleSide;return mesh(g,m,0,0,0,cab)
}
fascia(-.784,.784,.467,.426,.008,.22,paint)
fascia(-.75,.75,.679,.118,-.004,.173,paint)
const hoodG=new T.PlaneGeometry(1,1,36,24),hp=hoodG.attributes.position
for(let k=0;k<hp.count;k++){
 const a=hp.getX(k)*2,b=hp.getY(k)+.5
 const x=a*(.74-.055*b),z=(nose(x)-.012)*(1-b)+b*.879
 const y=.741+.156*b+.012*c(a*pi/2)+.017*s(pi*b)-.018*a*a+.01*Math.exp(-((Math.abs(a)-.615)**2)*330)
 hp.setXYZ(k,x,y,z)
}
hoodG.computeVertexNormals();mesh(hoodG,paint,0,0,0,cab)
fascia(-.715,.715,.732,.014,.003,.052,gunmetal)
fascia(-.809,.809,.323,.124,.074,.254,black)
fascia(-.812,.812,.38,.024,.08,.251,alloy)
fascia(-.78,.78,.226,.083,.038,.207,paint)
fascia(-.397,.397,.54,.289,.034,.098,black)
for(let j=0;j<6;j++)fascia(-.389,.389,.428+j*.046,.013,.051,.025,j===5?alloy:gunmetal)
fascia(-.397,.397,.687,.017,.055,.036,alloy)
box(0,.55,2.15,.079,.089,.02,alloy,cab)
box(0,.55,2.162,.055,.064,.012,black,cab)
box(0,.313,2.185,.406,.159,.041,rubber,cab)
sign(cab,'9K 31',0,.315,2.208,.385,.134,'#ffbc21','#161718',131)
for(const d of [-1,1]){
 fascia(.391*d,.767*d,.569,.184,.029,.163,black)
 fascia(.395*d,.76*d,.477,.012,.037,.115,alloy)
 fascia(.553*d,.732*d,.306,.039,.082,.05,alloy)
 for(const x0 of [.476,.628]){
 const x=d*x0,y=.567,z=nose(x)+.03
 const p=new T.Group();cab.add(p);p.position.set(x,y,z);p.rotation.y=d*(x0>.55?.48:.061)
 cyl(0,0,0,.076,.056,rubber,'z',40,p)
 cyl(0,0,.025,.067,.017,alloy,'z',40,p)
 oval(p,0,0,.032,.056,.056,.014,lens)
 }
 oval(cab,.747*d,.57,nose(.747)+.032,.023,.041,.029,gold)
 // Swage line, door gaps, steps, chrome handles and beltline.
 line3([[.788*d,.872,.747],[.79*d,.884,.31],[.797*d,.883,-.75],[.769*d,.873,-1.143]],.018,rubber)
 line3([[.795*d,.88,.725],[.8*d,.894,.31],[.806*d,.893,-.75],[.778*d,.883,-1.143]],.007,alloy)
 line3([[.853*d,.308,.836],[.862*d,.305,0],[.851*d,.303,-.863]],.023,black)
 line3([[.863*d,.33,.843],[.873*d,.329,0],[.859*d,.33,-.863]],.009,alloy)
 for(const z of [.692,-.15,-.878]){
 line3([[.792*d,.879,z],[.832*d,.794,z],[.86*d,.626,z],[.856*d,.36,z],[.85*d,.302,z]],.0047,gunmetal)
 }
 for(const z of [-.012,-.709]){
 oval(cab,.837*d,.768,z,.02,.025,.096,black)
 oval(cab,.851*d,.778,z,.021,.012,.089,alloy)
 }
 for(let j=0;j<19;j++){
 const z=.786-j*.089
 box(.862*d,.605+(j%2)*.047,z,.024,.045,.090,black,cab)
 box(.862*d,.698-(j%2)*.047,z,.024,.045,.090,black,cab)
 }
 line3([[.75*d,.905,.62],[.817*d,.912,.64],[.919*d,.944,.644]],.025,black)
 oval(cab,.92*d,.963,.635,.122,.063,.081,paint)
 oval(cab,.923*d,.962,.59,.113,.052,.044,black)
 oval(cab,.923*d,.965,.568,.098,.042,.026,alloy)
 const crease=[]
 for(let i=0;i<=28;i++){
 const b=i/28,a=.78,x=a*(.74-.055*b)
 crease.push([x*d,.742+.156*b+.012*c(a*pi/2)+.017*s(pi*b)-.018*a*a,(nose(x)-.012)*(1-b)+b*.879])
 }
 line3(crease,.003,gunmetal)
 const arch=[]
 for(let j=0;j<=20;j++){
 const a=pi*j/20;arch.push([(.831-.025*c(a))*d,.316+.333*s(a),1.192+.356*c(a)])
 }
 line3(arch,.012,paint)
 line3([[.62*d,.902,.853],[.369*d,.913,.85],[.074*d,.92,.866]],.009,rubber)
 line3([[.1*d,.889,.916],[.34*d,.918,.856]],.009,black)
}
box(0,1.395,-.21,.593,.038,.254,black,cab)
box(0,1.501,-.21,.59,.179,.216,paint,cab)
sign(cab,'TAXI',0,1.503,-.099,.574,.171,'#ffc92e','#161718',153)
const bounce=new T.DirectionalLight('#fff1ce',.76)
bounce.position.set(6,5,4);scene.add(bounce)
const tires=[]
for(const d of [-1,1])for(const z of [1.192,-1.246]){
 const wheel=new T.Group();cab.add(wheel);wheel.position.set(d*.748,.307,z);tires.push(wheel)
 const profile=[[.197,-.087],[.245,-.102],[.275,-.102],[.296,-.094],[.307,-.073],[.307,-.046],[.302,-.044],[.302,-.04],[.307,-.037],[.307,.036],[.302,.039],[.302,.044],[.307,.047],[.307,.073],[.296,.094],[.275,.102],[.245,.104],[.197,.087],[.197,-.087]]
 const tire=mesh(new T.LatheGeometry(profile.map(a=>new T.Vector2(...a)),72),rubber,0,0,0,wheel)
 tire.rotation.z=-pi/2;tire.material.side=T.DoubleSide
 cyl(0,0,0,.204,.17,gunmetal,'x',48,wheel)
 cyl(d*.087,0,0,.187,.01,black,'x',48,wheel)
 for(const [rad,thick,m] of [[.2,.012,alloy],[.215,.006,rubber],[.273,.003,rubber],[.158,.004,gunmetal]]){
 mesh(new T.TorusGeometry(rad,thick,8,56),m,.102*d,0,0,wheel).rotation.y=pi/2
 }
 for(let i=0;i<7;i++){
 const a=i*2*pi/7
 const spoke=box(d*.103,.114*c(a),.114*s(a),.033,.162,.039,alloy,wheel);spoke.rotation.x=a+.125
 }
 cyl(.117*d,0,0,.067,.032,alloy,'x',32,wheel)
 cyl(.134*d,0,0,.036,.012,gunmetal,'x',24,wheel)
 for(let j=0;j<5;j++)cyl(.132*d,.049*c(j*pi*.4),.049*s(j*pi*.4),.008,.013,black,'x',6,wheel)
 for(let j=0;j<44;j++){
 const a=j*pi/22
 for(const side of [-1,1]){const strip=box(side*.055,.305*c(a),.305*s(a),.071,.004,.011,rubber,wheel);strip.rotation.set(a,.23*side,0)}
 }
}
function contact(parent,w,d){
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:`varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec2 q;void main(){vec2 f=abs(q-.5)*2.;gl_FragColor=vec4(.01,.012,.02,.82*(1.-smoothstep(.5,1.,length(f))));}`})
 mesh(new T.PlaneGeometry(w,d),m,0,.015,0,parent).rotation.x=-pi/2
}
contact(cab,2.96,5.63)
for(const wheel of tires){
 const foot=new T.Group();foot.position.copy(wheel.position);foot.position.y=0;cab.add(foot);contact(foot,.47,.71)
}

const Y=-1.906,Z=-.56
const dark=grain(dirt,'#522b1c',.43)
box(-5.668,-.594,-.66,6.664,.319,1.32,soil)
box(3.538,-.594,-.66,10.924,.319,1.32,soil)
box(-2.13,-.594,-1.16,.412,.319,.32,dark)
const notch=box(-2.13,-.594,.012,.412,.320,.03,soil)
box(0,-4.84,-.66,18,4.41,1.32,soil)
box(0,-1.69,-1.58,18,1.91,.54,dark)
for(const d of [-1,1])box(6.08*d,-1.69,-.66,6.55,1.89,1.32,soil)
const steel=mat('#ced7dc',.29,.68),blue=mat('#225978',.53,.21),navy=mat('#102536',.6,.29),red=mat('#b32012',.29,.24)
blue.bumpMap=rock;blue.bumpScale=.001;blue.roughnessMap=rock;blue.roughness=.83
const pipe=new T.Group();scene.add(pipe)
function part(m){pipe.attach(m);return m}
for(const d of [-1,1]){
 part(cyl(1.93*d,Y,Z,.344,1.48,blue))
 part(cyl(2.58*d,Y,Z,.354,.125,blue))
 for(const pos of [1.24,2.33]){
 for(const k of [-1,1])part(cyl(d*pos+.068*k,Y,Z,.426,.105,blue))
 part(cyl(d*pos,Y,Z,.395,.04,navy))
 for(let i=0;i<12;i++){
 const y=Y+.383*s(i*pi/6),z=Z+.383*c(i*pi/6)
 part(cyl(d*pos,y,z,.021,.319,steel))
 for(const k of [-1,1])part(cyl(d*pos+.142*k,y,z,.039,.051,steel,'x',6))
 }
 }
}
part(cyl(-2.13,-1.015,Z,.135,1.77,blue,'y'))
part(cyl(-2.13,-1.4,Z,.173,.071,blue,'y'))
const water=new T.ShaderMaterial({uniforms:{time:{value:0}},vertexShader:`varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`
uniform float time;varying vec3 p;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1)),u.x),u.y);}
void main(){
 float x=p.y-time*1.08,h=p.x/.29;
 vec2 a=vec2(x*2.,h*4.);
 a.y+=1.5*n(a*.52+time*.44)+.68*sin(x*3.+h*1.4+time);
 float b=.5*n(a)+.3*n(a*2.3)+.15*n(a*5.)+.05*n(a*11.);
 vec3 co=mix(vec3(.002,.049,.167),vec3(.034,.635,.93),smoothstep(.23,.72,b));
 co+=vec3(.43,.91,1.)*(smoothstep(.61,.76,b)+.41*pow(1.-abs(sin(b*13.+x)),7.));
 co*=.55+.6*(1.-h*h);
 gl_FragColor=vec4(co,1.);
 #include <colorspace_fragment>
}`})
part(cyl(0,Y,Z,.288,2.38,water))
for(const d of [-1,1])part(box(0,Y+.312*d,Z,2.38,.058,.28,steel))
const sleeve=part(cyl(0,Y,Z,.344,2.38,blue))
const wheel=new T.Group();scene.add(wheel);wheel.position.set(1.76,-1.103,Z)
part(cyl(1.76,-1.44,Z,.149,.327,blue,'y'))
part(cyl(1.76,-1.24,Z,.054,.35,steel,'y'))
for(let i=0;i<11;i++)part(cyl(1.76,-1.156-i*.012,Z,.062,.005,navy,'y'))
part(cyl(1.76,-1.338,Z,.2,.065,blue,'y'))
for(const d of [-1,1])part(cyl(.65+d*.156,-1.38,Z,.025,.505,steel,'y'))
part(cyl(.65,-1.418,Z,.094,.36,steel,'y'))
part(box(.65,-1.144,Z,.413,.084,.156,blue))
mesh(new T.TorusGeometry(.278,.038,12,56),red,0,0,0,wheel).rotation.x=pi/2
for(let j=0;j<3;j++)box(0,0,0,.54,.036,.035,red,wheel).rotation.y=j*pi/3
cyl(.24,.037,0,.031,.05,'#ffde93','y',12,wheel)
cyl(0,0,0,.074,.106,steel,'y',6,wheel)

const gx=-.738,gy=-1.139
cyl(gx,-1.476,Z,.044,.21,steel,'y')
cyl(gx,gy,Z,.268,.128,navy,'z')
cyl(gx,gy,Z+.065,.243, .028,steel,'z')
cyl(gx,gy,Z+.083,.224,.015,'#fff8df','z')
for(let j=0;j<=32;j++){
 const a=(j/32-.5)*4.5
 box(gx+.186*s(a),gy+.186*c(a),Z+.099,.009,j%4?.024:.053,.01,j>26?red:navy).rotation.z=-a
}
const needle=new T.Group();scene.add(needle);needle.position.set(gx,gy,Z+.118)
box(0,.064,0,.018,.195,.022,red,needle);cyl(0,0,0,.036,.025,navy,'z',16,needle)

const dial=sign(scene,'bar',gx,gy-.103,Z+.101,.115,.04,'#fff8df','#18222d',132)
for(let j=0;j<7;j++){
 const a=(j/6-.5)*4.5
 sign(scene,''+(j*2),gx+.132*s(a),gy+.132*c(a),Z+.104,.048,.024,'#fff8df','#0d141b',155)
}
const lamp=new T.PointLight('#c5e4ff',3.57,5);lamp.position.set(-1.15,-1.04,1.16);scene.add(lamp)
const lamp2=new T.PointLight('#ffedd2',2.5,5);lamp2.position.set(1.59,-1.55,1.3);scene.add(lamp2)
const ray=new T.Raycaster()
const wheelSets=[]
for(const obj of [taxi,...traffic])obj.traverse(a=>{if(/wheel/i.test(a.name))wheelSets.push([a,a.quaternion.clone(),obj===taxi])})
const X=V(1,0,0)
const face=box(0,-1.69,.007,5.62,1.904,.018,soil)
const cv=document.createElement('canvas');cv.width=RW;cv.height=RH
const ctx=cv.getContext('2d')
function frame(i,draw=true){
 const t=i/30,E=(a,b)=>{const q=T.MathUtils.clamp((t-a)/(b-a),0,1);return q*q*(3-2*q)}

 const dip=E(.19,1.97),close=E(2.97,4.94),open=E(3.76,4.47),reveal=E(1.12,2.44)
 cab.position.z=-10.5+2.3*t-.295*t*t+.006*t*t*t
 for(const wheel of tires){
  wheel.rotation.x=(cab.position.z+10.5)/.307
  if(Math.abs(wheel.position.y-.307)>1e-5||Math.abs(.307*wheel.rotation.x-cab.position.z-10.5)>1e-5)throw Error('wheel contact or travel')
 }
 for(const [o,q,front] of wheelSets)o.quaternion.copy(q).multiply(new T.Quaternion().setFromAxisAngle(X,-(front?cab.position.z+10.5:1.1*t)/.301))
 traffic.forEach((o,j)=>o.position.z=-10.3-j*8-1.1*t)
 notch.visible=reveal<.155;face.scale.x=Math.max(.0001,1-reveal);face.position.x=2.81*reveal;face.visible=reveal<1
 wheel.rotation.y=E(3.15,4.03)*5.4
 needle.rotation.z=1.7-2.77*E(3.48,4.43)+.027*s(t*22)
 sleeve.scale.y=Math.max(.0001,1-open);sleeve.position.x=1.19*open;sleeve.visible=open<1
 water.uniforms.time.value=t
 cam.position.set(3.69-3.49*dip+.39*close,1.17+.57*s(pi*dip)-.34*dip-1.71*close,-2.65+12.96*dip-3.97*close)
 cam.lookAt((-.341+.31*s(pi*dip))*(1-dip)+.13*dip+.329*close,.921-2.254*dip-.38*close,cab.position.z*(1-dip)-.42*dip)
 cam.updateMatrixWorld()
 if(!draw&&i<55){
 scene.updateMatrixWorld(true)
 const target=V(0,.801,cab.position.z+1.41)
 ray.set(cam.position,target.clone().sub(cam.position).normalize())
 ray.far=cam.position.distanceTo(target)
 if(ray.intersectObjects(traffic,true).length)throw Error('foreground vehicle blocking taxi '+i)
 }
 if(!draw)return [cam.position.toArray(),[needle.position,wheel.position,new T.Vector3(0,Y,Z)].map(v=>v.clone().project(cam).toArray()),open]
 r.render(scene,cam);ctx.drawImage(r.domElement,0,0)
 ctx.save();ctx.scale(RW/1080,RH/1920);ctx.textAlign='center';ctx.lineJoin='round';ctx.lineWidth=14;ctx.strokeStyle='#111623';ctx.font='900 80px Arial'
 function line(st,y,col){ctx.strokeText(st,540,y);ctx.fillStyle=col;ctx.fillText(st,540,y)}
 if(t<2.08){ctx.globalAlpha=1-E(1.85,2.08);line('What’s under',1374,'white');line('the road?',1460,'#ffcf2f')}
 else {ctx.globalAlpha=E(2.16,2.36);ctx.font='900 70px Arial';line('Water main',1415,'white')}
 ctx.restore()
 return cv.toDataURL('image/jpeg',.96).split(',')[1]
}
window.frame=frame
