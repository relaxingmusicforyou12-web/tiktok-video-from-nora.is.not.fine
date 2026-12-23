# builds voice track + word timings (forced alignment), stretched by its pauses to 30 s (or natural length with "auto")
import json,subprocess,re,sys,numpy as np
SR=44100;DUR=30.0;TAIL=float(sys.argv[2]) if len(sys.argv)>2 else 1.6;ep=sys.argv[1];L=json.load(open(f"eps/{ep}/lines.json"));C=[];M=[]
RO=ep.endswith('_ro')   # Romanian: word timings come from the TTS alignment, pocketsphinx only knows English
if not RO:from pocketsphinx import Decoder
def squeeze(y,keep=.16):   # shorten dead air inside a line, crossfaded
    h=441;e=np.array([np.sqrt((y[k:k+h]**2).mean()) for k in range(0,len(y)-h,h)]);q=e<e.max()*.045;out=y[:0];ix=np.arange(len(y));src=ix[:0];i=a=0
    while i<len(q):
        j=i
        while j<len(q) and q[j]:j+=1
        if (j-i)*h>keep*SR*1.3 and i>0 and j<len(q):
            m1=i*h+int(keep*SR/2);m2=j*h-int(keep*SR/2);p=y[a:m1+200].copy();w=np.linspace(0,1,200);p[-200:]=p[-200:]*(1-w)+y[m2-200:m2]*w;out=np.concatenate([out,p]);src=np.concatenate([src,ix[a:m1+200]]);a=m2
        i=max(j,i+1)
    return np.concatenate([out,y[a:]]),np.concatenate([src,ix[a:]])
TEMPO=next((a[5:] for a in sys.argv if a.startswith("tempo")),"1")   # e.g. tempo1.06
for i,l in enumerate(L):
    x=np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",f"eps/{ep}/vo/{i:02d}.mp3","-af","atempo="+TEMPO,"-f","f32le","-ac","1","-ar",str(SR),"-"],capture_output=True).stdout,np.float32)
    h=441;e=np.array([np.sqrt((x[k:k+h]**2).mean()) for k in range(0,len(x)-h,h)]);on=np.where(e>max(e.max()*.05,.004))[0];y=x[max(0,on[0]*h-700):on[-1]*h+3000].copy()
    y,src=squeeze(y);M.append((src+max(0,on[0]*h-700))/SR*float(TEMPO))   # seconds in the original take for each kept sample
    y[:300]*=np.linspace(0,1,300);y[-2000:]*=np.linspace(1,0,2000);y*=(.15 if l[0]=="J" else .125)/np.sqrt((y[np.abs(y)>.02]**2).mean());C.append(np.tanh(y*1.1)/1.1)
sp=sum(map(len,C))/SR;g=sum(l[2] for l in L[1:])
if "auto" in sys.argv:DUR=round((L[0][2]+sp+g+TAIL)*30)/30   # natural pauses, any length
k=(DUR-TAIL-L[0][2]-sp)/g;print(ep,"speech",round(sp,2),"gap scale",round(k,2))
t=0;m=np.zeros(int(DUR*SR),np.float32);tl=[]
for i,(l,y) in enumerate(zip(L,C)):
    t+=l[2]*(k if i else 1);a=int(t*SR);n=len(y);m[a:a+n]+=y[:len(m)-a]
    W=re.sub(r"\[.*?\]","",l[1]).split();N=[re.sub(r"[^a-z']","",w.lower()) for w in W]
    pcm=(np.interp(np.arange(0,n/SR+.2,1/16000),np.arange(n)/SR+.1,y,0,0)*30000).astype(np.int16).tobytes()
    def dec(txt):
        d=Decoder(samprate=16000,lm=None) if txt else Decoder(samprate=16000)
        if txt:d.set_align_text(txt)
        d.start_utt();d.process_raw(pcm,full_utt=True);d.end_utt();return [(q.word,q.start_frame,q.end_frame) for q in d.seg()] if txt else (d.hyp().hypstr if d.hyp() else '')
    if RO:
        A=json.load(open(f"eps/{ep}/vo/{i:02d}.json"));tx="".join(A["characters"]);b=[*A["character_start_times_seconds"]];z=[*A["character_end_times_seconds"]]
        o=re.sub(r"\[.*?\]",lambda q:" "*len(q[0]),tx);R=[(q.start(),q.end()-1) for q in re.finditer(r"\S+",o)];assert len(R)==len(W)
        f=lambda s:t+min(np.searchsorted(M[i],s),n-1)/SR
        S=[[f(b[u]),f(z[v])] for u,v in R];S[0][0]=t;p=-1;words=[]
    else:
     try:
        S=[[t-.1+q[1]/100,t-.1+q[2]/100] for q in dec(" ".join(N)) if q[0][0] not in "<["];assert len(S)==len(N);how="align"
     except Exception as ex:
        A=json.load(open(f"eps/{ep}/vo/{i:02d}.json"));how="split:"+repr(ex)[:90];S=[[t+n/SR*q/len(N),t+n/SR*(q+1)/len(N)] for q in range(len(N))]
    how,h=('tts','') if RO else (how,dec(None));S[0][0]=t;p=-1;words=[]
    for w,s in zip(W,S):s0=max(s[0],p+.07);words.append([w,round(s0,3),round(max(s[1],s0+.08),3)]);p=s0
    env=[round(float(np.sqrt((y[q:q+1470]**2).mean())),3) for q in range(0,n,1470)]
    tl.append(dict(**({"cue":l[3]} if len(l)>3 else {}),i=i,w=l[0],s=round(t,3),e=round(t+n/SR,3),words=words,env=env));print(i,l[0],round(t,2),round(t+n/SR,2),how,"| heard:",h,"|"," ".join(f"{q[0]}@{q[1]}" for q in words));t+=n/SR
m.tofile(f"eps/{ep}/voice.f32");json.dump(dict(dur=DUR,lines=tl),open(f"eps/{ep}/timeline.json","w"))
