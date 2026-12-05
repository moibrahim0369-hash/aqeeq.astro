#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Vedic patterns library: rebuild assets/data/vedic-patterns from all batch files.

Reads every tools-vedic/texts/*.py (each defines ENTRIES), rewrites all JSON
bodies and index.json from scratch. Idempotent; safe to re-run after edits.
"""
import json, glob, importlib.util, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "assets/data/vedic-patterns")
WORD_RE = re.compile(r"[\wء-ي٠-٩]+", re.UNICODE)

def main():
    entries = []
    for p in sorted(glob.glob(os.path.join(ROOT, "tools-vedic/texts/*.py"))):
        spec = importlib.util.spec_from_file_location("b", p)
        mod = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(mod)
        entries.extend(mod.ENTRIES)
    seen = set()
    for e in entries:
        if e["id"] in seen:
            raise SystemExit("duplicate id: " + e["id"])
        seen.add(e["id"])
    os.makedirs(OUT, exist_ok=True)
    for old in glob.glob(os.path.join(OUT, "*.json")):
        os.remove(old)
    index = {"version": 1, "section": "أنماطك من الفلك الفيدي", "items": []}
    for e in entries:
        doc = {"slug": e["id"],
               "body": [{"t": t, "x": x} for t, x in e["body"]],
               "related": [], "sources": []}
        fn = e["id"] + ".json"
        with open(os.path.join(OUT, fn), "w", encoding="utf-8") as f:
            json.dump(doc, f, ensure_ascii=False, indent=1)
            f.write("\n")
        n = sum(len(WORD_RE.findall(x)) for t, x in e["body"] if t == "p")
        index["items"].append({
            "id": e["id"], "kind": e["kind"], "title": e["title"],
            "hook": e["hook"], "category": e["category"], "tag": e["tag"],
            "words": n, "bodyUrl": "assets/data/vedic-patterns/" + fn})
    with open(os.path.join(OUT, "index.json"), "w", encoding="utf-8") as f:
        json.dump(index, f, ensure_ascii=False, indent=1)
        f.write("\n")
    print("rebuilt", len(entries), "texts")

if __name__ == "__main__":
    main()
