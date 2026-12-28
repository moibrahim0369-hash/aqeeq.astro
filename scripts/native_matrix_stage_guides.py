#!/usr/bin/env python3
"""Stage static sibling guides on the canonical date-only Matrix entry.

This is strictly a reversible, route-local HTML postprocessor. Every calculator,
form, account/pay panel, script and the active Matrix guide remains connected.
No content is fetched, regenerated or deleted. Four exact static guide subtrees
are inert until a legacy hash/back/forward leaves the initial Matrix screen;
then the original nodes are restored synchronously before normal controllers.
"""
from html.parser import HTMLParser
from pathlib import Path
import argparse
import re

ROOT = Path(__file__).resolve().parents[1]
SLUG = 'destiny-matrix'
SPECS = {
    'lifepath': ('div', 'lpx-bottom'),
    'lifepath-compat': ('article', 'aq-editorial-guide'),
    'matrix-compat': ('aside', 'mx-route-guide'),
    'matrix-child': ('aside', 'mx-route-guide'),
}
MARK = 'data-aq-stage-guide'
BOOT_ID = 'aq-matrix-guide-stage'
BOOT = '''<script id="aq-matrix-guide-stage">(function(){var first=true,params=new URLSearchParams(location.search),force=["legacy","print","pdf","embed","download","checkout","payment","result"].some(function(k){return params.has(k)});function restore(){var hash=location.hash;if(first){first=false;hash=hash||window.AqNativeRoute?.hash||""}if(!force&&hash.split(/[/?]/)[0]==="#matrix")return;document.querySelectorAll("template[data-aq-stage-guide]").forEach(function(t){t.replaceWith(t.content)});window.removeEventListener("hashchange",restore,true);window.removeEventListener("popstate",restore,true)}window.addEventListener("hashchange",restore,true);window.addEventListener("popstate",restore,true);restore()})();</script>'''

class GuideParser(HTMLParser):
    def __init__(self, source):
        super().__init__(convert_charrefs=False)
        self.stack, self.matches, self.main_end = [], [], None
        self.offsets = [0] + [m.end() for m in re.finditer('\n', source)]
        self.feed(source)

    def pos(self):
        line, col = self.getpos()
        return self.offsets[line - 1] + col

    def handle_starttag(self, tag, attrs):
        if tag not in {'area','base','br','col','embed','hr','img','input','link','meta','param','source','track','wbr'}:
            self.stack.append((tag, dict(attrs), self.pos()))

    def handle_endtag(self, tag):
        for i in range(len(self.stack)-1, -1, -1):
            if self.stack[i][0] != tag:
                continue
            typ, attrs, start = self.stack[i]
            section = next((a.get('id') for n,a,_ in reversed(self.stack[:i]) if n=='section' and a.get('id') in SPECS),None)
            if section and typ == SPECS[section][0] and SPECS[section][1] in attrs.get('class','').split():
                self.matches.append((section, start, self.pos()+len(tag)+3))
            if tag == 'main' and self.main_end is None:
                self.main_end = self.pos()
            self.stack = self.stack[:i]
            return


def unstage(page):
    if f'id="{BOOT_ID}"' not in page:
        return page
    if page.count(BOOT) != 1:
        raise ValueError('Staged guide bootstrap changed; review before generation')
    page = page.replace(BOOT, '', 1)
    for key in SPECS:
        pattern = r'<template '+MARK+r'="'+re.escape(key)+r'">([\s\S]*?)</template>'
        page, n = re.subn(pattern, lambda m:m.group(1), page)
        if n != 1:
            raise ValueError('Staged guide wrapper changed: '+key)
    if MARK in page:
        raise ValueError('Unexpected staged guide marker')
    return page


def stage_matrix_guides(page, slug):
    if slug != SLUG:
        return page
    page = unstage(page)
    parser = GuideParser(page)
    if len(parser.matches) != len(SPECS) or set(k for k,_,_ in parser.matches) != set(SPECS) or parser.main_end is None:
        raise ValueError('Matrix sibling guide structure changed; review, do not omit a guide')
    edits = []
    for key, start, end in parser.matches:
        guide = page[start:end]
        if re.search(r'<(?:template|script|input|form|button)\b|\son[a-z]+\s*=', guide, re.I):
            raise ValueError('Sibling guide gained active controls/scripts; keep it connected: '+key)
        edits.append((start,end,f'<template {MARK}="{key}">'+guide+'</template>'))
    edits.append((parser.main_end,parser.main_end,BOOT))
    staged = page
    for start,end,value in sorted(edits,key=lambda x:-x[0]):
        staged = staged[:start]+value+staged[end:]
    if unstage(staged) != page:
        raise ValueError('Staging did not round-trip exact source bytes')
    return staged


def main():
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--check',action='store_true')
    args=cli.parse_args()
    path=ROOT/SLUG/'index.html'
    old=path.read_text();new=stage_matrix_guides(old,SLUG)
    if args.check:
        assert old==new,'Matrix staged guide output stale'
        assert stage_matrix_guides(new,SLUG)==new,'Non-idempotent stage helper'
        for slug in ['destiny-matrix-child','destiny-matrix-compatibility','life-path','life-path-compatibility']:
            assert MARK not in (ROOT/slug/'index.html').read_text(),slug
    else:
        path.write_text(new)
    print('Matrix sibling guides staged: 4; exact byte round-trip, no active form/script removed')

if __name__=='__main__':
    main()
