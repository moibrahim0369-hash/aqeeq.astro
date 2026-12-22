"""Remove unrelated calculator assets from the native Sky document only."""
import re,hashlib,json
from pathlib import Path
from html.parser import HTMLParser
ROOT=Path(__file__).resolve().parents[1]
SKY_PAGES=['live-sky/index.html']+[x['path'] for x in json.loads((ROOT/'scripts/sky-route-manifest.json').read_text())]
assert len(set(SKY_PAGES))==len(SKY_PAGES)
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
 pattern=r'<script async data-aq-analytics="1" src="/assets/analytics/consent-early\.js\?[^"]+"></script>'
 # Preserve the approved first-paint header style order while refreshing the hash.
 if re.search(pattern,s):
  assert len(re.findall(pattern,s))==1
  return re.sub(pattern,tag,s,count=1)
 assert s.count('<head>')==1
 return s.replace('<head>','<head>'+tag,1)

def apply_sky_core(s):
 data=(ROOT/'assets/js/aq-native-sky-core.min.js').read_bytes()
 url='/assets/js/aq-native-sky-core.min.js?v=sha256-'+hashlib.sha256(data).hexdigest()[:16]
 pattern=r'(?:/?assets/dist/aq-bundle-js2-bdeaca2ae4\.js|/assets/js/aq-native-sky-core\.min\.js)(?:\?[^"]*)?(?=")'
 s,n=re.subn(pattern,url,s);assert n==1
 return s

SKY_DORMANT={'lifepath-compat','matrix-compat','matrix-child','year2027','karmic','compat'}
class SkyPanelParser(HTMLParser):
 def __init__(self,s):
  super().__init__(convert_charrefs=False);self.stack=[];self.sections=[];self.offsets=[0]
  for line in s.splitlines(keepends=True):self.offsets.append(self.offsets[-1]+len(line))
 def pos(self):line,col=self.getpos();return self.offsets[line-1]+col
 def handle_starttag(self,t,a):
  if t not in {'area','base','br','col','embed','hr','img','input','link','meta','param','source','track','wbr'}:self.stack.append((t,dict(a).get('id'),self.pos()))
 def handle_endtag(self,t):
  for i in range(len(self.stack)-1,-1,-1):
   if self.stack[i][0]==t:
    x=self.stack[i];parent=self.stack[i-1] if i>0 else None
    if t=='section' and parent and parent[0]=='main' and x[1] in SKY_DORMANT:self.sections.append((x[1],x[2],self.pos()+len('</section>')))
    self.stack=self.stack[:i];return

def isolate_sky_dormant(s):
 # Keep each section ID and class so the existing native link router can
 # still navigate to the correct legacy destination. The unavailable form
 # markup is redundant on Sky; originals remain in all calculator routes.
 p=SkyPanelParser(s);p.feed(s);assert {x[0] for x in p.sections}==SKY_DORMANT
 for name,a,b in reversed(sorted(p.sections,key=lambda x:x[1])):
  old=s[a:b];placeholder='<section class="sec" id="'+name+'" data-aq-sky-dormant hidden></section>'
  if old!=placeholder:s=s[:a]+placeholder+s[b:]
 # This legacy Matrix data loader otherwise requests a 306KB dataset on
 # every Sky visit after load. The actual matrix route still loads it.
 loader=r'<script>/\* ملف بيانات المصفوفة \(306KB\).*?destiny-matrix-data\.js\?v=202612091150.*?</script>'
 s,n=re.subn(loader,'',s,count=1,flags=re.S);assert n==1 or 'destiny-matrix-data.js?v=202612091150' not in s
 data=(ROOT/'assets/js/live-sky-native-navigation.js').read_bytes()
 url='live-sky-native-navigation.js?v=sha256-'+hashlib.sha256(data).hexdigest()[:16]
 s,n=re.subn(r'live-sky-native-navigation\.js(?:\?[^"]*)?(?=")',url,s,count=1);assert n==1
 return s

SCRIPTS=['aq-bundle-3-9423aecddd','aq-bundle-6-ff60eb33a9','karmic-input','forecast-focus-glow','vedic-direct-route','home-paid-banner-swipe','vedic-compat-core','vedic-compat-data','vedic-compat-ui','vedic-kaalsarp-types','vedic-match-texts','vedic-match','lifepath-tree','year2027-map','year2027-calendar-corrections','year2027-export','year2027-detail','year2027-paid-layout','home-zodiac-picker','home-transit-rail-match']
STYLES=[]
ASSETS=['aq-bundle-js2-bdeaca2ae4','aq-bundle-5-4c91864fb7','aq-bundle-7-7c0095ea3d','aq-bundle-9-50c9c07729','aq-bundle-10-a568bf5f1e','aq-bundle-11-8ea9d1d92b','live-sky-planet-rows','live-sky-seo-routes','web-navigation']
def optimize_native_sky(s):
 for a in SCRIPTS:s=re.sub(r'<script\b[^>]*\bsrc="[^"]*/?'+re.escape(a)+r'\.js(?:\?[^"]*)?"[^>]*>\s*</script>','',s,flags=re.I)
 for a in STYLES:s=re.sub(r'<link\b[^>]*\bhref="[^"]*/?'+re.escape(a)+r'\.css(?:\?[^"]*)?"[^>]*>','',s,flags=re.I)
 for a in ASSETS:s=re.sub(r'('+re.escape(a)+r'\.js)(?:\?[^"\s<>]*)?',r'\1?v=20261222-sky-responsive',s)
 if 'live-sky-native-navigation.js' not in s:s=s.replace('</head>','<script defer src="/assets/js/live-sky-native-navigation.js?v=20261222-sky-responsive"></script></head>',1)
 return isolate_sky_dormant(apply_sky_early_consent(apply_sky_core(apply_sky_variants(s))))
