/* Native visual components for the separate numerology calculators.
 * Search/bell/drawer continue to be managed by public-forecast-header.js.
 * Date controls reuse the native segmented layout; input remains authoritative. */
(function(){
'use strict';
const app=document.querySelector('body.aq-num-native');if(!app)return;
const railSearch=document.querySelector('.aq-strip-search');
document.querySelector('[data-aq-num-search]')?.addEventListener('click',()=>railSearch?.click());
const discover=document.querySelector('.aq-num-discover');
document.addEventListener('click',e=>{if(discover&&!discover.contains(e.target))discover.open=false;});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&discover?.open){discover.open=false;discover.querySelector('summary')?.focus();}});
const months=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
function mountDate(input){
 if(input.dataset.aqNumDateMounted)return;input.dataset.aqNumDateMounted='true';
 const row=document.createElement('div');row.className='aq-num-date-row';row.dir='rtl';const day=document.createElement('select'),month=document.createElement('select'),year=document.createElement('select');
 const placeholder=(s,title)=>{s.setAttribute('aria-label',title);s.append(new Option(title,''))};
 placeholder(day,'اليوم');placeholder(month,'الشهر');placeholder(year,'السنة');for(let i=1;i<=31;i++)day.append(new Option(String(i),String(i)));months.forEach((name,i)=>month.append(new Option(name,String(i+1))));
 const max=Number((input.max||String(new Date().getFullYear())).slice(0,4)),min=Number((input.min||'1900').slice(0,4));for(let y=max;y>=min;y--)year.append(new Option(String(y),String(y)));
 row.append(day,month,year);input.after(row);input.classList.add('aq-num-date-source');input.hidden=true;
 const read=()=>{let [y,m,d]=input.value.split('-');year.value=y||'';month.value=m?String(+m):'';day.value=d?String(+d):'';};
 const update=()=>{if(!year.value&&!month.value&&!day.value){input.value='';delete input.dataset.incompleteDate;return}
  if(!year.value||!month.value||!day.value){input.value='';input.dataset.incompleteDate='1';return}
  const value=year.value+'-'+month.value.padStart(2,'0')+'-'+day.value.padStart(2,'0');input.value=value;
  if(input.value!==value||!input.checkValidity()){input.dataset.incompleteDate='1';return}
  delete input.dataset.incompleteDate;input.dispatchEvent(new Event('change',{bubbles:true}));
 };
 row.addEventListener('change',update);input.addEventListener('change',read);
 input.form?.addEventListener('reset',()=>setTimeout(()=>{delete input.dataset.incompleteDate;read()},0));
 read();
}
document.querySelectorAll('form.aq-num-form input[type=date][data-aq-num-date]').forEach(mountDate);
document.querySelectorAll('form.aq-num-form').forEach(form=>form.addEventListener('submit',e=>{
 const bad=form.querySelector('input[data-incomplete-date="1"]');
 if(bad){e.preventDefault();e.stopImmediatePropagation();const err=form.querySelector('[role=alert]');if(err){err.textContent='أكمل اليوم والشهر والسنة أو اترك التاريخ دون اختيار.';err.hidden=false;}bad.nextElementSibling?.querySelector('select')?.focus();}
},true));
})();

