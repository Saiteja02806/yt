import {createRequire} from 'node:module';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {writeFile} from 'node:fs/promises';
const require=createRequire('C:/Users/chund/OneDrive/Desktop/notch/package.json');
const {chromium}=require('playwright');
const here=fileURLToPath(new URL('.',import.meta.url));
const browser=await chromium.launch({
  headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',
  args:['--allow-file-access-from-files','--autoplay-policy=no-user-gesture-required',
        '--disable-background-timer-throttling']
});
try{
  const page=await browser.newPage({viewport:{width:360,height:640}});
  await page.goto(pathToFileURL(resolve(here,'local-playback.html')).href);
  const measurements=await page.evaluate(async()=>{
    const video=document.querySelector('video');
    const event=name=>new Promise((resolve,reject)=>{
      video.addEventListener(name,resolve,{once:true});
      video.addEventListener('error',()=>reject(video.error?.message),{once:true});
    });
    const runs=[];
    for (const silent of [false,true]){
      if (video.currentTime>0){
        const seeking=event('seeked');
        video.currentTime=0;
        await seeking;
      }
      video.muted=silent;
      video.playbackRate=1;
      if (video.readyState<3) await event('canplay');
      const startQuality=video.getVideoPlaybackQuality();
      const mediaTimes=[];
      let handle;
      function presented(_,metadata){
        mediaTimes.push(metadata.mediaTime);
        if(!video.ended) handle=video.requestVideoFrameCallback(presented);
      }
      handle=video.requestVideoFrameCallback(presented);
      const ended=event('ended');
      const t0=performance.now();
      await video.play();
      await ended;
      video.cancelVideoFrameCallback(handle);
      const endQuality=video.getVideoPlaybackQuality();
      runs.push({muted:silent,elapsedSeconds:(performance.now()-t0)/1000,
                 droppedFrames:endQuality.droppedVideoFrames-startQuality.droppedVideoFrames,
                 presentationCallbacks:mediaTimes.length,
                 firstObservedTimestamp:mediaTimes[0],lastObservedTimestamp:mediaTimes.at(-1)});
    }
    return {duration:video.duration,sourceWidth:video.videoWidth,sourceHeight:video.videoHeight,
            viewportWidth:video.clientWidth,viewportHeight:video.clientHeight,runs};
  });
  console.log(JSON.stringify(measurements,null,2));
  await writeFile(resolve(here,'playback-check.json'),JSON.stringify(measurements,null,2));
  if (measurements.duration!==15 || measurements.viewportWidth!==360 ||
      measurements.runs.some(r=>r.lastObservedTimestamp<14.9 || Math.abs(r.elapsedSeconds-15)>.35
                                || r.presentationCallbacks<350)) process.exitCode=1;
} finally {
  await browser.close();
}
