#!/usr/bin/env python3
"""Mount only Life Path's date controls on initial canonical entry.

The shared historical bundle contains byte-identical copies of date-selects.js.
Install a mechanically derived route-local module immediately before that bundle;
its existing duplicate guard prevents extra listeners. On the first legacy route
transition restore all date controls with the original code, preserving raw form
fields, stored values, validation, account and calculations.
"""
from pathlib import Path
import hashlib,re,argparse
ROOT=Path(__file__).resolve().parents[1]
SLUG='life-path'; NAME='native-lifepath-date-selects.js'

def module_bytes():
    src=(ROOT/'assets/js/date-selects.js').read_text()
    bundle=(ROOT/'assets/js/aq-bundle-7-7c0095ea3d.js').read_text()
    if bundle.count(src)!=2: raise ValueError('Date selector source no longer matches both shared copies')
    swaps=[('''  function runAll() {
    var homeOnly =''','''  // Canonical Life Path needs one date picker initially. Keep every raw
  // field and handler; mount original sibling pickers before legacy navigation.
  var lifePathScope = /^\\/life-path\\/(?:index\\.html)?$/.test(location.pathname) &&
    !!window.AqNativeRoute && window.AqNativeRoute.hash === '#lifepath' &&
    /^(#lifepath)?$/.test(location.hash) &&
    !['legacy','print','pdf','embed','download','checkout','payment','result'].some(function(k){return new URLSearchParams(location.search).has(k)});
  function runAll() {
    if(lifePathScope && !/^(#lifepath)?$/.test(location.hash)) lifePathScope = false;
    var homeOnly ='''),('''      var sec = homeOnly && inp.closest('main > section.sec');
      return !sec || sec.id === 'home';''','''      if(lifePathScope){var scope = inp.closest('section.sec');return !scope || scope.id === 'lifepath';}
      var sec = homeOnly && inp.closest('main > section.sec');
      return !sec || sec.id === 'home';'''),('''  setTimeout(runAll, 1200);''','''  if(lifePathScope){window.addEventListener('hashchange',runAll,true);window.addEventListener('popstate',runAll,true);}
  setTimeout(runAll, 1200);''')]
    for a,b in swaps:
        if src.count(a)!=1:raise ValueError('Date selector anchor changed')
        src=src.replace(a,b,1)
    return src.encode()

def stage_lifepath_dates(page,slug):
    if slug!=SLUG:return page
    tag='<script defer src="/assets/js/'+NAME+'?v=sha256-'+hashlib.sha256(module_bytes()).hexdigest()[:16]+'"></script>'
    page=re.sub(r'<script defer src="/assets/js/'+re.escape(NAME)+r'(?:\?[^"]*)?"></script>','',page)
    page,n=re.subn(r'<script\b[^>]+src="[^"]*aq-native-runtime-7\.min\.js(?:\?[^"]*)?"[^>]*></script>',lambda m:tag+m.group(),page,count=1)
    if n!=1:raise ValueError('Missing native runtime 7 date module anchor')
    return page

def main():
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('--check',action='store_true');args=p.parse_args()
    dest=ROOT/'assets/js'/NAME;path=ROOT/SLUG/'index.html';old=path.read_text();new=stage_lifepath_dates(old,SLUG)
    if args.check:
        assert dest.read_bytes()==module_bytes(),dest
        assert new==old,path
        assert all(NAME not in (ROOT/slug/'index.html').read_text() for slug in ['destiny-matrix','destiny-matrix-child','destiny-matrix-compatibility','life-path-compatibility','natal-chart','vedic-chart'])
    else:dest.write_bytes(module_bytes());path.write_text(new)
    print('Life Path route-local date module matches historical source; no native form removed')
if __name__=='__main__':main()
