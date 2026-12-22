#!/usr/bin/env python3
"""Keep native-only calculator/report controllers out of the public Home hub.
The complete, original tags are emitted for direct hash/legacy entries and
restored for native page generation. No calculator code is changed.
"""
from pathlib import Path
import re,json,sys,hashlib
ROOT=Path(__file__).resolve().parents[1]
MANIFEST=ROOT/'assets/data/home-tool-script-tags.json'
names=['natal-result-card.js','life-path-reading-pause.js','lifepath-relationship-choice.js','vedic-d1-result.js',
 'vedic-compat-core.js','vedic-compat-data.js','vedic-compat-ui.js','vedic-kaalsarp-types.js','vedic-match-texts.js','vedic-match.js',
 'lifepath-tree.js','year2027-map.js','year2027-calendar-corrections.js','year2027-export.js','year2027-detail.js','year2027-paid-layout.js','signs-native-forecasts.js']
p=ROOT/'index.html';s=p.read_text();original=s
if MANIFEST.exists():tags=json.loads(MANIFEST.read_text())
else:tags={}
for name in names:
 id='aq-home-tool-script-'+name.removesuffix('.js')
 pattern=r'<script id="'+re.escape(id)+r'">.*?</script>'
 if name in tags:
  tag=tags[name]
  assert re.search(pattern,s,re.S),name
 else:
  m=list(re.finditer(r'<script\b[^>]*\bsrc="([^"]*'+re.escape(name)+r'(?:\?[^"]*)?)"[^>]*></script>',s))
  assert len(m)==1,(name,len(m))
  tag=m[0].group();s=s[:m[0].start()]+'<script id="'+id+'"></script>'+s[m[0].end():]
 # Fingerprint the exact real source on the Home/legacy entry.
 src=re.search(r'\bsrc="([^"]+)"',tag).group(1);path=src.split('?')[0]
 digest=hashlib.sha256((ROOT/path.lstrip('/')).read_bytes()).hexdigest()[:16]
 tag=tag.replace(src,path+'?v=sha256-'+digest,1);tags[name]=tag
 escaped=tag.replace('</script>','<\\/script>')
 # json.dumps escapes the backslash; a script's literal must use one escaped slash.
 payload=json.dumps(tag,ensure_ascii=False).replace('</script>','<\\/script>')
 loader='<script id="'+id+'">(function(){if(!/^\\/(?:index\\.html)?$/.test(location.pathname)||!/^(#|#home)?$/.test(location.hash)||new URLSearchParams(location.search).has("legacy"))document.write('+payload+');})();</script>'
 s=re.sub(pattern,lambda _:loader,s,count=1,flags=re.S)
data=(json.dumps(tags,ensure_ascii=False,indent=2)+'\n')
if '--check' in sys.argv:assert s==original and MANIFEST.read_text()==data,'Home tool loaders stale'
else:p.write_text(s);MANIFEST.write_text(data)
print('Verified',len(tags),'native-only tools.')
