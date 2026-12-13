from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit, parse_qs
import re
import io
doc=Path('natal-chart/index.html').read_bytes()
name='assets/js/aq-bundle-9-50c9c07729.js'
source=Path(name).read_text()
p=source.index('/* ==== assets/js/home-daily-moonly.js ==== */')
q=source.index('/* ==== assets/js/home-now-transits.js ==== */',p)
r=source.index('/* ==== assets/js/anchor-retry.js ==== */',q)
daily,transits=source[p:q],source[q:r]
def once(s,old,new):
 assert s.count(old)==1,old
 return s.replace(old,new,1)
daily=once(daily,"    var s = section(), ts = document.createElement('section');",
'''    var qaMountStart = performance.now();
    var s = section(), ts = document.createElement('section');''')
daily=once(daily,'    loadEditorial(false);','''    loadEditorial(false);
    performance.measure('Aqeeq:home forecast bootstrap', {start:qaMountStart,end:performance.now()});''')
transits=once(transits,'    try { ITEMS = build(); } catch (e) { return false; }\n    HOME = document.createElement',
'''    var qaTransitStart = performance.now();
    try { ITEMS = build(); } catch (e) { return false; }
    performance.measure('Aqeeq:home transits compute', {start:qaTransitStart,end:performance.now()});
    HOME = document.createElement''')
old='''  run();
  if (!done) {
    var n = 0, w = setInterval(function () { run(); if (done || ++n > 240) clearInterval(w); }, 250);
  }'''
fix='''  function startForecastMount() {
    run();
    if (!done) {
      var n = 0, w = setInterval(function () { run(); if (done || ++n > 240) clearInterval(w); }, 250);
    }
  }
  // The shared shell has Home markup even when the native birth chart owns the screen.
  // Keep the original mount path once this browser actually navigates away from #chart.
  function nativeChartEntry() {
    return /^\\/natal-chart(?:\\/(?:index\\.html)?)?$/.test(location.pathname) &&
      (!location.hash || location.hash === '#chart');
  }
  if (nativeChartEntry()) {
    window.addEventListener('hashchange', function resumeForecastMount() {
      if (nativeChartEntry()) return;
      window.removeEventListener('hashchange', resumeForecastMount);
      startForecastMount();
    });
  } else {
    startForecastMount();
  }'''
base=(source[:p]+daily+transits+source[r:]).encode()
candidate=(source[:p]+once(daily,old,fix)+transits+source[r:]).encode()
def version(mark):
 data,n=re.subn(rb'(?<=aq-bundle-9-50c9c07729\\.js)\\?v=[\\w-]+', ('?v=trace-'+mark).encode(),doc)
 if n!=1:
  data,n=re.subn(rb'(?<=aq-bundle-9-50c9c07729\.js)\?v=[\w-]+', ('?v=trace-'+mark).encode(),doc)
 assert n==1
 return data
pages={t:version(t) for t in ['base','gate']}
tail_old = "  var tries = 0, iv = setInterval(function () { if (standalone() || mount() || ++tries > 80) clearInterval(iv); }, 400);"
tail_fix = '''
  function chartBeforeHome() {
    return /^\\/natal-chart(?:\\/(?:index\\.html)?)?$/.test(location.pathname) &&
      (!location.hash || location.hash === '#chart');
  }
  function startHomeTransitProbe() {
    var tries = 0, iv = setInterval(function () {
      if (standalone() || mount() || ++tries > 80) clearInterval(iv);
    }, 400);
  }
  if (chartBeforeHome()) {
    window.addEventListener('hashchange', function resumeHomeTransitProbe() {
      if (chartBeforeHome()) return;
      window.removeEventListener('hashchange', resumeHomeTransitProbe);
      startHomeTransitProbe();
    });
  } else {
    startHomeTransitProbe();
  }'''.strip('\n')
gate_v2=(source[:p]+once(daily,old,fix)+once(transits,tail_old,tail_fix)+source[r:]).encode()
pages.update({'gatev2':version('gatev2')})
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*args): pass
 def send_head(self):
  u=urlsplit(self.path)
  params=parse_qs(u.query)
  if u.path=='/natal-chart/':
   body=pages[params.get('lab',['base'])[0]]
   mime='text/html; charset=utf-8'
  elif u.path=='/'+name:
   body={'trace-gate':candidate,'trace-gatev2':gate_v2}.get(params.get('v',[''])[0],base)
   mime='text/javascript; charset=utf-8'
  else: return super().send_head()
  self.send_response(200)
  self.send_header('Content-Type',mime)
  self.send_header('Content-Length',str(len(body)))
  self.send_header('Cache-Control','no-store')
  self.end_headers()
  return io.BytesIO(body)
if __name__=='__main__':
 ThreadingHTTPServer(('127.0.0.1',17994),Handler).serve_forever()
