#!/usr/bin/env python3
"""Use the approved Home masthead first-paint styles on native chart/Sky pages.
The shared header markup already matches; make the CSS available immediately and
remove Join shimmer. The rest of the page, scripts, calculations and SEO stay intact.
"""
from pathlib import Path
import re,sys,xml.etree.ElementTree as ET
ROOT=Path(__file__).resolve().parents[1];home=(ROOT/'index.html').read_text();CHECK='--check' in sys.argv
ids=['aq-header-static-join','aq-home-header-first-paint'];tags=[]
for id in ids:
 m=re.search(r'<style id="'+id+r'">[\s\S]*?</style>',home);assert m,id;tags.append(m[0])
paths=set()
for file in ROOT.glob('sitemap*.xml'):
 for loc in ET.parse(file).iter('{http://www.sitemaps.org/schemas/sitemap/0.9}loc'):
  u=loc.text or ''
  if not u.startswith('https://aqeeqastro.com/') or u.endswith('.xml'):continue
  rel=u.removeprefix('https://aqeeqastro.com/');p=ROOT/rel
  p=p/'index.html' if p.is_dir() else p
  if p.is_file():paths.add(p)
count=0
for p in sorted(paths):
 if p==ROOT/'index.html':continue
 old=p.read_text()
 if '<header class="top top-nav aqh-header"' not in old:continue
 assert 'id="aqh-burger"' in old and 'id="aq-bell"' in old,p
 new=old
 for id in ids:new=re.sub(r'<style id="'+id+r'">[\s\S]*?</style>','',new)
 new,n=re.subn(r'<head>',lambda m:m[0]+''.join(tags),new,count=1);assert n==1,p
 if CHECK:assert old==new,str(p)+' missing approved native header styles'
 else:p.write_text(new)
 count+=1
print('Verified',count,'native headers without a delayed first-paint style dependency.')
