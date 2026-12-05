#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Quality gates for the Vedic patterns library (assets/data/vedic-patterns).

Two modes:
  python3 tools-vedic/validate.py
      Full-library gate. Used before an archive / after a batch.
  python3 tools-vedic/validate.py --file tools-vedic/texts/b244.py
      Gate one new texts module against the whole library (counts include it).

Gates
- every text >= 320 paragraph words (h2 headings not counted)
- banned strings (library rules + design copy rules)
- no Latin letters, no em/en dashes, no masculine/feminine slash
- no repeated sentence inside one text
- title unique across the library
- heading <= 10 words, no heading in more than 3 texts, no two headings in the
  same text with the same opening structure
- no 5-word sequence shared by more than 3 texts
- opening must not be definitional: the first 6 words may not name a planet
"""
import argparse, importlib.util, json, os, re, sys
from collections import Counter, defaultdict

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "assets/data/vedic-patterns")
WORD_RE = re.compile(r"[\wء-ي٠-٩]+", re.UNICODE)
PUNCT = "،؛:!؟?.,()«»\"'—-…ـ*# \t\r\n"
PLANETS = ("شمس", "قمر", "مريخ", "عطارد", "مشتري", "زهرة", "زحل", "راهو", "كيتو", "الشمس", "القمر")

BANNED = [
    "مفتاح", "مفاتيح", "طُعم", "طعم", "بصفتي", "من الجدير", "في الختام", "محمد",
    "في هذا الموضع", "جملة تُقال", "بلا أن", "الميزة أن", "الثمن أن",
    "هوية هذا البيت", "من يجرّب أن", "والثمن",
    "رمزية", "رمزي", "للتأمل فقط", "لا نتنبأ", "لا نحكم عليك",
    "ليس علمًا", "مجرد احتمال", "للترفيه",
    "الأرق", "الدواء", "الأدوية", "المرض", "الأمراض", "الطبيب", "النظام الغذائي",
]


def words(s):
    return WORD_RE.findall(s)


def norm_sentence(s):
    return re.sub(r"\s+", " ", s.strip(PUNCT))


def sentences(s):
    return [n for n in (norm_sentence(p) for p in re.split(r"[.!؟?\n]+", s)) if len(n) > 12]


def shingles(ws, n=5):
    return {" ".join(ws[i:i + n]) for i in range(len(ws) - n + 1)}


def load_library(exclude=()):
    idx = json.load(open(os.path.join(OUT, "index.json"), encoding="utf-8"))
    docs = {}
    for it in idx["items"]:
        if it["id"] in exclude:
            continue
        docs[it["id"]] = json.load(open(os.path.join(OUT, it["id"] + ".json"), encoding="utf-8"))
    five, heads = defaultdict(set), defaultdict(set)
    for iid, d in docs.items():
        blob = " ".join(b["x"] for b in d["body"] if b["t"] == "p")
        for sh in shingles(words(blob)):
            five[sh].add(iid)
        for b in d["body"]:
            if b["t"] == "h2":
                heads[b["x"]].add(iid)
    return idx, docs, five, heads


def load_module(path):
    spec = importlib.util.spec_from_file_location(os.path.basename(path)[:-3], path)
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m.ENTRIES


def blocks(body):
    return [{"t": b[0], "x": b[1]} if isinstance(b, (list, tuple)) else b for b in body]


def check_text(eid, title, hook, body, five, heads, titles_seen, errors, new_ids=()):
    body = blocks(body)
    paras = [b["x"] for b in body if b["t"] == "p"]
    blob = "\n".join(paras)
    n = len(words(blob))
    if n < 320:
        errors.append(f"{eid}: words={n}")
    for b in BANNED:
        if b in blob or b in title or b in hook:
            errors.append(f"{eid}: banned {b!r}")
    if re.search(r"[A-Za-z]", blob):
        errors.append(f"{eid}: latin letters")
    if re.search(r"[—–]", blob + title + hook):
        errors.append(f"{eid}: em/en dash")
    if re.search(r"[ء-ي]/[ء-ي]", blob):
        errors.append(f"{eid}: m/f slash")
    for sent, k in Counter(sentences(blob)).items():
        if k > 1:
            errors.append(f"{eid}: repeated sentence {sent[:40]!r} x{k}")
    if title in titles_seen:
        errors.append(f"title {title!r} shared by {titles_seen[title]} and {eid}")
    titles_seen[title] = eid
    if len(words(title)) > 12:
        errors.append(f"{eid}: title too long ({len(words(title))} words)")
    hs = [b["x"] for b in body if b["t"] == "h2"]
    if len(hs) < 5:
        errors.append(f"{eid}: only {len(hs)} headings")
    for h in hs:
        if len(words(h)) > 10:
            errors.append(f"{eid}: heading too long {h!r}")
        total = len(heads.get(h, set()) | ({eid} if eid in new_ids else set()))
        if total > 3:
            errors.append(f"{eid}: heading in {total} texts {h!r}")
    for i in range(len(hs)):
        for j in range(i + 1, len(hs)):
            a, b2 = words(hs[i]), words(hs[j])
            if a[:2] == b2[:2]:
                errors.append(f"{eid}: two headings share structure {hs[i]!r} / {hs[j]!r}")
    first6 = words(paras[0])[:6] if paras else []
    if any(p in first6 for p in PLANETS):
        errors.append(f"{eid}: definitional opening {paras[0][:40]!r}")
    for sh in shingles(words(blob)):
        total = len(five.get(sh, set()) | ({eid} if eid in new_ids else set()))
        if total > 3:
            errors.append(f"{eid}: 5-gram in {total} texts: {sh!r}")
            break


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--file", help="texts module to check against the library")
    args = ap.parse_args()
    titles_seen, errors = {}, []
    if args.file:
        entries = load_module(args.file)
        new_ids = {e["id"] for e in entries}
        idx, docs, five, heads = load_library(exclude=new_ids)
        for e in entries:
            check_text(e["id"], e["title"], e["hook"], e["body"], five, heads,
                       titles_seen, errors, new_ids)
        scope = f"{len(entries)} new texts"
    else:
        idx, docs, five, heads = load_library()
        for it in idx["items"]:
            d = docs[it["id"]]
            paras = [b["x"] for b in d["body"] if b["t"] == "p"]
            if it.get("words") != len(words("\n".join(paras))):
                errors.append(f"{it['id']}: index words {it.get('words')} != body words")
            check_text(it["id"], it["title"], it["hook"], d["body"], five, heads,
                       titles_seen, errors)
        scope = f"{len(idx['items'])} texts"
    if errors:
        print(f"FAIL ({len(errors)} problems, {scope})")
        for e in errors[:80]:
            print(" -", e)
        sys.exit(1)
    print(f"PASS: {scope} clean")


if __name__ == "__main__":
    main()
