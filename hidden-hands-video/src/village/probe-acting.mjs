import {blocking,stepBack} from './wedding-motion.mjs'
import assert from 'node:assert/strict'
const last={}
for(let i=0;i<420;i++){
 const {camera:[eye,at,fov],i:k,t}=blocking(i/30)
 assert([...eye,...at,fov].every(Number.isFinite))
 if(k===1||k===3){
  const a=k===1?stepBack(t):null
  if(!a)continue
  for(const key of ['leftFoot','rightFoot']){
   const [x,h,z]=a[key],y=a.yaw*Math.PI/180
   const p=[a.x+x*Math.cos(y)+z*Math.sin(y),a.z+z*Math.cos(y)-x*Math.sin(y)]
   if(h<1e-7&&last[key]?.h<1e-7)assert(Math.hypot(...p.map((v,j)=>v-last[key].p[j]))<.00001)
   last[key]={p,h}
  }
 }
}
console.log('420 camera samples and barber support steps passed')
