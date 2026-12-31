#!/usr/bin/env python3
"""Mount active date controls on supported canonical calculator routes.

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
ROUTES={'life-path':NAME,'destiny-matrix':'native-matrix-date-selects.js','destiny-matrix-compatibility':'native-matrix-compat-date-selects.js','destiny-matrix-child':'native-matrix-child-date-selects.js','natal-chart':'native-natal-chart-date-selects.js','vedic-chart':'native-vedic-chart-date-selects.js','karmic-tail':'native-karmic-date-selects.js','nine-star-ki':'native-kigaku-date-selects.js','saju':'native-saju-date-selects.js','zi-wei-dou-shu':'native-ziwei-date-selects.js','gene-keys':'native-gk-date-selects.js','tree-of-life':'native-tol-date-selects.js','name-numerology':'native-name-numerology-date-selects.js','vedic-ashtakavarga':'native-ashtakavarga-date-selects.js','vedic-d9-navamsa':'native-navamsa-date-selects.js','vedic-d10-dashamsha':'native-dashamsha-date-selects.js'}

def module_bytes(slug=SLUG):
    if slug not in ROUTES:raise ValueError('Unsupported date module route')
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
        if slug=='destiny-matrix':
            b=b.replace('Life Path','Matrix').replace('lifePathScope','matrixScope').replace('life-path','destiny-matrix').replace('#lifepath','#matrix').replace("scope.id === 'lifepath'","scope.id === 'matrix'")
        if slug=='destiny-matrix-compatibility':
            b=b.replace('Life Path needs one date picker','Matrix compatibility needs two date pickers').replace('lifePathScope','matrixCompatScope').replace('life-path','destiny-matrix-compatibility').replace('#lifepath','#matrix-compat').replace("scope.id === 'lifepath'","scope.id === 'matrix-compat'")
        if slug=='destiny-matrix-child':
            b=b.replace('Life Path','Matrix child').replace('lifePathScope','matrixChildScope').replace('life-path','destiny-matrix-child').replace('#lifepath','#matrix-child').replace("scope.id === 'lifepath'","scope.id === 'matrix-child'")
        if slug=='natal-chart':
            b=b.replace('Life Path needs one date picker','Western natal chart needs its date and time pickers').replace('lifePathScope','natalScope').replace('life-path','natal-chart').replace('#lifepath','#chart').replace("scope.id === 'lifepath'","scope.id === 'chart'")
        if slug=='vedic-chart':
            b=b.replace('Life Path needs one date picker','Vedic natal chart needs its date and time pickers').replace('lifePathScope','vedicScope').replace('life-path','vedic-chart').replace('#lifepath',r'#astro-maps\/sidereal').replace("scope.id === 'lifepath'","scope.id === 'astro-maps'")
        if slug=='vedic-ashtakavarga':
            b=b.replace('Life Path needs one date picker','Vedic natal chart needs its date and time pickers').replace('lifePathScope','ashtaScope').replace('life-path','vedic-ashtakavarga').replace('#lifepath',r'#astro-maps\/sidereal').replace("scope.id === 'lifepath'","scope.id === 'astro-maps'")
            b=b.replace(r"window.AqNativeRoute.hash === '#astro-maps\/sidereal' &&",r"window.AqNativeRoute.hash === '#astro-maps\/sidereal' && window.AqNativeRoute.params?.vedic==='ashtakavarga' && !new URLSearchParams(location.search).has('vedic') &&")
        if slug=='vedic-d9-navamsa':
            b=b.replace('Life Path needs one date picker','Vedic natal chart needs its date and time pickers').replace('lifePathScope','navamsaScope').replace('life-path','vedic-d9-navamsa').replace('#lifepath',r'#astro-maps\/sidereal').replace("scope.id === 'lifepath'","scope.id === 'astro-maps'")
            b=b.replace(r"window.AqNativeRoute.hash === '#astro-maps\/sidereal' &&",r"window.AqNativeRoute.hash === '#astro-maps\/sidereal' && window.AqNativeRoute.params?.vedic==='c:9' && !new URLSearchParams(location.search).has('vedic') &&")
        if slug=='vedic-d10-dashamsha':
            b=b.replace('Life Path needs one date picker','Vedic natal chart needs its date and time pickers').replace('lifePathScope','dashamshaScope').replace('life-path','vedic-d10-dashamsha').replace('#lifepath',r'#astro-maps\/sidereal').replace("scope.id === 'lifepath'","scope.id === 'astro-maps'")
            b=b.replace(r"window.AqNativeRoute.hash === '#astro-maps\/sidereal' &&",r"window.AqNativeRoute.hash === '#astro-maps\/sidereal' && window.AqNativeRoute.params?.vedic==='c:10' && !new URLSearchParams(location.search).has('vedic') &&")
        if slug=='karmic-tail':
            b=b.replace('Life Path','Karmic Tail').replace('lifePathScope','karmicScope').replace('life-path','karmic-tail').replace('#lifepath','#karmic').replace("scope.id === 'lifepath'","scope.id === 'karmic'")
        if slug=='nine-star-ki':
            b=b.replace('Life Path needs one date picker','Nine Star Ki needs its date and time pickers').replace('lifePathScope','kigakuScope').replace('life-path','nine-star-ki').replace('#lifepath','#kigaku').replace("scope.id === 'lifepath'","scope.id === 'kigaku'")
        if slug=='saju':
            b=b.replace('Life Path needs one date picker','Saju needs its date and time pickers').replace('lifePathScope','sajuScope').replace('life-path','saju').replace('#lifepath','#saju').replace("scope.id === 'lifepath'","scope.id === 'saju'")
        if slug=='zi-wei-dou-shu':
            b=b.replace('Life Path needs one date picker','Zi Wei needs its date and time pickers').replace('lifePathScope','ziweiScope').replace('life-path','zi-wei-dou-shu').replace('#lifepath','#ziwei').replace("scope.id === 'lifepath'","scope.id === 'ziwei'")
        if slug=='gene-keys':
            b=b.replace('Life Path needs one date picker','Gene Keys needs its date and time pickers').replace('lifePathScope','gkScope').replace('life-path','gene-keys').replace('#lifepath','#gk').replace("scope.id === 'lifepath'","scope.id === 'gk'")
        if slug=='tree-of-life':
            b=b.replace('Life Path needs one date picker','Tree of Life needs its date and time pickers').replace('lifePathScope','tolScope').replace('life-path','tree-of-life').replace('#lifepath','#tol').replace("scope.id === 'lifepath'","scope.id === 'tol'")
        if slug=='name-numerology':
            b=b.replace('Canonical Life Path','Canonical Name Numerology').replace('lifePathScope','nameNumerologyScope').replace('life-path','name-numerology')
        if src.count(a)!=1:raise ValueError('Date selector anchor changed')
        src=src.replace(a,b,1)
    if slug=='name-numerology':
        src+="\n/* Name-only legacy insert race guard: both the tree and the menu historically\n   append after the same summary node. Keep the established tree-before-menu\n   document order, irrespective of which asynchronous renderer completes first.\n   This does not affect /life-path/, other routes or any reading calculation. */\n(function(){\n  if(!/^\\/name-numerology\\/(?:index\\.html)?$/.test(location.pathname)||\n      window.AqNativeRoute?.hash!=='#lifepath'||!/^(#lifepath)?$/.test(location.hash)||\n      ['legacy','print','pdf','embed','download','checkout','payment','result'].some(k=>new URLSearchParams(location.search).has(k)))return;\n  function run(){\n    const host=document.getElementById('lpresult');if(!host)return;\n    const sync=()=>{\n      if(!/^(#lifepath)?$/.test(location.hash)){ob.disconnect();return;}\n      const tree=host.querySelector(':scope > .lptree-root'),menu=host.querySelector(':scope > .lpg');\n      if(tree&&menu&&(menu.compareDocumentPosition(tree)&Node.DOCUMENT_POSITION_FOLLOWING))host.insertBefore(tree,menu);\n    };\n    const ob=new MutationObserver(sync);ob.observe(host,{childList:true});\n    window.addEventListener('hashchange',sync,true);sync();\n  }\n  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run,{once:true});else run();\n})();\n"
    return src.encode()

def stage_route_dates(page,slug):
    if slug not in ROUTES:return page
    name=ROUTES[slug]
    tag='<script defer src="/assets/js/'+name+'?v=sha256-'+hashlib.sha256(module_bytes(slug)).hexdigest()[:16]+'"></script>'
    page=re.sub(r'<script defer src="/assets/js/'+re.escape(name)+r'(?:\?[^"]*)?"></script>','',page)
    page,n=re.subn(r'<script\b[^>]+src="[^"]*aq-native-runtime-7\.min\.js(?:\?[^"]*)?"[^>]*></script>',lambda m:tag+m.group(),page,count=1)
    if n!=1:raise ValueError('Missing native runtime 7 date module anchor')
    return page

def main():
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('--check',action='store_true');args=p.parse_args()
    for slug,name in ROUTES.items():
        dest=ROOT/'assets/js'/name;path=ROOT/slug/'index.html';old=path.read_text();new=stage_route_dates(old,slug)
        if args.check:
            assert dest.read_bytes()==module_bytes(slug),dest
            assert new==old,path
            assert all(name not in (ROOT/other/'index.html').read_text() for other in ['destiny-matrix','destiny-matrix-child','destiny-matrix-compatibility','life-path','life-path-compatibility','natal-chart','vedic-chart','karmic-tail','nine-star-ki','saju','zi-wei-dou-shu','gene-keys','tree-of-life','name-numerology','vedic-ashtakavarga','vedic-d9-navamsa','vedic-d10-dashamsha'] if other!=slug)
        else:dest.write_bytes(module_bytes(slug));path.write_text(new)
        print(slug+' route-local date module matches historical source; no native form removed')

if __name__=='__main__':main()
