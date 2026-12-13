import json
import sys
from urllib.parse import urlsplit
r = json.load(open(sys.argv[1], encoding='utf-8'))
if r.get('runtimeError'):
    print(json.dumps({'runtimeError': r['runtimeError']}))
    sys.exit(1)
def simplify(x):
    if isinstance(x, dict):
        return {k:(urlsplit(v).path if k == 'url' and isinstance(v,str) else simplify(v))
                for k,v in x.items() if k not in {'snippet','nodeLabel','lhId','screenshot','data','imageData','snippetRange'}}
    if isinstance(x,list):
        return [simplify(y) for y in x]
    return x
selected=['largest-contentful-paint','total-blocking-time','largest-contentful-paint-element','lcp-discovery-insight','lcp-breakdown-insight','mainthread-work-breakdown','bootup-time','long-tasks','resource-summary']
out={'lighthouseVersion': r['lighthouseVersion'], 'finalPath': urlsplit(r['finalDisplayedUrl']).path,
     'browser': r.get('environment',{}).get('hostUserAgent',''),
     'method': r['configSettings'].get('throttlingMethod'),
     'audits': {}}
for k in selected:
    a=r.get('audits',{}).get(k)
    if a:
        details=a.get('details',{})
        items=details.get('items',[])
        out['audits'][k]={'numericValue':a.get('numericValue'),'scoreDisplayMode':a.get('scoreDisplayMode'),'details': simplify(items[:12])}
print(json.dumps(out,ensure_ascii=False,indent=2))