#!/usr/bin/env python3
"""Home-only first-paint styles, with the complete cascade still delivered.
Coverage is recorded at mobile/tablet/desktop viewports against the approved
Home. Source digests prevent applying a stale critical snapshot blindly.
The complete original cascade remains available to every native/legacy page.
"""
from pathlib import Path
import hashlib,json,sys,re,bisect
import tinycss2 as css
from home_route_css import trim
ROOT=Path(__file__).resolve().parents[1]
MANIFEST=ROOT/'assets/data/home-critical-opening.json'
FILES=['aq-home-base-1.css','aq-home-base-2.css']
def sha(b):return hashlib.sha256(b).hexdigest()
def emit(p,b):
 if '--check' in sys.argv:assert p.read_bytes()==b,str(p)+' is stale'
 else:p.write_bytes(b)
def prepare(text):
 lines=text.splitlines(keepends=True);offs=[0]
 for s in lines:offs.append(offs[-1]+len(s))
 def pos(r):
  i=offs[r.source_line-1]+r.source_column-1
  return len(text[:i].encode('utf-16-le'))//2
 return pos
def walk(rules):
 for r in rules:
  if r.type=='qualified-rule':yield r
  elif r.type=='at-rule' and r.content is not None and r.lower_at_keyword in ('media','supports','layer','container','scope','starting-style'):
   yield from walk(css.parse_rule_list(r.content,skip_whitespace=True,skip_comments=True))
def output_rules(rules,selectors):
 out=[]
 for r in rules:
  if r.type=='qualified-rule':
   selector=css.serialize(r.prelude).strip()
   # Early taps remain usable even before the second cascade has downloaded.
   # Preserve the drawer, backdrop, search/notifications, account, and Home
   # directory interaction states (including hover/focus/open variants).
   interactive=re.search(r'(?:(?:[.#])(?:aqh-(?:menu|layer|scrim|search|results)|aqn-|dr-|aq-bell|aq-notif|aq-strip-search)|#(?:account|individual|for-you))',selector)
   if selector in selectors or interactive:out.append(r)
  elif r.type=='at-rule':
   if r.content is not None and r.lower_at_keyword in ('media','supports','layer','container','scope','starting-style'):
    data=output_rules(css.parse_rule_list(r.content,skip_whitespace=True,skip_comments=True),selectors)
    if data:
     r.content=css.parse_component_value_list(css.serialize(data));out.append(r)
   else:out.append(r)
 return out
if '--refresh' in sys.argv:
 cov=json.loads(Path(sys.argv[sys.argv.index('--refresh')+1]).read_text())
 manifest={}
 for f in FILES:
  raw=(ROOT/'assets/css'/f).read_bytes();text=raw.decode();pos=prepare(text)
  rules=css.parse_stylesheet(text,skip_comments=True,skip_whitespace=True)
  starts={a for a,b in cov[f]}
  selected=set()
  for r in walk(rules):
   x=pos(r)
   if x in starts:selected.add(css.serialize(r.prelude).strip())
  assert len(selected)>150,(f,len(selected),len(starts))
  manifest[f]={'sha256':sha(raw),'selectors':sorted(selected)}
 emit(MANIFEST,(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n').encode())
else:manifest=json.loads(MANIFEST.read_text())
outindex=ROOT/'index.html';index=outindex.read_text();out=index
for i,f in enumerate(FILES,1):
 raw=(ROOT/'assets/css'/f).read_bytes()
 assert sha(raw)==manifest[f]['sha256'],f+' changed; rerecord the visual coverage before publishing.'
 selectors=set(manifest[f]['selectors'])
 rules=css.parse_stylesheet(raw.decode(),skip_comments=True,skip_whitespace=True)
 critical=css.serialize(output_rules(rules,selectors)).encode()
 name=f.replace('.css','-critical.css')
 emit(ROOT/'assets/css'/name,critical)
 url='assets/css/'+name+'?v=sha256-'+sha(critical)[:16]
 full_raw=trim(f,raw.decode()).encode()
 full_name=f.replace('.css','-route.css')
 emit(ROOT/'assets/css'/full_name,full_raw)
 full='assets/css/'+full_name+'?v=sha256-'+sha(full_raw)[:16]
 legacy='assets/css/'+('aq-bundle-1-37dac89bcd.css' if i==1 else 'aq-bundle-2-eeba0065cc.css?v=20261211cards1')
 tag=f'''<script id="aq-home-base-demand-{i}">(function(){{var home=/^\\/(?:index\\.html)?$/.test(location.pathname)&&/^(#|#home)?$/.test(location.hash)&&!new URLSearchParams(location.search).has("legacy");document.write(home?'<link rel="stylesheet" href="{url}"><link rel="stylesheet" href="{full}" media="print" onload="this.media=\\'all\\'">':'<link rel="stylesheet" href="{legacy}">');}})();</script>'''
 pat=r'<script id="aq-home-base-demand-'+str(i)+r'">.*?</script>'
 assert re.search(pat,out,re.S)
 out=re.sub(pat,lambda _:tag,out,count=1,flags=re.S)
 print(f,len(raw),'->',len(critical),'critical',len(selectors),'selectors')
if '--check' in sys.argv:assert out==index,'Home critical loaders are stale'
else:outindex.write_text(out)
