#!/usr/bin/env python3
"""Quality gates for synastry v2 aspect texts.

Usage: python3 gates.py <repo>/data/synastry/aspect.json [--only id1,id2,...]
Checks every entry that has structure_version == 2 (or only the listed ids).
Corpus-level checks (6-gram sharing, title uniqueness) always run over the
whole file.
"""
import json, re, sys, unicodedata
from collections import Counter, defaultdict

BANNED = ["في هذا الموضع", "جملة تُقال", "بلا أن", "ذلك،", "الميزة أن",
          "الثمن أن", "هوية هذا البيت", "من يجرّب أن", "والثمن"]
DYAD = ["يُفهم", "تُفهم", "يُقرأ", "تُقرأ", "يُقاس", "تُقاس"]
PUNCT = "،؛:!؟?.,()«»\"'—-…ـ*# \t\r\n"
WORD_RE = re.compile(r"[\w\u0621-\u064A\u0660-\u0669]+", re.UNICODE)

def words(s):
    return WORD_RE.findall(s)

def norm_sentence(s):
    s = s.strip(PUNCT)
    s = re.sub(r"\s+", " ", s)
    return s

def sentences(s):
    parts = re.split(r"[.!؟?\n]+", s)
    return [norm_sentence(p) for p in parts if len(norm_sentence(p)) > 12]

def shingles(ws, n=6):
    return {" ".join(ws[i:i+n]) for i in range(len(ws)-n+1)}

def check_entry(e, errors):
    eid = e["id"]
    for f in ("title", "verdict", "deep"):
        if f not in e:
            errors.append(f"{eid}: missing {f}")
            return
    t, s, d = e["title"], e["verdict"], e["deep"]
    nw = len(t.split())
    if not (2 <= nw <= 4):
        errors.append(f"{eid}: title words={nw} ({t!r})")
    if not (120 <= len(s) <= 240):
        errors.append(f"{eid}: verdict len={len(s)}")
    if not (2000 <= len(d) <= 2400):
        errors.append(f"{eid}: deep len={len(d)}")
    paras = [p for p in d.split("\n\n") if p.strip()]
    if not (10 <= len(paras) <= 13):
        errors.append(f"{eid}: paragraphs={len(paras)}")
    blob = t + "\n" + s + "\n" + d
    for b in BANNED:
        if b in blob:
            errors.append(f"{eid}: banned string {b!r}")
    dy = sum(blob.count(v) for v in DYAD)
    if dy > 3:
        errors.append(f"{eid}: dyad verbs={dy}")
    ss = sentences(d)
    c = Counter(ss)
    for sent, n in c.items():
        if n > 1:
            errors.append(f"{eid}: repeated sentence {sent[:40]!r} x{n}")

def main():
    path = sys.argv[1]
    only = None
    if "--only" in sys.argv:
        only = set(sys.argv[sys.argv.index("--only")+1].split(","))
    data = json.load(open(path))
    errors = []
    # corpus structures
    title_seen = {}
    shingle_count = defaultdict(set)  # shingle -> entry ids
    for e in data:
        if e.get("structure_version") == 2:
            t = e.get("title")
            if t in title_seen and title_seen[t] != e["id"]:
                errors.append(f"title {t!r} shared by {title_seen[t]} and {e['id']}")
            title_seen[t] = e["id"]
        for field in ("text", "deep"):
            v = e.get(field)
            if v:
                for sh in shingles(words(v)):
                    shingle_count[sh].add(e["id"])
    # shared 6-gram above 3 entries
    over = {sh: ids for sh, ids in shingle_count.items() if len(ids) > 3}
    # entry-level checks
    for e in data:
        if e.get("structure_version") != 2:
            continue
        if only and e["id"] not in only:
            continue
        check_entry(e, errors)
    # report shared shingles that come from NEW v2 deep text only
    # (legacy v1 bodies share boilerplate among themselves; that is out of scope)
    v2ids = {e["id"] for e in data if e.get("structure_version") == 2}
    for e in data:
        if e.get("structure_version") != 2:
            continue
        if only and e["id"] not in only:
            continue
        for sh in shingles(words(e["deep"])):
            ids = shingle_count[sh]
            if len(ids) > 3:
                errors.append(f"{e['id']}: 6-gram in {len(ids)} entries: {sh!r}")
    if errors:
        print(f"FAIL ({len(errors)} problems)")
        for e_ in errors[:60]:
            print(" -", e_)
        sys.exit(1)
    n = sum(1 for e in data if e.get("structure_version") == 2)
    print(f"PASS: {n} v2 entries clean ({len(data)} total in file)")

if __name__ == "__main__":
    main()
