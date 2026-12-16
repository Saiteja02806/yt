import json, os, sys, urllib.request, urllib.error
key=os.environ["XI_KEY"]; S=json.load(open("sfx.json"))
for name,(text,dur) in S.items():
    if os.path.exists(name+".mp3"): continue
    body={"text":text,"duration_seconds":max(0.5,dur),"prompt_influence":0.45}
    req=urllib.request.Request("https://api.elevenlabs.io/v1/sound-generation",data=json.dumps(body).encode(),headers={"xi-api-key":key,"Content-Type":"application/json"})
    try:
        open(name+".mp3","wb").write(urllib.request.urlopen(req,timeout=120).read()); print(name,"ok",flush=True)
    except urllib.error.HTTPError as e:
        print(name,"HTTP",e.code,e.read()[:300].decode(errors="ignore")); sys.exit(1)
