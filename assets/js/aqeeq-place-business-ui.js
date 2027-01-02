/* Native route UI: no personal data in links, storage or requests. */
(function(){
'use strict';
const $=id=>document.getElementById(id),form=$('pb-form'),result=$('ni-result'),chart=$('pb-chart'),acc=$('ni-accordions'),E=window.AqeeqPlaceBusiness,T=window.AqeeqPlaceBusinessTexts;
if(!form||!result||!E||!T)return;
const main=document.getElementById('aq-num-main'),profile=document.getElementById('pb-profile-facts');
const mode=form.dataset.mode,field=id=>$(id)?.value.trim()||'',h=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const metric=(id,label,n,desc)=>n?'<a class="aq-num-metric pb-number" href="#'+id+'" data-pb-target="'+id+'"><b>'+h(n.value)+'</b><span>'+h(label)+'</span><small>'+h(desc)+'</small></a>':'';
const numLabel=n=>n.isMaster?n.value+'/'+n.root:String(n.value);
const calculation=n=>'<p class="aq-num-equation" dir="ltr">'+h(n.steps.join(' → '))+'</p><p>الناتج المعروض: <b>'+h(numLabel(n))+'</b>. الجذر الرقمي المستخدم في المقارنة: <b>'+h(n.root)+'</b>.</p>';
const nameCalculation=p=>'<p>التهجئة المحسوبة: <bdi>'+h(p.spelling)+'</bdi>.</p><p class="aq-num-equation" dir="ltr">'+h(p.letters.map(l=>l.letter+'('+l.value+')').join(' + '))+'</p>'+calculation(p.expression);
function reading(n,context){
 const t=T[context][n.root],master=T.master[n.value];
 return '<h3>'+h(t[0])+'</h3><p>'+h(t[1])+'</p><h3>'+(context==='place'?'فكرة عملية للمكان':'فكرة عملية للعلامة')+'</h3><p>'+h(t[2])+'</p>'+(n.isMaster&&master?'<h3>'+h(master[0])+'</h3><p>'+h(master[1])+'</p>':'');
}
function facts(rows){profile.innerHTML=rows.filter(x=>x[1]!=null&&x[1]!=='').map(([label,value])=>'<div><dt>'+h(label)+'</dt><dd><bdi>'+h(value)+'</bdi></dd></div>').join('')}
function detail(id,title,body){
 const num=title.match(/· (\d+(?:\/\d+)?)$/);const icon=num?h(num[1]):'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="12" r="6"/><circle cx="15" cy="12" r="6"/></svg>';
 return '<details class="aqm-acc-item" id="'+id+'"><summary class="aqm-acc-header"><span class="aqm-acc-icon" aria-hidden="true">'+icon+'</span><span class="aqm-acc-title-group"><span class="aqm-acc-title">'+h(title)+'</span></span><span class="aqm-inline-details" aria-hidden="true"><span class="aqm-inline-details-text"><span class="aq-num-open-text">عرض التفاصيل</span><span class="aq-num-close-text">إغلاق التفاصيل</span></span><span class="aqm-inline-arrow"></span></span></summary><div class="aqm-acc-body">'+body+'<div class="aq-num-acc-actions pb-actions"><button type="button" class="aqm-inline-close ni-close">إغلاق التفاصيل</button></div></div></details>';
}
function dateInfo(p,label,context){
 const t=T[context][p.number.root],master=T.master[p.number.value];
 return '<p>'+h(label)+': <bdi>'+h(p.date)+'</bdi>. نجمع أرقام التاريخ كاملة ونختزل وفق قاعدة مسار الحياة المعتمدة في الموقع.</p>'+calculation(p.number)+'<h3>المعنى العددي المستعمل في هذه المقارنة</h3><p>'+h(t[0])+(master?' · '+h(master[0]):'')+'.</p>';
}
function compare(c,label,left,right){
 if(!c)return '';
 const a=T[mode][c.leftRoot][0],b=T[mode][c.rightRoot][0];
 return '<h3>'+h(label)+'</h3><p>'+h(left)+' '+h(c.left)+' (الجذر '+h(c.leftRoot)+') · '+h(right)+' '+h(c.right)+' (الجذر '+h(c.right)+')</p><p>الفرق الحسابي بين الجذرين: <b>'+h(c.rootDifference)+'</b>. '+(c.sameRoot?'يتساوى الجذران، فيشتركان في عنوان التأمل «'+h(a)+'».':'يختلف الجذران: «'+h(a)+'» و«'+h(b)+'».')+' لا تعني المساواة نجاح العلاقة ولا يعني الاختلاف ضعفها. فكّر في الاحتياجات الفعلية، وما يمكنك ترتيبه عمليًا لجعل '+(mode==='place'?'المكان ملائمًا':'العمل أكثر وضوحًا')+'.</p>';
}
function renderPlace(p){
  facts([['رقم العقار',p.house.digits],['رقم الوحدة',p.unit?.digits],['اسم الشارع',p.street?.spelling],['رقم المكان',numLabel(p.address)],['تاريخ ميلاد الساكن',p.occupant?.date]]);
 chart.innerHTML='<h3 class="aq-num-chart-heading">الأرقام المكملة لقراءة المكان</h3><div class="aq-num-metrics">'+metric('pb-address','رقم المكان',p.address,'رقم العقار والوحدة')+metric('pb-street-detail','رقم اسم الشارع',p.street?.expression,'تهجئة لاتينية مستقلة')+metric('pb-person','مسار حياة الساكن',p.occupant?.number,'مقارنة اختيارية')+'</div>';
 let body='<p>رقم المكان يختزل مجموع أرقام العقار والوحدة المدخلة معًا إلى 1–9. إنه قراءة عددية للمكان لا مسار حياة مستقل، ولا يشمل اسم الشارع أو الرمز البريدي أو المدينة.</p><p>العقار: <bdi>'+h(p.house.digits)+'</bdi> (المجموع '+p.house.total+')'+(p.unit?'؛ الوحدة: <bdi>'+h(p.unit.digits)+'</bdi> (المجموع '+p.unit.total+')':'')+'.</p>'+calculation(p.address)+reading(p.address,'place');
 acc.innerHTML=detail('pb-address','رقم المكان · '+h(p.address.value),body);
 if(p.street)acc.innerHTML+=detail('pb-street-detail','بصمة اسم الشارع · '+h(numLabel(p.street.expression)),'<p>نجمع حروف اسم الشارع وفق جدول فيثاغورس اللاتيني المستعمل في الموقع. هذا مؤشر منفصل عن رقم المكان، ولا نضيفه إلى رقم العقار.</p>'+nameCalculation(p.street)+reading(p.street.expression,'place'));
 if(p.occupant)acc.innerHTML+=detail('pb-person','توافق المكان والساكن',dateInfo(p.occupant,'تاريخ ميلاد الساكن','place')+compare(p.comparison,'مقارنة الجذور','رقم المكان','مسار الحياة'));
}
function renderBusiness(p){
 facts([['الاسم التجاري',p.brand.spelling],['رقم الاسم التجاري',numLabel(p.number)],['تاريخ التأسيس',p.founding?.date],['تاريخ ميلاد المؤسس',p.founder?.date]]);
 chart.innerHTML='<h3 class="aq-num-chart-heading">الأرقام المكملة لقراءة العمل</h3><div class="aq-num-metrics">'+metric('pb-brand-detail','رقم الاسم التجاري',p.number,'جميع حروف الاسم')+metric('pb-founding-detail','رقم التأسيس',p.founding?.number,'اختياري · تاريخ البداية')+metric('pb-founder-detail','مسار المؤسس',p.founder?.number,'مقارنة اختيارية')+'</div>';
 acc.innerHTML=detail('pb-brand-detail','رقم الاسم التجاري · '+h(numLabel(p.number)),'<p>رقم الاسم التجاري هو مجموع قيم جميع حروف العلامة كما تُكتب باللاتينية. وهو تأمل في الانطباع المقصود من الاسم وطريقة تقديم الخدمة، وليس رقم روح أو شخصية لمؤسسة.</p>'+nameCalculation(p.brand)+reading(p.number,'business'));
 if(p.founding)acc.innerHTML+=detail('pb-founding-detail','رقم تاريخ التأسيس · '+h(numLabel(p.founding.number)),'<p>تاريخ البداية الذي اخترته له قراءة عددية مستقلة عن الاسم. لا نطلق عليه مسار حياة لشخص ولا نستعمله للتنبؤ بعمر المشروع.</p>'+dateInfo(p.founding,'تاريخ البداية','business')+compare(p.companyDateComparison,'الاسم التجاري وتاريخ التأسيس','الاسم التجاري','التأسيس'));
 if(p.founder)acc.innerHTML+=detail('pb-founder-detail','توافق الاسم التجاري ومسار المؤسس',dateInfo(p.founder,'تاريخ ميلاد المؤسس','business')+compare(p.founderComparison,'العلامة والمؤسس','الاسم التجاري','المسار الشخصي')+compare(p.founderDateComparison,'التأسيس والمؤسس','التأسيس','المسار الشخصي'));
}
function showError(msg){const e=$('pb-error');e.hidden=!msg;e.textContent=msg||'';if(msg)e.focus()}
function openDetail(id){const d=$(id);if(!d)return;d.open=true;d.querySelector('summary').focus({preventScroll:true});d.scrollIntoView({block:'start',behavior:'smooth'});}
const d=new Date(),today=[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
form.querySelectorAll('input[type=date]').forEach(n=>n.max=today);
form.addEventListener('submit',e=>{
 e.preventDefault();showError('');
 try{
  if(mode==='place') renderPlace(E.place({house:field('pb-house'),unit:field('pb-unit'),street:field('pb-street'),occupantDate:field('pb-occupant-date')}));
  else renderBusiness(E.business({brand:field('pb-brand'),foundingDate:field('pb-founding-date'),founderDate:field('pb-founder-date')}));
  [...acc.querySelectorAll('details')].forEach((d,i,all)=>{
    if(i===0)d.open=true;
    if(i+1<all.length){let next=document.createElement('button');next.type='button';next.className='aq-num-next pb-next';next.textContent='التالي: '+all[i+1].querySelector('.aqm-acc-title').textContent;next.dataset.pbTarget=all[i+1].id;d.querySelector('.pb-actions').append(next)}
  });
  result.hidden=false;form.hidden=true;main.dataset.result='true';$('pb-result-title').focus({preventScroll:true});result.scrollIntoView({block:'start',behavior:'smooth'});
 }catch(err){showError(err.message)}
});
result.addEventListener('click',e=>{
 const target=e.target.closest('[data-pb-target]');
 if(target){e.preventDefault();openDetail(target.dataset.pbTarget);return}
 const close=e.target.closest('.ni-close');
 if(close){let d=close.closest('details');d.open=false;d.querySelector('summary').focus({preventScroll:true});d.scrollIntoView({block:'start',behavior:'smooth'})}
});
$('pb-edit').addEventListener('click',()=>{result.hidden=true;form.hidden=false;delete main.dataset.result;showError('');form.scrollIntoView({block:'start'});form.querySelector('input').focus({preventScroll:true})});
$('pb-new').addEventListener('click',()=>{form.reset();result.hidden=true;chart.replaceChildren();acc.replaceChildren();profile.replaceChildren();form.hidden=false;delete main.dataset.result;showError('');form.scrollIntoView({block:'start'});form.querySelector('input').focus({preventScroll:true})});
})();

