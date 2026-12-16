import {blocking,smooth,cue} from './wedding-motion.mjs'
export const cuts=[0,2.8,5.3,7.7,9.4,11,13.1,15.3,18,19.85,21.9,24.3,26.2,28.3,31.5]
export const places=['courtyard','site','site','site','farm','mandapam','estate','estate','estate','estate','site','site','estate','mandapam']
export const old=[0,4,null,null,null,3,null,1,2,5]
export function film(s){
 const n=cuts.findIndex(x=>x>s)-1,t=s-cuts[n],u=t/(cuts[n+1]-cuts[n]),k=smooth(u)
 const before=[0,9.45,null,null,null,7.35,null,2.8,5.5,11.95][n]
 let camera
 if(before!=null)camera=blocking(Math.min(13.999,before+t+1e-7)).camera
 else if(n===2||n===10)camera=[[.27-.26*k,1.55+.14*k,1.92-.17*k],[-.032,.73,.634],36]
 else if(n===3)camera=[[.22-.52*k,1.37,2.8-.44*k],[-.17,1.054,0],34]
 else if(n===4)camera=[[-.31+.34*k,1.26,2.95-.39*k],[.074,1.014,.03],36]
 else if(n===6||n===12)camera=[[(n===6?1:-1)*(.14-.12*k),1.22,1.69+.35*cue(t,1.1,.8)],[0,1.134,0],36]
 else if(n===11)camera=[[-.94+1.5*k,1.5,5.8-.41*k],[-.18,.875,0],43]
 else camera=[[.42-.83*k,1.51,5.36-.92*k],[0,1.165,-.27],40]
 return {n,t,k,camera,where:places[n]}
}

