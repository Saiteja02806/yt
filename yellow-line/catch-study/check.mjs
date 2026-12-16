import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here=dirname(fileURLToPath(import.meta.url));
const read=async name=>JSON.parse(await readFile(resolve(here,name),'utf8'));
const [native,browser,contact]=await Promise.all([
  read('cycles-geometry.json'),read('three-geometry.json'),read('geometry.json'),
]);
assert.equal(browser.engine.renderer,'WebGPU');
assert.equal(native.length,120);
assert.equal(browser.frames.length,120);
const farthest={ head:0,trolley:0,feet:0,wrists:0 };
const distance=(a,b)=>Math.hypot(...a.map((coordinate,i)=>coordinate-b[i]))*1000;
const notice=(k,a,b)=>{farthest[k]=Math.max(farthest[k],distance(a,b));};
for (let i=0;i<120;i++) {
  const a=native[i];
  const b=browser.frames[i];
  assert.equal(a.frame,b.frame);
  for (const key of ['head','trolley']) notice(key,a[key],b[key]);
  for (const key of ['feet','wrists']) for (const side of ['L','R']) notice(key,a[key][side],b[key][side]);
}
assert.ok(Math.max(...Object.values(farthest))<.01,JSON.stringify(farthest));
const minimumSole=Math.min(...contact.map(f=>f.sole_mm));
const leastFrameMargin=Math.min(...contact.flatMap(f=>[f.screen_head,...Object.values(f.screen_feet)])
  .flatMap(p=>[p[0],p[1],1-p[0],1-p[1]]));
assert.ok(minimumSole>=0 && leastFrameMargin>.018);

const require=createRequire('C:/Users/chund/OneDrive/Desktop/notch/package.json');
const {chromium}=require('playwright');
const origin=resolve(here,'review','verify-playback.html');
await writeFile(origin,'<!doctype html><meta charset="utf-8"><style>body{margin:0;background:#000}video{width:100vw;height:100vh}</style><video playsinline></video>');
const app=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',
  args:['--allow-file-access-from-files','--autoplay-policy=no-user-gesture-required']});
const playback=[];
try {
  const page=await app.newPage();
  await page.goto(pathToFileURL(origin).href);
  for(const name of ['three','cycles','comparison']){
    await page.setViewportSize(name==='comparison'?{width:960,height:540}:{width:360,height:640});
    const result=await page.evaluate(async name=>{
      const media=document.querySelector('video');
      media.src=`../trolley-catch-${name}.mp4`;
      const complete = new Promise((done,fail)=>{
        media.addEventListener('ended',done,{once:true});
        media.addEventListener('error',()=>fail(new Error(media.error?.message)),{once:true});
      });
      const times=[];
      let id;
      function frame(_,data){
        times.push(data.mediaTime);
        if (!media.ended) id=media.requestVideoFrameCallback(frame);
      }
      id=media.requestVideoFrameCallback(frame);
      await media.play();
      await complete;
      media.cancelVideoFrameCallback(id);
      return {name,duration:media.duration,lastPresentation:times.at(-1),
              callbacks:times.length,dropped:media.getVideoPlaybackQuality().droppedVideoFrames};
    },name);
    assert.equal(result.duration,5);
    assert.ok(result.lastPresentation>4.9 && result.callbacks>108);
    playback.push(result);
  }
} finally {
  await app.close();
}
const result={renderer:browser.engine.renderer,framesCompared:120,maximumPositionDeltaMm:farthest,
              minimumSoleClearanceMm:minimumSole,minimumHeadAndAnkleFrameMargin:leastFrameMargin,playback};
await writeFile(resolve(here,'review','verification.json'),JSON.stringify(result,null,2));
console.log(JSON.stringify(result,null,2));
