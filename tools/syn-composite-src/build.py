import json,glob,os
PL=['sun','moon','mercury','venus','mars']
SG=['aries','taurus','gemini','cancer','leo','virgo','libra','scorpio','sagittarius','capricorn','aquarius','pisces']
TY=['conjunction','opposition','trine','square']
T={};A={};C={};H={};M={}
for f in sorted(glob.glob('/tmp/syncomp/c*.py')):
    ns={};exec(open(f).read(),ns)
    T.update(ns.get('T',{}));A.update(ns.get('A',{}));C.update(ns.get('C',{}));H.update(ns.get('H',{}));M.update(ns.get('M',{}))
out=[]
def add(id,layer,body,aspect,house,sign,s,t):
    out.append({'id':id,'version':1,'status':'approved','chart_type':'synastry','layer':layer,'body':body,'aspect':aspect,'house':house,'sign':sign,'modifier':None,'summary':s,'text':t.strip(),'placeholders':[]})
for k,(s,t) in T.items():
    p,g=k.split('.');assert p in PL and g in SG,k
    add(f'synastry.composite.sign.{p}.{g}','composite-sign',p,None,None,g,s,t)
for k,(s,t) in A.items():
    a,ty,b=k.split('.');assert a in PL and b in PL and ty in TY,k
    assert PL.index(a)<PL.index(b),k
    add(f'synastry.composite.aspect.{a}.{ty}.{b}','composite-aspect',a,f'{ty}.{b}',None,None,s,t)
for k,(s,t) in C.items():
    assert k in SG,k
    add(f'synastry.composite.asc.{k}','composite-asc',None,None,None,k,s,t)
for k,(s,t) in H.items():
    p,h=k.split('.');assert p in PL and 1<=int(h)<=12,k
    add(f'synastry.composite.house.{p}.{h}','composite-house',p,None,int(h),None,s,t)
for k,(s,t) in M.items():
    assert k in SG,k
    add(f'synastry.composite.mc.{k}','composite-mc',None,None,None,k,s,t)
rank=lambda e:(e['layer'],PL.index(e['body']) if e['body'] else 99,e['house'] or 0,SG.index(e['sign']) if e['sign'] else 99)
out.sort(key=rank)
os.makedirs('/tmp/aqeeq.astro/data/synastry',exist_ok=True)
json.dump(out,open('/tmp/aqeeq.astro/data/synastry/composite.json','w'),ensure_ascii=False,indent=1)
L=[len(e['text']) for e in out]
print(len(out),sum(L)//len(L) if L else 0,min(L) if L else 0,max(L) if L else 0)
from collections import Counter
print(Counter(e['layer'] for e in out))
for e in out:
    if len(e['text'])<1400: print('short',e['id'],len(e['text']))
