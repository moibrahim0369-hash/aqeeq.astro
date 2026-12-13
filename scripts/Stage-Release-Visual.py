#!/usr/bin/env python3
"""Preview-only candidate. Apply on an isolated release branch after technical work."""
from pathlib import Path
import subprocess

def change_once(data:bytes,old:str,new:str,path:Path):
    old = old.encode();new = new.encode()
    assert data.count(old)==1, f'{path}: {old.decode()}: {data.count(old)}'
    return data.replace(old,new)

def rewrite(p, pairs):
    path=Path(p)
    data=path.read_bytes()
    for old,new in pairs:
        data=change_once(data,old,new,path)
    path.write_bytes(data)

# Visible Arabic copy only: retain element and transition/tab targets, title color, navigation and astronomy.
for p in ('assets/js/home-now-transits.js','assets/js/aq-bundle-9-50c9c07729.js'):
    rewrite(p, [
        ('class="nt-pt"><h2>العبورات <span class="aq-nt-accent">','class="nt-pt"><h2>العبارات <span class="aq-nt-accent">'),
        ('aria-label="العبورات الفلكية الآن، غربي وفيدي، افتح صفحة العبورات"','aria-label="العبارات الفلكية الآن، غربي وفيدي، افتح صفحة العبور الفلكي"'),
        ("HOME.setAttribute('aria-label', 'العبورات الفلكية الآن، غربي وفيدي')","HOME.setAttribute('aria-label', 'العبارات الفلكية الآن، غربي وفيدي')"),
    ])
for p in ('assets/js/home-footer-links.js','assets/js/aq-bundle-7-7c0095ea3d.js'):
    rewrite(p,[("'قراءات لا يقولها أحد', 'bold.html'","'قراءات بلا قناع', 'bold.html'")])

references = [
    ('aq-bundle-9-50c9c07729.js?v=20261212-home-editorial','aq-bundle-9-50c9c07729.js?v=20261213-release-visual'),
    ('aq-bundle-7-7c0095ea3d.js?v=20261213-guest-compat','aq-bundle-7-7c0095ea3d.js?v=20261213-release-visual'),
    ('aq-home-section-titles.css?v=20261213-reads-fit','aq-home-section-titles.css?v=20261213-release-visual'),
]
paths = set()
for ref,_ in references:
    p = subprocess.run(['git','grep','-l','-z','-F',ref,'--','*.html'],check=True,stdout=subprocess.PIPE)
    paths.update(x for x in p.stdout.decode().split('\0') if x)
for p in sorted(paths):
    path=Path(p); data=path.read_bytes(); old=data
    for ref,new in references:
        if ref.encode() in data:
            data=change_once(data,ref,new,path)
    assert data != old, p
    path.write_bytes(data)
print(f'Updated {len(paths)} public entry references, preserving all hrefs and selectors.')
