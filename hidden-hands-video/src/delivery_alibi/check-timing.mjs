// Non-rendering checks. Accept a timing.json file, never start a browser or a build.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {parse} from '@babel/parser';
import {act,frameCue} from './DeliveryTiming.mjs';
const read=f=>readFileSync(new URL(f,import.meta.url),'utf8');
const data=JSON.parse(readFileSync(process.argv[2],'utf8'));
for(const f of ['DeliveryStage','DeliveryCast','DeliveryBoards','DeliverySets','DeliveryFilm','Evidence','Finale','../panic_modern_test/ModernHead']){
  parse(read(f+'.tsx'),{sourceType:'module',plugins:['typescript','jsx']});
}
assert.equal(data.frames,Math.ceil(data.duration*data.fps));
assert.equal(data.mouth.length,data.frames);
assert.equal(data.cuts[0].start,0);
const onScreen={
  vikram:['alibi','challenge'],
  subinspector:['inspect','question','final_line'],
  alibiRider:['gate','rider']
};
const offScreen=['order','entry_light','thin','exit_heavy','heavy','cctv_room','theft','returnCash'];
const roles=['vikram','subinspector','alibiRider','delivery','owner402'];
let onscreen=0,cutaways=0,quiet=0;
const cameras=['DeliveryStage','Finale','DeliveryFilm'].map(f=>read(f+'.tsx')).join('\n');
for(const [i,c] of data.cuts.entries()){
  assert(c.end>c.start&&c.end===(data.cuts[i+1]?.start??data.frames));
  assert(cameras.includes(c.view+':'),c.view);
}
for(let i=0;i<data.frames;i++){
  const c=frameCue(data,i);
  assert(c.u>=0&&c.u<=1);
  if(c.speaker){
    assert(['seal','wide','mid','small','round','open'].includes(c.lip));
    if(onScreen[c.speaker].includes(c.view))onscreen++;
    else {assert(offScreen.includes(c.view),i+' '+c.view);cutaways++}
  }else{assert(!c.lip);quiet++}
  for(const role of roles){
    const props={role,face:'calm'};
    const a=act(props,c);
    assert.equal(a.face.includes('~'),c.speaker===role);
    const silent=act(props,{...c,speaker:'',lip:''});
    assert.deepEqual({...a,face:''},{...silent,face:''});
    assert.deepEqual(act({...props,paused:true},c),{});
    assert.deepEqual(act(props,null),{});
  }
}
assert.throws(()=>frameCue(data,data.frames));
console.log({onscreen,cutaways,quiet,frames:data.frames,cuts:data.cuts.length});
