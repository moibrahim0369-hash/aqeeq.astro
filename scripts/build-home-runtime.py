#!/usr/bin/env python3
"""Build a Home-only runtime from approved existing bundles.
Sections removed below are full calculator/result UIs, not calculation engines,
account, navigation, current forecasts, article search, or payment flows.
Native pages and explicit legacy routes continue loading the original bundles.
"""
from pathlib import Path
import re,sys
ROOT=Path(__file__).resolve().parents[1]
ASSETS=ROOT/'assets/js'
SPECS={
 'aq-bundle-7-7c0095ea3d.js':('aq-home-runtime-7.js',{
    'matrix-authored-completion','matrix-additions','matrix-report-map','matrix-method-adapter',
    'numerology-matrix','matrix-modes','matrix-sheet','lifepath-sheet','chart-sheet',
    'vedic-pratyantar','vedic-ashtakavarga','vedic-shadbala','vedic-varshaphala','vedic-hub',
    'astro-result-view','year2027-core','year2027-checkout','year2027-reading-model','year2027-export','year2027',
    'natal-view','natal-dashboard','interpretation-library','life-path-view','lp-accordion','lifepath-chapters',
    'compat-polish','compat-ui','matrix-ui','lp-knowledge','lifepath-modes','energy-secrets',
    # The recovery bundle duplicates the geo/date UI included later in this
    # same bundle; it is needed only by the independent natal form.
    'natal-controls-recovery','age-map','matrix-loader','vedic-narratives',
    'vedic-chart','astro-texts','chart-adv'}),
 'aq-bundle-8-5c747a668f.js':('aq-home-runtime-8.js',{
    'kigaku-engine','ziwei-engine','kg-texts','maps2-kigaku','zw-texts','maps2-ziwei'}),
 # The Gene Keys and Tree of Life controllers otherwise boot four seconds
 # after load, even when their sections are absent. Native/legacy routes
 # retain their full original bundle.
 'aq-bundle-10-e3d3d5254c.js':('aq-home-runtime-10.js',{'gk-main','tol-main'}),
 'aq-bundle-11-8ea9d1d92b.js':('aq-home-runtime-11.js',{
    'year2027-detail','year2027-parts','year2027-more','vedic-doshas-core','vedic-doshas-data','vedic-doshas-ui','vedic-pairs-inchart',
    'moon-drag-fix-v1','sky-sheet-glass-v1','sky-cta-v1','sky-read-v1','aq-style-preview','chart-patterns-tab-v1'}),
}
MARK=re.compile(r'/\*\s*(?:====\s*)?(assets/js/[^*]+?\.js)\s*(?:====)?\s*\*/')
for name,(target,skip) in SPECS.items():
 s=(ASSETS/name).read_text(); matches=list(MARK.finditer(s)); found=set()
 out=[s[:matches[0].start()]]
 for i,m in enumerate(matches):
  n=Path(m.group(1)).stem
  end=matches[i+1].start() if i+1<len(matches) else len(s)
  if n in skip:found.add(n)
  else:
   part=s[m.start():end]
   if n=='sky-world-chart':
    # Preserve the original Home/modal glyph upgrader without constructing or
    # polling the full offscreen legacy sky chart. Its route loads the original.
    start=part.index('  var CHAR_KEY = null;')
    stop=part.index('  var skyTimer = 0, initTries = 0;',start)
    part='/* assets/js/sky-world-chart.js — Home glyphs only */\n(function () {\n'+part[start:stop]+'})();\n;\n'
   if n=='extended-astro-charts':
    # Preserve the actual exported chart functions (used by the account's
    # "For you" readings). The hidden calculator UI and DOM watchers only
    # belong to its native/explicit legacy route.
    norm_source='const $=(q,r=document)=>r.querySelector(q),norm=x=>((x%360)+360)%360,delta=(a,b)=>((a-b+540)%360)-180;'
    assert norm_source in part
    def slice_exact(a,b):
     start=part.index(a);return part[start:part.index(b,start)]
    copy=slice_exact('  function mountCopy(host,title){','  const attachTransitCopy=')
    engine=slice_exact('  function engineChart(utcMs,natal){','  function natalHouseFor(')
    sidereal=slice_exact('  function ayanamsa(jde){','  function renderChart(')
    export='  window.AqEam={engineChart,siderealChart,ayanamsa,norm,vedicSky:Astro.vedicSky,siderealLongitudeAt:Astro.siderealLongitudeAt};'
    assert export in part
    part='/* assets/js/extended-astro-charts.js — exact shared exports only */\n(()=>{\n'+norm_source+'\n'+copy+engine+sidereal+export+'\n})();\n;\n'
   # These panels are permanently hidden on the approved Home. Keep shared
   # exports, but do not build their hidden DOM, rasterize moons, or poll.
   replacements={
    # The legacy offer strip is explicitly display:none in approved Home CSS.
    # Do not construct it or force layout with offsetWidth on first paint.
    'home-batch3': [("buildRot(); buildReports(); buildKarmic(); watchMatrix(); syncMe();", "buildReports(); buildKarmic(); watchMatrix(); syncMe();")],
    # --aq-hdr applies to interior calculator/reading sheets, never Home.
    # Measure only when an interior same-shell route is active; ResizeObserver
    # and hashchange still update the value when actually needed.
    'top-gap': [("  function set() {\n", "  function set() {\n    if (/^(#home)?$/.test(location.hash)) return;\n")],
    'daily-banner': [('window.AqeeqMoon = moonSvg;', 'window.AqeeqMoon = moonSvg;\n  return;')],
    'home-v2': [("window.scrollY || root.scrollTop", "typeof window.scrollY === 'number' ? window.scrollY : root.scrollTop"),("var card = $('#aqh-energy'); if (!card) return;", "var card = $('#aqh-energy'); if (!card || document.documentElement.hasAttribute('data-aq-home-stable')) return;"),
      ("root.classList.add('aqh-js');", "root.classList.add('aqh-js','aqh-ready');\n    $$('.aqh-reveal').forEach(function(e){e.classList.add('is-in');});\n    window.__aqhObserve=function(e){e.classList.add('is-in');}; return;")],
    # The Home shell retains the old hidden invest section; requesting its
    # product price during Home load causes needless remote network work.
    # On a real invest route, read the current product price exactly as before.
    'invest-page': [("window.addEventListener('load', price);", "function priceOnInvest(){if(location.hash==='#invest')price();}\n  window.addEventListener('load', priceOnInvest);\n  window.addEventListener('hashchange', priceOnInvest);")],
    'nav-unified': [("var nav = document.getElementById('aqn-bnav'); if (!nav) return;", "var nav = document.getElementById('aqn-bnav'); if (!nav || document.documentElement.hasAttribute('data-aq-home-stable')) return;")],
    'home-notes3': [("var max = nav.scrollWidth - nav.clientWidth, pos = Math.abs(nav.scrollLeft);\n      var visible = getComputedStyle(nav).display !== 'none';", "var visible = !matchMedia('(max-width:1099px)').matches && getComputedStyle(nav).display !== 'none';\n      if (!visible) { b.classList.remove('is-on'); return; }\n      var max = nav.scrollWidth - nav.clientWidth, pos = Math.abs(nav.scrollLeft);")],
   }
   for old,new in replacements.get(n,[]):
    assert part.count(old)==1, f'{name}/{n}: missing or ambiguous patch'
    part=part.replace(old,new)
   out.append(part)
 if found!=skip:raise ValueError(f'{name}: missing {skip-found}')
 text='/* Generated by scripts/build-home-runtime.py. Use original bundle for legacy routes. */\n'+''.join(out)
 path=ASSETS/target
 if '--check' in sys.argv:
  assert path.read_text()==text,f'{target} is stale'
 else:path.write_text(text)
 print(name,len(s.encode()),'->',len(text.encode()),target)

# Smaller Home variants: remove native-only result polish; leave original
# files available to all direct calculator and explicit legacy entries.
for source,target,spans in [
 ('aq-lite.js','aq-home-lite.js',[('/* مسار الحياة: تحميل طبقة الكروت البيضاء الزجاجية','')]),
 ('aq-header-clearance.js','aq-home-header-clearance.js',[('/* These chart sheets were the remaining ones','/* Only the account shell contains'),('/* The current Life Path reading replaces','')]),
]:
 text=(ASSETS/source).read_text()
 for start,end in spans:
  a=text.index(start);b=text.index(end,a) if end else len(text);text=text[:a]+text[b:]
 path=ASSETS/target
 if '--check' in sys.argv:assert path.read_text()==text,f'{target} is stale'
 else:path.write_text(text)
 print(source,'->',target,len(text.encode()))

# The stable Home already has a static header. The Join control's verified
# 36 px target doesn't need a synchronous layout pass just to set min-height.
# All resize/route-change and native accessibility checks remain original.
import hashlib,json
source='aq-bundle-5-4c91864fb7.js';target='aq-home-touch-pwa.js'
raw=(ASSETS/source).read_text()
old="test(location.hash)){pad();return;}"
new="test(location.hash)){var join=document.querySelector('.aqh-join');if(join)join.style.setProperty('min-height','36px','important');return;}"
assert raw.count(old)==1
light=raw.replace(old,new)
path=ASSETS/target
if '--check' in sys.argv:assert path.read_text()==light,f'{target} stale'
else:path.write_text(light)
native='<script src="assets/js/'+source+'?v=sha256-'+hashlib.sha256(raw.encode()).hexdigest()[:16]+'" defer></script>'
home='<script src="assets/js/'+target+'?v=sha256-'+hashlib.sha256(light.encode()).hexdigest()[:16]+'" defer></script>'
loader='<script id="aq-home-touch-demand">(function(){var home=/^\\/(?:index\\.html)?$/.test(location.pathname)&&/^(#|#home)?$/.test(location.hash)&&!new URLSearchParams(location.search).has("legacy");document.write(home?'+json.dumps(home.replace('</script>','<\\/script>'))+':'+json.dumps(native.replace('</script>','<\\/script>'))+');})();</script>'
# JSON doubles the escaped close tag for JS. Use a single escape so the
# parser writes the real closing tag, not a literal backslash.
loader=loader.replace('<\\\\/script>','<\\/script>')
index=ROOT/'index.html';s=index.read_text()
pattern=r'<script id="aq-home-touch-demand">.*?</script>'
out=re.sub(pattern,lambda _:loader,s,count=1,flags=re.S) if re.search(pattern,s,re.S) else s.replace(native,loader,1)
assert 'id="aq-home-touch-demand"' in out
if '--check' in sys.argv:assert out==s,'Home touch loader stale'
else:index.write_text(out)
