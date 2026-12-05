#!/usr/bin/env python3
"""Regenerate the visible-UI-text inventory for Aqeeq Astro.

Run from the repo root:  python3 tools/i18n/extract.py > i18n/inventory.json

Collects Arabic text nodes and UI attributes (placeholder, aria-label, title,
alt, value) from every static HTML page, excluding preview-app/, index.src.html
and the article/text library, and reports per page how much of it the English
dictionary already covers.
"""
import json, os, re, sys, collections
from bs4 import BeautifulSoup, NavigableString, Comment

AR = re.compile(r'[\u0600-\u06FF]')
SKIP = {'script', 'style', 'template', 'noscript', 'svg'}
SKIP_IDS = ('featured-content', 'featured-reader')
SKIP_CLASSES = ('fc-page', 'lib-text')


def norm(s):
    return re.sub(r'\s+', ' ', s).strip()


def page_strings(path):
    soup = BeautifulSoup(open(path, encoding='utf-8', errors='replace').read(), 'html.parser')
    out = []
    for tag in soup.find_all('title'):
        t = norm(tag.get_text())
        if AR.search(t):
            out.append(('meta', t))
    for m in soup.find_all('meta'):
        c, k = m.get('content') or '', m.get('name') or m.get('property') or ''
        if k and AR.search(c):
            out.append(('meta', norm(c)))
    for el in soup.find_all(True):
        if el.name in SKIP:
            continue
        for attr in ('placeholder', 'aria-label', 'title', 'alt', 'value'):
            v = el.get(attr)
            if isinstance(v, str) and AR.search(v):
                out.append(('attr:' + attr, norm(v)))
        for ch in el.children:
            if isinstance(ch, NavigableString) and not isinstance(ch, Comment):
                t = norm(str(ch))
                if t and AR.search(t):
                    out.append((el.name, t))
    return out


def is_content(el):
    if any(s in (el.get('id') or '') for s in SKIP_IDS):
        return True
    return any(s in ' '.join(el.get('class') or []) for s in SKIP_CLASSES)


def main():
    dict_path = os.path.join('i18n', 'en.json')
    en = json.load(open(dict_path, encoding='utf-8'))['strings'] if os.path.exists(dict_path) else {}
    pages, grand, uniq_all = {}, collections.Counter(), set()
    for root, dirs, files in os.walk('.'):
        if '/.git' in root or 'preview-app' in root or 'node_modules' in root:
            continue
        for f in sorted(files):
            if not f.endswith('.html') or f == 'index.src.html':
                continue
            path = os.path.join(root, f)[2:]
            items = page_strings(os.path.join(root, f))
            cats = collections.Counter(k for k, _ in items)
            uniq = {t for _, t in items}
            grand.update(cats)
            uniq_all |= uniq
            hit = miss = 0
            pending = []
            soup = BeautifulSoup(open(os.path.join(root, f), encoding='utf-8', errors='replace').read(), 'html.parser')
            for el in soup.find_all(True):
                if el.name in SKIP or is_content(el):
                    continue
                for ch in el.children:
                    if not isinstance(ch, NavigableString) or isinstance(ch, Comment):
                        continue
                    t = norm(str(ch))
                    if not t or not AR.search(t):
                        continue
                    if t in en:
                        hit += 1
                    else:
                        miss += 1
                        if len(pending) < 5:
                            pending.append(t)
            pages[path] = {'strings': len(items), 'unique': len(uniq), 'byCategory': dict(cats),
                           'textNodes': hit + miss, 'translated': hit, 'pending': miss,
                           'pendingSample': pending}
    print(json.dumps({
        'generated': 'run tools/i18n/extract.py to refresh',
        'scope': 'visible Arabic UI text in static HTML (excludes preview-app, index.src.html, article/text library)',
        'pages': pages,
        'totals': {'pages': len(pages), 'stringOccurrences': sum(grand.values()),
                   'uniqueStrings': len(uniq_all), 'dictionary': len(en),
                   'pendingUnique': len(uniq_all - set(en)), 'byCategory': dict(grand)},
    }, ensure_ascii=False, indent=1))


if __name__ == '__main__':
    main()
