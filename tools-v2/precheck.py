#!/usr/bin/env python3
"""Pre-merge check: compare a batch against the corpus before merging.

Usage: python3 precheck.py data/synastry/aspect.json batch.py
Reports 6-grams in the new entries that already occur in >=1 existing entry
(so the merge would push the total above 3), plus length/title/verdict issues.
"""
import json, re, sys, importlib.util
from collections import defaultdict

PUNCT = "،؛:!؟?.,()«»\"'—-…ـ*# \t\r\n"
WORD_RE = re.compile(r"[\w\u0621-\u064A\u0660-\u0669]+", re.UNICODE)

def words(s): return WORD_RE.findall(s)

def shingles(ws, n=6):
    return {" ".join(ws[i:i+n]) for i in range(len(ws)-n+1)}

path, batch = sys.argv[1], sys.argv[2]
if batch.endswith(".json"):
    class M: pass
    mod = M(); mod.ENTRIES = json.load(open(batch, encoding="utf-8"))
else:
    spec = importlib.util.spec_from_file_location("b", batch)
    mod = importlib.util.module_from_spec(spec); spec.loader.exec_module(mod)
data = json.load(open(path, encoding="utf-8"))

counts = defaultdict(set)
for e in data:
    blob = (e.get("deep", "") + " " + e.get("text", ""))
    for s in shingles(words(blob)):
        counts[s].add(e["id"])

titles = {e.get("title") for e in data if e.get("title")}
problems = 0
for ent in mod.ENTRIES:
    eid = ent["id"]
    short = eid.replace("synastry.aspect.", "")
    d, v, t = ent["deep"], ent.get("verdict", ""), ent["title"]
    if not (2000 <= len(d) <= 2400): print(f"{short}: deep len={len(d)}"); problems += 1
    if not (120 <= len(v) <= 240): print(f"{short}: verdict len={len(v)}"); problems += 1
    paras = [p for p in d.split("\n\n") if p.strip()]
    if not (10 <= len(paras) <= 13): print(f"{short}: paragraphs={len(paras)}"); problems += 1
    if t in titles: print(f"{short}: title reused {t!r}"); problems += 1
    for bad in ["في هذا الموضع", "جملة تُقال", "بلا أن", "ذلك،", "الميزة أن", "الثمن أن", "هوية هذا البيت", "من يجرّب أن", "والثمن"]:
        if bad in t + v + d: print(f"{short}: banned {bad!r}"); problems += 1
    new_sh = shingles(words(d))
    for s in new_sh:
        if len(counts[s]) >= 3:
            print(f"{short}: 6-gram already in {len(counts[s])}: {s}"); problems += 1
print("PRECHECK OK" if problems == 0 else f"PRECHECK: {problems} issues")
