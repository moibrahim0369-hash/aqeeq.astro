#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Apply hand-rewritten v2 fields (title/verdict/deep) to existing entries."""
import json, sys, importlib.util

path, fixfile = sys.argv[1], sys.argv[2]
spec = importlib.util.spec_from_file_location("fix", fixfile)
mod = importlib.util.module_from_spec(spec); spec.loader.exec_module(mod)
data = json.load(open(path, encoding="utf-8"))
by = {e["id"]: e for e in data}
for ent in mod.ENTRIES:
    row = by[ent["id"]]
    assert row.get("structure_version") == 2, ent["id"]
    row["title"] = ent["title"]
    row["verdict"] = ent.get("verdict", ent["summary"])
    row["deep"] = ent["deep"]
json.dump(data, open(path, "w", encoding="utf-8"), ensure_ascii=False, indent=2)
print("applied", len(mod.ENTRIES), "entries")
