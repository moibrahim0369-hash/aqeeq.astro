"""Generate the Sky Now pages from the current approved native shell only."""
from pathlib import Path
import json,re,html
P=Path(__file__).resolve().parents[1]
ROOT='https://aqeeqastro.com/live-sky/'
BASE=P/'live-sky/index.html'
SRC=P/'scripts/native-tool-guides/live-sky.html'
DATA=json.loads((P/'scripts/sky-route-content.json').read_text())
TITLE='السماء الآن: مواقع الكواكب والقمر اليوم | عقيق أسترو'
DESC='اعرف مواقع الكواكب اليوم والقمر في أي برج وطور، وتابع التراجعات والزوايا الفلكية حسب التاريخ والوقت والمدينة.'
old_title='السماء الآن: حركة الكواكب والقمر والزوايا الفلكية | عقيق أسترو'
old_desc='تابع مواضع الكواكب والقمر على عجلة السماء الحية، واقرأ دلالات البيوت والزوايا والعبورات الفلكية في عقيق أسترو.'
pat=r'<article[^>]*aria-labelledby="aq-editorial-live-sky"[^>]*>.*?</article>'
article_start='<article class="aq-editorial-guide aq-sky-guide-full" aria-labelledby="aq-editorial-live-sky"><p class="aq-ed-kicker aq-sky-guide-badge">دليل السماء الآن</p>'
def link(path,label): return f'<a href="/live-sky/{path}">{label}</a>'
def links():
 return '<h3>استكشف خريطة السماء</h3><p>'+ ' · '.join([link('','السماء الآن'),link('planets-today/','مواقع الكواكب اليوم'),link('moon-today/','القمر اليوم'),link('aspects/','الزوايا الفلكية')])+'</p>'
def sign_links():
 return '<h3>اختر برجك أو طالعك</h3><p>'+' · '.join(link('impact/'+k+'/',n) for k,n,*_ in DATA['signs'])+'</p>'
def planet_links():
 return '<h3>دليل الكواكب</h3><p>'+' · '.join(link('moon-today/' if k=='moon' else 'planets/'+k+'/',n) for k,n,*_ in DATA['planets'])+'</p>'
def section(t,p):return f'<h3>{t}</h3><p>{p}</p>'
def art(title,body):return article_start+f'<h2 id="aq-editorial-live-sky">{title}</h2>'+body+links()+'</article>'
def guide_update(g):
 if 'id="aq-sky-quick-answer"' in g:return g
 g=g.replace('السماء الآن: كيف تفهم مواضع الكواكب والقمر والزوايا اليوم؟','السماء الآن: كيف تقرأ مواقع الكواكب والقمر اليوم؟')
 h='<p id="aq-sky-quick-answer">هل تريد معرفة القمر في أي برج اليوم، أو أين تقع الكواكب الآن؟ اختر «الآن» في الخريطة أعلاه. ستجد اسم كل كوكب، والبرج الذي يمر به، ودرجته، وهل يتحرك مباشرة أم يبدو متراجعًا. افتح تبويب تأثير السماء على برجك لتقرأ العلاقة بين هذه الحركة وبرجك أو طالعك.</p><h3>ابدأ من هنا: ثلاث معلومات تكفي لأول قراءة</h3><p>البرج يخبرك أين يقع الكوكب، والدرجة تخبرك بموقعه داخل البرج، والبيت يشير إلى مجال الحياة الذي ندرسه. لا تحتاج إلى حفظ المصطلحات كلها. ابدأ بالقمر، ثم الشمس، ثم اختر الكوكب الذي تريد فهمه. الشرح التفصيلي التالي يوضح المعنى خطوة بخطوة.</p>'
 g=g.replace('</h2>','</h2>'+h,1)
 for a,b in [('كيف تقرأ موضع الكوكب؟','كيف أعرف مواقع الكواكب اليوم في الأبراج؟'),('القمر اليوم: البرج ليس هو الطور','القمر في أي برج اليوم؟ وما الفرق بين البرج والطور؟'),('تراجع الكواكب وما المقصود بالمحطة؟','الكواكب المتراجعة اليوم: كيف تعرف التراجع؟'),('الزوايا: ما الذي تصفه الخطوط؟','الزوايا الفلكية: كيف تفهم الخطوط داخل الخريطة؟')]:g=g.replace(a,b)
 return g.replace('</article>',links()+planet_links()+sign_links()+'</article>')
src=SRC.read_text(); SRC.write_text(guide_update(src))
page=BASE.read_text()
page=page.replace(old_title,TITLE).replace(old_desc,DESC)
if 'window.AqSkyRouteTitle||title' not in page:
 page=page.replace('document.title!==title)document.title=title','document.title!==(window.AqSkyRouteTitle||title))document.title=window.AqSkyRouteTitle||title')
if 'live-sky-seo-routes.js' not in page:page=page.replace('</body>','<script defer src="/assets/js/live-sky-seo-routes.js?v=1"></script></body>',1)
page=re.sub(pat,lambda m:guide_update(m.group()),page,count=1,flags=re.S)
BASE.write_text(page)
cfg=P/'scripts/native-tool-pages.json';c=cfg.read_text();cfg.write_text(c.replace(old_title,TITLE).replace(old_desc,DESC))
pages=[]
def add(path,title,desc,body):pages.append((path,title+' | عقيق أسترو',desc,body))
add('planets-today/','مواقع الكواكب اليوم في الأبراج','تابع مواضع الشمس والقمر والكواكب اليوم، والدرجات والأبراج واتجاه الحركة على خريطة السماء الحية.',art('مواقع الكواكب اليوم في الأبراج',section('كيف تقرأ جدول الكواكب؟','ابدأ من تبويب الكواكب أعلى الصفحة. يظهر اسم الكوكب وبرجه ودرجته واتجاه حركته حسب الوقت الذي اخترته. افتح التفاصيل لمعرفة معنى موضعه، ولا تخلط بين البرج الذي يمر فيه والبيت الذي يقع فيه في خريطة السماء.')+section('لماذا تتغير بعض المواقع أسرع من غيرها؟','القمر يغير موضعه بسرعة خلال الأيام، بينما يحتاج زحل والمشتري إلى وقت أطول. لذلك افصل بين تغيرات اليوم والموضوعات الممتدة على مدى أسابيع أو أشهر.')+planet_links()))
add('aspects/','الزوايا الفلكية اليوم ومعانيها','تعرف إلى الاقتران والمقابلة والتربيع والتثليث والتسديس وكيف تقرأ اتصالات الكواكب الحالية.',art('الزوايا الفلكية اليوم',section('ما هي الزوايا الفلكية؟','الزاوية هي المسافة بين موضعين على دائرة البروج، وليست المسافة الفعلية بين الكوكبين في الفضاء. افتح تبويب الزوايا لترى الاتصالات المحسوبة للوقت المختار.')+section('معاني الزوايا الرئيسية','الاقتران قرب الصفر، والتسديس قرب 60 درجة، والتربيع قرب 90، والتثليث قرب 120، والمقابلة قرب 180. في القراءة الفلكية تختلف الدلالة بحسب الكوكبين والسياق.')+section('ما معنى دقة الزاوية؟','الدقة تقيس مدى قرب المسافة المحسوبة من الزاوية المثالية، وليست نسبة احتمال وقوع حدث. عند قراءة زاوية تقترب أو تبتعد، راجع اتجاه الحركة وتوقيت الخريطة.')))
for k,n,topic,ex,example in DATA['planets']:
 path='moon-today/' if k=='moon' else 'planets/'+k+'/'
 title='القمر في أي برج اليوم؟ موقع القمر وطورُه' if k=='moon' else f'موقع {n} اليوم في الأبراج وحركته'
 desc=f'اعرف موضع {n} ودرجته واتجاه حركته في خريطة السماء، وافهم دلالته الفلكية في {topic}.'
 add(path,title,desc,art(title,section(f'كيف تعرف موقع {n} الآن؟',f'اختر اللحظة الحالية أو وقتًا آخر من الخريطة، ثم افتح تفاصيل {n}. {ex}')+section(f'ماذا تقرأ في حركة {n}؟',f'في القراءة الفلكية نربط {n} بموضوعات {topic}. {example}')+section('هل هذه قراءة شخصية؟','هذه خريطة السماء العامة. لمعرفة موضع الكوكب بالنسبة لخريطتك الميلادية استخدم <a href="/astrological-transit/">العبور الفلكي الشخصي</a>، أو اختر برجك من تبويب تأثير السماء.')+planet_links()))
for k,n,topic,example in DATA['signs']:
 title=f'تأثير حركة الكواكب اليوم على برج {n}'
 desc=f'تابع عبورات الكواكب على برج {n}، وافهم البيوت الفلكية ومجالات الحياة المرتبطة بالسماء الحالية.'
 add('impact/'+k+'/',title,desc,art(title,section(f'كيف تقرأ السماء لبرج {n}؟',f'اختر برج {n} أو استخدم طالعك إذا كنت تعرفه. تعرض الخريطة موضع كل كوكب في البيت المقابل للبرج الذي اخترته. من موضوعات القراءة المرتبطة بهذا البرج {topic}. لا تعني القراءة أن كل شخص سيعيش الأحداث نفسها.')+section('مثال بسيط على قراءة البيوت',example+' هذا مثال تعليمي، وليس وصفًا لمواقع الكواكب في لحظة فتح الصفحة.')+section('كيف تستفيد من القراءة الحالية؟','ابدأ بالشمس والقمر ثم افتح الكوكب الذي يهمك. لاحظ البيت المرتبط بالعمل أو العلاقات أو الموارد، واقرأ الدلالة في ضوء ظروفك. هذه القراءة تستخدم ترتيب البيوت انطلاقًا من البرج المختار؛ ليست حسابًا لبيوت الميلاد الدقيقة.')+section('ما الفرق عن توقعات الأبراج اليومية؟','هذه الصفحة تشرح مواقع الكواكب والعبورات في اللحظة التي تختارها. أما <a href="/daily-horoscope/">توقعات الأبراج اليومية</a> فتعرض قراءة اليوم العامة؛ ولعبور شخصي استخدم <a href="/astrological-transit/">خريطة العبور</a>.')+sign_links()))
for path,title,desc,body in pages:
 s=page.replace(TITLE,title).replace(DESC,desc).replace(ROOT,ROOT+path)
 # Replace only crawler-facing/native title and page guide, preserving every UI component.
 s=re.sub(pat,lambda _:body,s,count=1,flags=re.S)
 out=P/'live-sky'/path/'index.html';out.parent.mkdir(parents=True,exist_ok=True);out.write_text(s)
# List each distinct canonical URL in the existing sitemap (only goes live after approval).
sitemap=P/'sitemap.xml'
xml=sitemap.read_text()
for path, *_ in pages:
 loc=ROOT+path
 if '<loc>'+loc+'</loc>' not in xml:
  xml=xml.replace('</urlset>',f'  <url><loc>{loc}</loc></url>\n</urlset>')
sitemap.write_text(xml)

print('Generated',len(pages),'routes')
(P/'scripts/sky-route-manifest.json').write_text(json.dumps([dict(path='live-sky/'+p+'index.html',title=t,description=d,article=b) for p,t,d,b in pages],ensure_ascii=False,indent=2)+'\n')
