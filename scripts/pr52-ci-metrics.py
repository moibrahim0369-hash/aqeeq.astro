import json
from pathlib import Path
from statistics import median
import sys
p=Path(sys.argv[1])
keys={
'LCP ms':'largest-contentful-paint', 'CLS':'cumulative-layout-shift', 'TBT ms':'total-blocking-time',
'FCP ms':'first-contentful-paint', 'Speed Index ms':'speed-index',
}
print('Lighthouse 12.8.2 desktop simulated; fresh local Chrome per run, third-party network blocked symmetrically.')
print('LCP/CLS/TBT are lab values, not field percentiles; TBT is not INP.')
ret=0
for route in ['home','natal']:
    print(f'\n{route}')
    variants={}
    for variant in ['base','nav']:
        selected=[]
        for i in range(1,4):
            f=p/f'{route}-{variant}-{i}.json'
            try:
                r=json.loads(f.read_text())
                if r.get('runtimeError'): raise ValueError(r['runtimeError'])
                selected.append({k:r['audits'][v]['numericValue'] for k,v in keys.items()})
            except (OSError,KeyError,ValueError) as e:
                print(f'{variant} run {i}: INVALID {e}')
                ret=1
        variants[variant]=selected
        print(f'{variant} valid samples: {len(selected)}/3')
        for key in keys:
           a=[round(s[key],4) for s in selected]
           if a: print(f'{key}: {a} | median {median(a)}')
    if len(variants['base'])==3 and len(variants['nav'])==3:
       a,b=[median([s['LCP ms'] for s in v]) for v in variants.values()]
       print(f'LCP delta: {round(b-a,1)} ms')
sys.exit(ret)
