(() => {
  const page=document.querySelector('#matrix[data-matrix-natal]');
  const form=page?.querySelector('#mform');
  if(!form)return;
  const yearDigits='٠١٢٣٤٥٦٧٨٩';
  function westernDigits(){
    for(const option of form.querySelectorAll('.aq-ds :is(.aq-ds-d,.aq-ds-y) option')){
      const old=option.textContent, next=old.replace(/[٠-٩]/g,d=>String(yearDigits.indexOf(d)));
      if(next!==old)option.textContent=next;
    }
  }
  const ready=()=>form.querySelector('.aq-ds .aq-ds-y option:nth-child(2)');
  if(ready())westernDigits();
  else{
    const observer=new MutationObserver(()=>{
      if(!ready())return;
      observer.disconnect();
      westernDigits();
    });
    observer.observe(form,{childList:true,subtree:true});
  }
  // The legacy edit action focuses the off-screen date field and competes with the scroll.
  document.addEventListener('click',e=>{
    if(!e.target.closest?.('#matrix[data-matrix-natal] :is(#aqm-btn-edit,.btn-edit-matrix)'))return;
    e.preventDefault();
    e.stopPropagation();
    const result=page.querySelector('#mresult'), intro=page.querySelector('.mxp-head');
    if(!result||!intro)return;
    result.hidden=true;result.style.display='none';
    form.hidden=false;form.style.display='';
    intro.hidden=false;intro.style.display='';
    const title=intro.querySelector('#mx-form-title');
    if(title){title.tabIndex=-1;title.focus({preventScroll:true});}
    if(page.scrollHeight>page.clientHeight+4)page.scrollTo({top:0,behavior:'instant'});
    else page.scrollIntoView({block:'start',behavior:'instant'});
  },true);
})();
