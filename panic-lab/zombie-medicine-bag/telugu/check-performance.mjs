// Check physical clearances at every delivery frame, independently of the preview cadence.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {escapeDoor,escapePose,escapeHip,escapePhoneRotation,escapeLeg,escapeStones} from '../../../hidden-hands-video/src/three/plEscapeMotion.mjs';
const here=path.dirname(fileURLToPath(import.meta.url));
const root=path.resolve(here,'../../..');
const req=createRequire(path.join(root,'hidden-hands-video/package.json'));
const {Vector3,Euler,Quaternion,Object3D,SphereGeometry,CylinderGeometry,Matrix4,Box3,CatmullRomCurve3}=req('three');
const three=path.join(root,'hidden-hands-video/src/three');
const read=name=>JSON.parse(fs.readFileSync(path.join(three,name+'.json')));
const {end,knots}=read('pl_te_warp');
const archive=fs.readFileSync(path.join(root,'episode-12-fram/_bundle/bundle.js'),'utf8');
const source=archive.slice(archive.indexOf('const ShortPL_FPS'),archive.indexOf('const handWorld',archive.indexOf('const ShortPL_FPS')));
const {storyTime,heroPose}=new Function('pl_captions_namespaceObject','pl_captions_v1_namespaceObject','PL_LOOKS',
  source+';return {storyTime,heroPose}')(read('pl_captions'),read('pl_captions_v1'),{hero:{},fever:{}});
const kneeFrames=[],phoneFrames=[],doorFrames=[];
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
function worldPoint(h,local,f){
  const ph=h.pos[0]*1.7+h.pos[2]*.9;
  const sway=.018*Math.sin(f*.055+ph);
  const breath=h.breath?Math.sin(story*5.5)*.03:0;
  const hip=h.motion?escapeHip(h.motion):1.72+(h.walk==null?0:.07*Math.abs(Math.cos(h.walk)));
  return new Vector3(...local).applyEuler(new Euler(h.lean+breath,0,sway))
    .add(new Vector3(0,hip,0)).applyAxisAngle(new Vector3(0,1,0),h.rot)
    .add(new Vector3(...h.pos)).add(new Vector3(h.tremble?Math.sin(story*52)*.02*h.tremble:0,0,0));
}
function doorClearance(p,angle,shake){
  const dx=p.x+1.2,dz=p.z+.4;
  const along=dx*Math.cos(angle)-dz*Math.sin(angle)-shake*.03;
  const cross=dx*Math.sin(angle)+dz*Math.cos(angle)-shake*.06;
  return Math.hypot(Math.max(-along,0,along-2.4),Math.max(.60-p.y,0,p.y-5.20),
    Math.max(Math.abs(cross)-.157,0));
}
// Build the rendered leg hierarchy, including each shoe and its offset outsole.
const shoe=new SphereGeometry(.12,18,12).scale(1.15,.8,2);
const sole=new SphereGeometry(.12,18,12).scale(1.2,.25,2.05);
const leg=new CylinderGeometry(.05,.05,1,10);
function element(kind,p,...kids){
  const o=new Object3D();
  if(p.position)o.position.fromArray(p.position);
  if(p.scale)o.scale.fromArray(p.scale);
  if(p.rotation)o.rotation.set(...p.rotation);
  o.userData.geo=p.geo||p.geometry;o.userData.outline=p.line||0;
  for(const child of kids)o.add(child);
  return o;
}
const topRing=new CylinderGeometry(.9,.95,.18,9).attributes.position;
const stones=escapeStones().map(s=>{
  const ring=[];
  for(let i=0;i<9;i++){
    const x=topRing.getX(i)*s.s,z=topRing.getZ(i)*s.s*.8;
    ring.push([s.x+x*Math.cos(s.a)+z*Math.sin(s.a),s.z-x*Math.sin(s.a)+z*Math.cos(s.a)]);
  }
  return {z:s.z,ring};
});
function floorAt(x,z){
  let y=0;
  for(const stone of stones){
    if(Math.abs(z-stone.z)>1.2)continue;
    let inside=true;
    stone.ring.forEach(([a,b],i)=>{
      const [c,d]=stone.ring[(i+1)%9];
      if((c-a)*(z-b)-(d-b)*(x-a)>0)inside=false;
    });
    if(inside)y=.18;
  }
  for(let i=0;i<3;i++)if(Math.abs(x)<1.8&&Math.abs(z-3.30-i*.7)<.40)y=Math.max(y,.15+.15*(1-.33*i));
  if(Math.abs(x)<4.5&&Math.abs(z-1.2)<1.7)y=Math.max(y,.60);
  if(Math.abs(x)<.9&&Math.abs(z-2.1)<.50)y=Math.max(y,.645);
  if(Math.abs(x)<7.7&&Math.abs(z+2)<1.4)y=Math.max(y,.64);
  return y;
}
const bodyCase=new Box3(new Vector3(-.507,-.829,-.327),new Vector3(.507,-.190,.327));
let stepsChecked=0,airFrames=0,slip=0,priorFeet=[],minFloor=Infinity,minBag=Infinity,pickupError;
let highestPlant=[0,0],highestChasePlant=[0,0];
const highPlants=[];
const contacts=new Map();
let minArm=Infinity,minFrame=Infinity;
const jambs=[new Box3(new Vector3(-8,0,-.8),new Vector3(-1.2,13,-.4)),
  new Box3(new Vector3(1.2,0,-.8),new Vector3(3.7,13,-.4))];
function record(value,f,part){
  if(value>=0)return;
  const hit=contacts.get(part)||[f,f,value,f];hit[1]=f;
  if(value<hit[2]){hit[2]=value;hit[3]=f;}
  contacts.set(part,hit);
}
function caseMargin(point,f,part){
  const margin=bodyCase.distanceToPoint(point);
  if(margin===0){const range=contacts.get(part)||[f,f];range[1]=f;contacts.set(part,range);}
  minBag=Math.min(minBag,margin);
}
let story=0,worst=[Infinity,-1];
for(let f=0;f<Math.ceil(end*30);f++){
  let te=f/30,i=1;while(i<knots.length&&te>knots[i][0])i++;
  const t=story=storyTime(i===knots.length?knots.at(-1)[1]-.001:
    knots[i-1][1]+(knots[i][1]-knots[i-1][1])*clamp((te-knots[i-1][0])/(knots[i][0]-knots[i-1][0]),0,1));
  const h=escapePose(t,heroPose(t));
  const head=worldPoint(h,[0,1.25+.62*.82,0],f);
  if(h.motion){
    const base=new Object3D();base.position.fromArray(h.pos);
    base.position.x+=h.tremble?Math.sin(t*52)*.02*h.tremble:0;
    base.rotation.y=h.rot;
    let toCase;
    if(h.carry){
      const o=worldPoint(h,h.armR.W,f);
      const grip=new Object3D();grip.position.copy(o);
      const cols=[[1,0,0],[0,1,0],[0,0,1]].map(a=>{
        const v=new Vector3(...a).applyEuler(new Euler(h.bagPitch??-h.lean,h.bagYaw??0,0)).add(new Vector3(...h.armR.W));
        return worldPoint(h,v.toArray(),f).sub(o);
      });
      const caseMatrix=new Matrix4().makeBasis(...cols).setPosition(o);
      toCase=caseMatrix.invert();
      if(pickupError===undefined)pickupError=o.distanceTo(new Vector3(1.6,.81,12));
      for(let y=0;y<=1.27;y+=.04)for(let a=0;a<6.28;a+=.11){
        const r=.40;
        const p=worldPoint(h,[r*Math.cos(a),y,r*Math.sin(a)],f).applyMatrix4(toCase);
        caseMargin(p,f,'torso');
      }
      for(const s of [-1,1]){
        let arm=s<0?h.armL:h.armR;
        if(typeof arm==='string')arm=arm==='hug'?{E:[s*.44,.60,.24],W:[s*.12,.86,.42]}:
          arm==='ready'?{E:[s*.48,.64,.14],W:[s*.34,.40,.40]}:{E:[s*.42,.62,.02],W:[s*.46,.18,.08]};
        const curve=new CatmullRomCurve3([[s*.30,1.06,0],arm.E,arm.W].map(v=>new Vector3(...v)));
        curve.getPoints(40).forEach((point,i)=>{
          const p=worldPoint(h,point.toArray(),f);
          const r=i===40?.122:i<35?.11:.05;
          if(t>=56.97)for(const jamb of jambs){const m=jamb.distanceToPoint(p)-r;record(m,f,'wrist/jamb');minFrame=Math.min(minFrame,m);}
          const m=bodyCase.distanceToPoint(p.applyMatrix4(toCase))-r;
          record(m,f,'arm/case '+s);minArm=Math.min(minArm,m);
        });
      }
    }
    const stances=[];
    for(const s of [-1,1]){
      const segment=escapeLeg(element,'part',{leg,shoe,sole},s,h.motion);
      base.add(segment);base.updateMatrixWorld(true);
      const foot=h.motion.feet[s<0?0:1];
      let footGap=Infinity;
      segment.traverse(node=>{
        const geom=node.userData.geo;if(!geom)return;
        if(geom===sole){
          const o=node.getWorldPosition(new Vector3());
          if(t>=52.9&&t<56.96&&foot.stance&&priorFeet[s]?.stance)
            slip=Math.max(slip,Math.hypot(o.x-priorFeet[s].x,o.z-priorFeet[s].z));
          priorFeet[s]={x:o.x,z:o.z,stance:foot.stance};
        }
        const pos=geom.attributes.position,norm=geom.attributes.normal;
        for(let n=0;n<pos.count;n++){
          const v=new Vector3().fromBufferAttribute(pos,n);
          if(node.userData.outline)v.addScaledVector(new Vector3().fromBufferAttribute(norm,n),node.userData.outline);
          v.applyMatrix4(node.matrixWorld);
          const margin=v.y-floorAt(v.x,v.z);
          if(geom!==leg)footGap=Math.min(footGap,margin);
          assert(margin>=-.001,'Leg/floor frame '+f+' margin '+margin);
          minFloor=Math.min(minFloor,margin);
          if(toCase)caseMargin(v.applyMatrix4(toCase),f,'leg '+s);
        }
      });
      if(foot.stance&&footGap>highestPlant[0])highestPlant=[footGap,f];
      if(foot.stance&&footGap>.08&&(!highPlants.length||f-highPlants.at(-1)[1]>1))highPlants.push([f,f,foot.fx,foot.fz]);
      else if(foot.stance&&footGap>.08)highPlants.at(-1)[1]=f;
      if(t>52.89&&t<56.97&&foot.stance&&footGap>highestChasePlant[0])highestChasePlant=[footGap,f];
      stances.push(foot.stance);
    }
    if(t>=52.9&&t<=55.4 && !stances.some(Boolean))airFrames++;
    stepsChecked++;
  }
  if(t>=21.27 && t<26.7){
    let delta;
    if(t<25.6){
      delta=new Vector3(-h.armR.W[0],1.25+.62*.82-h.armR.W[1]-.29,-h.armR.W[2]-.04);
      delta.applyEuler(new Euler(-.12,0,0));
    }else{
      const k=clamp((t-25.6)/2.24,0,1),origin=new Vector3(6.16,.6+1.72+1.33+.29,-2.2+1.01);
      origin.lerp(new Vector3(3,2.62,36.3),k);origin.y+=12*Math.sin(Math.PI*k);
      delta=head.clone().sub(origin).applyQuaternion(new Quaternion().setFromEuler(new Euler(...escapePhoneRotation(t))).invert());
      const u=clamp((t-25.6)/.9,0,1);
      delta.multiplyScalar(1/(1+.7*u*u*(3-2*u)));
    }
    const clearance=Math.hypot(Math.max(0,Math.abs(delta.x)-.222),Math.max(0,Math.abs(delta.y)-.412),Math.max(0,Math.abs(delta.z)-.05))-.67;
    assert(clearance>0,'Phone/head at '+f);
    phoneFrames.push(clearance);
  }
  if((t>=36.34 && t<=37.75)||t>=56.97){
    const angle=escapeDoor(t,0);
    const pulse=s=>t>s&&t<s+.25?1-(t-s)/.25:0;
    const slam=clamp((t-58.37)/.33,0,1);
    const shake=(t>58.37&&t<58.7?1-slam*slam*(3-2*slam):0)+[59.3,59.9,60.5,61.2].reduce((v,s)=>v+pulse(s),0);
    for(const jamb of jambs){const m=jamb.distanceToPoint(head)-.68;record(m,f,'head/jamb');minFrame=Math.min(minFrame,m);}
    const margins=[doorClearance(head,angle,shake)-.68,
      doorClearance(worldPoint(h,[0,.67,0],f),angle,shake)-.46];
    // Also test the side ponytail, which extends beyond the radius of the skull.
    const pathPhase=h.pos[0]*1.7+h.pos[2]*.9;
    const hairTurn=new Euler(h.head[0]+.025*Math.sin(f*.06+pathPhase)+(h.breath?Math.sin(t*5.5)*.05:0),
      h.head[1],h.head[2]+.05*Math.sin(f*.045+pathPhase+1)+(h.tremble?Math.sin(t*47)*.03*h.tremble:0));
    for(const xyz of [[.05,.86,-.70],[.45,1.12,-.92],[.98,.92,-.82],[1.18,.38,-.58],[1.12,-.05,-.40]]){
      const local=new Vector3(...xyz).multiplyScalar(.62).applyEuler(hairTurn);local.y+=1.25+.62*.82;
      const p=worldPoint(h,local.toArray(),f);
      margins.push(doorClearance(p,angle,shake)-.22);
      for(const jamb of jambs){const m=jamb.distanceToPoint(p)-.22;record(m,f,'hair/jamb');minFrame=Math.min(minFrame,m);}
    }
    if(h.carry){
      const grip=h.armR.W;
      const pitch=h.bagPitch??-h.lean;
      // Sample the full medicine case volume on a 5 cm grid in its own coordinates.
      for(let x=-.50;x<=.51;x+=.05)for(let y=-.82;y<=-.19;y+=.05)for(let z=-.31;z<=.32;z+=.05){
        const offset=new Vector3(x,y,z).applyEuler(new Euler(pitch,h.bagYaw??0,0)).add(new Vector3(...grip));
        const p=worldPoint(h,offset.toArray(),f);
        margins.push(doorClearance(p,angle,shake)-.044);
        for(const jamb of jambs){const m=jamb.distanceToPoint(p)-.044;record(m,f,'bag/jamb');minFrame=Math.min(minFrame,m);}
      }
    }
    const clearance=Math.min(...margins);
    if(clearance<worst[0])worst=[clearance,f];
    assert(clearance>0,'Door/head, torso or case at '+f+' '+clearance);
    doorFrames.push(clearance);
  }
  if(t>=52.89&&t<56.97 && h.motion?.weight>.65)kneeFrames.push(f);
}
console.log('Phone margin',Math.min(...phoneFrames).toFixed(3),'over',phoneFrames.length,'frames.');
console.log('Door margin',Math.min(...doorFrames).toFixed(3),'at frame',worst[1],'over',doorFrames.length,'frames.');
console.log('Full-weight chase sampled over',kneeFrames.length,'frames.');
console.log({stepsChecked,airFrames,minFloor,minBag,minArm,minFrame,slip,pickupError,highestPlant,highestChasePlant,highPlants,contacts});
assert(minArm>0,'Arm inside the medicine case');assert(minFrame>0,'Jamb intersection');
assert(minBag>0,'Case/body overlap');assert(slip<.01,'Moving planted shoe');assert(airFrames>10);
assert(highestPlant[0]<.05,'Planted shoe floats clear of its support');
assert(pickupError<.05,'Handle slips at attachment');
