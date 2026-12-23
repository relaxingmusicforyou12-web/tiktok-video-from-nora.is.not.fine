# Stand-in timing (no voice) so an episode can be staged before its lines are recorded: python3 stub.py ep7 TAIL
import json,sys
import numpy as np
ep,tail=sys.argv[1],float(sys.argv[2]);L=json.load(open(f"eps/{ep}/lines.json"));t=.05;out=[]
for i,(w,x,gap) in enumerate(L):
    ws=x.split("] ",1)[1].split();s=t;W=[]
    for q in ws:d=.16+.045*len(q);W.append([q,round(t,3),round(t+d,3)]);t+=d+(.18 if q[-1] in ".?!" else 0)
    e=W[-1][2];k=np.arange(int((e-s)*30)+1);out.append(dict(i=i,w=w,s=s,e=e,words=W,env=[round(float(a),3) for a in .09+.07*np.sin(k*1.3)]));t=e+(L[i+1][2] if 0 else gap)
json.dump({"dur":round((e+tail)*30)/30,"lines":out},open(f"eps/{ep}/timeline.json","w"));print("dur",e+tail)
