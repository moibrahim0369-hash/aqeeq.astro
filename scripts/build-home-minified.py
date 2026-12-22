#!/usr/bin/env python3
"""Minify only Home entry bundles, with no compression or symbol mangling.
Pin Terser 5.51.4, invoke with --terser /path/to/terser (or npm install it).
The unminified original bundles remain authoritative for native calculators.
"""
from pathlib import Path
import subprocess,gzip,argparse,hashlib,json,re
ROOT=Path(__file__).resolve().parents[1]
parser=argparse.ArgumentParser();parser.add_argument('--check',action='store_true');parser.add_argument('--terser',default='terser');args=parser.parse_args()
version=subprocess.check_output([args.terser,'--version'],text=True).strip();assert version=='terser 5.51.4',version
specs={
 'assets/dist/aq-bundle-js2-bdeaca2ae4.js':'assets/js/aq-home-core.min.js',
 'assets/js/aq-home-runtime-7.js':'assets/js/aq-home-runtime-7.min.js',
 'assets/js/aq-home-runtime-8.js':'assets/js/aq-home-runtime-8.min.js',
 'assets/js/aq-home-runtime-11.js':'assets/js/aq-home-runtime-11.min.js',
 'assets/js/aq-bundle-9-60dd97291b.js':'assets/js/aq-home-forecast.min.js',
}
manifest={}
for src,dest in specs.items():
 source=ROOT/src;target=ROOT/dest
 # Preserve license notices. Terser CLI only formats unless -c/-m supplied.
 raw=source.read_text()
 if dest.endswith('aq-home-core.min.js'):
  # Long-form Life Path readings are only consumed by the dedicated Life Path
  # result renderer. Bare Home routes to the full native/legacy tool before
  # that renderer can be used; the original source and all readings stay intact.
  for name,empty in [('LP1_SOURCE_SECTIONS','[]'),('LP_COMPLETE_SOURCE','{}'),('LP_MASTER_SOURCE_4_7','{}'),('LP_MASTER_SOURCE_1_3','{}'),('LP1_REVISED_SOURCE','[]')]:
   raw,n=re.subn(r'(?m)^(\s*const '+name+r' = )[^\n]+;',lambda m:m.group(1)+empty+';',raw)
   assert n==1,name
 if dest.endswith('aq-home-forecast.min.js'):
  # Calculator result banners do not belong to Home. Keep the original
  # component intact in the native reader/calculator bundle.
  start=raw.index('/* ==== assets/js/aq-person-card.js ==== */')
  stop=raw.index('/* ==== assets/js/aq-wheel-sky.js ==== */',start)
  raw=raw[:start]+raw[stop:]
  # The approved Home uses three static, directly-linked article shelves.
  # The old dynamic editorial reader is not mounted there; its entire original
  # library remains available from the native article/legacy reader routes.
  begin=raw.index('assets/js/home-daily-moonly.js')
  end=raw.index('assets/js/home-now-transits.js',begin)
  head,part,tail=raw[:begin],raw[begin:end],raw[end:]
  for name,next_name,empty in [
      ('ARTX','EXTRA','{}'),('EXTRA','VIRAL','{}'),
      ('BOLDNEW','MOODV','[]'),('BOLDNEW3','BOLDNEW4','[]'),
      ('BOLDNEW4','MO3','[]'),('BOLDNEW2','ASPG','[]')]:
   pattern=r'(?ms)^  var '+name+r' = .*?(?=^  var '+next_name+r' = )'
   part,n=re.subn(pattern,'  var '+name+' = '+empty+';\n',part)
   assert n==1,name
  part,n=re.subn(r'(?m)^  var LONGX = [^\n]+;', '  var LONGX = {};', part)
  assert n==1,'LONGX'
  raw=head+part+tail
  # All signs in the same rendered Home view share the same exact sky instant.
  # The existing 60-second live refresh replaces this stamp; selected dates
  # and reader/legacy paths keep their original precise inputs.
  old='''  var forecastCardAt = null;
  function forecastClock() {
    return forecastCardAt == null ? window.AqDay.get() : forecastCardAt;
  }'''
  new='''  var forecastCardAt = null, homeDisplayAt = null;
  function forecastClock() {
    if (forecastCardAt != null) return forecastCardAt;
    if (!homeRailEnabled() || window.AqDay.isSet()) return window.AqDay.get();
    var now=Date.now();
    if(homeDisplayAt==null||now-homeDisplayAt>=60000||now<homeDisplayAt)homeDisplayAt=now;
    return homeDisplayAt;
  }'''
  assert raw.count(old)==1
  raw=raw.replace(old,new)
  old="var track=sec.querySelector('.aq-home-forecast-track'), at=Date.now();"
  assert raw.count(old)==1
  raw=raw.replace(old,old+' homeDisplayAt=at;')
 result=subprocess.run([args.terser,'--comments','/@license|@preserve|^!/'],input=raw.encode(),check=True,stdout=subprocess.PIPE).stdout
 if args.check:assert target.read_bytes()==result,f'{dest} stale'
 else:target.write_bytes(result)
 manifest[src]={'sourceSha256':hashlib.sha256(source.read_bytes()).hexdigest(),'output':dest,'outputSha256':hashlib.sha256(result).hexdigest()}
 print(dest,len(source.read_bytes()),'->',len(result),'gzip',len(gzip.compress(source.read_bytes())),'->',len(gzip.compress(result)))

path=ROOT/'assets/data/home-minified-manifest.json';text=json.dumps(manifest,indent=2)+'\n'
if args.check:assert path.read_text()==text,'minified Home manifest stale'
else:path.write_text(text)
