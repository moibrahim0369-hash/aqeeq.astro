/* Life Path reading keys from native, already-calculated output. No math is
   reimplemented here; both public and private reading views use this plan. */
(function(root){
  'use strict';
  const q=(n,s)=>n?.querySelector(s),qa=(n,s)=>n?[...n.querySelectorAll(s)]:[];
  const text=n=>String(n?.textContent||'').replace(/\s+/g,' ').trim();
  const norm=s=>String(s??'').replace(/[٠-٩]/g,x=>'٠١٢٣٤٥٦٧٨٩'.indexOf(x)).replace(/[۰-۹]/g,x=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(x));
  const num=s=>{const m=norm(s).match(/\d+/);return m?Number(m[0]):null};
  const nums=new Set([1,2,3,4,5,6,7,8,9,11,22,33]);
  const base=n=>({11:2,22:4,33:6}[n]||n);
  const IND=[
    [/شفرة الروح|الجوهر والرسالة|الجوهر والمركز/,'core','الجوهر والهوية الداخلية'],
    [/طاقة النور|نقاط القوة/,'light','طاقة النور ونقاط القوة'],
    [/المراية|المرآة|القناع/,'mirror','المرآة المزدوجة والصورة الخفية'],
    [/البلوكات|التعطيل|فخ الظل/,'blockers','جذور التعطيل والظل'],
    [/الشفرة العاطفية|الحب والزواج|العلاقات العاطفية/,'love','الحب والزواج والانجذاب'],
    [/مغناطيس المال|الوفرة والمهنة|المال والعمل/,'money','المال والوفرة والعمل'],
    [/جرح الطفولة|الدين الكارم|البرمجة الأسرية/,'childhood','الطفولة والأسرة والدروس الكرمية'],
    [/البصمة الجسدية|الجسد والطاقة/,'body','الجسد والطاقة والجاذبية'],
    [/جدول المقارنة|الاتزان والظل/,'comparison','المقارنة بين النور والظل'],
    [/روشتة|التشافي|خطوات عملية/,'practice','خطوات عملية لاستعادة التوازن'],
    [/خريطة التحول/,'transformation','خريطة التحول والنمو']
  ];
  const IND_SPECIAL={
    't:name':['name','بصمة الاسم'], 't:extra':['extra','الأرقام المكملة والتوقعات الشخصية'],
    't:stages':['stages','مراحل العمر الأربع'], 't:peaks':['pinnacle','القمم الأربع'],
    't:chal':['challenge','التحديات الأربعة'], 'q':['reflection','أسئلة للتأمل']
  };
  const MODES={romantic:'love',love:'love',family:'family',business:'business'};
  const CT={attraction:['الانجذاب الأول وبداية العلاقة','أسباب التقارب داخل الأسرة','ما يخلق الانسجام المهني'],core:['الجسر الأساسي','الجسر الأساسي','الجسر الأساسي'],daily:['إيقاع الحياة اليومية','إيقاع الحياة الأسرية','إيقاع التعاون اليومي'],dynamics:['الحب والاحتياجات المتبادلة','الاحتياجات والتواصل الأسري','أسلوب العمل وتوزيع المسؤوليات'],clash:['نقاط الصدام الخفية','نقاط الصدام الأسري','نقاط الصدام المهني'],fix:['كيف تبنيان علاقة صحية؟','كيف تُحسّنان التواصل الأسري؟','كيف تنجح الشراكة؟'],master:['رسالة الأرقام الرئيسية','رسالة الأرقام الرئيسية','رسالة الأرقام الرئيسية'],karmic:['الدروس الكرمية المتكررة','الدروس الأسرية المتكررة','الدروس المهنية المتكررة']};
  const modeIdx={love:0,family:1,business:2};
  const rowValues=(out,kind)=>qa(q(q(out,'#lpj-pc'),kind==='challenge'?'.lpj-card.ch':'.lpj-card:not(.ch)'),'.lpj-row').map((r,i)=>({i:Number(r.getAttribute('data-i')??i),value:num(text(q(r,'.v'))),period:text(q(r,'.tx > span')),status:r.getAttribute('data-status')})).filter(r=>r.value!==null);
  function record(key,label,value){return {key,label,value}}
  function add(rows,key,label,value,valid=nums){if(value!==null&&value!==undefined&&(!valid||valid.has(value)))rows.push(record(key,label,value))}
  function birth(out){
    const doc=out.ownerDocument,source=q(doc,'#lp-date'),g=source?.parentElement;
    const d=num(q(g,'.aq-ds-d,.aq-dsx-d')?.value),m=num(q(g,'.aq-ds-m,.aq-dsx-m')?.value),y=num(q(g,'.aq-ds-y,.aq-dsx-y')?.value);
    if(d&&m&&y)return {d,m,y};
    const iso=norm(source?.value).match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
    return iso?{d:+iso[3],m:+iso[2],y:+iso[1]}:null;
  }
  function nameCalc(out){const n=q(out.ownerDocument,'#lp-name')?.value?.trim();if(!n||!root.AqeqNameEngine?.calculateNameNumbers)return null;try{return root.AqeqNameEngine.calculateNameNumbers(n)}catch{return null}}
  function individual(out,item){
    const k=item.getAttribute('data-aq-life-key'),head=q(item,'.aqm-acc-title'),native=item.getAttribute('data-aq-life-native-title')||text(head);
    const info=IND_SPECIAL[k]||IND.find(([re])=>re.test(native))?.slice(1);
    if(!info)return null;
    const [section,title]=info,number=num(text(q(out,'.numbadge'))),records=[],notices=[];
    if(section==='name'){
      const groups=qa(out,'.aqeq-name-group');for(const g of groups){const t=text(q(g,'h4')),v=num(text(q(g,'.aqeq-name-number')));const key=/رغبة/.test(t)?'name_soul_urge':/الشخصية/.test(t)?'name_personality':/التعبير|القدر/.test(t)?'name_expression':null;if(key)add(records,'individual/'+key+'/'+v,t,v)}
      if(!records.length){for(const g of qa(out,'.lpt-fpi')){const t=text(q(g,'small')),v=num(text(q(g,'b')));const key=/رغبة/.test(t)?'name_soul_urge':/الشخصية/.test(t)?'name_personality':/التعبير|القدر/.test(t)?'name_expression':null;if(key)add(records,'individual/'+key+'/'+v,t,v)}}
      if(!records.length){const n=nameCalc(out);if(n)for(const [k,label,v] of [['name_soul_urge','رغبة الروح',n.soulUrge?.value],['name_personality','الشخصية الظاهرة',n.personality?.value],['name_expression','التعبير والقدر',n.expression?.value]])add(records,'individual/'+k+'/'+v,label,v)}
      if(!records.length)notices.push('أضف اسمك في بيانات الميلاد لعرض بصمة الاسم.');
    }else if(section==='extra'){
      const fields=[['.aqeq-personal-year:not(.aqeq-personal-month):not(.aqeq-personal-day)','personal_year','السنة الشخصية'],['.aqeq-personal-month','personal_month','الشهر الشخصي'],['.aqeq-personal-day','personal_day','اليوم الشخصي'],['.aqeq-extra-birthday','birthday','رقم يوم الميلاد'],['.aqeq-extra-maturity','maturity','رقم النضج']];
      for(const [sel,key,label] of fields){const el=q(out,sel),v=num(text(q(el,'.aqeq-extra-number'))),period=text(q(el,'.aqeq-extra-eyebrow'));if(v!==null)add(records,'individual/'+key+'/'+v,label+(period?' · '+period:''),v)}
      // Name is optional. The native time-number APIs can already calculate
      // day/month/year and birthday without it; maturity needs expression.
      const dob=birth(out),native=root.AqeqNameReadings,now=new Date();
      if(dob&&native){try{const {d,m}=dob,y=now.getFullYear(),periods=[['personal_year','السنة الشخصية · '+y,native.calculatePersonalYear(d,m,y)?.value],['personal_month','الشهر الشخصي · '+(now.getMonth()+1)+' / '+y,native.calculatePersonalMonth(d,m,y,now)?.value],['personal_day','اليوم الشخصي · '+now.getDate()+'/'+(now.getMonth()+1),native.calculatePersonalDay(d,m,y,now)?.value],['birthday','رقم يوم الميلاد',native.calculateBirthdayNumber(d)?.value]],nc=nameCalc(out);if(nc?.expression?.value!=null&&number!==null)periods.push(['maturity','رقم النضج',native.calculateMaturityNumber(number,nc.expression.value)?.value]);for(const [k,label,v] of periods)if(!records.some(x=>x.key.startsWith('individual/'+k+'/')))add(records,'individual/'+k+'/'+v,label,v);}catch{} }
      if(!records.some(x=>x.key.startsWith('individual/maturity/')))notices.push('إضافة الاسم تتيح حساب رقم النضج أيضًا.');
      if(!records.length)notices.push('تظهر الأرقام المكملة عند اكتمال حسابها من بياناتك.');
    }else if(section==='stages'||section==='pinnacle'||section==='challenge'){
      const p=rowValues(out,'pinnacle'),c=rowValues(out,'challenge');
      for(let i=0;i<4;i++){
        for(const [kind,list,label] of [['pinnacle',p,'القمة'],['challenge',c,'التحدي']]){if(section!=='stages'&&section!==kind)continue;const r=list.find(x=>x.i===i);if(!r)continue;const name=section==='stages'?'المرحلة '+(i+1)+' · '+label:label+' '+(i+1);add(records,'individual/'+kind+'/'+r.value,name+(r.period?' · '+r.period:'')+(r.status==='current'?' · مرحلتك الحالية':''),r.value,kind==='challenge'?new Set([0,1,2,3,4,5,6,7,8]):nums)}
      }
    }else{
      add(records,'individual/'+section+'/'+number,title,number);
      if(section==='childhood'){const dob=birth(out),native=root.AqeqPinnaclesChallenges;try{if(dob&&native?.collectKarmicDebts&&number!==null){const debts=native.collectKarmicDebts(dob.d,dob.m,dob.y,number,nameCalc(out));for(const r of debts?.items||[]){const v=r.debt;if(!records.some(x=>x.key==='individual/karmic_debt/'+v))add(records,'individual/karmic_debt/'+v,'الدرس الكرمي '+v,v,new Set([13,14,16,19]));}}}catch{}}
      // Existing reflection is tied to a phase. Use its native active stage
      // as a second reading, not the life number as a surrogate for a peak.
      if(section==='reflection'){const peak=rowValues(out,'pinnacle').find(r=>r.status==='current');if(peak)add(records,'individual/pinnacle/'+peak.value,'موضوع مرحلتك الحالية · '+peak.period,peak.value);}
    }
    return {section,title,records,notices,version:"life-path-editorial-v1"};
  }
  function compat(out,item){
    const i=Number(item.getAttribute('data-aq-life-key')),src=qa(out,'.cpt-src')[i],section=src?.dataset?.id;
    if(!section)return null;
    const mode=MODES[out.dataset.rel]||MODES[q(out.closest('section.sec')||out.ownerDocument,'#syn-type')?.value]||MODES[q(out.ownerDocument,'#syn-type')?.value]||'love';
    const p1=num(out.dataset.p1),p2=num(out.dataset.p2),c=num(out.dataset.core),d=num(out.dataset.daily),composite=num(out.dataset.comp);
    if(!nums.has(p1)||!nums.has(p2))return null;
    const a=out.dataset.na||'الطرف الأول',b=out.dataset.nb||'الطرف الثاني',same=p1===p2,combined=same?a+' و'+b:null;
    const stem='compat/'+mode+'/',records=[],notices=[],title=CT[section]?.[modeIdx[mode]]||(section==='personA'?'قراءة '+a:section==='personB'?'قراءة '+b:section==='person'?'قراءة '+(combined||a+' و'+b):src.dataset.title||'قراءة التوافق');
    const role=(number,label,topic)=>add(records,stem+'roles/'+number+'/'+topic,label,number);
    const roles=topic=>{role(p1,combined||a,topic);if(!same)role(p2,b,topic)};
    const bridges=new Set([0,1,2,3,4,5,6,7,8]);
    if(section==='attraction'){const pair=[base(p1),base(p2)].sort((x,y)=>x-y).join('_');records.push(record(stem+'pairs/'+pair,'ما يحدث بينكما',pair.replace('_',' · ')));roles('attraction')}
    if(section==='core'){
      if(!qa(out,'.cpt-src').some(x=>x.dataset?.id==='attraction')){const pair=[base(p1),base(p2)].sort((x,y)=>x-y).join('_');records.push(record(stem+'pairs/'+pair,'الصورة المشتركة بينكما',pair.replace('_',' · ')));roles('attraction');}
      add(records,stem+'core/'+c,title,c,bridges);
    }
    if(section==='daily')add(records,stem+'daily/'+d,title,d,bridges);
    if(section==='dynamics'){add(records,stem+'composite/'+composite,'الإيقاع المشترك',composite,new Set([1,2,3,4,5,6,7,8,9]));roles('dynamics')}
    if(section==='personA')role(p1,a,'person');
    if(section==='personB')role(p2,b,'person');
    if(section==='person')roles('person');
    if(section==='clash')roles('clash');
    if(section==='fix')roles('fix');
    if(section==='master'){
      for(const [v,label] of [[p1,combined||a],[p2,b]])if([11,22,33].includes(v)&&(!same||!records.length))add(records,stem+'master/person/'+v,label,v);
      if(q(out,'.syn-master-badge'))add(records,stem+'master/composite/11','المسار المشترك',11);
    }
    if(section==='karmic'){
      // The engine emits exact native sections with an explicit birth-day
      // heading. Read them rather than inferring a debt from the life path.
      for(const h of qa(src,'h4')){const m=norm(text(h)).match(/يوم\s*(13|14|16|19)(?!\d)/);if(m){const v=Number(m[1]);records.push(record(stem+'karmic/'+v,text(h),v));}}
    }
    return {section,title,records,notices,version:"life-path-editorial-v1"};
  }
  function collect(out,item){if(!out||!item)return null;return out.id==='lpresult'?individual(out,item):out.id==='syn-result'?compat(out,item):null;}
  const api=Object.freeze({collect,IND,IND_SPECIAL,base,num,nums,modeIdx});if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.AqLifeEditorialPlan=api;
})(typeof globalThis==='undefined'?this:globalThis);
