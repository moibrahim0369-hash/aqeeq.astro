#!/usr/bin/env python3
"""Keep the eight formerly detached legacy panels out of the initial Home response.
Their byte-exact markup is stored in the JSON source and restored in situ for
legacy hashes or native page generation. No new public HTML route is created.
"""
from pathlib import Path
from html.parser import HTMLParser
import json,sys,re
ROOT=Path(__file__).resolve().parents[1]
IDS={'lifepath-compat','matrix-compat','matrix-child','year2027','karmic','compat','gk','tol'}
# All eight are already excluded by the checked-in bare-Home inactive-tools guard.
SOURCE=ROOT/'assets/data/home-legacy-panels.json';JS=ROOT/'assets/js/home-legacy-panels.js'; INDEX=ROOT/'index.html'
loader='''<script id="aq-home-legacy-panels-demand">(function(){if(!/^\\/(?:index\\.html)?$/.test(location.pathname)||!/^(#|#home)?$/.test(location.hash)||new URLSearchParams(location.search).has("legacy"))document.write('<script src="assets/js/home-legacy-panels.js?v=20261222-first-paint"><\\/script>');})();</script>'''
def tag(id):return '<script id="aq-home-panel-'+id+'">if(window.__aqLegacyPanels)document.write(window.__aqLegacyPanels['+json.dumps(id)+']);</script>'
class Parser(HTMLParser):
 def __init__(self,s):
  super().__init__(convert_charrefs=False);self.st=[];self.sections=[];self.offs=[0]
  for line in s.splitlines(keepends=True):self.offs.append(self.offs[-1]+len(line))
 def pos(self):l,c=self.getpos();return self.offs[l-1]+c
 def handle_starttag(self,t,a):
  if t not in {'area','base','br','col','embed','hr','img','input','link','meta','param','source','track','wbr'}:self.st.append((t,dict(a).get('id'),self.pos()))
 def handle_endtag(self,t):
  for i in range(len(self.st)-1,-1,-1):
   if self.st[i][0]==t:
    x=self.st[i];parent=self.st[i-1] if i>0 else None
    if t=='section' and parent and parent[0]=='main' and x[1] in IDS:self.sections.append((x[1],x[2],self.pos()+len('</section>')))
    self.st=self.st[:i];return
s=INDEX.read_text();p=Parser(s);p.feed(s)
if p.sections:
 assert {x[0] for x in p.sections}==IDS
 panels={id:s[a:b] for id,a,b in p.sections}
 for id,a,b in reversed(sorted(p.sections,key=lambda x:x[1])):s=s[:a]+tag(id)+s[b:]
 assert s.count('</head>')==1;s=s.replace('</head>',loader+'</head>',1)
else:
 panels=json.loads(SOURCE.read_text());assert set(panels)==IDS
 for id in IDS:assert s.count(tag(id))==1,id
 assert s.count(loader)==1
source=json.dumps(panels,ensure_ascii=False,separators=(',',':'))+'\n'
js='/* Generated from byte-exact legacy panel HTML. Legacy roots only. */\nwindow.__aqLegacyPanels='+source.strip()+';\n'
if '--check' in sys.argv:
 assert SOURCE.read_text()==source and JS.read_text()==js and INDEX.read_text()==s,'stale legacy panels'
else:SOURCE.write_text(source);JS.write_text(js);INDEX.write_text(s)
print('Verified',len(panels),'legacy-only panels, raw bytes:',sum(len(v.encode()) for v in panels.values()))
