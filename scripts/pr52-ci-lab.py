from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from urllib.parse import urlsplit, parse_qs
import io
import re
root = Path.cwd()
files = {p: (root / p).read_bytes() for p in (
    'index.html', 'natal-chart/index.html', 'assets/js/aq-bundle-7-7c0095ea3d.js')}
name = 'assets/js/aq-bundle-7-7c0095ea3d.js'
script = files[name].decode()
start = script.index('/* موضع تجويف التبويب النشط')
end = script.index('\n})();', start) + 6
fix = '''
/* موضع تجويف التبويب النشط في الشريط السفلي: يُحسب من مركز الزر النشط */
(function () {
  var nav = document.getElementById('aqn-bnav'); if (!nav) return;
  var frame;
  function place() {
    var on = nav.querySelector('.bnav-item.on'), r = nav.getBoundingClientRect();
    var x = '-200px';
    if (on && r.width && getComputedStyle(on).display !== 'none') {
      var b = on.getBoundingClientRect();
      x = (b.left + b.width / 2 - r.left) + 'px';
    }
    if (nav.style.getPropertyValue('--aqn-x') !== x) nav.style.setProperty('--aqn-x', x);
  }
  var mo = new MutationObserver(function (records) {
    if (frame || !records.some(function (record) {
      return record.target !== nav || record.attributeName !== 'style';
    })) return;
    frame = requestAnimationFrame(function () { frame = 0; place(); });
  });
  mo.observe(nav, { attributes: true, attributeFilter: ['class', 'style', 'hidden'], subtree: true, childList: true });
  window.addEventListener('resize', place); window.addEventListener('hashchange', function () { setTimeout(place, 30); });
  place(); setTimeout(place, 300); setTimeout(place, 1200);
})();
'''.strip()
assert "setProperty('--aqn-x'" in script[start:end]
candidate_js = (script[:start] + fix + script[end:]).encode()

class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(root), **kwargs)
    def log_message(self, *args):
        pass
    def send_head(self):
        url = urlsplit(self.path)
        query = parse_qs(url.query)
        doc = {'/': 'index.html', '/natal-chart/': 'natal-chart/index.html'}.get(url.path)
        if doc:
            payload = files[doc]
            if query.get('lab') == ['nav']:
                payload, hits = re.subn(rb'(?<=aq-bundle-7-7c0095ea3d\.js)\?v=[\w-]+',
                                        b'?v=nav-lab-r3', payload)
                assert hits == 1
            mime = 'text/html; charset=utf-8'
        elif url.path == '/' + name:
            payload = candidate_js if query.get('v') == ['nav-lab-r3'] else files[name]
            mime = 'text/javascript; charset=utf-8'
        else:
            return super().send_head()
        self.send_response(200)
        self.send_header('Content-Type', mime)
        self.send_header('Content-Length', str(len(payload)))
        self.send_header('Cache-Control', 'no-store')
        self.end_headers()
        return io.BytesIO(payload)

ThreadingHTTPServer(('127.0.0.1', 17991), Handler).serve_forever()
