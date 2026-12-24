# native Romanian voices (Microsoft ro-RO Emil and Alina); needs `pip install edge-tts`. Usage: tts_ro.py ep8_ro [line ...]
import asyncio,json,os,re,ssl,sys
import edge_tts,edge_tts.communicate as ec
if os.path.exists("/root/.ccr/ca-bundle.crt"):ec._SSL_CTX=ssl.create_default_context(cafile="/root/.ccr/ca-bundle.crt")
ep=sys.argv[1];L=json.load(open(f"eps/{ep}/lines.json"));only=[int(x) for x in sys.argv[2:]] or range(len(L));PX=os.environ.get("HTTPS_PROXY")
V={"V":("ro-RO-EmilNeural",10,-14),"H":("ro-RO-EmilNeural",10,22),"S":("ro-RO-AlinaNeural",8,6),
   "N":("ro-RO-AlinaNeural",8,2),"M":("ro-RO-AlinaNeural",8,10),"G":("ro-RO-AlinaNeural",0,-34),"T":("ro-RO-EmilNeural",10,22),"F":("ro-RO-EmilNeural",-6,-28)}      # voice, rate %, pitch Hz
D=json.load(open(f"eps/{ep}/delivery.json")) if os.path.exists(f"eps/{ep}/delivery.json") else {}       # per line: extra rate, extra pitch
async def go(i,sem):
    w,t=L[i][:2];txt=re.sub(r"\[.*?\]\s*","",t);n,r,p=V[w];dr,dp=D.get(str(i),(0,0));say="".join(c for c in txt)
    say=re.sub(r"\b[A-ZĂÂÎȘȚ]{2,}\b",lambda m:m[0].lower() if m[0]!="SARAH" else "Sarah",say).replace("Sarah","Sara")
    async with sem:
        for k in range(4):
            try:
                a=b"";W=[]
                async for c in edge_tts.Communicate(say,n,rate=f"{r+dr:+d}%",pitch=f"{p+dp:+d}Hz",boundary="WordBoundary",proxy=PX).stream():
                    if c["type"]=="audio":a+=c["data"]
                    elif c["type"]=="WordBoundary":W.append((c["text"],c["offset"]/1e7,c["duration"]/1e7))
                break
            except Exception as e:
                if k==3:print(i,"ERR",repr(e)[:300]);return
                await asyncio.sleep(2)
    # word times -> one time per character of the script line (what mix2.py reads)
    low=say.lower();sp=[];q=0
    for x,o,d in W:
        j=low.find(x.lower(),q)
        if j>=0:sp.append((j,j+len(x),o,o+d));q=j+len(x)
    st,en=[],[];last=sp[0][2] if sp else 0
    for j in range(len(say)):
        h=next((s for s in sp if s[0]<=j<s[1]),None)
        if h:u=(h[3]-h[2])/(h[1]-h[0]);st.append(h[2]+(j-h[0])*u);last=h[2]+(j-h[0]+1)*u
        else:st.append(last)
        en.append(last)
    toks=lambda s:[(m.start(),m.end()) for m in re.finditer(r"\S+",s)];A,B=toks(txt),toks(say);cs=list(txt);s2=[0]*len(cs);e2=[0]*len(cs);assert len(A)==len(B)
    for (a0,a1),(b0,b1) in zip(A,B):
        t0,t1=st[b0],max(en[b0:b1])
        for j in range(a0,a1):s2[j]=t0+(t1-t0)*(j-a0)/(a1-a0);e2[j]=t0+(t1-t0)*(j-a0+1)/(a1-a0)
    open(f"eps/{ep}/vo/{i:02d}.mp3","wb").write(a);json.dump(dict(characters=cs,character_start_times_seconds=s2,character_end_times_seconds=e2),open(f"eps/{ep}/vo/{i:02d}.json","w"));print(i,w,say,round(max(e2),2),f"{len(sp)}/{len(W)} words")
async def main():
    sem=asyncio.Semaphore(3);await asyncio.gather(*(go(i,sem) for i in only))
asyncio.run(main())
