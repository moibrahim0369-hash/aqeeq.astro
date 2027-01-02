/* Optional Pythagorean name layer, separate from native date-based compatibility. */
(function(){
 'use strict';
 if(!/^\/life-path-compatibility\/?$/.test(location.pathname))return;
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const meanings={1:'المبادرة واتخاذ القرار باستقلال',2:'التعاون والإصغاء والبحث عن التوافق',3:'التعبير والحوار والإبداع',4:'النظام والاتفاقات الواضحة والاستمرارية',5:'التجربة والحرية والتكيف',6:'المساندة والمسؤولية والاهتمام',7:'الخصوصية والتأمل والفهم المتعمق',8:'الإنجاز وإدارة المسؤوليات والموارد',9:'اتساع الرؤية والتعاطف ومراعاة المعنى'};
 const layers=[['expression','رقم التعبير (المصير)','كل حروف اسم الميلاد الكامل، ويُقرأ في سياق أسلوب العمل والقدرات وطريقة الإنجاز.','كيف نوزع المهام ونستفيد من اختلاف قدراتنا؟'],['soulUrge','رقم الرغبة القلبية','الحروف المتحركة في الاسم، ويُقرأ في سياق ما يهم الشخص في داخله.','ما الاحتياج الذي نحتاج إلى التعبير عنه بدل افتراضه؟'],['personality','رقم الشخصية الخارجية','الحروف الساكنة، ويُقرأ في سياق الأسلوب الذي قد يلاحظه الآخرون أولًا.','هل نرى بعضنا كما نحن أم نحكم من الانطباع الأول؟']];
 let promise;
 const load=src=>new Promise((resolve,reject)=>{const s=document.createElement('script');s.src=src;s.onload=resolve;s.onerror=()=>reject(new Error('تعذر تحميل حساب الاسم. جرّب مرة أخرى.'));document.head.append(s)});
 function engine(){if(window.AqeeqIdentityEngine)return Promise.resolve(window.AqeeqIdentityEngine);return promise??=(async()=>{if(!window.AqeqNameEngine)await load('/name_engine.js');if(!window.AqeqLifePathCore)await load('/assets/js/aqeeq-lifepath-core.js');if(!window.AqeqPinnaclesChallenges)await load('/pinnacles_challenges.js');await load('/assets/js/aqeeq-identity-engine.js?v=identity-20270102-full');return window.AqeeqIdentityEngine})().catch(e=>{promise=null;throw e})}
 const fmt=n=>n&&n.value!=null?(n.rawTotal!=null&&n.rawTotal!==n.value?n.rawTotal+'/'+n.value:String(n.value)):'—';
 function boot(){
  const result=document.getElementById('syn-result'),target=document.getElementById('lpcompat'),form=document.getElementById('synastry-form');
  if(!result||!target||!form||document.getElementById('aq-name-compat'))return;
  const wrap=document.createElement('details');wrap.id='aq-name-compat';wrap.hidden=true;wrap.style.cssText='margin:16px 0;padding:15px;border:1px solid #decba5;border-radius:14px;background:white;color:#463830;line-height:1.8';
  wrap.innerHTML='<summary style="cursor:pointer;font-weight:700;color:#63253b">مقارنة بصمة الاسمين (اختياري)</summary><p>مسار الحياة يُحسب من التاريخ. هذه قراءة إضافية لا تغيّر نتيجة التوافق: استخدم تهجئة اسم الميلاد الكامل بالحروف اللاتينية A–Z لكل طرف وفق جدول فيثاغورس. الأسماء العربية تُقرأ بمنهج مستقل، ولا نحولها تلقائيًا.</p><div style="display:grid;gap:10px"><label>اسم ميلاد الطرف الأول باللاتينية<input type="text" id="aq-name-compat-a" dir="ltr" maxlength="160" autocomplete="off" style="display:block;width:100%;box-sizing:border-box;padding:10px;border:1px solid #cdb481;border-radius:8px;background:white;color:#352823"></label><div data-y="a"></div><label>اسم ميلاد الطرف الثاني باللاتينية<input type="text" id="aq-name-compat-b" dir="ltr" maxlength="160" autocomplete="off" style="display:block;width:100%;box-sizing:border-box;padding:10px;border:1px solid #cdb481;border-radius:8px;background:white;color:#352823"></label><div data-y="b"></div></div><p style="font-size:.86rem">الحروف المتحركة A E I O U؛ اعتبر Y ساكنًا ما لم تحدد أنه يُنطق متحركًا. لا تُحفظ البيانات في هذه الأداة.</p><button type="button" class="btn" data-calc>حساب بصمة الاسمين</button><p role="alert" data-error hidden></p><div data-output aria-live="polite"></div><button type="button" data-close style="margin-top:12px;border:1px solid #cdb481;color:#63253b;border-radius:8px;background:white;padding:8px 15px;font:inherit">إغلاق القسم</button>';
  result.after(wrap);
  const fields=['a','b'].map(k=>({k,input:wrap.querySelector('#aq-name-compat-'+k),y:wrap.querySelector('[data-y="'+k+'"]')}));
  const output=wrap.querySelector('[data-output]'),error=wrap.querySelector('[data-error]'),button=wrap.querySelector('[data-calc]');let seq=0;
  function choices(f){f.y.replaceChildren();[...f.input.value.normalize('NFD').replace(/\p{M}/gu,'').toUpperCase().replace(/[^A-Z]/g,'')].forEach((ch,i)=>{if(ch==='Y'){const label=document.createElement('label'),c=document.createElement('input');c.type='checkbox';c.value=i;label.append(c,document.createTextNode(' Y في الحرف '+(i+1)+' متحرك'));f.y.append(label)}})}
  fields.forEach(f=>f.input.addEventListener('input',()=>{choices(f);output.replaceChildren();error.hidden=true;seq++;button.disabled=false}));
  function reset(){seq++;wrap.open=false;output.replaceChildren();error.hidden=true;button.disabled=false;fields.forEach(f=>{f.input.value='';f.y.replaceChildren()})}
  form.addEventListener('submit',reset,true);
  const sync=()=>{const visible=!result.hidden&&!!result.dataset.p1&&!!result.dataset.p2;wrap.hidden=!visible;if(!visible)reset()};
  new MutationObserver(sync).observe(result,{attributes:true,attributeFilter:['hidden','data-p1','data-p2','data-rel'],childList:true});sync();
  wrap.querySelector('[data-close]').addEventListener('click',()=>{wrap.open=false;wrap.querySelector('summary').focus({preventScroll:true})});
  button.addEventListener('click',async()=>{
   const token=++seq;error.hidden=true;output.replaceChildren();button.disabled=true;
   try{const e=await engine();const profiles=fields.map(f=>e.latinProfile(f.input.value,{yVowels:[...f.y.querySelectorAll('input:checked')].map(c=>Number(c.value))}));if(token!==seq)return;
    output.innerHTML='<h3 style="color:#63253b">كيف تلتقي بصمتاكما؟</h3>'+layers.map(([key,title,description,q])=>{const a=profiles[0][key],b=profiles[1][key],ar=meanings[a.root],br=meanings[b.root];let text=ar&&br?(a.root===b.root?'تشتركان في محور '+ar+'، لكن التشابه لا يثبت أنكما تتصرفان بالطريقة نفسها.':'الطرف الأول: '+ar+'؛ الطرف الثاني: '+br+'. قد يكمل هذا الاختلاف أحدكما الآخر إذا اتفقتما على طريقة التعامل معه.'):'هذا الجانب غير متاح لأحد الاسمين لأن التهجئة لا تحتوي على فئة الحروف اللازمة.';return '<section style="margin:12px 0;padding:12px;border:1px solid #e8ddc4;border-radius:10px"><h4 style="color:#63253b;margin:0">'+title+'</h4><p>'+description+'</p><p><b>الطرف الأول: <bdi dir="ltr">'+esc(fmt(a))+'</bdi> · الطرف الثاني: <bdi dir="ltr">'+esc(fmt(b))+'</bdi></b></p><p>'+esc(text)+'</p><p><b>سؤال مشترك:</b> '+q+'</p></section>'}).join('')+'<p style="font-size:.86rem">هذه مقارنة ضمن منهج الأعداد وليست قياسًا علميًا للنجاح أو الانسجام، ولا تُصدر حكمًا على شخص أو علاقة.</p>';
   }catch(ex){if(token===seq){error.textContent=ex.message||'تحقق من تهجئة الاسمين.';error.hidden=false}}finally{if(token===seq)button.disabled=false}
  });
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();
