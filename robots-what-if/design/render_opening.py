"""Render S01 with the existing local Three.js runtime, using the source opening choreography."""
import argparse
import base64
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
import os
from pathlib import Path
import subprocess
from threading import Thread
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
BUNDLE = Path("D:/robots-work/thumb_bundle")
WORK = Path("D:/robots-work/opening-v7")
POSE = ROOT / "hidden-hands-video/src/robots/Opening.mjs"
CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe"


class LocalAssets(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def do_GET(self):
        if self.path.split("?")[0] != "/bundle.js":
            return super().do_GET()
        # Bind this production runtime's existing cast, street and camera to the edited shot.
        js = (BUNDLE / "bundle.js").read_text(encoding="utf8")
        first, following = js.index("const S01 ="), js.index("const S03 =", js.index("const S01 ="))
        body = POSE.read_text(encoding="utf8").replace("export function ", "function ")
        js = js[:first] + "const S01 = (() => {" + body + """
          return () => drawOpening(react.createElement, Shot, StreetSet, A, (0,esm.useCurrentFrame)());
        })();
        """ + js[following:]
        # The runtime predates optional foot contacts. Use the source rig's leg block
        # verbatim so the cached stage and the normal TSX entry consume the same controls.
        rig = (ROOT / "hidden-hands-video/src/robots/RobotsKit.tsx").read_text(encoding="utf8")
        start, end = "const hipY = ", "const L = leg(-1), R = leg(1);"
        assert rig.count(start) == js.count(start) == rig.count(end) == js.count(end) == 1
        js = js[:js.index(start)] + rig[rig.index(start):rig.index(end)] + js[js.index(end):]
        # Shown cast textures create their own render gates, including expression changes.
        # Avoid requesting the rest of the film's wardrobe for a one-shot export.
        js = js.replace("(0,react.useMemo)(() => preloadCast(), []);","")
        gate = "const Gate = () => {"
        assert js.count(gate) == 1
        js = js.replace(gate, gate + """
          window.robotCtx = useThree();
          const shotFrame = (0,esm.useCurrentFrame)();
          useFrame(() => { window.actedFrame = shotFrame; });
        """)
        data = js.encode("utf8")
        self.send_response(200)
        self.send_header("Content-Type", "application/javascript")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)


def gpu():
    return subprocess.check_output(
        ["nvidia-smi", "--query-gpu=name,utilization.gpu,memory.used", "--format=csv,noheader"],
        text=True).strip()


def run(mode):
    print("GPU before:", gpu(), flush=True)
    WORK.mkdir(parents=True, exist_ok=True)
    temp = WORK / "tmp"
    temp.mkdir(exist_ok=True)
    os.environ.update(TEMP=str(temp), TMP=str(temp))
    width = 1080 if mode == "master" else 540
    height = width * 16 // 9
    out = WORK / mode
    out.mkdir(exist_ok=True)
    frames = [69, 72, 76, 79, 82, 85, 90, 98] if mode == "probe" else range(69,102)
    server = ThreadingHTTPServer(("127.0.0.1", 0), partial(LocalAssets, directory=str(BUNDLE)))
    Thread(target=server.serve_forever, daemon=True).start()
    try:
        with sync_playwright() as p:
            context = p.chromium.launch_persistent_context(
                str(WORK / "local-profile"), executable_path=CHROME, headless=True,
                viewport={"width": width, "height": height},
                args=["--use-angle=d3d11", "--force_high_performance_gpu", "--ignore-gpu-blocklist",
                      "--enable-gpu", "--disable-renderer-backgrounding", "--disk-cache-size=2097152",
                      "--disable-background-networking", "--disable-component-update"])
            page = context.pages[0]
            page.on("pageerror", lambda err: print("PAGE:", err, flush=True))
            page.on("console", lambda msg: print("Console:", msg.text[:320], flush=True) if msg.type == "error" else None)
            page.on("response", lambda r: print("HTTP", r.status, r.url, flush=True) if r.status >= 400 else None)
            page.add_init_script("""Object.assign(window, {
              remotion_puppeteerTimeout: 90000, remotion_inputProps:'{"audio":false}',
              remotion_envVariables:'{}', remotion_initialFrame:0, remotion_attempt:1,
              remotion_audioEnabled:false, remotion_videoEnabled:true, remotion_logLevel:'error',
              process: {env:{NODE_ENV:'production'}}});""")
            page.goto(f"http://127.0.0.1:{server.server_port}/", wait_until="load", timeout=90000)
            print("Runtime loaded", flush=True)
            page.wait_for_function("typeof window.remotion_setBundleMode === 'function'")
            page.evaluate("""([width,height]) => window.remotion_setBundleMode({
              type:'composition', compositionName:'RobotsShort', serializedResolvedPropsWithSchema:'{"audio":false,"only":["S01"]}',
              compositionDurationInFrames:1333, compositionFps:30, compositionWidth:width, compositionHeight:height,
              compositionDefaultCodec:'h264',compositionDefaultOutName:null,compositionDefaultPixelFormat:null,
              compositionDefaultProResProfile:null})""", [width, height])
            page.wait_for_function("typeof window.remotion_setFrame === 'function'",timeout=20000)
            page.evaluate("window.remotion_setFrame(0, 'RobotsShort', 1)")
            page.wait_for_timeout(2500)
            print("Scene status:",page.evaluate("""() => [document.body.innerText.slice(0,240),!!window.robotCtx,
              window.actedFrame,window.remotion_renderReady,window.remotion_delayRenderHandles?.length,
              document.querySelectorAll('canvas').length,window.remotion_cancelledError?.slice(0,160)]"""),flush=True)
            page.wait_for_function("window.robotCtx", timeout=40000)
            device = page.evaluate("""() => {const gl=robotCtx.gl.getContext();
              return [gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL),
                      gl.drawingBufferWidth,gl.drawingBufferHeight];}""")
            print("WebGL device:", json.dumps(device), flush=True)
            if "RTX 4050" not in device[0] or device[1:] != [width, height]:
                raise RuntimeError(f"Unexpected renderer or resolution: {device}")
            page.wait_for_function("window.remotion_renderReady", timeout=45000)
            for frame in frames:
                page.evaluate("f => window.remotion_setFrame(f, 'RobotsShort', 1)", frame)
                page.wait_for_function("f => window.actedFrame === f && window.remotion_renderReady", arg=frame)
                jpg = page.evaluate("""() => {const {gl,scene,camera}=window.robotCtx;
                  gl.render(scene,camera); return gl.domElement.toDataURL('image/jpeg',.985).split(',')[1];}""")
                (out / f"{frame:03}.jpg").write_bytes(base64.b64decode(jpg))
                if frame in [69, 79, 90, 101]:
                    print(f"Frame {frame}:", gpu(), flush=True)
            context.close()
    finally:
        server.shutdown()


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("mode", choices=["probe", "preview", "master"])
    run(parser.parse_args().mode)
