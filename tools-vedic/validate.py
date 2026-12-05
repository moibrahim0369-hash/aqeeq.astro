#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Quality gates for the Vedic patterns library (assets/data/vedic-patterns).

Mirrors the gates the Western/transit writers ran:
- every text >= 320 words (paragraph words; h2 headings not counted)
- banned strings (library rules + design copy rules)
- no Latin letters, no em/en dashes, no masculine/feminine slash
- no repeated sentence inside one text
- titles unique across the library
- no 6-gram shared by more than 3 texts (template/duplication scan)
- opening 4-gram diversity across the library
"""
import json, os, re, sys
from collections import Counter, defaultdict

OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),
                   "assets/data/vedic-patterns")
WORD_RE = re.compile(r"[\wء-ي٠-٩]+", UNI := re.UNICODE)
PUNCT = "،؛:!؟?.,()«»\"'—-…ـ*# \t\r\n"

BANNED = [
    # library-wide banned words (writers' list)
    "مفتاح", "مفاتيح", "طُعم", "طعم", "بصفتي", "من الجدير", "في الختام", "محمد",
    # template phrases banned by the synastry gates
    "في هذا الموضع", "جملة تُقال", "بلا أن", "الميزة أن", "الثمن أن",
    "هوية هذا البيت", "من يجرّب أن", "والثمن",
    # design copy rules (no softeners/disclaimers, no symbolic-talk)
    "رمزية", "رمزي", "للتأمل فقط", "لا نتنبأ", "لا نحكم عليك",
    "ليس علمًا", "مجرد احتمال", "للترفيه",
    # health words cleaned from the library
    "الأرق", "الدواء", "الأدوية", "المرض", "الأمراض", "الطبيب", "النظام الغذائي",
]

def words(s):
    return WORD_RE.findall(s)

def norm_sentence(s):
    return re.sub(r"\s+", " ", s.strip(PUNCT))

def sentences(s):
    return [n for n in (norm_sentence(p) for p in re.split(r"[.!؟?\n]+", s)) if len(n) > 12]

def shingles(ws, n=6):
    return {" ".join(ws[i:i+n]) for i in range(len(ws) - n + 1)}

def main():
    idx = json.load(open(os.path.join(OUT, "index.json"), encoding="utf-8"))
    errors, titles, openings = [], {}, defaultdict(list)
    shingle_count = defaultdict(set)
    docs = {}
    for it in idx["items"]:
        p = os.path.join(os.path.dirname(OUT), "vedic-patterns", it["id"] + ".json")
        d = json.load(open(p, encoding="utf-8"))
        docs[it["id"]] = d
        blob = " ".join(b["x"] for b in d["body"] if b["t"] == "p")
        for sh in shingles(words(blob)):
            shingle_count[sh].add(it["id"])
    for it in idx["items"]:
        eid, d = it["id"], docs[it["id"]]
        paras = [b["x"] for b in d["body"] if b["t"] == "p"]
        blob = "\n".join(paras)
        n = len(words(blob))
        if n < 320:
            errors.append(f"{eid}: words={n}")
        if it.get("words") != n:
            errors.append(f"{eid}: index words {it.get('words')} != {n}")
        for b in BANNED:
            if b in blob or b in it["title"] or b in it["hook"]:
                errors.append(f"{eid}: banned {b!r}")
        if re.search(r"[A-Za-z]", blob):
            errors.append(f"{eid}: latin letters")
        if re.search(r"[—–]", blob + it["title"] + it["hook"]):
            errors.append(f"{eid}: em/en dash")
        if re.search(r"[ء-ي]/[ء-ي]", blob):
            errors.append(f"{eid}: m/f slash")
        c = Counter(sentences(blob))
        for sent, k in c.items():
            if k > 1:
                errors.append(f"{eid}: repeated sentence {sent[:40]!r} x{k}")
        t = it["title"]
        if t in titles:
            errors.append(f"title {t!r} shared by {titles[t]} and {eid}")
        titles[t] = eid
        first = " ".join(words(paras[0])[:4]) if paras else ""
        if first:
            openings[first].append(eid)
    for eid, d in docs.items():
        blob = " ".join(b["x"] for b in d["body"] if b["t"] == "p")
        for sh in shingles(words(blob)):
            if len(shingle_count[sh]) > 3:
                errors.append(f"{eid}: 6-gram in {len(shingle_count[sh])} texts: {sh!r}")
                break
    for op, ids in openings.items():
        if len(ids) > 1:
            errors.append(f"opening {op!r} shared by {ids[:4]}{'...' if len(ids)>4 else ''}")
    if errors:
        print(f"FAIL ({len(errors)} problems, {len(idx['items'])} texts)")
        for e in errors[:80]:
            print(" -", e)
        sys.exit(1)
    print(f"PASS: {len(idx['items'])} texts clean")

if __name__ == "__main__":
    main()
