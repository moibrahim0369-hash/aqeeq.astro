(function(root){
"use strict";
const cache=new Map(),preferred=['EG','SA','DZ','MA','TN','AE','IQ','JO','KW','QA','OM','BH','LB','LY','SD','PS','SY','YE'];
const aliases={361320:['الفيوم','Al Fayyum','Fayoum','Fayum','Faiyum','Fayyum'],2487134:['مستغانم']};
const names={US:['امريكا','الولايات المتحدة الامريكية','USA','United States of America'],GB:['بريطانيا','إنجلترا','UK','Great Britain','England'],AE:['الإمارات','UAE'],SA:['السعودية','KSA'],DE:['المانيا'],FR:['فرنسا']};
const digits=s=>String(s??'').replace(/[٠-٩۰-۹]/g,d=>String(d.charCodeAt(0)&15));
function norm(s){return digits(s).normalize('NFKD').toLowerCase().replace(/\p{M}/gu,'').replace(/[ىی]/g,'ي').replace(/ک/g,'ك').replace(/ة/g,'ه').replace(/ـ/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();}
function dial(s){const a=digits(s).trim();return /^(?:\+|00)?[\s-]*\d[\d\s-]*$/.test(a)?a.replace(/[^\d]/g,'').replace(/^00/,''):'';}
const match=(terms,q)=>terms.some(s=>s.includes(q));
function atlas(data){
 if(!data||!Array.isArray(data.cities)||!Array.isArray(data.zones)||!data.countries)throw Error('Invalid place atlas');
 const collator=new Intl.Collator('ar'),countries=new Map(Object.entries(data.countries).map(([code,[ar,en,capital,phone]])=>[code,{code,name:ar||en,en,capital:norm(capital),dials:(String(phone||'').match(/\d+(?:-\d+)*/g)||[]).map(x=>x.replace(/-/g,'')),terms:[ar,en,code,...(names[code]||[])].map(norm),cities:[]}]));
 for(const [id,en,ar,alt,code,lat,lon,zone,pop,isCapital] of data.cities){
  const c=countries.get(code),tz=data.zones[zone];
  if(!c||typeof tz!=='string'||!tz||!Number.isFinite(lat)||Math.abs(lat)>89||!Number.isFinite(lon)||Math.abs(lon)>180)continue;
  const a=aliases[id]||[];
  c.cities.push({id,name:a[0]||ar||en,en,aliases:[en,ar,alt,...a],terms:null,lat,lon,tz,pop:pop||0,capital:!!isCapital||norm(en)===c.capital});
 }
 const priority=k=>preferred.includes(k)?preferred.indexOf(k):preferred.length;
 const list=[...countries.values()].sort((a,b)=>priority(a.code)-priority(b.code)||collator.compare(a.name,b.name));
 for(const c of list)c.cities.sort((a,b)=>Number(b.capital)-Number(a.capital)||b.pop-a.pop||collator.compare(a.name,b.name));
 return list;
}
function findCountries(list,value){const q=norm(value),d=dial(value);return !q?list:d?list.filter(c=>c.dials.some(x=>x.startsWith(d))):list.filter(c=>match(c.terms,q));}
function findCities(country,value){
 const q=norm(value);if(!q)return country.cities;
 function rank(c){return c.terms.includes(q)?0:c.terms.some(t=>t.startsWith(q))?1:2;}
 return country.cities.filter(c=>match(c.terms||(c.terms=c.aliases.map(norm).filter(Boolean)),q)).sort((a,b)=>rank(a)-rank(b));
}
function load(url){if(!cache.has(url))cache.set(url,root.fetch(url,{credentials:'same-origin'}).then(r=>{if(!r.ok)throw Error('Atlas unavailable');return r.json();}).then(atlas).catch(e=>{cache.delete(url);throw e;}));return cache.get(url);}
function attach(box,opts){
 const d=box.ownerDocument,el=(tag,cls)=>{const n=d.createElement(tag);n.className=cls;return n;};
 const button=(label,cls)=>{const e=el('button',cls);e.type='button';e.textContent=label;return e;};
 const trigger=button('','jWorldTrigger'),panel=el('section','jWorldPanel'),search=el('input','jWorldSearch'),back=button('كل الدول والمناطق','jWorldBack'),list=el('ul','jWorldList'),more=button('عرض المزيد','jWorldMore'),status=el('p','jWorldStatus'),credit=el('a','jWorldCredit');
 panel.id='jWorldPanel-'+opts.id;trigger.setAttribute('aria-controls',panel.id);trigger.setAttribute('aria-expanded','false');panel.hidden=true;search.type='text';search.dir='auto';search.autocomplete='off';search.spellcheck=false;status.setAttribute('role','status');list.setAttribute('aria-label','نتائج اختيار مكان الميلاد');credit.href='https://www.geonames.org/export/';credit.target='_blank';credit.rel='noopener noreferrer';credit.textContent='بيانات الأماكن: GeoNames · CC BY 4.0';
 panel.append(search,back,status,list,more,credit);box.replaceChildren(trigger,panel);
 let data=null,country=null,limit=48,visible=false,request=0;
 const refresh=()=>{trigger.textContent=opts.current()||'اختر دولة أو منطقة ثم مدينة';};
 function searchLabel(){const title=country?'ابحث عن مدينة في '+country.name:'ابحث عن دولة بالعربي أو الإنجليزي أو بمفتاح الاتصال';search.setAttribute('aria-label',title);search.placeholder=country?'اسم المدينة، مثل الفيوم':'مثال: مصر، France، أو +49';back.hidden=!country;}
 function render(resetScroll=true){
  if(!visible||!data)return;searchLabel();const results=country?findCities(country,search.value):findCountries(data,search.value);
  const shown=country?results.slice(0,limit):results,f=d.createDocumentFragment();
  for(const item of shown){
   const row=el('li',''),b=button(item.name,'jWorldOption'),label=el('small','');label.dir='ltr';
   label.textContent=[item.en!==item.name?item.en:'',country?item.tz:item.dials.map(x=>'+'+x).join(' / ')].filter(Boolean).join(' · ');
   if(label.textContent)b.append(label);row.append(b);f.append(row);
   b.addEventListener('click',()=>{if(country){opts.select(item,country);refresh();close(true);}else{country=item;search.value='';limit=48;render();search.focus();}});
  }
  list.replaceChildren(f);if(resetScroll)list.scrollTop=0;more.hidden=shown.length>=results.length;
  status.textContent=results.length?(results.length+' '+(country?'مدينة':'دولة أو منطقة')):
   (country?'لا توجد مدينة مطابقة. جرّب اسمًا آخر أو الإدخال اليدوي أسفل القائمة.':'لا توجد دولة مطابقة.');
 }
 function close(focus=false){visible=false;request++;panel.hidden=true;trigger.setAttribute('aria-expanded','false');if(focus)trigger.focus();}
 function open(){visible=true;country=null;limit=48;search.value='';panel.hidden=false;trigger.setAttribute('aria-expanded','true');searchLabel();search.focus();if(data){render();return;}
  const run=++request;list.replaceChildren();more.hidden=true;status.textContent='جارٍ تحميل دليل الدول والمدن…';
  load(opts.url).then(x=>{if(!box.isConnected||run!==request)return;data=x;render();}).catch(()=>{if(box.isConnected&&run===request)status.textContent='تعذّر تحميل دليل الأماكن. افتح القائمة مرة أخرى للمحاولة، أو استخدم الإدخال اليدوي.';});
 }
 trigger.addEventListener('click',()=>visible?close():open());
 back.addEventListener('click',()=>{country=null;search.value='';render();search.focus();});
 more.addEventListener('click',()=>{const prev=limit;limit+=48;render(false);list.children[prev]?.firstElementChild?.focus();});
 search.addEventListener('input',()=>{limit=48;render();});
 box.addEventListener('keydown',e=>{if(e.key==='Escape'&&visible){e.preventDefault();close(true);return;}if(e.target!==search)return;
  if(e.key==='Enter'||e.key==='ArrowDown'){e.preventDefault();const first=list.querySelector('button');if(first){if(e.key==='Enter')first.click();else first.focus();}}});
 refresh();return {refresh};
}
const api={norm,dial,atlas,findCountries,findCities,attach};
if(typeof module==='object'&&module.exports)module.exports=api;else root.AqStudioPlace=api;
})(globalThis);
