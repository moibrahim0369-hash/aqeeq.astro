#!/usr/bin/env python3
# data/western/src/<type>-<body>.txt  ->  data/western/<type>.json
import re,glob,json,sys,os
BODY={'sun','moon','mercury','venus','mars','jupiter','saturn','uranus','neptune','pluto'}
root=os.path.join(os.path.dirname(__file__),'..','data','western')
types={}
for f in sorted(glob.glob(os.path.join(root,'src','*.txt'))):
    t,b=os.path.basename(f)[:-4].split('-',1)
    assert b in BODY,f
    s=open(f,encoding='utf8').read()
    for blk in re.split(r'(?m)^## ',s)[1:]:
        head,rest=blk.split('\n',1)
        h,title,sub=[x.strip() for x in head.split('|')]
        lines=rest.strip().split('\n')
        summary=lines[0].strip(); text='\n'.join(lines[1:]).strip()
        assert text and summary and 1<=int(h)<=12,(f,head)
        types.setdefault(t,[]).append({'id':f'{t}.core.{b}.house{h}','title':f'{title} | {sub}','version':1,'status':'approved','chart_type':t,'body':b,'layer':'core','house':int(h),'summary':summary,'text':text})
for t,rows in types.items():
    ids=[r['id'] for r in rows];assert len(ids)==len(set(ids)),t
    json.dump(rows,open(os.path.join(root,t+'.json'),'w',encoding='utf8'),ensure_ascii=False,indent=1)
    print(t,len(rows),'texts',sum(len(r['text'].split()) for r in rows),'words')
