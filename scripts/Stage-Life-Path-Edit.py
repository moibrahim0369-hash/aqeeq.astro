from pathlib import Path
import re, subprocess
marker = r'aq-header-clearance\.js\?v=(202612121110|202612121722|202612121824)'
files = subprocess.check_output(['git','grep','-l','-z','-E',marker,'--','*.html']).decode().split('\0')
paths = [Path(x) for x in files if x]
assert 40 <= len(paths) <= 100 and {Path('index.html'), Path('life-path/index.html')} <= set(paths)
for p in paths:
    s,n = re.subn(marker.encode(),b'aq-header-clearance.js?v=20261213-life-path-edit-review',p.read_bytes())
    assert n==1,p
    p.write_bytes(s)
