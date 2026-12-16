import * as T from './three.module.min.js'
const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,powerPreference:'high-performance'})
document.body.append(r.domElement)
r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap
const S=new T.Scene(),V=T.Vector3,pi=Math.PI,G=0xd89938,I=0x241822,W=0xffe6af,R=0xa72339,B=0x115459,F=0xe68a25
const many=(n,f)=>Array.from({length:n},(_,i)=>f(i))
function put(p,o,x,y,z){p.add(o);o.position.set(x,y,z);return o}
const group=(p,...a)=>put(p,new T.Group(),...a)
function mesh(p,g,c,...a){const o=put(p,new T.Mesh(g,c.isMaterial?c:new T.MeshToonMaterial({color:c,gradientMap:rampTex,side:T.DoubleSide})),...a);o.castShadow=true;o.receiveShadow=false;return o}
function egg(p,c,x,y,z,a,b=a,d=a){let o=mesh(p,new T.SphereGeometry(1,28,18),c,x,y,z);o.scale.set(a,b,d);return o}
const box=(p,c,x,y,z,a,b,d)=>mesh(p,new T.BoxGeometry(a,b,d),c,x,y,z)
function turn(p,c,x,y,z,path,depth=1,pleat=0){let g=new T.LatheGeometry(path.map(([y,r])=>new T.Vector2(r,y)),96),q=g.attributes.position
if(pleat){for(let i=0;i<q.count;i++){let a=Math.atan2(q.getX(i),q.getZ(i)),k=1+pleat*Math.cos(16*a);q.setXYZ(i,q.getX(i)*k,q.getY(i),q.getZ(i)*k)}g.computeVertexNormals()}
let o=mesh(p,g,c,x,y,z);o.scale.z=depth;return o}
function ring(p,c,x,y,z,a,b,d=1){let o=mesh(p,new T.TorusGeometry(a,b,10,56),c,x,y,z);o.rotation.x=pi/2;o.scale.y=d;return o}
function line(p,c,w,...ps){return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(ps.map(a=>new V(...a))),24,w,10),c,0,0,0)}
function limb(p,c,a,b,u,v){const A=new V(...a),D=new V(...b).sub(A),o=mesh(p,new T.CylinderGeometry(v,u,D.length(),24),c,...A.addScaledVector(D,.5).toArray());o.quaternion.setFromUnitVectors(new V(0,1,0),D.normalize());return o}
function shade(p,x,y,z,w,d){
 const c=document.createElement('canvas');c.width=c.height=96
 const a=c.getContext('2d'),g=a.createRadialGradient(48,48,1,48,48,48)
 g.addColorStop(0,'#250d13aa');g.addColorStop(1,'#250d1300');a.fillStyle=g;a.fillRect(0,0,96,96)
 let m=mesh(p,new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false}),x,y,z)
 m.rotation.x=-pi/2;m.castShadow=m.receiveShadow=false
}

// Contemporary cast. Key, width, scale, top, trim, trousers, skin.
const profiles=[
 ['young',.29,1,0x236798,0x18436b,0x273248,0xd88a58],
 ['senior',.324,.944,0x698d77,0x435b52,0x826454,0xd39465],
 ['police',.331,1.034,0xceab72,0x66442b,0xb58f57,0xb97148],
 ['student',.266,.94,0xe36854,0xffebce,0x384776,0xc97649],
 ['courier',.307,.974,0x06877e,0xffc82e,0x26344c,0x994f30],
 ['doctor',.282,1.008,0xf1f4ed,0x287886,0x1e535e,0xd99a71]]
const rampTex=new T.DataTexture(new Uint8Array([140,198,229,249]),4,1,T.RedFormat)
rampTex.minFilter=rampTex.magFilter=T.NearestFilter;rampTex.needsUpdate=true
const ink=0x201827,ivory=0xfff8e9,navy=0x1d2840
const rim=new T.ShaderMaterial({side:T.BackSide,
 vertexShader:`void main(){vec4 p=modelViewMatrix*vec4(position,1.);p.xyz+=normalize(normalMatrix*normal)*.013;gl_Position=projectionMatrix*p;}`,
 fragmentShader:`void main(){gl_FragColor=vec4(.014,.009,.019,1.);
 #include <colorspace_fragment>
 }`})
function outline(m){m.add(new T.Mesh(m.geometry,rim));return m}
function frontRing(p,c,x,y,z,r,t){let a=ring(p,c,x,y,z,r,t);a.rotation.x=0;return a}
function character(root,k){
 const [name,w,size,shirt,trim,pants,skin]=profiles[k]
 const body=joint(root,name,0,0,0), hair=k===1?0xaea59e:k===3?0x432429:0x281d21
 const h=joint(body,'Head',0,1.826,0)
 h.scale.set(k===1?1.045:k===3?.956:1,k===1?.966:1,1)
 outline(egg(h,skin,0,0,0,.398,.402,.377))
 for(let s of [-1,1]){
  egg(h,skin,.381*s,-.029,0,.044,.068,.046)
  let e=joint(h,'Eye'+s,s*.127,.022,.35);e.rotation.y=s*.326
  e.scale.y=[1,.91,.93,1.09,1,1][k]
  egg(e,ink,0,0,0,.104,.111,.03);egg(e,ivory,0,-.002,.006,.093,.098,.031)
  egg(e,0x58342b,0,0,.033,.063,.071,.016);egg(e,ink,0,0,.041,.051,.059,.018)
  egg(e,0xffffff,-.018,.024,.06,.017)
  const brow=joint(e,'Brow',0,.133,-.011);brow.rotation.z=s*[.085,-.19,.28,-.105,.018,-.07][k]
  line(brow,hair,k===2?.019:.014,[-.083,0,.002],[0,.021,.013],[.075,0,.003])
  if(k===1||k===5)frontRing(e,k===1?0x49312d:0x25394b,0,-.004,.068,.117,.009)
  if(k===1||k===2)line(h,k===1?0x817977:hair,.023,[0,-.097,.37],[.068*s,-.103,.36],[.118*s,-.116,.341])
 }
 if(k===1||k===5)line(h,ink,.009,[-.041,.025,.409],[0,.032,.418],[.041,.025,.409])
 if(k===1){
  for(let s of [-1,1])outline(egg(h,hair,s*.344,.08,-.096,.085,.151,.169))
  egg(h,hair,0,.019,-.242,.35,.319,.172)
  for(let j=0;j<2;j++)line(h,0xb47451,.005,[-.083,.218+j*.033,.301-j*.029],[0,.212+j*.033,.322-j*.029],[.083,.218+j*.033,.301-j*.029])
 }else{
  outline(egg(h,hair,0,.093,k===4?-.092:-.125,k===4?.374:.41,k===4?.261:.355,k===4?.275:.31))
  if(k===0){
   for(let j=0;j<4;j++)outline(egg(h,hair,-.247+j*.145,.282+.037*Math.sin(j),.133,.17,.109,.166)).rotation.z=.41
  }
  if(k===3||k===5){
   for(let s of [-1,1])egg(h,hair,.197*s,.243,.121,.24,.116,.19).rotation.z=-.585*s
   if(k===3){
    outline(egg(h,hair,-.24,-.204,-.304,.153,.335,.157)).rotation.z=-.264
    egg(h,trim,-.209,.052,-.32,.117,.08,.108)
   }else outline(egg(h,hair,.161,.335,-.247,.18,.17,.164))
  }
  if(k===2){
   const hat=joint(h,'Cap',0,.252,0);hat.rotation.x=-.065
   outline(turn(hat,shirt,0,0,0,[[-.04,.376],[.098,.449],[.143,.433],[.148,0]],.947))
   turn(hat,navy,0,0,0,[[-.049,.38],[.019,.418]],.948)
   outline(egg(hat,navy,0,-.039,.286,.31,.023,.216))
   egg(hat,0xf5bf42,0,.034,.403,.054,.068,.023)
   egg(hat,0xffe29b,0,.041,.423,.027)
  }
  if(k===4){
   outline(turn(h,trim,0,0,0,[[.164,.452],[.235,.443],[.335,.395],[.426,.292],[.489,.153],[.507,0]],.94))
   ring(h,navy,0,.16,.006,.446,.022,.94)
   for(let s of [-1,1])egg(h,navy,s*.403,.059,.014,.06,.138,.106)
   box(h,ivory,0,.306,.396,.16,.042,.014)
  }
 }
 outline(turn(body,shirt,0,0,0,[[.689,0],[.707,w],[.767,w*1.026],[.972,w*.96],[1.256,w*1.028],[1.343,w*.969],[1.415,.169],[1.422,0]],.807))
 egg(body,pants,0,.696,0,w*.955,.123,w*.74)
 limb(body,skin,[0,1.368,0],[0,1.577,0],.106,.111)
 if(k===0){
  egg(body,trim,0,1.344,-.116,.308,.114,.203)
  box(body,trim,0,.871,.235,.342,.129,.036)
  for(let s of [-1,1])line(body,ivory,.009,[s*.075,1.392,.153],[s*.064,1.291,.254],[s*.055,1.128,.261])
  ring(body,trim,0,.754,0,w*1.01,.022,.81)
 }else if(k===4){
  turn(body,ivory,0,0,0,[[1.08,w*1.01],[1.138,w*1.02]],.824)
  box(body,navy,0,1.113,.266,.077,.13,.021)
  box(body,trim,0,1.138,.281,.046,.032,.009)
  box(body,navy,0,1.036,-.34,.542,.623,.294)
  box(body,trim,0,1.049,-.494,.498,.124,.02)
  for(let s of [-1,1])line(body,navy,.029,[.215*s,1.238,-.31],[.201*s,1.392,0],[.221*s,1.27,.19],[.261*s,.882,.131])
 }else if(k===3){
  ring(body,trim,0,1.391,0,.183,.019,.9)
  for(let y of [.949,1.03,1.111])turn(body,trim,0,0,0,[[y,w*(.99+(y-.948)*.3)],[y+.029,w*(.998+(y-.948)*.3)]],.824)
  line(body,navy,.025,[-.21,1.397,0],[-.125,1.271,.216],[.087,1.016,.221],[.291,.798,.133])
  box(body,0x81452d,.277,.725,.153,.222,.193,.119)
  box(body,0xa25e3c,.277,.768,.22,.22,.097,.027)
  egg(body,G,.277,.739,.24,.021)
 }else{
  for(let s of [-1,1]){
   box(body,k===5?trim:shirt,.082*s,1.337,.205,.127,.108,.038).rotation.z=s*.58
   if(k===2){box(body,0x97713e,.092*s,1.339,.249,.146,.093,.035).rotation.z=s*.59;box(body,trim,s*.245,1.377,0,.167,.031,.116).rotation.z=-s*.28
    box(body,0xbf985d,s*.149,1.112,.236,.138,.138,.035)
    box(body,trim,s*.149,1.171,.257,.142,.017,.013)
    egg(body,G,s*.149,1.144,.26,.012)}
  }
  line(body,trim,.007,[0,1.327,w*.83],[0,1.026,w*.787],[0,.783,w*.845])
  many(4,j=>egg(body,ivory,0,1.276-j*.134,w*(j===2?.803:.846),.014))
  if(k===5){
   line(body,navy,.014,[-.133,1.4,0],[-.18,1.21,.223],[-.112,1.043,.242],[0,1.186,.249],[.129,1.41,0],[.181,1.134,.21])
   egg(body,trim,.181,1.114,.22,.05,.053,.019)
   box(body,trim,-.114,.933,.221,.124,.085,.015)
   box(body,ivory,-.114,.936,.232,.078,.017,.006)
  }else{
   turn(body,0x493126,0,0,0,[[.732,w*1.062],[.806,w*1.053]],.822)
   box(body,G,0,.767,.866*w,.128,.076,.021)
  }
 }
 return body
}
// Motion stage. Distances are in unscaled character space. All poses are seekable.
const ease=x=>{x=T.MathUtils.clamp(x,0,1);return x*x*(3-2*x)}
const ramp=(t,a,b)=>ease((t-a)/(b-a))
const beat=(t,a,b,c,d)=>ramp(t,a,b)*(1-ramp(t,c,d))
const up=new V(0,1,0)
function joint(parent,name,...xyz){let j=group(parent,...xyz);j.name=name;return j}
function chain(root,label,l1,l2,c1,c2,a,b,c,band){
 const upper=joint(root,label+'Upper',0,0,0),lower=joint(root,label+'Lower',0,0,0)
 limb(upper,c1,[0,0,0],[0,l1,0],a,b)
 egg(upper,c1,0,0,0,a)
 if(band)limb(upper,band,[0,l1-.036,0],[0,l1,0],b+.009,b+.006)
 egg(lower,c2,0,0,0,b)
 limb(lower,c2,[0,0,0],[0,l2,0],b,c)
 return (start,end,pole)=>{
  const axis=end.clone().sub(start),length=axis.length()
  if(length>l1+l2+.0001||length<.001)throw Error(label+' unreachable '+length)
  axis.normalize()
  const along=(l1*l1-l2*l2+length*length)/(2*length)
  const bend=pole.addScaledVector(axis,-pole.dot(axis)).normalize()
  const pivot=start.clone().addScaledVector(axis,along).addScaledVector(bend,Math.sqrt(Math.max(0,l1*l1-along*along)))
  upper.position.copy(start);lower.position.copy(pivot)
  upper.quaternion.setFromUnitVectors(up,pivot.clone().sub(start).normalize())
  lower.quaternion.setFromUnitVectors(up,end.clone().sub(pivot).normalize())
  return {upper,lower,pivot}
 }
}
function palm(root,s,skin,grip){
 const hand=joint(root,'Wrist'+s,0,0,0)
 turn(hand,skin,0,0,0,[[-.019,.036],[.015,.046],[.061,.068],[.097,.059],[.106,.041],[.108,0]],.62)
 const fingers=many(4,i=>{
  const length=[.084,.096,.086,.068][i]
  let base=joint(hand,'Finger'+i,s*(i-1.5)*.031,.088,0)
  let tip=joint(base,'Tip',0,length*.53,0)
  limb(base,skin,[0,0,0],[0,length*.53,0],.016,.014)
  egg(tip,skin,0,0,0,.014)
  limb(tip,skin,[0,0,0],[0,length*.47,0],.014,.012)
  egg(tip,skin,0,length*.47,0,.012)
  return {base,tip}
 })
 const thumb=joint(hand,'Thumb',-s*.045,.032,.014)
 line(thumb,skin,.02,[0,0,0],[-s*.023,.029,.01],[-s*.019,.064,.028])
 return {hand,pose(open,curl){
  fingers.forEach(({base,tip},i)=>{
   base.rotation.z=-s*(i-1.5)*(.028+.112*open)
   base.rotation.x=grip?1.24:.13+curl*(.62+i*.085)
   tip.rotation.x=grip?1.12:.12+.89*curl
  })
  thumb.rotation.z=s*(grip?-.79:.35*open-.31*curl)
  thumb.rotation.x=grip?.53:.25
 }}
}
function faceMotion(head,role){
 const initial=head.rotation.clone()
 const eyes=[-1,1].map(s=>{
  const eye=head.getObjectByName('Eye'+s),brow=eye.getObjectByName('Brow')
  const white=joint(eye,'Lids',0,0,0),iris=joint(white,'Pupil',0,0,0)
  for(const part of eye.children.slice(0,2))white.add(part)
  for(const part of eye.children.slice(0,3))iris.add(part)
  return {s,white,iris,brow,y:brow.position.y,z:brow.rotation.z}
 })
 const lips=group(head,0,-.167,.351)
 const mouth=egg(lips,0x53212a,0,0,0,.076,.01,.018)
 const tongue=egg(lips,0xc96054,0,0,.017,.043,.008,.005)
 const smile=line(lips,0x652325,.01,[-.083,.009,-.009],[.009,-.008,.012],[.085,.014,-.009])
 return (t,phase,walk,show)=>{
  const curious=beat(t,2.46,2.76,3.09,3.52),joy=beat(t,3.26,3.83,4.49,5.24)
  const look=beat(t,2.33,2.43,3.07,3.23)*(role%2?1:-1)
  const idle=t>6?(t-6)%(3.17+role*.032):0
  const blink=beat(idle,1,1.069,1.089,1.194)+beat(t,.72,.789,.805,.919)+beat(t,3.075,3.145,3.16,3.27)+beat(t,5.21,5.28,5.31,5.419)
  const nod=beat(t,3.55,3.79,3.82,4.12)+.42*beat(t,4.07,4.23,4.26,4.52)
  head.rotation.set(initial.x+.147*nod-.074*curious+.018*walk*Math.sin(phase*2)+.014*Math.sin(t*3),
   initial.y+.32*(role%2?1:-1)*beat(t,2.42,2.92,3.15,3.71)-.049*walk*Math.sin(phase),
   initial.z+.079*show-.048*nod+.012*Math.sin(t*2))
  for(const {s,white,iris,brow,y,z} of eyes){
   white.scale.y=(1+.21*curious-.27*joy)*(1-.955*blink)
   iris.position.x=.025*look+.005*Math.sin(t*2.8);iris.position.y=.008*curious-.009*nod
   brow.position.y=y+.042*curious+.016*joy-.013*blink
   brow.rotation.z=z-s*.19*curious+s*.1*joy
  }
  const open=.034*curious+.046*joy*(.74+.26*Math.cos(13*t))
  mouth.scale.set(.056-.021*curious+.033*joy,.007+open,.019)
  tongue.visible=open>.024;tongue.position.y=-open*.52
  smile.scale.set(1+.12*joy,1+joy,1);smile.visible=open<.021
 }
}
// Each step ends at a fixed floor coordinate. The body follows the feet.
function gait(t,k){
 const slow=k===1,step=slow?.49:k===4?.378:.417+.012*k
 const u=T.MathUtils.clamp(t/step,0,5),stride=slow?.247:k===4?.373:.32
 const walk=ramp(u,0,.52)*(1-ramp(u,4.48,5))
 const center=(u<1?u*u*.5:u>4?4-.5*(5-u)**2:u-.5)*stride-4*stride
 function foot(s){
  let z=-4*stride,y=0,pitch=0
  for(let j=s===1?0:1;j<5;j+=2){
   let f=T.MathUtils.clamp(u-j,0,1),lift=Math.sin(f*pi)**2
   z+=stride*(j===0||j===4?1:2)*ease(f)
   y+=lift*(slow?.063:.103);pitch+=lift*(.23-.39*f)
  }
  return {z,y,pitch}
 }
 return {center,walk,phase:pi*u,foot}
}

function rig(parent,k,x,z,yaw){
 const [,w,size,shirt,trim,lower,skin]=profiles[k]
 const root=joint(parent,'Rig'+k,x,0,z);root.rotation.y=yaw;root.scale.setScalar(size)
 const body=character(root,k)
 body.scale.setScalar(1)
 const playFace=faceMotion(body.getObjectByName('Head'),k)
 const pelvis=joint(root,'Pelvis',0,0,0)
 const ground=joint(root,'Contact',0,0,0);shade(ground,0,.024,0,1.18,.69)
 const tracking=[]
 const sides=[-1,1].map(s=>{
  const shoe=joint(root,'Ankle'+s,0,0,0)
  const shadow=joint(root,'Shadow'+s,0,0,0);shade(shadow,0,.025,.047,.43,.59)
  const sneaker=k===0||k===3||k===4
  outline(egg(shoe,sneaker?navy:0x372831,0,-.008,.052,.126,.087,.199))
  egg(shoe,sneaker?ivory:ink,0,-.064,.052,.13,.031,.206)
  if(sneaker)egg(shoe,ivory,0,-.021,.186,.102,.047,.071)
  const leg=chain(root,'Leg'+s,.365,.364,lower,lower,.143,.116,.104,null)
  const arm=chain(root,'Arm'+s,.321,.31,shirt,[0,3,5].includes(k)?shirt:skin,.099,.072,.048,trim)
  const {hand,pose}=palm(root,s,skin,false)
  return (t,step,show,lean,bob)=>{
   const {center,walk,phase,foot}=step,f=foot(s)
   shoe.position.set(.157*s,.095+f.y,f.z);shoe.rotation.x=f.pitch
   shadow.position.set(.157*s,0,f.z);shadow.scale.setScalar(1-f.y*2)
   const solved=leg(new V(.15*s+lean,.777+bob,center),shoe.position,new V(.07*s,0,1))
   const shoulder=body.localToWorld(new V(s*w*.95,1.31,0));root.worldToLocal(shoulder)
   const lead=[1,3,5].includes(k)?-1:1
   const lift=show*(s===lead?1:[1,4].includes(k)?.38:.094)
   const swing=-s*walk*Math.sin(phase-pi*.49)
   const wave=lift*Math.sin(10*t+k)
   let wrist=new V(s*(w+.133+.208*lift),.749+.411*lift+.021*swing+.025*wave,.074+.207*swing+.224*lift)
   if(k===1||k===5)wrist.lerp(new V(s*.168,1.129,.36),lift)
   if(k===0||k===4)wrist.y+=.128*lift
   if(k===2)wrist.lerp(new V(s*.438,1.352,.293),lift)
   wrist.add(new V(lean,bob,center))
   if(shoulder.distanceTo(wrist)>.623)wrist.sub(shoulder).setLength(.623).add(shoulder)
   hand.position.copy(wrist)
   hand.rotation.set(-.21-.29*lift+.12*swing,.17*s,-s*(pi-.19-(k===2?2.85:2.24)*lift+.156*wave))
   pose(lift,.56-.48*lift+.052*Math.sin(t*4+s))
   arm(shoulder,wrist,new V(s*.72,-.74,-1))
   tracking.push([s,f.y,shoe.position.z,wrist.distanceTo(shoulder)])
  }
 })
 const edges=[]
 root.traverse(node=>{if(node.isMesh&&!node.material.transparent&&node.material!==rim&&/^(Leg|Arm|Wrist|Finger|Tip|Thumb)/.test(node.parent.name))edges.push(node)})
 edges.forEach(outline)
 return t=>{
  t=Math.max(0,t)
  const step=gait(t,k),{center,walk,phase}=step
  const cue=t-[.08,-.12,.146,.27,-.15,.18,-.06,.22,.08,-.24,-.25,.14,.29,-.09,.04][k]
  const show=beat(cue,2.73,3.23+.083*(k%4),3.94+.075*(k%3),4.91)
  const lean=-.038*walk*Math.sin(phase)+.029*show
  const bob=.018*walk*(-Math.cos(phase*2))+.005*Math.sin(t*3.05+k)-.024*beat(t,3.54,3.79,3.83,4.16)
  pelvis.position.set(lean,.777+bob,center)
  ground.position.z=center
  body.rotation.set(.046*walk+.036*show,.104*walk*Math.cos(phase)+.116*show,.023*walk*Math.sin(phase)-.031*show)
  body.position.copy(pelvis.position).sub(new V(0,.777,0).applyQuaternion(body.quaternion))
  body.scale.y=1+.004*Math.sin(3*t+k)
  playFace(cue,phase,walk,show)
  tracking.length=0
  sides.forEach(fn=>fn(t,step,show,lean,bob))
  return tracking
 }
}

const key=location.search.slice(1)||'cast',id=profiles.findIndex(p=>p[0]===key)
const single=id>=0,all=key==='cast',first=single?id:key==='work'?3:0
r.setSize(single?720:all?1800:1280,single?960:all?680:720)
const cam=new T.PerspectiveCamera(32,r.domElement.width/r.domElement.height,.03,42)
S.background=new T.Color(0x263347)
const wall=box(S,0x253247,0,2,-3.9,35,10,.15)
box(S,0x46536a,0,-.055,0,35,.11,30).receiveShadow=true
S.add(new T.HemisphereLight(0xfff6ef,0xe2e6ff,1.97))
let sun=put(S,new T.DirectionalLight(0xffeedc,1.3),-3,7,4);sun.castShadow=true
sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-6,right:6,top:5,bottom:-5,near:.2,far:22});sun.shadow.normalBias=.012
const N=single?1:all?6:3
const players=many(N,j=>rig(S,first+j,(j-(N-1)/2)*(all?1.59:1.65),0,single?-.19:((N-1)/2-j)*.083))
function draw(t,angle=0){
 const stats=players.map((play,j)=>play(Math.max(0,t-j*.093)))
 const distance=single?5.26:all?6.59:5.45
  const offset=single?gait(t,id).center*profiles[id][2]:0
 const x=offset*Math.sin(-.19),z=offset*Math.cos(-.19)
 wall.visible=Math.cos(angle)>.08
 cam.position.set(x+distance*Math.sin(angle),1.52,z+distance*Math.cos(angle))
 cam.lookAt(x,1.217,z)
 r.render(S,cam)
 return stats
}
const gl=r.getContext()
window.driver=gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)
window.cast={draw,profiles,players}
draw(3.78)
if(!location.hash.includes('manual')){
 const start=performance.now()
 function tick(now){draw((now-start)/1000);requestAnimationFrame(tick)}
 requestAnimationFrame(tick)
}
