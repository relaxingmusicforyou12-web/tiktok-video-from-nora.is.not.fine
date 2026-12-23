# episode 8: soundtrack made from scratch, timed from the same shot plan as the picture (plan8.json)
import json,numpy as np,subprocess,sys
from numpy.fft import rfft,irfft,rfftfreq
EP="ep8_ro";SR=44100;T=json.load(open(f"eps/{EP}/timeline.json"));L=T["lines"];C=json.load(open(f"eps/{EP}/shots.json"));n=int(T["dur"]*SR)
v=np.fromfile(f"eps/{EP}/voice.f32",np.float32)[:n];v=np.pad(v,(0,n-len(v))).astype(float);R=np.random.default_rng(5);fx=np.zeros(n);mu=np.zeros(n)
def band(x,a,b):
    F=rfft(x);f=rfftfreq(len(x),1/SR);return irfft(F/(1+(a/np.maximum(f,1))**4)/(1+(f/b)**4),len(x))
def put(t,x,g,to=None):
    to=fx if to is None else to;k=max(0,int(t*SR));m=min(len(x),n-k)
    if m>0:to[k:k+m]+=x[:m]*g
nz=lambda d:R.standard_normal(int(d*SR));tm=lambda d:np.arange(int(d*SR))/SR;nrm=lambda x:x/np.abs(x).max();hz=lambda m:440*2**((m-69)/12)
def pluck(t,m,g=.05,d=.45,to=None):q=tm(d);put(t,sum(np.sin(2*np.pi*hz(m)*k*q)*np.exp(-q*(8+6*k))/k**1.3 for k in range(1,6))*np.minimum(1,q/.003),g,mu if to is None else to)
def sweep(t,a,b,d,g):q=tm(d);f=a*(b/a)**(q/d);put(t,np.sin(2*np.pi*np.cumsum(f)/SR)*np.sin(np.pi*q/d)**.6,g)
def whoosh(t,g=.05,d=.26):put(t-d/2,nrm(band(nz(d),500,3500)*np.hanning(int(d*SR))),g)
def boom(t,g=.35):q=tm(.9);put(t,np.sin(2*np.pi*np.cumsum(95*(.42**(q/.9)))/SR)*np.exp(-q*4.5)*np.minimum(1,q/.004),g);put(t,nrm(band(nz(.2),80,900)*np.exp(-tm(.2)*25)),g*.4)
def knock(t,g=.4):q=tm(.28);put(t,nrm(np.sin(2*np.pi*210*q)*np.exp(-q*26)+.7*np.sin(2*np.pi*470*q)*np.exp(-q*40)+.5*band(nz(.28),900,5000)*np.exp(-q*70)),g)
def pad(a,b,ms,g,trem=0):
    q=tm(max(.2,b-a));e=np.minimum(1,np.minimum(q,q[::-1])/.25);put(a,sum(np.sin(2*np.pi*hz(m)*q+.6*np.sin(2*np.pi*.7*q+m))+.3*np.sin(4*np.pi*hz(m)*q) for m in ms)*e*(1+trem*np.sin(2*np.pi*9*q))/len(ms),g,mu)
W=lambda i,k:L[i]["words"][k][1]
fx+=band(R.standard_normal(n),60,300)*.004
# cuts: a light whoosh into every new place, a tick on the rest
for i,c in enumerate(C):
    if i and c["set"]!=C[i-1]["set"]:whoosh(c["t"],.075,.32)
    elif i:whoosh(c["t"],.022,.16)
    if c.get("card"):pluck(W({"DA":6,"NU":7}[c["card"]],2)-.02,84 if c["card"]=="DA" else 60,.09,.6,fx);whoosh(c["t"]+.05,.06)
# sneaky pizzicato while she builds the case, silent for the punchlines
bt=.30;walk=[45,None,52,None,48,None,52,51,45,None,52,None,50,49,48,47];stops=[(W(17,0)-.12,L[18]["e"]+.1),(L[19]["s"]-.1,L[19]["e"]+.2),(L[21]["s"]+.4,L[23]["s"])];sets=lambda t:next(c["set"] for c in C[::-1] if c["t"]<=t+1e-3)
t=L[2]["s"];k=0
while t<L[23]["e"]:
    if not any(a<=t<b for a,b in stops) and sets(t) in("bed","board","night"):
        m=walk[k%16]
        if m:pluck(t,m,.05);pluck(t,m+12,.018)
        if k%8 in(2,6):pluck(t,69 if k%16<8 else 68,.015);pluck(t,72,.015)
    t+=bt;k+=1
for i,c in enumerate(C):
    b=C[i+1]["t"] if i+1<len(C) else T["dur"]
    if c["set"]=="space":pad(c["t"],b,(60,64,67,71,74),.075);[pluck(c["t"]+.1+j*.13,x,.03) for j,x in enumerate((84,88,91,95,98,96)) if c["t"]+.1+j*.13<b]
    if c["set"]=="dark":pad(c["t"],b,(57,60,64),.075);[pluck(c["t"]+.2+j*.45,x,.035,.9) for j,x in enumerate((76,74,72,69)) if c["t"]+.2+j*.45<b]
    if c["set"]=="court":pad(c["t"],b,(38,45,50,53),.09)
    if c.get("gavel") is not None:
        for q in((0,.2,.4) if i and C[i-1]["set"]!="court" else (0,)):knock(c["t"]+c["gavel"]+.08+q,.42)
    if c.get("names"):pad(c["t"],b,(64,65,70,71),.05,.9)
sweep(W(7,3),260,1250,W(7,6)-W(7,3)-.15,.09)                                    # the nose
p0=next(c["t"] for c in C if c.get("names"));t=p0;g=.26                            # heartbeat speeding up
while t<L[17]["s"]-.1:boom(t,.16);boom(t+.13,.1);t+=g+.15;g*=.9
for a in(L[0]["words"][11][1]-.05,L[1]["s"]-.12):sweep(a,190,90,.16,.12)           # gulp
q=tm(.34);put(L[17]["e"]+.02,nrm(band(nz(.34),500,5000)*np.abs(np.sin(2*np.pi*(5*q-6*q*q)))**.5*np.exp(-q*4)),.22);boom(L[18]["s"]-.1,.4)
boom(W(19,1)-.03,.45);boom(W(19,4)-.03,.5);boom(W(13,3)-.05,.25)
off=next(c["t"]+c["off"] for c in C if c.get("off") is not None);put(off,nrm(band(nz(.03),1500,7000)*np.exp(-tm(.03)*160)),.35);put(off+.07,nrm(band(nz(.03),900,4000)*np.exp(-tm(.03)*160)),.2)
put(next(c["t"] for c in C if c["set"]=="night")+.05,nrm(band(nz(.6),200,2500)*np.hanning(int(.6*SR))),.1)                # sheets
def crickets(a,b):
    t=a
    while t<b:
        for j in range(3):put(t+j*.055,np.sin(2*np.pi*4400*tm(.038))*np.hanning(int(.038*SR)),.022)
        t+=.62
crickets(off+.4,L[23]["s"]+1);vz=C[-1]["t"]+C[-1]["visitor"];crickets(C[-1]["t"],vz)
for x,g in((57,.09),(63,.09),(69,.08),(75,.07)):q=tm(1.5);put(vz,sum(np.sin(2*np.pi*hz(x)*h*q*(1+.0015*np.sin(2*np.pi*6*q)))/h for h in(1,2,3))*np.exp(-q*1.9)*np.minimum(1,q/.01),g)   # sting: she waves
boom(vz,.4);[pluck(vz+.55+j*.16,x,.05,.5,fx) for j,x in enumerate((88,84))]
m=v+fx;act=np.convolve(np.abs(v),np.ones(4410)/4410,"same");m+=mu*(1-.45*np.minimum(1,act/.05));m[-int(.15*SR):]*=np.linspace(1,0,int(.15*SR))
rms=lambda x:round(float(20*np.log10(np.sqrt((x**2).mean())+1e-9)),1);print("voice",rms(v),"music",rms(mu),"fx",rms(fx),"peak",round(float(abs(m).max()),2));m.astype(np.float32).tofile(f"eps/{EP}/mix.f32")
subprocess.run(f'ffmpeg -v error -y -f f32le -ar 44100 -ac 1 -i eps/{EP}/mix.f32 -af loudnorm=I=-14:TP=-1.5:LRA=11,alimiter=limit=0.85 -ar 48000 -ac 2 out/{EP}_mix.wav',shell=True,check=True)
