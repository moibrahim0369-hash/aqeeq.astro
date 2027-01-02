#!/usr/bin/env python3
"""Derive only the Life Path compatibility date-control demand variant.

Keep the existing historical selector validation, events, account values,
duplicate guard and legacy restoration precisely as in the already-tested
Life Path native component. Do not alter shared bundles or other routes.
"""
import argparse, hashlib, re
from pathlib import Path
from native_lifepath_date_mount import module_bytes
ROOT=Path(__file__).resolve().parents[1]
ASSET=ROOT/'assets/js/native-lifepath-compat-date-selects.js'
PAGE=ROOT/'life-path-compatibility/index.html'
def content():
    src=module_bytes('life-path').decode()
    replacements=[
      ('Life Path needs one date picker','Life Path compatibility needs two date pickers'),
      ('lifePathScope','lifePathCompatScope'),
      (r'\/life-path\/',r'\/life-path-compatibility\/'),
      ('#lifepath','#lifepath-compat'),
      ("scope.id === 'lifepath'","scope.id === 'lifepath-compat'"),
    ]
    for a,b in replacements:
        assert a in src, a
        src=src.replace(a,b)
    return src.encode()
def stage(page):
    version=hashlib.sha256(content()).hexdigest()[:16]
    tag=f'<script defer src="/assets/js/{ASSET.name}?v=sha256-{version}"></script>'
    page=re.sub(r'<script defer src="/assets/js/'+re.escape(ASSET.name)+r'(?:\?[^"]*)?"></script>','',page)
    page,n=re.subn(r'<script\b[^>]+src="[^"]*aq-native-runtime-7\.min\.js(?:\?[^"]*)?"[^>]*></script>',lambda m:tag+m.group(),page,count=1)
    assert n==1,'native runtime anchor missing'
    return page
if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__);parser.add_argument('--check',action='store_true');args=parser.parse_args()
    expected=content();old=PAGE.read_text();new=stage(old)
    if args.check:
        assert ASSET.read_bytes()==expected,'stale compatibility date selector'
        assert new==old,'stale compatibility date selector URL'
    else:
        ASSET.write_bytes(expected);PAGE.write_text(new)
    print('Compatibility-only date selector equals mechanically scoped historical source.')
