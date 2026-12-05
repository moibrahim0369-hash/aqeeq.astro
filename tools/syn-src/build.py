import json,glob,re,os,sys
PL=['sun','moon','mercury','venus','mars','jupiter','saturn','uranus','neptune','pluto']
T={};X={};XX={};XX2={}
for f in sorted(glob.glob('/tmp/syn/a*.py')):
    ns={'T':{},'X':{}}
    src=open(f).read()
    if f.endswith('a04xx.py'): ns2={};exec(src,ns2);XX2.update(ns2['XX2'])
    elif f.endswith('xx.py'): ns2={};exec(src,ns2);XX.update(ns2['XX'])
    elif f.endswith('x.py'): ns2={};exec(src,ns2);X.update(ns2['X'])
    else: ns2={};exec(src,ns2);T.update(ns2['T'])
out=[]
for k,(s,t) in T.items():
    if k in X:
        sc,ch=X[k]
        t=t.replace('**الانجذاب**',sc+'\n\n**الانجذاب**',1).replace('**كيف تستثمرانه**',ch+'\n\n**كيف تستثمرانه**',1)
    for mk,tx in XX.get(k,[])+XX2.get(k,[]): t=t.replace(mk,tx.strip()+'\n\n'+mk,1)
    a,typ,b=k.split('.')
    assert PL.index(a)<=PL.index(b),k
    out.append({'id':f'synastry.aspect.{a}.{typ}.{b}','version':1,'status':'approved','chart_type':'synastry','layer':'aspect','body':a,'aspect':f'{typ}.{b}','house':None,'sign':None,'modifier':None,'summary':s,'text':t.strip(),'placeholders':[]})
order=lambda e:(PL.index(e['body']),PL.index(e['aspect'].split('.')[1]),['conjunction','sextile','square','trine','opposition'].index(e['aspect'].split('.')[0]))
out.sort(key=order)
os.makedirs('/tmp/aqeeq.astro/data/synastry',exist_ok=True)
json.dump(out,open('/tmp/aqeeq.astro/data/synastry/aspect.json','w'),ensure_ascii=False,indent=1)
L=[len(e['text']) for e in out]
print(len(out),sum(L)//len(L),min(L),max(L))
for e in out:
    if len(e['text'])<1400: print('short',e['id'],len(e['text']))
