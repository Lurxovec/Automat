# builds timing.json from script.json + measured voice durations (durs.json) or estimates
import json,os
S=json.load(open('script.json')); D=json.load(open('durs.json')) if os.path.exists('durs.json') else {}
t=.15; out=[]
for s in S:
    t+=s.get('gap',.13) if out else 0
    d=D.get(s['id']) or .35+len(s['text'].replace('*',''))*.066
    key=False; ws=[]
    for tok in s['text'].split(' '):
        k=key or tok.startswith('*'); 
        if tok.startswith('*'): key=True
        if tok.endswith('*'): key=False
        w=tok.replace('*',''); ws.append([w,k])
    tot=sum(len(w)+1.6 for w,_ in ws); c=t; W=[]
    for w,k in ws:
        L=(len(w)+1.6)/tot*d; W.append(dict(w=w,k=k,t=round(c,3),e=round(c+L,3))); c+=L
    out.append(dict(id=s['id'],scene=s['scene'],t=round(t,3),e=round(t+d,3),words=W)); t+=d
scenes=[]
for o in out:
    if not scenes or scenes[-1]['name']!=o['scene']: scenes.append(dict(name=o['scene'],t=max(0,round(o['t']-.12,3))))
scenes[0]['t']=0; end=round(t+1.6,2)
for a,b in zip(scenes,scenes[1:]+[dict(t=end)]): a['e']=b['t']
json.dump(dict(end=end,segs=out,scenes=scenes),open('timing.json','w'),ensure_ascii=False,indent=1); print('end',end)
