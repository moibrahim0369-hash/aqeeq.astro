#!/usr/bin/env python3
"""Generate the route-specific CSS variants and preserve original native tags."""
from pathlib import Path
import re,hashlib,json,sys
from home_route_css import OTHER,trim
ROOT=Path(__file__).resolve().parents[1]
INDEX=ROOT/'index.html';MAP=ROOT/'assets/data/home-route-css-tags.json'
check='--check' in sys.argv
s=INDEX.read_text();original=s
saved=json.loads(MAP.read_text()) if MAP.exists() else {}
tags={}
for i,name in enumerate(OTHER):
 raw=(ROOT/'assets/css'/name).read_text();new=trim(name,raw).encode()
 dest=name.replace('.css','-home-route.css')
 path=ROOT/'assets/css'/dest
 if check:assert path.read_bytes()==new,f'{dest} stale'
 else:path.write_bytes(new)
 id='aq-home-route-css-'+str(i)
 old=next((x for x in re.findall(r'<link rel="stylesheet" href="assets/css/[^\"]+"[^>]*>',s) if 'assets/css/'+name in x),None) or saved[id]
 tags[id]=old
 href='assets/css/'+dest+'?v=sha256-'+hashlib.sha256(new).hexdigest()[:16]
 light=old.replace(re.search(r'href="([^"]+)"',old)[1],href)
 js='''<script id="'''+id+'''">(function(){var home=/^\\/(?:index\\.html)?$/.test(location.pathname)&&/^(#|#home)?$/.test(location.hash)&&!new URLSearchParams(location.search).has("legacy");document.write(home?'''+json.dumps(light)+':'+json.dumps(old)+''');})();</script>'''
 pattern=r'<script id="'+id+r'">.*?</script>'
 if re.search(pattern,s,re.S):s=re.sub(pattern,lambda _:js,s,count=1,flags=re.S)
 else:
  assert s.count(old)==1,old;s=s.replace(old,js,1)
 print(name,len(raw.encode()),'->',len(new))
body=json.dumps(tags,ensure_ascii=False,indent=2)+'\n'
if check:assert s==original and MAP.read_text()==body,'stale Home CSS route tags'
else:INDEX.write_text(s);MAP.write_text(body)
