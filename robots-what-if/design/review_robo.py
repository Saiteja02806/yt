"""Play the actual exports at 1x and capture reaction beats from presented frames."""
import base64
import io
import json
import os
from pathlib import Path
import sys
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from urllib.parse import quote
from PIL import Image
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
work = Path("D:/robots-work/opening-v7")
os.environ.update(TEMP=str(work/"tmp"), TMP=str(work/"tmp"))
comparison = root/"preview/robots_opening_v7_vs_ricks.mp4"
files = {
    "preview": [work/"preview-head.mp4"],
    "comparison": [comparison],
    "final": [comparison, root/"final/robots_8b_te_v7.mp4"],
}[sys.argv[1]]

with sync_playwright() as p:
    browser = p.chromium.launch(channel="chrome",headless=True,
                                args=["--autoplay-policy=no-user-gesture-required","--use-angle=d3d11"])
    for file in files:
        server=ThreadingHTTPServer(("127.0.0.1",0),partial(SimpleHTTPRequestHandler,directory=str(file.parent)))
        Thread(target=server.serve_forever,daemon=True).start()
        page = browser.new_page(viewport={"width":560,"height":660})
        url=f"http://127.0.0.1:{server.server_port}/review.html"
        page.route(url,lambda route:route.fulfill(content_type="text/html",body=f'<video preload="auto" width="360" muted src="/{quote(file.name)}"></video>'))
        page.goto(url,wait_until="domcontentloaded")
        page.wait_for_function("document.querySelector('video')?.readyState>=3")
        result = page.evaluate("""async (captureStills) => {
          const v=document.querySelector('video');
          v.pause(); v.muted=false; v.playbackRate=1;
          if(v.seeking) await new Promise(r=>v.addEventListener('seeked',r,{once:true}));
          const marks=v.duration>10?[.5,1.6,2.6,3.8,8.8,16.8,24,34,43]:[1.50,2.30,2.40,2.55,2.67,2.80,2.94,3.18];
          const c=document.createElement('canvas'); c.width=v.videoWidth>v.videoHeight?320:144;
          c.height=Math.round(c.width*v.videoHeight/v.videoWidth); const ctx=c.getContext('2d');
          let presented=0;const shots=[];
          const capture=(_,m)=>{presented++;
            if(captureStills && m.mediaTime>=marks[shots.length]){ctx.drawImage(v,0,0,c.width,c.height);shots.push(c.toDataURL('image/jpeg',.90));}
            if(!v.ended)v.requestVideoFrameCallback(capture);};
          v.requestVideoFrameCallback(capture);
          const end=new Promise((resolve,reject)=>{v.addEventListener('ended',resolve,{once:true});
            v.addEventListener('error',()=>reject(Error(v.error.message)),{once:true});
            setTimeout(()=>reject(Error('Playback stalled')),Math.ceil(v.duration*1000)+20000);});
          const t=performance.now();await v.play();await end;
          return {presented,duration:v.duration,elapsed:(performance.now()-t)/1000,
                  dropped:v.getVideoPlaybackQuality().droppedVideoFrames,shots};
        }""", sys.argv[1] != "comparison")
        shots = [Image.open(io.BytesIO(base64.b64decode(x.split(",")[1]))).convert("RGB")
                 for x in result.pop("shots")]
        if sys.argv[1] != "comparison":
            assert len(shots) >= (8 if result["duration"]>10 else 6)
            width,height=shots[0].size
            sheet=Image.new("RGB",(width*4,height*((len(shots)+3)//4)),"#192029")
            for i,im in enumerate(shots):sheet.paste(im,(i%4*width,i//4*height))
            sheet.save(work/(file.stem+"-playback.jpg"),quality=89)
        print(file.name, json.dumps(result),flush=True)
        page.close()
        server.shutdown()
    browser.close()
