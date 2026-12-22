#!/usr/bin/env python3
"""Apply the approved native Sky performance assets to every existing indexed route.
Preserve each route's original title, description, canonical, structured data and guide.
No content generation or astronomy changes."""
from pathlib import Path
import sys,re
from native_sky_performance import SKY_PAGES,optimize_native_sky
from native_seo_entry import isolate_indexable_entry
ROOT=Path(__file__).resolve().parents[1]
check='--check' in sys.argv

def seo(s):
 return [re.findall(x,s,re.S) for x in (r'<title>.*?</title>',r'<meta[^>]+(?:name="(?:description|robots)"|property="og:[^"]+")[^>]*>',r'<link[^>]+rel="canonical"[^>]*>',r'<script[^>]+type="application/ld\+json"[^>]*>.*?</script>',r'<article[^>]*aria-labelledby="aq-editorial-live-sky"[^>]*>.*?</article>')]
for p in SKY_PAGES:
 path=ROOT/p;old=path.read_text()
 if 'data-aq-native-performance' in old[:1000]:
  print('already native',p);continue
 assert not check,p+' missing performance assets'
 new=optimize_native_sky(old).replace('<html dir="rtl" lang="ar">','<html dir="rtl" lang="ar" data-aq-native-performance>',1)
 new=isolate_indexable_entry(new,'sky')
 assert seo(old)==seo(new),p+' SEO or article changed'
 path.write_text(new)
 print(p,len(old.encode())-len(new.encode()),'bytes saved')
