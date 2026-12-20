(() => {
 'use strict';
 const block=document.querySelector('[data-taurus-pairs]');
 if(!block&&document.getElementById('taurus-compatibility')){
  function redirectPair(){
   if(/^#taurus-with-(?:aries|taurus|gemini|cancer|leo|virgo|libra|scorpio|sagittarius|capricorn|aquarius|pisces)$/.test(location.hash)){
    location.replace('/signs/taurus/'+location.hash);
   }
  }
  addEventListener('hashchange',redirectPair);redirectPair();
 }
 if(!block||typeof HTMLDialogElement==='undefined'||typeof HTMLDialogElement.prototype.showModal!=='function')return;
 const dialog=document.createElement('dialog');
 dialog.className='aq-fw-sheet aq-tcp-dialog';
 dialog.setAttribute('aria-labelledby','aq-tcp-dialog-title');
 dialog.innerHTML='<header><div><p>عقيق أسترو · قراءة توافق عامة</p><h2 id="aq-tcp-dialog-title"></h2></div><button type="button" aria-label="إغلاق نافذة التوافق">×</button></header><div class="aq-fw-sheet-content" tabindex="0"></div><footer><button type="button">إغلاق</button></footer>';
 document.body.append(dialog);
 let origin;
 function open(row){
  if(!row||!block.contains(row)||dialog.open)return;
  origin=row.querySelector('summary');
  const body=row.querySelector('.aq-tcp-copy');
  dialog.querySelector('h2').textContent=origin.querySelector('strong').textContent;
  const content=dialog.querySelector('.aq-fw-sheet-content');
  content.replaceChildren(...[...body.childNodes].map(el=>el.cloneNode(true)));
  dialog.showModal();content.scrollTop=0;dialog.querySelector('header button').focus({preventScroll:true});
 }
 for(const row of block.querySelectorAll('.aq-tcp-pair')){
  const summary=row.querySelector('summary');
  summary.setAttribute('aria-haspopup','dialog');
  summary.addEventListener('click',e=>{if(e.defaultPrevented||e.button!==0)return;e.preventDefault();open(row);});
 }
 dialog.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>dialog.close()));
 dialog.addEventListener('close',()=>origin?.focus({preventScroll:true}));
 dialog.addEventListener('click',e=>{
  if(e.target!==dialog)return;
  const r=dialog.getBoundingClientRect();
  if(e.clientY<r.top||e.clientY>r.bottom||e.clientX<r.left||e.clientX>r.right)dialog.close();
 });
 function direct(){
  const row=document.getElementById(location.hash.slice(1));
  if(row?.matches('.aq-tcp-pair')&&block.contains(row))requestAnimationFrame(()=>open(row));
 }
 addEventListener('hashchange',direct);direct();
})();
