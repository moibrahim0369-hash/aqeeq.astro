/* Embedded Varga charts on the two dedicated D1 natal routes only.
   The existing chart engine, narratives, and their time-precision gates are reused unchanged. */
(() => {
  'use strict';
  const natalRoute = /^\/vedic-(?:chart|d1-rashi)\/?$/.test(location.pathname);
  if (!natalRoute) return;
  const groups = [
    {title:'الخرائط المقسّمة الأساسية', note:'الخمسة عشر تقسيمًا المكملة لراشي ضمن مجموعة الخرائط الست عشرة.', keys:[2,3,4,7,9,10,12,16,20,24,27,30,40,45,60]},
    {title:'تقسيمات إضافية', note:'عدسات إضافية معتمدة في محرك الموقع؛ تقاليد حسابها ليست موحدة بين المدارس.', keys:[5,6,8,11]}
  ];
  const names = {
    2:['هورا','المال والموارد'],3:['دريكانا','الإخوة والشجاعة'],4:['تشاتورثامشا','البيت والاستقرار'],
    5:['بانتشامشا','النفوذ'],6:['شاشثامشا','الضغوط'],7:['سابتامشا','الأبناء والإبداع'],
    8:['أشتامشا','التحولات'],9:['نافامشا','الارتباط والنضج'],10:['داشامشا','المهنة'],
    11:['إيكاداشامشا · رامان','المكاسب والدوائر'],12:['دوادشامشا','الوالدان والجذور'],
    16:['شوداشامشا','الراحة'],20:['فيمشامشا','الممارسة الروحية'],24:['سيدهامشا','التعليم والمعرفة'],
    27:['بهامشا','القوة والتحمّل'],30:['تريمشامشا','التحديات'],40:['خافيدامشا','التيسير والتعقيد'],
    45:['أكشافيدامشا','الطبع والسلوك'],60:['شاشتيامشا','الأنماط الدقيقة']
  };
  const precision = new Set([27,30,40,45,60]);
  const make = (tag, cls, text) => {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text) el.textContent = text;
    return el;
  };
  function install() {
    const engine = window.AqVedicChart;
    if (!engine || !engine.mount || engine.mount.d1Vargas) return;
    const mount = engine.mount;
    function card(n, ch, natal, v) {
      const details = make('details','aq-d1-varga');
      details.dataset.division = String(n);
      const summary = make('summary','aq-d1-varga-summary');
      const badge = make('bdi','aq-d1-varga-code','D'+n);
      badge.dir = 'ltr';
      const head = make('span','aq-d1-varga-label');
      head.append(make('strong','',names[n][0]),make('small','',names[n][1]));
      const action = make('span','aq-d1-varga-action');
      action.setAttribute('aria-hidden','true');
      action.append(make('span','aq-d1-varga-more','عرض التفاصيل'),make('span','aq-d1-varga-less','إغلاق'),make('span','aq-d1-varga-chevron','⌄'));
      summary.append(badge,head,action);
      const body = make('div','aq-d1-varga-body');
      const description = make('p','aq-d1-varga-description',v[3]);
      body.append(description);
      const slot = make('div','aq-d1-varga-slot');
      body.append(slot);
      const close = make('button','aq-d1-varga-close','إغلاق التبويب');
      close.type = 'button';
      close.addEventListener('click',()=>{details.open=false;summary.focus({preventScroll:true});summary.scrollIntoView({block:'nearest'});});
      body.append(close);
      details.append(summary,body);
      function open() {
        if (!details.open || slot.dataset.mounted==='1') return;
        slot.dataset.mounted='1';
        slot.replaceChildren();
        if (!ch.known) {
          const note = make('p','aq-d1-varga-limit','هذه الخريطة تحتاج وقت ميلاد معلومًا لتحديد طالع التقسيم وبيوته. عدّل بيانات الميلاد إذا عرفت الوقت؛ نترك المواضع الشخصية غير محسوبة بدل إسنادها إلى ساعة مفترضة.');
          note.setAttribute('role','status');
          slot.append(note);
          return;
        }
        if (precision.has(n)) {
          slot.append(make('p','aq-d1-varga-limit','الرسم من وقت الميلاد المدخل. القراءة الدقيقة مشروطة بفحص الاستقرار داخل هامش الدقة، من قسم القراءة أدناه.'));
        }
        boundary(slot,ch,n);
        const inner = make('section','eam-card vx vc-card aq-d1-varga-chart');
        slot.append(inner);
        try {
          // Same D1 birth data, existing native chart implementation (including the
          // north/south selector, full planetary placements, rulers and narratives).
          // Do not re-run the birth calculation or invent interpretations.
          mount.call(engine,inner,ch,natal,n);
          if (!inner.querySelector('svg.vc-svg')) throw new Error('Missing native chart');
          const keys = inner.querySelector('.vc-key');
          if (keys) keys.remove();
        } catch (error) {
          inner.remove();
          slot.dataset.mounted='0';
          const retry = make('button','aq-d1-varga-close','أعد فتح الخريطة');
          retry.type='button';
          retry.addEventListener('click',()=>{slot.replaceChildren();open();});
          slot.append(make('p','aq-d1-varga-limit','تعذّر عرض هذا التقسيم الآن. بيانات الميلاد لم تتغير.'),retry);
        }
      }
      details.addEventListener('toggle',open);
      return details;
    }
    function boundary(box,ch,n) {
      const map=engine.build(ch,n), div=window.AqVedic.div;
      const items=map.items.slice();
      if (map.basis==='asc') items.unshift({name:'الطالع',lon:ch.asc});
      const near=items.filter(x=>Number.isFinite(x.lon)&&div(x.lon-15/3600,n)!==div(x.lon+15/3600,n));
      if (near.length) box.append(make('p','aq-d1-varga-limit','قريب من حدّ التقسيم بفارق ١٥ ثانية قوسية أو أقل · '+near.map(x=>x.name).join('، ')+'. راجع دقة وقت الميلاد، ففرق صغير في الدرجة قد يغيّر البرج هنا.'));
    }
    function workspace(stage,ch,natal,box) {
      const root=stage.closest('#eam-result'), primary=stage.querySelector(':scope > .vc-card');
      if (!root||!primary) return;
      const V=window.AqVedic, map=engine.build(ch,1), moon=map.items.find(x=>x.key==='moon');
      if (!moon) return;
      const known=map.basis==='asc', birth=natal?.utcMs, now=Date.now(), ref=Math.max(now,birth);
      const heading=make('header','aq-v-entry');
      const nav=make('nav','aq-v-nav');
      nav.setAttribute('aria-label','أقسام خريطتك الفيدية');
      const facts=make('dl','aq-v-facts');
      const fact=(name,value)=>{
        const cell=make('div');cell.append(make('dt','',name),make('dd','',value));facts.append(cell);
      };
      const quarter=Math.floor(V.lunarUnits(moon.lon));
      fact('الطالع',known?V.T.SG[map.lagna]:'الوقت مطلوب');
      fact('برج القمر',V.T.SG[moon.sign]);
      fact('المنزل القمري',V.T.NK[Math.floor(quarter/4)][0]+' · '+(quarter%4+1));
      heading.append(facts,nav);
      const tip=make('p','aq-v-intro');
      heading.append(tip);
      if(!known)heading.append(make('p','aq-d1-varga-limit','الوقت غير معروف. نبدأ الرسم من القمر، وتبقى فتراته تقديرية. يلزم وقت الميلاد لحساب الطالع وبيوت التقسيمات.'));
      const extra=make('section','aq-v-more'), periods=make('section','aq-v-periods'), patterns=make('section','aq-v-patterns');
      const extrasTitle=make('h3','','تفاصيل إضافية');
      extra.append(extrasTitle);
      const near=make('div','aq-v-edge');
      boundary(near,ch,1);
      stage.prepend(heading,near);
      stage.append(extra,periods,patterns);
      const options=[
        ['birth','خريطة الميلاد','ابدأ بالطالع والقمر، ثم افتح مواضع الكواكب تحت الرسم. الشمالي يثبّت البيوت والجنوبي يثبّت الأبراج، والحساب واحد.'],
        ['vargas','التقسيمات','اختر موضوعًا أو افتح أي تقسيم من القائمة. يمكنك الرجوع إلى خريطة الميلاد في أي وقت.'],
        ['periods','الفترات','الداشا تبدأ من منزل القمر وقت الميلاد. سادي ساتي تتبع عبور زحل حول برج قمر الميلاد. مواعيد العبور بتوقيت جهازك.'],
        ['patterns','الكارما والدوشا','هذه مؤشرات في خريطة الميلاد. افتح كل مؤشر لتعرف سبب النتيجة وعوامل التخفيف. تواريخ العبور والداشا في تبويب الفترات.']
      ];
      function select(id){
        stage.dataset.view=id;
        for(const b of nav.children)b.setAttribute('aria-pressed',String(b.dataset.view===id));
        tip.textContent=options.find(x=>x[0]===id)[2];
        near.hidden=primary.hidden=extra.hidden=id!=='birth';
        box.hidden=id!=='birth'&&id!=='vargas';
        periods.hidden=id!=='periods';
        patterns.hidden=id!=='patterns';
      }
      for (const [id,label] of options){
        const b=make('button','',label);
        b.type='button';b.dataset.view=id;
        b.addEventListener('click',()=>select(id));nav.append(b);
      }
      const current=make('section','aq-v-now');
      current.append(make('h3','',birth>now?'الداشا عند الميلاد':'الداشا الحالية'));
      if(Number.isFinite(ref)) {
        const find=arr=>arr.find(p=>p.s<=ref&&ref<p.e);
        const m=find(V.dashas(moon.lon,birth,ref)), a=m&&find(V.antars(m)), p=a&&find(V.antars(a));
        if(p){
          let zone=natal.timeZone||Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC';
          try{new Intl.DateTimeFormat('ar-EG',{timeZone:zone});}catch(_){zone='UTC';}
          const fmt=new Intl.DateTimeFormat('ar-EG',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit',timeZone:zone});
          const list=make('ol','aq-v-track');
          [m,a,p].forEach((part,i)=>{
            const row=make('li');
            row.append(make('span','',['الكبرى · ماها','الفرعية · أنتر','الدقيقة · براتيانتر'][i]),make('b','',V.T.LORDS[part.lord]));
            const date=make('small');
            for(const [key,label] of [['s','من '],['e','حتى ']]){
              const time=make('time','',label+fmt.format(part[key]));
              time.dateTime=new Date(part[key]).toISOString();date.append(time);
            }
            row.append(date);list.append(row);
          });
          current.append(list,make('p','aq-v-note','بتوقيت '+zone+' · تبدأ كل فترة داخل الفترة الأكبر منها. قد تسبق بداية الفترة الأولى يوم ميلادك.'));
        }else current.append(make('p','aq-d1-varga-limit','تعذّر تحديد الفترة النشطة لهذا التاريخ.'));
      }
      periods.append(current);
      const sade=make('details','aq-v-sade');
      const sadeLabel=make('summary');
      sadeLabel.append(make('strong','','سادي ساتي · عبور زحل'));
      try{
        const sat=window.AqEam.siderealLongitudeAt('saturn',now);
        if(Number.isFinite(sat)){
          const phase=[11,0,1].indexOf((V.div(sat,1)-moon.sign+12)%12);
          sadeLabel.append(make('span','',phase<0?'خارج الفترة الآن':['المرحلة الأولى','المرحلة الثانية','المرحلة الثالثة'][phase]));
        }
      }catch(_){}
      sade.append(sadeLabel,make('p','aq-v-note','ندرس مرور زحل بالبرج السابق لبرج قمرك، ثم برج القمر، ثم البرج التالي. قد يقطع التراجع إحدى المراحل ويعيدها.'));
      periods.append(sade);
      const take=(target,d,title)=>{
        const summary=d.querySelector(':scope > summary');
        if(!summary)return;
        const fold=make('details','aq-v-fold');
        fold.append(make('summary','',title||summary.querySelector('.eam-acc-t')?.textContent||summary.textContent));
        const body=d.querySelector(':scope > .eam-acc-body');
        if(body) fold.append(body);
        else for(const child of [...d.children])if(child!==summary)fold.append(child);
        d.remove();target.append(fold);
        return fold;
      };
      sade.addEventListener('toggle',()=>{
        if(!sade.open||sade.dataset.ready)return;
        const slot=make('div','aq-v-cycles');
        const msg=make('p','aq-v-note','جارٍ حساب عبور زحل…');
        sade.append(msg);sade.dataset.ready='1';
        requestAnimationFrame(()=>setTimeout(()=>{
          if(!stage.isConnected||V.last?.ch!==ch){msg.remove();delete sade.dataset.ready;return;}
          try{
            root.__fillSade(slot);
            const rows=[...slot.children];
            if(!rows.length||slot.querySelector('.vh-tm-err'))throw new Error();
            for(const [i,d] of rows.entries()){
              const fold=take(sade,d);
              if(fold&&i===0)fold.open=true;
            }
            msg.remove();
          }catch(_){msg.textContent='تعذّر حساب العبور. أغلق القسم وافتحه للمحاولة من جديد.';delete sade.dataset.ready;sade.addEventListener('toggle',()=>msg.remove(),{once:true});}
        },15));
      });
      periods.append(make('h3','','كل فترات الداشا'));
      patterns.append(make('h3','','مؤشرات الميلاد'));
      const tools=make('section','aq-v-tools');
      tools.append(make('h3','','أدوات متقدمة'));
      for(const el of [...root.querySelectorAll(':scope > details.eam-acc')]){
        el.querySelectorAll('.dq[hidden]').forEach(node=>{node.hidden=false;});
        const group=el.dataset.vhG, title=el.querySelector('.eam-acc-t')?.textContent||'';
        if(group==='dasha'||group==='pratyantar')take(periods,el);
        else if(group==='dasha year')take(periods,el,'اختر تاريخًا لمعرفة الداشا والعبور');
        else if(group==='year')take(periods,el);
        else if(['varshaphala','ashtakavarga','shadbala'].includes(group))take(tools,el);
        else if(el.querySelector('section.dq .dq-gh')){
          const dq=el.querySelector('section.dq');
          const first=dq.querySelector('.dq-gh');
          if(first)first.textContent='الدوشا · مانجليك وكال سارب وبيتري وغيرها';
          // The older route hides these cards while rendering a short selection.
          // In D1 the dedicated panel owns the full result, including negative checks.
          dq.hidden=false;
          patterns.append(dq);el.remove();
        }else if(/كال سارب|الدوشا|كارما/.test(title))take(patterns,el);
        else if(group==='lunar'||group==='c:1')take(extra,el);
      }
      if(tools.children.length>1)extra.append(tools);
      if(patterns.children.length===1)patterns.append(make('p','aq-d1-varga-limit','لا تتوفر مواضع كافية لفحص الدوشا في هذه الخريطة.'));
      const roots=make('button','aq-v-jump','العائلة والجذور · افتح D12');
      roots.type='button';roots.addEventListener('click',()=>{select('vargas');jump(12);});patterns.append(roots);
      function jump(n){
        const card=box.querySelector('[data-division="'+n+'"]');
        if(!card)return;
        card.open=true;
        card.querySelector('summary').focus({preventScroll:true});
        card.scrollIntoView({block:'start'});
      }
      const quick=make('nav','aq-v-quick');
      quick.setAttribute('aria-label','افتح تقسيمًا حسب الموضوع');
      for(const [n,topic] of [[2,'المال'],[9,'الارتباط'],[10,'المهنة'],[12,'الجذور']]){
        const b=make('button','aq-v-jump',topic+' · D'+n);b.type='button';b.dataset.jump=n;
        b.addEventListener('click',()=>jump(n));quick.append(b);
      }
      box.querySelector('.aq-d1-vargas-lead').after(quick);
      // The global result adapter can add a second wheel/table after mount.
      // Keep its table accessible under additional details without an empty wheel.
      function collectTables(){
        for(const el of root.querySelectorAll(':scope > details.eam-acc')){
          if(!el.querySelector('.eam-table-wrap,.eam-wheel'))continue;
          if(el.querySelector('.eam-wheel'))el.hidden=true;
          else take(extra,el,'جدول درجات الميلاد');
        }
      }
      collectTables();
      const watcher=new MutationObserver(()=>{
        if(!root.contains(stage)){watcher.disconnect();return;}
        collectTables();
      });
      watcher.observe(root,{childList:true});
      select('birth');
    }
    function section(stage, ch, natal) {
      if (stage.querySelector(':scope > .aq-d1-vargas')) return;
      const box = make('section','aq-d1-vargas');
      box.dir='rtl';
      box.setAttribute('aria-label','الخرائط الفيدية المقسّمة');
      box.append(make('h3','aq-d1-vargas-title','خرائطك الفيدية المقسّمة'),make('p','aq-d1-vargas-lead','من بيانات الميلاد نفسها ونظام لاهيري والبيوت الكاملة. افتح أي تقسيم لتظهر خريطته ومواضعها وقراءتها هنا، دون إعادة إدخال البيانات. تبقى راشي D1 هي المرجع الأساسي.'));
      if (!ch.known) box.append(make('p','aq-d1-varga-limit','وقت الميلاد غير معروف؛ يمكنك معرفة وظيفة كل تقسيم، لكن الرسم والبيوت المخصصة يحتاجان وقتًا معلومًا.'));
      for (const g of groups) {
        const group=make('section','aq-d1-varga-group');
        group.append(make('h4','',g.title),make('p','aq-d1-varga-group-note',g.note));
        for (const n of g.keys) {
          const v=engine.VARGAS.find(x=>x[0]===n);
          if (v) group.append(card(n,ch,natal,v));
        }
        box.append(group);
      }
      stage.append(box);
      workspace(stage,ch,natal,box);
    }
    engine.mount = function(host,ch,natal,only) {
      const value=mount.apply(this,arguments);
      if (only===1 && host?.parentElement?.classList.contains('vh-d1-stage')) section(host.parentElement,ch,natal);
      return value;
    };
    engine.mount.d1Vargas=true;
  }
  // Defer until the shared native runtime has defined AqVedicChart.
  if (document.readyState==='loading') document.addEventListener('DOMContentLoaded',install,{once:true});
  else install();
  document.addEventListener('aqeeq:vedic-runtime-ready',install,{once:true});
})();
