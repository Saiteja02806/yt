// Local times in seconds. Contacts are evaluated analytically, including on seeks.
export const duration=14
export const cuts=[0,2.8,5.5,7.35,9.45,11.95,14]
export const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
export const cue=(t,a,d)=>smooth((t-a)/d)
export const pulse=(t,a,d)=>Math.sin(Math.PI*cue(t,a,d))
export function stepBack(t){
 const a=cue(t,.57,.38),b=cue(t,1.03,.37)
 const root=-.115*cue(t,.6,.59)-.08*cue(t,1.02,.5)
 const yaw=-.86
 return {yaw:yaw*180/Math.PI,x:.52+root*Math.sin(yaw),z:.38+root*Math.cos(yaw),
  leftFoot:[-.025,.062*pulse(t,.57,.38),-.04-.235*a-root],
  rightFoot:[.016,.054*pulse(t,1.03,.37),.048-.155*b-root]}
}
export function blocking(s){
 const i=cuts.findIndex(v=>v>s)-1,t=s-cuts[i],u=t/(cuts[i+1]-cuts[i]),k=smooth(u)
 const cameras=[
 [[.52-.14*k,1.28-.135*k,1.62-.33*k],[.095-.065*k,1.122-.031*k,0],42-7*cue(t,.44,.43)],
 [[.2-.42*k,1.08+.13*k,5.99-.18*k],[.04,.79,.37],39],
 [[.74+.15*k,1.13+.08*k,3.38-.33*k],[.55,.84,.26],39],
 [[.92-.68*k,1.27,3.81-.49*k],[.06,1.29,-.39],36],
 [[1.42-1.98*k,1.65-.32*k,6.05-.29*k],[-.14,.8,.25],42],
 [[.42-.37*k,1.21,3.96-.61*k],[-.1,.89,.32],39]]
 return {i,t,camera:cameras[i]}
}
