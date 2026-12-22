#!/usr/bin/env python3
"""Minify only Home entry bundles, with no compression or symbol mangling.
Pin Terser 5.51.4, invoke with --terser /path/to/terser (or npm install it).
The unminified original bundles remain authoritative for native calculators.
"""
from pathlib import Path
import subprocess,gzip,argparse,hashlib,json
ROOT=Path(__file__).resolve().parents[1]
parser=argparse.ArgumentParser();parser.add_argument('--check',action='store_true');parser.add_argument('--terser',default='terser');args=parser.parse_args()
version=subprocess.check_output([args.terser,'--version'],text=True).strip();assert version=='terser 5.51.4',version
specs={
 'assets/dist/aq-bundle-js2-bdeaca2ae4.js':'assets/js/aq-home-core.min.js',
 'assets/js/aq-home-runtime-7.js':'assets/js/aq-home-runtime-7.min.js',
 'assets/js/aq-home-runtime-8.js':'assets/js/aq-home-runtime-8.min.js',
 'assets/js/aq-home-runtime-11.js':'assets/js/aq-home-runtime-11.min.js',
 'assets/js/aq-bundle-9-60dd97291b.js':'assets/js/aq-home-forecast.min.js',
}
manifest={}
for src,dest in specs.items():
 source=ROOT/src;target=ROOT/dest
 # Preserve license notices. Terser CLI only formats unless -c/-m supplied.
 result=subprocess.run([args.terser,str(source),'--comments','/@license|@preserve|^!/'],check=True,stdout=subprocess.PIPE).stdout
 if args.check:assert target.read_bytes()==result,f'{dest} stale'
 else:target.write_bytes(result)
 manifest[src]={'sourceSha256':hashlib.sha256(source.read_bytes()).hexdigest(),'output':dest,'outputSha256':hashlib.sha256(result).hexdigest()}
 print(dest,len(source.read_bytes()),'->',len(result),'gzip',len(gzip.compress(source.read_bytes())),'->',len(gzip.compress(result)))

path=ROOT/'assets/data/home-minified-manifest.json';text=json.dumps(manifest,indent=2)+'\n'
if args.check:assert path.read_text()==text,'minified Home manifest stale'
else:path.write_text(text)
