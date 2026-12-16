"""Play the delivered pickup-to-slam sequence at 1x in a phone-sized viewport."""
from pathlib import Path
import json
import sys
from playwright.sync_api import sync_playwright

file = Path(sys.argv[1]).resolve()
with sync_playwright() as p:
    browser = p.chromium.launch(channel="chrome", headless=True,
                                args=["--autoplay-policy=no-user-gesture-required"])
    page = browser.new_page(viewport={"width": 360, "height": 640})
    page.goto(file.as_uri())
    page.wait_for_selector("video")
    result = page.evaluate("""async () => {
      const video = document.querySelector('video');
      video.pause(); video.muted = true;
      video.style.cssText='width:360px;height:640px;object-fit:contain';
      video.playbackRate = 1;
      const seek = new Promise(resolve=>video.addEventListener('seeked',resolve,{once:true}));
      video.currentTime = 38.8; await seek;
      const before = video.getVideoPlaybackQuality();
      const wall = performance.now(), start = video.currentTime;
      await video.play();
      await new Promise((resolve,reject)=>{
        const timeout=setTimeout(()=>reject(Error('Playback stalled')),30000);
        function step(now,frame){
          if(frame.mediaTime >= 57.2){clearTimeout(timeout);resolve();}
          else video.requestVideoFrameCallback(step);
        }
        video.requestVideoFrameCallback(step);
      });
      video.pause();
      const after = video.getVideoPlaybackQuality();
      return {rate:video.playbackRate, media:video.currentTime-start,
        elapsed:(performance.now()-wall)/1000, presented:after.totalVideoFrames-before.totalVideoFrames,
        dropped:after.droppedVideoFrames-before.droppedVideoFrames};
    }""")
    print(json.dumps(result))
    assert result["rate"] == 1 and abs(result["elapsed"] - result["media"]) < 1
    browser.close()
