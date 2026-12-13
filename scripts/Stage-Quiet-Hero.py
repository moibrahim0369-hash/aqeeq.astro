from pathlib import Path
import re, subprocess
marker='home-zodiac-picker.js?v=20261213-shared-dates-focus'
paths=[Path(p) for p in subprocess.check_output(['git','grep','-l','-z','-F',marker,'--','*.html']).decode().split('\0') if p]
assert len(paths)==60 and Path('index.html') in paths
row=re.compile(rb'(?ms)^[ \t]*<div class="aq-hero-cta-row aqh-cta-row aqh-seq"[^>]*>(.*?)</div>[ \t]*\r?\n')
for p in paths:
 s=p.read_bytes()
 rr=list(row.finditer(s))
 assert len(rr)==1,(p,len(rr))
 item=rr[0]
 body=item[1]
 assert body.count(b'<a ')==2 and body.count(b'</a>')==2 and b'<div' not in body,p
 assert 'ابدأ رحلتك'.encode() in body and 'استثمر في ذاتك'.encode() in body,p
 end=s[:item.start()]+s[item.end():]
 for k in (b'aqh-invest-line',b'aqh-values',b'home-intro',b'aqh-nav-invest',b'aqh-y27',b'aqh-karmic'):
  assert k in end,(p,k)
 p.write_bytes(end)
print(f'Removed only the two-link hero row in {len(paths)} shared home shells.')
