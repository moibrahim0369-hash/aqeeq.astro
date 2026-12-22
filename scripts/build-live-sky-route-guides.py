"""Build the exact public route-guide payload so tab changes don't fetch page shells."""
from pathlib import Path
from html.parser import HTMLParser
import json, re
ROOT=Path(__file__).resolve().parents[1]
class Head(HTMLParser):
    def __init__(self):
        super().__init__(); self.title='';self.in_title=False;self.description=None;self.canonical=None
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if tag=='title': self.in_title=True
        if tag=='meta' and a.get('name')=='description': self.description=a.get('content')
        if tag=='link' and a.get('rel')=='canonical': self.canonical=a.get('href')
    def handle_endtag(self,tag):
        if tag=='title':self.in_title=False
    def handle_data(self,data):
        if self.in_title:self.title+=data
def build():
    out={}
    for path in sorted((ROOT/'live-sky').rglob('index.html')):
        route='/'+path.relative_to(ROOT).as_posix().removesuffix('index.html')
        html=path.read_text()
        head=Head();head.feed(html.split('</head>',1)[0]+'</head>')
        m=re.search(r'<article\b[^>]*aria-labelledby="aq-editorial-live-sky"[^>]*>.*?</article>',html,re.S)
        ld=re.search(r'<script\b[^>]*type="application/ld\+json"[^>]*>(.*?)</script>',html,re.S)
        if not m or not ld or head.canonical!='https://aqeeqastro.com'+route or not head.title or not head.description:
            raise ValueError('Invalid public Sky entry '+route)
        out[route]={'article':m.group(0),'title':head.title,'description':head.description,'canonical':head.canonical,'structured':ld.group(1)}
    assert len(out)==30,len(out)
    dest=ROOT/'assets/data/live-sky-route-guides.json'
    dest.parent.mkdir(parents=True,exist_ok=True)
    dest.write_text(json.dumps(out,ensure_ascii=False,separators=(',',':'))+'\n',encoding='utf-8')
    print(f'{len(out)} exact guides, {dest.stat().st_size:,} bytes')
if __name__=='__main__':build()
