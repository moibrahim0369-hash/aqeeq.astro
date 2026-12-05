#!/usr/bin/env python3
# usage: v2-extend.py src.txt extras.txt  -> inserts extra paragraphs before the last paragraph of each entry
import sys,re
src,ext=sys.argv[1:3]
ex={}
for blk in re.split(r'(?m)^## ',open(ext,encoding='utf8').read())[1:]:
    h,rest=blk.split('\n',1); ex[h.strip()]=rest.strip()
out=[]
for blk in re.split(r'(?m)^## ',open(src,encoding='utf8').read())[1:]:
    h,rest=blk.split('\n',1); h=h.strip()
    if h in ex:
        head,body=rest.split('\n',2)[0:2],rest.split('\n',2)[2]
        paras=body.strip().split('\n\n')
        if len(sys.argv)>3 and sys.argv[3]=='--join':
            paras[-2]=paras[-2]+' '+ex[h].replace('\n\n',' ')
        else:
            paras[-1:-1]=ex[h].split('\n\n')
        rest='\n'.join(head)+'\n'+'\n\n'.join(paras)
    out.append('## '+h+'\n'+rest.strip()+'\n')
open(src,'w',encoding='utf8').write('\n'.join(out))
