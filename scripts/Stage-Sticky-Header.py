from pathlib import Path
import subprocess
old = b'web-navigation.css?v=202612120005'
new = b'web-navigation.css?v=20261213-sticky-review'
raw = subprocess.check_output(['git','grep','-l','-z','-F',old.decode(),'--','*.html']).decode()
paths = [Path(p) for p in raw.split('\0') if p]
assert 40 <= len(paths) <= 100 and Path('index.html') in paths
for p in paths:
    s=p.read_bytes()
    assert s.count(old)==1, p
    p.write_bytes(s.replace(old,new))
