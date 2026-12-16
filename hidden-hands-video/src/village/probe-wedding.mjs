import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {sculptHand,gripAt,handleRadius,palmRotation,last,contour} from './wedding-anatomy.mjs'
import {handArticulation,makeVillageHand} from '../hh_myth/village-hands.mjs'
const check=g=>{
 for (const a of Object.values(g.attributes))assert(a.array.every(Number.isFinite))
 g.computeBoundingBox()
 assert(!g.boundingBox.isEmpty())
}
let count=0,worst=1
for(const side of [-1,1]){
 for(const diameter of [.43,.46,.47,.50]){
  const r=diameter*.056*1.24
  for(const kind of ['rest','finger','face','point','hold','show','belly','hips','up']){
   const carry=kind==='hold'
   const g=sculptHand(r,side,kind,null,carry)
   check(g);assert.equal(g.userData.tips.length,5)
   const q=palmRotation(side,[.2,-.8,.5],kind,null,carry)
   assert(Math.abs(q.length()-1)<1e-6)
   if(carry){
    const center=new Vector3(...gripAt(r)).applyQuaternion(q)
    const axis=new Vector3(1,0,0).applyQuaternion(q)
    assert(Math.abs(axis.z)>.999)
    const attr=g.attributes.position,closest=[1,1,1,1]
    for(let i=0;i<attr.count;i++){
     const local=new Vector3().fromBufferAttribute(attr,i)
     const p=local.clone().applyQuaternion(q).sub(center)
     const gap=Math.hypot(p.x,p.y)-handleRadius
     worst=Math.min(worst,gap)
     const finger=Math.round(local.x*side/r/.535+1.5)
     if(finger>=0&&finger<4)closest[finger]=Math.min(closest[finger],gap)
    }
    assert(closest.every(d=>d<.0015),String(closest))
   }
   g.dispose();count++
  }
 }
 for(const closed of [true,false]){
  const sole=last(side,true),upper=last(side,false,closed)
  check(sole);check(upper)
  assert(Math.abs(sole.boundingBox.min.y)<1e-7)
  assert(sole.boundingBox.max.y>=upper.boundingBox.min.y)
  assert(sole.boundingBox.max.z>upper.boundingBox.max.z)
  sole.dispose();upper.dispose()
 }
 for(const step of [0,.04,.075]){
  const leg=contour([[side*.08,.28,0],[side*.09,.18,.027],[side*.098,.139,.019],[side*.1,.04+step,.018]],[.039,.033,.038,.025])
  check(leg);leg.dispose()
 }
 const old=makeVillageHand(.025,side,handArticulation('ropeHi',false,null,1),{radius:.011,clench:1})
 check(old);old.dispose()
}
assert(worst>=0,'case handle intersects skin by '+(-worst))
console.log(count,'hand poses, sole contact, raised legs and legacy rope hands passed. Minimum handle clearance (mm)',(1000*worst).toFixed(3))

