export const paths=[1,2,3,4,5,6,7,8,9,11,22,33];
export const meta=[
['صاحب الطريق','الشمس','الأسد والحمل'],['قارئ المشاعر','القمر','السرطان والميزان'],['صانع البهجة','المشتري','القوس والجوزاء'],['البنّاء','أورانوس / راهو','الثور والجدي والعذراء'],['عاشق الحرية','عطارد','الجوزاء والقوس'],['الراعي','الزهرة','الثور والميزان والسرطان'],['الباحث عن الحقيقة','نبتون / كيتو','الحوت والعقرب والعذراء'],['صاحب القوة','زحل','الجدي والعقرب والثور'],['صاحب الرسالة','المريخ','الحمل والعقرب والحوت'],['صاحب الإلهام','القمر عبر 11/2','الحوت والسرطان والدلو'],['البنّاء الكبير','أورانوس / راهو عبر 22/4','الجدي والثور والدلو'],['المعلّم','الزهرة عبر 33/6','الحوت والسرطان والميزان']];
export const chapters=[
['core','الشخصية العامة',['الجوهر','التفكير','الدوافع','المخاوف','التناقضات','الضغط','النور والظل','أمثلة واقعية'],['core','mirror','light']],
['love','الحب والعلاقات',['الانجذاب','التعلق','الغيرة','الثقة','الحميمية','الخلافات','الانفصال','الرجوع'],['love']],
['money','المال والثراء',['العقلية المالية','الدخل','الاستحقاق','الإنفاق','الادخار','العوائق'],['money']],
['work','العمل والمهنة',['المواهب المهنية','الوظيفة والمشروع','القيادة','السلطة','بيئة العمل','الاستمرار'],[]],
['karma','الكارما والحياة السابقة',['حكاية تأملية','الدرس','التكرار','العلاقات','المال','التحرر'],[]],
['childhood','الطفولة والظل',['التكوين المبكر','الأهل','الاحتياجات','المراهقة','آليات الدفاع'],['childhood']],
['body','الجاذبية والجسد',['الحضور','الكاريزما','لغة الجسد','الرغبة','الحدود'],['body']],
['energy','الطاقة والاستنزاف',['الشحن','الاستنزاف','العزلة','الضغط','التوازن'],[]],
['sabotage','التدمير الذاتي',['الهروب','التسويف','العناد','الخوف','كسر النمط'],['blockers']],
['spirit','الروحانية والوعي',['المعنى','الإيمان والشك','الحدس','التأمل','الأوهام'],[]],
['family','الصداقة والعائلة',['الأهل','الأصدقاء','الولاء','الحدود','الخلافات'],[]],
['growth','النضج والتحول',['عدم الاتزان','التوازن','علامات النمو','التحول العملي'],['comparison','transformation','practice']],
['mission','رسالة الحياة',['الرسالة','الأثر','القيمة','الاتجاه','اكتشاف الذات'],[]]
];
export const oldVersion='life-path-editorial-v1',newVersion='numerology-studio-v1';
export function keys(n){if(!paths.includes(n))return[];return [...new Set(chapters.flatMap(([id,,,old])=>['individual/studio/'+n+'/'+id,...old.map(s=>'individual/'+s+'/'+n)]))]}
export function normalize(x){return String(x??'').replace(/[٠-٩]/g,c=>String(c.charCodeAt(0)-1632)).replace(/[۰-۹]/g,c=>String(c.charCodeAt(0)-1776)).trim()}
export function parseNumber(x,core){const s=normalize(x);if(!/^\d{1,12}$/.test(s)||Number(s)<1)return null;return core.reduceKeepMaster(Number(s))}
export function selectChapter(rows,n,id){const c=chapters.find(x=>x[0]===id);if(!c)return [];const fresh=rows.find(x=>x.reading_key==='individual/studio/'+n+'/'+id&&x.source_version===newVersion);return [...(fresh?[fresh]:[]),...c[3].map(s=>rows.find(x=>x.reading_key==='individual/'+s+'/'+n&&x.source_version===oldVersion)).filter(Boolean)]}
export function validRow(r,allowed){const p=r?.payload;return !!(allowed.includes(r?.reading_key)&&[oldVersion,newVersion].includes(r.source_version)&&p?.schemaVersion===1&&p.locale==='ar-EG'&&p.status==='approved'&&p.readingKey===r.reading_key&&p.sourceVersion===r.source_version&&typeof p.title==='string'&&Array.isArray(p.blocks)&&p.blocks.length>=1&&p.blocks.length<=100&&p.blocks.every(b=>typeof b.heading==='string'&&Array.isArray(b.paragraphs)&&b.paragraphs.every(t=>typeof t==='string'))&&Array.isArray(p.questions)&&p.questions.every(q=>typeof q==='string'))}
export function countWords(rows){return rows.flatMap(r=>r.payload.blocks.flatMap(b=>b.paragraphs)).join(' ').trim().split(/\s+/).filter(Boolean).length}
