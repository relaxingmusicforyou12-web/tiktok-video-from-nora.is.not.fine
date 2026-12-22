import json,numpy as np,subprocess
from numpy.fft import rfft,irfft,rfftfreq
SR=44100;T=json.load(open("src/timeline.json"));n=int(T["dur"]*SR);v=np.fromfile("vo/voice.f32",np.float32)[:n];v=np.pad(v,(0,n-len(v)))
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
    i,j=int(a*SR),int(b*SR);j=min(j,n);w=np.minimum(1,np.minimum(np.arange(j-i),np.arange(j-i)[::-1])/(.06*SR));fx[i:j]+=nrm(x[:j-i])*w*g
wind=lambda d:band(nz(d),250,900)*(1+.6*np.sin(np.arange(int(d*SR))/SR*3))
seg(5.98,7.62,wind(1.7),.05);seg(48.05,T["dur"],wind(3),.05)
hum=lambda d:sum(np.sin(2*np.pi*f*np.arange(int(d*SR))/SR)/k for k,f in enumerate([60,120,180,240],1));seg(32.2,34.3,hum(2.2),.035)
def tick(t,f,g):put(t,nrm(np.sin(2*np.pi*f*np.arange(int(.05*SR))/SR)*env(.05,.0005,.008)+.3*band(nz(.05),2000,6000)*env(.05,.0005,.004)),g)
for a,b in[(7.5,8.6),(18.8,19.6),(28.4,29.2),(42.5,44.4),(46.1,47)]:            # clock in the awkward silences
    t=np.ceil(a*2)/2
    while t<b:tick(t,2100 if int(t*2)%2 else 1650,.045);t+=.5
for e in[4.05,10.2,16.3,25.2,35.4,42.75]:                          # popcorn
    put(e+.05,nrm(band(nz(.18),1500,6000)*env(.18,.02,.05)),.035)
    for k in range(5):put(e+.66+k*.26+R.random()*.04,nrm(band(nz(.09)*(R.random(int(.09*SR))>.93),700,5000)*env(.09,.003,.03)),.05-.006*k)
for t in[32.25,32.8,33.35,33.85]:                                 # plates
    f0=R.uniform(1900,2700);q=np.arange(int(.35*SR))/SR;put(t,sum(np.sin(2*np.pi*f0*k*q)*np.exp(-q*(14+8*k))/k for k in(1,1.52,2.31)),.022)
def pluck(t,m,g=.05):
    f=440*2**((m-69)/12);q=np.arange(int(.5*SR))/SR;put(t,sum(np.sin(2*np.pi*f*k*q)*np.exp(-q*(9+5*k))/k**1.4 for k in range(1,6))*np.minimum(1,q/.003),g)
for i,m in enumerate([67,72,76,72]):pluck(6.05+i*.3,m,.035)
def sweep(t,a,b,d,g):
    q=np.arange(int(d*SR))/SR;f=a*(b/a)**(q/d);put(t,np.sin(2*np.pi*np.cumsum(f)/SR)*np.sin(np.pi*q/d)**.6,g)
sweep(48.3,280,900,.28,.09)                                       # penguin stands up
for k in range(3):
    if 48.85+k*.55<T["dur"]-.3:sweep(48.87+k*.55,520,300,.2,.06);sweep(49.1+k*.55,300,560,.2,.06)
for i,m in enumerate([60,64,67,72,67,72,76]):pluck(48.3+i*.275,m,.045)
def whoosh(t,g):x=nrm(band(nz(.3),500,3000)*np.hanning(int(.3*SR)));put(t-.15,x,g)
for t in[5.98,7.62,32.2,34.3,48.05]:whoosh(t,.05)
sweep(27.62,140,60,.35,.16)                                       # OKAY?! zoom thump
m=v+fx;m[-int(.12*SR):]*=np.linspace(1,0,int(.12*SR))
m.astype(np.float32).tofile("vo/mix.f32");v.astype(np.float32)
rms=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9);print("voice",rms(v),"fx",rms(fx),"peak",abs(m).max())
subprocess.run("ffmpeg -v error -y -f f32le -ar 44100 -ac 1 -i vo/mix.f32 -af loudnorm=I=-14:TP=-1.5:LRA=11,alimiter=limit=0.85 -ar 48000 -ac 2 out/mix.wav",shell=True,check=True)
