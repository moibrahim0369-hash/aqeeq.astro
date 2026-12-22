#!/usr/bin/env python3
"""Inline the tiny mandatory bootstrap scripts at their existing parser positions.
Native generation restores external tags; no script order or auth/data logic changes.
"""
from pathlib import Path
import re,sys
ROOT=Path(__file__).resolve().parents[1]
SPECS=[
 ('/assets/js/native-traits-entry.js?v=1','assets/js/native-traits-entry.js'),
 ('assets/js/aq-bundle-0-5348feb0bc.js?v=20261211prio1','assets/js/aq-bundle-0-5348feb0bc.js'),
 ('assets/js/aq-bundle-1-da09945132.js','assets/js/aq-bundle-1-da09945132.js'),
 ('assets/js/aq-bundle-2-b97f3b5d6e.js?v=202612121910','assets/js/aq-bundle-2-b97f3b5d6e.js'),
 ('assets/js/home-light-fetch.js?v=20261222-home-demand','assets/js/home-light-fetch.js'),
]
p=ROOT/'index.html'; text=p.read_text(); out=text
for i,(url,path) in enumerate(SPECS):
 source=(ROOT/path).read_text()
 assert not re.search(r'</script',source,re.I),path
 tag=f'<script id="aq-home-early-{i}">\n{source}\n</script>'
 old=f'<script src="{url}"></script>'
 pattern=r'<script id="aq-home-early-'+str(i)+r'">.*?</script>'
 if re.search(pattern,out,re.S):out=re.sub(pattern,lambda _:tag,out,count=1,flags=re.S)
 else:
  assert out.count(old)==1,old
  out=out.replace(old,tag,1)
if '--check' in sys.argv:assert out==text,'generated early Home bootstrap is stale'
else:p.write_text(out)
print('Verified',len(SPECS),'exact bootstrap scripts at their original positions.')
