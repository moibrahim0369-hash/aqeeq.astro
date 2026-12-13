import json
import sys
from pathlib import Path
from statistics import median
from urllib.parse import urlsplit
folder=Path(sys.argv[1]);out={}
keys={'lcp':'largest-contentful-paint','fcp':'first-contentful-paint','tbt':'total-blocking-time','cls':'cumulative-layout-shift','resources':'network-requests'}
for group in ('base','hint'):
 samples=[]
 for i in range(1,4):
   f=folder/f'{group}-{i}.json'
   r=json.loads(f.read_text()) if f.is_file() else {}
   bad=r.get('runtimeError')
   a=r.get('audits',{})
   values={k:a.get(v,{}).get('numericValue') for k,v in keys.items() if k!='resources'}
   details=a.get(keys['resources'],{}).get('details',{}).get('items',[])
   images=[{k:(urlsplit(z[k]).path if k=='url' else z.get(k)) for k in ('url','startTime','endTime','transferSize','priority') if k in z}
           for z in details if 'flow-chart.svg' in z.get('url','')]
   node=a.get('lcp-breakdown-insight',{}).get('details',{}).get('items',[])
   lcp_selectors=[z.get('selector') for z in node if z.get('type')=='node']
   values.update({'i':i,'ok':not bad and all(x is not None for x in values.values()),'error':bad,'artRequests':images,'lcpNodeSelectors':lcp_selectors})
   samples.append(values)
 out[group]={'samples':samples,'medians':{k:median([s[k] for s in samples if s['ok']]) for k in keys if k!='resources' and any(s['ok'] for s in samples)}}
print(json.dumps(out,indent=2))
sys.exit(not all(all(x['ok'] for x in v['samples']) for v in out.values()))
