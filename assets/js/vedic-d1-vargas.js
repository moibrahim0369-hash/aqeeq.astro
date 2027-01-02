/* Embedded Varga charts on the two dedicated D1 natal routes only.
   The existing chart engine, narratives, and their time-precision gates are reused unchanged. */
(() => {
  'use strict';
  const natalRoute = /^\/vedic-(?:chart|d1-rashi)\/?$/.test(location.pathname);
  if (!natalRoute) return;
  const groups = [
    {title:'ابدأ بسؤال', note:'اختر خريطة حسب الموضوع اللي يهمك، واقرأها جنب راشي D1.', keys:[9,10,2,12]},
    {title:'الخرائط المقسّمة الأساسية', note:'افتح التقسيم المناسب بعد ما تراجع الكوكب والبيت المرتبطين بسؤالك في D1.', keys:[3,4,7,16,20,24,27,30,40,45,60]},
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
        if (!ch.known || !Number.isFinite(ch.asc)) {
          const note = make('p','aq-d1-varga-limit','هذه الخريطة تحتاج وقت ميلاد معلومًا لتحديد طالع التقسيم وبيوته. عدّل بيانات الميلاد إذا عرفت الوقت؛ نترك المواضع الشخصية غير محسوبة بدل إسنادها إلى ساعة مفترضة.');
          note.setAttribute('role','status');
          slot.append(note);
          return;
        }
        if (precision.has(n)) {
          slot.append(make('p','aq-d1-varga-limit','الرسم من وقت الميلاد المدخل. القراءة الدقيقة مشروطة بفحص الاستقرار داخل هامش الدقة، من قسم القراءة أدناه.'));
        }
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
    function section(stage, ch, natal) {
      if (stage.querySelector(':scope > .aq-d1-vargas')) return;
      const box = make('section','aq-d1-vargas');
      box.dir='rtl';
      box.setAttribute('aria-label','الخرائط الفيدية المقسّمة');
      box.append(make('h3','aq-d1-vargas-title','خرائطك الفيدية المقسّمة'),make('p','aq-d1-vargas-lead','من بيانات الميلاد نفسها ونظام لاهيري والبيوت الكاملة. افتح أي تقسيم لتظهر خريطته ومواضعها وقراءتها هنا، دون إعادة إدخال البيانات. تبقى راشي D1 هي المرجع الأساسي.'));
      if (!ch.known || !Number.isFinite(ch.asc)) box.append(make('p','aq-d1-varga-limit','وقت الميلاد غير معروف؛ يمكنك معرفة وظيفة كل تقسيم، لكن الرسم والبيوت المخصصة يحتاجان وقتًا معلومًا.'));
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
