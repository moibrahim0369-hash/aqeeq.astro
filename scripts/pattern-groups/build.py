#!/usr/bin/env python3
"""Build pattern-group texts (triples in one house) from compact source files.
Usage: build.py SRC.txt [--dry]   (SRC header line: "# combo p1-p2-p3")
Block format: '@@ <house 1..12>' then lines 'KEY: text'.
KEYS: T title, H hook, I intro, P psych, D desire, S shadow, E energy, R relations,
U unnoticed, M moment, Q question, X exercise, V time (what changes), and
>=3 extra 'Z: heading | text' lines.
"""
import json, re, sys, os
REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
PAT = os.path.join(REPO, 'assets/data/patterns')
PL = {'sun':'الشمس','moon':'القمر','mercury':'عطارد','venus':'الزهرة','mars':'المريخ','jupiter':'المشتري','saturn':'زحل','uranus':'أورانوس','neptune':'نبتون','pluto':'بلوتو'}
ORDER = list(PL)
FIXED = [('P','الجانب النفسي'),('D','الرغبة التي لا تقولها'),('S','الظل'),('E','الجانب الطاقي'),('R','في العلاقات'),('U','ما لا ينتبه له أحد'),('M','لحظة تعرفها'),('Q','سؤال يفتح الباب'),('X','تمرين صغير'),('V','ما يتغير مع الوقت')]

def tag_of(ps,h):
    n=[PL[p] for p in ps]
    return n[0]+' '+' '.join('و'+x for x in n[1:])+f' في البيت {h}'

def parse(path):
    txt=open(path,encoding='utf-8').read().splitlines()
    combo=None; blocks={}; cur=None
    for ln in txt:
        if ln.startswith('# combo '): combo=ln[8:].strip(); continue
        if ln.startswith('@@ '): cur=int(ln[3:].strip()); blocks[cur]={'Z':[]}; continue
        if not ln.strip() or cur is None: continue
        k,_,v=ln.partition(':'); k=k.strip(); v=v.strip()
        if k=='Z':
            h,_,t=v.partition('|'); blocks[cur]['Z'].append((h.strip(),t.strip()))
        else: blocks[cur][k]=v
    return combo,blocks

def build(path, dry=False):
    combo,blocks=parse(path); ps=combo.split('-')
    assert all(p in PL for p in ps) and ps==sorted(ps,key=ORDER.index) and len(set(ps))==len(ps), combo
    assert sorted(blocks)==list(range(1,13)), f'houses {sorted(blocks)}'
    idx_path=os.path.join(PAT,'index.json'); idx=json.load(open(idx_path,encoding='utf-8'))
    have={i['id'] for i in idx['items']}; out=[]
    kind='triple' if len(ps)==3 else 'group'
    for h in range(1,13):
        b=blocks[h]; need=['T','H','I']+[k for k,_ in FIXED]
        miss=[k for k in need if not b.get(k)]
        assert not miss, f'{combo} h{h} missing {miss}'
        assert len(b['Z'])>=3, f'{combo} h{h} needs >=3 Z'
        body=[{'t':'p','x':b['I']}]
        for k,hd in FIXED:
            body.append({'t':'h2','x':hd}); body.append({'t':'p','x':b[k]})
        for hd,t in b['Z']:
            body.append({'t':'h2','x':hd}); body.append({'t':'p','x':t})
        sid=f'bold-ast-{kind}-house-{combo}-{h}'
        words=len(' '.join(x['x'] for x in body).split())
        item={'id':sid,'kind':kind,'title':b['T'],'hook':b['H'],'category':'ثلاثة كواكب في بيت واحد' if kind=='triple' else f'{len(ps)} كواكب في بيت واحد','tag':tag_of(ps,h),'words':words,'bodyUrl':f'assets/data/patterns/{sid}.json'}
        out.append((sid,{'slug':sid,'body':body,'related':[],'sources':[]},item))
        assert sid not in have, f'exists {sid}'
    if dry: return out
    for sid,d,item in out:
        json.dump(d,open(os.path.join(PAT,sid+'.json'),'w',encoding='utf-8'),ensure_ascii=False,indent=2)
        idx['items'].append(item)
    json.dump(idx,open(idx_path,'w',encoding='utf-8'),ensure_ascii=False,indent=2)
    return out

if __name__=='__main__':
    o=build(sys.argv[1],'--dry' in sys.argv)
    print(len(o),'built', 'DRY' if '--dry' in sys.argv else 'WRITTEN')
