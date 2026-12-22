"""Versioned general-runtime asset substitution for native canonical pages."""
from pathlib import Path
import hashlib,re
ROOT=Path(__file__).resolve().parents[1]

def apply_native_shared_runtime(s):
 if 'id="aq-native-route"' not in s or 'data-aq-native-performance' in s[:1000]:return s
 paths=(('aq-bundle-7-7c0095ea3d.js','aq-native-runtime-7.min.js'),('vedic-direct-route.js','vedic-direct-route-native.js'))
 for old,new in paths:
  pattern=r'(?<=/)(?:'+re.escape(old)+'|'+re.escape(new)+r')(?:\?[^"\s<>]*)?(?=")'
  if not re.search(pattern,s):continue
  blob=(ROOT/'assets/js'/new).read_bytes();url=new+'?v=sha256-'+hashlib.sha256(blob).hexdigest()[:16]
  s,n=re.subn(pattern,url,s);assert n==1,(new,n)
 return s
