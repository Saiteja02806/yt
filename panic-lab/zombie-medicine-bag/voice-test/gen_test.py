# Panic Lab narrator voice test (15 Nov 2026). Generates the three hardest lines of the zombie Short
# (the whisper, the silence, the panic run + relief) in three candidate voices, with Eleven v4 like the
# Binance voice-build. The key is read from the XI_KEY environment variable; it is never written to a file.
# Run from this folder:  python gen_test.py     -> <voice>_T1.mp3 ... and <voice>_all.mp3 (the three lines joined)
import base64, json, os, sys, subprocess, urllib.request, urllib.error

key = os.environ.get("XI_KEY")
if not key:
    sys.exit("XI_KEY is not set. In PowerShell:  $env:XI_KEY = '<your key>';  python gen_test.py")
HERE = os.path.dirname(os.path.abspath(__file__))

# Candidates (ElevenLabs premade voices): a calm deep narrator, a young soft female, a tense husky male.
VOICES = {
    "A_brian": "nPczCjzI2devNBz1zQrb",
    # Sarah (EXAVITQu4vr4xnJGR5uL) returned 404 voice_not_found on this account; two other young female voices instead
    "B_jessica": "cgSgspJ2msm6clMCkdW9",
    "D_lily": "pFZP5JQG7iQjIQuC4Bku",
    "C_callum": "N2lVS1w4EtoT3dr4eOWO",
}
LINES = {
    "T1": "[hushed] Zombies can't see well. [whispers] But they hear everything. ... One sound, and they all come.",
    "T2": "[flat] Then the ringing stops. ... [whispers] Silence. ... Now the only sound out here is you.",
    "T3": "[urgent] And they run. [breathless] You run too! Twenty steps back to the door. Ten. Five. [panicked] You fall inside and slam the door! ... [relieved] [exhales] You made it.",
}

def tts(voice_id, text, out):
    body = {"text": text, "model_id": "eleven_v4", "voice_settings": {"stability": 0.35, "similarity_boost": 0.8}}
    req = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{voice_id}?output_format=mp3_44100_128",
                                 data=json.dumps(body).encode(), headers={"xi-api-key": key, "Content-Type": "application/json"})
    try:
        data = urllib.request.urlopen(req, timeout=300).read()   # read first, so a failed call leaves no empty file
        open(out, "wb").write(data)
    except urllib.error.HTTPError as e:
        print(os.path.basename(out), "HTTP", e.code, e.read()[:300].decode(errors="ignore"))
        return False
    return True

for name, vid in VOICES.items():
    parts = []
    for t, text in LINES.items():
        out = os.path.join(HERE, f"{name}_{t}.mp3")
        if os.path.exists(out) or tts(vid, text, out):
            parts.append(out)
            print(name, t, "ok", flush=True)
    if len(parts) == 3:
        # join the three lines with 0.8 s of silence between them, for one easy comparison file
        args = ["ffmpeg", "-y", "-loglevel", "error"]
        for p in parts:
            args += ["-i", p]
        args += ["-filter_complex",
                 "anullsrc=r=44100:cl=mono,atrim=0:0.8[s1];anullsrc=r=44100:cl=mono,atrim=0:0.8[s2];"
                 "[0:a][s1][1:a][s2][2:a]concat=n=5:v=0:a=1[o]", "-map", "[o]", os.path.join(HERE, f"{name}_all.mp3")]
        subprocess.run(args, check=False)
print("done: listen to A_brian_all.mp3, B_sarah_all.mp3, C_callum_all.mp3")
