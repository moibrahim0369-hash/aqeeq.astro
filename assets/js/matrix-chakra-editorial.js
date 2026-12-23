/* Position-specific chakra editorial supplement. Existing numeric table and
 * legacy readings remain intact. Three exact role/number records per opened
 * card, never a medical interpretation or all seven cards eagerly fetched. */
(()=>{
 'use strict';
 const q=(n,s)=>n?.querySelector(s),qa=(n,s)=>n?[...n.querySelectorAll(s)]:[];
 const mk=(tag,cls,t)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(t!==undefined)e.textContent=t;return e};
 const keys=['sahasrara','ajna','vishuddha','anahata','manipura','svadhisthana','muladhara'];
 const names=['التاج','العين الثالثة','الحلق','القلب','الضفيرة الشمسية','العجز','الجذر'];
 const roles=['physics','energy','emotions'],labels=['الجسد والسلوك اليومي','الطاقة وطريقة توجيه الانتباه','المشاعر والاحتياجات'];
 const range=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i);
 const common=range(3,22),mp=[3,4,5,6,7,8,9,10,11,12,13,14,16,18,20,22];
 const allowed={sahasrara:[range(1,22),range(1,12),range(2,22)],ajna:[common,common,common],vishuddha:[common,common,common],anahata:[common,common,common],manipura:[mp,mp,[4,5,6,8,9,10,12,14,16,18,20,22]],svadhisthana:[common,[3,6,9,12,15,18,21],common],muladhara:[range(2,22),common,common]};
 const published=new Set(['sahasrara','ajna','vishuddha']); // activate only once exact protected role coverage verified
 const mounted=new WeakSet(),watched=new WeakSet();
 function valid(key,role,n){const i=roles.indexOf(role);return keys.includes(key)&&i>=0&&Number.isInteger(n)&&allowed[key][i].includes(n)&&published.has(key)}
 function path(key,role,n){return '/assets/data/matrix/editorial/individual/chakra_'+key+'_'+role+'-'+String(n).padStart(2,'0')+'.json?v=editorial-v1'}
 async function getChakraReading(key,role,n,{signal,retry=0}={}){
  if(!valid(key,role,n))throw Error('invalid chakra role');
  const res=await fetch(path(key,role,n)+(retry?'&retry='+retry:''),{credentials:'same-origin',signal});if(!res.ok)throw Error('unavailable');
  const data=await res.json(),position='chakra_'+key+'_'+role;
  if(!data||data.schemaVersion!==1||data.mode!=='individual'||data.position!==position||data.number!==n||typeof data.version!=='string'||typeof data.preview!=='boolean'||!Array.isArray(data.blocks)||data.blocks.length===0||data.blocks.length>100||!data.blocks.every(x=>x&&['h2','p'].includes(x.k)&&typeof x.t==='string'&&x.t.trim()&&x.t.length<18000))throw Error('invalid chakra reading');
  return data;
 }
 function prepare(root){
  const item=q(root,'#aqm-sec-chakras'),panel=q(root,'#aqm-workspace-chak');if(!item||!panel||mounted.has(panel))return;
  const grid=q(item,':scope > .aqm-acc-body > .aqm-content-grid'),table=q(grid,'.aqm-chakra-table');if(!grid||!table)return;
  const rows=qa(table,'tbody tr:not(.aqm-chakra-total-row)');if(rows.length!==keys.length)return;
  const numbers=rows.map(row=>qa(row,'.aqm-chakra-badge').map(x=>Number(x.textContent)));
  if(numbers.some((v,i)=>v.length!==3||!v.every((n,j)=>allowed[keys[i]][j].includes(n))))return;
  const section=mk('section','aqm-chakra-expanded-editorial');section.dir='rtl';
  section.append(mk('h4','aqm-slot-title','قراءات الشاكرات الموسعة'),mk('p','aqm-g-p','تعني تسميات الجدول هنا موضوعات من تقاليد المصفوفة للتأمل في العادات والانتباه والمشاعر. لا تُستخدم الأرقام لتشخيص الجسم أو تحديد الأمراض.'));
  keys.forEach((key,i)=>{
   if(!published.has(key))return;
   const details=mk('details','aqm-chakra-detail');details.dataset.chakraKey=key;
   const summary=mk('summary','aqm-chakra-summary'),label=mk('span','',names[i]);summary.append(label,mk('span','aqm-chakra-display','عرض التفاصيل'));details.append(summary);
   const reading=mk('div','aqm-chakra-editorial-body');details.append(reading);section.append(details);
   let state='idle',retry=0;
   async function load(){
    if(state==='pending'||state==='ready'||!details.isConnected)return;
    state='pending';reading.replaceChildren(mk('p','aqm-g-p','جارٍ تحميل جوانب القراءة الثلاثة…'));
    const control=new AbortController(),timeout=setTimeout(()=>control.abort(),15000);
    try{
     const parts=await Promise.all(roles.map((role,j)=>getChakraReading(key,role,numbers[i][j],{signal:control.signal,retry})));
     if(!details.isConnected)return;
     state='ready';reading.replaceChildren();
     parts.forEach((data,j)=>{
      const part=mk('section','aqm-chakra-editorial-part');part.dataset.chakraRole=roles[j];part.dataset.chakraNumber=String(numbers[i][j]);
      part.append(mk('h4','aqm-slot-title',labels[j]+' · الأركانا '+numbers[i][j]));
      for(const b of data.blocks)part.append(mk(b.k==='h2'?'h5':'p',b.k==='h2'?'aqm-g-h1':'aqm-g-p',b.t));
      if(!data.preview&&typeof data.reflection_question==='string'&&data.reflection_question.trim())part.append(mk('p','aqm-reflection',data.reflection_question));
      if(data.preview)part.append(mk('p','aqm-g-p','هذه قراءة مختصرة وفق إتاحة حسابك.'));
      reading.append(part);
     });
     const close=mk('button','aqm-inline-close','إغلاق القراءة');close.type='button';close.onclick=()=>{details.open=false;summary.focus({preventScroll:true});summary.scrollIntoView({block:'nearest',behavior:'instant'})};reading.append(close);
    }catch{if(!details.isConnected)return;state='failed';reading.replaceChildren(mk('p','aqm-g-p','تعذّر تحميل الإضافة. يبقى جدول الشاكرات والقراءة السابقة متاحين.'));const b=mk('button','aqm-inline-close','إعادة محاولة تحميل القراءة');b.type='button';b.onclick=()=>{retry++;load()};reading.append(b)}
    finally{clearTimeout(timeout)}
   }
   details.addEventListener('toggle',()=>{summary.lastChild.textContent=details.open?'إغلاق':'عرض التفاصيل';if(details.open)load()})
  });
  panel.append(section);const jump=mk('button','aqm-inline-close','انتقل إلى قراءات الشاكرات الموسعة');jump.type='button';jump.onclick=()=>q(root,'[data-aq-workspace-tab=chak]')?.click();grid.append(jump);mounted.add(panel);
 }
 function boot(){const root=document.getElementById('mresult');if(!root||watched.has(root))return;watched.add(root);const run=()=>prepare(root);new MutationObserver(run).observe(root,{childList:true,subtree:true});run();}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
 window.AqMatrixChakraEditorial={getChakraReading};
 const style=mk('style');style.textContent=`
 #mresult .aqm-chakra-expanded-editorial{min-width:0;direction:rtl;text-align:right}
 #mresult .aqm-chakra-detail{border:1px solid #ccb17a;border-radius:14px;background:#fff;margin:12px 0;overflow:hidden}
 #mresult .aqm-chakra-summary{display:flex;align-items:center;justify-content:space-between;gap:8px;list-style:none;padding:14px;cursor:pointer;color:#682136;font-weight:750}
 #mresult .aqm-chakra-summary::-webkit-details-marker{display:none}
 #mresult .aqm-chakra-display{font-size:.8rem;background:#f8edf0;padding:7px 9px;border-radius:7px}
 #mresult .aqm-chakra-editorial-body{padding:10px 14px;border-top:1px solid #dfcdab;min-width:0}
 #mresult .aqm-chakra-editorial-part+.aqm-chakra-editorial-part{border-top:1px solid #d6bd82;padding-top:1rem;margin-top:1rem}
 #mresult .aqm-chakra-editorial-body .aqm-g-p{white-space:normal;overflow-wrap:break-word;line-height:1.9}
 #mresult .aqm-chakra-editorial-body .aqm-g-h1{color:#682136;font-weight:750;margin:1.1rem 0 .6rem}
 `;document.head.append(style);
})();
