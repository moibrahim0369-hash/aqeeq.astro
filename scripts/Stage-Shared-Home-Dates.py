from pathlib import Path
import subprocess
old='home-zodiac-picker.js?v=20261213-home-calendar'
paths=[Path(p) for p in subprocess.check_output(['git','grep','-l','-z','-F',old,'--','*.html']).decode().split('\0') if p]
assert len(paths)==60 and {Path('index.html'),Path('life-path/index.html')} <= set(paths)
for p in paths:
 s=p.read_bytes()
 for k in (b'js',b'css'):
  marker=b'home-zodiac-picker.'+k+b'?v=20261213-home-calendar'
  assert s.count(marker)==1,(p,k)
  s=s.replace(marker,b'home-zodiac-picker.'+k+b'?v=20261213-shared-dates')
 p.write_bytes(s)
