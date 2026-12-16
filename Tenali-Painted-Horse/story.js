import * as T from './three.module.min.js'
const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,powerPreference:'high-performance'})
document.body.append(r.domElement)
r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap
const S=new T.Scene(),V=T.Vector3,pi=Math.PI,G=0xd89938,I=0x241822,W=0xffe6af,R=0xa72339,B=0x115459,F=0xe68a25
const many=(n,f)=>Array.from({length:n},(_,i)=>f(i))
function put(p,o,x,y,z){p.add(o);o.position.set(x,y,z);return o}
const group=(p,...a)=>put(p,new T.Group(),...a)
function mesh(p,g,c,...a){const o=put(p,new T.Mesh(g,c.isMaterial?c:new T.MeshStandardMaterial({color:c,roughness:c===G?.34:.75,metalness:c===G?.46:0,side:T.DoubleSide})),...a);o.castShadow=o.receiveShadow=true;return o}
function egg(p,c,x,y,z,a,b=a,d=a){let o=mesh(p,new T.SphereGeometry(1,28,18),c,x,y,z);o.scale.set(a,b,d);return o}
const box=(p,c,x,y,z,a,b,d)=>mesh(p,new T.BoxGeometry(a,b,d),c,x,y,z)
function turn(p,c,x,y,z,path,depth=1,pleat=0){let g=new T.LatheGeometry(path.map(([y,r])=>new T.Vector2(r,y)),96),q=g.attributes.position
if(pleat){for(let i=0;i<q.count;i++){let a=Math.atan2(q.getX(i),q.getZ(i)),k=1+pleat*Math.cos(16*a);q.setXYZ(i,q.getX(i)*k,q.getY(i),q.getZ(i)*k)}g.computeVertexNormals()}
let o=mesh(p,g,c,x,y,z);o.scale.z=depth;return o}
function ring(p,c,x,y,z,a,b,d=1){let o=mesh(p,new T.TorusGeometry(a,b,10,56),c,x,y,z);o.rotation.x=pi/2;o.scale.y=d;return o}
function line(p,c,w,...ps){return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(ps.map(a=>new V(...a))),24,w,10),c,0,0,0)}
function limb(p,c,a,b,u,v){const A=new V(...a),D=new V(...b).sub(A),o=mesh(p,new T.CylinderGeometry(v,u,D.length(),24),c,...A.addScaledVector(D,.5).toArray());o.quaternion.setFromUnitVectors(new V(0,1,0),D.normalize());return o}
// Painted cotton, block-printed silk and soft contact shadows.
function print(base,ink,kind=0){
 const c=document.createElement('canvas');c.width=c.height=256
 const d=c.getContext('2d');d.fillStyle='#'+base.toString(16).padStart(6,'0');d.fillRect(0,0,256,256)
 d.fillStyle=ink;d.strokeStyle=ink
 for(let i=0;i<256;i+=4){d.globalAlpha=.065;d.fillRect(0,i,256,1);d.fillRect(i,0,1,256)}
 d.globalAlpha=kind===2?.75:.41
 for(let y=32;y<256;y+=64)for(let x=32;x<256;x+=64){
 d.save();d.translate(x,y);d.rotate(Math.PI/4)
 if(kind===1){d.strokeRect(-15,-15,30,30);d.fillRect(-4,-4,8,8)}
 else{for(let i=0;i<8;i++){d.rotate(Math.PI/4);d.beginPath();d.ellipse(0,10,3,7,0,0,7);d.fill()}d.fillRect(-2,-2,4,4)}
 d.restore()}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(kind===2?6:4,kind===2?18:1)
 return new T.MeshStandardMaterial({map:t,roughness:.86,side:T.DoubleSide})
}
function shade(p,x,y,z,w,d){
 const c=document.createElement('canvas');c.width=c.height=96
 const a=c.getContext('2d'),g=a.createRadialGradient(48,48,1,48,48,48)
 g.addColorStop(0,'#250d13aa');g.addColorStop(1,'#250d1300');a.fillStyle=g;a.fillRect(0,0,96,96)
 let m=mesh(p,new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false}),x,y,z)
 m.rotation.x=-pi/2;m.castShadow=m.receiveShadow=false
}
function actor(p,id,x,z,yaw=0,mood='rest',live=false){
const o=group(p,x,0,z);o.name=['Tenali','King','Painter','Minister','Poet'][id];o.rotation.y=yaw
const royal=id===1,sage=id===3,art=id===2,skin=[0xae5229,0xc66c38,0x914424,0xaa5c38,0xc87648][id],cloth=[F,R,0x265475,0x573658,B][id],accent=[B,G,0xe06036,0x9fbbab,F][id],hair=sage?0xddd4bd:I,w=[.31,.406,.33,.36,.315][id]
o.scale.setScalar([.98,1.06,1,.97,.91][id])
const silk=print(cloth,royal?"#ffbc64":"#ffe7ad",id%2)
if(!live)shade(o,0,.023,0,1.26,.68)
if(!live)for(const s of [-1,1]){
shade(o,s*.155,.024,.055,.41,.62)
egg(o,0x532329,s*.155,.082,.055,.113,.081,.202)
egg(o,G,s*.155,.097,.216,.075,.032,.054)
turn(o,W,s*.15,.128,0,[[0,.09],[.08,.105],[.28,.145],[.65,.15]],.95,.037)}
turn(o,id===0?W:silk,0,0,0,[[.295,0],[.295,w*1.09],[.36,w*1.1],[.67,w],[.91,w*.89],[1.03,0]],.81,.035)
for(const h of [.32,.37])ring(o,id===0?R:G,0,h,0,w*1.11,h===.32?.016:.008,.81)
turn(o,silk,0,0,0,[[.77,0],[.77,w],[.94,w*.94],[1.09,w],[1.29,w*1.03],[1.35,w*.96],[1.406,w*.68],[1.421,.143],[1.421,0]],.82)
turn(o,accent,0,0,0,[[.763,w*1.03],[.836,w*1.01],[.88,w]],.84)
for(let h of [.77,.873])ring(o,G,0,h,0,w*1.025,.012,.84)
egg(o,G,0,.82,w*.86,.07,.067,.026);egg(o,R,0,.82,w*.86+.024,.033,.035,.014)
limb(o,skin,[0,1.35,0],[0,1.64,0],.128,.122)
for(let j=0;j<(royal?3:1);j++)many(23,i=>{let a=i*pi/22;egg(o,royal&&j===1?W:G,w*.73*Math.cos(a),1.398-(.17+j*.075)*Math.sin(a),.135+w*.54*Math.sin(a),.021)})
// Border and folds across the waist. Each court role has a different drape.
for(let i=-2;i<=2;i++)line(o,id===0?0xe1b46d:accent,.009,[i*.025,.77,w*.8],[i*.038,.55,w*.86],[i*.045,.389,w*.88])
if(royal||id===0||id===4){
 const a=royal?0x781332:accent
 for(let i=-5;i<=5;i++){
 let k=i*.015
 line(o,Math.abs(i)===5?G:a,.014,[-w*.74+k,1.394,.01],[-w*.66+k,1.31,.226],[k,1.099+k*.62,w*.85],[w*.65,.923+k,w*.68],[w*.917,.9+k,.118])}
}
if(royal){
 for(let side of [-1,1]){egg(o,G,side*.385,1.33,0,.158,.078,.168);egg(o,B,side*.394,1.335,.158,.037)}
 egg(o,G,0,1.069,.377,.076,.089,.027);egg(o,B,0,1.069,.401,.043,.055,.023)
}
if(art||sage){
let path=[[-w*.8,.55,.22],[-w*.74,.89,.237],[-w*.69,1.29,.209],[-w*.73,1.415,0],[-w*.78,1.29,-.19],[-w*.71,.57,-.23]]
for(let j=-3;j<=3;j++)line(o,Math.abs(j)===3?G:accent,.019,...path.map(([x,y,z])=>[x+j*.025,y+j*.005,z]))}
if(!live){
for(const s of [-1,1]){
const raised=s===1&&(art||id===0||id===4||(!sage&&mood==='laugh')||mood==='anger'),A=[s*w*.94,1.31,0],E=[s*(w+.105),1.015,.057],H=raised?[s*(w+.272),art?1.19:id===4?1.052:1.213,.218]:[s*(w-.039),.817,.264]
egg(o,cloth,...A,.113,.113,.125);limb(o,cloth,A,E,.115,.081)
limb(o,G,A.map((v,i)=>v*.12+E[i]*.88),E,.087,.088);egg(o,skin,...E,.076)
limb(o,skin,E,H,.077,.048);limb(o,G,E.map((v,i)=>v*.13+H[i]*.87),H,.064,.063)
const hand=group(o,...H);hand.rotation.z=raised?(art?.87:id===0?-.96:-.38)*s:pi+.29*s
egg(hand,skin,0,.052,0,.066,.078,.045)
if(art&&raised){
 many(4,i=>{let x=(i-1.5)*.029;line(hand,skin,.016,[x,.093,0],[x,.104,.05],[x,.074,.079],[x,.052,.064])})
 egg(hand,skin,-.045,.048,.068,.024,.045,.021).rotation.z=.96
}else {
many(4,i=>{let t=(i-1.5)*.029;egg(hand,skin,t,.128-Math.abs(t)*.49,.017,.016,.059,.018).rotation.x=.32})
egg(hand,skin,-s*.058,.073,.037,.023,.05,.024).rotation.z=s*.65}
if(art&&raised){limb(hand,0x713624,[-.22,.068,.05],[.31,.068,.05],.011,.021);limb(hand,G,[.25,.068,.05],[.34,.068,.05],.02,.023);limb(hand,R,[.34,.068,.05],[.43,.068,.05],.028,.001)}}
if(id===4){limb(o,0xffd692,[.36,1.137,.284],[.816,1.137,.284],.045,.045);limb(o,R,[.563,1.137,.284],[.597,1.137,.284],.049,.049)}
if(sage)limb(o,0x703522,[-.349,0,.306],[-.349,.827,.306],.029,.033)
}
face(o,id,mood,skin,hair,accent,-1,live)
return o}
function face(o,id,mood,skin,hair,accent,day=-1,live=false){
const royal=id===1,sage=id===3,art=id===2
const h=group(o,0,1.81,0);h.name='Head';h.rotation.z=id===0?-.105:art?.057:0
h.scale.x=[.956,1.14,.926,1.01,.99][id];h.scale.y=[1,.988,1.032,1.01,.948][id];h.rotation.y=id===0?.105:art?-.05:0
egg(h,skin,0,0,0,.343,.389,.322);egg(h,hair,0,.073,-.097,.353,.365,.297)
for(let s of [-1,1]){
egg(h,skin,.336*s,-.012,0,.068,.102,.057)
if(day<0){ring(h,G,.356*s,-.117,.034,.052,.012).rotation.x=0
egg(h,G,.356*s,-.17,.038,.019)}
let e=group(h,s*.135,.022,.286);e.name="Eye"+s;e.rotation.y=s*.38;e.scale.y=[1.14,.87,1.08,.73,1.2][id];e.scale.x=sage?.88:1
if(mood!=='laugh'){
egg(e,I,0,0,0,.099,.055,.026);egg(e,0xfff3d9,0,-.004,.005,.092,.047,.026)
egg(e,0x50261e,-.008,0,.025,.044,.046,.02);egg(e,I,-.009,.002,.038,.028,.032,.012);egg(e,0xffffff,-.021,.016,.051,.009)
}else line(e,I,.013,[-.077,0,.018],[0,.03,.032],[.077,0,.018])
let b=group(e,0,.098+(s===1&&id===0?.045:0),-.007);b.name="Brow";b.rotation.z=(mood==="anger"?.51:royal?.12:art?-.24:-.12)*s
line(b,hair,royal?.026:.016,[-.085,-.005,.008],[0,.017,.015],[.078,0,0])
if(royal||sage||id===4)line(h,hair,royal?.032:.022,[0,-.107,.32],[.081*s,-.121,.305],[.175*s,-.137,.268],[.228*s,-.081,.224])}
egg(h,skin,0,-.038,.316,.054,.085,.067)
if(id===0||royal)egg(h,W,0,.164,.289,.019,.061,.012).rotation.x=-.48
egg(h,R,0,.138,.302,.016,.022,.013)
if(!live){
if(mood==='laugh')egg(h,0x581827,0,-.183,.261,.085,.05,.021)
else line(h,0x6d2822,.011,[-.077,-.155,.278],[0,-.168,.279],[.082,-.148,.281])
}
if(sage){
 many(7,i=>egg(h,hair,(i-3)*.05,-.258+Math.abs(i-3)*.021,.192,.063,.239-Math.abs(i-3)*.04,.093))
}
if(art&&day!==8)for(let i=-2;i<=2;i++)egg(h,I,i*.107,.174,.22-.02*i*i,.084,.092,.074)
if(!live&&id===0)line(h,0x622322,.012,[-.067,-.158,.28],[.035,-.164,.282],[.107,-.128,.277])
if(day>=0){
 if(day===6||day===8){
  for(let side of [-1,1]){
   egg(h,hair,.157*side,.254,.094,.223,.128,.213).rotation.z=-.42*side
   egg(h,0xc27a31,.35*side,-.108,.04,.023)
  }
  egg(h,hair,-.14,.006,-.328,.214,.198,.181)
  if(day===6)many(8,i=>egg(h,W,-.265-.067*Math.sin(i*.45),.161-i*.04,-.231,.043))
  if(day===8)for(let i=0;i<2;i++)line(h,0x893d28,.005,[-.09,.178+i*.026,.269],[0,.18+i*.026,.279],[.09,.178+i*.026,.269])
 }else if([2,5,7].includes(day)){
  const wrap=group(h,0,.22,0);wrap.rotation.z=day===7?.19:-.11
  egg(wrap,day===5?W:hair,0,.063,0,.36,day===5?.184:.118,.347)
  for(let i=0;i<(day===5?4:2);i++)ring(wrap,accent,0,.041*i,0,.343,.051).rotation.z=i%2?.12:-.089
  egg(wrap,accent,-.348,.025,-.087,.086,.083,.09)
  egg(wrap,accent,-.367,-.12,-.099,.052,.175,.069).rotation.z=-.19
 }else{
  egg(h,hair,0,.262,-.019,.35,.157,.325)
  many(day===9?6:4,i=>egg(h,hair,(i-(day===9?2.5:1.5))*(day===9?.098:.126),.269+.032*Math.sin(i),.175,.111,.104,.129).rotation.z=.42)
  if(day===0){egg(h,I,0,.415,-.114,.13,.145,.13);ring(h,B,0,.373,-.113,.119,.019)}
  if(day===1)egg(h,I,0,.017,-.312,.19,.189,.156)
 }
 if(day===9)h.scale.multiplyScalar(1.17)
 if(day===8)h.scale.y=.927
 return h
}
if(royal)many(9,i=>{let a=(i-4)*.29;egg(h,W,.362*Math.sin(a),.198,.362*Math.cos(a),.016,.025,.016)})
if(id===0){
egg(h,I,0,.415,-.114,.13,.145,.13);ring(h,G,0,.373,-.113,.119,.019)
for(let i=0;i<3;i++)egg(h,I,-.19+i*.134,.292,.072,.162,.107,.166)
}else if(royal){
turn(h,G,0,.212,0,[[0,.365],[.105,.347],[.18,.291],[.31,.243],[.411,.154],[.476,.044],[.476,0]])
for(const [a,y] of [[.366,.026],[.339,.108],[.281,.205],[.23,.328]])ring(h,G,0,.212+y,0,a,.02)
many(16,i=>egg(h,i%2?B:R,.356*Math.sin(i*pi/8),.279,.356*Math.cos(i*pi/8),.025,.036,.025))
egg(h,G,0,.331,.345,.089,.114,.044);egg(h,B,0,.338,.387,.055,.076,.027);egg(h,G,0,.727,0,.069)
}else{
const tur=group(h,0,.212,0);tur.rotation.z=art?.23:sage?-.03:-.16;tur.scale.y=art?.78:sage?1.24:1
egg(tur,accent,0,.097,0,.39,.182,.369)
many(4,i=>{let a=ring(tur,i===1?G:accent,0,-.001+i*.047,0,.347-i*.006,i===1?.027:.069);a.rotation.z=(i<2?-.14:.13)})
if(art){egg(tur,accent,-.37,.051,0,.094,.118,.092);egg(tur,accent,-.393,-.117,-.047,.062,.209,.069).rotation.z=-.28}
else {egg(tur,G,-.176,.072,.343,.056,.059,.025);egg(tur,R,-.176,.072,.368,.03)}
if(id===4){egg(tur,B,-.243,.232,.324,.065,.195,.018).rotation.z=.45;egg(tur,0x3496a4,-.285,.308,.34,.043,.069,.015)}}
return h}

// Ordinary cotton wardrobe. First five entries reuse the court face IDs.
const locals=[
 ['Tenali',0,.31,.98,0xe89b43,B,0xf4dcaf,0xae5229],
 ['King',1,.406,1.06,0xf0d1a1,0x933334,0xf2dfb8,0xc66c38],
 ['Painter',2,.33,1,0x387087,0xbc502d,0xd8bd8c,0x914424],
 ['Minister',3,.36,.97,0xdedac3,0x745479,0xf2deba,0xaa5c38],
 ['Poet',4,.315,.91,0x428274,0xd98932,0xf6dcb8,0xc87648],
 ['Farmer',4,.37,1.027,0xb26738,0xede1b9,0x345963,0x864325],
 ['Flower seller',0,.304,.938,0x75233b,0xe4922e,0xa7264a,0xad5535],
 ['Potter',1,.348,.957,0x537550,0x943d26,0xdbc39f,0x9e4d2f],
 ['Grandmother',2,.334,.895,0x44577a,0x244966,0x72a49b,0x99532e],
 ['Boy',2,.296,.695,0xd86832,0xf6c88e,0x315777,0xbe6a39]]
function everyday(p,k,x,z,yaw=0,live=false){
 const [name,id,w,size,shirt,trim,lower,skin]=locals[k],sari=k===6||k===8,kid=k===9
 const o=group(p,x,0,z);o.name=name+' / everyday';o.scale.setScalar(size);o.rotation.y=yaw
 const hair=k===3||k===8?0xccc5b3:I
 face(o,id,'rest',skin,hair,trim,k,live)
 if(!live)shade(o,0,.023,0,1.21,.68)
 const hem=sari?.14:kid?.49:[2,5,7].includes(k)?.365:.229
 if(!live)for(let s of [-1,1]){
  const a=.156*s
  shade(o,a,.024,.052,.44,.64)
  limb(o,skin,[a,.085,0],[a,.66,0],.072,.109)
  egg(o,0x542e20,a,.045,.054,.109,.039,.187)
  egg(o,skin,a,.088,.068,.098,.054,.16)
  line(o,0x844124,.02,[a-.094,.076,.124],[a,.142,.125],[a+.094,.076,.124])
  if(kid)limb(o,lower,[a,.425,0],[a,.84,0],.146,.157)
 }
 if(!kid){
  turn(o,lower,0,0,0,[[hem,0],[hem,w*1.18],[hem+.057,w*1.18],[.639,w*1.05],[.88,w*.97],[.89,0]],.81,.025)
  for(let i=0;i<2;i++)ring(o,k===5?W:trim,0,hem+.024+i*.041,0,w*1.193,i?.006:.015,.813)
  for(let i=-2;i<=2;i++)line(o,lower,.019,[i*.027,.818,w*.813],[i*.04,.57,w*.869],[i*.047,hem+.09,w*.937])
 }
 turn(o,shirt,0,0,0,[[.773,0],[.773,w*1.05],[.87,w*1.016],[1.032,w*.949],[1.241,w*1.021],[1.346,w*.953],[1.406,w*.701],[1.438,.131],[1.438,0]],.825)
 limb(o,skin,[0,1.399,0],[0,1.614,0],.119,.113)
 ring(o,trim,0,1.428,0,.169,.012,.87)
 if(!kid)turn(o,sari?lower:trim,0,0,0,[[.76,w*1.086],[.812,w*1.065],[.849,w*1.054]],.853)
 // Conform the drape to the elliptical chest, including the shoulder slope.
 function drape(points,color,radius){
  const curve=new T.CatmullRomCurve3(points.map(v=>new V(...v)))
  const pts=curve.getPoints(48).map(({x,y,z})=>{
   const profile=[[.48,1.23],[.85,1.16],[1.032,.975],[1.241,1.048],[1.346,.99],[1.406,.735],[1.44,.39],[1.6,.39]]
   const j=profile.findIndex(([a])=>a>=y)
   const [ya,wa]=profile[j-1],[yb,wb]=profile[j]
   const rw=w*(wa+(wb-wa)*(y-ya)/(yb-ya))
   if(z>0)z=Math.max(z,.83*Math.sqrt(Math.max(0,rw*rw-x*x))+.012)
   return [x,y,z]
  })
  line(o,color,radius,...pts)
 }
 if(sari){
  for(let i=-8;i<=8;i++){
   let t=i*.017
   drape([[-w*.85+t,.53,-.206],[-w*.792+t,1.31,-.175],[-w*.71+t,1.463,0],[-w*.62+t,1.304,.218],[t,1.089+t*.62,w*.872],[w*.72,.912+t*.81,w*.669],[w*.96,.852+t,.104]],Math.abs(i)>=7?trim:lower,.016)}
 }else if(!kid){
  for(let i=-4;i<=4;i++){
   let t=i*.021
   drape([[-w*.77+t,.689,-.199],[-w*.73+t,1.295,-.181],[-w*.698+t,1.457,0],[-w*.645+t,1.28,.229],[-w*.614+t,.952,.252],[-w*.66+t,k===2?.864:.612,.291]],Math.abs(i)===3?shirt:trim,.016)
  }
  for(let i=0;i<3;i++)egg(o,0x804729,0,1.326-i*.101,w*.835,.013)
 }
 if(live)return o
 for(let s of [-1,1]){
  const carrying=s===1&&(k===6||k===7),wave=s===1&&[0,4,9].includes(k)
  const A=[s*w*.955,1.31,0],E=[s*(w+.122),1.028,.053],H=carrying?[w+.115,.984,.34]:wave?[w+.279,kid?1.274:1.166,.217]:[s*(w+.106),.748,.153]
  egg(o,shirt,...A,.109,.115,.119);limb(o,shirt,A,E,.111,.083)
  egg(o,skin,...E,.077);limb(o,skin,E,H,.077,.048)
  limb(o,trim,A.map((v,i)=>v*.088+E[i]*.912),E,.088,.086)
  const hand=group(o,...H);hand.rotation.z=wave?-.74:carrying?1.416:pi+.097*s
  egg(hand,skin,0,.048,0,.061,.074,.042)
  many(4,i=>egg(hand,skin,(i-1.5)*.029,.121-.011*Math.abs(i-1.5),.016,.016,.055,.017).rotation.x=.38)
  egg(hand,skin,-s*.057,.069,.034,.022,.045,.02).rotation.z=.72*s
 }
 if(k===6){
  const b=group(o,w+.036,1.039,.351)
  turn(b,0xb26632,0,0,0,[[0,0],[0,.139],[.144,.244],[.152,0]])
  many(5,i=>ring(b,0xe09b4c,0,.026+i*.03,0,.159+i*.021,.008))
  many(28,i=>egg(b,[W,F,0xc8394a,0xffb31a][i%4],.038*Math.sqrt(i)*Math.cos(i*2.4),.202-i*.0018,.038*Math.sqrt(i)*Math.sin(i*2.4),.047))
 }
 if(k===7){
  turn(o,0xac492b,w+.053,1.039,.36,[[0,0],[0,.103],[.105,.185],[.174,.194],[.233,.162],[.289,.092],[.345,.101],[.366,.13],[.379,.093],[.301,.077]])
  for(let y of [1.182,1.217])ring(o,0xffc089,w+.053,y,.36,.194,.007)
 }
 return o
}

function artMap(mode){
const cv=document.createElement('canvas');cv.width=1080;cv.height=810
const c=cv.getContext('2d')
function rect(x,y,w,h,f){c.fillStyle=f;c.fillRect(x,y,w,h)}
function dot(x,y,a,b,f){c.fillStyle=f;c.beginPath();c.ellipse(x,y,a,b,0,0,7);c.fill()}
function stroke(path,f,d){c.lineCap='round';c.strokeStyle=f;c.lineWidth=d;c.stroke(new Path2D(path))}
rect(0,0,1080,810,'#ffe6b3')
if(mode==='vista'){
 rect(0,0,1080,810,'#9cd4d5');dot(352,201,74,85,'#ffefb8')
 for(let k=0;k<3;k++)many(9,i=>dot(i*142,633+k*91,221,247+130*Math.sin(i*6.97+k*4),['#779da3','#417c73','#125855'][k]))
 many(6,i=>{let x=55+184*i,y=520+67*Math.sin(i*5);rect(x,y,142,214,'#ffc77b');rect(x+44,y+67,42,90,'#663326');stroke('M'+(x-13)+' '+y+' h166','#a73e22',47)})
 many(19,i=>dot(i*62,844,91,124+Math.sin(i)*62,'#62833d'))
}else if(mode==='village'){
rect(0,0,1080,420,'#98c9b6');dot(724,132,85,85,'#ffe4a0')
for(let j=0;j<2;j++)many(7,i=>dot(i*193,420,209,120+Math.sin(i*4+j)*72+j*56,j?'#54806c':'#779f86'))
rect(0,385,1080,425,'#b1b955')
many(3,i=>{let x=260+i*262;rect(x,283,207,149,'#ffd69a');rect(x+84,347,49,85,'#603328')
c.fillStyle='#bd4a29';c.fill(new Path2D('M'+(x-28)+' 309 l65 -97 h135 l63 97Z'))
many(9,j=>stroke('M'+(x+43+j*14)+' 222 l'+((j-4)*12)+' 80','#ed8951',4))})
many(3,i=>{let x=260+i*262
 for(let dx of [21,152]){rect(x+dx,332,34,40,'#945133');rect(x+dx+4,335,26,32,'#354848');rect(x+dx+14,335,4,32,'#ffc880')}
 rect(x,307,207,10,'#d8874b');rect(x,423,207,9,'#b7562b')})
 many(68,i=>{let x=17+(i*173)%1050,y=472+(i*149)%325;stroke('M'+x+' '+y+'l-6 -11 m6 11 l7 -15','#899739',3);if(i%3===0)dot(x,y-12,4,4,'#ffe391')})
 stroke('M525 445 Q870 492 503 605T608 844','#edb766',105)
stroke('M88 586 Q118 306 132 164 M101 391 L236 234','#703d28',44)
many(24,i=>dot(137+142*Math.sin(i*7),158+92*Math.cos(i*2),92,57,i%2?'#195144':'#2f7053'))
for(let i=0;i<2;i++){let x=257+i*153,y=411+i*40
dot(x,y+308,78,15,'#928944');for(let s of [-1,1])rect(x+s*23-10,y+209,21,96,'#733523')
rect(x-47,y+113,94,139,'#fbe4a3');dot(x,y+104,61,91,i?'#14626a':'#ab342c');dot(x,y,47,56,'#472528');dot(x,y-33,59,32,i?'#ef992d':'#faf0c5')
stroke('M'+(x-37)+' '+(y+58)+'l73 104','#ffc859',16)}
for(let x of [808,856,985,1031])rect(x,590,18,128,'#713728')
dot(947,560,165,84,'#fff3c9');dot(879,532,58,48,'#89452a');dot(1026,575,48,59,'#87432a')
stroke('M811 524 Q747 568 778 673','#492326',10);dot(778,674,12,28,'#492326')
}else{
many(6,i=>stroke('M1090 '+(234+5*i)+' C856 216 804 532 '+(597+8*i)+' '+(451+11*i)+' Q490 '+(416+i*10)+' 456 '+(497+7*i),'#291e26',7+i))
many(26,i=>stroke('M'+(260+i*28)+' 700 l'+(31*Math.sin(i*34))+' '+(-28-68*Math.abs(Math.sin(i*7))),'#538743',7))}
let seed=7;for(let i=0;i<36000;i++){seed=seed*16807%2147483647;rect(seed%1080,Math.floor(seed/1080)%810,2,2,'#502a1611')}
const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;return new T.MeshBasicMaterial({map:t})}
function painting(p,m,x,z){
let a=group(p,x,0,z);a.name=m
for(let s of [-1,1])limb(a,0x663328,[.85*s,0,0],[.45*s,2.4,-.14],.05,.042)
box(a,0x743625,0,1.47,0,2.34,1.8,.1)
box(a,G,0,1.47,.061,2.27,1.73,.034)
mesh(a,new T.PlaneGeometry(2.16,1.62),artMap(m),0,1.47,.081)
if(m==='covered'){
let g=new T.PlaneGeometry(2.45,2.13,100,32),q=g.attributes.position
for(let i=0;i<q.count;i++){let x=q.getX(i);q.setZ(i,.056*Math.cos(x*18));q.setY(i,q.getY(i)+.034*Math.cos(x*11))}
g.computeVertexNormals();mesh(a,g,R,0,1.37,.17);line(a,G,.018,...many(60,i=>{let x=i/59*2.44-1.22;return [x,.38+.034*Math.cos(x*11),.185+.056*Math.cos(x*18)]}))}
return a}
function lamp(p,x,z){
turn(p,G,x,0,z,[[0,.19],[.06,.19],[.12,.09],[.23,.058],[.28,.1],[.33,.044],[.69,.038],[.8,.21],[.84,.22],[.84,0]])
many(5,i=>egg(p,new T.MeshBasicMaterial({color:0xffdf77}),x+.173*Math.cos(i*1.257),.89,z+.173*Math.sin(i*1.257),.023,.067,.023))}
function studioSet(p){
 box(p,0x974a31,0,-.092,0,18,.18,18)
 for(let i=-7;i<=7;i++)box(p,0x562e22,i*.76,.001,0,.012,.002,15)
 box(p,0xb16341,0,2.5,-3.37,13,6,.21)
 box(p,0x583428,0,.48,-3.21,12,.96,.12)
 // Open shutters and an illustrated landscape inset.
 const vista=artMap('vista')
 mesh(p,new T.PlaneGeometry(4,2.71),vista,-1.93,2.35,-3.18)
 for(let x of [-3.96,-1.93,.09])box(p,0x582d24,x,2.34,-3.07,.111,2.84,.21)
 for(let y of [1,3.7])box(p,0x753620,-1.93,y,-3.02,4.36,.123,.39)
 for(let x of [-4.38,.512])for(let j=0;j<16;j++)box(p,B,x,1.11+j*.164,-3.07,.695,.15,.17).rotation.x=.19
 for(let i=0;i<5;i++)box(p,0x582d24,1.25+i*.61,2.05,-3.11,.066,4.1,.22)
 for(let j=0;j<3;j++){
 let y=.76+j*.852;box(p,0x442027,2.46,y,-2.739,2.82,.103,.76)
 many(6,i=>{let x=1.38+i*.434
 if((i+j)%4===0){for(let k=0;k<4;k++)limb(p,W,[x-.13+k*.084,y+.05,-2.62],[x-.21+k*.138,y+.593,-2.75],.055,.055)}
 else{turn(p,[0x9d3525,B,F,0x604278][(i+j)%4],x,y+.05,-2.68,[[0,.116],[.195,.192],[.321,.118],[.432,.097],[.457,.124],[.457,0]])
 ring(p,G,x,y+.31,-2.68,.16,.014)}
 })}
 box(p,print(B, '#97b6a0',2),0,.011,.11,4.57,.018,4.4)
 for(let s of [-1,1])box(p,W,s*2.18,.023,.11,.045,.005,4.4)
 for(let i=0;i<3;i++)limb(p,0xebb574,[-2.52,.112+i*.162,-.42],[-1.37,.112+i*.162,-.42],.078,.078)
 turn(p,0x266f70,2.017,0,-.76,[[0,.212],[.42,.361],[.61,.27],[.69,.197],[.78,.201],[.78,0]])
 for(let i=0;i<9;i++)limb(p,i%2?0x71311e:W,[2.017,.65,-.76],[2.017+.38*Math.sin(i*7),1.23+.34*Math.cos(i*3),-.76+.25*Math.cos(i*7)],.019,.026)
}
function palace(p,studio=false){
if(!studio){
let stone=0xb8764c
box(p,0xb87451,0,-.09,0,20,.18,23)
box(p,0x113945,0,3,-5.51,16,7,.3)
for(let s of [-1,1]){
box(p,0xffd69b,s*5,2.9,0,.18,6,16)
for(let j=0;j<4;j++){let x=s*3.36,z=3-j*2.6
box(p,stone,x,2.47,z,.48,4.94,.48).rotation.y=.3
for(let [y,a] of [[.17,.87],[.4,.69],[.53,.61],[3.65,.58],[3.82,.76],[4.06,1.01]])box(p,stone,x,y,z,a,.19,a)
for(let y of [.59,.75,3.52,3.72,3.95])box(p,G,x,y,z,.71,.049,.71)
box(p,stone,x*.84,4.03,z,1.9,.29,.36).rotation.z=s*.56
if(s===1)box(p,0x793026,0,4.53,z,7.45,.38,.62)}
for(let j=0;j<3;j++){
let x=s*(1.48+j*1.1)
box(p,G,x,2.09,-5.3,.94,3.36,.083)
box(p,new T.MeshBasicMaterial({color:0xffd499}),x,2.09,-5.23,.81,3.17,.08)
for(let i=0;i<6;i++)box(p,stone,x-.38+i*.152,2.09,-5.15,.047,3.19,.07)
for(let i=0;i<12;i++)box(p,stone,x,.55+.278*i,-5.13,.86,.032,.055)}
for(let i=0;i<6;i++)box(p,i%2?R:0x831c35,s*(2.64+.105*i),2.13,-4.57,.165,4.26,.22)
lamp(p,s*2.02,-2.2)}
box(p,print(0x8c1836,'#c4503b',2),0,.009,.6,3.41,.018,10)
for(let side of [-1,1]){
 for(let j=0;j<25;j++)box(p,G,side*1.55,.024,4.93-j*.369,.082,.007,.082).rotation.y=pi/4
 for(let j=0;j<4;j++){
 let z=3-j*2.6,x=side*3.36
 for(let k=0;k<8;k++)box(p,0xe4a963,x+.251*Math.sin(k*pi/4),2.12,z+.251*Math.cos(k*pi/4),.066,2.573,.066)
 for(let y of [1,3.23])box(p,B,x,y,z,.646,.13,.646)
 for(let i=0;i<9;i++)egg(p,i%2?G:0xefa94c,x+(i-4)*.075,3.436+.091*Math.cos(i*.786),z+.343,.049)
 }
 for(let y of [.22,.43])box(p,G,side*4.914,y,0,.043,.036,12)
}
// Gathered brocade framing the throne.
for(let s of [-1,1])for(let i=0;i<8;i++){
 let x=s*(2.42+i*.084)
 line(p,i===0?G:i%2?0x6d112c:0xa0233a,.075,[x,.014,-3.94],[s*(2.69+i*.034),1.63,-3.97],[s*(2.14+i*.139),3.05,-4.04],[s*(1.73+i*.176),4.39,-4.02])
}
for(let s of [-1,1]){
 ring(p,G,s*2.81,1.63,-3.97,.215,.034,.62)
 for(let j=0;j<3;j++)line(p,j===0?G:0x951237,j===0?.026:.117,[0,4.32+j*.16,-4.12],[s*1.47,3.628+j*.13,-4.12],[s*3.3,4.313+j*.143,-4.12])
}

for(let s of [-1,1])for(let x of [1.49,1.62])box(p,G,x*s,.021,.6,.037,.007,10)
let a=group(p,0,0,-3.67)
for(let j=0;j<3;j++)box(a,j===2?G:0x873d26,0,.082+j*.155,0,3.45-j*.46,.154,2.22-j*.41)
box(a,0x713326,0,.705,0,1.54,.47,.94)
box(a,R,0,.999,0,1.62,.19,1)
egg(a,G,0,1.73,-.47,.909,1.33,.16);egg(a,R,0,1.73,-.365,.808,1.232,.16)
for(let s of [-1,1]){box(a,G,s*.748,1.12,0,.13,.4,.98);egg(a,G,s*.748,1.35,.429,.114)}
many(24,i=>{let t=i*pi/12;egg(a,G,1.054*Math.cos(t),2.65+1.054*Math.sin(t),-.77,.085,.38,.11).rotation.z=t-pi/2})
egg(a,G,0,2.65,-.79,.945,.945,.09)
for(let j=0;j<5;j++)for(let i=-2;i<=2;i++)egg(a,G,i*.232,1.308+j*.268,-.202-.011*i*i,.027)
for(let s of [-1,1]){limb(a,print(B,'#ffc55f'),[s*.554,1.211,.383],[s*.554,1.211,-.286],.127,.127)
egg(a,G,s*.554,1.211,.385,.082,.082,.018)}
for(let y of [.101,.252,.408])box(a,G,0,y,1.125-(y-.101)*1.34,3.43-(y-.101)*3,.026,.06)
}else{
studioSet(p)
box(p,0x693621,-1.87,.65,.1,1.52,.1,.79)
for(let s of [-1,1])box(p,0x6d3623,-1.87+.61*s,.323,.1,.09,.646,.68)
for(let j=0;j<4;j++){let x=-2.41+.352*j;turn(p,[R,B,F,W][j],x,.7,.21,[[0,.09],[.12,.132],[.19,.089],[.21,.105],[.21,0]])
if(!j)many(6,i=>limb(p,0x572e23,[x,.87,.21],[x+(i-2.5)*.066,1.3+.096*Math.sin(i),.21],.012,.014))}
}}
function pouch(p,x,y,z){
turn(p,R,x,y,z,[[0,.07],[.05,.135],[.16,.123],[.235,.059],[.293,.11],[.298,0]],.9,.047)
ring(p,G,x,y+.227,z,.07,.014)
many(7,i=>turn(p,G,x+.16+.056*Math.sin(i*6.8),y+.019*i,z+.08,[[0,.053],[.018,.053],[.018,0]]))}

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
 const lips=group(head,0,-.166,.279)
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
 const slow=[3,8,13].includes(k),step=slow?.481:k===14?.369:.413+.013*(k%5)
 const u=T.MathUtils.clamp(t/step,0,5),stride=slow?.247:k===14?.373:.32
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
 const day=k>=5,i=day?k-5:k
 const [,id,w,size,shirt,trim,lower,skin]=locals[i]
 const root=joint(parent,'Rig'+k,x,0,z);root.rotation.y=yaw;root.scale.setScalar(size)
 const body=day?everyday(root,i,0,0,0,true):actor(root,i,0,0,0,'rest',true)
 body.scale.setScalar(1)
 const playFace=faceMotion(body.getObjectByName('Head'),k)
 const pelvis=joint(root,'Pelvis',0,0,0)
 const ground=joint(root,'Contact',0,0,0);shade(ground,0,.024,0,1.18,.69)
 const tracking=[]
 // Keep the covered knee solver. Draw only the ankle-to-hem portion under long clothes.
 const hem=!day?.295:[6,8].includes(i)?.14:[2,5,7].includes(i)?.365:.229
 const skirt=joint(body,'Cloth',0,0,0)
 if(k!==14)for(const piece of [...body.children]){
  if(!piece.isMesh)continue
  piece.geometry.computeBoundingBox()
  const bounds=piece.geometry.boundingBox.clone()
  piece.updateMatrix();bounds.applyMatrix4(piece.matrix)
  if(bounds.min.y<.49 && bounds.max.y<=1.04)skirt.add(piece)
 }
 const sides=[-1,1].map(s=>{
  const shoe=joint(root,'Ankle'+s,0,0,0)
  const shadow=joint(root,'Shadow'+s,0,0,0);shade(shadow,0,.025,.047,.43,.59)
  if(day){
   egg(shoe,0x542e20,0,-.05,.054,.109,.039,.187)
   egg(shoe,skin,0,-.007,.068,.098,.054,.16)
   line(shoe,0x844124,.02,[-.094,-.019,.124],[0,.047,.125],[.094,-.019,.124])
  }else{
   egg(shoe,0x532329,0,-.014,.055,.113,.081,.202);egg(shoe,G,0,.001,.216,.075,.032,.054)
  }
  const leg=chain(root,'Leg'+s,.365,.364,k===14?lower:day?skin:W,day?skin:W,k===14?.139:.096,k===14?.108:.087,.069)
  const calf=k===14?null:limb(root,day?skin:W,[0,0,0],[0,1,0],.069,.092)
  const arm=chain(root,'Arm'+s,.321,.31,day?shirt:[F,R,0x265475,0x573658,B][k],skin,.113,.076,.046,day?trim:G)
  const brush=k===2&&s===1,staff=k===3&&s===-1,carry=s===1&&[4,11,12].includes(k)
  const {hand,pose}=palm(root,s,skin,brush||staff)
  if(brush){
   limb(hand,0x713624,[-.189,.092,.04],[.27,.092,.04],.011,.018)
   limb(hand,G,[.26,.092,.04],[.32,.092,.04],.018,.022)
   limb(hand,R,[.32,.092,.04],[.41,.092,.04],.023,.001)
  }
  const prop=joint(hand,'Load',0,.067,.046)
  if(carry){
   if(k===4){limb(prop,W,[-.21,.045,0],[.21,.045,0],.045,.045);limb(prop,R,[-.018,.045,0],[.018,.045,0],.05,.05)}
   if(k===11){
    turn(prop,0xb26632,0,0,0,[[0,0],[0,.139],[.144,.244],[.152,0]])
    many(5,j=>ring(prop,0xe09b4c,0,.026+j*.03,0,.159+j*.021,.008))
    many(28,j=>egg(prop,[W,F,0xc8394a,0xffb31a][j%4],.038*Math.sqrt(j)*Math.cos(j*2.4),.202-j*.0018,.038*Math.sqrt(j)*Math.sin(j*2.4),.047))
   }
   if(k===12){
    turn(prop,0xac492b,0,0,0,[[0,0],[0,.103],[.105,.185],[.174,.194],[.233,.162],[.289,.092],[.345,.101],[.366,.13],[.379,.093],[.301,.077]])
    for(let y of [.143,.178])ring(prop,0xffc089,0,y,0,.194,.007)
   }
  }
  if(staff){limb(hand,0x703522,[-.895,.092,.04],[.093,.092,.04],.027,.033);egg(hand,0xaf722f,.099,.092,.04,.047)}
  return (t,step,show,lean,bob)=>{
   const {center,walk,phase,foot}=step,f=foot(s)
   shoe.position.set(.157*s,.095+f.y,f.z);shoe.rotation.x=f.pitch
   shadow.position.set(.157*s,0,f.z);shadow.scale.setScalar(1-f.y*2)
   const solved=leg(new V(.15*s+lean,.777+bob,center),shoe.position,new V(.07*s,0,1))
   if(calf){
    solved.upper.visible=solved.lower.visible=false
    const exit=new V(.151*s+lean,hem+.077+bob,center+(f.z-center)*.58+.032)
    const axis=exit.sub(shoe.position)
    calf.position.copy(shoe.position).addScaledVector(axis,.5)
    calf.scale.y=axis.length();calf.quaternion.setFromUnitVectors(up,axis.normalize())
   }
   const shoulder=body.localToWorld(new V(s*w*.95,1.31,0));root.worldToLocal(shoulder)
   const lead=[4,6,9,11,12,13].includes(k)?-1:1
   const lift=show*(s===lead?1:[1,5,14].includes(k)?.55:.094)
   const swing=-s*walk*Math.sin(phase-pi*.49)
   const wave=lift*Math.sin(10*t+k)
   let wrist=new V(s*(w+.133+.208*lift),.749+.411*lift+.021*swing+.025*wave,.074+.207*swing+.224*lift)
   if(k===14)wrist.y+=.187*lift
   if([1,6,8,13].includes(k))wrist.lerp(new V(s*.202,1.147,.408),lift)
   if([3,7,10].includes(k))wrist.lerp(new V(s*(w+.211),.992,.403),lift)
   if(k===5)wrist.lerp(new V(s*(.41-.32*show),1.186,.402),show)
   if(brush)wrist.set(w+.199,.98+.206*lift,.315+.033*wave)
   if(carry)wrist.set(w+.135,.963+.066*show,.383+.022*Math.sin(phase)*walk)
   wrist.add(new V(lean,bob,center))
   if(staff){
    const cane=foot(1)
    wrist.set(-.554,.895+cane.y,cane.z+.152)
   }
   if(!staff&&!carry&&!brush && shoulder.distanceTo(wrist)>.623)wrist.sub(shoulder).setLength(.623).add(shoulder)
   hand.position.copy(wrist)
   if(carry){
    hand.rotation.set(0,0,pi/2);hand.rotateY(pi/2)
    prop.quaternion.copy(hand.quaternion).invert()
   }else if(staff)hand.rotation.set(0,0,pi/2)
   else if(brush)hand.rotation.set(.04,.09,.56+.32*show+.115*wave)
   else hand.rotation.set(-.21-.29*lift+.12*swing,.17*s,-s*(pi-.19-1.97*lift+.125*wave))
   if(k===5)hand.rotation.z=T.MathUtils.lerp(hand.rotation.z,-s*.18,show)
   pose(carry?.17:lift,carry?.11:.56-.48*lift+.052*Math.sin(t*4+s))
   arm(shoulder,wrist,new V(s*.72,-.74,-1))
   tracking.push([s,f.y,shoe.position.z,wrist.distanceTo(shoulder)])
  }
 })
 return t=>{
  t=Math.max(0,t)
  const step=gait(t,k),{center,walk,phase}=step
  const cue=t-[.08,-.12,.146,.27,-.15,.18,-.06,.22,.08,-.24,-.25,.14,.29,-.09,.04][k]
  const show=beat(cue,2.73,3.23+.083*(k%4),3.94+.075*(k%3),4.91)
  skirt.scale.z=1+.133*walk*(.72+.28*Math.cos(phase*2))
  skirt.rotation.y=-.088*walk*Math.cos(phase)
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
function stage(key){
 const single=/^move([0-9]|1[0-4])$/.test(key)
 const first=single?Number(key.slice(4)):key==='walk-daily'?5:key==='walk-village'?10:0
 const camera=new T.PerspectiveCamera(32,16/9,.05,50)
 r.setSize(1280,720);
 box(S,0x17434a,0,1,-3.45,28,12,.18);box(S,0xa57a59,0,-.065,0,30,.13,25)
 for(let y of [.15,.21,3.05,3.09])box(S,G,0,y,-3.34,22,.016,.03)
 for(let i=-8;i<=8;i++)box(S,0x815939,i*.82,.001,0,.009,.001,9)
 for(let i=-4;i<=3;i++)box(S,0x815939,0,.002,i*.82,22,.001,.009)
 const rigs=many(single?1:5,j=>rig(S,j+first,single?0:(j-2)*1.66,0,single?.62:(2-j)*.072))
 const frames=t=>{
  const stats=rigs.map((fn,j)=>fn(t-.086*j))
  const turn=ramp(t,1.75,3.44)
  if(single&&location.hash.includes('detail')){
   const close=ramp(t,2.25,3.88)
   camera.position.set(1.92+.06*close,1.78,2.51-.39*close)
   camera.lookAt(-.37*(1-turn),1.515+.109*close,-.49*(1-turn))
  }else if(single){
   const y=first===14?.912:1.245
   camera.position.set(1.86*turn,1.58,first===14?3.9:5.56)
   camera.lookAt(-.28*(1-turn),y+.045*turn,-.42*(1-turn))
  }else{camera.position.set(.24,1.53,8.51);camera.lookAt(0,1.241,0)}
  return stats
 }
 const draw=t=>{const stats=frames(t);r.render(S,camera);return stats}
 window.motion={draw,frames}
 draw(0)
 if(!location.hash.includes('manual')){
  const start=performance.now()
  function tick(now){draw((now-start)/1000);requestAnimationFrame(tick)}
  requestAnimationFrame(tick)
 }
}

function render(){
const key=location.search.slice(1)||'cast',daily=/^day[0-9]$/.test(key),n=daily?Number(key.slice(3)):Number(key),portrait=Number.isInteger(n),panel=['village','tail'].includes(key)
let w=portrait?800:panel?1200:1600,h=portrait?1040:panel?900:900
r.setSize(w,h);S.background=new T.Color(0xffdfa0)
const cam=new T.PerspectiveCamera(34,w/h,.03,60)
function view(pos,at){cam.position.set(...pos);cam.lookAt(...at)}
S.add(new T.HemisphereLight(0xfff5ec,0xb097a9,1.91))
let sun=put(S,new T.DirectionalLight(0xffedcd,2.38),-4,7,4);sun.castShadow=true
Object.assign(sun.shadow.camera,{left:-7,right:7,top:7,bottom:-7,near:.3,far:23});sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.009
put(S,new T.DirectionalLight(0xffdaa6,3.1),3,4,-4)
put(S,new T.DirectionalLight(0xc2eaff,.82),4,2,4)
const moving=/^(walk|walk-daily|walk-village|move([0-9]|1[0-4]))$/.test(key)
if(moving)stage(key)
else if(panel){
const plane=mesh(S,new T.PlaneGeometry(4,3),artMap(key),0,0,0);view([0,0,1.5/Math.tan(17*pi/180)],[0,0,0])
}else if(portrait||['cast','daily','villagers'].includes(key)){
box(S,0x16454b,0,1,-2,23,12,.2);box(S,0x997357,0,-.062,0,20,.124,20)
for(const y of [.15,.24,2.9,2.97])box(S,G,0,y,-1.87,20,.018,.03)
if(daily){everyday(S,n,0,0,[2,6,7].includes(n)?-.32:.24);let cy=n===9?.915:1.228;view([0,cy+.312,n===9?3.626:4.534],[0,cy,0])}
else if(key==="daily"||key==="villagers"){many(5,i=>everyday(S,i+(key==="daily"?0:5),(i-2)*1.38,0,(2-i)*.135));view([0,1.82,6.72],[0,1.23,0])}
else if(portrait){actor(S,n,0,0,n===2?-.44:.24);view([0,1.62,5.02],[0,1.355,0])}
else{many(5,i=>actor(S,i,(i-2)*1.36,0,(2-i)*.135));view([0,1.82,6.72],[0,1.335,0])}
}else{
const studio=key==='workshop'
palace(S,studio)
if(key==='court'){view([1.18,2.18,6.31],[0,1.95,-2.03]);pouch(S,1.51,.024,-1.7)}
else if(key==='courtiers'){
 actor(S,3,-.81,-.46,.42,'laugh');actor(S,4,.74,-.47,-.41,'laugh')
 view([.64,1.79,4.47],[0,1.235,-.46])
}
else if(key==='challenge'){
 actor(S,1,-1.37,-.64,.84);actor(S,0,.21,-.15,-.79);actor(S,2,1.61,-.93,-.81)
 view([-1.26,1.61,5.04],[.09,1.37,-.52])
}
else if(studio){painting(S,'village',.52,-.46);view([.49,2.05,5.49],[-.28,1.45,-.37])}
else{
const reveal=key==='reveal',gift=key==='reward'
if(!gift)painting(S,key==='covered'?'covered':reveal?'tail':'village',0,-.5)
if(gift){box(S,0x6c3223,0,.68,-.03,1.02,.11,.69);box(S,G,0,.35,-.03,.24,.67,.24);pouch(S,-.09,.74,.02)}
actor(S,1,gift?-.71:reveal?-2.09:-1.88,-.34,.57,gift?'laugh':reveal?'anger':'rest')
actor(S,key==='arrival'?2:0,gift?.77:1.81,-.08,-.57)
view([.43,1.73,gift?4.98:6.19],[0,1.36,-.34])
}}
if(!moving)r.render(S,cam)
const gl=r.getContext();window.driver=gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)
}render()

