/* Aqeeq Astro: Indian numerology + explicitly labelled modern extensions.
 * Pure Gregorian calendar arithmetic; no network, persistence or astrological ephemeris.
 * See docs/vedic-numerology-method.md for sources and school-specific conventions. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.AqVedicNumerology=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const NUMS=Object.freeze([1,2,3,4,5,6,7,8,9]);
const PLANETS=Object.freeze(['','الشمس','القمر','المشتري','راهو','عطارد','الزهرة','كيتو','زحل','المريخ']);
const LETTER_ROWS=Object.freeze(['','AIJQY','BKR','CGLS','DMT','EHNX','UVW','OZ','FP']);
const LETTERS=Object.freeze(Object.fromEntries(LETTER_ROWS.flatMap((letters,i)=>[...letters].map(c=>[c,i]))));
const GRID=Object.freeze([4,9,2,3,5,7,8,1,6]);
const LINES=Object.freeze([[4,9,2],[3,5,7],[8,1,6],[4,3,8],[9,5,1],[2,7,6],[4,5,6],[2,5,8]].map(Object.freeze));
const LINE_NAMES=Object.freeze(['الفكر','المشاعر','التطبيق','التخطيط','الإرادة','الفعل','الإنجاز المادي','المعنى والإرادة']);
// Source: Namieta Modi's disclosed contemporary directional table. Nodes vary by school.
const FRIENDSHIP=Object.freeze([
null,
['F','F','F','E','N','E','E','E','F'],
['F','F','N','E','F','N','E','N','N'],
['F','F','F','N','E','E','N','N','F'],
['E','E','N','F','F','F','N','F','E'],
['F','E','N','N','F','F','N','N','N'],
['E','E','N','N','F','F','N','F','N'],
['E','E','N','N','F','F','F','F','E'],
['E','E','N','F','F','F','N','F','E'],
['F','F','F','E','E','N','E','N','F']
].map(x=>x&&Object.freeze(x)));
const WEEKDAY=Object.freeze([1,2,9,5,3,6,8]);
const DEBTS=Object.freeze([13,14,16,19]);
const DAY=86400000;
const digits=n=>[...String(n)].map(Number);
const sum=arr=>arr.reduce((a,b)=>a+b,0);
function reduce(n){if(!Number.isSafeInteger(n)||n<1)throw new RangeError('positive integer required');const chain=[n];while(n>9){n=sum(digits(n));chain.push(n);}return {raw:chain[0],root:n,chain,planet:PLANETS[n]};}
// Vedic Square: digital roots of the multiplication table (not Lo Shu).
function vedicSquare(){return NUMS.map(row=>NUMS.map(col=>reduce(row*col).root));}
function parseDate(iso,maxYear=2201){
 if(typeof iso!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(iso))throw new RangeError('أدخل تاريخًا ميلاديًا صحيحًا.');
 const [year,month,day]=iso.split('-').map(Number),date=new Date(Date.UTC(year,month-1,day));
 if(year<1900||year>maxYear||date.getUTCFullYear()!==year||date.getUTCMonth()+1!==month||date.getUTCDate()!==day)throw new RangeError('التاريخ خارج النطاق أو غير صحيح.');
 return {iso,year,month,day,stamp:date.getTime()};
}
function iso(stamp){return new Date(stamp).toISOString().slice(0,10);}
function anniversary(b,year){const d=Math.min(b.day,new Date(Date.UTC(year,b.month,0)).getUTCDate());return Date.UTC(year,b.month-1,d);}
function ageAt(b,asof){let age=asof.year-b.year;if(asof.stamp<anniversary(b,asof.year))age--;return age;}
function grid(date){const b=typeof date==='string'?parseDate(date):date,c=Array(10).fill(0);
 for(const n of digits(b.iso.replace(/-/g,'')))if(n)c[n]++;
 return gridFromCounts(c);
}
function gridFromCounts(c){const missing=NUMS.filter(n=>!c[n]);return {counts:c.slice(),missing,repeated:NUMS.filter(n=>c[n]>1),lines:LINES.map((numbers,i)=>({numbers:numbers.slice(),name:LINE_NAMES[i],status:numbers.every(n=>c[n]>0)?'full':numbers.every(n=>c[n]===0)?'empty':'partial'}))};}
function birth(date){const b=parseDate(date,2100);return {date:b,moolank:reduce(b.day),bhagyank:reduce(sum(digits(b.iso.replace(/-/g,'')))),loShu:grid(b)};}
function chaldeanName(input,{yVowels=[]}={}){
 if(typeof input!=='string')throw new RangeError('اكتب تهجئة لاتينية واضحة.');
 const spelling=input.trim().normalize('NFD').replace(/\p{M}/gu,'').toUpperCase().replace(/[’‘]/g,"'");
 if(!spelling||spelling.length>120||!/^[A-Z'\-\s]+$/.test(spelling)||!/[A-Z]/.test(spelling))throw new RangeError('اكتب الاسم اللاتيني كما تستعمله، دون أرقام أو حروف عربية في الحقل اللاتيني.');
 const chars=[...spelling.replace(/[^A-Z]/g,'')],y=new Set(yVowels);
 if([...y].some(i=>!Number.isInteger(i)||chars[i]!=='Y'))throw new RangeError('اختيار حرف Y غير صالح.');
 const letters=chars.map((char,index)=>({char,index,value:LETTERS[char],vowel:'AEIOU'.includes(char)||y.has(index)}));
 const s=ls=>ls.length?reduce(sum(ls.map(i=>i.value))):null,counts=Array(9).fill(0);
 for(const l of letters)counts[l.value]++;
 const words=spelling.split(/\s+/).map(word=>word.replace(/[^A-Z]/g,'')).filter(Boolean),grouped=reduce(sum(words.map(word=>reduce(sum([...word].map(c=>LETTERS[c]))).root)));
 return {spelling,letters,namank:s(letters),grouped,soul:s(letters.filter(l=>l.vowel)),personality:s(letters.filter(l=>!l.vowel)),counts,missing:NUMS.slice(0,8).filter(n=>counts[n]===0)};
}
function friendship(a,b){
 if(!NUMS.includes(a)||!NUMS.includes(b))throw new RangeError('roots 1–9');
 return {a,b,ab:FRIENDSHIP[a][b-1],ba:FRIENDSHIP[b][a-1],same:a===b};
}
function personalYear(b,year){if(!Number.isInteger(year)||year<1900||year>2200)throw new RangeError('سنة غير صحيحة.');return reduce(sum(digits(b.month))+sum(digits(b.day))+sum(digits(year)));}
function timing(birthProfile,selected){
 const {date:b,moolank:m}=birthProfile,a=parseDate(selected,2200),age=ageAt(b,a);
 if(age<0)throw new RangeError('تاريخ القراءة يسبق الميلاد.');
 const startYear=b.year+age,yearStart=anniversary(b,startYear),yearEnd=anniversary(b,startYear+1);
 const weekday=WEEKDAY[new Date(yearStart).getUTCDay()],antar=reduce(b.day+b.month+(startYear%100)+weekday);
 const base=Math.floor(age/45)*45,order=NUMS.map((_,i)=>(m.root-1+i)%9+1); 
 function timeline(start){let offset=start;return order.map(number=>{let lo=offset;offset+=number;return {number,startAge:lo,endAge:offset,start:iso(anniversary(b,b.year+lo)),endExclusive:iso(anniversary(b,b.year+offset)),active:age>=lo&&age<offset};});}
 const periods=timeline(base),active=periods.find(p=>p.active);
 // Site extension: distribute actual birthday-to-birthday days proportionately, exact coverage even on leap years.
 const days=(yearEnd-yearStart)/DAY,subOrder=NUMS.map((_,i)=>(antar.root-1+i)%9+1);
 let cum=0;const pratyantar=subOrder.map(number=>{const start=Math.round(days*cum/45);cum+=number;const end=Math.round(days*cum/45);return {number,days:end-start,start:iso(yearStart+start*DAY),endExclusive:iso(yearStart+end*DAY),active:a.stamp>=yearStart+start*DAY&&a.stamp<yearStart+end*DAY};});
 // Calendar cycles are an imported modern numerology convention; distinct from birthday-based Antar.
 const yearNumber=personalYear(b,a.year),monthNumber=reduce(yearNumber.root+a.month),dayNumber=reduce(monthNumber.root+a.day);
 return {age,selected:a.iso,personalYear:yearNumber,personalMonth:monthNumber,personalDay:dayNumber,calendarYear:a.year,calendarMonth:a.month,calendarDay:a.day,cycle:Math.floor(age/45)+1,periods,firstCycle:timeline(0),active,antar:{...antar,year:startYear,weekday,start:iso(yearStart),endExclusive:iso(yearEnd)},pratyantar};
}
function indicators(p,name){
 const groups=[['يوم الميلاد',p.moolank],['تاريخ الميلاد',p.bhagyank],...(name?[['الاسم الكلداني',name.namank]]:[])];
 return {debts:groups.filter(([,n])=>DEBTS.includes(n.raw)).map(([label,n])=>({label,number:n.raw,root:n.root})),karmicPlanets:groups.filter(([,n])=>[4,7,8].includes(n.root)).map(([label,n])=>({label,number:n.root,planet:n.planet})),gridMissing:p.loShu.missing.slice(),repeatedNodes:[4,7,8].filter(n=>p.loShu.counts[n]>=3),nameMissing:name?name.missing.slice():[],nameWarning:name&&[18,26,29].includes(name.namank.raw)?name.namank.raw:null};
}
function compare(a,b,nameA=null,nameB=null){const ca=a.loShu.counts,cb=b.loShu.counts,combined=ca.map((n,i)=>n+cb[i]);return {psychic:friendship(a.moolank.root,b.moolank.root),destiny:friendship(a.bhagyank.root,b.bhagyank.root),name:nameA&&nameB?friendship(nameA.namank.root,nameB.namank.root):null,firstMissingFilled:a.loShu.missing.filter(n=>cb[n]>0),secondMissingFilled:b.loShu.missing.filter(n=>ca[n]>0),sharedMissing:NUMS.filter(n=>!combined[n]),overlay:gridFromCounts(combined)};}
function kua(solarYear){if(!Number.isInteger(solarYear)||solarYear<1899||solarYear>2100)throw new RangeError('السنة الشمسية غير صحيحة.');const root=reduce(solarYear).root;let male=reduce(11-root).root,female=reduce(root+4).root;male=male===5?2:male;female=female===5?8:female;const group=n=>[1,3,4,9].includes(n)?'شرق':'غرب';return {solarYear,male,female,maleGroup:group(male),femaleGroup:group(female)};}
function digitString(input){const text=String(input).trim().replace(/[٠-٩]/g,c=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(c))).replace(/[۰-۹]/g,c=>String('۰۱۲۳۴۵۶۷۸۹'.indexOf(c)));if(!/^\d{1,8}$/.test(text)||!/[1-9]/.test(text))throw new RangeError('أدخل سلسلة تجريبية من 1–8 أرقام، لا رقم حساب أو بطاقة أو هاتف شخصي.');const ds=digits(text);return {sum:reduce(sum(ds)),lastFour:ds.length>=4&&sum(ds.slice(-4))?reduce(sum(ds.slice(-4))):null,pairs:ds.slice(0,-1).map((x,i)=>({pair:text.slice(i,i+2),root:x+ds[i+1]?reduce(x+ds[i+1]).root:null}))};}
return Object.freeze({NUMS,PLANETS,LETTER_ROWS,LETTERS,GRID,LINES,LINE_NAMES,FRIENDSHIP,reduce,vedicSquare,parseDate,birth,chaldeanName,friendship,personalYear,timing,indicators,compare,kua,digitString});
});
