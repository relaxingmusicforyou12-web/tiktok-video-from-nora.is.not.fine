import json,subprocess,numpy as np,re
SR=44100
L=json.load(open("lines.json"));out=[];t=0.0;tl=[]
for i,(w,txt,gap) in enumerate(L):
    x=np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",f"vo/{i:02d}.mp3","-f","f32le","-ac","1","-ar",str(SR),"-"],capture_output=True).stdout,np.float32)
    h=441;e=np.array([np.sqrt((x[k:k+h]**2).mean()) for k in range(0,len(x)-h,h)])
    on=np.where(e>max(e.max()*0.04,0.004))[0];a=max(0,on[0]*h-900);b=min(len(x),on[-1]*h+4000)
    A=json.load(open(f"vo/{i:02d}.json"));ch=A["characters"];s=A["character_start_times_seconds"];en=A["character_end_times_seconds"]
    words=[];cur="";br=0
    for c,p,q in zip(ch,s,en):
        if c=="[":br=1
        if not br and not c.isspace():
            if not cur:p0=p
            cur+=c;q0=q
        if (c.isspace() and not br) and cur: words.append([cur,p0,q0]);cur=""
        if c=="]":br=0
    if cur:words.append([cur,p0,q0])
    y=x[a:b].copy();n=300;y[:n]*=np.linspace(0,1,n);y[-2000:]*=np.linspace(1,0,2000)
    r=np.sqrt((y[np.abs(y)>.02]**2).mean());y*=0.13/r
    t+=gap;off=a/SR
    env=[float(np.sqrt((y[k:k+1470]**2).mean())) for k in range(0,len(y),1470)]
    tl.append(dict(i=i,w=w,s=round(t,3),e=round(t+len(y)/SR,3),words=[[q[0],round(max(t,t+q[1]-off),3),round(min(t+len(y)/SR,t+q[2]-off),3)] for q in words],env=[round(v,3) for v in env]))
    out.append((t,y));t+=len(y)/SR
D=t+2.5
m=np.zeros(int(D*SR),np.float32)
for s,y in out:
    k=int(s*SR);m[k:k+len(y)]+=y
np.clip(m,-1,1).astype(np.float32).tofile("vo/voice.f32")
subprocess.run(["ffmpeg","-v","error","-y","-f","f32le","-ar",str(SR),"-ac","1","-i","vo/voice.f32","vo/voice.wav"])
json.dump(dict(dur=D,lines=tl),open("src/timeline.json","w"))
print("dur",D)
for l in tl:print(l["i"],l["w"],l["s"],l["e"]," ".join(f"{a}@{b}" for a,b,c in l["words"]))
