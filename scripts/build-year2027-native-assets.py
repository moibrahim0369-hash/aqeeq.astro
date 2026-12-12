"""Rebase annual-report PDF assets for the nested public route, preserving root checkout."""
import argparse, hashlib, re
from pathlib import Path
p=argparse.ArgumentParser(description=__doc__)
p.add_argument('--root',type=Path,default=Path(__file__).resolve().parents[1])
root=p.parse_args().root
pg=root/'vedic-year-2027/index.html'
s=pg.read_text()
src=root/'assets/js'
def declared(num):
    m=re.search(r'assets/js/(aq-bundle-'+str(num)+r'-[a-f0-9]+\.js)',s)
    if not m: raise ValueError(f'Cannot identify current baseline bundle {num}')
    return m[1]
def write(name,text):
    fname=name+'-'+hashlib.sha256(text.encode()).hexdigest()[:10]+'.js'
    (src/fname).write_text(text)
    return fname
def rebased(fn,count):
    content,n=re.subn(r"new URL\(('\.'|'assets/js/year2027-pdf.js'),\s*location\.href\)",r"new URL(\1,document.baseURI)",(src/fn).read_text())
    if n!=count: raise ValueError(f'Unexpected annual-report URL count in {fn}: {n}')
    return content
pdf=write('year2027-native-pdf',rebased('year2027-pdf.js',1))
core,parts=declared(7),declared(11)
main=rebased(core,3).replace("'assets/js/year2027-pdf.js'","'assets/js/"+pdf+"'")
old="location.hash='#pay';window.dispatchEvent(new Event('aq-year2027-checkout'));"
# The immediately preceding original code already saved input and product to session storage.
if main.count(old)!=1: raise ValueError('Annual checkout entry changed; re-audit before updating')
main=main.replace(old,"if(/^\\/vedic-year-2027\\/(?:index\\.html)?$/.test(location.pathname)){location.assign('/#pay');return;}"+old)
for original,output in [(core,write('aq-year27-native-core',main)),(parts,write('aq-year27-native-parts',rebased(parts,1))),('year2027-export.js',write('year2027-native-export',rebased('year2027-export.js',1)))]:
    s=s.replace('assets/js/'+original,'assets/js/'+output,1)
pg.write_text(s)
