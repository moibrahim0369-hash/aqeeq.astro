#!/usr/bin/env python3
"""Home only: isolate styles for inactive calculator/forecast routes.
Keep source order, original bundles for all native routes, and exact rule text."""
from pathlib import Path
import sys
ROOT=Path(__file__).resolve().parents[1]
CSS=ROOT/'assets/css'
b4=(CSS/'aq-bundle-4-187d4d53aa.css').read_text()
a=b4.index('/* ==== assets/css/saju.css ==== */')
b9=(CSS/'aq-bundle-9-44d263bd63.css').read_text()
b=b9.index('/* ==== assets/css/signs-page-sky.css ==== */')
c=b9.index('/* ==== assets/css/signs-shortcuts.css ==== */',b)
parts={
 'aq-home-input-critical.css':b4[:a],
 'aq-home-calculator-late.css':b4[a:],
 'aq-home-sky-critical-a.css':b9[:b],
 'aq-home-signs-late.css':b9[b:c],
 'aq-home-sky-critical-b.css':b9[c:],
}
for name, text in parts.items():
 p=CSS/name
 if '--check' in sys.argv:
  assert p.read_text()==text, f'stale {name}'
 else: p.write_text(text)
print('Verified' if '--check' in sys.argv else 'Wrote',len(parts),'exact-order home CSS parts.')
