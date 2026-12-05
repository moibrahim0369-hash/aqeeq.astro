import json,os,glob
PL=['sun','moon','mercury','venus','mars','jupiter','saturn','uranus','neptune','pluto']
T={}
import sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
for f in sorted(glob.glob(os.path.join(os.path.dirname(os.path.abspath(__file__)),'ov[0-9][0-9].py'))):
    ns={};exec(open(f).read(),ns);T.update(ns['T'])
out=[]
for k,(s,t) in T.items():
    p,h=k.split('.');assert p in PL and 1<=int(h)<=12,k
    out.append({'id':f'synastry.overlay.{p}.{h}','version':1,'status':'approved','chart_type':'synastry','layer':'overlay','body':p,'aspect':None,'house':int(h),'sign':None,'modifier':None,'summary':s,'text':t.strip(),'placeholders':[]})
out.sort(key=lambda e:(PL.index(e['body']),e['house']))
root=os.environ.get('REPO','/tmp/repo')
json.dump(out,open(root+'/data/synastry/overlay.json','w'),ensure_ascii=False,indent=1)
L=[len(e['text']) for e in out]
print(len(out),sum(L)//max(1,len(L)),min(L),max(L))
for e in out:
    if len(e['text'])<1300: print('short',e['id'],len(e['text']))
