"""Capture deterministic frames from the local Three.js scene. Requires Chromium, FFmpeg and websockets."""
import argparse
import asyncio
import base64
import json
import os
from pathlib import Path
import shutil
import subprocess
import tempfile
import time

from websockets.client import connect

ROOT = Path(__file__).resolve().parent
parser = argparse.ArgumentParser()
parser.add_argument("--preview", action="store_true")
parser.add_argument("--width", type=int, default=720)
parser.add_argument("--browser", type=Path)
args = parser.parse_args()

async def capture():
    browser = args.browser or next((Path(os.environ["LOCALAPPDATA"]) / "ms-playwright").glob(
        "chromium_headless_shell-1255/**/chrome-headless-shell.exe"))
    with tempfile.TemporaryDirectory(prefix="fram-gl-", ignore_cleanup_errors=True) as profile:
        flags = ["--no-sandbox", "--headless", "--no-first-run", "--disable-background-networking",
                 "--allow-file-access-from-files", "--remote-debugging-port=0",
                 "--remote-debugging-address=127.0.0.1", "--enable-unsafe-swiftshader",
                 "--user-data-dir=" + profile, "about:blank"]
        proc = subprocess.Popen([str(browser), *flags], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        ff = None
        try:
            endpoint = Path(profile, "DevToolsActivePort")
            for _ in range(160):
                if endpoint.exists() and len(endpoint.read_text().splitlines()) >= 2:
                    break
                if proc.poll() is not None:
                    raise RuntimeError(f"Chromium exited {proc.returncode}")
                await asyncio.sleep(.1)
            port, route = endpoint.read_text().splitlines()[:2]
            async with connect(f"ws://127.0.0.1:{port}{route}", max_size=32*1024*1024) as ws:
                counter = 0
                async def command(method, params=None, session=None):
                    nonlocal counter
                    counter += 1
                    packet = {"id":counter,"method":method,"params":params or {}}
                    if session: packet["sessionId"]=session
                    await ws.send(json.dumps(packet))
                    while True:
                        result=json.loads(await asyncio.wait_for(ws.recv(),90))
                        if result.get("method")=="Runtime.exceptionThrown":
                            print(result["params"], flush=True)
                        if result.get("id")==counter:
                            if "error" in result: raise RuntimeError(result["error"])
                            return result.get("result",{})
                targets=(await command("Target.getTargets"))["targetInfos"]
                tab=next(t["targetId"] for t in targets if t["type"]=="page")
                session=(await command("Target.attachToTarget",{"targetId":tab,"flatten":True}))["sessionId"]
                async def js(expr):
                    value=await command("Runtime.evaluate",{"expression":expr,"returnByValue":True},session)
                    if "exceptionDetails" in value: raise RuntimeError(value["exceptionDetails"])
                    return value["result"].get("value")
                await command("Runtime.enable",session=session)
                url=(ROOT/"index.html").as_uri()+f"?capture&width={args.width}"
                await command("Page.navigate",{"url":url},session)
                for _ in range(150):
                    if await js("!!window.fram"): break
                    await asyncio.sleep(.2)
                else: raise RuntimeError("Scene initialization failed")
                async def frame(t):
                    data=await js(f"(fram.render({t}),fram.canvas.toDataURL('image/jpeg',.97))")
                    return base64.b64decode(data.split(",",1)[1])
                if args.preview:
                    for label,t in [("profile",.45),("open",2.5),("contact",5.28),("rise",8.4)]:
                        (Path(tempfile.gettempdir())/f"fram-v3-{label}.jpg").write_bytes(await frame(t))
                else:
                    fps=24; duration=await js("fram.duration")
                    total=round(fps*duration)
                    output=ROOT/"fram-ice-pressure.mp4"
                    draft=ROOT/".fram-in-progress.mp4"
                    ff=subprocess.Popen(["ffmpeg","-hide_banner","-loglevel","error","-y","-f","image2pipe","-c:v","mjpeg","-r",str(fps),"-i","pipe:0","-an","-c:v","libx264","-preset","medium","-crf","16","-pix_fmt","yuv420p","-movflags","+faststart",str(draft)],stdin=subprocess.PIPE)
                    for i in range(total):
                        ff.stdin.write(await frame(i/fps))
                        if i%48==0: print(f"{i}/{total}",flush=True)
                    ff.stdin.close()
                    if ff.wait(): raise RuntimeError("Encoding failed")
                    draft.replace(output)
                print("Hawse centre in output pixels at contact and after lift:",await js("[fram.measure(5.28),fram.measure(8.4)]"),flush=True)
                await command("Browser.close")
        finally:
            proc.terminate(); proc.wait()
            if ff and ff.poll() is None: ff.kill(); ff.wait()
asyncio.run(capture())
