import json
T=json.load(open("src/timeline.json"));A=json.load(open("vo/align.json"));A["4"][1]=[9.46,9.55];A["4"][2][0]=9.56
for l in T["lines"]:
    a=A[str(l["i"])];p=-1
    for w,q in zip(l["words"],a):
        w[1]=max(q[0],p+.07);w[2]=max(q[1],w[1]+.08);p=w[1]
json.dump(T,open("src/timeline.json","w"))
