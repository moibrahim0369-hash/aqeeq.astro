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
from native_sky_performance import SKY_PAGES,apply_sky_variants
from sky_moon_mansions import patch_moon
ROOT=Path(__file__).resolve().parents[1]
JS='aq-bundle-7-7c0095ea3d.js'
SKIP={'age-map','matrix-authored-completion','matrix-additions','matrix-loader','matrix-report-map','matrix-method-adapter','numerology-matrix','matrix-modes','matrix-sheet','lifepath-sheet','chart-sheet','vedic-pratyantar','vedic-ashtakavarga','vedic-shadbala','vedic-varshaphala','vedic-hub','astro-result-view','year2027-core','year2027-checkout','year2027-reading-model','year2027-export','year2027','natal-view','natal-dashboard','interpretation-library','life-path-view','lp-accordion','lifepath-chapters','compat-polish','compat-ui','matrix-ui','lp-knowledge','lifepath-modes'}
OTHER_PANELS={'home','chart','matrix','lifepath','astro-maps','signs','year2027','compat','lifepath-compat','matrix-compat','matrix-child','karmic','gk','tol','quick','saju','kigaku','ziwei'}
CSS_FILES=['aq-bundle-1-37dac89bcd.css','aq-bundle-2-eeba0065cc.css','aq-bundle-4-187d4d53aa.css']
RAW_CSS_FILES=['aq-bundle-3-5e3b81ca14.css','aq-bundle-5-b28f25659e.css','aq-bundle-7-7796054c05.css','aq-bundle-9-44d263bd63.css','aq-bundle-12-5a739b190f.css','aq-bundle-16-2d53a6f157.css']
# Only native Sky documents that already use direct navigation are included.
PAGES=SKY_PAGES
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

def remove_raw_rule(r):
 if r.type=='qualified-rule':return all(skip_selector(g) for g in selector_groups(r.prelude))
 if r.type=='at-rule' and r.content is not None and r.lower_at_keyword in NEST:
  children=css.parse_rule_list(r.content,skip_comments=True,skip_whitespace=True)
  return bool(children) and all(remove_raw_rule(x) for x in children)
 return False

def trim_raw_css(s):
 # Some legacy bundles contain invalid rules. Preserve all remaining raw
 # byte slices, including parse errors and every mixed/shared selector;
 # don't reserialize or repair unrelated source. Remove only entire rules
 # whose selector branches exclusively address unavailable descendants.
 offsets=[0]
 for line in s.splitlines(keepends=True):offsets.append(offsets[-1]+len(line))
 rules=css.parse_stylesheet(s,skip_comments=True,skip_whitespace=True)
 if not rules:return s
 starts=[offsets[r.source_line-1]+r.source_column-1 for r in rules]+[len(s)]
 assert starts==sorted(starts)
 return s[:starts[0]]+''.join(s[starts[i]:starts[i+1]] for i,r in enumerate(rules) if not remove_raw_rule(r))

def trim_js(s):
 marks=list(re.finditer(r'/\*\s*(?:====\s*)?(assets/js/[^*]+?\.js)\s*(?:====)?\s*\*/',s));seen=set();out=[s[:marks[0].start()]]
 for i,m in enumerate(marks):
  key=Path(m[1]).stem;end=marks[i+1].start() if i+1<len(marks) else len(s)
  if key in SKIP:seen.add(key)
  else:
   part=s[m.start():end]
   if key=='moon-sheet':part=patch_moon(part)
   if key=='sky-world-chart':
    # Native Sky renders only the selected tab. Chart, planetary cards and
    # Moon remain immediately available, and houses also supply the planet-row labels.
    # The independent interpretation and elements tabs render on demand.
    # The existing calculation/reading functions and legacy behavior stay exact.
    replacements=[
     ('function renderTabs(st) { renderMine(st); renderHouses(st); renderElem(st); }', '''function renderTabs(st) {
      if(!document.documentElement.hasAttribute('data-aq-native-performance')){renderMine(st);renderHouses(st);renderElem(st);return;}
      renderHouses(st); // planet rows read the exact current house mapping from these nodes
      var selected=document.querySelector('#sky .swt-t[aria-selected="true"]');var name=selected&&selected.getAttribute('data-tab');
      if(name==='mine')renderMine(st);else if(name==='elem')renderElem(st);
    }'''),
     ("[].forEach.call(document.querySelectorAll('.swt-p'), function (p) { var hidden=p.id!=='swp-'+name;if(p.hidden!==hidden)p.hidden=hidden; });", "[].forEach.call(document.querySelectorAll('.swt-p'), function (p) { var hidden=p.id!=='swp-'+name;if(p.hidden!==hidden)p.hidden=hidden; });\n    if(nativePerf&&cur)renderTabs(cur);"),
     ("sigs.mine = ''; if (cur) renderMine(cur);", "sigs.mine = ''; if (cur && (!document.documentElement.hasAttribute('data-aq-native-performance') || !document.getElementById('swp-mine').hidden || (mineSheet&&!mineSheet.hidden))) renderMine(cur);"),
    ]
    # The protected text loaders may be at PH-only state on a slow network.
    # House and planet facts are still available; guard optional text maps.
    replacements.extend([
     ('var A = window.AqSky, R = window.AqReadings, sg = A.getSign(), bd = null;', 'var A = window.AqSky, R = window.AqReadings || {}, sg = A.getSign(), bd = null;'),
     ('hasTr = R.TR[k] && R.TR[k][hh - 1];', 'hasTr = R.TR && R.TR[k] && R.TR[k][hh - 1];'),
     ('(R.PH[k] && R.PH[k][hh - 1])', '(R.PH && R.PH[k] && R.PH[k][hh - 1])'),
     ('rt: bd.retro && R.RT[k] ? R.RT[k] :', 'rt: bd.retro && R.RT && R.RT[k] ? R.RT[k] :'),
    ])
    for a,b in replacements:assert part.count(a)==1,a;part=part.replace(a,b)
   # Separate chart/You readers remain on their actual routes. The native Sky
   # navigation redirects those sections, so do not start their protected
   # text requests while the user is simply viewing the Sky. Keep auth/UI
   # lifecycle intact and the original on-demand loaders when active.
   if key=='vedic-narratives':
    a='function prefetch(){';b=a+" if(document.documentElement.hasAttribute('data-aq-native-performance'))return;"
    assert part.count(a)==1;part=part.replace(a,b)
   if key=='you-page':
    a='function loadTexts() {';b=a+"\n    if(document.documentElement.hasAttribute('data-aq-native-performance')&&!/^#for-you(?:$|[/?])/.test(location.hash))return;"
    assert part.count(a)==1;part=part.replace(a,b)
   if key=='you-tab':
    a='function loadAll() {';b=a+"\n    if(document.documentElement.hasAttribute('data-aq-native-performance')&&!/^#for-you(?:$|[/?])/.test(location.hash))return;"
    assert part.count(a)==1;part=part.replace(a,b)
   out.append(part)
 assert seen==SKIP,SKIP-seen
 return ''.join(out)

for f in [JS]+CSS_FILES+RAW_CSS_FILES:
 ext=Path(f).suffix;folder='js' if ext=='.js' else 'css';source=ROOT/'assets'/folder/f;raw=source.read_text();new=trim_js(raw) if ext=='.js' else trim_raw_css(raw) if f in RAW_CSS_FILES else css.serialize(filter_rules(css.parse_stylesheet(raw)))
 dest=source.with_name(source.stem+'-sky-route'+ext);data=new.encode();emit(dest,data)
 print(f,len(raw.encode())-len(data),'raw bytes saved',len(gzip.compress(raw.encode()))-len(gzip.compress(data)),'gzip bytes')
for p in PAGES:
 path=ROOT/p;old=path.read_text();assert 'data-aq-native-performance' in old
 new=apply_sky_variants(old)
 emit(path,new.encode())
