// @ts-nocheck
import React from 'react';
export const Performance=React.createContext(null);
export const ease=(x)=>{const u=Math.max(0,Math.min(1,x));return u*u*(3-2*u)};
export function frameCue(data,frame){
  if(!Number.isInteger(frame)||frame<0||frame>=data.frames)throw Error('Frame outside the recorded take');
  const cut=data.cuts.find(s=>frame>=s.start&&frame<s.end);
  const [speaker,lip]=data.mouth[frame];
  return {...cut,frame,speaker,lip,t:frame/data.fps,age:(frame-cut.start)/data.fps,
    u:ease((frame-cut.start)/Math.max(1,cut.end-cut.start-1))};
}
export function act(props,cue){
  if(!cue||props.paused)return {};
  const {view,t,u,age,speaker,lip}=cue;
  const phase=t*1.72+({vikram:1,delivery:2,owner402:3,alibiRider:4}[props.role]||0);
  const p={t,blink:true,headYaw:(props.headYaw||0)+3.4*Math.sin(phase),
    headPitch:(props.headPitch||0)+1.3*Math.sin(phase*1.24),sway:.44*Math.sin(phase*.9)};
  let face=props.face||'calm';
  if(props.role==='delivery'&&view==='heavy'){p.walk=1.1;p.lean=8}
  if(props.role==='vikram'){
    if(view==='reaction')face=t<59.25?'smug':t>91?'shock':'worried';
    if(view==='challenge'&&t>78.8)face='serious';
    if(view==='alibi')p.armR=['hold','show',ease((t-20.48)*1.55)];
    if(view==='theft')p.armL={at:[-.18,.306+.086*u,.30]};
    if(view==='returnCash'){p.crouch=.10+.06*Math.sin(Math.PI*u);p.headYaw=-18+24*u}
    if(view==='incoming')p.headPitch=8+11*u;
  }
  if(props.role==='subinspector'){
    if(view==='inspect'){p.armR=['hip','show',ease(age*2)];p.headYaw+=6*Math.sin(age*2.2)}
    if(view==='cctv_room')p.headYaw+=-14+28*u;
    if(view==='question')p.headYaw=-6-9*u;
    if(view==='answer')p.headRoll=-5*u;
  }
  if(view==='lift'&&props.role==='delivery'){
    p.walk=age*6.4;p.stride=.8;p.position=[-3.15+age*.32,0,-.35+.065*age];
  }
  if(view==='entry_light'&&props.role==='delivery'){
    p.walk=null;p.lean=3*u;p.headYaw=9*u;
  }
  if(view==='exit_heavy'&&props.role==='delivery'){
    p.walk=age*5.5;p.stride=.69;p.position=[-1.27-.094*age,0,-.49+.24*age];
  }
  if(props.role==='alibiRider'){p.headRoll=-3;p.headYaw+=4*u}
  p.face=speaker===props.role&&lip?face+'~'+lip:face;
  return p;
}
