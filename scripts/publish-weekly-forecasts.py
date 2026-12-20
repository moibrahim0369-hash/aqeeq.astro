"""Render one complete weekly edition. Usage: python3 scripts/publish-weekly-forecasts.py content/weekly-forecasts/YYYY-MM-DD.json"""
import datetime as dt
import html
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SIGNS = dict(zip("aries taurus gemini cancer leo virgo libra scorpio sagittarius capricorn aquarius pisces".split(),
                 "الحمل الثور الجوزاء السرطان الأسد العذراء الميزان العقرب القوس الجدي الدلو الحوت".split()))
MONTHS = "يناير فبراير مارس أبريل مايو يونيو يوليو أغسطس سبتمبر أكتوبر نوفمبر ديسمبر".split()
FIELDS = ["", "العمل", "المال", "العلاقات", "خطوة هذا الأسبوع", "القراءة الفيدية"]
def date_label(d):
    return f"{d.day} {MONTHS[d.month-1]} {d.year}"

def update(edition):
    start, end = (dt.date.fromisoformat(edition[k]) for k in ("start", "end"))
    if start.weekday() != 6 or end != start + dt.timedelta(days=6):
        raise ValueError("Expected a Sunday–Saturday editorial week")
    if set(edition["readings"]) != set(SIGNS):
        raise ValueError("The edition must cover precisely all twelve signs")
    if not edition["reference"].startswith("https://aa.usno.navy.mil/"):
        raise ValueError("Include a verified USNO reference for lunar timing")
    title_range = (f"{start.day}–{date_label(end)}" if start.month == end.month and start.year == end.year
                   else f"{date_label(start)} – {date_label(end)}")
    heading_range = (f"من {start.day} إلى {date_label(end)}" if start.month == end.month and start.year == end.year
                     else f"من {date_label(start)} إلى {date_label(end)}")
    planned = {}
    for index,(slug, name) in enumerate(SIGNS.items()):
        raw = edition["readings"][slug]
        if len(raw) != 7 or any(not isinstance(t,str) or len(t.strip())<18 for t in raw):
            raise ValueError(f"Incomplete editorial reading: {slug}")
        topic, intro, *extra = raw
        title = f"توقعات برج {name} الأسبوعية | {title_range}"
        desc = f"توقعات برج {name} للفترة {title_range}: {topic}. قراءة غربية وفيدية للعمل والمال والعلاقات."
        def paragraph(text, label=""):
            return '<p class="np-text">' + ('<b>'+html.escape(label)+'.</b> ' if label else '') + html.escape(text) + '</p>'
        paragraphs = [paragraph(intro), paragraph(edition["sky"], "المشهد الفلكي"),
                      paragraph("القراءة الغربية هنا للبرج المختار بنظام البيوت الكاملة، والقراءة الفيدية لبرجك القمري النجمي بحساب لاهيري.")]
        paragraphs += [paragraph(text,label) for text,label in zip(extra,FIELDS[1:])]
        path = ROOT / "signs" / slug / "week" / "index.html"
        src = path.read_text()
        def replace(pattern, fn):
            nonlocal src
            src, n = re.subn(pattern, fn, src, count=1)
            if n != 1:
                raise ValueError(f"Missing expected structure in {slug}: {pattern}")
        replace(r'<title>[^<]*</title>', lambda m: '<title>'+html.escape(title)+'</title>')
        for key, attr, value in [('description','name',desc),('og:title','property',title),
                                ('og:description','property',desc),('twitter:title','name',title),
                                ('twitter:description','name',desc)]:
            replace(fr'(<meta {attr}="{key}" content=")[^"]*(">)', lambda m: m[1]+html.escape(value,quote=True)+m[2])
        def structured(m):
            data=json.loads(m[2])
            data.update(name=title,description=desc)
            return m[1]+json.dumps(data,ensure_ascii=False,separators=(',',':')).replace('<',r'\u003c')+m[3]
        replace(r'(<script type="application/ld\+json">)([^\n]*?)(</script>)', structured)
        replace(fr'(id="np-card" data-sign-index="{index}"><h2>)[^<]*(</h2>)',
                lambda m: m[1]+'الأسبوع · '+html.escape(heading_range)+m[2])
        replace(r'(<div class="np-flow sgf-body">\n)[\s\S]*?(\n</div></div>)',
                lambda m: m[1]+'\n'.join(paragraphs)+m[2])
        planned[path]=src
    if len({tuple(r[1:]) for r in edition["readings"].values()}) != 12:
        raise ValueError("Duplicated weekly reading")
    for path,src in planned.items():
        path.write_text(src)
    print(f"Rendered {len(planned)} readings, {start}–{end}")

if __name__ == "__main__":
    update(json.loads(Path(sys.argv[1]).read_text()))
