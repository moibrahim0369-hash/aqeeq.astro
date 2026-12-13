import json,sys
from pathlib import Path
from statistics import median
f=Path(sys.argv[1])
audits={'lcp':'largest-contentful-paint','fcp':'first-contentful-paint','tbt':'total-blocking-time','cls':'cumulative-layout-shift'}
out={}
for v in ['base','gatev2']:
 s=[]
 for i in range(1,4):
  p=f/f'{v}-{i}.json';r=json.loads(p.read_text()) if p.is_file() else {}
  a=r.get('audits',{})
  row={'i':i,'runtimeError':r.get('runtimeError'),**{k:a.get(n,{}).get('numericValue') for k,n in audits.items()}}
  row['ok']=not row['runtimeError'] and all(row[k] is not None for k in audits)
  m=a.get('user-timings',{})
  row['timingAuditMode']=m.get('scoreDisplayMode')
  row['marks']=[{k:x[k] for k in ('name','startTime','duration','timingType') if k in x}
    for x in m.get('details',{}).get('items',[]) if x.get('name','').startswith('Aqeeq:')]
  nodes=a.get('lcp-breakdown-insight',{}).get('details',{}).get('items',[])
  row['lcpSelectors']=[x.get('selector') for x in nodes if x.get('type')=='node']
  row['mainThread']=a.get('mainthread-work-breakdown',{}).get('details',{}).get('items',[])[:3]
  s.append(row)
 out[v]={'runs':s,'medians':{k:median(x[k] for x in s if x['ok']) for k in audits if any(x['ok'] for x in s)}}
print(json.dumps(out,ensure_ascii=False,indent=2))
sys.exit(not all(all(r['ok'] for r in v['runs']) for v in out.values()))
