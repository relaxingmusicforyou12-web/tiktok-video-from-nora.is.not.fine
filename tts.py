import json,base64,subprocess,sys,os
V={"J":"cgSgspJ2msm6clMCkdW9","T":"iP95p4xoKVk53GoZ742B"}
only=[int(x) for x in sys.argv[1:]]
for i,(w,t,_) in enumerate(json.load(open("lines.json"))):
    if only and i not in only: continue
    b=json.dumps({"text":t,"model_id":"eleven_v3","voice_settings":{"stability":0.5},"seed":7})
    r=subprocess.run(["curl","-s","-m","90",f"https://api.elevenlabs.io/v1/text-to-speech/{V[w]}/with-timestamps?output_format=mp3_44100_128","-H","Content-Type: application/json","--data-binary",b],capture_output=True,text=True).stdout
    try:d=json.loads(r)
    except Exception: print(i,r[:300]);break
    if "audio_base64" not in d: print(i,r[:400]);break
    open(f"vo/{i:02d}.mp3","wb").write(base64.b64decode(d["audio_base64"]))
    json.dump(d.get("alignment"),open(f"vo/{i:02d}.json","w"))
    a=d["alignment"];print(i,t,a["character_end_times_seconds"][-1])
