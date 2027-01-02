/* Aqeeq Astro — identity and extended numerology calculation engine.
 * Pure local calculation; no interpretation generated, no network or storage.
 * The original AqeqNameEngine and AqeqLifePathCore remain authoritative.
 * Sources and intentionally distinct traditions: docs/name-identity-method.md.
 */
(function(root,factory){
  if(typeof module==='object'&&module.exports) module.exports=factory(require('../../name_engine.js'),require('./aqeeq-lifepath-core.js'),require('../../pinnacles_challenges.js'));
  else root.AqeeqIdentityEngine=factory(root.AqeqNameEngine,root.AqeqLifePathCore,root.AqeqPinnaclesChallenges);
})(typeof globalThis!=='undefined'?globalThis:this,function(N,L,P){
  'use strict';
  if(!N||!L||!P)throw Error('AqeeqIdentityEngine requires original name, life path and pinnacles modules first.');
  const VERSION='1.1.0', DIGITS=[1,2,3,4,5,6,7,8,9], MASTERS=[11,22,33];
  const ABJAD_VALUES=Object.freeze(Object.fromEntries([... 'ابجدهوزحطيكلمنسعفصقرشتثخذضظغ'].map((ch,i)=>[ch,[1,2,3,4,5,6,7,8,9,10,20,30,40,50,60,70,80,90,100,200,300,400,500,600,700,800,900,1000][i]])));
  const AR_NORM={'أ':'ا','إ':'ا','آ':'ا','ٱ':'ا','ى':'ي','ئ':'ي','ؤ':'و','ة':'ه'};
  const VOWELS=new Set(['A','E','I','O','U']);
  // Four-row letter classification from Decoz's published chart, not from digit roots.
  const EXPRESSION_PLANES=Object.freeze({physical:'EWDM',mental:'AHJNPGL',emotional:'IORZBSTX',intuitive:'KFQUYCV'});
  const LO_SHU=[[4,9,2],[3,5,7],[8,1,6]], PHILLIPS=[[3,6,9],[2,5,8],[1,4,7]];
  const CONVENTIONS=Object.freeze({
    lifePath:'aqeeq-existing-all-date-digits-master-preserved',
    name:'aqeeq-existing-total-all-letter-values-master-11-22-33; Latin optional explicit Y override; optional referenceGrouped audit follows Decoz per-name reductions',
    abjad:'eastern-additive-raw; no vowels, no artificial Latin equivalence',
    attitude:'month-plus-day-single-digit',
    periodCycles:'birth-month/day/year separately reduced with master; completed ages start inclusive/end exclusive; first boundary 36 minus life-path root, second 27 years',
    birthday:'original day and reduced value retained',
    birthGrid:'Gregorian actual date digits, padding and zero excluded; Lo Shu positions and Phillips birth-grid positions separated',
    balance:'sum of first letters of all written name words, single-digit',
    bridges:'absolute difference between reduced roots, zero allowed',
    transits:'birth name only; first/middle/last letter cycles from completed age 0; periods are birthday to birthday; two-part names last serves mental and spiritual; explicit nameParts supported',
    leapBirthday:'February 29 anniversary on February 28 in a non-leap year',
    essence:'sum of three currently active transit letter values; raw, compound and reduced root preserved; masters displayed additionally',
    currentName:'current/alias/candidate profile does not replace the original birth name or its natal timing',
    purpose:'descriptive comparison of computed figures; no score, ranking, luck or guaranteed outcome',
    latinSpelling:'user-supplied Latin name or original Latin input; no inferred transliteration; diacritics removed from equivalent A-Z only',
    yVowels:'default Y consonant (legacy); explicit zero-based index within normalized letter array overrides individual Y',
    abjadNormalization:'أ/إ/آ/ٱ→ا; ى/ئ→ي; ؤ→و; ة→ه; standalone ء ignored; written diacritics and tatweel omitted',
    specialLetters:'first, last and first spoken vowel of the first birth-name component; surname subtotal from final component, not a hereditary diagnosis',
    expressionPlanes:'Decoz four-row letter classification; sum each plane and retain 11/22/33; absence is zero, not inability',
    rationalThought:'sum first birth-name letters and actual birth day, reduce to single digit per Decoz calculation guide; no masters for this field',
    forecast:'Aqeeq existing calendar year (1–9), month and day (retain 11/22); independent of birthday-based essence',
  });
  function digitsum(n){return String(n).split('').reduce((s,d)=>s+Number(d),0);}
  function reduced(n,master=true){if(!Number.isSafeInteger(n)||n<0)throw RangeError('رقم غير صالح.');const allowed=Array.isArray(master)?master:master?MASTERS:[];let v=n,steps=[n];while(v>9&&!allowed.includes(v)){v=digitsum(v);steps.push(v)}let isMaster=allowed.includes(v),root=isMaster?digitsum(v):v;return {rawTotal:n,value:v,root,isMaster,steps,compoundTotals:steps.filter(x=>x>9)};}
  function invalidNumber(){return {rawTotal:null,value:null,root:null,isMaster:false,steps:[],status:'not_available'};}
  function isoParts(s){const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s||''));if(!m)throw RangeError('أدخل التاريخ بصيغة سنة-شهر-يوم.');const y=+m[1],mo=+m[2],d=+m[3];const leap=y%4===0&&(y%100!==0||y%400===0);if(y<1||mo<1||mo>12||d<1||d>[31,leap?29:28,31,30,31,30,31,31,30,31,30,31][mo-1])throw RangeError('التاريخ غير صالح.');return {year:y,month:mo,day:d,iso:s};}
  function currentISO(){const d=new Date();return [String(d.getFullYear()).padStart(4,'0'),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');}
  function anniversary(b,y){let d=b.day;if(b.month===2&&d===29&&!(y%4===0&&(y%100!==0||y%400===0)))d=28;return String(y).padStart(4,'0')+'-'+String(b.month).padStart(2,'0')+'-'+String(d).padStart(2,'0');}
  function ageAt(b,a){if(a.iso<b.iso)return null;return a.year-b.year-(a.iso<anniversary(b,a.year)?1:0);}
  function datesForAge(b,a){return {startDate:anniversary(b,b.year+a),endDateExclusive:anniversary(b,b.year+a+1)}}
  function axesFor(layout,counts){let lines=[...layout,...[0,1,2].map(i=>layout.map(r=>r[i])),layout.map((r,i)=>r[i]),layout.map((r,i)=>r[2-i])];return lines.map((numbers,i)=>{const total=numbers.reduce((s,n)=>s+counts[n],0),represented=numbers.filter(n=>counts[n]>0).length;return {id:i<3?'row-'+(i+1):i<6?'column-'+(i-2):'diagonal-'+(i-5),numbers:[...numbers],total,represented,status:represented===3?'full':represented===0?'empty':'partial'};});}
  function gridFor(layout,counts,system){return {system,layout:layout.map(r=>[...r]),cells:layout.flat().map(n=>({number:n,count:counts[n]})),axes:axesFor(layout,counts)}}
  function birthProfile(date,asOf){
    if(!date)return null;const b=isoParts(date),a=isoParts(asOf||currentISO()),age=ageAt(b,a);
    const lifePath=reduced(digitsum(b.day)+digitsum(b.month)+digitsum(b.year));lifePath.value=L.lifePath(b.day,b.month,b.year);lifePath.root=MASTERS.includes(lifePath.value)?digitsum(lifePath.value):lifePath.value;lifePath.isMaster=MASTERS.includes(lifePath.value);
    const birthday={...reduced(b.day),day:b.day},attitude=reduced(b.month+b.day,false);
    const cut=36-lifePath.root,values=[reduced(b.month),reduced(b.day),reduced(b.year)];
    const periodCycles=values.map((n,i)=>{let start=[0,cut,cut+27][i],end=[cut,cut+27,null][i];return {...n,index:i+1,source:['month','day','year'][i],startAge:start,endAgeExclusive:end,endAge:end===null?null:end-1,period:{startAge:start,endAge:end===null?null:end-1},isCurrent:age!==null&&age>=start&&(end===null||age<end)};});
    let digits=Array.from(String(b.year)+String(b.month)+String(b.day),Number),counts=Object.fromEntries(DIGITS.map(n=>[n,digits.filter(d=>d===n).length]));
    const birthGrid={digits:digits.filter(Boolean),zeros:digits.filter(n=>!n).length,digitCounts:counts,loShu:gridFor(LO_SHU,counts,'chinese-lo-shu-layout'),phillips:gridFor(PHILLIPS,counts,'david-phillips-birth-digit-grid')};
    birthGrid.phillips.planes=birthGrid.phillips.axes.slice(0,3).map((x,i)=>({...x,plane:['mental','emotional','practical'][i]}));
    const pc=P.calculatePinnaclesChallenges(b.day,b.month,b.year,lifePath.value);
    const py=reduced(b.day+b.month+digitsum(a.year),false),pm=reduced(py.value+a.month,[11,22]),pd=reduced(pm.value+a.day,[11,22]);
    const cycles={year:{...py,year:a.year},month:{...pm,calendarMonth:a.month,year:a.year,personalYear:py.value},day:{...pd,calendarDay:a.day,personalMonth:pm.value,year:a.year}};
    return {birthDate:b.iso,asOf:a.iso,age,lifePath,birthday,attitude,periodCycles,birthGrid,pinnacles:pc.pinnacles,challenges:pc.challenges,personalCycles:cycles,flags:{futureBirthDate:age===null}};
  }
  function normalizeLatin(value){
    if(typeof value!=='string')throw TypeError('اكتب الاسم بحروف واضحة.');
    const s=value.normalize('NFD').replace(/\p{M}/gu,'').toUpperCase().trim().replace(/[’‘]/g,"'");
    if(!s||!/^[A-Z\s'\-]+$/.test(s)||!/[A-Z]/.test(s))throw RangeError('اكتب تهجئة الاسم اللاتينية A–Z بدون أرقام أو حروف عربية.');
    const parts=s.split(/\s+/).map(part=>part.replace(/[^A-Z]/g,'')).filter(Boolean);
    return {spelling:s,parts};
  }
  function abjadProfile(name){
    if(typeof name!=='string'||!/[\p{Script=Arabic}]/u.test(name))return null;
    const chars=Array.from(name.normalize('NFKC').replace(/\p{M}|ـ/gu,''));
    let letters=[],ignored=[];
    for(const original of chars){const letter=AR_NORM[original]||original;if(Object.hasOwn(ABJAD_VALUES,letter))letters.push({original,letter,value:ABJAD_VALUES[letter]});else if(!/[\s\-’']/u.test(original))ignored.push(original);}
    return letters.length?{system:'eastern-abjad-al-jummal',total:letters.reduce((s,l)=>s+l.value,0),letters,ignored,normalization:CONVENTIONS.abjadNormalization}:null;
  }
  function namePartsFor(parts,explicit){
    if(explicit){
      const out={first:normalizeLatin(explicit.first).parts.join(''),middle:explicit.middle?normalizeLatin(explicit.middle).parts.join(''):'',last:explicit.last?normalizeLatin(explicit.last).parts.join(''):''};
      if(out.first+out.middle+out.last!==parts.join(''))throw RangeError('أجزاء الاسم اللاتيني لا تطابق التهجئة الكاملة.');
      return {...out,source:'explicit'};
    }
    return {first:parts[0],middle:parts.length>2?parts.slice(1,-1).join(''):'',last:parts.length>1?parts.at(-1):'',source:'inferred-space-delimited'};
  }
  function latinProfile(value,options={}){
    const {spelling,parts}=normalizeLatin(value),chars=parts.join('').split(''),selected=new Set(options.yVowels||[]);
    if([...selected].some(i=>!Number.isInteger(i)||chars[i]!=='Y'))throw RangeError('حدد مواضع Y التي تُنطق حرفًا متحركًا في الاسم.');
    let k=0;
    const letters=parts.flatMap((word,wi)=>[...word].map((letter,li)=>{const index=k++;return {letter,value:N.LATIN_VALUES[letter],index,wordIndex:wi,initial:li===0,isVowel:VOWELS.has(letter)||(letter==='Y'&&selected.has(index))}}));
    const summary=ls=>ls.length?{...reduced(ls.reduce((s,it)=>s+it.value,0)),letterCount:ls.length,status:'ok'}:{...invalidNumber(),letterCount:0,status:'no_matching_letters'};
    function grouped(ls){if(!ls.length)return invalidNumber();const groupTotals=parts.map((_,i)=>ls.filter(l=>l.wordIndex===i)).filter(ls=>ls.length).map(ls=>reduced(ls.reduce((s,l)=>s+l.value,0)));return {...reduced(groupTotals.reduce((s,g)=>s+g.value,0)),groupTotals};}
    const referenceGrouped={system:'decoz-reduce-each-written-name-before-summing',expression:grouped(letters),soulUrge:grouped(letters.filter(l=>l.isVowel)),personality:grouped(letters.filter(l=>!l.isVowel))};
    const frequency=Object.fromEntries(DIGITS.map(n=>[n,letters.filter(l=>l.value===n).length])),max=Math.max(...Object.values(frequency));
    const hiddenPassion=DIGITS.filter(n=>frequency[n]===max),karmicLessons=DIGITS.filter(n=>frequency[n]===0),initials=letters.filter(l=>l.initial);
    const transitParts=namePartsFor(parts,options.nameParts),firstLetters=letters.slice(0,transitParts.first.length);
    const specialLetters={cornerstone:firstLetters[0],capstone:firstLetters.at(-1),firstVowel:firstLetters.find(l=>l.isVowel)||null};
    const planes=Object.fromEntries(Object.entries(EXPRESSION_PLANES).map(([k,allowed])=>{const ls=letters.filter(l=>allowed.includes(l.letter));return [k,{...reduced(ls.reduce((sum,l)=>sum+l.value,0)),letters:ls,letterCount:ls.length}];}));
    const familyName=transitParts.last?summary(letters.slice(-transitParts.last.length)):null;
    return {system:'pythagorean-latin-aqeeq',spelling,parts,transitParts,letters,specialLetters,planes,familyName,firstNameTotal:firstLetters.reduce((sum,l)=>sum+l.value,0),expression:summary(letters),soulUrge:summary(letters.filter(l=>l.isVowel)),personality:summary(letters.filter(l=>!l.isVowel)),hiddenPassion,karmicLessons,balance:{...reduced(initials.reduce((s,l)=>s+l.value,0),false),initials},subconsciousSelf:9-karmicLessons.length,frequency,yVowels:[...selected],referenceGrouped};
  }
  function nameProfile(options={}){
    let {name,latinName,yVowels,nameParts}=options;if(typeof name!=='string'||!name.trim()){if(typeof latinName==='string'&&latinName.trim())name=latinName;else return null;}
    const original=name.trim(),isArabic=/\p{Script=Arabic}/u.test(original),isLatin=/[A-Za-z]/.test(original.normalize('NFD'));
    if(isArabic&&isLatin)throw RangeError('اكتب الاسم بالعربية أو باللاتينية كلٌّ في حقل مستقل.');
    if(/[\p{N}]/u.test(original))throw RangeError('الاسم لا يحتوي على أرقام.');
    let legacy=N.calculateNameNumbers(original,{language:isArabic?'arabic':'latin'});if(!legacy.diagnostics.supportedLetterCount)throw RangeError('أدخل اسمًا صالحًا.');
    let latin=latinName&&latinName.trim()?latinProfile(latinName,{yVowels,nameParts}):isLatin?latinProfile(original,{yVowels,nameParts}):null;
    return {original,legacy,latin,abjad:isArabic?abjadProfile(original):null,flags:{latinSpellingMissing:!latin,latinExplicit:!!(latinName&&latinName.trim()),multipleNameParts:!!latin&&latin.parts.length>1},legacySystem:isArabic?'aqeeq-arabic-cyclic-1-9-not-abjad':'aqeeq-latin-legacy'};
  }
  function bridge(a,b){return !a||!b||a.root==null||b.root==null?null:reduced(Math.abs(a.root-b.root),false)}
  function transitFor(word,age){
    if(!word||age===null)return null;
    const vals=Array.from(word,letter=>({letter,value:N.LATIN_VALUES[letter]})),span=vals.reduce((s,l)=>s+l.value,0);
    const offset=age%span,cycle=Math.floor(age/span);let start=0;
    for(let i=0;i<vals.length;i++){const item=vals[i],end=start+item.value;if(offset<end)return {...item,index:i,word,cycle,cycleLength:span,startAge:cycle*span+start,endAgeExclusive:cycle*span+end,endAge:cycle*span+end-1};start=end;}
    throw Error('Transit invariant');
  }
  function timingFor(birth,name){
    if(!birth)return null;const age=birth.age,latin=name&&name.latin,b=isoParts(birth.birthDate),a=isoParts(birth.asOf);
    const dates=age===null?null:datesForAge(b,age);
    if(!latin||age===null)return {age,dates,transits:null,essence:null,calendarYearEssence:[],status:age===null?'future_birth':'latin_name_required'};
    const {first,middle,last,source}=latin.transitParts;
    function row(n){const physical=transitFor(first,n),mental=transitFor(middle||last,n),spiritual=transitFor(last,n);const transits={physical,mental,spiritual};const essence=physical&&mental&&spiritual?reduced(physical.value+mental.value+spiritual.value):null;return {age:n,...datesForAge(b,n),transits,essence,mentalSpiritualShared:!middle&&!!last};}
    const now=row(age);
    let j=isoParts(String(a.year).padStart(4,'0')+'-01-01'),dec=isoParts(String(a.year).padStart(4,'0')+'-12-31'),begin=ageAt(b,j),end=ageAt(b,dec);
    const calendarYearEssence=[...new Set([begin,end].filter(n=>n!==null))].map(row);
    return {age,dates,transits:now.transits,essence:now.essence,calendarYearEssence,partSource:source,mentalSpiritualShared:now.mentalSpiritualShared,status:now.essence?'ok':'full_birth_name_required'};
  }
  function maturity(birth,name){return birth&&name&&name.expression&&name.expression.value!=null?reduced(birth.lifePath.value+name.expression.value):null;}
  function nameContrast(base,candidate,birth,purpose){
    if(!candidate)return null;
    const b=base&&base.latin,c=candidate.latin,keys=['expression','soulUrge','personality','balance'];
    function contrasts(oldProfile,newProfile,ks){return newProfile?ks.map(key=>{const old=oldProfile&&oldProfile[key],next=newProfile[key];return {key,birth:old||null,candidate:next,rootDifference:old&&old.root!=null&&next.root!=null?Math.abs(old.root-next.root):null,sameRoot:old&&old.root!=null&&next.root!=null?old.root===next.root:null,sameValue:old&&old.value!=null&&next.value!=null?old.value===next.value:null};}):[];}
    const fields=contrasts(b,c,keys),legacyComparable=!!(base&&base.legacySystem===candidate.legacySystem),legacyFields=legacyComparable?contrasts(base.legacy,candidate.legacy,['expression','soulUrge','personality']):[];
    return {purpose:purpose||null,fields,legacyFields,legacyComparable,pathExpressionBridge:birth&&c?bridge(birth.lifePath,c.expression):null,sharedPassions:b&&c?b.hiddenPassion.filter(n=>c.hiddenPassion.includes(n)):[],newlyRepresented:b&&c?b.karmicLessons.filter(n=>!c.karmicLessons.includes(n)):[],newlyMissing:b&&c?c.karmicLessons.filter(n=>!b.karmicLessons.includes(n)):[],abjadDifference:base&&base.abjad&&candidate.abjad?candidate.abjad.total-base.abjad.total:null,comparisonAvailable:!!(b&&c)||legacyComparable||!!(base&&base.abjad&&candidate.abjad),hypothetical:true};
  }
  function analyze(options={}){
    const birth=birthProfile(options.birthDate,options.asOf),names={
      birth:nameProfile({name:options.birthName,latinName:options.latinBirthName,yVowels:options.yVowels,nameParts:options.birthNameParts}),
      current:nameProfile({name:options.currentName,latinName:options.latinCurrentName,yVowels:options.currentYVowels,nameParts:options.currentNameParts}),
      alias:nameProfile({name:options.aliasName||options.alias,latinName:options.latinAliasName||options.latinAlias,yVowels:options.aliasYVowels,nameParts:options.aliasNameParts})
    };
    const original=names.birth&&names.birth.latin,legacy=names.birth&&names.birth.legacy;
    const bridges={lifePathExpression:birth&&original?bridge(birth.lifePath,original.expression):null,soulPersonality:original?bridge(original.soulUrge,original.personality):null};
    const maturities={original:maturity(birth,legacy),latinBirth:maturity(birth,original),current:maturity(birth,names.current&&names.current.latin),alias:maturity(birth,names.alias&&names.alias.latin),currentLegacy:maturity(birth,names.current&&names.current.legacy),aliasLegacy:maturity(birth,names.alias&&names.alias.legacy)};
    let karmicDebts=null;if(birth){const b=isoParts(birth.birthDate);karmicDebts=P.collectKarmicDebts(b.day,b.month,b.year,birth.lifePath.value,legacy);}
    const rationalThought=birth&&original?reduced(birth.birthday.day+original.firstNameTotal,false):null;
    const latinKarmicDebts=original?['expression','soulUrge','personality'].flatMap(field=>{return (original[field].compoundTotals||[]).filter(v=>[13,14,16,19].includes(v)).map(debt=>({field,debt}));}):[];
    return {version:VERSION,purpose:options.purpose||null,birth,names,bridges,maturity:maturities,karmicDebts,rationalThought,latinKarmicDebts,timing:timingFor(birth,names.birth),comparison:{current:nameContrast(names.birth,names.current,birth,options.purpose),alias:nameContrast(names.birth,names.alias,birth,options.purpose)},flags:{birthDateMissing:!birth,birthNameMissing:!names.birth,currentNameMissing:!names.current,aliasMissing:!names.alias,latinBirthNameMissing:!original},conventions:CONVENTIONS};
  }
  function compare(options={}){
    const base=analyze(options);
    if(!Array.isArray(options.candidates))throw TypeError('قائمة الأسماء المقترحة غير صالحة.');
    if(options.candidates.length>30)throw RangeError('اختر 30 اسمًا أو أقل للمقارنة.');
    const candidates=options.candidates.map(c=>{if(typeof c==='string')c={name:c};const profile=nameProfile(c);if(!profile)throw RangeError('أدخل اسمًا لكل اقتراح.');return {profile,contrast:nameContrast(base.names.birth,profile,base.birth,options.purpose)}});
    return {base,candidates,purpose:options.purpose||null,conventions:CONVENTIONS};
  }
  return Object.freeze({version:VERSION,CONVENTIONS,ABJAD_VALUES,birthProfile,nameProfile,latinProfile,abjadProfile,analyze,compare});
});
