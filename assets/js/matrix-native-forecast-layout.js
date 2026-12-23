/* Matrix forecast presentation only: preserve native period/day calculation handlers. */
(()=>{
 'use strict';
 const host=document.getElementById('mresult');if(!host)return;
 const periods=[['year','السنة الشخصية'],['month','الشهر الحالي'],['week','الأسبوع الحالي'],['day','اليوم']];
 function prepare(){
  const section=host.querySelector('#aqm-forecast');if(!section||section.dataset.aqForecastLayout)return;
  const grid=section.querySelector('.aqm-fc-grid');
  if(!grid)return;
  const cards=periods.map(([key,label])=>({card:grid.querySelector('.aqm-fc-c-'+key),label}));
  if(cards.some(({card})=>!card))return;
  section.dataset.aqForecastLayout='true';
  for(const {card,label} of cards){
   const btn=card.querySelector('.aqm-fc-read'),date=card.querySelector('.aqm-fc-head small'),name=card.querySelector('.aqm-fc-head h4');
   if(btn){
    btn.textContent='عرض التفاصيل';
    btn.setAttribute('aria-label','عرض تفاصيل '+label+(name?' · '+name.textContent.trim():'')+(date?' · '+date.textContent.trim():''));
   }
  }
  for(const button of section.querySelectorAll('.aqm-fc-month .aqm-fc-open')){
   const action=document.createElement('span');action.className='aqm-fc-action';action.textContent='عرض التفاصيل';action.setAttribute('aria-hidden','true');button.append(action);
   if(button.closest('.aqm-fc-month.is-now')){
    button.setAttribute('aria-current','date');
    const mark=document.createElement('span');mark.className='aqm-fc-current';mark.textContent='الشهر الحالي';button.querySelector('.aqm-fc-mname')?.append(mark);
   }
  }
 }
 new MutationObserver(prepare).observe(host,{childList:true});
 prepare();
})();
