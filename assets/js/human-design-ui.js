/* Native read-only chart UI. All personal birth fields stay in browser memory. */
(function(){
'use strict';
const $=id=>document.getElementById(id);
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const T={generator:'المولّد','manifesting-generator':'المولّد المُجسِّد',manifestor:'المُجسِّد',projector:'المُوجِّه',reflector:'العاكس'};
const S={'wait-to-respond':'انتظار الاستجابة','wait-for-invitation':'انتظار الدعوة','inform-before-acting':'الإخبار قبل المبادرة','wait-lunar-cycle':'انتظار دورة قمرية'};
const A={emotional:'عاطفية',sacral:'عجزية',splenic:'حدسية (الطحال)','ego-manifested':'الإرادة المُجسِّدة','ego-projected':'الإرادة المُوجِّهة','self-projected':'الهوية الذاتية',mental:'ذهنية (استماع خارجي)',lunar:'قمرية (دورة قمرية)'};
const D={none:'بلا تعريف',single:'تعريف مفرد',split:'تعريف منقسم','triple-split':'تعريف ثلاثي الانقسام','quadruple-split':'تعريف رباعي الانقسام'};
const C={head:'الرأس',ajna:'الأجنا',throat:'الحلق',g:'الهوية (G)',heart:'القلب / الإرادة',spleen:'الطحال',solarPlexus:'الضفيرة الشمسية',sacral:'المركز العجزي',root:'الجذر'};
const B={Sun:'الشمس',Earth:'الأرض',Moon:'القمر',NorthNode:'العقدة الشمالية',SouthNode:'العقدة الجنوبية',Mercury:'عطارد',Venus:'الزهرة',Mars:'المريخ',Jupiter:'المشتري',Saturn:'زحل',Uranus:'أورانوس',Neptune:'نبتون',Pluto:'بلوتو'};
const L={1:'الباحث',2:'المنعزل',3:'المجرِّب',4:'صاحب العلاقات',5:'المصلح',6:'القدوة'};
const CIR={knowing:'المعرفة الفردية',centering:'التمركز',integration:'التكامل',logic:'المنطق',sensing:'التجربة والإحساس',ego:'الإرادة القبلية',defense:'الدفاع القبلي'};
const GR={individual:'فردية',collective:'جماعية',tribal:'قبلية'};
const SOUR={personality:'الشخصية',design:'التصميم',both:'الشخصية والتصميم',none:'غير مفعّلة'};
const SG={satisfaction:'الرضا',success:'النجاح',peace:'السلام',surprise:'المفاجأة',frustration:'الإحباط',bitterness:'المرارة',anger:'الغضب',disappointment:'خيبة الأمل'};
const ANG={'right-angle':'الزاوية اليمنى','left-angle':'الزاوية اليسرى',juxtaposition:'التجاور'};
const VAR={determination:'طريقة الاستيعاب',environment:'البيئة',perspective:'المنظور',motivation:'الدافع'};
const FAM={Appetite:'الشهية',Taste:'التذوّق',Thirst:'العطش',Touch:'اللمس',Sound:'الصوت',Light:'الضوء',Caves:'الكهوف',Markets:'الأسواق',Kitchens:'المطابخ',Mountains:'الجبال',Valleys:'الوديان',Shores:'الشواطئ',Survival:'البقاء',Possibility:'الإمكان',Power:'القوة',Wanting:'الرغبة',Probability:'الاحتمال',Personal:'الشخصي',Fear:'الخوف',Hope:'الأمل',Desire:'الرغبة',Need:'الحاجة',Guilt:'الذنب',Innocence:'البراءة'};
let atlas=null,scope=null,selected=null,chart=null,meta=null,searchSerial=0;
const form=$('hd-form'),place=$('hd-place'),list=$('hd-place-list'),placeNote=$('hd-place-note'),name=$('hd-name');
function err(msg){$('hd-error').textContent=msg;$('hd-error').hidden=!msg;if(msg)$('hd-error').focus();}
function showList(on){list.hidden=!on;place.setAttribute('aria-expanded',String(on));}
function clearSelection(){selected=null;placeNote.textContent='اختر مدينة حقيقية من نتائج البحث.';}
function scopeView(){let el=$('hd-place-scope');el.replaceChildren();el.hidden=!scope;if(scope){let b=document.createElement('button');b.type='button';b.textContent=scope.name+' ×';b.addEventListener('click',()=>{scope=null;scopeView();clearSelection();place.value='';$('hd-clear-place').hidden=true;place.focus();search();});el.append(b);}}
function choose(row){
 if(row.kind==='country'){scope=row.country;scopeView();clearSelection();place.value='';$('hd-clear-place').hidden=true;search();place.focus();return;}
 selected=row.place;place.value=selected.name+'، '+selected.country.name;placeNote.textContent='تم اختيار: '+selected.name+' · '+selected.country.name+' · '+selected.zone;
 $('hd-clear-place').hidden=false;showList(false);err('');
}
async function search(){
 const token=++searchSerial;showList(false);const query=place.value;
 if(!query.trim()&&!scope)return;
 placeNote.textContent='جاري البحث في دليل مدن الميلاد…';
 try{atlas=atlas||await window.AqBirthAtlas.load();if(token!==searchSerial)return;
 const rows=window.AqBirthAtlas.search(atlas,query,scope?.code);
 list.replaceChildren();for(const row of rows){const li=document.createElement('li'),button=document.createElement('button'),small=document.createElement('small');button.type='button';button.textContent=row.kind==='country'?row.country.name:row.place.name;
 small.textContent=row.kind==='country'?row.country.en+' · '+row.country.dial.map(d=>'+'+d).join('، '):row.place.en+' · '+row.place.country.name;
 button.append(small);button.addEventListener('click',()=>choose(row));li.append(button);list.append(li);}
 showList(rows.length>0);placeNote.textContent=rows.length?'اختر النتيجة المطابقة لمكان الميلاد.':'لا توجد نتائج مطابقة. تحقّق من الاسم أو ابحث بالدولة.';
 }catch(e){if(token===searchSerial)placeNote.textContent='تعذر تحميل دليل المدن. تحقق من اتصالك وأعد البحث.';}
}
function registerAccountPlace(){if(!window.AqAccountTools)return;window.AqAccountTools.registerPlace('hd-place',{read:()=>selected,set:(p,force)=>{if(place.value.trim()&&!force)return false;if(selected&&!force)return false;choose({kind:'city',place:p});return true;},clear:()=>{if(selected){$('hd-clear-place').click();}}});}
 document.addEventListener('aq:account-tools-ready',registerAccountPlace);registerAccountPlace();
 place.addEventListener('input',()=>{clearSelection();$('hd-clear-place').hidden=!place.value;search();});
place.addEventListener('focus',()=>{if(!selected)search();});
place.addEventListener('keydown',e=>{if(e.key==='ArrowDown'&&!list.hidden){e.preventDefault();list.querySelector('button')?.focus();}else if(e.key==='Escape')showList(false);else if(e.key==='Enter'&&!selected){e.preventDefault();search();}});
list.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();showList(false);place.focus();}else if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();const buttons=[...list.querySelectorAll('button')],i=buttons.indexOf(document.activeElement);buttons[(i+(e.key==='ArrowDown'?1:-1)+buttons.length)%buttons.length]?.focus();}});
document.addEventListener('click',e=>{if(!e.target.closest('.hd-places'))showList(false);});
$('hd-clear-place').addEventListener('click',()=>{++searchSerial;place.value='';scope=null;scopeView();clearSelection();showList(false);$('hd-clear-place').hidden=true;place.focus();});
name.addEventListener('input',()=>$('hd-clear-name').hidden=!name.value);
$('hd-clear-name').addEventListener('click',()=>{name.value='';$('hd-clear-name').hidden=true;name.focus();});
const row=(k,v)=>'<div class="hd-row"><span>'+esc(k)+'</span><strong>'+esc(v)+'</strong></div>';
const card=(id,title,content,open=false)=>'<details class="hd-card" id="'+esc(id)+'"'+(open?' open':'')+'><summary>'+esc(title)+'</summary><div class="hd-card-content">'+content+'<button type="button" class="hd-close">إغلاق القسم</button></div></details>';
const chips=(arr,kind)=>arr.map(x=>'<button class="hd-chip" type="button" data-hd-jump="'+esc(kind+':'+x)+'">'+esc(kind==='center'?C[x]:x)+'</button>').join('');
const fact=(label,val)=>'<div><small>'+esc(label)+'</small><strong>'+esc(val)+'</strong></div>';
function formatUtc(ms){return new Date(ms).toISOString().replace('T',' ').slice(0,16)+' UTC';}
function jumps(key){const [kind,id]=key.split(':');let target=$(kind==='activation'?'hd-activations-'+id:'hd-'+kind+'-'+id);if(kind==='variable')target=$('hd-variables');if(!target)return;
 let p=target;while(p){if(p.tagName==='DETAILS')p.open=true;p=p.parentElement;}
 target.scrollIntoView({block:'start',behavior:'auto'});target.querySelector('summary')?.focus({preventScroll:true});}
function table(acts,side){return '<div class="hd-table-wrap"><table class="hd-table"><thead><tr><th>الجرم</th><th>البوابة</th><th>الخط</th><th>اللون</th><th>النغمة</th><th>الأساس*</th></tr></thead><tbody>'+acts.map(a=>'<tr><td class="hd-'+(side==='design'?'d':'p')+'">'+esc(B[a.body])+'</td><td><button class="hd-chip" data-hd-jump="gate:'+a.gate+'" type="button">'+a.gate+'</button></td><td>'+a.line+'</td><td>'+a.color+(a.nearColorBoundary?'†':'')+'</td><td>'+a.tone+(a.nearToneBoundary?'†':'')+'</td><td>'+a.base+'</td></tr>').join('')+'</tbody></table></div><p>* الأساس تقديري؛ † بالقرب من أحد الحدود الدقيقة. قد تتغير هذه النتائج مع اختلاف وقت الميلاد أو محرك الحساب.</p>'}
let readingPromise=null;
function loadReadings(){if(window.AqeeqHDReadings)return Promise.resolve(window.AqeeqHDReadings);if(!readingPromise)readingPromise=new Promise((resolve,reject)=>{const s=document.createElement('script');s.src='/assets/js/human-design-readings.js?v=3';s.async=true;s.onload=()=>window.AqeeqHDReadings?resolve(window.AqeeqHDReadings):reject(Error('readings'));s.onerror=()=>{s.remove();reject(Error('readings'));};document.head.append(s);}).catch(e=>{readingPromise=null;throw e;});return readingPromise;}
function showReadings(c){loadReadings().then(lib=>{if(chart===c){const root=$('hd-accordions');root.querySelector('.hd-reading-retry')?.remove();lib.mount(root,c);}}).catch(()=>{if(chart!==c)return;const root=$('hd-accordions');if(root.querySelector('.hd-reading-retry'))return;const b=document.createElement('button');b.type='button';b.className='hd-reading-retry';b.textContent='تعذر تحميل النصوص. اضغط لإعادة المحاولة';b.addEventListener('click',()=>showReadings(c));root.prepend(b);});}
function render(c,m){
 $('hd-summary').innerHTML='<p class="hd-meta">'+esc([m.name,m.date,m.time,m.place].filter(Boolean).join(' · '))+'</p><div class="hd-summary-grid">'+fact('النوع',T[c.type])+fact('الاستراتيجية',S[c.strategy])+fact('السلطة',A[c.authority])+fact('الملف',c.profile)+fact('التعريف',D[c.definition])+fact('المراكز المحددة',c.definedCenters.length+' / 9')+fact('القنوات المكتملة',c.definedChannels.length+' / 36')+fact('البوابات المفعّلة',c.activeGates.length+' / 64')+'</div>';
 $('hd-chart-desktop').innerHTML=AqeeqHumanDesignSVG.render(c,{idPrefix:'hd-desktop'});
 $('hd-chart-mobile').innerHTML=AqeeqHumanDesignSVG.render(c,{idPrefix:'hd-mobile',graphOnly:true});
 for(const svg of document.querySelectorAll('.hd-chart-shell svg'))svg.setAttribute('role','group');
 for(const el of document.querySelectorAll('#hd-result svg [data-hd-gate], #hd-result svg [data-hd-center], #hd-result svg [data-hd-channel], #hd-result svg [data-hd-activation], #hd-result svg [data-hd-variable]')){
   const kind=['gate','center','channel','activation','variable'].find(x=>el.hasAttribute('data-hd-'+x));
   const raw=el.getAttribute('data-hd-'+kind);const key=kind+':'+(kind==='activation'?raw.split(':')[0]:raw);
   el.setAttribute('role','button');el.setAttribute('tabindex','0');
   el.addEventListener('click',e=>{e.stopPropagation();jumps(key)});
   el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();jumps(key)}});
 }
 const core=row('النوع',T[c.type])+row('الاستراتيجية',S[c.strategy])+row('السلطة',A[c.authority])+row('علامة التوازن',SG[c.signature])+row('علامة عدم التوافق',SG[c.notSelf])+row('الملف الشخصي',c.profile+' · '+L[c.profileLines[0]]+' / '+L[c.profileLines[1]])+row('التعريف',D[c.definition])+'<h3>مجموعات المراكز المتصلة</h3>'+(c.definitionGroups.length?c.definitionGroups.map((g,i)=>'<div class="hd-row"><span>المجموعة '+(i+1)+'</span><div>'+chips(g,'center')+'</div></div>').join(''):'<p>لا توجد قنوات مكتملة تصل بين المراكز.</p>');
 const centers=c.centers.map(x=>card('hd-center-'+x.id,C[x.id]+' · '+(x.defined?'محدد':x.completelyOpen?'مفتوح بالكامل':'غير محدد'),row('الحالة',x.defined?'محدد':x.completelyOpen?'مفتوح بالكامل':'غير محدد')+'<h3>البوابات المفعّلة</h3>'+(x.activeGates.length?chips(x.activeGates,'gate'):'<p>لا توجد بوابات مفعّلة.</p>')+'<h3>كل بوابات المركز</h3>'+chips(x.gates,'gate'))).join('');
 const activationText=(x)=>[...c.personality,...c.design].filter(a=>a.gate===x.gate).map(a=>row(SOUR[a.side]+' · '+B[a.body],a.gate+'.'+a.line+'.'+a.color+'.'+a.tone+'.'+a.base)).join('');
 const gateCards=c.gates.map(x=>card('hd-gate-'+x.gate,'البوابة '+x.gate+' · '+C[x.center]+' · '+SOUR[x.source],row('المركز',C[x.center])+row('مصدر التفعيل',SOUR[x.source])+row('اتصال مكتمل',x.defined?'نعم':'لا')+(x.active?'<h3>المواضع الفلكية الفعلية</h3>'+activationText(x):'<p>لا يوجد تفعيل ميلادي لهذه البوابة.</p>')+'<h3>القنوات المرتبطة</h3>'+chips(c.channels.filter(ch=>ch.gates.includes(x.gate)).map(ch=>ch.id),'channel'))).join('');
 const channelCards=c.channels.map(x=>card('hd-channel-'+x.id,'القناة '+x.id+' · '+(x.defined?'مكتملة':'غير مكتملة'),row('المركزان',x.centers.map(y=>C[y]).join(' ← '))+row('الدائرة',CIR[x.circuit]+' · '+GR[x.group])+row('حالة القناة',x.defined?'البوابتان مفعّلتان':'ليست مكتملة')+x.gates.map((g,i)=>row('البوابة '+g,SOUR[x.sources[i]])).join('')+chips(x.gates,'gate'))).join('');
 const circuits=c.circuits.map(x=>'<h3>'+esc(CIR[x.id])+' · '+esc(GR[x.group])+'</h3>'+(x.channels.length?chips(x.channels,'channel'):'<p>لا توجد قنوات مكتملة في هذه الدائرة.</p>')).join('');
 const cross=row('زاوية التقاطع',ANG[c.incarnationCross.angle])+row('الشخصية · الشمس / الأرض',c.incarnationCross.personality.join(' / '))+row('التصميم · الشمس / الأرض',c.incarnationCross.design.join(' / '))+'<p>الأرقام تمثّل بوابات الشمس والأرض في اللحظتين. تُعرض التركيبة والزاوية دون إسناد اسم خاص غير متحقق.</p>';
 const variables='<p dir="ltr" style="text-align:center;font-weight:800">'+esc(c.variables.code)+'</p><div class="hd-variable-grid">'+['motivation','determination','perspective','environment'].map(k=>{const a=c.variables[k];return '<div><b>'+esc(VAR[k])+' '+(a.orientation==='left'?'←':'→')+'</b>'+esc(FAM[a.family]||a.family)+' · '+esc(a.family)+'<div>اللون '+a.color+' · النغمة '+a.tone+'</div>'+(a.nearBoundary?'<small>قريب من الحد الحسابي</small>':'')+'</div>';}).join('')+'</div><p>تسميات المتغيرات من المدرسة الأصلية. لا تُستخدم هذه النتائج لوصف نظام غذائي أو توصية طبية.</p>';
 const method=row('لحظة الميلاد بالتوقيت العالمي',formatUtc(c.birthMs))+row('لحظة التصميم بالتوقيت العالمي',formatUtc(c.designMs))+row('القوس الشمسي',c.designArc+'°')+row('العقد القمرية',c.nodeMode==='true'?'حقيقية':'متوسطة')+row('المنطقة الزمنية',m.zone)+'<p>تعتمد الحسابات على المواقع الاستوائية الظاهرية للكواكب. طبقات الأساس ذات حجم زاوي 18.75 ثانية قوسية، وهي تقديرية وليست مضمونة عند الحدود الدقيقة.</p>';
 $('hd-accordions').innerHTML=card('hd-core','نوعك وسلطتك وملفك الشخصي وتعريفك',core,true)+card('hd-centers','المراكز التسعة · '+c.definedCenters.length+' محددة',centers)+card('hd-channels','القنوات الـ36 · '+c.definedChannels.length+' مكتملة',channelCards)+card('hd-gates','البوابات الـ64 · '+c.activeGates.length+' مفعّلة',gateCards)+card('hd-circuits','الدوائر ومجموعات القنوات',circuits)+card('hd-cross','تقاطع التجسّد',cross)+card('hd-variables','المتغيرات الأربعة · Variable',variables)+card('hd-activations-personality','مواضع الشخصية · 13 تفعيلًا',table(c.personality,'personality'))+card('hd-activations-design','مواضع التصميم · 13 تفعيلًا',table(c.design,'design'))+card('hd-calculation','بيانات الحساب ودرجة الدقة',method);
}
$('hd-accordions').addEventListener('click',e=>{let button=e.target.closest('[data-hd-jump]');if(button)jumps(button.dataset.hdJump);if(e.target.closest('.hd-close')){let card=e.target.closest('details');card.open=false;card.querySelector('summary')?.focus({preventScroll:true});}});
form.addEventListener('submit',async e=>{
 e.preventDefault();err('');const date=$('hd-date').value,time=$('hd-time').value;
 if(!date||!time){err('أدخل تاريخ الميلاد ووقت الميلاد الدقيق.');return;}
 if(!selected||!selected.zone){err('اختر مدينة حقيقية من دليل المدن، ولا تكتفِ بكتابة الاسم.');return;}
 const [y,mo,d]=date.split('-').map(Number),[hh,mm]=time.split(':').map(Number);
 const now=new Date(),adult=new Date(Date.UTC(now.getUTCFullYear()-18,now.getUTCMonth(),now.getUTCDate()));
 if(y<1900||Date.UTC(y,mo-1,d)>adult.getTime()){err('هذه النسخة لخرائط البالغين من 18 سنة، ابتداءً من عام 1900.');return;}
 const btn=$('hd-submit');btn.disabled=true;btn.textContent='جاري حساب خريطتك…';
 try{await new Promise(resolve=>setTimeout(resolve,30));
 const utc=window.Astro.localToUtcMs(y,mo,d,hh,mm,selected.zone,'reject');
 chart=window.AqeeqHumanDesign.compute(utc,{nodeMode:$('hd-node-mode').value});
 meta={name:name.value.trim(),date,time,place:selected.name+'، '+selected.country.name,zone:selected.zone};
 render(chart,meta);showReadings(chart);form.hidden=true;$('hd-result').hidden=false;$('hd-guide-title').closest('article').hidden=true;
 $('hd-result-title').scrollIntoView({block:'start'});$('hd-result-title').focus({preventScroll:true});
 }catch(ex){err(ex?.code==='AMBIGUOUS_LOCAL_TIME'?'تكرر هذا الوقت بسبب تغيير الساعة. لا يمكن تحديد الميلاد الدقيق دون معرفة فرق التوقيت الفعلي.':ex?.message||'تعذر حساب الخريطة. راجع البيانات وحاول مرة أخرى.');}
 finally{btn.disabled=false;btn.textContent='احسب خريطتك';}
});
function toForm(clear){$('hd-result').hidden=true;$('hd-guide-title').closest('article').hidden=false;form.hidden=false;err('');if(clear){form.reset();chart=null;meta=null;scope=null;selected=null;scopeView();clearSelection();showList(false);$('hd-clear-place').hidden=true;$('hd-clear-name').hidden=true;}$('hd-form').scrollIntoView({block:'start'});name.focus({preventScroll:true});}
$('hd-edit').addEventListener('click',()=>toForm(false));$('hd-new').addEventListener('click',()=>toForm(true));
$('hd-export').addEventListener('click',async()=>{if(!chart)return;const b=$('hd-export'),note=$('hd-export-note');b.disabled=true;note.textContent='جاري تجهيز الصورة…';let url;
 try{await document.fonts?.ready;const svg=window.AqeeqHumanDesignSVG.render(chart,{idPrefix:'hd-export'}),blob=new Blob([svg],{type:'image/svg+xml;charset=utf-8'});url=URL.createObjectURL(blob);
 const img=new Image();await new Promise((ok,no)=>{img.onload=ok;img.onerror=no;img.src=url});
 const canvas=document.createElement('canvas');canvas.width=2160;canvas.height=2630;const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,2160,2630);ctx.drawImage(img,0,0,2160,2512);ctx.font='600 34px Cairo, Tahoma, sans-serif';ctx.fillStyle='#671f35';ctx.textAlign='center';ctx.direction='rtl';ctx.fillText([meta.name,meta.date,meta.time,meta.place].filter(Boolean).join(' · '),1080,2565,2000);ctx.font='24px Tahoma, sans-serif';ctx.fillStyle='#927144';ctx.direction='ltr';ctx.fillText('aqeeqastro.com · AQEEQ ASTRO',1080,2603);
 const png=await new Promise(ok=>canvas.toBlob(ok,'image/png'));if(!png)throw Error('PNG');const dl=URL.createObjectURL(png),a=document.createElement('a');a.href=dl;a.download='aqeeq-human-design.png';a.click();setTimeout(()=>URL.revokeObjectURL(dl),5000);note.textContent='تم تجهيز PNG بحجم 2160 × 2630.';
 }catch(ex){note.textContent='تعذر تنزيل الصورة، أعد المحاولة.';}finally{if(url)URL.revokeObjectURL(url);b.disabled=false;}
});
})();
