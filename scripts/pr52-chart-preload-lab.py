from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit, parse_qs
import io
src = Path('natal-chart/index.html').read_bytes()
asset = b'/assets/art/flow-chart.svg?v=20261122h'
hint = b'<link rel="preload" as="image" href="' + asset + b'" fetchpriority="low">'
assert b'rel="preload" as="image" href="' + asset not in src
assert src.count(b'</head>') == 1
candidate = src.replace(b'</head>', hint + b'</head>', 1)
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*args): pass
 def send_head(self):
  request=urlsplit(self.path)
  if request.path != '/natal-chart/':
   return super().send_head()
  route=parse_qs(request.query).get('lab')
  body=candidate if route==['hint'] else src
  self.send_response(200)
  self.send_header('Content-Type','text/html; charset=utf-8')
  self.send_header('Content-Length',str(len(body)))
  self.send_header('Cache-Control','no-store')
  self.end_headers()
  return io.BytesIO(body)
ThreadingHTTPServer(('127.0.0.1',17993),Handler).serve_forever()
