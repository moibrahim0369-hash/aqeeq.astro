"""Remove unrelated calculator assets from the native Sky document only."""
import re,hashlib
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
SKY_VARIANTS={
  "aq-bundle-7-7c0095ea3d.js":"js",
  "aq-bundle-1-37dac89bcd.css":"css",
  "aq-bundle-2-eeba0065cc.css":"css",
  "aq-bundle-4-187d4d53aa.css":"css",
  "aq-bundle-3-5e3b81ca14.css":"css",
  "aq-bundle-5-b28f25659e.css":"css",
  "aq-bundle-7-7796054c05.css":"css",
  "aq-bundle-9-44d263bd63.css":"css",
  "aq-bundle-12-5a739b190f.css":"css",
  "aq-bundle-16-2d53a6f157.css":"css",
}
def apply_sky_variants(s):
 for orig,folder in SKY_VARIANTS.items():
  p=Path(orig);variant=p.stem+"-sky-route"+p.suffix
  data=(ROOT/"assets"/folder/variant).read_bytes()
  fresh=variant+"?v=sha256-"+hashlib.sha256(data).hexdigest()[:16]
  pattern=r"(?<=/)"+r"(?:"+re.escape(orig)+"|"+re.escape(variant)+r")(?:(?:\?)[^\"\s<>]*)?(?=\")"
  s,n=re.subn(pattern,fresh,s);assert n==1,(orig,n)
 return s
def apply_sky_early_consent(s):
 data=(ROOT/'assets/analytics/consent-early.js').read_bytes()
 url='/assets/analytics/consent-early.js?v=sha256-'+hashlib.sha256(data).hexdigest()[:16]
 tag='<script async data-aq-analytics="1" src="'+url+'"></script>'
 s=re.sub(r'<script async data-aq-analytics="1" src="/assets/analytics/consent-early\.js\?[^"]+"></script>','',s)
 assert s.count('<head>')==1
 return s.replace('<head>','<head>'+tag,1)

SCRIPTS=['aq-bundle-3-9423aecddd','aq-bundle-6-ff60eb33a9','karmic-input','forecast-focus-glow','vedic-direct-route','home-paid-banner-swipe','vedic-compat-core','vedic-compat-data','vedic-compat-ui','vedic-kaalsarp-types','vedic-match-texts','vedic-match','lifepath-tree','year2027-map','year2027-calendar-corrections','year2027-export','year2027-detail','year2027-paid-layout','home-zodiac-picker','home-transit-rail-match']
STYLES=[]
ASSETS=['aq-bundle-js2-bdeaca2ae4','aq-bundle-5-4c91864fb7','aq-bundle-7-7c0095ea3d','aq-bundle-9-50c9c07729','aq-bundle-10-a568bf5f1e','aq-bundle-11-8ea9d1d92b','live-sky-planet-rows','live-sky-seo-routes','web-navigation']
def optimize_native_sky(s):
 for a in SCRIPTS:s=re.sub(r'<script\b[^>]*\bsrc="[^"]*/?'+re.escape(a)+r'\.js(?:\?[^"]*)?"[^>]*>\s*</script>','',s,flags=re.I)
 for a in STYLES:s=re.sub(r'<link\b[^>]*\bhref="[^"]*/?'+re.escape(a)+r'\.css(?:\?[^"]*)?"[^>]*>','',s,flags=re.I)
 for a in ASSETS:s=re.sub(r'('+re.escape(a)+r'\.js)(?:\?[^"\s<>]*)?',r'\1?v=20261222-sky-responsive',s)
 if 'live-sky-native-navigation.js' not in s:s=s.replace('</head>','<script defer src="/assets/js/live-sky-native-navigation.js?v=20261222-sky-responsive"></script></head>',1)
 return apply_sky_early_consent(apply_sky_variants(s))
