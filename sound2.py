import sys
EP=sys.argv[1];import json,numpy as np,subprocess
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
D=json.load(open("eps/"+EP+"/cuts.json"));Q=D["cuts"]+[[30.0,"",False]]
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
hot=[l for l in T["lines"] if l["w"]=="J"]                         # steam hiss under her shouting
for l in hot[1:]:seg(l["s"],min(l["e"]+.5,29.9),band(nz(l["e"]-l["s"]+.7),3500,9000),.022)
le=T["lines"][-1]["e"];st=Q[-2][0]                                 # last glare: kettle about to blow
q=np.arange(int((29.95-st)*SR))/SR;f=900+1500*(q/q[-1])**1.5;seg(st,29.95,band(nz(q[-1]+.05),3000,9000)[:len(q)],.05);put(st,np.sin(2*np.pi*np.cumsum(f)/SR+2*np.sin(2*np.pi*7*q))*(q/q[-1])**1.5,.05)
t=T["lines"][-2]["e"]+.15                                         # awkward clock
while t<T["lines"][-1]["s"]-.1:
    put(t,nrm(np.sin(2*np.pi*1900*np.arange(int(.05*SR))/SR)*env(.05,.0005,.008)),.05);t+=.4
if D["hit"]:
    h=D["hit"];whoosh(h-.08,.12);put(h,nrm(band(nz(.3),60,700)*env(.3,.003,.05)),.4);sweep(h,170,60,.2,.25)
    for i in range(34):put(h+.12+R.random()**.7*1.1,nrm(band(nz(.04),1200,5000)*env(.04,.001,.008)),.05*R.uniform(.4,1))
m=v+fx;m[-int(.12*SR):]*=np.linspace(1,0,int(.12*SR))
m.astype(np.float32).tofile("eps/"+EP+"/mix.f32");v.astype(np.float32)
rms=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9);print("voice",rms(v),"fx",rms(fx),"peak",abs(m).max())
subprocess.run('ffmpeg -v error -y -f f32le -ar 44100 -ac 1 -i eps/'+EP+'/mix.f32 -af loudnorm=I=-14:TP=-1.5:LRA=11,alimiter=limit=0.85 -ar 48000 -ac 2 out/'+EP+'_mix.wav',shell=True,check=True)
