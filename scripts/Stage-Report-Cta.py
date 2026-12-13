from pathlib import Path
import re, subprocess

def read(path):
    return Path(path).read_bytes().decode()

def write(path, text):
    Path(path).write_bytes(text.encode())

icons = {}
cards = {}
root = read("index.html")
for card in ('aqh-y27', 'aqh-karmic'):
    match = re.search(r'<a\b[^>]+id="'+card+r'"[^>]*>(.*?)</a>', root, re.S)
    assert match
    icons[card] = re.search(r'<span class="aqh-tool-ico"[^>]*><svg\b.*?</svg></span>',match[1],re.S)[0]
    assert 'aq-paid-swipe-mark' in icons[card]
    cards[card] = re.compile(r'(<a\b[^>]+id="'+card+r'"[^>]*>)(.*?)(</a>)',re.S)

files = subprocess.check_output(['git','grep','-l','-F','id="aqh-tools"','HEAD','--','*.html']).decode().splitlines()
n=0
for row in files:
    path=row.split(':',1)[1]
    if path.startswith('preview-app/'): continue
    html=read(path)
    if not all(x.search(html) for x in cards.values()): continue
    for card, pattern in cards.items():
        def adapt(m):
            inner=re.sub(r'<span class="aqh-gem"[^>]*>.*?</span>', '', m[2], count=1,flags=re.S)
            inner,replaced=re.subn(r'<span class="aqh-tool-ico"[^>]*><svg\b.*?</svg></span>',lambda _:icons[card],inner,count=1,flags=re.S)
            assert replaced==1, (path,card)
            inner=inner.replace('<span class="aqh-go" aria-hidden="true">','<span class="aqh-go">')
            if card=='aqh-y27':
                inner, changed=re.subn(r'(<span class="aqh-go"[^>]*>\s*<b>).*?(</b>)',r'\1اكتشف سنتك في 2027\2',inner,count=1,flags=re.S)
                assert changed==1,path
            assert 'class="aqh-gem"' not in inner
            return m[1]+inner+m[3]
        html, count=pattern.subn(adapt,html,count=1)
        assert count == 1, (path,card)
    html=re.sub(r'<link rel="stylesheet" href="/assets/css/home-paid-banners\.css[^"]*">','',html)
    html=re.sub(r'<script defer src="/assets/js/home-paid-banner-swipe\.js[^"]*"></script>','',html)
    # Preserve the static cue when an old directly generated shell still embeds Home.
    html=re.sub(r'<div class="aqh-cue" aria-hidden="true"><span>كل باب يكشف جزءاً منك</span><svg\b[^>]*>.*?</svg></div>',
        '<div class="aqh-cue"><span role="heading" aria-level="2">اختر قراءتك</span><span class="aqh-cue-chevron" aria-hidden="true"></span></div>',
        html,count=1,flags=re.S)
    assets='<link rel="stylesheet" href="/assets/css/home-paid-banners.css?v=20261213-report-cta"><script defer src="/assets/js/home-paid-banner-swipe.js?v=20261213-swipe"></script>'
    assert html.count('</head>')==1,path
    html=html.replace('</head>',assets+'</head>',1)
    write(path,html)
    n+=1
assert n>=58,n
print('Synchronized actual report links and styles on',n,'HTML shells')
