#!/usr/bin/env python3
"""Tune only home markup/labels; remove the promotional guide duplicated in native shells."""
import re
import subprocess
from pathlib import Path
paths=subprocess.check_output(['git','ls-files','-z']).decode().split('\0')
changes=set()
def save(f,s):
    if s!=f.read_text():
        f.write_text(s);changes.add(str(f))
sources=[]
for p in paths:
    if not p.startswith('assets/js/') or not p.endswith('.js'): continue
    f=Path(p); s=f.read_text()
    if 'class="nt-pt"><h2>العبورات الآن</h2>' in s:
        s=s.replace('class="nt-pt"><h2>العبورات الآن</h2></span>', 'class="nt-pt"><h2>العبورات <span class="aq-nt-accent">الفلكية</span> الآن</h2><small class="aq-nt-schools">غربي وفيدي</small></span>')
        s=s.replace('aria-label="العبورات الآن، افتح صفحة العبورات"', 'aria-label="العبورات الفلكية الآن، غربي وفيدي، افتح صفحة العبورات"')
        s=s.replace("HOME.setAttribute('aria-label', 'العبورات الآن')","HOME.setAttribute('aria-label', 'العبورات الفلكية الآن، غربي وفيدي')")
    if 'class="dfx-sgt"><h2>قراءات لا يقولها أحد</h2>' in s:
        s=s.replace('class="dfx-sgt"><h2>قراءات لا يقولها أحد</h2>', 'class="dfx-sgt"><h2>قراءات بلا قناع</h2>')
        s=s.replace('aria-label="قراءات لا يقولها أحد، افتح كل المقالات"', 'aria-label="قراءات بلا قناع، افتح كل المقالات"')
        s=s.replace("ts.setAttribute('aria-label', 'قراءات لا يقولها أحد')","ts.setAttribute('aria-label', 'قراءات بلا قناع')")
    if s!=f.read_text() or ('class="nt-pt"><h2>العبورات <span class="aq-nt-accent">' in s and 'class="dfx-sgt"><h2>قراءات بلا قناع</h2>' in s):
        sources.append(re.escape(p))
    save(f,s)
guide=re.compile(r'<section id="aqh-guide" class="aqh-guide"\b.*?^</section>\r?\n?',re.M|re.S)
# The quote ending the class attribute is nonword; use a precise attribute boundary.
guide=re.compile(r'<section id="aqh-guide" class="aqh-guide"(?=\s|>).*?^</section>\r?\n?',re.M|re.S)
link='<link rel="stylesheet" href="/assets/css/aq-home-section-titles.css?v=20261212-home-editorial">'
rulesrc=re.compile(r'((?:/)?(?:'+'|'.join(sources)+r'))(?:\?[^"\s]*)?(?=")') if sources else None
library='<h3 class="aqh-row-h"><a class="aqh-row-link" href="/library/"><span>عرض مكتبة عقيق</span><i class="aqh-lib-ic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 6.5L9 12l5.5 5.5"/></svg></i></a></h3>'
for p in paths:
    if not p.endswith('.html') or p.startswith(('.','articles/','assets/','docs/','tests/','scripts/','preview','studio/')): continue
    f=Path(p);s=f.read_text(); removed=0
    if 'id="aqh-guide"' in s:
        s,removed=guide.subn('',s)
        assert removed==1 and 'id="aqh-guide-title"' not in s,p
    if 'id="home"' in s and 'id="aqh-articles"' in s:
        if link not in s:
            assert '</head>' in s,p
            s=s.replace('</head>',link+'</head>',1)
        if 'id="aqh-articles-h"' in s and 'class="aqh-row-h"' not in s:
            s=s.replace('<div class="aqh-carousel" data-state="loading">',library+'<div class="aqh-carousel" data-state="loading">',1)
        # Keep the canonical destination; update the original footer label only.
        s=s.replace('href="/bold.html">قراءات لا يقولها أحد</a>', 'href="/bold.html">قراءات بلا قناع</a>')
    if rulesrc: s=rulesrc.sub(r'\1?v=20261212-home-editorial',s)
    save(f,s)
assert any(x=='index.html' for x in changes), 'Must update the primary home'
print('\n'.join(sorted(changes)))
