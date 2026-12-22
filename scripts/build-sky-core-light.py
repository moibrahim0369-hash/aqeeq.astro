#!/usr/bin/env python3
"""Keep the original astronomy engine and shared router intact on native Sky.
Only long Life Path result texts already excluded from the Home runtime are
unloaded; native Life Path and all other routes keep their full original text.
Formatting-only Terser does not compress expressions, fold arithmetic or
mangle names. Source astronomical tables remain byte-exact.
"""
from pathlib import Path
import re,sys,subprocess,gzip,argparse
from native_sky_performance import apply_sky_core
ROOT=Path(__file__).resolve().parents[1]
parser=argparse.ArgumentParser();parser.add_argument('--check',action='store_true');parser.add_argument('--terser',default='terser');args=parser.parse_args()
assert subprocess.check_output([args.terser,'--version'],text=True).strip()=='terser 5.51.4'
source=ROOT/'assets/dist/aq-bundle-js2-bdeaca2ae4.js';raw=source.read_text();light=raw
for name,empty in [('LP1_SOURCE_SECTIONS','[]'),('LP_COMPLETE_SOURCE','{}'),('LP_MASTER_SOURCE_4_7','{}'),('LP_MASTER_SOURCE_1_3','{}'),('LP1_REVISED_SOURCE','[]')]:
 light,n=re.subn(r'(?m)^(\s*const '+name+r' = )[^\n]+;',lambda m:m.group(1)+empty+';',light);assert n==1,name
# Prove Astro source/Chiron table untouched before formatting.
a=raw.index('const Astro = (() => {');z=raw.index("if (typeof window !== 'undefined') window.Astro = Astro;",a);b=light.index('const Astro = (() => {');c=light.index("if (typeof window !== 'undefined') window.Astro = Astro;",b);assert raw[a:z]==light[b:c]
minified=subprocess.check_output([args.terser,'--format','comments=/@license|@preserve/'],input=light.encode())
if not minified.endswith(b'\n'):minified+=b'\n'
out=ROOT/'assets/js/aq-native-sky-core.min.js';
if args.check:assert out.read_bytes()==minified,'Sky core stale'
else:out.write_bytes(minified)
print('Core',len(raw.encode()),'→',len(minified),'gzip',len(gzip.compress(raw.encode())),'→',len(gzip.compress(minified)))
for p in ['live-sky/index.html','live-sky/moon-today/index.html','live-sky/transits/index.html','live-sky/retrogrades/index.html','live-sky/planets/jupiter/index.html']:
 path=ROOT/p;old=path.read_text();new=apply_sky_core(old)
 if args.check:assert old==new,p+' core URL stale'
 else:path.write_text(new)
