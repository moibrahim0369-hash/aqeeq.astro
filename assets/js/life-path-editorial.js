/* Public Life Path reading layer. Replaces only the existing inline sample
   with section-specific authored prose; retains original calculator state,
   native result numbers, routes, chart downloads, and accordion controls. */
(function(root){
  'use strict';
  const plan=root.AqLifeEditorialPlan;if(!plan)return;
  const doc=root.document,selector='#lpresult,#syn-result',states=new WeakMap(),shards=new Map();
  const q=(n,s)=>n?.querySelector(s),qa=(n,s)=>n?[...n.querySelectorAll(s)]:[];
  const node=(tag,cls,txt)=>{const n=doc.createElement(tag);if(cls)n.className=cls;if(txt!=null)n.textContent=txt;return n};
  const version='life-path-editorial-v1';
  function shardKey(key){const parts=String(key).split('/');return parts[0]==='individual'?parts.slice(0,2).join('/'):parts[0]==='compat'?parts.slice(0,3).join('/'):'';}
  function load(key){
    const shard=shardKey(key);if(!shard||!/^[a-z0-9_/-]+$/.test(shard))return Promise.reject(new Error('invalid reading key'));
    if(!shards.has(shard))shards.set(shard,fetch('/assets/data/life-path-editorial/v1/'+shard+'.json',{credentials:'same-origin'}).then(r=>{if(!r.ok)throw new Error('reading data unavailable');return r.json()}).then(data=>{if(data.version!==version||!data.records)throw new Error('reading version mismatch');return data.records}).catch(e=>{shards.delete(shard);throw e}));
    return shards.get(shard).then(data=>{const r=data[key];if(!r||!r.title||!Array.isArray(r.blocks)||!r.blocks.length||!Array.isArray(r.questions))throw new Error('missing authored reading: '+key);return r});
  }
  function wrapper(area){const w=node('div','aq-life-public-content');area.replaceChildren(w);return w}
  function appendReading(parent,record,reading){
    const card=node('section','aq-life-reading-block');
    if(record.label){const label=node('p','aq-life-reading-label',record.label);if(record.value!=null)label.append(node('b','aq-life-reading-number',String(record.value)));card.append(label)}
    card.append(node('h4','aqm-slot-title',reading.title));
    for(const block of reading.blocks){const s=node('section','aq-life-reading-part');if(block.heading)s.append(node('h5','aqm-g-h2',block.heading));for(const v of block.paragraphs||[]){if(typeof v==='string'&&v.trim())s.append(node('p','aqm-g-p',v))}card.append(s)}
    if(reading.questions.length){const box=node('section','aq-life-reading-questions');box.append(node('h5','aqm-g-h2','أسئلة تكشف النمط'));const ul=node('ul','aq-life-question-list');for(const question of reading.questions)if(typeof question==='string'&&question.trim())ul.append(node('li','aqm-g-li',question));box.append(ul);card.append(box)}
    parent.append(card);
  }
  function paint(item,area,p,signature){
    const w=wrapper(area),token={signature,w,done:false};states.set(item,token);
    w.setAttribute('aria-busy','true');w.append(node('p','aq-life-reading-loading','جاري تحميل القراءة…'));
    const valid=()=>item.isConnected&&states.get(item)===token&&w.isConnected&&item.classList.contains('open');
    Promise.all(p.records.map(r=>load(r.key))).then(readings=>{
      if(!valid())return;
      w.replaceChildren();token.done=true;w.setAttribute('aria-busy','false');
      for(let i=0;i<readings.length;i++)appendReading(w,p.records[i],readings[i]);
      for(const notice of p.notices||[])w.append(node('p','aq-life-reading-notice',notice));
      if(!w.children.length)w.append(node('p','aq-life-reading-notice','لا توجد قيمة محسوبة لهذا الموضع في خريطتك.'));
    }).catch(()=>{
      if(!valid())return;token.done=true;w.replaceChildren(node('p','aq-life-reading-notice','تعذّر تحميل هذه القراءة. يمكنك إعادة المحاولة.'));
      w.setAttribute('aria-busy','false');const b=node('button','aqm-inline-close aq-life-retry','إعادة المحاولة');b.type='button';b.addEventListener('click',()=>paint(item,area,p,signature),{once:true});w.append(b);
    });
  }
  function scan(out){
    if(!out||out.hidden)return;
    const list=q(out,'[data-aq-life-inline]');if(!list)return;
    const hint=q(list,'.lpg-hint span,.aqm-inline-hint');const wording=out.id==='lpresult'?'اضغط على أي قسم لقراءة تفسير مسار حياتك.':'اضغط على أي قسم لقراءة تفسير توافق مساريكما.';
    if(hint&&hint.textContent!==wording)hint.textContent=wording;
    for(const item of qa(list,'.aqm-acc-item[data-aq-life-key]')){
      const title=q(item,'.aqm-acc-title');if(!title)continue;
      if(!item.hasAttribute('data-aq-life-native-title'))item.setAttribute('data-aq-life-native-title',title.textContent.trim());
      const p=plan.collect(out,item);if(!p)continue;
      if(title.textContent!==p.title)title.textContent=p.title;
      if(!item.classList.contains('open')){if(!states.get(item)?.done)states.delete(item);continue;}
      const area=q(item,'.aqm-life-sample');if(!area)continue;
      const signature=JSON.stringify([p.section,p.records,p.notices,p.title]);const prior=states.get(item);
      if(prior?.signature===signature&&prior.w.isConnected&&area.contains(prior.w))continue;
      paint(item,area,p,signature);
    }
  }
  function init(){
    if(!/\/life-path(?:-compatibility)?\/?$/.test(root.location.pathname))return;
    doc.documentElement.setAttribute('data-aq-life-editorial','');
    for(const out of qa(doc,selector)){
      let pending=false;
      const run=()=>{if(pending)return;pending=true;queueMicrotask(()=>{pending=false;scan(out)})};
      const observer=new MutationObserver(run);observer.observe(out,{subtree:true,childList:true,attributes:true,attributeFilter:['class','hidden','data-aq-life-key']});
      run();
    }
  }
  if(doc.readyState==='loading')doc.addEventListener('DOMContentLoaded',init,{once:true});else init();
})(window);
