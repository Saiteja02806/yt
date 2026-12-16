const fs=require('node:fs'),assert=require('node:assert/strict'), THREE=require('three');
const source=fs.readFileSync('src/village/HalfMoustacheCast.tsx','utf8');
const drape=Function('THREE','UP','smooth',source.slice(source.indexOf('function motionDrape'),source.indexOf('function makeHull'))+';return motionDrape;')(THREE,new THREE.Vector3(0,1,0),THREE.MathUtils.smoothstep);
const acting=fs.readFileSync('src/stamp_paper/acting.js','utf8').replace(/^import speech.*$/m,'').replaceAll('export ','');
const perform=Function('speech',acting+';return perform;')(require('./src/stamp_paper/speech.json'));
const profiles=source+fs.readFileSync('src/stamp_paper/StampCast.tsx','utf8');
for(const role of ['farmer','moneylender','elder']){
 const block=profiles.split(role==='moneylender'?'HM_CAST.moneylender = {':role+': {')[1];
 const h=Number(block.match(/robeH: ([\d.]+)/)[1]);
 const w=Number(block.match(/robeW: ([\d.]+)/)[1]);
 let maxDrift=0,oldJump=0,prior;
 for(let i=0;i<2148;i++){
  const {motion}=perform(role,i/24,'calm','rest','rest');
  const {lean,sway,drop,anchoredHem}=motion;
  assert.equal(anchoredHem,true);
  const q=new THREE.Euler(lean,0,sway);
  const pose=drape(h,lean,sway,drop,anchoredHem);
  const old=drape(h,lean,sway,drop,false);
  const p=new THREE.Vector3(0,.185*h,.36*w);
  const prevBranch=old(p).applyEuler(q);prevBranch.y-=drop;
  if(prior)oldJump=Math.max(oldJump,prior.distanceTo(prevBranch));
  prior=prevBranch;
  for(const level of [.085,.16,.185,.21,.085+.08/h]){
    for(let j=0;j<16;j++){
      const a=Math.PI*j/8;
      const rest=new THREE.Vector3(w*.54*Math.sin(a),h*level,w*.37*Math.cos(a));
      const actual=pose(rest.clone()).applyEuler(q);actual.y-=drop;
      maxDrift=Math.max(maxDrift,actual.distanceTo(rest))
    }
  }
  const upper=new THREE.Vector3(.15,.8*h,.1);
  assert.ok(pose(upper.clone()).equals(upper));
 }
 console.log(role,h,w,'old peak step mm',1000*oldJump,'corrected local drift mm',1000*maxDrift);
 assert.ok(oldJump>.005&&maxDrift<1e-7);
}
