"""Audit/update the main sitemap from an existing, materialized Aqeeq publish tree.
Keep only public, independently indexable canonical documents. This does not
delete pages, touch robots.txt, or edit the article and image sitemaps.
"""
import argparse
from datetime import date
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit
from xml.etree import ElementTree as ET

HOST = "aqeeqastro.com"
ORIGIN = "https://" + HOST
NS = "http://www.sitemaps.org/schemas/sitemap/0.9"
ET.register_namespace("", NS)
TAG = lambda item: f"{{{NS}}}{item}"
PRIVATE = frozenset({"account","pay","checkout","saved","my-reports","report","reports","preview","preview-app","tests","docs","studio","scripts","supabase","auth","user","admin"})

class Head(HTMLParser):
    def __init__(self):
        super().__init__()
        self.in_head = False
        self.redirect = False
        self.noindex = False
        self.canonicals = []
    def handle_starttag(self, tag, raw):
        if tag == "head":
            self.in_head = True
        if not self.in_head:
            return
        attrs = {k.lower(): (v or '') for k, v in raw}
        if tag == 'meta':
            if attrs.get('http-equiv', '').lower() == 'refresh':
                self.redirect = True
            if attrs.get('name', '').lower() in {'robots', 'googlebot'} and 'noindex' in attrs.get('content', '').lower():
                self.noindex = True
        if tag == 'link' and 'canonical' in attrs.get('rel', '').lower().split():
            self.canonicals.append(attrs.get('href'))
    def handle_endtag(self, tag):
        if tag == "head":
            self.in_head = False

def verify_route(root, absolute):
    u = urlsplit(absolute)
    rel = unquote(u.path).lstrip('/')
    first = rel.split('/')[0]
    if (u.scheme, u.netloc) != ('https', HOST) or u.query or u.fragment or first in PRIVATE or any(p in ('.','..') for p in rel.split('/')):
        return 'not a public canonical path'
    path = root / (rel + 'index.html' if not rel or rel.endswith('/') else rel)
    if not path.is_file():
        return 'no public file'
    head = Head()
    head.feed(path.read_text(encoding='utf-8'))
    if head.noindex:
        return 'noindex'
    if head.redirect:
        return 'redirect'
    if head.canonicals != [absolute]:
        return 'missing or different canonical'
    return ''

def update(root, input_file, output_file, include, changed, stamp):
    xml = ET.parse(input_file)
    container = xml.getroot()
    seen, removed = set(), []
    for node in list(container):
        url = node.findtext(TAG('loc')) or ''
        # A stray recent <lastmod> is worse than none. Keep old truthful values,
        # and update only paths changed or added by this release.
        why = 'duplicate' if url in seen else verify_route(root,url)
        if why:
            container.remove(node)
            removed.append((url, why))
            continue
        seen.add(url)
        if urlsplit(url).path in changed:
            el = node.find(TAG('lastmod'))
            if el is None:
                el = ET.SubElement(node,TAG('lastmod'))
            el.text = stamp
    for route in sorted(set(include)):
        url = ORIGIN + route
        if url in seen:
            continue
        error = verify_route(root,url)
        if error:
            raise SystemExit(f'Cannot add {route}: {error}')
        node = ET.SubElement(container,TAG('url'))
        ET.SubElement(node,TAG('loc')).text = url
        if route in changed:
            ET.SubElement(node,TAG('lastmod')).text = stamp
        seen.add(url)
    ET.indent(xml,space='  ')
    xml.write(output_file,encoding='UTF-8',xml_declaration=True)
    for url, why in removed:
        print(f'{why:32} {url}')
    print(f'{len(seen)} canonical public URLs; {len(removed)} removed from this sitemap (URLs not deleted).')

if __name__ == '__main__':
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--root',required=True,type=Path)
    ap.add_argument('--input',required=True,type=Path)
    ap.add_argument('--output',required=True,type=Path)
    ap.add_argument('--include',action='append',default=[])
    ap.add_argument('--changed',action='append',default=[])
    ap.add_argument('--stamp',required=True,type=date.fromisoformat)
    a = ap.parse_args()
    update(a.root,a.input,a.output,a.include,a.changed,a.stamp.isoformat())
