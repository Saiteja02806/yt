import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {handArticulation,handOrientation} from '../hh_myth/village-hands.mjs'

const V=(...p)=>new T.Vector3(...p)
const oval=(p,s)=>{
 const g=new T.SphereGeometry(1,20,14)
 return g.scale(...s).translate(...p)
}
// Circular cross sections with independent radii at each anatomical landmark.
export function contour(centres,radii){
 const curve=new T.CatmullRomCurve3(centres.map(p=>V(...p)))
 const N=(centres.length-1)*6, g=new T.TubeGeometry(curve,N,1,14,false)
 const attr=g.attributes.position
 for(let i=0;i<=N;i++){
   const p=curve.getPoint(i/N),origin=curve.getPointAt(i/N)
   const k=Math.min(radii.length-2,Math.floor(i/6)),u=i/6-k
   const r=T.MathUtils.lerp(radii[k],radii[k+1],u*u*(3-2*u))
   for(let j=0;j<=14;j++){
     const idx=i*15+j
     const v=V().fromBufferAttribute(attr,idx).sub(origin).multiplyScalar(r).add(p)
     attr.setXYZ(idx,v.x,v.y,v.z)
   }
 }
 g.computeVertexNormals()
 return g
}
export const handleRadius=.010
export const gripAt=r=>[0,1.55*r,.94*r]
export function palmRotation(side,along,kind,blend,carry){
 if(carry)return new T.Quaternion().setFromEuler(new T.Euler(Math.PI,side*Math.PI/2,0,'YXZ'))
 const q=handOrientation(along,side,kind,null,blend)
 const angle=k=>({rest:1.17,belly:2.91,hips:1.88,show:-.85,up:.04}[k]??0)
 const roll=blend?T.MathUtils.lerp(angle(blend.from),angle(blend.to??blend.from),blend.u??1):angle(kind)
 return q.multiply(new T.Quaternion().setFromAxisAngle(V(0,1,0),-side*roll))
}
export function sculptHand(r,side,kind,blend,carry){
 const [curl,opposition,spread]=handArticulation(kind==="up"?"palms":kind,carry,blend)
 const parts=[oval([0,.54,0],[1.019,.947,.53]),oval([0,.13,0],[.78,.61,.61]),
              oval([-.59*side,.52,.215],[.493,.623,.38])]
 const tips=[]
 function finger(points,w){
  const t=points.at(-1)
  parts.push(contour(points,points.map((_,j)=>w*(1.04-.22*j/(points.length-1)))),
   oval(points[0],[w,w,w]),oval(t,[w*.83,w*.83,w*.83]))
  tips.push(t)
 }
 for(let i=0;i<4;i++){
   const x=side*(i-1.5)*.521,w=[.23,.235,.218,.191][i],len=[1.48,1.61,1.47,1.12][i]
   const p=[[x,1.10-.062*Math.abs(i-1),-.06]]
   if(carry){
    const [_,y,z]=gripAt(1)
    for(let j=0;j<8;j++){
      const a=-1.39+j*.492,rr=(handleRadius+.00032)/r+w*(1-.18*j/7)
      p.push([x,y+rr*Math.cos(a),z+rr*Math.sin(a)])
    }
   }else{
    for(const [j,f] of [.45,.32,.23].entries()){
      const a=curl[i]*[.38,1.06,1.55][j],b=p.at(-1)
      p.push([b[0]+x*.22*spread*f,b[1]+Math.cos(a)*len*f,b[2]+Math.sin(a)*len*f])
    }
   }
   finger(p,w)
 }
 finger(carry?[[-.67*side,.42,.23],[-1.07*side,.78,.68],[-.96*side,.99,1.15],[-.55*side,1.12,1.38]]:
 [[-.62*side,.39,.21],[-1.1*side,.69,.42],[-side*(1.44-.29*opposition),1,.49+.37*opposition],
 [-side*(1.53-.65*opposition),1.23+.13*opposition,.46+.64*opposition]],.271)
 const g=mergeGeometries(parts)
 parts.forEach(p=>p.dispose())
 g.scale(r,r,r)
 g.userData.tips=tips.map(p=>p.map(v=>v*r))
 return g
}
// Cross-sectioned last. The arch narrows towards the heel and widens at the toe box.
export function last(side,sole=false,closed=false){
 const rings=[[-.38,.025,.048],[-.32,.225,.23],[-.17,.28,.326],[.04,.258,.35],[.27,.274,.242],[.48,.339,.18],[.66,.32,.151],[.8,.214,.116],[.856,.012,.04]]
 const a=[],indices=[]
 rings.forEach(([z,w,h],k)=>{
  for(let j=0;j<32;j++){
   const angle=j*Math.PI/16, sn=Math.sin(angle),cs=Math.cos(angle)
   const x=w*(sole?1.085:1)*cs+side*(.014-.045*z)
   const y=sole?.043*(1+sn):.084+(sn<0?.012*sn:h*sn)*(closed?1.08:1)
   a.push(x,y,z*(sole?1.045:1))
   if(k){const b=(k-1)*32+j,c=(k-1)*32+(j+1)%32;indices.push(b,c,b+32,c,c+32,b+32)}
  }
 })
 for(let i=1;i<31;i++){const n=(rings.length-1)*32;indices.push(0,i+1,i,n,n+i,n+i+1)}
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.setIndex(indices);g.computeVertexNormals()
 return g
}
