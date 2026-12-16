import { createRequire } from 'node:module';
import { writeFile } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const here = fileURLToPath(new URL('.', import.meta.url));
const require = createRequire('C:/Users/chund/OneDrive/Desktop/notch/package.json');
const { chromium } = require('playwright');
const html = resolve(here, 'review', 'playback.html');
await writeFile(html, `<!doctype html><title>The Yellow Line playback check</title>
  <style>body{margin:0;background:#000}video{width:100vw;height:100vh;display:block}</style>
  <video playsinline preload="auto" src="../the-yellow-line.mp4"></video>`);
const browser = await chromium.launch({
  headless: true, executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  args: ['--allow-file-access-from-files', '--autoplay-policy=no-user-gesture-required',
         '--disable-background-timer-throttling']
});
try {
  const page = await browser.newPage({viewport: {width: 360, height: 640}});
  await page.goto(pathToFileURL(html).href);
  const results = await page.evaluate(async () => {
    const video = document.querySelector('video');
    const event = name => new Promise((yes,no) => {
      const onError = () => no(new Error(video.error?.message ?? 'Playback failed'));
      video.addEventListener('error', onError, {once:true});
      video.addEventListener(name, () => {
        video.removeEventListener('error', onError);
        yes();
      }, {once:true});
    });
    const runs = [];
    for (const muted of [false, true]) {
      if (video.currentTime > 0) {
        const seek = event('seeked');
        video.currentTime = 0;
        await seek;
      }
      video.muted = muted;
      video.playbackRate = 1;
      if (video.readyState < 3) await event('canplay');
      const before = video.getVideoPlaybackQuality();
      const callbacks = [];
      let handle;
      function frame(_, info) {
        callbacks.push(info.mediaTime);
        if (!video.ended) handle = video.requestVideoFrameCallback(frame);
      }
      handle = video.requestVideoFrameCallback(frame);
      const end = event('ended');
      const clock = performance.now();
      await video.play();
      await end;
      video.cancelVideoFrameCallback(handle);
      const after = video.getVideoPlaybackQuality();
      runs.push({muted, elapsed: (performance.now()-clock)/1000,
                 last: callbacks.at(-1), callbacks: callbacks.length,
                 dropped: after.droppedVideoFrames-before.droppedVideoFrames});
    }
    return {duration: video.duration, viewport: [video.clientWidth,video.clientHeight], runs};
  });
  await writeFile(resolve(here, 'review', 'playback-check.json'), JSON.stringify(results,null,2));
  console.log(JSON.stringify(results,null,2));
  if (results.duration !== 40 || results.runs.some(run =>
       run.last < 39.9 || Math.abs(run.elapsed-40) > .45 || run.callbacks < 930)) process.exitCode = 1;
} finally {
  await browser.close();
}
