import {readFileSync,writeFileSync} from 'node:fs';
import {canonicalOf} from './lib/public-reading-shell.mjs';
import {renderTaurusCompatibility} from './lib/taurus-pair-preview.mjs';

const path='signs/taurus/index.html';
const canonical='https://aqeeqastro.com/signs/taurus/';
const src=readFileSync(path,'utf8');
const template=readFileSync('signs/gemini/index.html','utf8');
if(canonicalOf(src)!==canonical)throw Error('Unexpected Taurus canonical');
const metadata=[...src.split('</head>')[0].matchAll(/<title>[\s\S]*?<\/title>|<meta\s[^>]*>|<link\s[^>]*>|<script\s+type="application\/ld\+json">[\s\S]*?<\/script>/g)]
  .map(x=>x[0]).filter(x=>/^<title|^<script/.test(x)||/^(?:<meta (?:name="(?:description|robots|keywords|twitter:[^"]+|google-site-verification)"|property="og:[^"]+")|<link rel="(?:canonical|alternate)")/.test(x)).join('\n');

const groups=[
 ['personality','الشخصية والصفات','اقرأ عن الثبات، والاحتياج إلى الأمان، وطريقة حضور الثور.',[
 [0,'trait-personality','جوهر الشخصية والهوية الفلكية','كيف يختار الثور ما يستحق أن يثابر عليه؟','قد يحتاج إلى وقت ليطمئن إلى القرار قبل أن يلتزم به.'],
 [4,'trait-man-woman','الرجل والمرأة','كيف تختلف طرق التعبير عن الاهتمام والحدود؟','قد يظهر الاهتمام في فعل صغير يتكرّر أكثر مما يظهر في الكلام.']]],
 ['childhood','الطفولة ومراحل النضج','من الإحساس بالأمان في البيت إلى تكوين العادات واختبار الاستقلال.',[
 [1,'trait-childhood','الطفولة والتنشئة','عن أثر العادات والبيئة الأولى في بناء الشعور بالأمان.','قد يجعل الإعلان عن التغيير مبكرًا الانتقال إلى عادة جديدة أسهل.'],
 [2,'trait-life-stages','المراهقة ومراحل العمر','اقرأ كيف تتغيّر الأولويات مع الانتقال بين مراحل العمر.','ما كان يوفّر الراحة في مرحلة قد يصبح شيئًا تحتاج إلى مراجعته لاحقًا.']]],
 ['love','الحب والعلاقات','كيف يعتني الثور بمن يحب، وماذا يحتاج كي يثق؟',[
 [5,'trait-love','الحب والارتباط','عن القرب والالتزام وكيف يظهر الاهتمام في التفاصيل اليومية.','قد يكون السؤال عن يوم الآخر أو الوفاء بموعد أبلغ من وعد طويل.']]],
 ['career','المال والعمل','عن إيقاع العمل وطريقة التفكير في المال والاختيارات الطويلة.',[
 [6,'trait-career','المال والعمل والطموح','كيف يبني الثور شيئًا يمكنه الاعتماد عليه؟','قد يساعد تقسيم الهدف إلى خطوات ثابتة بدل تغيير الخطة كل أسبوع.'],
 [8,'trait-growth','النمو والتطور الشخصي','كيف تفرّق بين اختيار الاستقرار وتأجيل تغيير تحتاج إليه؟','جرّب تغيير تفصيلة صغيرة أولًا بدل أن تبدأ بهدم الخطة كلها.']]],
 ['shadow','الظل والجانب الخفي','اقرأ ما قد يحدث عندما يشعر الثور أن استقراره أو حدوده مهدّدة.',[
 [7,'trait-shadow','المخاوف والتناقضات والجانب الخفي','عن اللحظة التي يصبح فيها التمسّك بالمألوف أثقل من تغييره.','رفض الاقتراح بسرعة قد يخفي سؤالًا أدق: ما الذي قد أفقده لو وافقت؟'],
 [3,'trait-wounds','الجروح والاحتياجات النفسية','عن الفرق بين طلب الأمان والانسحاب حين يصعب طلبه.','قول ما تحتاجه مباشرة أوضح من انتظار أن يفهمه الطرف الآخر من الصمت.']]],
 ['secrets','الأساطير والأسرار','حكايات وتقاليد ارتبطت بصورة الثور، بعيدًا عن توقعات اليوم.',[
 [9,'trait-myths','التاريخ والأساطير','اقرأ كيف ظهرت صورة الثور في الحكايات القديمة.','يمكن للصورة نفسها أن تعبّر عن القوة في حكاية وعن الحماية في أخرى.'],
 [10,'trait-traditions','التقاليد الروحية والباطنية','اقرأ النص الأصلي عن التاروت والتقاليد المرتبطة بالثور.','هذا القسم يتناول التقاليد، وليس قراءة يومية أو شخصية.']]]
];
const card=([i,id,title,preview,detail])=>`<details class="aq-e-fold" id="${id}" data-reading="${i}"><summary aria-labelledby="${id}-label" aria-describedby="${id}-preview ${id}-detail"><strong id="${id}-label">${title}</strong><span class="aq-e-action"><span class="aq-e-show">عرض المزيد</span><span class="aq-e-hide">إخفاء التفاصيل</span><svg aria-hidden="true" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg></span><span class="aq-e-fold-preview" id="${id}-preview">${preview}</span><span class="aq-e-fold-detail" id="${id}-detail">${detail}</span></summary><div class="aq-e-body"><div data-protected-reading></div><noscript><p>فعّل جافاسكريبت لطلب القراءة الأصلية بحسب صلاحيات حسابك.</p></noscript></div></details>`;
const sections=groups.map(([id,title,intro,cards])=>`<section class="aq-e-section" id="${id}" aria-labelledby="${id}-title"><h2 id="${id}-title">${title}</h2><p class="aq-e-lead">${intro}</p><div class="aq-e-stack">${cards.map(card).join('')}</div></section>`);
sections.splice(4,0,renderTaurusCompatibility());
const output=template.replace('build-gemini-encyclopedia.mjs','build-taurus-encyclopedia.mjs')
 .replace(/<meta name="aq-traits-sign"[\s\S]*?(?=<link rel="icon")/,`<meta name="aq-traits-sign" content="taurus">\n${metadata}\n`)
 .replace('aq-sign-encyclopedia.js?v=4','aq-sign-encyclopedia.js?v=5')
 .replace('</head>',`<link rel="stylesheet" href="/assets/css/forecast-way.css?v=1">
<link rel="stylesheet" href="/assets/css/taurus-pair-preview.css?v=2">
<script defer src="/assets/js/taurus-pair-preview.js?v=2"></script>
</head>`)
 .replace('/assets/images/report-2027/zodiac/3.svg','/assets/images/report-2027/zodiac/2.svg')
 .replaceAll('الجوزاء','الثور').replace('21 مايو إلى 20 يونيو','20 أبريل إلى 20 مايو')
 .replace('الطابع: هوائي','الطابع: ترابي').replace('الحاكم: عطارد','الحاكم: الزهرة').replace('النمط: متحوّل','النمط: ثابت')
 .replace('/signs/gemini/today/','/signs/taurus/today/')
 .replace('<header class="aq-e-hero">','<nav class="aq-e-nav-hint" aria-label="مسار الصفحة"><a href="/">الرئيسية</a> ‹ <a href="/zodiac-traits/">صفات الأبراج</a> ‹ <span aria-current="page">الثور</span></nav>\n<header class="aq-e-hero">')
 .replace(/<section class="aq-e-section" id="personality"[\s\S]*?(?=<section class="aq-e-section" id="forecast")/,()=>sections.join('\n'));
if(canonicalOf(output)!==canonical||[...output.matchAll(/data-reading="/g)].length!==11||output.includes('/signs/gemini/'))throw Error('Taurus output mismatch');
writeFileSync(path,output);
