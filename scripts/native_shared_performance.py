"""Versioned general-runtime asset substitution for native canonical pages."""
from pathlib import Path
import hashlib,re
ROOT=Path(__file__).resolve().parents[1]

def apply_native_shared_runtime(s):
 if 'id="aq-native-route"' not in s or 'data-aq-native-performance' in s[:1000]:return s
 paths=(('aq-bundle-7-7c0095ea3d.js','aq-native-runtime-7.min.js'),('vedic-direct-route.js','vedic-direct-route-native.js'),('aq-bundle-9-76f168bf0d.js','aq-native-runtime-9.js'),('aq-bundle-11-8ea9d1d92b.js','aq-native-runtime-11.js'))
 for old,new in paths:
  pattern=r'(?<=/)(?:'+re.escape(old)+'|'+re.escape(new)+r')(?:\?[^"\s<>]*)?(?=")'
  if not re.search(pattern,s):continue
  blob=(ROOT/'assets/js'/new).read_bytes();url=new+'?v=sha256-'+hashlib.sha256(blob).hexdigest()[:16]
  s,n=re.subn(pattern,url,s);assert n==1,(new,n)
 return s
