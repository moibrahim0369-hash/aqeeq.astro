#!/usr/bin/env python3
"""Run exact legacy forecast ingress scans off the UI thread, no engine arithmetic changes."""
from pathlib import Path
import argparse,hashlib,re,subprocess
root=Path(__file__).resolve().parents[1]
parser=argparse.ArgumentParser(description=__doc__);parser.add_argument('--check',action='store_true');parser.add_argument('--terser',default='terser');args=parser.parse_args()
assert subprocess.check_output([args.terser,'--version'],text=True).strip()=='terser 5.51.4'
def emit(p,data):
 if args.check:assert p.read_bytes()==data,str(p)+' stale'
 else:p.write_bytes(data)
src=(root/'assets/dist/aq-bundle-js2-bdeaca2ae4.js').read_text()
a=src.index('  const signAt = (key, ms)');z=src.index('  const skyDateInput =',a);original=src[a:z];
def stamped(p):return '/'+p+'?v=sha256-'+hashlib.sha256((root/p).read_bytes()).hexdigest()[:16]
worker='''/* Exact existing forecast ingress scans, isolated from the main thread. */
self.window=self;
importScripts('/astronomy.min.js?v=PLACE_A','/assets/js/astro-engine.js?v=PLACE_B');
(function(){
'use strict';
'''+original+'''
self.onmessage=function(e){
 const {id,ms}=e.data;
 try {
  if(!Number.isFinite(ms))throw Error('invalid forecast instant');
  const next={},prev={};
  for(const key of Object.keys(HORIZON)){next[key]=nextIngress(key,ms);prev[key]=prevIngress(key,ms);}
  self.postMessage({id,ms,next,prev});
 }catch(err){self.postMessage({id,error:String(err)});}
};
})();
'''
worker=worker.replace('/astronomy.min.js?v=PLACE_A',stamped('astronomy.min.js')).replace('/assets/js/astro-engine.js?v=PLACE_B',stamped('assets/js/astro-engine.js'))
workerfile=root/'assets/js/native-forecast-ingress-worker.js';emit(workerfile,worker.encode());url='/assets/js/native-forecast-ingress-worker.js?v=sha256-'+hashlib.sha256(worker.encode()).hexdigest()[:16]
producer='''  const _forecastIngressRoute = /^\\/daily-horoscope(?:\\/(?:index\\.html)?)?$/.test(location.pathname);
  let _forecastIngressWorker, _forecastIngressFailed=false, _forecastIngressSeq=0;
  const _forecastIngressPending=new Map();
  function _refreshForecastIngress() {
    if(location.hash!=='#signs'||signCur<0)return;
    // The day and editorial panels are owned by the native UI. Keep their
    // existing nodes (and modal triggers) mounted while timing becomes ready.
    if(panel.classList.contains('sgday-open')||panel.classList.contains('sgf-open')){
      const L=signLive(signCur);sgDailyLive={index:signCur,items:[...L.near,...L.mid,...L.far]};
      return;
    }
    window.__aqSignsRerender?.();
  }
  function _queueForecastIngress(ms) {
    if(!_forecastIngressRoute||location.hash!=='#signs'||_forecastIngressFailed||typeof Worker!=='function')return false;
    const day=Math.floor(ms/864e5);
    if(_forecastIngressPending.has(day))return true;
    try {
      if(!_forecastIngressWorker){
        _forecastIngressWorker=new Worker('''+repr(url)+''');
        _forecastIngressWorker.onmessage=e=>{
          const data=e.data, day=Math.floor(data.ms/864e5);
          if(data.error){_forecastIngressFailed=true;_forecastIngressPending.clear();_forecastIngressWorker.terminate();_forecastIngressWorker=null;try{_refreshForecastIngress();}catch(_){}return;}
          if(_forecastIngressPending.get(day)!==data.id)return;
          _forecastIngressPending.delete(day);
          for(const k of Object.keys(HORIZON)){const dk=k+':'+day;if(!(dk in _ingMemo))_ingMemo[dk]=data.next[k];if(!(dk in _prvMemo))_prvMemo[dk]=data.prev[k];}
          if(location.hash==='#signs'&&day===Math.floor(Date.now()/864e5)){try{_refreshForecastIngress();window.AqUpGlyphs?.();}catch(_){}}
        };
        _forecastIngressWorker.onerror=()=>{_forecastIngressFailed=true;_forecastIngressPending.clear();try{_forecastIngressWorker.terminate();}catch(_){} _forecastIngressWorker=null;try{_refreshForecastIngress();window.AqUpGlyphs?.();}catch(_){}};
      }
      const id=++_forecastIngressSeq;_forecastIngressPending.set(day,id);_forecastIngressWorker.postMessage({id,ms});return true;
    } catch(e){_forecastIngressFailed=true;return false;}
  }
'''
new=original.replace('  const _ingMemo = {};','  const _ingMemo = {};\n'+producer,1).replace('    if (dk in _ingMemo) return _ingMemo[dk];','    if (dk in _ingMemo) return _ingMemo[dk];\n    if(_queueForecastIngress(ms))return null;',1).replace('    if (dk in _prvMemo) return _prvMemo[dk];','    if (dk in _prvMemo) return _prvMemo[dk];\n    if(_queueForecastIngress(ms))return null;',1)
assert new!=original
core=src[:a]+new+src[z:]
# In the rare interval when the worker is pending, the original planet facts and
# reading stay visible, and the date line explicitly notes that timing is loading.
old='const brief = ing ? `حتى ${d(ing.ms)} ثم ${SIGNS[ing.sign].n}` : "";'
rep='const brief = ing ? `حتى ${d(ing.ms)} ثم ${SIGNS[ing.sign].n}` : (_forecastIngressRoute&&!_forecastIngressFailed&&_forecastIngressPending.has(Math.floor(ms/864e5)) ? "جارٍ حساب موعد الانتقال…" : "");'
assert core.count(old)==1;core=core.replace(old,rep)
# Non-worker asynchronous text refreshes can also detach an already focused
# native panel. Restore keyboard focus only if the user was focused inside the
# panel before the update and the focus was actually lost.
old='if (panel && panel.innerHTML) renderSign();'
rep="""if (panel && panel.innerHTML) {
      const active=panel.contains(document.activeElement)?document.activeElement:null;
      const key=active?.getAttribute('data-sgrow'), sub=active?.getAttribute('data-sgsub'), id=active?.id;
      renderSign();
      if(active)queueMicrotask(()=>{
        if(document.activeElement!==document.body&&document.activeElement!==document.documentElement)return;
        const candidate=active.isConnected?active:[...panel.querySelectorAll('[data-sgrow],[data-sgsub],[id]')].find(x=>(key&&x.getAttribute('data-sgrow')===key)||(sub&&x.getAttribute('data-sgsub')===sub)||(id&&x.id===id));
        if(candidate?.getClientRects().length)candidate.focus({preventScroll:true});
      });
    }"""
assert core.count(old)==1
core=core.replace(old,rep)
# No model or arithmetic minification, formatting only.
out=subprocess.check_output([args.terser,'--format','comments=/@license|@preserve/'],input=core.encode());out=out+b'\n' if not out.endswith(b'\n') else out;emit(root/'assets/js/aq-native-forecast-core.min.js',out)
print('worker',len(worker.encode()),'core',len(src.encode()),'->',len(out))

p=root/'daily-horoscope/index.html';old=p.read_text();digest=hashlib.sha256(out).hexdigest()[:16]
new,n=re.subn(r'(?:/?assets/dist/aq-bundle-js2-bdeaca2ae4\.js|/assets/js/aq-native-forecast-core\.min\.js)(?:\?[^"]*)?(?=")','/assets/js/aq-native-forecast-core.min.js?v=sha256-'+digest,old);assert n==1
if args.check:assert old==new,'native forecast core reference stale'
else:p.write_text(new)
