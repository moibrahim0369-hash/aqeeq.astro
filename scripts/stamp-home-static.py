#!/usr/bin/env python3
"""Stamp first-party Home scripts and styles by exact source bytes.
This prevents current HTML from referencing an earlier cached code/style version.
Also stamp the shared navigation assets on the primary native entry points.
"""
from pathlib import Path
from html.parser import HTMLParser
import hashlib,re,sys,json
ROOT=Path(__file__).resolve().parents[1]
PAGES=['index.html','live-sky/index.html','daily-horoscope/index.html','natal-chart/index.html']+['zodiac-traits/index.html']+['signs/'+s+'/index.html' for s in ('aries','taurus','gemini','cancer','leo','virgo','libra','scorpio','sagittarius','capricorn','aquarius','pisces')]
SHARED={'web-navigation.js','aq-header-clearance.js','reader-position.js'}
# Older reader and Vedic templates also directly load the position helper.
# Pin that helper without changing their unrelated bundles or layout.
POSITION_ONLY=sorted(str(p.relative_to(ROOT)) for p in list(ROOT.glob('vedic*/index.html'))+list(ROOT.glob('signs/*/today/index.html'))+[ROOT/'forecast-reading/index.html'] if p.is_file() and 'reader-position.js' in p.read_text())

DYNAMIC_RE=r'((?:/)?assets/(?:css|js)/aq-home-(?:base-[12]\.css|input-critical\.css|sky-critical-[ab]\.css|runtime-(?:7|8|10|11)\.min\.js|core\.min\.js|forecast\.min\.js|name-meta\.min\.js|lifepath-meta\.min\.js|lite\.js|header-clearance\.js))(?:\?v=[A-Za-z0-9_.-]+)?'
def stamped(url):
 part=url.split('?',1)[0].split('#',1)[0];f=ROOT/part.lstrip('/')
 if not f.is_file() or not part.endswith(('.js','.css')):return url
 if '?' in url and not re.fullmatch(r'v=[A-Za-z0-9_.-]+',url.split('?',1)[1]):return url
 return part+'?v=sha256-'+hashlib.sha256(f.read_bytes()).hexdigest()[:16]
# The native header lazily injects the same helper on routes without a
# direct script. Stamp the generated URL as well, before hashing navigation.
nav=ROOT/'assets/js/web-navigation.js'
nav_source=nav.read_text()
nav_next,n=re.subn(r'/assets/js/reader-position\.js(?:\?v=[A-Za-z0-9_.-]+)?',lambda m:stamped(m.group()),nav_source)
assert n==1,'Expected one native position helper loader'
if '--check' in sys.argv:assert nav_source==nav_next,'Native position helper loader stale'
else:nav.write_text(nav_next)
class Parser(HTMLParser):
 def __init__(self,s,home,position_only=False):
  super().__init__(convert_charrefs=False);self.s=s;self.home=home;self.position_only=position_only;self.changes=[];self.offs=[0]
  for line in s.splitlines(keepends=True):self.offs.append(self.offs[-1]+len(line))
 def handle_starttag(self,t,a):
  d=dict(a);attr='src' if t=='script' else 'href' if t=='link' and d.get('rel')=='stylesheet' else None
  if not attr or not d.get(attr):return
  url=d[attr]
  if re.match(r'^(https?:|//|data:)',url):return
  if self.position_only and Path(url.split('?')[0]).name!='reader-position.js':return
  if not self.home and Path(url.split('?')[0]).name not in SHARED:return
  if not (url.lstrip('/').startswith(('assets/js/','assets/css/','assets/dist/')) or url.split('?')[0].lstrip('/') in ('auth.js','supabase-client.js','astronomy.min.js')):return
  fresh=stamped(url)
  if fresh==url:return
  original=self.get_starttag_text();new=original.replace('"'+url+'"','"'+fresh+'"',1)
  if new==original:return
  line,col=self.getpos();pos=self.offs[line-1]+col;self.changes.append((pos,pos+len(original),new))
for page in PAGES+POSITION_ONLY:
 path=ROOT/page;s=path.read_text();p=Parser(s,page=='index.html',page in POSITION_ONLY);p.feed(s);out=s
 for a,b,v in reversed(p.changes):out=out[:a]+v+out[b:]
 if page=='index.html':
  out=re.sub(DYNAMIC_RE,lambda m:stamped(m.group()),out)
  # Runtime URLs are joined to "assets/js/" by the parser-time loader.
  out=re.sub(r'(?<!/)aq-home-runtime-(?:7|8|10|11)\.min\.js(?:\?v=[A-Za-z0-9_.-]+)?',lambda m:stamped('assets/js/'+m.group()).removeprefix('assets/js/'),out)
  # The root navigation script is parser-written conditionally, preserving legacy order.
  out=re.sub(r'assets/js/web-navigation\.js\?v=[A-Za-z0-9_.-]+',lambda m:stamped(m.group()),out)
  # The root fingerprint detects a genuinely new deployed Home on BFCache restore.
  clean=re.sub(r' data-aq-home-build="[^"]*"','',out,count=1)
  build=hashlib.sha256(clean.encode()).hexdigest()[:20]
  out=clean.replace('<html ',f'<html data-aq-home-build="{build}" ',1)
  build_path=ROOT/'assets/data/home-build.json';body=json.dumps({'build':build},separators=(',',':'))+'\n'
  if '--check' in sys.argv:assert build_path.read_text()==body,'Home build marker stale'
  else:build_path.write_text(body)
 if '--check' in sys.argv:assert s==out,f'{page} stale asset fingerprint'
 else:path.write_text(out)
 print(page,len(p.changes),'direct assets fingerprinted')
