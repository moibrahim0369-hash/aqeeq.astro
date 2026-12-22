#!/usr/bin/env python3
"""Minify only Home entry bundles; preserve all public and local symbol names.
Pin Terser 5.51.4, invoke with --terser /path/to/terser (or npm install it).
Only the Home UI/forecast bundles use conservative unreachable/unused-code
elimination; the astronomical core and native calculator sources are unchanged.
"""
from pathlib import Path
import subprocess,gzip,argparse,hashlib,json,re,base64
ROOT=Path(__file__).resolve().parents[1]
parser=argparse.ArgumentParser();parser.add_argument('--check',action='store_true');parser.add_argument('--terser',default='terser');args=parser.parse_args()
version=subprocess.check_output([args.terser,'--version'],text=True).strip();assert version=='terser 5.51.4',version
specs={
 'assets/dist/aq-bundle-js2-bdeaca2ae4.js':'assets/js/aq-home-core.min.js',
 'assets/js/aq-home-runtime-7.js':'assets/js/aq-home-runtime-7.min.js',
 'assets/js/aq-home-runtime-8.js':'assets/js/aq-home-runtime-8.min.js',
 'assets/js/aq-home-runtime-10.js':'assets/js/aq-home-runtime-10.min.js',
 'assets/js/aq-home-runtime-11.js':'assets/js/aq-home-runtime-11.min.js',
 'assets/js/aq-bundle-9-60dd97291b.js':'assets/js/aq-home-forecast.min.js',
 'assets/js/aq-bundle-6-ff60eb33a9.js':'assets/js/aq-home-name-meta.min.js',
 'assets/dist/aq-bundle-js3-1a775b6bf4.js':'assets/js/aq-home-lifepath-meta.min.js',
}
def pack_chiron(raw):
 # Lossless delta-of-delta encoding for the 73,418 daily Chiron samples.
 # Decode the original five-character base36 strings lazily, without changing
 # the interpolation, date range, precision or any other ephemeris logic.
 match=re.search(r'const CHIRON_TAB = "([0-9a-z]+)";',raw)
 assert match and len(match[1])==73418*5
 original=match[1];mod=36**5;prev=vel=0;packed=bytearray()
 for i in range(0,len(original),5):
  x=int(original[i:i+5],36);d=(x-prev+mod//2)%mod-mod//2;dd=d-vel;prev=x;vel=d
  n=2*dd if dd>=0 else -2*dd-1
  while n>=128:packed.append((n&127)|128);n>>=7
  packed.append(n)
 payload=base64.b64encode(packed).decode('ascii')
 replacement='''let CHIRON_TAB;
 const CHIRON_PACKED = "'''+payload+'''";
 function unpackChiron() {
   const bytes=atob(CHIRON_PACKED), mod=60466176, points=[];
   let prev=0,vel=0,n=0,shift=0;
   for(let i=0;i<bytes.length;i++) {
     const b=bytes.charCodeAt(i); n+=(b&127)*Math.pow(2,shift);
     if(b&128){shift+=7;continue;}
     vel+=(n%2)?-(n+1)/2:n/2; prev=((prev+vel)%mod+mod)%mod;
     points.push(prev.toString(36).padStart(5,'0'));n=0;shift=0;
   }
   return points.join('');
 }'''
 raw=raw[:match.start()]+replacement+raw[match.end():]
 assert raw.count('function chironLon(jde) {')==1
 raw=raw.replace('function chironLon(jde) {','function chironLon(jde) {\n    if(!CHIRON_TAB) CHIRON_TAB=unpackChiron();')
 return raw
def generated(path,value):
 if args.check:assert path.read_bytes()==value,str(path)+' stale'
 else:path.write_bytes(value)
# The Home transit worker receives the exact original worker code and an
# independently packed copy of the source engine. Other pages retain their
# existing worker URL and engine.
engine=(ROOT/'assets/js/astro-engine.js').read_text()
engine_packed=pack_chiron(engine).encode()
engine_path='assets/js/astro-engine-home-packed.js'
generated(ROOT/engine_path,engine_packed)
worker=(ROOT/'assets/js/live-sky-compute-worker.js').read_text()
engine_url='/'+engine_path+'?v=sha256-'+hashlib.sha256(engine_packed).hexdigest()[:16]
assert worker.count('/assets/js/astro-engine.js?v=20261222-sky-responsive')==1
worker=worker.replace('/assets/js/astro-engine.js?v=20261222-sky-responsive',engine_url).encode()
worker_path='assets/js/live-sky-home-packed-worker.js'
generated(ROOT/worker_path,worker)
worker_url='/'+worker_path+'?v=sha256-'+hashlib.sha256(worker).hexdigest()[:16]
manifest={}
for src,dest in specs.items():
 source=ROOT/src;target=ROOT/dest
 # Preserve license notices. Terser CLI only formats unless -c/-m supplied.
 raw=source.read_text()
 if dest.endswith('aq-home-name-meta.min.js'):
  # These long name/personal-cycle readings are only consumed by the
  # Life Path result screen. Keep every calculation/export and all native
  # original files; Home's hidden form never renders these readings.
  for name in ['EXTRA_READINGS','EXTRA_DEEP_READINGS','BIRTHDAY_MATURITY_READINGS']:
   raw,n=re.subn(r'(?m)^  const '+name+r' = .+;$','  const '+name+' = {};',raw)
   assert n==1,name
 if dest.endswith('aq-home-lifepath-meta.min.js'):
  # Preserve the data API shape; the complete original dictionary is loaded
  # by the direct Life Path route (or explicit legacy shell), not bare Home.
  marker='/* assets/js/life-path-data.js */'
  assert raw.count(marker)==1 and raw[raw.index(marker):].strip().endswith('})(window);')
  raw=raw[:raw.index(marker)]+'window.AqeeqLifePathData = Object.freeze({});\n'
 if dest.endswith('aq-home-core.min.js'):
  # Long-form Life Path readings are only consumed by the dedicated Life Path
  # result renderer. Bare Home routes to the full native/legacy tool before
  # that renderer can be used; the original source and all readings stay intact.
  for name,empty in [('LP1_SOURCE_SECTIONS','[]'),('LP_COMPLETE_SOURCE','{}'),('LP_MASTER_SOURCE_4_7','{}'),('LP_MASTER_SOURCE_1_3','{}'),('LP1_REVISED_SOURCE','[]')]:
   raw,n=re.subn(r'(?m)^(\s*const '+name+r' = )[^\n]+;',lambda m:m.group(1)+empty+';',raw)
   assert n==1,name
  # Do not reset every dormant section's scroll position on the cold
  # Home bootstrap. The hashchange callback retains its native behavior.
  old='window.addEventListener("hashchange", sgFab); sgFab();'
  assert raw.count(old)==1
  raw=raw.replace(old,'window.addEventListener("hashchange", sgFab); document.body.classList.toggle("aq-signs-open", location.hash === "#signs");')
  raw=pack_chiron(raw)
 if dest.endswith('aq-home-forecast.min.js'):
  # Calculator result banners do not belong to Home. Keep the original
  # component intact in the native reader/calculator bundle.
  start=raw.index('/* ==== assets/js/aq-person-card.js ==== */')
  stop=raw.index('/* ==== assets/js/aq-wheel-sky.js ==== */',start)
  raw=raw[:start]+raw[stop:]
  # The later results-banner bootstrap is also native-calculator-only. It
  # sees the hidden legacy form fields in Home and otherwise downloads a
  # substantial script and stylesheet for UI that cannot be shown here.
  start=raw.index('/* Shared reference-matrix banner. Loaded once by every calculator shell. */')
  assert raw[start:].strip().endswith('})();') and raw[start:].count('chart-result-banner.js')==1
  assert raw[start:].count('(function () {')==1
  raw=raw[:start]
  assert raw.count('/assets/js/live-sky-compute-worker.js?v=20261222-sky-responsive')==1
  raw=raw.replace('/assets/js/live-sky-compute-worker.js?v=20261222-sky-responsive',worker_url)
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
  # The root's explicit direction is the carousel's logical direction;
  # reading computed style at startup forced a full-page style recalculation.
  old="function sgn() { return getComputedStyle(document.documentElement).direction === 'rtl' ? 1 : -1; }"
  new="function sgn() { return (document.documentElement.dir || getComputedStyle(document.documentElement).direction) === 'rtl' ? 1 : -1; }"
  assert raw.count(old)==1
  raw=raw.replace(old,new)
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
 command=[args.terser,'--comments','/@license|@preserve|^!/']
 if dest.endswith(('aq-home-runtime-7.min.js','aq-home-forecast.min.js')):
  # No symbol/property mangling, no top-level elimination, no mathematical
  # folding/reassociation. Only remove unreachable or unused local work.
  command+=['--compress','defaults=false,dead_code=true,unused=true,side_effects=true,keep_fnames=true,keep_classnames=true']
 result=subprocess.run(command,input=raw.encode(),check=True,stdout=subprocess.PIPE).stdout
 if args.check:assert target.read_bytes()==result,f'{dest} stale'
 else:target.write_bytes(result)
 manifest[src]={'sourceSha256':hashlib.sha256(source.read_bytes()).hexdigest(),'output':dest,'outputSha256':hashlib.sha256(result).hexdigest()}
 print(dest,len(source.read_bytes()),'->',len(result),'gzip',len(gzip.compress(source.read_bytes())),'->',len(gzip.compress(result)))

path=ROOT/'assets/data/home-minified-manifest.json';text=json.dumps(manifest,indent=2)+'\n'
if args.check:assert path.read_text()==text,'minified Home manifest stale'
else:path.write_text(text)
