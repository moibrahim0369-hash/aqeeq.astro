from pathlib import Path
import re, subprocess
assets = {
 '41a3a9ee0e6082e7e5bea6ec8840713e1883d753': ('assets/css/aq-home-section-titles.css','assets/js/aq-bundle-9-50c9c07729.js','assets/js/aq-bundle-7-7c0095ea3d.js','assets/js/home-now-transits.js','assets/js/home-footer-links.js'),
 '029aceee443bd01f367a35a04368017170190d77': ('assets/css/web-navigation.css',),
 'a6b58897c11d60c25105e42013a3401b72f55ebb': ('assets/js/aq-header-clearance.js',),
}
for sha, paths in assets.items():
 for p in paths:
  Path(p).write_bytes(subprocess.check_output(['git','show',sha+':'+p]))
refs = (
 (rb'aq-bundle-9-50c9c07729\.js\?v=20261212-home-editorial',b'aq-bundle-9-50c9c07729.js?v=20261213-release-visual'),
 (rb'aq-bundle-7-7c0095ea3d\.js\?v=20261213-guest-compat',b'aq-bundle-7-7c0095ea3d.js?v=20261213-release-visual'),
 (rb'aq-home-section-titles\.css\?v=(20261213-reads-fit|20261212-home-editorial)',b'aq-home-section-titles.css?v=20261213-release-visual'),
 (rb'web-navigation\.css\?v=202612120005',b'web-navigation.css?v=20261213-sticky-review'),
 (rb'aq-header-clearance\.js\?v=(202612121110|202612121722|202612121824)',b'aq-header-clearance.js?v=20261213-life-path-edit-review'),
)
raw = subprocess.check_output(['git','grep','-l','-z','-F','home-zodiac-picker.js?v=20261213-home-calendar','--','*.html']).decode()
paths = [Path(p) for p in raw.split('\0') if p]
assert len(paths)==60 and {Path('index.html'),Path('life-path/index.html')} <= set(paths)
totals=[0]*len(refs)
for p in paths:
 s=p.read_bytes(); old=s
 for i,(reg,new) in enumerate(refs):
  s,n=re.subn(reg,new,s)
  assert n<=1,(p,reg,n)
  totals[i]+=n
 assert s!=old,p
 p.write_bytes(s)
assert min(totals)>=40,totals
print('Updated',len(paths),'entry documents;',totals)
