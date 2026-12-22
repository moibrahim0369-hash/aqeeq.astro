"""Keep native calculator/sky/sign CSS off the cold Home route.

Each excluded component was observed with zero rule matches during a mobile
Home interaction pass (menu, search, forecast, transit details, account and
map directory). The base components also match no recorded opening selector
at mobile/desktop. Only explicit route-specific modules are excluded; shared
modal, account, navigation, articles, fonts, and all global/keyframe rules
remain. The unmodified original files are used by native and legacy routes.
"""
from pathlib import Path
import re
import tinycss2 as css

BASE={
 'aq-home-base-1.css': {'personal-transits','matrix-page','extended-astro-charts','natal-view','natal-page','lifepath-desktop','lifepath-final','lifepath-unify','natal-dashboard','chiron-extensions','life-path','life-path-dashboard','synastry-page','lifepath-page','name_readings'},
 'aq-home-base-2.css': {'lifepath-vivid','compat-ui','matrix-compat','matrix-authored-completion'},
}
OTHER={
 'aq-home-sky-critical-a.css': {'horo-page','signs-lists','sky-top','sky-tabs','sky-planets-c','sky-influence-tiles','sky-day-v2'},
 'aq-home-sky-critical-b.css': {'signs-more-flat','signs-shortcuts','aq-person-card','lp-challenges-compact'},
 'aq-bundle-7-7796054c05.css': {'signs-split','sign-traits'},
 'aq-bundle-16-2d53a6f157.css': {'signs-unify','sky-tidy'},
 'aq-bundle-12-5a739b190f.css': set(),
}
MARK=re.compile(r'\.aqsrc\{--f:([^}]+)\}|/\* ==== ([^*]+?) ==== \*/')
GLOBAL={'keyframes','-webkit-keyframes','font-face','property','counter-style','font-feature-values','font-palette-values','page','namespace','import','charset'}
NEST={'media','supports','layer','container','scope','starting-style'}

def global_rules(rules):
 out=[]
 for r in rules:
  if r.type=='at-rule':
   if r.lower_at_keyword in GLOBAL or (r.lower_at_keyword=='layer' and r.content is None):out.append(r)
   elif r.lower_at_keyword in NEST and r.content is not None:
    inner=global_rules(css.parse_rule_list(r.content,skip_comments=True,skip_whitespace=True))
    if inner:
     r.content=css.parse_component_value_list(css.serialize(inner));out.append(r)
 return out

def selector_groups(tokens):
 # Commas inside :is(), :not() and attribute blocks are nested tokens.
 groups=[[]]
 for t in tokens:
  if t.type=='literal' and t.value==',':groups.append([])
  else:groups[-1].append(t)
 return groups

def route_descendants(rule, prefix):
 # Keep every rule that can affect the shell, #sgs-sheet, the hidden root
 # itself or another sibling. Only remove descendants of the native panel.
 if rule.type=='qualified-rule':
  return all(re.match(prefix, selector)
             and not re.search(r'[+~]',selector)
             for selector in (css.serialize(g).strip() for g in selector_groups(rule.prelude)))
 if rule.type=='at-rule' and rule.lower_at_keyword=='media' and rule.content is not None:
  children=css.parse_rule_list(rule.content,skip_comments=True,skip_whitespace=True)
  return bool(children) and all(route_descendants(r,prefix) for r in children)
 return False

def trim_route_descendants(body,prefix):
 # Retain the byte-exact raw slices of rules we keep, including any
 # existing malformed rule. Do not serialize the legacy stylesheet.
 lines=body.splitlines(keepends=True);offsets=[0]
 for line in lines:offsets.append(offsets[-1]+len(line))
 rules=css.parse_stylesheet(body,skip_comments=True,skip_whitespace=True)
 starts=[offsets[r.source_line-1]+r.source_column-1 for r in rules]+[len(body)]
 return body[:starts[0]]+''.join(body[starts[i]:starts[i+1]] for i,r in enumerate(rules) if not route_descendants(r,prefix))

def dedup_forecast(text):
 # The older bundle accidentally includes the exact same entire forecast
 # module twice. Its second occurrence has the final cascade position.
 # Only deduplicate if byte-equivalent and no order-sensitive at-rules
 # (e.g. @layer / @import / @namespace) have been introduced.
 matches=list(MARK.finditer(text))
 parts=[text[m.start():matches[i+1].start() if i+1<len(matches) else len(text)] for i,m in enumerate(matches)]
 duplicates=[i for i,m in enumerate(matches) if Path(m[1] or m[2]).stem=='home-daily-moonly']
 assert len(duplicates)==2 and parts[duplicates[0]]==parts[duplicates[1]],'forecast duplicate changed'
 body=text[matches[duplicates[0]].end():matches[duplicates[0]+1].start()]
 rules=css.parse_stylesheet(body,skip_comments=True,skip_whitespace=True)
 assert all(r.type=='qualified-rule' or (r.type=='at-rule' and r.lower_at_keyword in {'media','font-face','keyframes'}) for r in rules)
 return text[:matches[0].start()]+''.join(p for i,p in enumerate(parts) if i!=duplicates[0])

def trim(name,text):
 if name=='aq-bundle-12-5a739b190f.css':return dedup_forecast(text)
 excluded=(BASE|OTHER)[name];matches=list(MARK.finditer(text));seen=set();out=[text[:matches[0].start()]]
 for i,m in enumerate(matches):
  end=matches[i+1].start() if i+1<len(matches) else len(text)
  module=Path(m[1] or m[2]).stem
  if module in excluded:
   seen.add(module);body=text[m.end():end]
   # Never remove a global root/theme declaration or a stylesheet with an
   # obvious Home/account/for-you selector from the approved allowlist.
   assert not re.search(r':root|#home\b|#account\b|#for-you\b|#individual\b',body),module
   out.append(m[0]+css.serialize(global_rules(css.parse_stylesheet(body,skip_comments=True,skip_whitespace=True)))+'\n')
  elif name=='aq-bundle-7-7796054c05.css' and module=='signs-old-look':
   out.append(m[0]+trim_route_descendants(text[m.end():end],r'(?:html\s+body\s+)?#signs(?:\s|>)'))
  elif name=='aq-home-sky-critical-a.css' and module=='sky-layout':
   # Keep the shared sky-reading sheet; discard only unreachable panel descendants.
   out.append(m[0]+trim_route_descendants(text[m.end():end],r'(?:html\s+body\s+)?#sky(?:\s|>)'))
  elif name=='aq-bundle-7-7796054c05.css' and module=='home-old-sky-look':
   # The retired energy carousel does not initialize on the stable root.
   # Keep its own root visibility and every non-carousel selector.
   out.append(m[0]+trim_route_descendants(text[m.end():end],r'html\s+body\s+#home\.aqh\s+\.aqh-skyb\s+#aqh-energy(?:\s|>)'))
  else:out.append(text[m.start():end])
 assert seen==excluded,(name,excluded-seen)
 return ''.join(out)
