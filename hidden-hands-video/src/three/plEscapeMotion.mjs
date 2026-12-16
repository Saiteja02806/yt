// Telugu performance. Times below use the original story clock, after the voice warp.
const unit = n => Math.max(0, Math.min(1, n));
const linear = (t,a,b) => unit((t-a)/(b-a));
const smooth = (t,a,b) => {const u=linear(t,a,b); return u*u*(3-2*u);};
const mix = (a,b,k) => a+(b-a)*k;
const vec = (a,b,k) => a.map((n,i)=>mix(n,b[i],k));
const grip = (E,W) => ({E,W});
const phoneStart = [.91,1.00,.60], wind = [1.08,1.37,-.08], released = [.96,1.33,.97];
const carryArm=grip([.59,.72,-.04],[.80,.45,.34]);

// The stones are the seeded, nine-sided stepping stones rendered by YardSet.
export function escapeStones(){
  let seed=5;
  const rand=()=>((seed=seed*16807%2147483647)-1)/2147483646;
  return Array.from({length:13},(_,i)=>({z:2.4+i*1.6,x:(rand()-.5)*.4,s:.9+rand()*.25,a:rand()*3}));
}
const stones=escapeStones();
const rocks=stones.map(o=>Array.from({length:9},(_,i)=>{
  const a=2*Math.PI*i/9, x=.95*o.s*Math.sin(a),z=.95*.8*o.s*Math.cos(a);
  return [o.x+x*Math.cos(o.a)+z*Math.sin(o.a),o.z-x*Math.sin(o.a)+z*Math.cos(o.a)];
}));
function touchesStone(poly,x,z,rx,rz){
  const loX=x-rx,hiX=x+rx,loZ=z-rz,hiZ=z+rz;
  if(poly.every(p=>p[0]<loX)||poly.every(p=>p[0]>hiX)||poly.every(p=>p[1]<loZ)||poly.every(p=>p[1]>hiZ))return false;
  return poly.every(([a,b],i)=>{
    const [c,d]=poly[(i+1)%poly.length],nx=d-b,nz=a-c;
    return nx*(x-a)+nz*(z-b)+rx*Math.abs(nx)+rz*Math.abs(nz)>=0;
  });
}
export function escapeSurface(x,z,yaw){
  // Conservative footprint covers the shoe's outline at every toe angle.
  const rx=.265*Math.abs(Math.sin(yaw))+.157*Math.abs(Math.cos(yaw));
  const rz=.265*Math.abs(Math.cos(yaw))+.157*Math.abs(Math.sin(yaw));
  let top=0;
  if(rocks.some(poly=>touchesStone(poly,x,z,rx,rz)))top=.195;
  if(Math.abs(x)<=1.80+rx){
    for(let i=2;i>=0;i--){
      const center=3.3+.7*i;
      if(Math.abs(z-center)<=.4+rz)top=Math.max(top,.15+.15*(1-.33*i)+.018);
    }
  }
  if(z<=2.9+rz && z>=-.60-rz && Math.abs(x)<=4.5+rx)top=Math.max(top,.625);
  if(z<=-.36+rz)top=Math.max(top,.642);
  if(Math.abs(x)<=.9+rx && Math.abs(z-2.10)<=.50+rz)top=Math.max(top,.654);
  return top;
}
// The first burst turns her away from the bag. The second crosses the yard on the
// spoken chase cue, gathering speed before the steps and banking through the opening.
const chasePath=[[51.98,-.62,10.93],[52.52,-.66,10.91],[52.91,-.68,10.37],
  [53.54,-.55,8.70],[54.51,.04,5.91],[55.15,.23,4.35],
  [55.84,.29,2.81],[56.56,.42,1.28],[56.97,.49,.37],
  [57.37,.55,-1.39],[57.74,1.83,-1.93]];
function routeAt(t){
  const i=chasePath.findIndex(p=>p[0]>=t);
  if(i<=0)return (i<0?chasePath.at(-1):chasePath[0]).slice(1);
  const a=chasePath[i-1],b=chasePath[i],lo=chasePath[Math.max(0,i-2)],hi=chasePath[Math.min(chasePath.length-1,i+1)];
  const dt=b[0]-a[0],u=linear(t,a[0],b[0]),v=1-u;
  return [1,2].map(k=>a[k]*v*v*(1+2*u)+b[k]*u*u*(3-2*u)+
    dt*(u*v*v*(b[k]-lo[k])/(b[0]-lo[0])-u*u*v*(hi[k]-a[k])/(hi[0]-a[0])));
}
function pathAt(t){
  if(t<41.49){
    const u=linear(t,37.75,41.28);
    const distance=(1-Math.pow(1-u,2))*.18+u*.82;
    return [mix(.1,.76,distance),mix(.40,11.20,distance),.05*(1-smooth(t,40.84,41.49))];
  }
  if(t<41.55)return [.76,11.2,0];
  if(t<51.98){
    const u=smooth(t,41.60,42.52);
    return [mix(.76,-.62,u),11.2-.27*u+.25*Math.sin(Math.PI*u),2.94*smooth(t,41.55,42.42)];
  }
  if(t<57.77){const [x,z]=routeAt(t);return [x,z,mix(2.94,Math.PI,smooth(t,52.3,52.95))];}
  const k=smooth(t,57.77,58.32);
  return [mix(1.83,2.04,k),mix(-1.93,-1.88,k),Math.PI-1.18*k];
}
function planFoot(t,s,actor,cycle,start,power){
  const shifted=(t-start)/cycle+(s<0?.5:0),whole=Math.floor(shifted);
  const phase=shifted-whole,stance=.29, u=unit((phase-stance)/(1-stance));
  const strike=start+(whole-(s<0?.5:0))*cycle;
  function anchor(time){
    const [x,z,r]=pathAt(time+cycle*stance*.5);
    const fx=x+s*.19*Math.cos(r),fz=z-s*.19*Math.sin(r);
    if(time<51.98 && escapeSurface(fx,fz,r)===.195 && !rocks.some(poly=>touchesStone(poly,fx,fz,-.035,-.035))){
      const stone=stones.reduce((best,p)=>Math.hypot(p.x-fx,p.z-fz)<Math.hypot(best.x-fx,best.z-fz)?p:best);
      const d=Math.hypot(stone.x-fx,stone.z-fz),k=Math.min(1,.23/d);
      return [mix(fx,stone.x,k),mix(fz,stone.z,k)];
    }
    return [fx,fz];
  }
  const from=anchor(strike),to=anchor(strike+cycle), blend=smooth(u,0,1);
  const [x,z,yaw]=actor;
  const stride=Math.hypot(to[0]-from[0],to[1]-from[1]);
  const en=power*unit(stride/1.10),arc=Math.sin(Math.PI*u);
  const heel=arc*arc*(1.03-.30*u)*en;
  // Fold the recovering heel toward the seat before the knee drives forwards.
  const fold=.40*Math.sin(2*Math.PI*u)*arc*en;
  const fx=mix(from[0],to[0],blend)-Math.sin(yaw)*fold;
  const fz=mix(from[1],to[1],blend)-Math.cos(yaw)*fold;
  const pitch=.72*arc*(1-u)*en-.20*arc*u*en;
  const ground=escapeSurface(fx,fz,yaw);
  const clearance=.116+.249*Math.abs(Math.sin(pitch));
  const fy=Math.max(ground,mix(escapeSurface(...from,yaw),escapeSurface(...to,yaw),blend))+clearance+heel;
  return {x:(fx-x)*Math.cos(yaw)-(fz-z)*Math.sin(yaw),z:(fx-x)*Math.sin(yaw)+(fz-z)*Math.cos(yaw),
    y:fy,pitch,stance:phase<stance,ground,fx,fz};
}
function fitFeet(h,t){
  const m=h.motion;if(!m)return;
  const p=[h.pos[0],h.pos[2],h.rot],cycle=t<51.98?.61:.64;
  const active=t>=37.75 && t<57.77;
  const feet=[-1,1].map(s=>{
    if(active)return planFoot(t,s,p,cycle,t<51.98?41.6:52.55,m.weight);
    const z=.30*m.lower,x=s*.19;
    const fx=p[0]+x*Math.cos(p[2])+z*Math.sin(p[2]),fz=p[1]-x*Math.sin(p[2])+z*Math.cos(p[2]);
    const ground=escapeSurface(fx,fz,p[2]);
    return {x,z,y:ground+.116,pitch:0,fx,fz,ground,stance:true};
  });
  const base=Math.min(...feet.map(f=>f.ground));
  const bounce=m.weight*(.03-.09*Math.cos(2*m.phase));
  const support=active?[-.12,-.06,0,.06,.12].reduce((sum,dt)=>{
    const [x,z,yaw]=pathAt(t+dt);
    return sum+escapeSurface(x,z,yaw)/5;
  },0):base;
  let hip=support+1.67-m.lower+bounce;
  feet.forEach((f,i)=>{
    const lateral=f.x-(i?1:-1)*.15;
    hip=Math.min(hip,f.y+Math.sqrt(Math.max(.01,1.71**2-lateral*lateral-f.z*f.z)));
  });
  h.pos=[p[0],base,p[1]];m.hip=hip-base;
  m.feet=feet.map(f=>({...f,y:f.y-base}));
}

export function escapePose(t, base){
  const h={...base};
  if(t>=21.27 && t<26.7){
    let wrist=phoneStart;
    if(t>=24.76 && t<25.35) wrist=vec(phoneStart,wind,smooth(t,24.76,25.35));
    if(t>=25.35 && t<25.6) wrist=vec(wind,released,smooth(t,25.35,25.6));
    if(t>=25.6) wrist=vec(released,[.55,.63,.85],smooth(t,25.6,26.24));
    h.armR=grip([.72,.86,.15],wrist); h.lean=0; h.head=[.04,.20,0];
  }
  if(t>=36.34 && t<37.75){
    // Start on the latch side behind the entire door sweep. Cross only once it is open.
    const k=smooth(t,36.93,37.72);
    h.pos=[mix(1.70,.10,smooth(t,36.88,37.25)),.60,mix(-2.48,.40,smooth(t,37.14,37.72))];
    h.lean=.07+.10*k; h.walk=k>0 && k<1 ? k*8 : null;
  }
  if(t>=37.75 && t<41.52){
    const [x,z,yaw]=pathAt(t);
    h.pos=[x,0,z];h.rot=yaw;h.walk=null;
    h.motion={phase:(t-41.6)*2*Math.PI/.61,weight:.53*(1-smooth(t,40.70,41.28)),lower:0};
  }
  if(t>=40.84 && t<41.52){
    // Bring the hips down to the handle before the bag leaves the grass.
    const k=smooth(t,40.84,41.49);
    h.lean=.30;h.motion.lower=.80*k;
    h.armR=grip(vec([.46,.70,.22],[.53,.40,.40],k),
      vec([.34,.40,.40],[.60,.13,.775],k));
    h.carry=t>=41.50;
  }
  if(t>=41.52 && t<51.98){
    const rise=smooth(t,41.52,41.92);
    const dash=smooth(t,41.60,42.52);
    const [x,z,yaw]=pathAt(t);
    h.pos=[x,0,z];
    h.carry=true;h.rot=yaw;h.walk=null;
    h.lean=mix(.30,.11,rise)+.24*Math.sin(Math.PI*dash);
    const weight=Math.sin(Math.PI*dash);
    h.motion={phase:linear(t,41.83,43.29)*Math.PI*3.5,weight,lower:.80*(1-rise)};
    h.armR=grip(vec([.53,.40,.40],carryArm.E,rise),vec([.60,.13,.775],carryArm.W,rise));
    h.armL=weight>.08?grip([-.52,.62,-.15],[-.48,.91,.33]):h.armL;
    h.head=[.06, t>48.6?-.7:-.38,0];
    h.bagPitch=-h.lean+.12*weight;
  }
  if(t>=51.98 && t<57.77){
    const launch=smooth(t,52.40,52.94);
    const phase=(t-52.55)*2*Math.PI/.64;
    const weight=launch*(1-smooth(t,57.13,57.74));
    // Keep running beyond the threshold, clearing the hinge before the slam cue.
    const [x,z,yaw]=pathAt(t);
    const pump=Math.sin(phase);
    h.pos=[x,0,z];h.rot=yaw;h.walk=null;h.carry=true;
    h.lean=.13+.36*weight;h.head=[-.16,mix(.48,-.17,smooth(t,56.42,56.99)),0];
    h.motion={phase,weight,lower:.22*smooth(t,56.9,57.44)};
    h.armL=grip([-.44,.69,-.17+.41*pump*weight],[-.44,.97+.20*pump*weight,.29+.45*pump*weight]);
    h.armR=grip(carryArm.E,[.82,.45+.12*Math.cos(phase)*weight,.38-.22*pump*weight]);
    h.bagPitch=-h.lean-.26*pump*weight;
  }
  if(t>=57.77){
    const settle=smooth(t,57.77,58.32),sit=smooth(t,62.31,63.50);
    h.pos=vec([1.83,.60,-1.93],[2.04,.60,-1.88],settle);
    h.rot=Math.PI-1.18*settle;h.walk=null;
    h.lean=mix(.11,-.04,settle)+.08*sit;
    h.motion={phase:0,weight:0,lower:.22*(1-settle)+.88*sit};
    h.armR=grip(vec(carryArm.E,[.72,1.00,.32],settle),vec(carryArm.W,[.47,.89,.88],settle));
    h.bagPitch=-h.lean;h.carry=true;
  }
  fitFeet(h,t);
  if(t>=40.84 && t<41.92){
    // At pickup the fixed handle and the held handle occupy the same world point.
    const k=smooth(t,40.84,41.49)*(1-smooth(t,41.52,41.92));
    const dz=12-h.pos[2],dx=1.6-h.pos[0],dy=.81-h.pos[1]-h.motion.hip;
    const z=dx*Math.sin(h.rot)+dz*Math.cos(h.rot);
    h.armR={...h.armR,W:vec(h.armR.W,[dx*Math.cos(h.rot)-dz*Math.sin(h.rot),
      dy*Math.cos(h.lean)+z*Math.sin(h.lean),z*Math.cos(h.lean)-dy*Math.sin(h.lean)],k)};
  }
  if(h.carry && t>=41.50)h.bagYaw=mix(.5,1.50,smooth(t,41.51,42.05))*(1-smooth(t,57.77,58.32));
  return h;
}

export function escapeHip(m){
  return m.hip;
}

// Two rigid leg segments, solved to a toe trajectory with stance, flight and heel recovery.
export function escapeLeg(el,Part,g,s,m){
  const foot=m.feet[s<0?0:1],hip=escapeHip(m);
  const dx=foot.x-s*.15,dy=hip-foot.y,drop=Math.hypot(dx,dy);
  const roll=Math.atan2(dx,dy);
  const knee=Math.acos(Math.min(1,Math.hypot(drop,foot.z)/(2*.86)));
  const thigh=-Math.atan2(foot.z,drop)-knee;
  const shin=2*knee;
  function bone(){
    return el('mesh',{geometry:g.leg,position:[0,-.43,0],scale:[1,.86,1],castShadow:true},
      el('meshBasicMaterial',{color:'#141414'}));
  }
  return el('group',{key:s,position:[s*.15,hip,0],rotation:[0,0,roll]},
    el('group',{rotation:[thigh,0,0]},bone(),
    el('group',{position:[0,-.86,0],rotation:[shin,0,0]},bone(),
      el('group',{position:[0,-.86,0],rotation:[-thigh-shin,0,0]},
        el('group',{rotation:[0,0,-roll]},el('group',{rotation:[foot.pitch,0,0]},
        el(Part,{geo:g.shoe,color:'#FAFAF5',line:.018}),
        el(Part,{geo:g.sole,color:'#D8261E',line:0,position:[0,-.075,0]})))))));
}

export function escapeDoor(t,original){
  if(t<36.34 || t>=58.37)return original;
  return 1.60*smooth(t,36.34,36.95)*(1-smooth(t,57.77,58.37));
}

export function escapeCamera(t,w,original){
  const p=w.hero.pos;
  if(t>=21.27 && t<24.76){
    const a=w.phonePos,k=smooth(t,21.27,24.76);
    return {pos:[a[0]+.16,a[1]+.12,a[2]+1.03],look:a,fov:mix(53,51,k)};
  }
  if(t>=24.76 && t<25.6)return {pos:[5.05,4.06,5.25],look:[5.57,3.72,-2.10],fov:38};
  if(t>=25.6 && t<26.7){
    const k=smooth(t,25.6,26.30);
    return {pos:vec([5.05,4.06,5.25],original.pos,k),look:vec([5.57,3.72,-2.10],original.look,k),fov:mix(38,original.fov,k)};
  }
  if(t>=36.34 && t<37.75)return {pos:[1.12,3.10,7.6],look:[.04,2.85,-.35],fov:41};
  if(t>=40.84 && t<42.50){
    const k=smooth(t,40.84,41.58);
    return {pos:vec(original.pos,[p[0]+5.45,2.90,p[2]+1.6],k),
      look:vec(original.look,[p[0]+.18,1.93,p[2]+.12],k),fov:mix(original.fov,53,k)};
  }
  if(t>=52.89 && t<54.72){
    const early=t<53.97, pivot=early?8.45:4.12;
    const track=pivot+(p[2]-pivot)*.86;
    return {pos:[p[0]-(early?5.24:5.50),early?2.20:1.74,track-(early?3.35:1.20)],
      look:[p[0],2.05,track-.22],fov:early?57:60};
  }
  if(t>=54.72 && t<56.97){
    return {pos:[-3.72,2.38,Math.max(1.85,p[2]-1.70)],look:[p[0],2.40,p[2]-.23],fov:74};
  }
  if(t>=56.97 && t<62.31){
    const k=smooth(t,56.97,57.73);
    return {pos:[mix(1.58,5.38,k),3.02,-3.19],look:[p[0]-.08,2.85,p[2]-.35],fov:76};
  }
  if(t>=62.31)return {pos:[4.85,3.11,-3.12],look:[1.92,3.22-.68*smooth(t,62.31,63.5),-1.92],fov:64};
  return original;
}

export function escapePhoneRotation(t){
  const k=linear(t,25.6,27.84);
  const turn=k*(2-k);
  return [.12+(Math.PI*4-1.45-.12)*turn,Math.PI*2*turn,.25*turn];
}
