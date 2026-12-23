import sys
EP=sys.argv[1];BASE=EP.split('_')[0];import json,numpy as np,subprocess
from numpy.fft import rfft,irfft,rfftfreq
SR=44100;T=json.load(open("eps/"+EP+"/timeline.json"));n=int(T["dur"]*SR);v=np.fromfile("eps/"+EP+"/voice.f32",np.float32)[:n];v=np.pad(v,(0,n-len(v)))
R=np.random.default_rng(3);fx=np.zeros(n);tt=np.arange(n)/SR
def band(x,a,b):
    F=rfft(x);f=rfftfreq(len(x),1/SR);F*=1/(1+(a/np.maximum(f,1))**4)/(1+(f/b)**4);return irfft(F,len(x))
def put(t,x,g):
    k=int(t*SR);m=min(len(x),n-k)
    if m>0:fx[k:k+m]+=x[:m]*g
nz=lambda d:R.standard_normal(int(d*SR))
env=lambda d,a,r:np.minimum(1,np.arange(int(d*SR))/SR/a)*np.exp(-np.arange(int(d*SR))/SR/r)
nrm=lambda x:x/np.abs(x).max()
fx+=band(R.standard_normal(n),60,350)*.006                       # room tone
def seg(a,b,x,g):
    i,j=int(a*SR),int(b*SR);j=min(j,n,i+len(x));w=np.minimum(1,np.minimum(np.arange(j-i),np.arange(j-i)[::-1])/(.06*SR));fx[i:j]+=nrm(x[:j-i])*w*g
wind=lambda d:band(nz(d),250,900)*(1+.6*np.sin(np.arange(int(d*SR))/SR*3))
hum=lambda d:sum(np.sin(2*np.pi*f*np.arange(int(d*SR))/SR)/k for k,f in enumerate([60,120,180,240],1))
def tick(t,f,g):put(t,nrm(np.sin(2*np.pi*f*np.arange(int(.05*SR))/SR)*env(.05,.0005,.008)+.3*band(nz(.05),2000,6000)*env(.05,.0005,.004)),g)
D=json.load(open("eps/"+EP+"/cuts.json"));Q=D["cuts"]+[[T["dur"],"",False]]
def pluck(t,m,g=.05):
    f=440*2**((m-69)/12);q=np.arange(int(.5*SR))/SR;put(t,sum(np.sin(2*np.pi*f*k*q)*np.exp(-q*(9+5*k))/k**1.4 for k in range(1,6))*np.minimum(1,q/.003),g)
def sweep(t,a,b,d,g):
    q=np.arange(int(d*SR))/SR;f=a*(b/a)**(q/d);put(t,np.sin(2*np.pi*np.cumsum(f)/SR)*np.sin(np.pi*q/d)**.6,g)
def whoosh(t,g):x=nrm(band(nz(.3),500,3000)*np.hanning(int(.3*SR)));put(max(0,t-.15),x,g)
for (a,s_,z),(b,_,_) in zip(Q,Q[1:]):
    if z:sweep(a,130,52,.35,.17)
    if s_=="K":
        seg(a,b,hum(b-a+.1),.035);whoosh(a,.06);whoosh(b,.05)
        for t in(a+.1,a+.55,a+.95):
            f0=R.uniform(1900,2700);q=np.arange(int(.35*SR))/SR;put(t,sum(np.sin(2*np.pi*f0*k*q)*np.exp(-q*(14+8*k))/k for k in(1,1.52,2.31)),.025)
    if s_=="I":
        seg(a,b,wind(b-a+.1),.05);whoosh(a,.05);whoosh(b,.05);sweep(a+.25,280,900,.28,.09)
        for k in(0,1):sweep(a+.82+k*.55,520,300,.2,.06);sweep(a+1.05+k*.55,300,560,.2,.06)
        for i,m in enumerate([60,64,67,72,67,72,76]):pluck(a+.2+i*.23,m,.05)
for e in D["eats"]:
    put(e+.05,nrm(band(nz(.18),1500,6000)*env(.18,.02,.05)),.035)
    for k in range(4):put(e+.66+k*.26,nrm(band(nz(.09)*(R.random(int(.09*SR))>.93),700,5000)*env(.09,.003,.03)),.045-.006*k)
if BASE=="ep7":                                       # the couch
    for l in T["lines"]:
        if l["i"] in(4,6,8,10):seg(l["s"],min(l["e"]+.4,T["dur"]-.1),band(nz(l["e"]-l["s"]+.6),3500,9000),.022)
    def toot(t,d,f0,f1,g,wob,seed):
        r=np.random.default_rng(seed);k=int(d*SR);q=np.arange(k)/SR;u=q/d
        j=np.interp(q,np.linspace(0,d,int(d*28)+4),r.uniform(1-wob,1+wob,int(d*28)+4));ph=np.cumsum((f0+(f1-f0)*u)*j)/SR
        x=np.exp(-((ph%1)*5.5))*(1-np.exp(-(ph%1)*60))-.17+.10*r.standard_normal(k)*((ph%1)<.35)      # lip-flap pulses
        fl=np.interp(q,np.linspace(0,d,int(d*17)+4),r.uniform(.45,1,int(d*17)+4));e=np.minimum(1,q/.012)*np.minimum(1,(d-q)/.05)
        put(t,nrm(band(x*fl*e,90,1500)+.35*band(x*fl*e,1500,3800)),g)
    (a,da,_),(b,db,_),(c,dc,_)=D["gas"];toot(a,da,210,330,.5,.05,4);toot(b,db,150,95,.62,.13,8);toot(c,dc,95,62,.62,.16,12);sweep(c,75,34,1.1,.35)
    seg(c+.3,c+2.2,wind(2),.09)
    p=c+.55;put(p,nrm(band(nz(.1),900,4500)*env(.1,.002,.02)),.12);sweep(p+.5,900,260,.45,.05);put(p+1.35,nrm(band(nz(.35),120,3500)*env(.35,.002,.06)),.3)   # print slips, falls, lands
elif BASE!="ep4":
    hot=[l for l in T["lines"] if l["w"]=="J"]                         # steam hiss under her shouting
    for l in hot[1:]:seg(l["s"],min(l["e"]+.5,T["dur"]-.1),band(nz(l["e"]-l["s"]+.7),3500,9000),.022)
    le=T["lines"][-1]["e"];st=Q[-2][0]                                 # last glare: kettle about to blow
    q=np.arange(int(((T["dur"]-.05)-st)*SR))/SR;f=900+1500*(q/q[-1])**1.5;seg(st,(T["dur"]-.05),band(nz(q[-1]+.05),3000,9000)[:len(q)],.05);put(st,np.sin(2*np.pi*np.cumsum(f)/SR+2*np.sin(2*np.pi*7*q))*(q/q[-1])**1.5,.05)
t=T["lines"][-2]["e"]+(.15 if BASE!="ep7" else 99)                                         # awkward clock
while t<T["lines"][-1]["s"]-.1:
    put(t,nrm(np.sin(2*np.pi*1900*np.arange(int(.05*SR))/SR)*env(.05,.0005,.008)),.05);t+=.4
if D["hit"]:
    h=D["hit"];whoosh(h-.08,.12);put(h,nrm(band(nz(.3),60,700)*env(.3,.003,.05)),.4);sweep(h,170,60,.2,.25)
    for i in range(34):put(h+.12+R.random()**.7*1.1,nrm(band(nz(.04),1200,5000)*env(.04,.001,.008)),.05*R.uniform(.4,1))
if BASE=="ep3":                                                     # bar: walking bass + brushes until the room goes quiet
    LN=T["lines"];stop=LN[12]["s"]-.38;bt=60/112;t=0;k=0;walk=[36,40,43,45,46,45,43,40,41,45,48,50,43,47,50,47]
    while t<stop-.05:
        f=440*2**((walk[k%16]+0-69)/12);d=min(bt*1.1,stop-t);q=np.arange(int(d*SR))/SR;put(t,sum(np.sin(2*np.pi*f*h*q)*np.exp(-q*(3+2.2*h))/h**1.1 for h in range(1,7))*np.minimum(1,q/.006)*np.minimum(1,(d-q)/.02),.05)
        put(t+(bt*.66 if k%2 else 0),nrm(band(nz(.12),4000,11000)*env(.12,.004,.035)),.016)
        if k%8 in(2,5):
            for c in((60,64,67,70) if k%16<8 else (60,65,69,72)):pluck(t+bt*.66,c,.012)
        t+=bt;k+=1
    seg(0,stop,band(nz(stop),180,900)*(1+.4*np.sin(np.arange(int(stop*SR))/SR*2.3)),.02)
    q=np.arange(int(.32*SR))/SR;put(stop,nrm(band(nz(.32),500,5000)*np.abs(np.sin(2*np.pi*(5*q-6*q*q)))**.5*np.exp(-q*5)),.16)   # record scratch
    whoosh(LN[2]["s"]-.4,.09);sweep(LN[14]["s"]+.35,900,240,.4,.07);put(LN[14]["s"]+1.25,nrm(band(nz(.08),200,1500)*env(.08,.002,.015)),.09)
LN=T["lines"]
def chord(t,ms,d,g):
    q=np.arange(int(d*SR))/SR
    for x in ms:put(t,np.sin(2*np.pi*440*2**((x-69)/12)*q+.8*np.sin(2*np.pi*5*q))*np.sin(np.pi*q/d)**.7,g)
def boom(t,g=.3):sweep(t,95,38,.7,g)
if BASE=="ep4":
    sweep(.36,210,330,.35,.03);put(.33,nrm(band(nz(.06),300,2500)*env(.06,.002,.012)),.12)          # door
    chord(.75,(60,64,67,72,76),2.6,.016)
    for i,x in enumerate((84,88,91,96,100)):pluck(1.0+i*.07,x,.02)
    for c in Q:
        if c[1]=="O":sweep(c[0],300,760,.16,.12);pluck(c[0]+.1,79,.05)
        if c[1]=="H":
            whoosh(c[0]+.1,.09)
            for k in(.4,.62):put(c[0]+k,nrm(np.sin(2*np.pi*155*np.arange(int(.14*SR))/SR)*np.hanning(int(.14*SR))),.12)
            pluck(c[0]+.4,88,.05);pluck(c[0]+.5,93,.05)
    w=LN[11]["words"][1];a,b=int((w[1]-.05)*SR),int(min(LN[11]["e"],w[2]+.12)*SR);v=v.copy();v[a+int(.1*SR):b]=0;d=(b-a)/SR-.1;q=np.arange(int(d*SR))/SR  # bleep
    put(w[1]+.05,np.sin(2*np.pi*1000*q)*np.minimum(1,np.minimum(q,d-q)/.006),.13);boom(LN[11]["s"]-.1)
    t=LN[2]["s"]
    for i,x in enumerate((60,59,58,57)):pluck(LN[2]["e"]-.05+i*.09,x,.03)                              # sad little run
    q0=Q[-2][0]+.15                                                                                   # crickets on the last smile
    for k in range(2):
        for j in range(3):
            if q0+k*.35+j*.05<T["dur"]-.1:put(q0+k*.35+j*.05,nrm(np.sin(2*np.pi*4300*np.arange(int(.035*SR))/SR)*np.hanning(int(.035*SR))),.03)
if BASE in("ep6","ep7"):                                       # thoughts sound dreamy until she tells him they're out loud
    v=v.copy()
    for l in LN:
        if l["w"]!="X":continue
        for i,x in enumerate((79,83,86)):pluck(l["s"]-.2+i*.06,x,.028)
        if l["i"]<(8 if BASE=="ep6" else 6):
            a,b=int(l["s"]*SR),int((l["e"]+.02)*SR);dry=v[a:b].copy()
            for k,(d,gn) in enumerate(((.045,.4),(.095,.32),(.16,.24),(.24,.16),(.34,.1))):
                e=min(b+int(d*SR),n);seg_=dry[:e-a-int(d*SR)];fx[a+int(d*SR):a+int(d*SR)+len(seg_)]+=band(seg_,250,3800)*gn
    if BASE=="ep6":boom(LN[3]["s"]-.1,.15);boom(LN[11]["e"]+.08,.35);boom(LN[14]["s"]-.35,.3)
if BASE=="ep5":                                                                                        # Jingle Bells (public domain) until she blows up
    stop=LN[4]["s"]-.1;t=0;b8=.21
    mel=[(76,1),(76,1),(76,2),(76,1),(76,1),(76,2),(76,1),(79,1),(72,1.5),(74,.5),(76,4),(77,1),(77,1),(77,1.5),(77,.5),(77,1),(76,1),(76,1),(76,.5),(76,.5),(76,1),(74,1),(74,1),(76,1),(74,2),(79,2)]
    for x,l in mel:
        if t>stop:break
        pluck(t,x,.018);pluck(t,x+12,.008);t+=l*b8*1.35
    t=0
    while t<stop:put(t,nrm(band(nz(.09),6000,14000)*env(.09,.002,.025)),.012);t+=b8*1.35
    q=np.arange(int(.32*SR))/SR;put(stop,nrm(band(nz(.32),500,5000)*np.abs(np.sin(2*np.pi*(5*q-6*q*q)))**.5*np.exp(-q*5)),.14)
    for i,x in enumerate((76,76,76)):pluck(LN[7]["e"]+.0+i*.12,x+12,.025)
    boom(LN[12]["s"]-.15,.2)
m=v+fx;m[-int(.12*SR):]*=np.linspace(1,0,int(.12*SR))
m.astype(np.float32).tofile("eps/"+EP+"/mix.f32");v.astype(np.float32)
rms=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9);print("voice",rms(v),"fx",rms(fx),"peak",abs(m).max())
subprocess.run('ffmpeg -v error -y -f f32le -ar 44100 -ac 1 -i eps/'+EP+'/mix.f32 -af loudnorm=I=-14:TP=-1.5:LRA=11,alimiter=limit=0.85 -ar 48000 -ac 2 out/'+EP+'_mix.wav',shell=True,check=True)
