from pathlib import Path
import subprocess
paths = subprocess.check_output(['git','grep','-l','-z','-F','home-zodiac-picker.js?v=20261213-zodiac-art','--','*.html']).decode().split('\0')
paths = [Path(p) for p in paths if p]
assert Path('index.html') in paths and 40 <= len(paths) <= 100, len(paths)
for p in paths:
    old = p.read_bytes()
    new = old
    for a,b in (
        (b'home-zodiac-picker.js?v=20261213-zodiac-art', b'home-zodiac-picker.js?v=20261213-home-calendar'),
        (b'home-zodiac-picker.css?v=20261213-zodiac-art', b'home-zodiac-picker.css?v=20261213-home-calendar'),
        (b'forecast-cards-cons.js?v=202612091150', b'forecast-cards-cons.js?v=20261213-home-calendar'),
    ):
        assert new.count(a) == 1, (str(p),a,new.count(a))
        new = new.replace(a,b)
    p.write_bytes(new)
print(f'Updated {len(paths)} native entry shells')
