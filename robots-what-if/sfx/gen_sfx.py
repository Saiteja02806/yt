"""Generate the robots Short Sound Effects via ElevenLabs Sound Generation API.

Usage:
    $env:XI_KEY = "<your_elevenlabs_api_key>"
    python episode-13-gold-mountain/sfx/gen_sfx.py
"""
import json
import os
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

HERE = Path(__file__).resolve().parent
SFX_JSON = HERE / "sfx.json"
OUT_DIR = Path("D:/robots-work/sfx")


def main():
    key = os.environ.get("XI_KEY") or os.environ.get("ELEVENLABS_API_KEY")
    if not key:
        print("ERROR: Set XI_KEY or ELEVENLABS_API_KEY in environment!", file=sys.stderr)
        sys.exit(1)

    catalog = json.loads(SFX_JSON.read_text(encoding="utf-8"))
    ok, skipped = 0, 0
    for name, (prompt, dur) in catalog.items():
        out_mp3 = OUT_DIR / f"{name}.mp3"
        if out_mp3.exists() and out_mp3.stat().st_size > 2000:
            skipped += 1
            continue
        body = {
            "text": prompt,
            "duration_seconds": max(0.5, min(22.0, float(dur))),
            "prompt_influence": 0.48,
        }
        req = urllib.request.Request(
            "https://api.elevenlabs.io/v1/sound-generation",
            data=json.dumps(body).encode("utf-8"),
            headers={"xi-api-key": key, "Content-Type": "application/json"},
        )
        for attempt in range(3):
            try:
                data = urllib.request.urlopen(req, timeout=120).read()
                out_mp3.write_bytes(data)
                print(f"  [OK] {name}.mp3 ({len(data):,} bytes)", flush=True)
                ok += 1
                break
            except urllib.error.HTTPError as e:
                msg = e.read()[:400].decode(errors="ignore")
                print(f"  [HTTP {e.code}] {name}: {msg}", file=sys.stderr, flush=True)
                if e.code in (429, 500, 502, 503) and attempt < 2:
                    time.sleep(2.5 * (attempt + 1))
                    continue
                sys.exit(1)
            except Exception as e:
                if attempt < 2:
                    time.sleep(2.0)
                    continue
                raise

    print(f"ELEVENLABS SFX COMPLETE: generated={ok}, cached={skipped}, total={len(catalog)}", flush=True)


if __name__ == "__main__":
    main()
