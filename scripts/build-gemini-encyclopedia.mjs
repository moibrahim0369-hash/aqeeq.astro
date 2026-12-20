import {readFileSync,writeFileSync} from 'node:fs';
import {sharedHeader,canonicalOf} from './lib/public-reading-shell.mjs';
const path='signs/gemini/index.html';
const read=p=>readFileSync(p,'utf8');
const write=(out)=>writeFileSync(path,out);
const src=read(path), shell=read('index.html');
const canonical='https://aqeeqastro.com/signs/gemini/';
if(canonicalOf(src)!==canonical)throw Error('Unexpected canonical');
const head=src.split('</head>')[0];
const meta=[...head.matchAll(/<title>[\s\S]*?<\/title>|<meta\s[^>]*>|<link\s[^>]*>|<script\s+type="application\/ld\+json">[\s\S]*?<\/script>/g)]
  .map(x=>x[0]).filter(x=>/^<title|^<script/.test(x)||/^(?:<meta (?:name="(?:description|robots|keywords|twitter:[^"]+|google-site-verification)"|property="og:[^"]+")|<link rel="(?:canonical|alternate)")/.test(x)).join('\n');
const footer=shell.match(/<footer class="foot">[\s\S]*?<\/footer>/)?.[0];
if(!footer)throw Error('Missing site footer');
const paths=['M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2m12-14a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z','M12 20S4 15 4 10a4.4 4.4 0 0 1 8-2.5A4.4 4.4 0 0 1 20 10c0 5-8 10-8 10Z','M4 7h16v13H4zM8 7V4h8v3M4 13h16','M12 19l-4 3v-6H5a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3h14a3 3 0 0 1 3 3v5a3 3 0 0 1-3 3h-4z','M20 15a8 8 0 0 1-11-11 8.5 8.5 0 1 0 11 11Z','M12 6v14M12 6C9.5 4.5 6.4 4.2 3 5v13c3.4-.8 6.5-.5 9 1 2.5-1.5 5.6-1.8 9-1V5c-3.4-.8-6.5-.5-9 1Z','M4 5h16v15H4zM8 3v4m8-4v4M4 9h16m-11 5h6m-3-3v6'];
const svg=d=>`<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${d}"/></svg>`;
const down=svg('m6 9 6 6 6-6');
const nav=[['#personality','الشخصية',0],['#childhood','الطفولة',7],['#love','الحب',1],['#career','العمل',2],['#compatibility','التوافق',3],['#shadow','الظل',4],['#secrets','الأسرار',5],['/signs/gemini/today/','التوقعات',6]];
paths.push('M12 2.8l2.8 5.7 6.3.9-4.6 4.5 1.1 6.3-5.6-3-5.6 3 1.1-6.3-4.6-4.5 6.3-.9Z');
const signs=['الحمل','الثور','الجوزاء','السرطان','الأسد','العذراء','الميزان','العقرب','القوس','الجدي','الدلو','الحوت'];
const foldPreviews = {
  "strengths": "اكتشف متى تساعدك مرونتك على إيجاد حل، ومتى تجعل الاختيار أصعب.",
  "first-impression": "الفرق بين سرعة الرد التي يلاحظها الناس، والتفاصيل التي تنتبه إليها قبل أن تتكلم.",
  "decans": "تعرّف على العشريات الثلاث، وكيف تحدد درجة الشمس عشريتك.",
  "body-presence": "كيف يظهر أسلوبك في نبرة صوتك وإيماءاتك وطريقتك في الحركة؟",
  "compatibility-method": "ما الذي نعرفه من البرجين وحدهما، ومتى نحتاج إلى خريطتي الميلاد؟",
  "choose-partner": "اختر أيًّا من الأبراج الاثني عشر واقرأ مقارنة تمهيدية مع الجوزاء.",
  "anger": "ما الذي قد يدفعك إلى الابتعاد بدل إكمال الحديث؟"
};
const cardDetails = {
  "trait-personality": "قد تبدأ بسؤال بسيط وتخرج بثلاث طرق لفهم الموقف نفسه.",
  "strengths": "أحيانًا يفيدك فتح باب جديد، وأحيانًا يفيدك إنهاء ما بدأت.",
  "first-impression": "قد يظنّ الآخرون أنك ارتجلت جوابك، مع أنك التقطت ما فاتهم.",
  "trait-man-woman": "نفس الحاجة للمساحة قد تظهر عند شخص في الكلام، وعند آخر في الصمت.",
  "decans": "الجوزاء عند 8° في العشرية الأولى، وعند 14° في الثانية.",
  "trait-childhood": "حين يُقابل السؤال بالسخرية، قد يتعلّم الطفل أن يخفي فضوله بدل أن يطفئه.",
  "body-presence": "قد تُلاحظ حركة اليدين في الشرح، أو تغيّر نبرة الصوت حين يتحمّس.",
  "trait-life-stages": "من طلب القبول بين الأصدقاء إلى اختيار ما يناسبه ولو خالفهم.",
  "trait-love": "القرب لا يعني الرد طوال الوقت؛ المهم أن يكون طلب المساحة واضحًا.",
  "trait-career": "أصعب خطوة أحيانًا ليست إيجاد فكرة، بل تسليم نسخة صالحة منها.",
  "trait-growth": "جرّب سؤالًا بسيطًا: هل غيّرت الطريق لأنك تعلّمت، أم لأن الإكمال أصبح أصعب؟",
  "compatibility-method": "ننظر إلى القمر لفهم الاحتياج العاطفي، وإلى عطارد لفهم طريقة الحوار.",
  "choose-partner": "سترى عنصر كل برج وسؤالًا يفتح المقارنة، من غير نسب جاهزة.",
  "trait-shadow": "أحيانًا يغيّر اتجاه الكلام حين يقترب السؤال من شيء يصعب قوله.",
  "trait-wounds": "قد تبدو النكتة خفيفة، بينما كانت محاولة لطلب الفهم من غير إحراج.",
  "anger": "الابتعاد قد يهدّئ اللحظة، لكن الرجوع للموضوع هو ما يحلّ الخلاف.",
  "trait-myths": "الفكرة تبدأ من التوأمين: شخصيتان مختلفتان في صورة واحدة.",
  "trait-traditions": "تجد هنا كيف قرأت بعض التقاليد فكرة الاختيار والازدواج عند الجوزاء."
};
const original=(index,title,intro,id='')=>fold(title,'',id,index,intro);
function fold(title,body,id='',index=null,intro=''){
 const preview=intro||foldPreviews[id];
 const detail=cardDetails[id];
 if(!id||!preview||!detail)throw Error('Missing card copy: '+title);
 return `<details class="aq-e-fold"${id?` id="${id}"`:''}${index===null?'':` data-reading="${index}"`}>
<summary aria-labelledby="${id}-label" aria-describedby="${id}-preview ${id}-detail"><strong id="${id}-label">${title}</strong><span class="aq-e-action"><span class="aq-e-show">عرض المزيد</span><span class="aq-e-hide">إخفاء التفاصيل</span>${down}</span><span class="aq-e-fold-preview" id="${id}-preview">${preview}</span><span class="aq-e-fold-detail" id="${id}-detail">${detail}</span></summary>
<div class="aq-e-body">${body}${index===null?'':'<div data-protected-reading></div><noscript><p>فعّل جافاسكريبت لطلب القراءة الأصلية بحسب صلاحيات حسابك.</p></noscript>'}</div></details>`;
}
const section=(id,title,intro,body)=>`<section class="aq-e-section" id="${id}" aria-labelledby="${id}-title"><h2 id="${id}-title">${title}</h2><p class="aq-e-lead">${intro}</p><div class="aq-e-stack">${body}</div></section>`;
const personality=section('personality','الشخصية والصفات','كيف يفكّر الجوزاء، وكيف يتغيّر أسلوبه من طفولته إلى علاقاته اليوم؟',[
 original(0,'جوهر الشخصية والهوية الفلكية','يستكشف هذا القسم فضول الجوزاء وطريقته في ملاحظة أكثر من وجه للموقف نفسه.','trait-personality'),
 fold('نقاط القوة والضعف','<p>قد تساعدك رؤية أكثر من احتمال على إيجاد حل، لكنها قد تؤخّر قرارًا يحتاج ببساطة إلى أن يُتخذ.</p>','strengths'),
 fold('كيف يراك الآخرون؟','<p>قد ينتبه الناس أولًا إلى سرعة ردّك، قبل أن يفهموا كم من التفاصيل لاحظتها في الموقف نفسه.</p>','first-impression'),
 original(4,'الرجل والمرأة','قراءة عن أنماط التعبير والتواصل، لا عن أدوار ثابتة يفرضها الجنس.','trait-man-woman'),
 fold('العشريات الثلاث','<p>كل عشرية تمتد عشر درجات من البرج. تُحدَّد العشرية بدرجة الشمس، لا بتاريخ تقريبي وحده.</p><ol><li>الأولى: من 0° إلى أقل من 10°.</li><li>الثانية: من 10° إلى أقل من 20°.</li><li>الثالثة: من 20° إلى أقل من 30°.</li></ol>','decans')
].join(''));
const childhood=section('childhood','الطفولة ومراحل النضج','من أول الأسئلة في البيت إلى طريقة تكوين الصداقات واختبار الاستقلال.',[
 original(1,'الطفولة والتنشئة','كيف يتعامل الطفل الفضولي مع بيئة تشجّع أسئلته، أو تستعجل صمته؟','trait-childhood'),
 fold('الجسد وطريقة الحضور','<p>هذا القسم عن الإيماءات وإيقاع الكلام وطريقة الحضور، لا عن الصحة أو التشخيص.</p>','body-presence'),
 original(2,'المراهقة ومراحل العمر','من تكوين الصداقات الأولى إلى اختبار الاستقلال واتخاذ القرارات.','trait-life-stages'),
].join(''));
const love=section('love','الحب والعلاقات','ما الذي يقرّب الجوزاء من شخص، وما الذي يجعله يبتعد حتى وهو ما زال مهتمًا؟',
 original(5,'الحب والارتباط','عن دور الحوار والمساحة الشخصية في بناء الألفة.','trait-love'));
const career=section('career','المال والعمل','من سرعة التقاط الأفكار إلى عادة تحويلها إلى عمل يمكن إتمامه.',
 original(6,'المال والعمل والطموح','اقرأ عن طريقة التعامل مع الفرص والعمل المتكرر والإبداع.','trait-career')+
 original(8,'النمو والتطور الشخصي','عن الفرق بين التعلّم من تجارب متعددة والتنقل بينها لتأجيل قرار واحد.','trait-growth'));
const compatibility=section('compatibility','توافق الجوزاء مع الأبراج','اختر برجًا لتبدأ المقارنة. توافق البرج الشمسي جزء من الصورة، وليس نسبة نجاح لعلاقة.',
 fold('كيف نقرأ التوافق بين برجين؟','<p>نبدأ بمقارنة طريقتَي التواصل والتعبير عن الاحتياجات. وللقراءة الشخصية، نقارن خريطتي الميلاد بدل الاعتماد على برجي الشمس وحدهما.</p><p><a href="/synastry/">احسب توافق خريطتي الميلاد</a></p>','compatibility-method')+
 fold('اختر برجًا وقارن مع الجوزاء',`<label for="aq-e-pair">البرج الآخر</label><select id="aq-e-pair">${signs.map((name,i)=>`<option value="${i}"${i===7?' selected':''}>${name}</option>`).join('')}</select>
<div id="aq-e-pair-result" aria-live="polite"><h3>الجوزاء مع العقرب</h3><p>الجوزاء هوائي، والعقرب مائي. ابدأ من طريقة كلٍّ منهما في طلب القرب أو المساحة أثناء الخلاف.</p></div><p class="aq-e-note">مقارنة تمهيدية للعناصر. القراءة المفصّلة لكل ثنائي لم تُضف بعد.</p>`,'choose-partner'));
const shadow=section('shadow','الظل والجانب الخفي','ما الذي يظهر عندما يتعب الجوزاء من الشرح أو يشعر أن كلامه لم يُفهم؟',
 original(7,'المخاوف والتناقضات والجانب الخفي','عن المسافة بين ما يظهر في الحوار وما يبقى مؤجّلًا بعده.','trait-shadow')+
 original(3,'الجروح والاحتياجات النفسية','متى يكون المزاح طريقة لتلطيف الموقف، ومتى يؤجّل قول ما تحتاجه؟','trait-wounds')+
 fold('الغضب والخلاف والانسحاب','<p>قد يبدأ الخلاف من جملة قيلت بسرعة، لكن ما يبقيه مفتوحًا هو السؤال الذي لم يُطرح بوضوح.</p>','anger'));
const secrets=section('secrets','الأساطير والأسرار','قراءة في الحكايات والتقاليد التي ارتبطت بالجوزاء، وكيف اختلف معناها مع الوقت.',
 original(9,'التاريخ والأساطير','اقرأ عن صورة التوأمين في الحكايات المرتبطة بالبرج.','trait-myths')+
 original(10,'التقاليد الروحية والباطنية','مكان القراءات الأصلية عن التاروت والتقاليد الباطنية المرتبطة بالجوزاء.','trait-traditions'));
const nextLinks=[
 ['/daily-horoscope/','توقعات الأبراج','اختر برجك واقرأ توقعات اليوم والفترات القادمة.',paths[6]],
 ['/live-sky/','السماء الآن','شاهد خريطة السماء ومواقع الكواكب وحركة القمر الآن.','M4 12a8 4 0 1 0 16 0 8 4 0 1 0-16 0Zm8-8v16m-8-8h16'],
 ['/natal-chart/','الخريطة الفلكية','اكتشف برج الشمس والقمر والطالع في خريطة ميلادك.','M12 3v3m0 12v3M3 12h3m12 0h3m-2 0a7 7 0 1 1-14 0 7 7 0 1 1 14 0Z']
];
const related=section('forecast','استكشف المزيد في عقيق أسترو','اختر أين تكمّل: التوقعات، مشهد السماء، أو خريطة ميلادك.',
 `<nav class="aq-e-related" aria-label="صفحات قد تهمك">${nextLinks.map(([url,name,copy,icon])=>`<a href="${url}"><span class="aq-e-related-icon">${svg(icon)}</span><span><strong>${name}</strong><span class="aq-e-related-copy">${copy}</span></span><span class="aq-e-related-arrow">${svg('m14 6-6 6 6 6')}</span></a>`).join('')}</nav>`);
const explicitFooter=footer.replaceAll('src="assets/','src="/assets/').replace('data-brand=""></span>','data-brand="">عقيق أسترو</span>').replace(/href="#([^"]+)"/g,(_,h)=>`href="/#${h}"`);
const out=`<!doctype html>
<!-- Generated by scripts/build-gemini-encyclopedia.mjs -->
<html lang="ar" dir="rtl"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="aq-traits-sign" content="gemini">
${meta}
<link rel="icon" href="/favicon.ico">
<link rel="stylesheet" href="/assets/css/fonts-local.css">
<link rel="stylesheet" href="/assets/css/public-reading-shell.css?v=20261216-public-reader">
<link rel="stylesheet" href="/assets/css/aq-sign-encyclopedia.css?v=8">
<script defer src="/assets/js/aq-sign-encyclopedia.js?v=4"></script>
</head><body data-aq-public-reading="traits">
${sharedHeader(shell)}
<main class="aq-e" id="signs">
<header class="aq-e-hero">
<p class="aq-e-kicker">عقيق أسترو · موسوعة الأبراج</p>
<div class="aq-e-banner">
<img src="/assets/images/report-2027/zodiac/3.svg" width="120" height="120" alt="" fetchpriority="high">
<div class="aq-e-identity"><h1 class="aq-tp-title"><span>برج</span> الجوزاء</h1><p class="aq-e-caption">مواليد برج الجوزاء من 21 مايو إلى 20 يونيو</p></div>
<div class="aq-e-facts"><span>الطابع: هوائي</span><span>الحاكم: عطارد</span><span>النمط: متحوّل</span></div>
<a class="aq-e-jump" href="#personality">تعرّف على كل صفات برجك${svg('m6 6 6 6 6-6m-12 6 6 6 6-6')}</a>
</div>
</header>
<p class="aq-e-nav-hint" id="aq-e-nav-hint">اختر القسم الذي تريد قراءته، ثم اضغط على «عرض المزيد».</p>
<nav class="aq-e-nav" aria-label="أقسام موسوعة الجوزاء" aria-describedby="aq-e-nav-hint">${nav.map(([url,n,icon],i)=>`<a href="${url}"${i?'':' aria-current="location"'}>${svg(paths[icon])}<span>${n}</span></a>`).join('')}</nav>
${personality+childhood+love+career+compatibility+shadow+secrets+related}
</main>
${explicitFooter}
</body></html>\n`;
if(canonicalOf(out)!==canonical)throw Error('Canonical changed');
write(out);
