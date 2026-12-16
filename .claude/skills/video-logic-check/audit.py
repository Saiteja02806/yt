"""3D overlap audit: renders the composition in audit mode (small, no audio) and collects, for EVERY frame,
measured overlaps between props and hands / heads / bodies, and between props, from the engine's AuditReporter
(ShortEngine.tsx). No pictures to judge: numbers.

usage: python audit.py <remotion project dir> <CompositionId> <Short.tsx> [frames e.g. 0-2099]
writes <project>/../<episode>/logic-check/audit.txt next to the Short's episode if found, else ./audit.txt

Thresholds (set in the engine):
  prop inside head    > 0.03 units deep
  prop through hand   > 35% of the hand's radius
  prop inside body    inside 85% of the body ellipsoid
  prop inside prop    a point more than 5% inside another prop's box
"""
import json
import os
import re
import subprocess
import sys
import threading
from http.server import BaseHTTPRequestHandler, HTTPServer

PORT = 8765
DATA = {}


class H(BaseHTTPRequestHandler):
    def do_POST(self):
        n = int(self.headers.get('Content-Length', 0))
        try:
            d = json.loads(self.rfile.read(n))
            DATA[d['frame']] = d['v']
        except Exception:
            pass
        self.send_response(200)
        self.send_header('Access-Control-Allow-Origin', '*')
        self.end_headers()

    def do_OPTIONS(self):
        self.send_response(200)
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Headers', '*')
        self.end_headers()

    def log_message(self, *a):
        pass


def main():
    if len(sys.argv) < 4:
        sys.exit(__doc__)
    proj, comp, src = sys.argv[1], sys.argv[2], sys.argv[3]
    frames = sys.argv[4] if len(sys.argv) > 4 else None
    text = open(src, encoding='utf-8').read()
    starts = [float(x) for x in re.search(r"const STARTS\s*=\s*\[([^\]]+)\]", text).group(1).split(',') if x.strip()]
    srv = HTTPServer(('127.0.0.1', PORT), H)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    out_mp4 = os.path.join(os.environ.get('TEMP', '.'), 'audit_render.mp4')
    pfile = os.path.join(os.environ.get('TEMP', '.'), 'audit_props.json')
    json.dump({"auditUrl": f"http://127.0.0.1:{PORT}/", "withAudio": False, "withCaptions": False}, open(pfile, 'w'))
    cmd = ['npx', 'remotion', 'render', comp, out_mp4, f'--props={pfile}', '--scale=0.25', '--concurrency=1', '--timeout=300000']
    if frames:
        cmd.append(f'--frames={frames}')
    print('rendering in audit mode:', ' '.join(cmd[:4]), frames or 'all frames', flush=True)
    r = subprocess.run(' '.join(f'"{c}"' if ' ' in c else c for c in cmd), cwd=proj, shell=True, capture_output=True, text=True)
    if r.returncode != 0:
        print(r.stdout[-1500:], r.stderr[-1500:])
    srv.shutdown()
    expected = None
    if frames and '-' in frames:
        a_, b_ = frames.split('-')
        expected = int(b_) - int(a_) + 1
    if r.returncode != 0 or not DATA or (expected and len(DATA) < expected * 0.98):
        print(f"AUDIT FAILED: render exit {r.returncode}, {len(DATA)} frames measured" + (f" of {expected}" if expected else "") + ". This is NOT a pass.")
        sys.exit(2)
    # group: per shot, per (kind, prop, who/other) -> frames and max depth
    shot_of = lambda f: sum(1 for s in starts if s * 30 <= f + 0.5)
    groups = {}
    for f, vs in sorted(DATA.items()):
        for v in vs:
            k = (shot_of(f), v.get('kind'), v.get('prop'), v.get('who') or v.get('other'))
            g = groups.setdefault(k, {'frames': [], 'max': 0})
            g['frames'].append(f)
            g['max'] = max(g['max'], v.get('depth', 0))
    lines = [f"3D overlap audit: {len(DATA)} frames measured"]
    for (shot, kind, prop, who), g in sorted(groups.items()):
        fr = g['frames']
        lines.append(f"shot {shot:02d}  {fr[0] / 30:6.2f}-{fr[-1] / 30:6.2f}s  {len(fr):4d} frames  {kind}: '{prop}' vs '{who}'  max {g['max']}")
    if not groups:
        lines.append('no overlaps found')
    ep = os.path.join(os.path.dirname(os.path.abspath(src)), '..', '..', '..')
    report = os.path.join(os.path.abspath(proj), 'audit.txt')
    open(report, 'w').write('\n'.join(lines))
    print('\n'.join(lines))
    print('report:', report)


if __name__ == '__main__':
    main()
