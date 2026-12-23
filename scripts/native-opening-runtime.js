(function(){
  'use strict';
  if(window.__aqEarlyOpening)return;
  var slug=location.pathname.replace(/\/index\.html$/,'/').replace(/^\/|\/$/g,'');
  var data=window.__aqNativeOpenings&&window.__aqNativeOpenings[slug];
  if(!data)return;
  // Query-controlled Vedic variants must still be handled by the actual router.
  if(new URLSearchParams(location.search).has('vedic'))return;
  function el(tag,cls,text){var n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n;}
  var matrix=/^matrix(?:-child|-compat)?$/.test(data.target);
  var life=/^lifepath(?:-compat)?$/.test(data.target)&&slug!=='name-numerology';
  var entries=(matrix?['destiny-matrix','destiny-matrix-compatibility','destiny-matrix-child']:life?['life-path','life-path-compatibility']:[]).map(function(key){return window.__aqNativeOpenings[key];}).filter(Boolean);
  if(!entries.length)entries=[data];
  var observer=new MutationObserver(mount);
  function mount(){
    if(!matrix&&!life&&window.__aqEarlyOpening){observer.disconnect();return;}
    if(entries.map(mountOne).every(Boolean))observer.disconnect();
  }
  function mountOne(entry){
    var section=document.getElementById(entry.target),form=document.getElementById(entry.form);
    var host=section&&section.querySelector(entry.selector);
    if(!form||!host||!host.querySelector('h1,h2')||!host.querySelector('h1,h2').textContent.trim())return;
    if(entry.form==='eam-form'&&!document.getElementById('eam-b-name')){
      var date=document.getElementById('eam-b-date'),anchor=date&&date.closest('.field');
      if(!anchor)return;
      var label=el('label','field');label.append(el('span','','الاسم (اختياري)'));
      var input=el('input');input.id='eam-b-name';input.type='text';input.maxLength=60;input.autocomplete='off';label.append(input);anchor.before(label);
    }
    if(host.querySelector(':scope > .aqhero-copy'))return true;
    var title=entry.special||(entry.form==='eam-form'?entry.title:host.querySelector('h1,h2').textContent.trim())||entry.title;
    if(life)title=entry.target==='lifepath-compat'?'المسار العاطفي':'مسار الحياة';
    var block=el('div','aqhero-copy');var kicker=el('p','aqhero-kicker',entry.division?'عقيق أسترو · الخرائط الفيدية · D'+entry.division:'عقيق أسترو · '+title);kicker.dir='rtl';var rule=el('span','aqhero-rule');rule.setAttribute('aria-hidden','true');
    block.append(kicker,el('h2','aqhero-title',title),el('p','aqhero-hook',entry.copy[0]),rule,el('p','aqhero-lead',entry.copy[1]));
    if(matrix||life){
      var heading=block.querySelector('.aqhero-title'),hook=block.querySelector('.aqhero-hook'),lead=block.querySelector('.aqhero-lead');
      heading.style.setProperty('font','800 clamp(1.35rem,6.93vw,2.4rem)/1.5 AqCairo,Cairo,IBM Plex Sans Arabic,sans-serif','important');
      heading.style.setProperty('padding','0','important');
      hook.style.setProperty('font','750 clamp(1.02rem,3.9vw,1.42rem)/1.55 IBM Plex Sans Arabic,Cairo,sans-serif','important');
      hook.style.setProperty('margin','0 auto 10px','important');
      lead.style.setProperty('font','500 clamp(.93rem,3.7vw,1.08rem)/1.83 IBM Plex Sans Arabic,Cairo,sans-serif','important');
      lead.style.setProperty('margin','0 auto','important');
    }
    var legacy=[...host.querySelectorAll(':scope > :is(.eyebrow,.intro,.mxp-sub,.lpx-sub,.lpx-orn,.cpx-orn,.y27-orn,.mx-natal-divider,.mxp-titlerow,h1,h2,.cpx-art)')];
    var old=legacy.map(function(n){return [n,n.style.display,n.style.getPropertyPriority('display')];});
    legacy.forEach(function(n){n.style.setProperty('display','none','important');});
    host.setAttribute('data-aqhero','');host.setAttribute('data-aqhero-title','');host.append(block);
    if(entry===data)window.__aqEarlyOpening={host:host,key:entry.key,old:old};
    return true;
  }
  observer.observe(document.documentElement,{childList:true,subtree:true});mount();
  document.addEventListener('DOMContentLoaded',function(){mount();observer.disconnect();},{once:true});
})();
