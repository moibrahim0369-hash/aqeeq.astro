#!/usr/bin/env python3
"""Keep the native Sky's original engine, sky UI and shared shell.
Remove only whole unrelated calculator modules from a Sky-only runtime and
only explicit other-panel descendant selectors from its route styles. Native
calculators, Home and legacy routes retain their originals. No rule is
modified if it can match the Sky or a shared modal/shell.
"""
from pathlib import Path
import re,sys,gzip
import tinycss2 as css
from home_route_css import selector_groups,NEST
from native_sky_performance import apply_sky_variants
ROOT=Path(__file__).resolve().parents[1]
JS='aq-bundle-7-7c0095ea3d.js'
SKIP={'age-map','matrix-authored-completion','matrix-additions','matrix-loader','matrix-report-map','matrix-method-adapter','numerology-matrix','matrix-modes','matrix-sheet','lifepath-sheet','chart-sheet','vedic-pratyantar','vedic-ashtakavarga','vedic-shadbala','vedic-varshaphala','vedic-hub','astro-result-view','year2027-core','year2027-checkout','year2027-reading-model','year2027-export','year2027','natal-view','natal-dashboard','interpretation-library','life-path-view','lp-accordion','lifepath-chapters','compat-polish','compat-ui','matrix-ui','lp-knowledge','lifepath-modes'}
OTHER_PANELS={'home','chart','matrix','lifepath','astro-maps','signs','year2027','compat','lifepath-compat','matrix-compat','matrix-child','karmic','gk','tol','quick','saju','kigaku','ziwei'}
CSS_FILES=['aq-bundle-1-37dac89bcd.css','aq-bundle-2-eeba0065cc.css','aq-bundle-4-187d4d53aa.css']
# Only native Sky documents that already use direct navigation are included.
PAGES=['live-sky/index.html','live-sky/moon-today/index.html','live-sky/transits/index.html','live-sky/retrogrades/index.html','live-sky/planets/jupiter/index.html']
CHECK='--check' in sys.argv

def emit(path,data):
 if CHECK:assert path.read_bytes()==data, str(path)+' stale'
 else:path.write_bytes(data)

def skip_selector(g):
 # Require an explicit unavailable section ancestor. Preserve hidden-root
 # declarations, sibling selectors, and functional classification involving
 # more than one possible section. The remaining selector is unchanged.
 if any(t.type=='literal' and t.value in ('+','~','|') for t in g):return False
 for i,t in enumerate(g):
  if t.type=='hash' and t.is_identifier and t.value in OTHER_PANELS:
   # A whitespace/child combinator following the section compound proves
   # that the rule selects a descendant rather than the section root.
   return any((u.type=='literal' and u.value=='>') or u.type=='whitespace' and any(v.type not in ('whitespace','comment') for v in g[j+1:]) for j,u in enumerate(g[i+1:],i+1))
 return False

def filter_rules(rules):
 out=[]
 for r in rules:
  if r.type=='qualified-rule':
   groups=selector_groups(r.prelude);left=[g for g in groups if not skip_selector(g)]
   if not left:continue
   if len(left)!=len(groups):r.prelude=css.parse_component_value_list(','.join(css.serialize(g) for g in left))
  elif r.type=='at-rule' and r.content is not None and r.lower_at_keyword in NEST:
   r.content=css.parse_component_value_list(css.serialize(filter_rules(css.parse_rule_list(r.content))))
  out.append(r)
 return out

def trim_js(s):
 marks=list(re.finditer(r'/\*\s*(?:====\s*)?(assets/js/[^*]+?\.js)\s*(?:====)?\s*\*/',s));seen=set();out=[s[:marks[0].start()]]
 for i,m in enumerate(marks):
  key=Path(m[1]).stem;end=marks[i+1].start() if i+1<len(marks) else len(s)
  if key in SKIP:seen.add(key)
  else:out.append(s[m.start():end])
 assert seen==SKIP,SKIP-seen
 return ''.join(out)

for f in [JS]+CSS_FILES:
 ext=Path(f).suffix;folder='js' if ext=='.js' else 'css';source=ROOT/'assets'/folder/f;raw=source.read_text();new=trim_js(raw) if ext=='.js' else css.serialize(filter_rules(css.parse_stylesheet(raw)))
 dest=source.with_name(source.stem+'-sky-route'+ext);data=new.encode();emit(dest,data)
 print(f,len(raw.encode())-len(data),'raw bytes saved',len(gzip.compress(raw.encode()))-len(gzip.compress(data)),'gzip bytes')
for p in PAGES:
 path=ROOT/p;old=path.read_text();assert 'data-aq-native-performance' in old
 new=apply_sky_variants(old)
 emit(path,new.encode())
