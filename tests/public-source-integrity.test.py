"""Reject accidentally pasted tool-output truncation in deployable source files."""
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
import re
import subprocess

root = Path(__file__).resolve().parents[1]
marker = re.compile(rb'^Warning: truncated output|\xe2\x80\xa6[0-9]+ tokens truncated\xe2\x80\xa6', re.M)
files = subprocess.check_output(['git', 'ls-files', '-z'], cwd=root).decode().split('\0')
checked = 0
for filename in files:
    path = Path(filename)
    if path.suffix not in {'.html', '.js', '.css', '.json'} or path.parts[0] in {'scripts', 'tests', 'docs', 'node_modules', '.github'}:
        continue
    assert not marker.search((root / path).read_bytes()), ('Truncated tool output in public source', filename)
    checked += 1

class Page(HTMLParser):
    def __init__(self):
        super().__init__(); self.head = False; self.doctype = False; self.canonical = []; self.descriptions = 0; self.ids = Counter()
    def handle_decl(self, decl):
        self.doctype |= decl.lower() == 'doctype html'
    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == 'head': self.head = True
        if tag == 'body': self.head = False
        if self.head and attrs.get('rel') == 'canonical': self.canonical.append(attrs.get('href'))
        if self.head and attrs.get('name') == 'description': self.descriptions += 1
        if attrs.get('id'): self.ids[attrs['id']] += 1
    def handle_endtag(self, tag):
        if tag == 'head': self.head = False

routes = 'vedic-chart vedic-d1-rashi vedic-d24-siddhamsha vedic-d27-bhamsha vedic-d40-khavedamsha vedic-d45-akshavedamsha vedic-moon-chart vedic-sun-chart vedic-ashtakavarga vedic-shadbala vedic-varshaphala'.split()
for slug in routes:
    page = Page(); page.feed((root / slug / 'index.html').read_text())
    assert page.doctype and page.canonical == ['https://aqeeqastro.com/'+slug+'/'] and page.descriptions == 1, slug
    assert all(page.ids[key] == 1 for key in ('astro-maps','eam-form','eam-b-date','eam-content')), slug
    # mn1, mn2 and msun are existing reused SVG gradient IDs in hidden panels.
    assert not {key for key, count in page.ids.items() if count > 1} - {'mn1','mn2','msun'}, slug
print(f'PASS: {checked} public source files free of truncation; {len(routes)} repaired Vedic HTML shells have unique active form and valid head metadata')
