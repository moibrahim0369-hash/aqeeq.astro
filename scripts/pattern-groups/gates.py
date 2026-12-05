#!/usr/bin/env python3
"""Quality gates for pattern-group texts. Usage: gates.py [--prefix bold-ast-triple-house-] [--ids a,b] [--src-only-new]
Checks the new group items (ids starting with the prefixes) against themselves and the whole library."""
import json, re, sys, os, glob
from collections import Counter, defaultdict
REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
PAT = os.path.join(REPO, 'assets/data/patterns')
BANNED = ["في عالم الفلك","يُعتبر هذا الموضع","في الختام","مزيج فريد من","تخشى الرفض","قيمة لا تحتاج شهادة","بوابة نحو النور","رحلة شفاء","طاقة عميقة","يتحول هذا الموضع إلى","يجسد","تكمن النعمة","طاقة ممتازة","في هذا الموضع","جملة تُقال","بلا أن","الميزة أن","الثمن أن","والثمن","هذا الجزء","طُعم","مفتاح","كُتب عليك","سيحدث لك","لا بد أن يحدث","حتمًا","حتما"]
HEALTH = ["مرض","أمراض","مريض","أعراض","عرَض","تشخيص","طبيب","الطبيب","دواء","أدوية","علاج","صداع","اكتئاب","سرطان","مناعة","ضغط الدم","القلب المريض","جراحة","عملية جراحية","أرق","إدمان","وسواس","اضطراب","فصام","اعتلال","جهاز هضمي","الهضم","أعصاب","مستشفى","وجع"]
PLN={'الشمس','القمر','عطارد','الزهرة','المريخ','المشتري','زحل','أورانوس','نبتون','بلوتو','والقمر','وعطارد','والزهرة','والمريخ','والمشتري','وزحل','وأورانوس','ونبتون','وبلوتو'}
WORD_RE = re.compile(r"[\u0621-\u064A]+")
PUNCT = "،؛:!؟?.,()«»\"'—-…ـ*# \t\r\n"
def norm(s): return re.sub(r"\s+"," ",re.sub(r"[\u064B-\u0652\u0640]","",s.strip(PUNCT)))
def sents(t): return [norm(p) for p in re.split(r"[.!؟?\n]+",t) if len(norm(p))>12]
def ws(t): return WORD_RE.findall(re.sub(r"[\u064B-\u0652\u0640]","",t))
def sh(w,n=6): return {" ".join(w[i:i+n]) for i in range(len(w)-n+1)}
def main():
    prefixes=['bold-ast-triple-house-','bold-ast-group-house-','bold-ast-group-sign-']
    only=None
    if '--ids' in sys.argv: only=set(sys.argv[sys.argv.index('--ids')+1].split(','))
    idx=json.load(open(os.path.join(PAT,'index.json'),encoding='utf-8'))['items']
    new=[i for i in idx if any(i['id'].startswith(p) for p in prefixes)]
    if only: new=[i for i in new if i['id'] in only]
    newids={i['id'] for i in new}
    texts={}
    for i in idx:
        p=os.path.join(PAT,i['id']+'.json')
        if os.path.exists(p):
            d=json.load(open(p,encoding='utf-8')); texts[i['id']]=d['body']
    err=[]
    ss=defaultdict(set); gram=defaultdict(set); titles=defaultdict(set); hooks=defaultdict(set)
    for i in idx:
        b=texts.get(i['id'])
        if not b: continue
        for blk in b:
            if blk['t']!='p': continue
            for s in sents(blk['x']): ss[s].add(i['id'])
        for g in sh(ws(' '.join(x['x'] for x in b if x['t']=='p'))): gram[g].add(i['id'])
        titles[i['title']].add(i['id']); hooks[i['hook']].add(i['id'])
    LAT=re.compile(r"[A-Za-z]")
    for i in new:
        b=texts.get(i['id']); eid=i['id']
        if not b: err.append(f'{eid}: body file missing'); continue
        full=' '.join(x['x'] for x in b)+' '+i['title']+' '+i['hook']
        n=len(' '.join(x['x'] for x in b).split())
        if n<330: err.append(f'{eid}: words={n} <330')
        if n>480: err.append(f'{eid}: words={n} >480')
        if i['words']!=n: err.append(f'{eid}: index words {i["words"]} != {n}')
        if LAT.search(full): err.append(f'{eid}: latin letters')
        if re.search(r"[\U0001F300-\U0001FAFF\u2600-\u27BF]",full): err.append(f'{eid}: emoji')
        for w in BANNED:
            if w in full: err.append(f'{eid}: banned {w!r}')
        for w in HEALTH:
            if re.search(r"(?<![\u0621-\u064A])"+re.escape(w)+r"(?![\u0621-\u064A])",full): err.append(f'{eid}: health word {w!r}')
        hs=[x['x'] for x in b if x['t']=='h2']
        if len(set(hs))!=len(hs): err.append(f'{eid}: repeated heading')
        if len(hs)<13: err.append(f'{eid}: only {len(hs)} sections')
        own=Counter(s for x in b for s in sents(x['x']))
        for s,c in own.items():
            if c>1: err.append(f'{eid}: repeated sentence in text {s[:40]!r}')
        for x in b:
            if x['t']!='p': continue
            for s in sents(x['x']):
                o=ss[s]-{eid}
                if o: err.append(f'{eid}: sentence shared with {sorted(o)[0]}: {s[:45]!r}')
        if len(titles[i['title']])>1: err.append(f'{eid}: title shared with {sorted(titles[i["title"]]-{eid})[0]}')
        if len(hooks[i['hook']])>1: err.append(f'{eid}: hook shared')
        grp=lambda k: re.sub(r'-\d+$','',k)
        bad=[g for g in sh(ws(' '.join(x['x'] for x in b if x['t']=='p'))) if len({grp(k) for k in gram[g]})>5 and sum(w in PLN for w in g.split())<2]
        if bad: err.append(f'{eid}: {len(bad)} six-grams in >5 texts e.g. {bad[0]!r}')
    if err:
        print(f'FAIL ({len(err)})'); [print(' -',e) for e in err[:80]]; sys.exit(1)
    print(f'PASS {len(new)} new items clean')
main()
