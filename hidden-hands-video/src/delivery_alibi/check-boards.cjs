// Read-only geometry checks. No transpilation, bundling or rendering.
const T=require('three'),fs=require('fs'),babel=require('@babel/parser'),assert=require('node:assert/strict');
const read=n=>fs.readFileSync(__dirname+'/'+n+'.tsx','utf8');
const parsed=n=>babel.parse(read(n),{sourceType:'module',plugins:['typescript','jsx']});
for(const n of ['DeliveryCast','DeliverySets','Evidence','DeliveryBoards'])parsed(n);
const number=n=>n.type==='UnaryExpression'&&n.operator==='-'?-number(n.argument):n.type==='ArrayExpression'?n.elements.map(number):n.value;
const views=Object.fromEntries(parsed('DeliveryStage').program.body.map(n=>n.declaration||n).find(n=>n.declarations?.[0].id?.name==='VIEWS').declarations[0].init.properties.map(p=>[p.key.name,number(p.value)]));
let failures=[];
function test(view,name,center,size,rotation=0){
 const [eye,at,fov]=views[view],cam=new T.PerspectiveCamera(fov,view==='portrait'?420/620:420/746,.024,350);
 cam.position.set(...eye);cam.lookAt(...at);cam.updateMatrixWorld();
 const bounds=new T.Box3();
 for(let i=0;i<8;i++){
   const v=new T.Vector3(...size.map((s,k)=>s*(i&(1<<k)?.5:-.5)));
   v.applyAxisAngle(new T.Vector3(0,1,0),rotation).add(new T.Vector3(...center)).project(cam);
   bounds.expandByPoint(v);
 }
 const ndc=[bounds.min.x,bounds.max.x,bounds.min.y,bounds.max.y];
 console.log(view,name,ndc.map(n=>n.toFixed(2)).join(' '));
 if(Math.max(...ndc.map(Math.abs))>.976)failures.push(name);
}
test('portrait','cast',[0,.74,0],[.78,1.5,.32]);
test('phone_detail','phone',[.62,1.12,.48],[.5,.88,.046],-.22);
test('living_reveal','phone wide',[.59,1.14,.34],[.5,.88,.046],-.22);
test('cctv_room','screen',[0,2.07,-.975],[1.76,1.02,.01]);
test('corridor_doors','door numbers',[0,1.88,-1.235],[2.72,.21,.01]);
test('entry_light','incoming',[-1.45,.73,-.45],[.62,1.46,.42]);
test('entry_light','Vikram',[-.78,.74,-.95],[.64,1.48,.38]);
test('exit_heavy','outgoing',[-1.35,.74,-.42],[.63,1.48,.48]);
test('balcony','balcony numbers',[0,2.05,-1.053],[2.52,.26,.025]);
test('balcony','climb',[0,1.8,0],[1.15,1.4,.56]);
test('theft','drawer',[-.18,.54,.04],[1.1,.23,.64]);
test('missing','owner',[.56,.78,.095],[.56,1.56,.36]);
const text=read('DeliveryCast'),arm=text.match(/side\*([.\d]+),([.\d]+),([.\d]+)\],hint:\[side,-.68/);
const grip=Number(text.match(/const grip=([.\d]+)/)[1]);
const rig=read('../panic_modern_test/ModernPerson');
const solveIK=Function('THREE','return '+rig.slice(rig.indexOf('function solveIK'),rig.indexOf('const TOON_RAMP')))(T);
const hands=[-1,1].map(side=>{
 const s=new T.Vector3(side*.375*.465,.51*.855,.012),target=new T.Vector3(side*Number(arm[1]),Number(arm[2]),Number(arm[3]));
 const length=s.distanceTo(new T.Vector3(side*.375*.62,.51*.02,.055))*.53;
 assert(s.distanceTo(target)<2*length);
 const elbow=solveIK(s,target,length,length,new T.Vector3(side,-.68,-.17));
 return elbow.clone().add(target.sub(elbow).normalize().multiplyScalar(length+.45*.056*.42));
});
const error=Math.abs(hands[0].distanceTo(hands[1])-2*grip);
console.log('handle gap',error);
assert(error<.001);
assert.deepEqual(failures,[]);
