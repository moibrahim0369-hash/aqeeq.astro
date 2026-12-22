#!/usr/bin/env python3
"""Generate conservative Home-only CSS from the original bundles.
Requires tinycss2==1.4.0. Only selector branches explicitly addressing one of
our unavailable legacy sections are omitted. Sibling combinators are kept,
functional pseudo-classes are not inspected, and declarations are unchanged.
The original styles are restored on legacy/native pages.
"""
import sys,gzip,pathlib
import tinycss2 as css
ROOT=pathlib.Path(__file__).resolve().parents[1]
hidden={'chart','matrix','lifepath','astro-maps','sky','signs','year2027','compat','lifepath-compat','matrix-compat','matrix-child','karmic','gk','tol','quick'}
def safe(s):
 return any(t.type=='hash' and t.is_identifier and t.value in hidden for t in s) and not any(t.type=='literal' and t.value in ('+','~','|') for t in s)
def filt(rules):
 out=[]
 for r in rules:
  if r.type=='qualified-rule':
   groups=[[]]
   for token in r.prelude:
    if token.type=='literal' and token.value==',':groups.append([])
    else:groups[-1].append(token)
   left=[p for p in groups if not safe(p)]
   if not left:continue
   if len(left)!=len(groups):r.prelude=css.parse_component_value_list(','.join(css.serialize(p) for p in left))
  elif r.type=='at-rule' and r.content is not None and r.lower_at_keyword in ('media','supports','layer','container','scope','starting-style'):
   inn=css.parse_rule_list(r.content);r.content=css.parse_component_value_list(css.serialize(filt(inn)))
  out.append(r)
 return out
for i,name in enumerate(['aq-bundle-1-37dac89bcd.css','aq-bundle-2-eeba0065cc.css'],1):
 p=ROOT/'assets/css'/name;s=p.read_text();q=css.serialize(filt(css.parse_stylesheet(s,skip_comments=False,skip_whitespace=False)))
 target=p.with_name('aq-home-base-%d.css'%i)
 if '--check' in sys.argv:
  assert target.read_text()==q, f'{target.name} stale'
 else:target.write_text(q)
 print(name,len(s.encode()),'->',len(q.encode()),'gzip',len(gzip.compress(s.encode())),'->',len(gzip.compress(q.encode())))
