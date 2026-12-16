import speech from './speech.json';
export const ease=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};
export function perform(id,s,face,L,R){
 const seed={moneylender:1,farmer:2,daughter:3,elder:4}[id];
 const line=speech[Math.round(s*24)]||'';
 const lip=line.startsWith(' MFDE'[seed])?line.slice(1):'';
 const step=(a,d)=>ease((s-a)/d);
 const beat=(a,d=.64)=>Math.sin(Math.PI*step(a,d))**2;
 const arc=(a,b,d=.42)=>step(a,d)-step(b,d);
 const blink=((s+seed*.78)%(3.3+seed*.08))<.11;
 const ph=s*1.68+seed*2.1;
 let pitch=1.7*Math.sin(ph),yaw=3*Math.sin(.73*ph),roll=1.6*Math.cos(ph*.84);
 let motion={anchoredHem:true,lean:.011*Math.sin(ph),sway:.009*Math.cos(.63*ph),drop:.002*Math.sin(ph)};
 const arm=(from,to,u,off)=>({from,to,u,off});
 let walk=null,lean=0;
 if(id==='moneylender'){
   const push=beat(1.25)+beat(20.36)+beat(39.63)+beat(42.1)+beat(43.92);
   const shock=step(68.9,.58);
   pitch+=7*push+6*arc(14,17)+9*arc(73,77)+7*shock;
   yaw+=12*arc(14,17)+9*arc(38,40)-12*arc(41.6,43.45)+15*arc(65,69)+9*beat(71.4,.96);
   motion.lean+=.057*push-.058*arc(69,72);
   if(s<3||s>=26.85&&s<45.15){
     motion.armR=arm('hold','show',.45+.55*step(.08,.78),[-.04,.036+.09*push+.06*arc(30,33.16)+.016*Math.sin(ph),.035]);
     motion.armL=arm('hips','finger',arc(30.28,32.62)+arc(37.95,39.53)+arc(41.46,43.2)+arc(43.62,44.69));
   }else if(s<26.85){
     motion.armR=arm('belly','palms',arc(13.9,16)+arc(17.12,18.25)+arc(19.02,21.22)+arc(22.72,26));
   }else if(s>=64.7&&s<73){
     face=s>69.12?'shock':s>66.35?'doubt':'smug';
     motion.armR=arm('rest','belly',shock);
     motion.armL=arm('hips','face',arc(70.96,72.37));
   }else if(s>=83.6){
     const k=step(84,3.5),p=6*Math.PI*k;
     for(const side of [-1,1]){
       const q=p+(side===1?Math.PI:0);
       motion[side===1?'rightFoot':'leftFoot']=[0,.055*Math.max(0,-Math.sin(q)),.072*Math.cos(q)*arc(84,87.3,.2)];
     }
     motion.armR=arm('rest','hold',.27+.22*Math.sin(p));
     motion.armL=arm('rest','hold',.27-.22*Math.sin(p));
   }
 }else if(id==='farmer'){
   const plea=arc(45.85,49.15),stress=beat(46.65)+beat(47.77,.79);
   yaw+=-15*arc(46,47.45)+12*arc(48,50)+13*arc(54,57);
   pitch+=11*arc(7.38,9.65)+10*arc(49.6,52.65)+7*stress+8*beat(84.37,1);
   motion.lean+=.074*plea+.048*arc(7.5,9.85);
   motion.armR=arm('rest','palms',arc(7.6,9.58)+arc(14,17.8)+arc(28.8,31.2)+plea+arc(84.3,87));
   motion.armL=arm('rest','belly',arc(8,10.1)+arc(45.2,49.7)+arc(83.8,88.9));
   if(s>47.77&&s<49.17)motion.armR=arm('palms','finger',arc(47.78,48.76,.25));
 }else if(id==='elder'){
   pitch+=10*arc(49.4,51)+7*beat(52)+12*arc(81.2,82.42)+7*beat(84.7);
   yaw+=-17*arc(28,30)+18*arc(50.4,52.58)-14*arc(64,70);
   motion.armR=arm('rest','face',arc(50,52.72));
   if(s>=81.3&&s<83.6){
     for(const x of [-1,1])motion[x>0?'rightHand':'leftHand']=[x*(.106+.15*step(82.05,.42)),.57-.07*step(82.05,.42),.31];
   }
 }else{
   const inspect=arc(55.05,59.34,.64);
   yaw+=12*inspect-13*arc(60,62)-17*arc(64.88,70.55);
   pitch+=15*inspect+6*beat(59.8)+6*beat(65.27)+7*beat(69.54);
   lean=4*inspect+3*arc(68.24,70.34);
   if(s>=53.15&&s<54.84)walk=2*Math.PI*step(53.15,1.69);
   L=['rest','show',arc(60.22,62.67)+arc(65.08,66.94)+arc(68.65,70.4)];
   R=s>=53.15&&s<70.85?{at:[.17,.14+.15*step(54.8,.65)+.038*beat(57),.32]}:['rest','hold',arc(84.25,87.74)];
   return {face:lip?face+'~'+lip:face,L,R,pitch,yaw,roll,walk,lean};
 }
 return {face:face+':'+(blink?'blink':'')+(lip?':'+lip+':stamp':''),motion,pitch,yaw,roll};
}
