#!/usr/bin/env python3
"""Remove unreachable legacy forms and Matrix-only bootstrap from native Sky."""
from pathlib import Path
import sys
from native_sky_performance import SKY_PAGES,isolate_sky_dormant
ROOT=Path(__file__).resolve().parents[1]
PAGES=SKY_PAGES
for p in PAGES:
 path=ROOT/p;old=path.read_text();new=isolate_sky_dormant(old)
 if '--check' in sys.argv:assert new==old,p+' stale'
 else:path.write_text(new)
 print(p,len(old.encode())-len(new.encode()),'bytes')
