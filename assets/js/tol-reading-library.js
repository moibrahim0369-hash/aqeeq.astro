/* Tree of Life route only: progressively enrich the existing result accordions. */
(() => {
  'use strict';
  const URL = '/assets/data/tol-reading-library.v1.json?v=20261224-1';
  const DEPTH_URL='/assets/data/tol-path-depth.v1.json?v=20261224-2';
  const names = {kether:'التاج',chokmah:'حوكما',binah:'بينا',daat:'دعت',chesed:'حسد (الرحمة)',geburah:'جبورا',tiphareth:'تفرت',netzach:'نتساح',hod:'هود',yesod:'يسود',malkuth:'ملكوت'};
  const nums = [15,16,17,18,19,20,22,24,25,26,28,29];
  let pending, depthPending;
  function getLibrary() {
    if (!pending) pending = fetch(URL, {credentials:'same-origin'}).then(r => {
      if (!r.ok) throw new Error('Reading library: '+r.status);
      return r.json();
    }).then(d => { if (d.schema !== 1) throw new Error('Reading library format'); return d; }).catch(err => {
      pending = undefined; throw err;
    });
    return pending;
  }
  function getDepth() {
    if (!depthPending) depthPending=fetch(DEPTH_URL,{credentials:'same-origin'}).then(r=>{
      if (!r.ok) throw new Error('Path depth: '+r.status);
      return r.json();
    }).then(d=>{if(d.schema!==1)throw new Error('Path depth format');return d;}).catch(err=>{
      depthPending=undefined; throw err;
    });
    return depthPending;
  }
  function depthSection(f,entry) {
    title(f,entry.h);
    entry.p.forEach(p=>para(f,p));
  }
  function para(fragment, text) {
    if (!text) return;
    text.split(/\n\n/).forEach(t => {
      const p=document.createElement('p'); p.className='aqm-g-p'; p.textContent=t; fragment.append(p);
    });
  }
  function title(fragment,text) {
    const h=document.createElement('h6'); h.className='aqm-g-h2'; h.textContent=text; fragment.append(h);
  }
  function getNodeSign(chart,key,lib) {
    const n=chart.querySelector('g[data-seph="'+key+'"]');
    const label=n?.getAttribute('data-tol-position')||'';
    return lib.signs.findIndex(sign=>label.startsWith(sign+' '));
  }
  function unknown() { return !!document.querySelector('#tol-f-unknown:checked'); }
  let bound;
  function observeResults() {
    const out=document.querySelector('#tol-out');
    if (!out || out===bound) return;
    bound=out;
    const observer=new MutationObserver(records=>{
      for(const rec of records) {
        if(rec.type==='attributes' && rec.target.dataset.tolOpen==='1') enrichCard(rec.target);
        else if(rec.type==='childList' && rec.target===out) {
          // Preserve the calculated result and download; only clarify the time fallback.
          const chart=out.querySelector('svg.aq-tol-tree');
          if (chart && unknown() && !out.querySelector('[data-tol-time-note]')) {
            const note=document.createElement('p'); note.className='aqm-g-p';
            note.dataset.tolTimeNote='1';
            note.textContent='وقت الميلاد غير معلوم: يحسب النموذج على وقت افتراضي. لذلك موضع الطالع وطريقه تقديريان، وقد يتغير القمر عند معرفة الوقت، وكذلك مجموع الأعمدة.';
            chart.before(note);
          }
        }
      }
    });
    observer.observe(out,{childList:true,subtree:true,attributes:true,attributeFilter:['data-tol-open']});
    out.addEventListener('toggle', e => { if(e.target.matches?.('details.tol-path-row') && e.target.open) enrichPath(e.target); },true);
    out.querySelectorAll('.aqm-acc-item[data-tol-open="1"]').forEach(enrichCard);
    out.querySelectorAll('details.tol-path-row[open]').forEach(enrichPath);
  }
  function inject(body,fragment) {
    const section=document.createElement('section');
    section.dataset.tolLibrary='1';
    section.append(fragment);
    const close=body.querySelector('.tol-close-detail');
    if (close && close.parentElement===body) body.insertBefore(section,close);
    else body.append(section);
  }
  function status(body, message) {
    let p=body.querySelector('[data-tol-library-status]');
    if(!p) { p=document.createElement('p'); p.className='aqm-g-p'; p.dataset.tolLibraryStatus='1'; p.setAttribute('role','status'); body.append(p); }
    p.textContent=message;
    return p;
  }
  async function enrichCard(card) {
    const key=card.id?.replace(/^tol-acc-/,'');
    if(!key||key==='allpaths') return;
    const body=card.querySelector('.aqm-acc-body'), chart=card.closest('#tol-out')?.querySelector('svg.aq-tol-tree');
    if(!body||!chart||body.querySelector('[data-tol-library]')||body.dataset.tolLoading) return;
    body.dataset.tolLoading='1';
    const msg=status(body,'جاري تحميل تفاصيل القراءة…');
    try {
      const wantsDepth=['pillar','sunpath','ascpath'].includes(key);
      const [lib,depth]=await Promise.all([getLibrary(),wantsDepth?getDepth():Promise.resolve(null)]);
      if(!body.isConnected || !chart.isConnected) return;
      const f=document.createDocumentFragment();
      if (key==='pillar') {
        title(f,'كيف تقرأ الأوزان؟');
        para(f,'يجمع النموذج لكل عمود درجتين للموضع القوي، ودرجة للمحايد، ونصف درجة للتحدي وفق قواعد فلكية محددة. العمود الأوسط يضم خمسة مواضع بينما يضم كل من الجانبين ثلاثة؛ لذا هذه المجاميع غير مُوحّدة بعدد المواضع ولا تقيس شخصية الإنسان. قد تتساوى المجاميع فيختار البرنامج أول عمود في الترتيب للعلامة الظاهرة، دون أن يعني ذلك تفوقه على العمود الآخر.');
        const badges=Array.from(card.querySelectorAll('.aqm-bn')).slice(0,3).map(n=>Number(n.textContent.trim()));
        if(badges.length===3&&badges.every(Number.isFinite)){
          const max=Math.max(...badges), pillars=['الصرامة','الأوسط','الرحمة'];
          const ties=pillars.filter((name,i)=>badges[i]===max);
          if(ties.length>1)para(f,'في هذه الخريطة تتساوى أعلى المجاميع بين '+ties.join(' و')+'؛ اقرأ العمودين أو الأعمدة المتساوية معًا.');
        }
        ['severity','balance','mercy'].forEach(k=>{title(f,lib.pillars[k].h);para(f,lib.pillars[k].p);depthSection(f,depth.pillars[k]);});
        if(unknown()) para(f,'لأن وقت الميلاد غير معلوم، راجع هذه المجاميع عند الحصول على الوقت الصحيح.');
      } else if(key==='sunpath'||key==='ascpath') {
        const isSun=key==='sunpath', n=Number(isSun?chart.dataset.tolSunPath:chart.dataset.tolAscPath), idx=nums.indexOf(n);
        if(idx<0||!lib.paths[n]) { msg.remove(); return; }
        title(f,isSun?'الطريق بوصفه مرآة للهوية':'الطريق في طريقة دخول الحياة');
        para(f,lib.roles[isSun?'sun':'asc'][idx]);
        para(f,depth.roles[isSun?'sun':'asc'][idx]);
        title(f,'قراءة الطريق '+n);
        para(f,lib.paths[n]); depthSection(f,depth.paths[n]);
        if(!isSun&&unknown()) para(f,'هذا الطريق مؤقت لعدم معرفة وقت الميلاد؛ قد يتغير عند إدخال وقت صحيح.');
      } else if(lib.cores[key]) {
        const idx=getNodeSign(chart,key,lib); if(idx<0) { msg.remove(); return; }
        const core=lib.cores[key], extra=lib.supplement[key];
        title(f,core.h); core.p.forEach(p=>para(f,p));
        title(f,'كيف يظهر هذا المعنى مع '+lib.signs[idx]+'؟'); para(f,lib.placements[key][idx]);
        const stateText=card.querySelectorAll('.aqm-bn')[1]?.textContent.trim()||'';
        const state=stateText==='قوة'?'strong':stateText.startsWith('تحد')?'weak':stateText==='محايدة'?'mid':null;
        if(state && lib.conditions[key][state]) { title(f,key==='malkuth'?'لماذا يظهر الطالع محايدًا؟':'كيف تفهم الحالة الظاهرة في خريطتك؟'); para(f,lib.conditions[key][state]); }
        title(f,extra.h); para(f,extra.p);
        const peer=getNodeSign(chart,core.neighbor,lib);
        para(f,core.link+(peer>=0?' في خريطتك يظهر '+names[core.neighbor]+' في '+lib.signs[peer]+'؛ راجع قراءته عند مقارنة المعنيين.':''));
        if(unknown()&&['yesod','malkuth'].includes(key)) para(f,'وقت الميلاد غير معلوم؛ هذا الموضع مؤقت إلى حين معرفة الوقت الصحيح.');
      }
      if(f.childElementCount) inject(body,f);
      msg.remove();
    } catch(e) {
      if(body.isConnected) msg.textContent='القراءة الأساسية ظاهرة؛ تعذر تحميل التفاصيل الإضافية الآن. أغلق هذا القسم ثم افتحه للمحاولة.';
    } finally {delete body.dataset.tolLoading;}
  }
  async function enrichPath(details) {
    const n=Number(details.closest('[data-tol-path-row]')?.dataset.tolPathRow);
    const body=details.querySelector('.tol-path-body');
    if(!body||n<11||n>32||body.dataset.tolLoading||body.querySelector('[data-tol-library]'))return;
    body.dataset.tolLoading='1';
    const msg=status(body,'جاري تحميل تفاصيل الطريق…');
    try {
      const [lib,depth]=await Promise.all([getLibrary(),getDepth()]); if(!body.isConnected||!lib.paths[n]) return;
      const f=document.createDocumentFragment(); title(f,'معنى الطريق '+n+' في الحياة'); para(f,lib.paths[n]); depthSection(f,depth.paths[n]);
      inject(body,f); msg.remove();
    } catch(e) { if(body.isConnected)msg.textContent='تعذر تحميل التفاصيل الإضافية الآن. القراءة الأساسية متاحة، وأعد فتح الطريق للمحاولة.'; }
    finally {delete body.dataset.tolLoading;}
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',observeResults,{once:true});
  else observeResults();
})();
