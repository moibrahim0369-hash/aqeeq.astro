#!/usr/bin/env python3
"""Do not repeat invisible calculator editorial guides on the public Home.
The approved byte-exact markup is restored for explicit legacy routes and
native page generation, so every canonical calculator retains its own guide.
"""
from pathlib import Path
from html.parser import HTMLParser
import hashlib,json,re,sys
ROOT=Path(__file__).resolve().parents[1]
SRC=ROOT/'assets/data/home-legacy-guides.json';JS=ROOT/'assets/js/home-legacy-guides.js';INDEX=ROOT/'index.html'
SPECS={'matrix':('aside','mx-route-guide'),'lifepath':('div','lpx-bottom'),'chart':('article','nr-guide'),'astro-maps':('div','aq-vedic-ed-wrap'),'vedic-match':('div','aq-vedic-match-reader')}
def mark(key):return '<script id="aq-home-guide-'+key+'">if(window.__aqLegacyGuides)document.write(window.__aqLegacyGuides['+json.dumps(key)+']);</script>'
class Parser(HTMLParser):
 def __init__(self,s):
  super().__init__(convert_charrefs=False);self.stack=[];self.matches=[];self.offsets=[0]
  for line in s.splitlines(keepends=True):self.offsets.append(self.offsets[-1]+len(line))
 def pos(self):l,c=self.getpos();return self.offsets[l-1]+c
 def handle_starttag(self,t,a):
  if t not in {'area','base','br','col','embed','hr','img','input','link','meta','param','source','track','wbr'}:self.stack.append((t,dict(a),self.pos()))
 def handle_endtag(self,t):
  for i in range(len(self.stack)-1,-1,-1):
   if self.stack[i][0]!=t:continue
   typ,d,start=self.stack[i];section=next((a.get('id') for n,a,_ in reversed(self.stack[:i]) if n=='section' and a.get('id') in SPECS),None)
   if section and typ==SPECS[section][0] and SPECS[section][1] in d.get('class','').split():self.matches.append((section,start,self.pos()+len(t)+3))
   self.stack=self.stack[:i];return
s=INDEX.read_text();original=s;p=Parser(s);p.feed(s)
if p.matches:
 assert len(p.matches)==len(SPECS) and set(x[0] for x in p.matches)==set(SPECS)
 guides={key:s[a:b] for key,a,b in p.matches}
 for key,a,b in sorted(p.matches,key=lambda x:-x[1]):s=s[:a]+mark(key)+s[b:]
else:
 guides=json.loads(SRC.read_text());assert set(guides)==set(SPECS)
 for key in SPECS:assert s.count(mark(key))==1,key
data=json.dumps(guides,ensure_ascii=False,separators=(',',':'))+'\n'
script='/* Exact legacy calculator editorial guide markup; native content unchanged. */\nwindow.__aqLegacyGuides='+data.strip()+';\n'
url='assets/js/home-legacy-guides.js?v=sha256-'+hashlib.sha256(script.encode()).hexdigest()[:16]
loader='<script id="aq-home-legacy-guides-demand">(function(){if(!/^\\/(?:index\\.html)?$/.test(location.pathname)||!/^(#|#home)?$/.test(location.hash)||new URLSearchParams(location.search).has("legacy"))document.write(\'<script src="'+url+'"><\\/script>\');})();</script>'
pat=r'<script id="aq-home-legacy-guides-demand">.*?</script>'
if re.search(pat,s,re.S):s=re.sub(pat,lambda _:loader,s,count=1,flags=re.S)
else:s=s.replace('</head>',loader+'</head>',1)
if '--check' in sys.argv:assert SRC.read_text()==data and JS.read_text()==script and original==s,'Legacy guides stale'
else:SRC.write_text(data);JS.write_text(script);INDEX.write_text(s)
print('Verified byte-exact hidden guide markup:',sum(len(x.encode()) for x in guides.values()),'bytes in',len(guides),'guides')
