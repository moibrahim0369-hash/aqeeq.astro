from pathlib import Path
import subprocess
old=b'home-zodiac-picker.js?v=20261213-shared-dates'
paths=[Path(p) for p in subprocess.check_output(['git','grep','-l','-z','-F',old.decode(),'--','*.html']).decode().split('\0') if p]
assert len(paths)==60 and Path('index.html') in paths
for p in paths:
 data=p.read_bytes()
 assert data.count(old)==1,p
 p.write_bytes(data.replace(old,b'home-zodiac-picker.js?v=20261213-shared-dates-focus'))
