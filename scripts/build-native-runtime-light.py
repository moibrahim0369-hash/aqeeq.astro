#!/usr/bin/env python3
"""Native route-only general runtime: avoid hidden data loads, no engine changes."""
from pathlib import Path
import argparse,hashlib,re,sys,subprocess,xml.etree.ElementTree as ET
from native_shared_performance import apply_native_shared_runtime
ROOT=Path(__file__).resolve().parents[1]
parser=argparse.ArgumentParser(description=__doc__);parser.add_argument('--check',action='store_true');parser.add_argument('--terser',default='terser');args=parser.parse_args();CHECK=args.check;TERSER=args.terser
source=ROOT/'assets/js/aq-bundle-7-7c0095ea3d.js';raw=source.read_text();marks=list(re.finditer(r'/\*\s*(?:====\s*)?(assets/js/[^*]+?\.js)\s*(?:====)?\s*\*/',raw));out=[raw[:marks[0].start()]]
seen=set()
for i,m in enumerate(marks):
 key=Path(m[1]).stem;part=raw[m.start():marks[i+1].start() if i+1<len(marks) else len(raw)]; repl=[]
 if key=='you-page':repl=[('function loadTexts() {',"function loadTexts() {\n    if(window.AqNativeRoute&&!/^#for-you(?:$|[/?])/.test(location.hash))return;")]
 if key=='you-tab':repl=[('function loadAll() {',"function loadAll() {\n    if(window.AqNativeRoute&&!/^#for-you(?:$|[/?])/.test(location.hash))return;")]
 if key=='vedic-narratives':repl=[('function prefetch(){',"function prefetch(){ if(window.AqNativeRoute&&!/^#astro-maps\\/sidereal(?:$|[/?])/.test(location.hash)&&!/^\\/vedic(?:-|\\/)/.test(location.pathname))return;")]
 if key=='sky-texts-lazy':repl=[
  ('if (/^#(sky|signs|world)\\b/.test(location.hash)) load();',"if (/^#(sky|signs|world|for-you)\\b/.test(location.hash)) load();"),
  ('var go = function () { load(); };',"var go = function () { if(!window.AqNativeRoute||/^#(sky|signs|world|for-you)\\b/.test(location.hash))load(); };"),
  ('if (onSigns || !document.documentElement.hasAttribute("data-aq-native-performance")) rerenderSigns();', 'if (onSigns || (!window.AqNativeRoute&&!document.documentElement.hasAttribute("data-aq-native-performance"))) rerenderSigns();'),
 ]
 if repl:seen.add(key)
 for a,b in repl:assert part.count(a)==1,(key,a);part=part.replace(a,b)
 out.append(part)
assert seen=={'you-page','you-tab','vedic-narratives','sky-texts-lazy'},seen
modified=''.join(out).encode();assert subprocess.check_output([TERSER,'--version'],text=True).strip()=='terser 5.51.4'
minified=subprocess.check_output([TERSER,'--format','comments=/@license|@preserve/'],input=modified)
if not minified.endswith(b'\n'):minified+=b'\n'
outfile=ROOT/'assets/js/aq-native-runtime-7.min.js'
if CHECK:assert outfile.read_bytes()==minified
else:outfile.write_bytes(minified)
hash=hashlib.sha256(minified).hexdigest()[:16]
# Give the native route fallback the exact new script identity, so it never
# injects the original engine a second time on direct Vedic routes.
ved=(ROOT/'assets/js/vedic-direct-route.js').read_text();a="present('/assets/js/aq-bundle-7-7c0095ea3d.js')";b="(present('/assets/js/aq-bundle-7-7c0095ea3d.js') || present('/assets/js/aq-native-runtime-7.min.js'))";assert ved.count(a)==1;ved=ved.replace(a,b).encode()
vedfile=ROOT/'assets/js/vedic-direct-route-native.js'
if CHECK:assert vedfile.read_bytes()==ved
else:vedfile.write_bytes(ved)
vedhash=hashlib.sha256(ved).hexdigest()[:16]
paths=set()
for f in ROOT.glob('sitemap*.xml'):
 for loc in ET.parse(f).iter('{http://www.sitemaps.org/schemas/sitemap/0.9}loc'):
  u=loc.text or ''
  if not u.startswith('https://aqeeqastro.com/') or u.endswith('.xml'):continue
  rel=u.removeprefix('https://aqeeqastro.com/'); p=ROOT/rel;p=p/'index.html' if p.is_dir() else p
  if p.is_file():paths.add(p)
count=0
for p in sorted(paths):
 old=p.read_text()
 if 'id="aq-native-route"' not in old or 'data-aq-native-performance' in old[:1000]:continue
 new=apply_native_shared_runtime(old)
 if not re.search(r'(?<=/)aq-native-runtime-7\.min\.js(?:\?[^"\s<>]*)?(?=")',new):continue
 if CHECK:assert new==old,p
 else:p.write_text(new)
 count+=1
print('native pages',count,'runtime bytes',len(raw.encode()),len(minified))
