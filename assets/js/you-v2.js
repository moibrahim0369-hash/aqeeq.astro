/* «أنت» v2 (فاتح كريمي وذهبي). يشتغل بـ ?youv2=1 فقط. لا يلمس نصوص المكتبة ولا حسابات الخريطة. */
(function(){
'use strict';
var G={sun:'☉',moon:'☽',mercury:'☿',venus:'♀',mars:'♂',jupiter:'♃',saturn:'♄',uranus:'♅',neptune:'♆',pluto:'♇',node:'☊',chiron:'⚷',asc:'↑',mc:'⌃'};
var PN={sun:'الشمس',moon:'القمر',mercury:'عطارد',venus:'الزهرة',mars:'المريخ',jupiter:'المشتري',saturn:'زحل',uranus:'أورانوس',neptune:'نبتون',pluto:'بلوتو',node:'العقدة',chiron:'كيرون',asc:'الطالع',mc:'وسط السماء'};
var AS={conj:'اقتران',sq:'تربيع',opp:'مقابلة',tri:'تثليث',sext:'سداسي'};
var TABS=[['day','اليوم'],['transits','العبورات'],['patterns','الأنماط'],['rel','الحب']];
var DAY=864e5;
function $(h){var d=document.createElement('div');d.innerHTML=h;return d.firstElementChild}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function ms(s){return typeof s==='number'?s:new Date(s+'T12:00:00').getTime()}
function ico(n){var p={share:'<path d="M12 3v12M7 8l5-5 5 5M5 14v5h14v-5"/>',users:'<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.5 2.7-6 6-6s6 2.5 6 6"/><path d="M16 5.5a3 3 0 010 5.5M18 14c2 .7 3 2.600 3 5"/>',star:'<path d="M12 3l2.700 5.600 6.100.9-4.400 4.300 1 6.100L12 17l-5.400 2.900 1-6.100L3.200 9.500l6.100-.9z"/>',play:'<path d="M7 4l13 8-13 8z"/>'};return '<svg viewBox="0 0 24 24">'+p[n]+'</svg>'}
function fmt(t){return new Date(t).toLocaleDateString('ar-EG',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}
function fmtS(t){return new Date(t).toLocaleDateString('ar-EG',{month:'long',year:'numeric'})}
function months(a,b){return Math.max(0,Math.round((b-a)/DAY/30.4))}
function durText(c){var m=months(ms(c.start),ms(c.end));var y=Math.floor(m/12),r=m%12;var s=[];if(y)s.push(y===1?'سنة':y===2?'سنتان':y+' سنوات');if(r)s.push(r===1?'شهر':r===2?'شهران':r+' شهور');return 'المدة '+(s.join(' و ')||'أقل من شهر')+' · من '+fmtS(ms(c.start))+' إلى '+fmtS(ms(c.end))}
function ring(c,now){var a=ms(c.start),b=ms(c.end),tot=Math.max(1,b-a),done=Math.min(1,Math.max(0,(now-a)/tot));var left=months(Math.max(now,a),b);var R=30,L=2*Math.PI*R;var up=now<a;
 return '<div class="yv-ring"><svg viewBox="0 0 70 70"><circle class="bg" cx="35" cy="35" r="'+R+'"/><circle class="fg" cx="35" cy="35" r="'+R+'" stroke-dasharray="'+L+'" stroke-dashoffset="'+(up?L:L*(1-done))+'"/></svg><span><b>'+(up?months(now,a):left)+'</b><i>'+(up?'شهر للبدء':'شهر متبقي')+'</i></span></div>'}

function mount(el,o){
 o=o||{};
 var st={tab:'day',at:o.now||Date.now(),saved:{}};
 try{st.saved=JSON.parse(localStorage.getItem('aqeeq_yv_saved')||'{}')}catch(e){}
 var today=o.now||Date.now();
 el.innerHTML='';el.classList.add('yv');
 var root=el;
 var sheet=$('<div class="yv-sheet"><div class="bd"></div><div class="sh"></div></div>');
 document.body.appendChild(sheet);
 sheet.querySelector('.bd').onclick=function(){sheet.classList.remove('on')};
 function toast(t){var d=$('<div style="position:fixed;bottom:90px;inset-inline:0;margin:auto;width:max-content;max-width:86%;background:#3B2A24;color:#FBF6EC;padding:10px 18px;border-radius:999px;z-index:100000;font-size:.85rem;direction:rtl">'+esc(t)+'</div>');document.body.appendChild(d);setTimeout(function(){d.remove()},2200)}
 function cyc(){return (o.cycles?o.cycles(st.at):[])||[]}
 function item(c){return (o.item&&o.item(c.id))||{}}
 function isAct(c,t){return ms(c.start)<=t&&ms(c.end)>=t}
 function peakNow(c,t){return (c.peaks||[]).some(function(p){return ms(p[0]||p.a)<=t&&ms(p[1]||p.b)>=t})}
 function tagHtml(it){return it._placeholder?'<span class="yv-tag">نص مؤقت</span>':''}
 function audioFor(id){return o.audio&&o.audio(id)}
 function card(c,t){
  var it=item(c),up=ms(c.start)>t;
  var title=it.title||(PN[c.t]+' '+AS[c.asp]+' '+PN[c.n]);
  var hasA=!!audioFor(c.id);
  return '<article class="yv-card'+(up?' up':'')+'" data-id="'+esc(c.id)+'">'+ring(c,t)+
  '<div class="yv-row1"><div class="yv-gl">'+(G[c.t]||'✦')+'</div><div><div class="yv-k">'+esc(PN[c.t])+' '+esc(AS[c.asp])+' '+esc(PN[c.n])+(peakNow(c,t)?' · ذروة الآن':'')+'</div><h3>'+esc(title)+'</h3></div></div>'+
  '<p class="yv-hook">'+esc(it.hook||'')+'</p>'+tagHtml(it)+
  '<div class="yv-dur">'+durText(c)+'</div>'+
  '<div class="yv-acts"><button class="yv-deep" data-act="deep">تعمق</button>'+
  '<button class="yv-ab" data-act="aud" title="'+(hasA?'استمع':'صوت تجريبي')+'">'+ico('play')+'</button>'+
  '<button class="yv-ab'+(st.saved[c.id]?' on':'')+'" data-act="save" title="حفظ">'+ico('star')+'</button>'+
  '<button class="yv-ab" data-act="share" title="مشاركة">'+ico('share')+'</button></div>'+
  (hasA?'':'<span class="yv-tag demo">صوت تجريبي</span>')+'</article>'}
 function openDeep(c,withAudio){
  var it=item(c),sh=sheet.querySelector('.sh');
  sh.innerHTML='<div class="yv-k">'+(c.pat?esc(it.tag||'نمط'):esc(PN[c.t])+' '+esc(AS[c.asp])+' '+esc(PN[c.n]))+'</div><h3>'+esc(it.title||'')+'</h3>'+(c.pat?'':'<div class="yv-dur">'+durText(c)+'</div>')+'<div class="yv-body"><p>جاري التحميل...</p></div><button class="yv-close">إغلاق</button>';
  sh.querySelector('.yv-close').onclick=function(){sheet.classList.remove('on')};
  var a=audioFor(c.id);
  var ah=c.pat?'':a?'<div class="yv-audio"><audio controls preload="none" src="'+esc(a)+'"></audio></div>':'<div class="yv-audio"><button class="yv-ab" disabled>'+ico('play')+'</button><span class="yv-tag demo" style="margin:0">صوت تجريبي</span><small style="color:#8A7766">التسجيل لم يصل بعد</small></div>';
  sheet.classList.add('on');
  Promise.resolve(o.body?o.body(c.id):null).then(function(b){
   var h=ah;
   if(!b||!b.length){h+='<p>'+esc(it.hook||'')+'</p><span class="yv-tag">نص مؤقت</span>'}
   else b.forEach(function(x,i){if(x.t==='h2')h+='<h4>'+esc(x.x)+'</h4>';else h+='<p>'+esc(x.x)+'</p>'});
   sh.querySelector('.yv-body').innerHTML=h;
  });
 }
 function share(c){var it=item(c);var txt=(it.title||'')+' | أنت، عقيق';var u=location.origin+location.pathname;
  if(navigator.share)navigator.share({title:'أنت',text:txt,url:u}).catch(function(){});else{try{navigator.clipboard.writeText(txt+' '+u);toast('تم نسخ الرابط')}catch(e){toast('المشاركة غير متاحة هنا')}}}
 function dateBar(){return '<div class="yv-date"><button class="yv-step" data-d="1" aria-label="اليوم التالي">›</button><div style="text-align:center"><b>'+fmt(st.at)+'</b><small>'+(Math.abs(st.at-today)<DAY/2?'اليوم':'سماء يوم آخر')+'</small></div><button class="yv-step" data-d="-1" aria-label="اليوم السابق">‹</button>'+(Math.abs(st.at-today)>=DAY/2?'<button class="yv-today" data-act="today">رجوع لليوم</button>':'')+'</div>'+
  '<div style="display:flex;gap:6px;justify-content:center;margin:-2px 16px 10px"><button class="yv-today" data-d="7">+أسبوع</button><button class="yv-today" data-d="30">+شهر</button><button class="yv-today" data-d="180">+6 شهور</button></div>'}
 function pHtml(){
  var p=o.partner&&o.partner();
  if(!p)return '<button class="yv-we" data-act="addp"><div class="yv-gl">+</div><div><b>أضف شريكك</b><small>شوف توقعات الاتنين مع بعض</small></div></button>';
  return '<div class="yv-we"><div class="yv-gl">'+esc((p.name||'؟').charAt(0))+'</div><div><b>أنت و'+esc(p.name)+'</b><small>توقعات الاتنين</small></div></div>'}
 function render(){
  var t=st.at,all=cyc();
  var act=all.filter(function(c){return isAct(c,t)}).sort(function(a,b){return (peakNow(b,t)?1:0)-(peakNow(a,t)?1:0)||ms(a.end)-ms(b.end)});
  var upc=all.filter(function(c){return ms(c.start)>t&&ms(c.start)<t+365*DAY}).sort(function(a,b){return ms(a.start)-ms(b.start)});
  var h='<div class="yv-top"><div class="yv-who"><b>أنت</b><small>'+esc(o.who||'')+'</small></div><div class="yv-ibs"><button class="yv-ib" data-act="comm" title="المجتمع">'+ico('users')+'</button><button class="yv-ib" data-act="shareall" title="مشاركة">'+ico('share')+'</button></div></div>'+dateBar();
  h+='<div class="yv-tabs">'+TABS.map(function(x){return '<button data-tab="'+x[0]+'"'+(st.tab===x[0]?' class="on"':'')+'>'+x[1]+'</button>'}).join('')+'</div>';
  if(st.tab==='day'){
   var top=act[0];
   if(top){var it=item(top);h+='<div class="yv-hero"><small>الأبرز في هذا اليوم</small><h2>'+esc(it.title||'')+'</h2><p>'+esc(it.hook||'')+'</p>'+tagHtml(it)+'</div>'}
   else h+='<div class="yv-hero"><small>هذا اليوم</small><h2>يوم هادئ</h2><p>مفيش عبور رئيسي شغال على خريطتك في اليوم ده.</p></div>';
   h+='<div class="yv-lab">شغال معاك الآن ('+act.length+')</div><div class="yv-list">'+act.slice(0,3).map(function(c){return card(c,t)}).join('')+'</div>';
   if(act.length>3)h+='<div class="yv-lab" style="text-align:center"><a href="#" data-tab="transits" style="color:inherit">باقي العبورات في تبويب العبورات</a></div>';
   h+=pHtml();
  }else if(st.tab==='transits'){
   h+='<div class="yv-lab">شغالة الآن ('+act.length+')</div><div class="yv-list">'+(act.map(function(c){return card(c,t)}).join('')||'<p style="padding:0 18px;color:#8A7766">مفيش.</p>')+'</div>';
   h+='<div class="yv-lab">جاية خلال سنة ('+upc.length+')</div><div class="yv-list">'+upc.map(function(c){return card(c,t)}).join('')+'</div>';
  }else if(st.tab==='patterns'){
   var ps=(o.patterns&&o.patterns())||[];
   h+='<div class="yv-lab">أنماط في خريطتك</div><div class="yv-list">'+ps.map(function(p,i){return '<article class="yv-card" data-p="'+i+'"><div class="yv-row1" style="padding:0"><div class="yv-gl">✦</div><div><div class="yv-k">'+esc(p.tag||'')+' · '+esc(p.category||'')+'</div><h3>'+esc(p.title)+'</h3></div></div><p class="yv-hook">'+esc(p.hook)+'</p><div class="yv-acts"><button class="yv-deep" data-act="pdeep">تعمق</button></div></article>'}).join('')+'</div>';
  }else{
   h+=pHtml();
   var p=o.partner&&o.partner();
   if(p){
    var pc=(o.partnerCycles?o.partnerCycles(t):[]).filter(function(c){return isAct(c,t)}).slice(0,3);
    h+='<div class="yv-lab">أنت</div><div class="yv-list">'+act.slice(0,2).map(function(c){return card(c,t)}).join('')+'</div>';
    h+='<div class="yv-lab">'+esc(p.name)+'</div><div class="yv-list">'+(pc.length?pc.map(function(c){return card(c,t)}).join(''):'<p style="padding:0 18px">نص مؤقت</p>')+'</div>';
   }else h+='<div class="yv-hero" style="margin-top:12px"><small>الحب</small><h2>توقعات الاتنين</h2><p>أضف اسم شريكك وتاريخ ميلاده، وهتشوف العبورات الشغالة على خريطتكم مع بعض.</p><span class="yv-tag">نص مؤقت</span></div>';
  }
  root.innerHTML=h;
 }
 function addPartner(){
  var sh=sheet.querySelector('.sh');
  sh.innerHTML='<h3>أضف شريكك</h3><p>الاسم وتاريخ الميلاد. بيتحفظوا على جهازك بس.</p><input id="yvpn" placeholder="الاسم" style="width:100%;padding:12px;border-radius:14px;border:1px solid #d9c9a3;margin:6px 0;font:inherit"><input id="yvpd" type="date" style="width:100%;padding:12px;border-radius:14px;border:1px solid #d9c9a3;margin:6px 0;font:inherit"><button class="yv-close" id="yvps">حفظ</button>';
  sheet.classList.add('on');
  sh.querySelector('#yvps').onclick=function(){var n=sh.querySelector('#yvpn').value.trim(),d=sh.querySelector('#yvpd').value;if(!n||!d){toast('اكتب الاسم والتاريخ');return}
   if(o.setPartner)o.setPartner({name:n,date:d});sheet.classList.remove('on');st.tab='rel';render()};
 }
 root.addEventListener('click',function(e){
  var b=e.target.closest('[data-tab],[data-d],[data-act]');if(!b)return;
  if(b.dataset.tab){e.preventDefault();st.tab=b.dataset.tab;render();window.scrollTo&&root.scrollIntoView&&0;return}
  if(b.dataset.d){st.at+=(+b.dataset.d)*DAY;render();return}
  var a=b.dataset.act;
  if(a==='today'){st.at=today;render();return}
  if(a==='comm'){toast('المجتمع قريبًا');return}
  if(a==='shareall'){share({});return}
  if(a==='addp'){addPartner();return}
  var cd=b.closest('.yv-card');if(!cd)return;
  if(a==='pdeep'){var p=o.patterns()[+cd.dataset.p];openDeep({pat:1,id:p.id});return}
  var c=cyc().concat(o.partnerCycles?o.partnerCycles(st.at):[]).filter(function(x){return x.id===cd.dataset.id})[0];if(!c)return;
  if(a==='deep'||a==='aud')openDeep(c);
  else if(a==='save'){st.saved[c.id]=!st.saved[c.id];try{localStorage.setItem('aqeeq_yv_saved',JSON.stringify(st.saved))}catch(x){}render()}
  else if(a==='share')share(c);
 });
 render();
 return {render:render};
}
window.AqYouV2={mount:mount};


/* توقعات الشريك: بنقرا نفس مخزن صفحة «أنت» (aqeeq_yp_partners_v1) ونحسب خريطة الشريك
   بنفس طريقة pChart — قراءة بس، من غير أي تعديل في ملفات الحساب أو الخريطة. */
function partnerChart(p){
  try{
    var C=window.__aqCITIES&&window.__aqCITIES();
    var i=window.AqeeqChartContext&&window.AqeeqChartContext.cityIndexByName(p.city);
    var c=C&&C[i]; if(!c)return null;
    var d=String(p.date||'').split('-').map(Number); if(!d[0])return null;
    var known=!!p.time, t=String(p.time||'12:00').split(':').map(Number);
    var utc=Astro.localToUtcMs(d[0],d[1],d[2],t[0],t[1],c.tz);
    return Astro.chart({utcMs:utc,lat:c.lat,lon:c.lon,hs:'placidus',known:known});
  }catch(e){return null}
}
function partnerCycles(t){
  try{
    var L=JSON.parse(localStorage.getItem('aqeeq_yp_partners_v1')||'[]');
    if(!L.length||!window.AqeeqYou) return [];
    var p=L[0], pc=partnerChart(p); if(!pc) return [];
    return (window.AqeeqYou.cycles(pc,t)||[]).map(function(c){
      var x={}; for(var k in c) x[k]=c[k];
      x.id='p'+c.id; x.partner=p.name||''; return x;
    });
  }catch(e){return []}
}

/* تشغيل داخل الموقع: فقط مع ?youv2=1 */
if(/[?&]youv2=1/.test(location.search)&&!window.__yvPreview){
 var css=document.createElement('link');css.rel='stylesheet';css.href='assets/css/you-v2.css';document.head.appendChild(css);
 var tries=0,iv=setInterval(function(){
  var host=document.getElementById('fy-body');
  if(!host||!window.AqeeqYou||!window.AqYouLib){if(++tries>200)clearInterval(iv);return}
  /* الخريطة الحقيقية: AqeeqChartContext.getNatal() بيرجّع {ch: chart} */
  var ctx=window.AqeeqChartContext, _n=(ctx&&ctx.getNatal)?ctx.getNatal():null;
  var chart=(_n&&_n.ch)||window.__lastNatalChart||null;
  if(!chart){if(++tries>200)clearInterval(iv);return}
  clearInterval(iv);
  var idx={},pat=[];
  /* ملفات transits/patterns مش موجودة على الموقع دلوقتي: بنكمل من غيرها بدل ما الصفحة تفشل */
  var j=function(u){return fetch(u).then(function(r){return r.ok?r.json():{}}).catch(function(){return {}})};
  Promise.all([j('assets/data/transits/index.json'),j('assets/data/patterns/index.json')]).then(function(r){
   ((r[0]&&r[0].items)||[]).forEach(function(i){idx[i.id]=i});pat=((r[1]&&r[1].items)||[]).slice(0,12);
   var au={};j('assets/data/audio-index.json').then(function(a){(a.items||a||[]).forEach&&(a.items||a).forEach(function(x){au[x.id]=x.file||x.src||x.url})}).catch(function(){}).then(function(){
    host.innerHTML='';
    mount(host,{who:'',cycles:function(t){return window.AqeeqYou.cycles(chart,t)},
     partnerCycles:function(t){return partnerCycles(t)},
     item:function(id){var i=idx['tr-cyc-'+id.replace(/\|/g,'-')]||idx[id];return i||{_placeholder:true}},
     body:function(id){var i=idx['tr-cyc-'+id.replace(/\|/g,'-')]||idx[id];if(!i)return null;return j(i.bodyUrl).then(function(b){return (b.body||[]).slice(1)}).catch(function(){return null})},
     patterns:function(){return pat},audio:function(id){return au['tr-cyc-'+id.replace(/\|/g,'-')]||au[id]||null}});
   });
  });
 },300);
}
})();
