"""Defer the unused Home article library on standalone numeric calculators."""
from pathlib import Path
import hashlib,re
ROOT=Path(__file__).resolve().parents[1]
SLUGS={'destiny-matrix','destiny-matrix-child','destiny-matrix-compatibility','life-path','life-path-compatibility'}
NAME='native-numerology-featured-demand.js'
# The numeric documents currently load this specific legacy bundle, not
# aq-native-runtime-9.js. Keep its exact content and widen the two existing
# birth-chart-only guards to cover numeric screens as well. The original
# hashchange listeners resume calculations when the visitor leaves that screen.
RUNTIME_SOURCE='aq-bundle-9-50c9c07729.js'
RUNTIME_TARGET='aq-numerology-runtime-9.js'
OLD_GUARD="return /^\\/natal-chart(?:\\/(?:index\\.html)?)?$/.test(location.pathname) &&\n      (!location.hash || location.hash === '#chart');"
NEW_GUARD="return (window.AqNativeRoute && /^#(?:matrix(?:-child|-compat)?|lifepath(?:-compat)?)(?:$|[/?])/.test(location.hash || window.AqNativeRoute.hash || '')) || ("+OLD_GUARD.removeprefix('return ').removesuffix(';')+");"
def runtime_bytes():
    source=(ROOT/'assets/js'/RUNTIME_SOURCE).read_text()
    if source.count(OLD_GUARD)!=2:raise ValueError('Legacy forecast guards changed')
    return source.replace(OLD_GUARD,NEW_GUARD).encode()

def apply_numerology_featured_demand(page,slug):
    if slug not in SLUGS:return page
    # AQ_FC is defined synchronously in this original bootstrap. Insert the
    # wrapper immediately afterwards, before deferred consumers execute.
    page=re.sub(r'<script\b[^>]*\bsrc="/assets/js/'+re.escape(NAME)+r'(?:\?[^"]*)?"[^>]*>\s*</script>', '',page)
    pattern=r'<script\b[^>]*\bsrc="[^"]*aq-bundle-2-b97f3b5d6e\.js(?:\?[^"]*)?"[^>]*>\s*</script>'
    version=hashlib.sha256((ROOT/'assets/js'/NAME).read_bytes()).hexdigest()[:16]
    tag='<script src="/assets/js/'+NAME+'?v=sha256-'+version+'"></script>'
    page,n=re.subn(pattern,lambda m:m.group()+tag,page,count=1)
    if n!=1: raise ValueError('Missing featured-store bootstrap: '+slug)
    runtime=runtime_bytes()
    version=hashlib.sha256(runtime).hexdigest()[:16]
    pat=r'(?<=/)(?:'+re.escape(RUNTIME_SOURCE)+'|'+re.escape(RUNTIME_TARGET)+r')(?:\?[^"\s<>]*)?(?=")'
    page,n=re.subn(pat,RUNTIME_TARGET+'?v=sha256-'+version,page,count=1)
    if n!=1: raise ValueError('Missing legacy forecast bundle: '+slug)
    # The common location chooser is still the authoritative implementation.
    # Native date-only routes explicitly load its fingerprinted deferred tag
    # before the navigation loader, which recognizes the exact filename and
    # skips the duplicate unversioned dynamically injected script.
    place_name='public-birth-places.js'
    place_hash=hashlib.sha256((ROOT/'assets/js'/place_name).read_bytes()).hexdigest()[:16]
    page=re.sub(r'<script defer src="/assets/js/public-birth-places\.js(?:\?[^"]*)?"></script>', '',page)
    place_tag='<script defer src="/assets/js/'+place_name+'?v=sha256-'+place_hash+'"></script>'
    page,n=re.subn(r'<script src="[^"]*web-navigation\.js(?:\?[^"]*)?"></script>',lambda m:place_tag+m.group(),page,count=1)
    if n!=1: raise ValueError('Missing navigation location loader: '+slug)
    return page

if __name__=='__main__':
    import sys
    dest=ROOT/'assets/js'/RUNTIME_TARGET;expected=runtime_bytes()
    if '--check' in sys.argv:assert dest.read_bytes()==expected,str(dest)
    else:dest.write_bytes(expected)
    for slug in sorted(SLUGS):
        path=ROOT/slug/'index.html';old=path.read_text();new=apply_numerology_featured_demand(old,slug)
        if '--check' in sys.argv:assert old==new,slug
        else:path.write_text(new)
        print(slug)
