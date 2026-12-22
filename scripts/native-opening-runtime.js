(function(){
  'use strict';
  if(window.__aqEarlyOpening)return;
  var slug=location.pathname.replace(/\/index\.html$/,'/').replace(/^\/|\/$/g,'');
  var data=window.__aqNativeOpenings&&window.__aqNativeOpenings[slug];
  if(!data)return;
  // Query-controlled Vedic variants must still be handled by the actual router.
  if(new URLSearchParams(location.search).has('vedic'))return;
  function el(tag,cls,text){var n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n;}
  var observer=new MutationObserver(mount);
  function mount(){
    if(window.__aqEarlyOpening){observer.disconnect();return;}
    var section=document.getElementById(data.target),form=document.getElementById(data.form);
    var host=section&&section.querySelector(data.selector);
    if(!form||!host||!host.querySelector('h1,h2')||!host.querySelector('h1,h2').textContent.trim())return;
    if(data.form==='eam-form'&&!document.getElementById('eam-b-name')){
      var date=document.getElementById('eam-b-date'),anchor=date&&date.closest('.field');
      if(!anchor)return;
      var label=el('label','field');label.append(el('span','','الاسم (اختياري)'));
      var input=el('input');input.id='eam-b-name';input.type='text';input.maxLength=60;input.autocomplete='off';label.append(input);anchor.before(label);
    }
    if(host.querySelector(':scope > .aqhero-copy')){observer.disconnect();return;}
    var title=data.special||(data.form==='eam-form'?data.title:host.querySelector('h1,h2').textContent.trim())||data.title;
    var block=el('div','aqhero-copy');var kicker=el('p','aqhero-kicker',data.division?'عقيق أسترو · الخرائط الفيدية · D'+data.division:'عقيق أسترو · '+title);kicker.dir='rtl';var rule=el('span','aqhero-rule');rule.setAttribute('aria-hidden','true');
    block.append(kicker,el('h2','aqhero-title',title),el('p','aqhero-hook',data.copy[0]),rule,el('p','aqhero-lead',data.copy[1]));
    var legacy=[...host.querySelectorAll(':scope > :is(.eyebrow,.intro,.mxp-sub,.lpx-sub,.lpx-orn,.cpx-orn,.y27-orn,.mx-natal-divider,.mxp-titlerow,h1,h2,.cpx-art)')];
    var old=legacy.map(function(n){return [n,n.style.display,n.style.getPropertyPriority('display')];});
    legacy.forEach(function(n){n.style.setProperty('display','none','important');});
    host.setAttribute('data-aqhero','');host.setAttribute('data-aqhero-title','');host.append(block);
    window.__aqEarlyOpening={host:host,key:data.key,old:old};observer.disconnect();
  }
  observer.observe(document.documentElement,{childList:true,subtree:true});mount();
  document.addEventListener('DOMContentLoaded',function(){mount();observer.disconnect();},{once:true});
})();
