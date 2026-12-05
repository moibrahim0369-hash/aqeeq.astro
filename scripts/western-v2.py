#!/usr/bin/env python3
# Western v2 texts: data/western/v2src/<type>-<body>.txt -> adds a "v2" object to each entry in data/western/<type>.json.
# Existing fields are never touched. Usage: western-v2.py gate [files...] | merge [files...]
# Source format: blocks "## <id>" then title line, summary line, then deep body (paragraphs split by blank lines).
import re, sys, os, glob, json, itertools
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'data', 'western')
BANNED = ['في هذا الموضع', 'جملة تُقال', 'بلا أن', 'ذلك،', 'الميزة أن', 'الثمن أن', 'هوية هذا البيت', 'من يجرّب أن', 'والثمن',
          'رمزي', 'رمزية', 'للتأمل', 'لا نتنبأ', 'لا نحكم', 'نحن لا', 'مجرد إشارة', 'يجسد', 'تكمن', 'مزيج فريد', 'في عالم الفلك',
          'في الختام', 'يُعتبر هذا', 'طبيب', 'مرض', 'أعراض', 'تشخيص', 'عقدة نفسية', 'جنس', 'سرير', 'ضمان', 'بالتأكيد ستنجح', 'حتماً', 'حتمًا']
DYAD = ['يُفهم', 'تُفهم', 'يُقرأ', 'تُقرأ', 'يُقاس', 'تُقاس']
PLACE = re.compile(r'^(الشمس|القمر|عطارد|الزهرة|المريخ|المشتري|زحل|أورانوس|نبتون|بلوتو)\s+(في|عند)\b')

def parse(path):
    out = []
    s = open(path, encoding='utf8').read()
    for blk in re.split(r'(?m)^## ', s)[1:]:
        lines = blk.strip('\n').split('\n')
        id_ = lines[0].strip()
        title, summary = lines[1].strip(), lines[2].strip()
        deep = '\n'.join(lines[3:]).strip()
        out.append({'id': id_, 'title': title, 'summary': summary, 'deep': deep})
    return out

def sentences(t):
    return [x.strip() for x in re.split(r'[.؟!\n]+', t) if len(x.strip()) > 12]

def grams(t, n=6):
    w = re.findall(r'[\u0600-\u06FF]+', t)
    return {' '.join(w[i:i + n]) for i in range(len(w) - n + 1)}

def allv2(exclude=()):
    res = []
    for f in sorted(glob.glob(os.path.join(root, 'v2src', '*.txt'))):
        if os.path.abspath(f) in exclude: continue
        res += parse(f)
    return res

def gate(files):
    bad = 0
    mine = []
    for f in files:
        mine += [(f, e) for e in parse(f)]
    others = allv2(exclude={os.path.abspath(f) for f in files})
    titles = {}
    for e in others: titles[e['title']] = e['id']
    gm = {e['id']: grams(e['deep']) for e in others}
    for f, e in mine:
        errs = []
        d = e['deep']; s = e['summary']; t = e['title']
        if not 2000 <= len(d) <= 2400: errs.append(f'deep length {len(d)}')
        if not 120 <= len(s) <= 240: errs.append(f'summary length {len(s)}')
        if not 2 <= len(t.split()) <= 4: errs.append(f'title words {len(t.split())}')
        if PLACE.match(t) or '|' in t: errs.append('title is a placement label')
        if t in titles: errs.append('title duplicate of ' + titles[t])
        titles[t] = e['id']
        for b in BANNED:
            if b in d or b in s or b in t: errs.append('banned: ' + b)
        c = sum(d.count(x) for x in DYAD)
        if c > 3: errs.append(f'dyad verbs {c}')
        ss = sentences(d)
        if len(ss) != len(set(ss)): errs.append('repeated sentence inside entry')
        if '"' in d or '—' in d or '–' in d: errs.append('straight quote or dash')
        n = len([p for p in d.split('\n\n') if p.strip()])
        if not 7 <= n <= 13: errs.append(f'paragraphs {n}')
        g = grams(d)
        for oid, og in gm.items():
            k = len(g & og)
            if k > 3: errs.append(f'shares {k} six-grams with {oid}')
        for (f2, e2) in mine:
            if e2['id'] < e['id'] and len(g & grams(e2['deep'])) > 3: errs.append(f"shares {len(g & grams(e2['deep']))} six-grams with {e2['id']}")
        gm[e['id']] = g
        if errs:
            bad += 1
            print('FAIL', e['id'], '; '.join(errs))
        else:
            print('ok  ', e['id'], len(d), len(s), t)
    print('failed', bad, 'of', len(mine))
    return bad

def merge(files):
    byt = {}
    for f in files:
        for e in parse(f):
            byt.setdefault(e['id'].split('.')[0], {})[e['id']] = e
    for t, ents in byt.items():
        p = os.path.join(root, t + '.json')
        d = json.load(open(p, encoding='utf8'))
        n = 0
        for r in d:
            if r['id'] in ents:
                e = ents[r['id']]
                r.pop('v2', None); r['title_v2'] = e['title']; r['verdict'] = e['summary']; r['deep'] = e['deep']; r['structure_version'] = 2
                n += 1
        assert n == len(ents), (t, n, len(ents), 'unknown id')
        json.dump(d, open(p, 'w', encoding='utf8'), ensure_ascii=False, indent=1)
        print('merged', t, n)

if __name__ == '__main__':
    cmd = sys.argv[1]
    files = sys.argv[2:] or sorted(glob.glob(os.path.join(root, 'v2src', '*.txt')))
    if cmd == 'gate': sys.exit(1 if gate(files) else 0)
    if cmd == 'merge': merge(files)
    if cmd == 'count':
        tot = 0
        for t in ['solar', 'lunar', 'returns', 'year', 'solararc']:
            d = json.load(open(os.path.join(root, t + '.json'), encoding='utf8'))
            k = sum(1 for r in d if r.get('structure_version') == 2); tot += k; print(t, k, '/', len(d))
        print('total', tot)
