/* أسرار علوم الطاقة: home section. Reads assets/data/energy/index.json; texts are shown as written. */
(function(){'use strict';if(window.__esx)return;window.__esx=true;
var IDX='assets/data/energy/index.json',ITEMS=[],CATS=[],CUR='الكل',ARROW='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>',X='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
var OV=null,pushed=0,ign=0;
function esc(t){return String(t==null?'':t).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function hue(c){var i=CATS.indexOf(c);return [340,265,20,200,150,310,45,230,0,170,290,25][(i<0?0:i)%12]}
function rt(n){return n<=1?'دقيقة قراءة':n===2?'دقيقتان قراءة':n+' دقائق قراءة'}
function card(a){return '<button type="button" class="esx-card" data-id="'+esc(a.id)+'" style="--h:'+hue(a.category)+'"><span class="esx-cat">'+esc(a.category)+'</span><h3>'+esc(a.title)+'</h3><p>'+esc(a.hook)+'</p><span class="esx-meta"><span>'+rt(a.readingTime||2)+'</span><span class="esx-more">اقرأ '+ARROW.replace('<svg','<svg width="14" height="14"')+'</span></span></button>'}
function daySeed(){var d=new Date();return d.getFullYear()*400+d.getMonth()*31+d.getDate()}
function rnd(list){var s=daySeed(),a=list.slice();for(var i=a.length-1;i>0;i--){s=(s*9301+49297)%233280;var j=Math.floor(s/233280*(i+1));var t=a[i];a[i]=a[j];a[j]=t}return a}
function chips(sel,cls){return ['الكل'].concat(CATS).map(function(c){return '<button type="button" class="esx-chip'+(c===sel?' on':'')+'" data-c="'+esc(c)+'">'+esc(c)+'</button>'}).join('')}
function pool(c){return c==='الكل'?ITEMS:ITEMS.filter(function(i){return i.category===c})}
function renderRow(sec){var l=rnd(pool(CUR)).slice(0,12),row=sec.querySelector('.esx-row');row.innerHTML=l.map(card).join('');row.classList.remove('esx-fade');void row.offsetWidth;row.classList.add('esx-fade');row.scrollLeft=0}
function build(sec){
 sec.innerHTML='<div class="esx-head"><h2>أسرار علوم الطاقة</h2><button type="button" class="esx-all" data-all>عرض الكل '+ARROW+'</button></div><p class="esx-sub">قراءات عن الحدس والبركة والحظ والنفَس والصمت، وما لا يُقال عادةً عن طاقتك.</p><div class="esx-chips">'+chips(CUR)+'</div><div class="esx-row"></div>';
 renderRow(sec);
 sec.addEventListener('click',function(e){var c=e.target.closest('.esx-chip');if(c){CUR=c.dataset.c;[].forEach.call(sec.querySelectorAll('.esx-chip'),function(b){b.classList.toggle('on',b===c)});renderRow(sec);return}
  if(e.target.closest('[data-all]'))return openAll();var k=e.target.closest('.esx-card');if(k)openArt(k.dataset.id)})}
function lock(on){document.documentElement.classList.toggle('esx-lock',on)}
function pushH(){try{history.pushState({esx:1},'');pushed++}catch(e){}}
var STACK=[];
function closeTop(){var o=STACK.pop();if(!o)return;o.classList.add('out');setTimeout(function(){o.remove()},230);if(!STACK.length)lock(false)}
function closeBtn(){if(pushed>0){ign++;pushed--;try{history.back()}catch(e){ign--}}closeTop()}
window.addEventListener('popstate',function(){if(ign>0){ign--;return}if(STACK.length){pushed=Math.max(0,pushed-1);closeTop()}});
function mk(html){var o=document.createElement('div');o.className='esx-ov';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.innerHTML=html;document.body.appendChild(o);STACK.push(o);lock(true);pushH();o.addEventListener('click',function(e){if(e.target.closest('[data-x]'))closeBtn()});return o}
function openAll(){var F='الكل',N=30;
 var o=mk('<div class="esx-bar"><button type="button" class="esx-x" data-x aria-label="رجوع">'+X+'</button><h2>أسرار علوم الطاقة</h2></div><div class="esx-pg"><div class="esx-chips">'+chips(F)+'</div><div class="esx-list"></div><button type="button" class="esx-moreb" hidden>عرض المزيد</button></div>');
 var list=o.querySelector('.esx-list'),mb=o.querySelector('.esx-moreb');
 function draw(){var l=pool(F);list.innerHTML=l.slice(0,N).map(card).join('');mb.hidden=l.length<=N;mb.textContent='عرض المزيد ('+(l.length-N)+')'}
 draw();
 o.addEventListener('click',function(e){var c=e.target.closest('.esx-chip');if(c){F=c.dataset.c;N=30;[].forEach.call(o.querySelectorAll('.esx-chip'),function(b){b.classList.toggle('on',b===c)});draw();o.scrollTop=0;return}
  if(e.target.closest('.esx-moreb')){N+=30;draw();return}var k=e.target.closest('.esx-card');if(k)openArt(k.dataset.id)})}
function openArt(id){if(!ITEMS.length){fetch(IDX).then(function(r){return r.json()}).then(function(d){ITEMS=d.items||[];openArt(id)}).catch(function(){});return}
 var a=ITEMS.filter(function(i){return i.id===id})[0];if(!a)return;
 var o=mk('<div class="esx-bar"><button type="button" class="esx-x" data-x aria-label="رجوع">'+X+'</button><h2>أسرار علوم الطاقة</h2></div><div class="esx-art"><span class="esx-cat">'+esc(a.category)+'</span><h1>'+esc(a.title)+'</h1><div class="esx-rt">'+rt(a.readingTime||2)+'</div><div class="esx-body">...</div></div>');
 fetch(a.bodyUrl).then(function(r){return r.json()}).then(function(d){o.querySelector('.esx-body').innerHTML=(d.body||[]).map(function(b){return b.t==='h2'?'<h2>'+esc(b.x)+'</h2>':'<p>'+esc(b.x)+'</p>'}).join('')}).catch(function(){o.querySelector('.esx-body').textContent='تعذر التحميل، حاول مرة أخرى.'})}
function init(){var sec=document.getElementById('energy-secrets');if(!sec){if(!ITEMS.length)fetch(IDX).then(function(r){return r.json()}).then(function(d){ITEMS=d.items||[]}).catch(function(){});return}if(sec.dataset.ready)return;sec.dataset.ready='1';
 fetch(IDX).then(function(r){return r.json()}).then(function(d){ITEMS=d.items||[];var seen={};ITEMS.forEach(function(i){if(!seen[i.category]){seen[i.category]=1;CATS.push(i.category)}});build(sec)}).catch(function(){sec.hidden=true})}
window.AqEnergy={open:openArt,all:openAll};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
