#!/usr/bin/env python3
"""Build karmic-tail PDFs from markdown reports using the Aqeeq template.

Brand restyle (Nov 2026): burgundy / cream / gold, Cairo type, close to the
2027 report PDF. Report texts are paid content: they live in the locked
Supabase table `karmic_content` and must never be committed.
"""
import glob
import html
import json
import os
import re
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
TEMPLATE = open(os.path.join(HERE, 'template.html'), encoding='utf-8').read()
OUT = os.path.join(HERE, 'out')
PDF = os.path.join(HERE, 'pdf')
os.makedirs(OUT, exist_ok=True)
os.makedirs(PDF, exist_ok=True)

AR_DIGITS = str.maketrans('0123456789', '٠١٢٣٤٥٦٧٨٩')


def font_css():
    """@font-face for the Cairo / Amiri / Cormorant subsets shipped next to this script."""
    arabic = 'U+0600-06FF, U+0750-077F, U+0870-0891, U+0897-08E1, U+08E3-08FF, U+200C-200E, U+2010-2011, U+204F, U+2E41, U+FB50-FDFF, U+FE70-FE74, U+FE76-FEFC'
    latin = 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD'
    latinext = 'U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF'
    faces = [
        ('Cairo', 'Cairo-arabic', '200 900', arabic),
        ('Cairo', 'Cairo-latinext', '200 900', latinext),
        ('Cairo', 'Cairo-latin', '200 900', latin),
        ('Amiri', 'Amiri-arabic-400', '400', arabic),
        ('Amiri', 'Amiri-arabic-700', '700', arabic),
        ('Amiri', 'Amiri-latin-400', '400', latin),
        ('Amiri', 'Amiri-latin-700', '700', latin),
        ('Cormorant Garamond', 'Cormorant-latin-400', '400', latin),
        ('Cormorant Garamond', 'Cormorant-latin-600', '600', latin),
        ('Cormorant Garamond', 'Cormorant-latinext-400', '400', latinext),
        ('Cormorant Garamond', 'Cormorant-latinext-600', '600', latinext),
    ]
    out = []
    for family, stem, weight, rng in faces:
        path = os.path.join(HERE, 'fonts', stem + '.woff2')
        if not os.path.exists(path):
            continue
        out.append('@font-face{font-family:"%s";font-style:normal;font-weight:%s;'
                   'font-display:block;src:url("file://%s") format("woff2");unicode-range:%s}'
                   % (family, weight, path, rng))
    return '\n  '.join(out)


def arcana_names(code):
    path = os.path.join(HERE, 'tails.json')
    if not os.path.exists(path):
        return ['', '', '']
    data = json.load(open(path, encoding='utf-8'))
    for t in data.get('tails', []):
        if t.get('code') == code:
            m = re.search(r'\(([^)]+)\)\s*$', t.get('title', ''))
            if m:
                names = [x.strip() for x in m.group(1).split('،')]
                if len(names) == 3:
                    return names
    return ['', '', '']


def public_names():
    """code -> short public tail name from the site data (assets/data/matrix/karmic-tails.json)."""
    for rel in ('names.json', '../../assets/data/matrix/karmic-tails.json'):
        p = os.path.normpath(os.path.join(HERE, rel))
        if os.path.exists(p):
            try:
                data = json.load(open(p, encoding='utf-8'))
                out = {}
                for t in data.get('tails', []):
                    c = t.get('code')
                    name = (t.get('title') or {}).get('ar') if isinstance(t.get('title'), dict) else t.get('title')
                    if c and name:
                        out[c] = name
                return out
            except Exception:
                pass
    return {}


def short_title(code, shifra=''):
    """The tail's display name: public name, else the first clause of its shifra line."""
    names = public_names()
    if code in names:
        return names[code]
    nm = tail_name(code)
    if nm and len(nm) <= 40:
        return nm
    s = (shifra or '').strip().strip('«»').strip()
    if s:
        first = s.split('،')[0].split('.')[0].strip()
        return first if len(first) <= 40 else first[:38].rstrip() + '…'
    return nm or ''


def tail_name(code):
    """The tail's short name from the public site data, e.g. الموهبة المدفونة."""
    path = os.path.join(HERE, 'tails.json')
    if not os.path.exists(path):
        return ''
    data = json.load(open(path, encoding='utf-8'))
    for t in data.get('tails', []):
        if t.get('code') == code:
            m = re.search(r'الذيل-[\d-]+-(.+?)\.md$', str(t.get('label') or ''))
            if m:
                return m.group(1).replace('-', ' ').strip()
    return ''


def parse_md(text):
    lines = text.split('\n')
    title, subtitle = '', ''
    body_lines = []
    h1_done = False
    for ln in lines:
        if ln.startswith('# ') and not h1_done:
            h1_done = True
            t = ln[2:].strip()
            t = re.sub(r'^الذيل الكارمي\s*', '', t)
            t = re.sub(r'^\[[\d\s-]+\]\s*', '', t)
            t = re.sub(r'^[\d]+-[\d]+-[\d]+\s*', '', t)
            t = re.sub(r'^—\s*', '', t).strip()
            parts = re.split(r'\s+—\s+', t, maxsplit=1)
            title = parts[-1] if len(parts) == 2 else t
            if ' / ' in title:
                title, subtitle = title.split(' / ', 1)
            continue
        if h1_done and not subtitle and re.match(r'^شفرة[:：]?\s*«', ln.strip()):
            subtitle = ln.strip().split('«', 1)[1].rsplit('»', 1)[0]
            continue
        if h1_done and re.match(r'^##\s+شفرة', ln.strip()):
            continue
        body_lines.append(ln)
    return title, subtitle, '\n'.join(body_lines)


def inline(s):
    s = html.escape(s)
    s = re.sub(r'\*\*(.+?)\*\*', r'<strong>\1</strong>', s)
    return s


SECTION_CLASS = {
    'أسئلة تفتح الباب': 'questions',
    'ما تتجنبه': 'avoid',
    'الميثاق': 'covenant',
}


def md_to_html(body):
    out, in_list, list_kind, in_sec = [], False, None, False
    sec_no = [0]
    pending_lead = []

    def close_list():
        nonlocal in_list, list_kind
        if in_list:
            out.append('</div>')
            in_list, list_kind = False, None

    def add_item(text, kind):
        nonlocal in_list, list_kind
        if not in_list or list_kind != kind:
            close_list()
            out.append('<div class="list %s">' % ('num' if kind == 'num' else 'bullet'))
            in_list, list_kind = True, kind
        out.append('<div class="li">%s</div>' % inline(text))

    for ln in body.split('\n'):
        s = ln.rstrip()
        if not s.strip():
            close_list()
            continue
        if s.startswith('### '):
            close_list()
            out.append(f'<h3>{inline(s[4:])}</h3>')
        elif s.startswith('## ') or s.startswith('# '):
            close_list()
            if in_sec:
                out.append('</section>')
            title = s.lstrip('#').strip()
            cls = SECTION_CLASS.get(title, '')
            out.append('<section%s>' % (' class="%s"' % cls if cls else ''))
            sec_no[0] += 1
            out.append('<h2><span class="idx">%02d</span><span class="ttl">%s</span></h2>' % (sec_no[0], inline(title)))
            in_sec = True
        elif re.match(r'^\s*-\s+', s) or re.match(r'^\s*\*\s+', s):
            add_item(re.sub(r'^\s*[-*]\s+', '', s), 'bullet')
        elif re.match(r'^\s*---\s*$', s):
            close_list()
        elif re.match(r'^\s*\d+\.\s+', s):
            add_item(re.sub(r'^\s*\d+\.\s+', '', s), 'num')
        else:
            close_list()
            if not in_sec:
                pending_lead.append(s)
            else:
                out.append(f'<p>{inline(s)}</p>')
    close_list()
    if in_sec:
        out.append('</section>')

    lead = ''
    if pending_lead:
        lead = '<div class="lead-hook"><span class="mark"></span>%s</div>' % inline(pending_lead[0])
        rest = pending_lead[1:]
        if rest:
            lead += '<div class="lead-card">%s</div>' % ''.join('<p>%s</p>' % inline(p) for p in rest)
    return lead + '\n'.join(out)


def build(md_path, name='', date=''):
    text = open(md_path, encoding='utf-8').read()
    title, subtitle, body = parse_md(text)
    if not title.strip():
        title = subtitle
    m = re.search(r'karmic-tail-([\d-]+)\.md', md_path)
    code = m.group(1)
    parts = code.split('-')
    while len(parts) < 3:
        parts.append('')
    a1, a2, a3 = arcana_names(code)
    _tname = short_title(code, subtitle)
    _named = code in public_names()
    _sm = ' sm' if len(_tname) > 22 else ''
    page = (TEMPLATE
            .replace('__FONT_CSS__', font_css())
            .replace('__CODE__', code)
            .replace('__CODE_SPACED__', ' · '.join(parts))
            .replace('__N1__', parts[0]).replace('__N2__', parts[1]).replace('__N3__', parts[2])
            .replace('__A1__', html.escape(a1)).replace('__A2__', html.escape(a2)).replace('__A3__', html.escape(a3))
            .replace('__ARCS__', html.escape(' · '.join(x for x in (a1, a2, a3) if x)))
            .replace('__PERSON_LAB__', html.escape('أُعِدَّ خصيصًا لـ' if name else 'الذيل'))
            .replace('__PERSON_NAME__', html.escape(name or _tname or title))
            .replace('__PERSON_DATE__', html.escape(date) if date else '')
            .replace('__TAILNAME__', html.escape(_tname or title))
            .replace('__TAILTITLE_CLASS__', ' sm' if len(_tname or title) > 24 else '')
            .replace('__PERSON_NAME_CLASS__', _sm)
            .replace('__PERSON_CLASS__', '' if (name or _named) else ' solo')
            .replace('__TITLE__', html.escape(title))
            .replace('__SUBTITLE__', html.escape(subtitle))
            .replace('__BODY__', md_to_html(body)))
    html_path = os.path.join(OUT, code + '.html')
    pdf_path = os.path.join(PDF, f'karmic-tail-{code}.pdf')
    open(html_path, 'w', encoding='utf-8').write(page)

    # cover and body are printed as two documents so the running footer and the
    # page numbers never land on the burgundy cover
    head = page.split('<body>', 1)[0] + '<body>\n'
    cover_html = head + re.search(r'<!--COVER_START-->(.*)<!--COVER_END-->', page, re.S).group(1) + '\n</body></html>\n'
    body_html = head + re.search(r'<!--BODY_START-->(.*)<!--BODY_END-->', page, re.S).group(1) + '\n</body></html>\n'
    # the cover-only first-page rule must not apply to the first body page
    body_html = re.sub(r'@page:first\{[^}]*\}', '', body_html)
    cover_path = os.path.join(OUT, code + '-cover.html')
    body_path = os.path.join(OUT, code + '-body.html')
    open(cover_path, 'w', encoding='utf-8').write(cover_html)
    open(body_path, 'w', encoding='utf-8').write(body_html)

    cover_pdf = os.path.join(OUT, code + '-cover.pdf')
    body_pdf = os.path.join(OUT, code + '-body.pdf')
    for src, dst in ((cover_path, cover_pdf), (body_path, body_pdf)):
        r = subprocess.run([
            'google-chrome', '--headless=new', '--disable-gpu', '--no-sandbox',
            '--allow-file-access-from-files', '--no-pdf-header-footer',
            '--virtual-time-budget=8000',
            f'--print-to-pdf={dst}', 'file://' + src
        ], capture_output=True, text=True, timeout=180)
        if not (os.path.exists(dst) and os.path.getsize(dst) > 1000):
            print('FAIL', dst, r.stderr[-300:])
            return None

    try:
        import pymupdf
    except ImportError:
        import fitz as pymupdf
    doc = pymupdf.open(cover_pdf)
    doc.insert_pdf(pymupdf.open(body_pdf))
    doc.save(pdf_path)
    doc.close()
    ok = os.path.exists(pdf_path) and os.path.getsize(pdf_path) > 1000
    print(f'{code}: {"OK " + str(os.path.getsize(pdf_path)) + "B" if ok else "FAIL"}')
    if not ok:
        return None
    stamp(pdf_path, code, title)
    return pdf_path


def stamp(pdf_path, code, title):
    """Page numbers on body pages + PDF metadata (cover stays clean)."""
    try:
        import pymupdf
    except ImportError:
        import fitz as pymupdf
    doc = pymupdf.open(pdf_path)
    font_path = os.path.join(HERE, 'fonts', 'Cairo.ttf')
    band = os.path.join(HERE, 'fonts', 'footer.png')
    for i, page in enumerate(doc):
        if i == 0:
            continue
        W, H = page.rect.width, page.rect.height
        if os.path.exists(band):
            page.insert_image(pymupdf.Rect(0, H - 56.9, W, H), filename=band)
        try:
            num = str(i).translate(AR_DIGITS)
            page.insert_text((51.0, H - 27.5), num, fontsize=9.5,
                             fontfile=font_path, fontname='cairo',
                             render_mode=2, border_width=0.32,
                             color=(0.949, 0.933, 0.906))
        except Exception as e:
            print('  page number skipped:', e)
    doc.set_metadata({
        'title': f'الذيل الكارمي {code} — {title}',
        'author': 'عقيق أسترو',
        'subject': 'الذيل الكارمي · القراءة الكاملة',
        'creator': 'Aqeeq Astro',
        'producer': 'Aqeeq Astro',
    })
    tmp = pdf_path + '.opt'
    doc.save(tmp, garbage=4, deflate=True, deflate_images=True, clean=True)
    doc.close()
    os.replace(tmp, pdf_path)


if __name__ == '__main__':
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    name = date = ''
    for a in sys.argv[1:]:
        if a.startswith('--name='):
            name = a.split('=', 1)[1]
        if a.startswith('--date='):
            date = a.split('=', 1)[1]
    paths = args or sorted(glob.glob(os.path.join(HERE, 'final', 'karmic-tail-*.md')))
    for p in paths:
        build(p, name=name, date=date)
