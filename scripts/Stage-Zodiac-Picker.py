from pathlib import Path
import re,subprocess
files=subprocess.check_output(['git','grep','-l','-F','home-zodiac-picker.js','HEAD','--','*.html']).decode().splitlines()
n=0
for row in files:
    p=Path(row.split(':',1)[1])
    if p.parts[0]=='preview-app':continue
    s=p.read_bytes().decode()
    s,a=re.subn(r'(home-zodiac-picker\.js)(?:\?v=[\w.-]+)?(?=["\x27])',r'\1?v=20261213-zodiac-art',s)
    s,b=re.subn(r'(home-zodiac-picker\.css)(?:\?v=[\w.-]+)?(?=["\x27])',r'\1?v=20261213-zodiac-art',s)
    assert a==b==1,(p,a,b)
    p.write_bytes(s.encode())
    n+=1
assert n>=55,n
print('Synchronized new zodiac picker through',n,'entry routes')
