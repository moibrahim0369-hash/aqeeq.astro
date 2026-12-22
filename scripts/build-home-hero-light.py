#!/usr/bin/env python3
"""Lift the exact existing responsive WebP artwork out of blocking CSS.
No re-encoding, different art, or geometry. The native styles remain unchanged.
"""
from pathlib import Path
import base64,hashlib,re,sys
ROOT=Path(__file__).resolve().parents[1]
def write(path,data):
 p=ROOT/path
 if '--check' in sys.argv: assert p.read_bytes()==data,str(path)+' stale'
 else:p.write_bytes(data)
css=(ROOT/'home-final-embedded.css').read_text()
matches=list(re.finditer(r'data:image/webp;base64,([A-Za-z0-9+/=]+)',css))
assert len(matches)==2
paths={}
for name,m in zip(('wide','mobile'),matches):
 data=base64.b64decode(m.group(1))
 path='assets/images/home/hero-exact-'+name+'-'+hashlib.sha256(data).hexdigest()[:12]+'.webp'
 write(path,data);css=css.replace(m.group(),'/'+path);paths[name]=path
write('assets/css/aq-home-final-light.css',css.encode())
p=ROOT/'index.html';text=p.read_text();out=text
old='<link href="home-final-embedded.css?v=202612121416" rel="stylesheet"/>'
new='<script id="aq-home-final-css-demand">(function(){var home=/^\\/(?:index\\.html)?$/.test(location.pathname)&&/^(#|#home)?$/.test(location.hash)&&!new URLSearchParams(location.search).has("legacy");document.write(home?\'<link rel="stylesheet" href="assets/css/aq-home-final-light.css?v=sha256-'+hashlib.sha256(css.encode()).hexdigest()[:16]+'">\':\'<link href="home-final-embedded.css?v=202612121416" rel="stylesheet"/>\');})();</script><noscript id="aq-home-final-css-fallback"><link rel="stylesheet" href="assets/css/aq-home-final-light.css?v=sha256-'+hashlib.sha256(css.encode()).hexdigest()[:16]+'"></noscript>'
pattern=r'<script id="aq-home-final-css-demand">.*?</script><noscript id="aq-home-final-css-fallback">.*?</noscript>'
if re.search(pattern,out,re.S):out=re.sub(pattern,lambda _:new,out,count=1,flags=re.S)
else:
 assert out.count(old)==1
 out=out.replace(old,new)
# Match both the preload URL and the actual image source. The original CSS
# background is exactly the same file, so mobile fetches it only once.
for old,path in [('assets/images/home/hero-plate-m.jpg?hero=202612121416',paths['mobile']),('assets/images/home/hero-plate.jpg',paths['wide'])]:
 out=out.replace(old,path)
 assert out.count(path)>=2
if '--check' in sys.argv:assert out==text,'Home hero asset references stale'
else:p.write_text(out)
print('Verified responsive artwork, exact bytes:',paths)
