import json,subprocess,re
from pocketsphinx import Decoder
T=json.load(open("src/timeline.json"));pcm=subprocess.run("ffmpeg -v error -i vo/voice.wav -f s16le -ac 1 -ar 16000 -",shell=True,capture_output=True).stdout
A={}
for l in T["lines"]:
    a=max(0,l["s"]-.1);b=l["e"]+.05;x=pcm[int(a*16000)*2:int(b*16000)*2]
    def run(text):
        d=Decoder(samprate=16000,lm=None if text else Decoder.get_config if 0 else None) if text else Decoder(samprate=16000)
        if text:d.set_align_text(text)
        d.start_utt();d.process_raw(x,full_utt=True);d.end_utt();return d
    W=[re.sub(r"[^a-z']","",w[0].lower()) for w in l["words"]]
    try:
        d=run(" ".join(W));s=[(re.sub(r"\(\d\)","",g.word),round(a+g.start_frame/100,2),round(a+g.end_frame/100,2)) for g in d.seg() if g.word[0] not in "<["]
    except Exception as e:s=str(e)
    h=run(None).hyp();print(l["i"],"| heard:",h and h.hypstr)
    if isinstance(s,list) and len(s)==len(W):
        A[l["i"]]=[[p[1],p[2]] for p in s];print("   ",[(w,o[1],p[1]) for w,o,p in zip(W,l["words"],s)])
    else:print("   FAIL",s)
json.dump(A,open("vo/align.json","w"))
