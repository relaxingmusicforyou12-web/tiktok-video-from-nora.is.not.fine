# episode 9: soundtrack made from scratch, timed from the same shot plan as the picture (plan9.json)
import json,numpy as np,subprocess,sys
from numpy.fft import rfft,irfft,rfftfreq
EP="ep9_ro";SR=44100;T=json.load(open(f"eps/{EP}/timeline.json"));L=T["lines"];C=json.load(open(f"eps/{EP}/shots.json"));P=C;C=P["C"];n=int(T["dur"]*SR)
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

FL,CA,BE,D=P["flip"],P["calm"],P["bell"],T["dur"]
def bells(t,g):put(t,nrm(band(nz(.09),5500,12000)*np.exp(-tm(.09)*45)),g,mu)
def ding(t,m,g,d=1.1):q=tm(d);put(t,sum(np.sin(2*np.pi*hz(m)*k*q)*a*np.exp(-q*b) for k,a,b in((1,1,3),(2.76,.4,6),(5.4,.2,10)))*np.minimum(1,q/.002),g)
def clink(t,g=.12):ding(t,99,g*.5,.4);ding(t+.03,104,g*.3,.3)
def crash(t,g=.3):
    x=band(nz(.7),1500,11000)*np.exp(-tm(.7)*8)
    for _ in range(9):
        k=int(R.uniform(0,.4)*SR);q=tm(.2);x[k:k+len(q)]+=np.sin(2*np.pi*R.uniform(2200,6500)*q)*np.exp(-q*28)*1.2
    put(t,nrm(x),g)
def guitar(t,m,d,g):q=tm(d);x=sum(np.sin(2*np.pi*hz(m+o)*k*q+k)/k for o in(0,7,12) for k in range(1,9));x=band(np.tanh(x*3.2),110,3600);put(t,nrm(x)*np.minimum(1,q/.005)*np.minimum(1,(d-q)/.03),g,mu)
def kick(t,g=.4):q=tm(.22);put(t,np.sin(2*np.pi*np.cumsum(50+130*np.exp(-q*38))/SR)*np.exp(-q*15),g,mu)
def snare(t,g=.16):put(t,nrm(band(nz(.16),700,8000)*np.exp(-tm(.16)*22)),g,mu)
for i,c in enumerate(C):
    if i and c["set"]!=C[i-1]["set"]:whoosh(c["t"],.075,.32)
    elif i:whoosh(c["t"],.02,.16)
# Jingle Bells (1857, public domain) plucked on strings; it speeds up as her nerves go
J=[(4,1),(4,1),(4,2),(4,1),(4,1),(4,2),(4,1),(7,1),(0,1.5),(2,.5),(4,4),(5,1),(5,1),(5,1.5),(5,.5),(5,1),(4,1),(4,1),(4,.5),(4,.5),(4,1),(2,1),(2,1),(4,1),(2,2),(7,2)]
t=.05;k=0;up=0;silent=[(L[14]["s"]-.15,L[15]["s"]-.1),(L[16]["s"]-.15,L[17]["s"]-.1),(L[19]["s"]-.1,L[21]["s"]-.1),(L[22]["s"]-1.2,L[22]["s"]-.4),(BE-.05,99)]
while t<BE:
    pr=min(1,t/L[19]["s"]) if t<FL else .75;b=.40-.15*pr;n0,u=J[k%len(J)];tr=60+(0 if t<L[13]["s"] else 1 if t<L[17]["s"] else 2)
    if not any(a<=t<z for a,z in silent):
        pluck(t,tr+12+n0,.042,.4);pluck(t,tr+n0,.02,.4)
    s0=t
    while s0<t+u*b-1e-6:
        if not any(a<=s0<z for a,z in silent):
            bells(s0,.010);pluck(s0,tr-12+(0 if up%2==0 else 7),.045,.4) if abs((s0-t)/b-round((s0-t)/b))<1e-3 else None;up+=1
        s0+=b
    t+=u*b;k+=1
# dings when the meter jumps, higher and nastier each time
for i,(a,v2) in enumerate(P["N"][1:]):
    if v2>100 or v2==100 and i>11:boom(a,.3);sweep(a,300,1300,.3,.1)
    elif v2<=100:[pluck(a+.05*j,64+i*1.5+j*4,.05,.25,fx) for j in range(2)]
q=W(4,7);[sweep(q+.35+j*.3,620+90*j,430,.24,.05) for j in range(2)]                                        # the cat
boom(L[2]["s"]-.15,.22);boom(L[8]["words"][3][1]-.05,.25);boom(W(12,2)-.05,.25);clink(W(14,3),.2);boom(L[14]["s"]-.1,.22)
# the kettle before the blast
q=tm(L[19]["e"]-L[19]["s"]+.1);f=700+1500*(q/q[-1])**2;put(L[19]["s"],(np.sin(2*np.pi*np.cumsum(f)/SR)+.25*nrm(band(nz(len(q)/SR+.01)[:len(q)],2500,7000)))*(q/q[-1])**1.5,.13)
boom(FL,.6);crash(FL+.05,.32);q=tm(1.5);f0=470+70*np.sin(np.pi*q/1.5)+14*np.sin(2*np.pi*6*q);x=sum(np.sin(2*np.pi*np.cumsum(f0)/SR*k)*np.exp(-((f0*k-1050)/600)**2)+.5*np.sin(2*np.pi*np.cumsum(f0)/SR*k)*np.exp(-((f0*k-2900)/700)**2) for k in range(1,9))
put(FL+.05,nrm(np.tanh(1.6*x))*np.minimum(1,q/.05)*np.minimum(1,(1.5-q)/.3),.2)                               # her scream
b=.155;t=FL+.02;k=0
while t<CA-.1:
    n0,u=J[k%len(J)];guitar(t,40+n0-4,min(u*b*.95,CA-t),.13);k+=1;t+=u*b
t=FL;k=0
while t<CA-.05:kick(t,.3);(snare(t) if k%4==2 else None);t+=b/2;k+=1
for j,a in enumerate((.75,1.25,1.7,2.1)):
    if FL+a<CA:crash(FL+a,.12)
whoosh(CA,.25,.3);ding(CA+.02,96,.10,1.2);[clink(L[20]["s"]-.1+x,.05) for x in(.9,)]
s=next(c["t"] for c in C if c["who"].get("F")=="slide");put(s+.15,nrm(band(nz(.55),900,5000)*np.hanning(int(.55*SR))),.1);clink(s+.7,.14)                    # the glass slides over
ding(BE,76,.22,1.2);ding(BE+.36,72,.22,1.5)                                                                    # doorbell
bo=L[23]["e"]+.32
for j in range(9):
    a=bo+.1+j*.26
    if a<D-.3:sweep(a,230+18*j,420+22*j,.11,.12)                                                                # glug glug
boom(bo,.4);[pluck(bo+x,m0,.06,.8,fx) for x,m0 in((.9,72),(1.1,72),(1.3,72),(1.7,68))]
act=np.convolve(np.abs(v),np.ones(8820)/8820,"same");m=v+fx*(1-.72*np.minimum(1,act/.03));m+=mu*(1-.45*np.minimum(1,act/.05))
m[-int(.15*SR):]*=np.linspace(1,0,int(.15*SR))
rms=lambda x:round(float(20*np.log10(np.sqrt((x**2).mean())+1e-9)),1);print("voice",rms(v),"music",rms(mu),"fx",rms(fx),"peak",round(float(abs(m).max()),2));m.astype(np.float32).tofile(f"eps/{EP}/mix.f32")
subprocess.run(f'ffmpeg -v error -y -f f32le -ar 44100 -ac 1 -i eps/{EP}/mix.f32 -af loudnorm=I=-14:TP=-1.5:LRA=11,alimiter=limit=0.85 -ar 48000 -ac 2 out/{EP}_mix.wav',shell=True,check=True)
