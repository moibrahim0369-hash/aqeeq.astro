#!/usr/bin/env python3
"""Stabilize the existing standalone library/article typography.
The Cairo source fonts are byte-exact WOFF2 assets; no glyphs are redrawn.
The article stylesheet is scoped away from unrelated calculator route IDs.
Requires tinycss2==1.4.0 to regenerate; original content and fonts are untouched.
"""
from pathlib import Path
import base64,gzip,re,sys
import tinycss2 as css
ROOT=Path(__file__).resolve().parents[1]
INACTIVE={'home','chart','matrix','lifepath','astro-maps','sky','signs','year2027','compat','matrix-child','matrix-compat','lifepath-compat','karmic','gk','tol','quick','vedic-match','saju','kigaku','ziwei','pay','admin-pay','nowtr','dfx','dfx-tr'}
def unrelated(tokens):
 return any(t.type=='hash' and t.is_identifier and t.value in INACTIVE for t in tokens) and not any(t.type=='literal' and t.value in ('+','~','|') for t in tokens)
def filt(rules):
 out=[]
 for r in rules:
  if r.type=='qualified-rule':
   groups=[[]]
   for tok in r.prelude:
    if tok.type=='literal' and tok.value==',':groups.append([])
    else:groups[-1].append(tok)
   left=[p for p in groups if not unrelated(p)]
   if not left:continue
   if len(left)!=len(groups):r.prelude=css.parse_component_value_list(','.join(css.serialize(p) for p in left))
  elif r.type=='at-rule' and r.content is not None and r.lower_at_keyword in ('media','supports','layer','container','scope','starting-style'):
   inn=css.parse_rule_list(r.content);r.content=css.parse_component_value_list(css.serialize(filt(inn)))
  out.append(r)
 return out
def data(font):return 'data:font/woff2;base64,'+base64.b64encode((ROOT/'assets/fonts'/font).read_bytes()).decode()
for file in ['library-shelves.css','article-critical.css']:
 p=ROOT/'assets/css'/file;s=p.read_text();q=s
 if file=='article-critical.css':q=css.serialize(filt(css.parse_stylesheet(s,skip_comments=False,skip_whitespace=False)))
 def face(m):
  x=m.group();matched=(file=='library-shelves.css' and re.search(r'font-family\s*:\s*Cairo\b',x)) or (file=='article-critical.css' and re.search(r'font-family\s*:\s*CairoAq\b',x))
  if matched:
   if 'data:font/woff2;base64,' not in x:
    fm=re.search(r'url\(["\']?[^)"\']*(Cairo-var-(?:arabic|latin)\.woff2)["\']?\)',x)
    if fm:x=x[:fm.start()]+f'url("{data(fm.group(1))}")'+x[fm.end():]
   x=re.sub(r'font-display\s*:\s*(?:swap|optional|fallback)', 'font-display: block', x)
  elif file=='article-critical.css' and re.search(r'font-display\s*:\s*swap',x):
   # Late non-body fonts may use an immediate fallback on slow connections,
   # never switch the visible text's face halfway through reading.
   x=re.sub(r'font-display\s*:\s*swap','font-display: optional',x)
  return x
 q=re.sub(r'@font-face\s*\{[^}]*\}',face,q)
 if '--check' in sys.argv:assert q==s,f'{file} not stable'
 else:p.write_text(q)
 print(file,len(s.encode()),'->',len(q.encode()),'gzip',len(gzip.compress(s.encode())),'->',len(gzip.compress(q.encode())))
