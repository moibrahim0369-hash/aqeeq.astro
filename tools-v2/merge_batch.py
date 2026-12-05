#!/usr/bin/env python3
"""Merge a v2 batch into aspect.json.

Usage: python3 merge_batch.py <repo>/data/synastry/aspect.json batch_XX.py
The batch file defines ENTRIES = [{"id":..., "title":..., "summary":..., "deep":...}]
Adds title/summary/deep/structure_version=2, keeps every existing field
(including the original text) untouched.
"""
import json, sys, importlib.util, collections

path, batch = sys.argv[1], sys.argv[2]
if batch.endswith(".json"):
    class M: pass
    mod = M(); mod.ENTRIES = json.load(open(batch, encoding="utf-8"))
else:
    spec = importlib.util.spec_from_file_location("batch", batch)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)

data = json.load(open(path), object_pairs_hook=collections.OrderedDict)
by_id = {e["id"]: e for e in data}
seen = set()
for ent in mod.ENTRIES:
    eid = ent["id"]
    if eid not in by_id:
        sys.exit(f"unknown id {eid}")
    if eid in seen:
        sys.exit(f"duplicate id in batch {eid}")
    seen.add(eid)
    row = by_id[eid]
    if row.get("structure_version") == 2:
        sys.exit(f"{eid} already upgraded")
    # keep every existing field (summary included), append the v2 fields at the end
    verdict = ent.get("verdict", ent.get("summary"))
    row["title"] = ent["title"]
    row["verdict"] = verdict
    row["deep"] = ent["deep"]
    row["structure_version"] = 2

with open(path, "w", encoding="utf-8") as f:
    json.dump(data, f, ensure_ascii=False, indent=1)
    f.write("\n")
print(f"merged {len(seen)} entries: {sorted(seen)[0]} .. {sorted(seen)[-1]}")
