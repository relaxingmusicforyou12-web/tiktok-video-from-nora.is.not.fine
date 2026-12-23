import json,base64,subprocess,sys
from concurrent.futures import ThreadPoolExecutor
V={"J":"cgSgspJ2msm6clMCkdW9","T":"iP95p4xoKVk53GoZ742B","N":"cgSgspJ2msm6clMCkdW9","B":"nPczCjzI2devNBz1zQrb","X":"iP95p4xoKVk53GoZ742B","Y":"cgSgspJ2msm6clMCkdW9"};ep=sys.argv[1];only=[int(x) for x in sys.argv[2:]];L=json.load(open(f"eps/{ep}/lines.json"))
def go(i):
    w,t,_=L[i][:3];b=json.dumps({"text":t,"model_id":"eleven_v3","voice_settings":{"stability":0.0 if w=="J" else 0.5},"seed":11})
    r=subprocess.run(["curl","-s","-m","80",f"https://api.elevenlabs.io/v1/text-to-speech/{V[w]}/with-timestamps?output_format=mp3_44100_128","-H","Content-Type: application/json","--data-binary",b],capture_output=True,text=True).stdout
    try:d=json.loads(r);d["audio_base64"];open(f"eps/{ep}/vo/{i:02d}.mp3","wb").write(base64.b64decode(d["audio_base64"]));json.dump(d["alignment"],open(f"eps/{ep}/vo/{i:02d}.json","w"));return i,t,d["alignment"]["character_end_times_seconds"][-1]
    except Exception:return i,"ERR",r[:300]
with ThreadPoolExecutor(2) as p:
    for q in p.map(go,only or range(len(L))):print(ep,*q)
