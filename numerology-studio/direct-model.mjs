import {paths,meta,parseNumber,countWords} from './model.mjs';
export {paths,meta,parseNumber,countWords};
export const newVersion='numerology-studio-direct-v2';
export const chapters=[
['core','الشخصية العامة',['الجوهر','النور','الظل','الطفولة','التدمير الذاتي']],
['love','الحب والعلاقات',['الحب','التعلق','الغيرة','الانفصال','الصداقة والعيلة']],
['money','المال والمهنة',['الفلوس','المجالات','الشغل','العوائق']],
['body','الجاذبية والجسد',['الحضور','الرغبة','الحدود']],
['karma','الكارما والحياة السابقة',['الدرس','التكرار','الحياة السابقة']],
['spirit','الروحانية والطاقة',['الوعي','الحدس','الشحن والاستنزاف']],
['growth','النضج ورسالة الحياة',['التحول','الرسالة']]
];
export function keys(n){return paths.includes(n)?chapters.map(([id])=>'individual/studio-direct/'+n+'/'+id):[]}
export function validRow(r,allowed){const p=r?.payload;return !!(allowed.includes(r?.reading_key)&&r.source_version===newVersion&&p?.schemaVersion===1&&p.locale==='ar-EG'&&p.status==='approved'&&p.readingKey===r.reading_key&&p.sourceVersion===newVersion&&typeof p.title==='string'&&Array.isArray(p.blocks)&&p.blocks.length>=3&&p.blocks.every(b=>typeof b.heading==='string'&&Array.isArray(b.paragraphs)&&b.paragraphs.every(t=>typeof t==='string'&&t.trim()))&&Array.isArray(p.questions)&&p.questions.every(q=>typeof q==='string'))}
export function selectChapter(rows,n,id){const key='individual/studio-direct/'+n+'/'+id;return rows.filter(r=>r.reading_key===key&&validRow(r,keys(n)))}
