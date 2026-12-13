from pathlib import Path
import re, subprocess
rows=subprocess.check_output(['git','grep','-l','-F','home-paid-banners.css?v=20261213-report-cta','HEAD','--','*.html']).decode().splitlines()
n=0
for row in rows:
    p=Path(row.split(':',1)[1])
    s=p.read_bytes().decode()
    found=re.search(r'(<a\b[^>]*id="aqh-karmic"[^>]*>)(.*?)(</a>)',s,re.S)
    assert found,str(p)
    block,c=re.subn(r'(<span class="aqh-tool-t"><em>الذيل الكارمي</em><b>)[^<]*(</b><small>)[^<]*(</small>)',
        r'\1ما الدَّين الذي ورثته من عائلتك؟\2اقرأ كيف قد يظهر أثره في اختياراتك وعلاقاتك اليومية.\3',found[2],count=1)
    assert c==1,str(p)
    s=s[:found.start(2)]+block+s[found.end(2):]
    s=s.replace('home-paid-banners.css?v=20261213-report-cta','home-paid-banners.css?v=20261213-report-copy',1)
    p.write_bytes(s.encode())
    n+=1
assert n>=58,n
print('Updated copy on',n,'site entry pages')
