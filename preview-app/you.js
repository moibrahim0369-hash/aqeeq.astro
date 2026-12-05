(function(){
var G={sun:'☉',moon:'☽',mercury:'☿',venus:'♀',mars:'♂',jupiter:'♃',saturn:'♄',uranus:'♅',neptune:'♆',pluto:'♇',chiron:'⚷',node:'☊',northnode:'☊',southnode:'☋',lilith:'⚸',asc:'AC',mc:'MC',desc:'DC'};
var A={conj:'☌',opp:'☍',sq:'□',square:'□',tri:'△',trine:'△',sext:'⚹',sextile:'⚹'};
var AN={conj:'اقتران',opp:'مقابلة',sq:'تربيع',tri:'تثليث',sext:'سداسي'};
var PN={sun:'الشمس',moon:'القمر',mercury:'عطارد',venus:'الزهرة',mars:'المريخ',jupiter:'المشتري',saturn:'زحل',uranus:'أورانوس',neptune:'نبتون',pluto:'بلوتو',chiron:'كايرون',node:'العقدة',asc:'الطالع',mc:'وسط السماء'};
var DAY=864e5,TODAY=new Date(2026,11,2);
var $=function(s,r){return (r||document).querySelector(s)};
var fmt=new Intl.DateTimeFormat('ar-EG',{day:'numeric',month:'short',year:'numeric'});
var D={t:[],p:[]},tab='t',date=new Date(TODAY);
function h(s){var x=0;for(var i=0;i<s.length;i++)x=(x*31+s.charCodeAt(i))>>>0;return x}
/* مواعيد عرض تجريبية لكل دورة، تُحسب من المعرّف نفسه إلى أن تتصل بتاريخ ميلاد المستخدم */
function win(it){var r=h(it.id),slow=/uranus|neptune|pluto|chiron/.test(it.catalog||''),mid=/jupiter|saturn/.test(it.catalog||'');
 var len=slow?420+r%420:mid?150+r%230:40+r%80;var st=-((r>>3)%len)+((r>>7)%2?-60:260);
 var s=+TODAY+st*DAY,e=s+len*DAY,pk=s+len*DAY*.45;return{s:s,e:e,pk:pk,len:len,pk0:pk-12*DAY,pk1:pk+12*DAY}}
function sym(it){var c=(it.catalog||'').split('|'),id=it.id||'',a,b,o='';
 if(c.length===3){return (G[c[0]]||'')+' '+(A[c[1]]||'')+' '+(G[c[2]]||'')}
 var m=id.match(/-asp-(\w+)-(\w+)-(conj|opp|sq|tri|sext)$/);if(m)return (G[m[1]]||m[1])+' '+A[m[3]]+' '+(G[m[2]]||m[2]);
 m=id.match(/-(?:house|sign)-([a-z]+)-/);if(m&&G[m[1]])return G[m[1]];
 return '✦'}
function aspLine(it){var c=(it.catalog||'').split('|');if(c.length===3)return (PN[c[0]]||c[0])+' '+(AN[c[1]]||'')+' '+(PN[c[2]]||c[2]);return it.tag||''}
function ringSvg(mo,tot){var f=Math.max(0,Math.min(1,mo/tot)),C=2*Math.PI*21;return '<svg class="ring" viewBox="0 0 54 54"><circle cx="27" cy="27" r="21" fill="none" stroke="rgba(255,248,234,.16)" stroke-width="4"/><circle cx="27" cy="27" r="21" fill="none" stroke="#e0b868" stroke-width="4" stroke-linecap="round" stroke-dasharray="'+(C*f).toFixed(1)+' '+C.toFixed(1)+'" transform="rotate(-90 27 27)"/><text x="27" y="30" text-anchor="middle">'+(mo<1?Math.max(0,Math.round(mo*30.4)):Math.round(mo)).toLocaleString('ar-EG')+'</text><text x="27" y="41" text-anchor="middle" style="font-size:7.5px;font-weight:600;fill:#cdb9a5">'+(mo<1?'يومًا':'أشهر')+'</text></svg>'}
function tcard(it){var w=win(it),mo=(w.e-date)/DAY/30.4,tot=w.len/30.4;
 return '<button class="card" data-k="t" data-id="'+it.id+'"><span class="rg">'+ringSvg(mo,tot)+'</span><span class="chip">'+sym(it)+'</span><span class="tag">'+(it.tag||'')+'</span><h3>'+it.title+'</h3><span class="pk">ذروة التأثير قرب '+fmt.format(w.pk)+'</span><span class="dt">'+fmt.format(w.s)+' ← '+fmt.format(w.e)+'</span></button>'}
function pcard(it){return '<button class="card pat" data-k="p" data-id="'+it.id+'"><span class="chip">'+sym(it)+'</span><span class="tag">'+(it.tag||'')+'</span><h3>'+it.title+'</h3></button>'}
function sec(t,s,items,fn){return '<div class="sec"><h2>'+t+'</h2>'+(s?'<p>'+s+'</p>':'')+(items.length?'<div class="row">'+items.map(fn).join('')+'</div>':'<div class="empty">لا توجد دورات في هذا التاريخ.</div>')+'</div>'}
function render(){var v=$('#view');
 if(!D.t.length){v.innerHTML='<div class="sec"><div class="row"><div class="sk"></div><div class="sk"></div></div></div>';return}
 if(tab==='t'){var cyc=D.t.filter(function(x){return x.kind==='cycle'}).map(function(x){return{x:x,w:win(x)}});
  var act=cyc.filter(function(o){return o.w.s<=date&&o.w.e>=date}).sort(function(a,b){return b.w.e-a.w.e}).map(function(o){return o.x});
  var soon=cyc.filter(function(o){return o.w.s>date&&o.w.s-date<240*DAY}).sort(function(a,b){return a.w.s-b.w.s}).map(function(o){return o.x});
  var love=act.filter(function(x){return /venus|mars/.test(x.catalog||'')||/حب|علاق/.test((x.category||'')+(x.domains||[]).join())});
  v.innerHTML=sec('تعمل عليك الآن','دورات مؤقتة تجلب تغييرًا في حياتك',act.slice(0,14),tcard)+sec('حبك وعلاقاتك','عبورات تمس القلب والشراكة',love.slice(0,10),tcard)+sec('تقترب منك','دورات تبدأ قريبًا',soon.slice(0,12),tcard)}
 else{var by={};D.p.forEach(function(x){(by[x.category]=by[x.category]||[]).push(x)});
  var order=['الروح والطاقة','المصير والاتجاه','الحب والعلاقات','الجرح والشفاء','الظل والرغبة','المال والجذب','العقل والكلام','الحياة والأسرار'];
  v.innerHTML=order.filter(function(k){return by[k]}).map(function(k){return sec(k,'',by[k].filter(function(x){return x.kind!=='retro'}).slice(0,12),pcard)}).join('')}}
function open(k,id){var it=(k==='t'?D.t:D.p).filter(function(x){return x.id===id})[0],rd=$('#rd');if(!it)return;
 var w=k==='t'?win(it):null,mo=w?(w.e-date)/DAY/30.4:0;
 var facts=w?'<div class="facts"><div class="fact"><small>المدة</small><b>'+fmt.format(w.s)+' ← '+fmt.format(w.e)+'</b></div><div class="fact"><small>ذروة التأثير</small><b>'+fmt.format(w.pk0)+' ← '+fmt.format(w.pk1)+'</b></div></div><div class="ringbox"><span class="rg">'+ringSvg(mo,w.len/30.4)+'</span><div><b>'+(mo>0?'متبقٍّ نحو '+(mo<1?Math.round(mo*30.4).toLocaleString('ar-EG')+' يومًا':Math.round(mo).toLocaleString('ar-EG')+' أشهر'):'انتهت هذه الدورة')+'</b><span>مراحل الدورة: اقتراب، ثم الدقة، ثم الابتعاد</span><div class="phases"><i class="on"></i><i class="'+(date>=w.pk0?'on':'')+'"></i><i class="'+(date>w.pk1?'on':'')+'"></i></div></div></div>':'';
 rd.innerHTML='<div class="rdin"><div class="rdtop"><span class="r"><button class="ic" data-x>→</button></span><span class="r"><button class="ic" title="مشاركة">⤴</button><button class="ic" title="حفظ">☆</button></span></div><div class="rd-asp"><span class="chip">'+sym(it)+'</span><span>'+aspLine(it)+'</span></div><h1 class="rd-t" style="margin:8px 0 10px">'+it.title+'</h1>'+facts+'<div class="sumh">الملخص</div><p class="sum">'+(it.hook||'')+'</p><button class="go" data-go>اقرأ التفاصيل كاملة</button><div class="deep" id="deep"><div class="ld">جارٍ التحميل…</div></div></div>';
 rd.classList.add('open');rd.scrollTop=0;rd._it=it}
function deep(){var it=$('#rd')._it,d=$('#deep');d.classList.add('on');if(d._ok)return;
 fetch('../'+it.bodyUrl).then(function(r){return r.json()}).then(function(j){d._ok=1;var b=j.body||[],o='',first=true;b.forEach(function(x){var t=String(x.x||'');if(x.t==='p'&&first&&/^الملخص/.test(t)){first=false;return}first=false;o+=x.t==='h2'?'<h2>'+t+'</h2>':'<p>'+t+'</p>'});d.innerHTML=o})}
document.addEventListener('click',function(e){var c=e.target.closest('.card');if(c){open(c.dataset.k,c.dataset.id);return}
 if(e.target.closest('[data-x]')){$('#rd').classList.remove('open');return}
 if(e.target.closest('[data-go]')){deep();return}
 var tb=e.target.closest('.tabs button');if(tb){tab=tb.dataset.t;document.querySelectorAll('.tabs button').forEach(function(b){b.classList.toggle('on',b===tb)});render();return}
 if(e.target.closest('.now')){date=new Date(TODAY);$('#dt').value='2026-12-02';render()}});
$('#dt').addEventListener('change',function(e){var v=e.target.value.split('-');if(v.length===3){date=new Date(+v[0],+v[1]-1,+v[2]);render()}});
render();
Promise.all([fetch('../assets/data/transits/index.json').then(function(r){return r.json()}),fetch('../assets/data/patterns/index.json').then(function(r){return r.json()})]).then(function(a){D.t=a[0].items;D.p=a[1].items;render();if(location.hash==='#read'){var c=document.querySelector('.card');c&&c.click()}});
})();
