#!/usr/bin/env python3
"""Build the traditional astrology glyph presentation asset from SIL Noto and DejaVu fonts.
No calculations or reading values are involved. Install fonts-noto-core and fonts-dejavu-core + fontTools.
"""
from pathlib import Path
import base64, io, json, re
from fontTools.ttLib import TTFont
from fontTools import subset
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.transformPen import TransformPen
R=Path(__file__).resolve().parents[1]
GLYPHS=dict(zip(['sun','moon','mercury','venus','mars','jupiter','saturn','uranus','neptune','pluto','node','ketu','chiron','lilith','ceres','pallas','juno','vesta','conj','opp','sextile','square','trine','retro','fortune'], '☉☽☿♀♂♃♄♅♆♇☊☋⚷⚸⚳⚴⚵⚶☌☍⚹□△℞⊗'))
GLYPHS.update({'s'+str(i):c for i,c in enumerate('♈♉♊♋♌♍♎♏♐♑♒♓')})
fonts=['/usr/share/fonts/truetype/noto/NotoSansSymbols-Regular.ttf','/usr/share/fonts/truetype/noto/NotoSansSymbols2-Regular.ttf','/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf']
remaining=set(GLYPHS.values()); outlines={}; css=[]
for i,p in enumerate(fonts):
 f=TTFont(p); cmap=f.getBestCmap(); chars=sorted(c for c in remaining if ord(c) in cmap); remaining-=set(chars)
 if not chars:continue
 gs=f.getGlyphSet()
 for c in chars:
  glyph=gs[cmap[ord(c)]]; bp=BoundsPen(gs);glyph.draw(bp);x0,y0,x1,y1=bp.bounds;w=x1-x0;h=y1-y0;scale=19/max(w,h);tx=12-(x0+x1)*scale/2;ty=12+(y0+y1)*scale/2
  pen=SVGPathPen(gs,ntos=lambda x:format(x,'.3f').rstrip('0').rstrip('.'))
  glyph.draw(TransformPen(pen,(scale,0,0,-scale,tx,ty))); outlines[c]=pen.getCommands()
 opt=subset.Options();opt.flavor='woff';opt.name_IDs=['*'];opt.name_legacy=True;opt.name_languages=['*']; sub=subset.Subsetter(options=opt);sub.populate(unicodes=[ord(c) for c in chars]);sub.subset(f)
 for n in f['name'].names:
  if n.nameID in (1,4,6,16):
   try:n.string=('Aqeeq Classical '+str(i+1) if n.nameID!=6 else 'AqeeqClassical'+str(i+1)).encode(n.getEncoding())
   except Exception:pass
 f.flavor='woff'; b=io.BytesIO();f.save(b);encoded=base64.b64encode(b.getvalue()).decode();ranges=','.join('U+%04X'%ord(c) for c in chars)
 css.append('@font-face{font-family:"Aqeeq Classical Symbols";src:url(data:font/woff;base64,'+encoded+') format("woff");font-weight:100 900;font-style:normal;font-display:swap;unicode-range:'+ranges+'}')
assert not remaining,remaining
# Exact source glyphs only. Numeric canonicalization tolerates historical bundle formatting.
legacy={key:d for key,d in re.findall(r"(?:^|\n)\s*(\w+): '([^']+)'",re.search(r'var GL = \{([\s\S]*?)\n  \};',(R/'assets/js/daily-banner.js').read_text()).group(1))}
assert len(legacy)==22
legacy['node']='M4 18h5a6 6 0 1 1 6 0h5'
angles={'square':'M6 6h12v12H6Z','trine':'M12 5 20 19H4Z','sextile':'M12 4v16M5 8l14 8M19 8 5 16','opp':'M9 15l6-6M9 17a3 3 0 1 1-6 0 3 3 0 1 1 6 0ZM21 7a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z','conj':'M14 13a5 5 0 1 1-10 0 5 5 0 1 1 10 0Zm0-4 5-5'}
assert all(c in outlines for c in GLYPHS.values())
payload={'chars':GLYPHS,'paths':outlines,'legacy':legacy,'angles':angles,'fontCSS':'\n'.join(css)}
code=(R/'scripts/astro-glyph-runtime.js').read_text().replace('/*__AQ_GLYPH_DATA__*/',json.dumps(payload,ensure_ascii=False,separators=(',',':')))
(R/'assets/js/aq-classical-glyphs.js').write_text(code)
print('glyphs',len(GLYPHS),'legacy paths',len(legacy),'asset bytes',len(code.encode()))
