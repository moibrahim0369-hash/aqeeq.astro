/* Context guides use the site’s rendered chart and transit data, not a second calculation engine. */
(function () {
  'use strict';
  if (!document.body.classList.contains('aq-live-sky-tabs')) return;
  const one = (sel, root = document) => root.querySelector(sel);
  const all = (sel, root) => root ? Array.from(root.querySelectorAll(sel)) : [];
  const read = (root, sel) => (sel ? one(sel, root) : root)?.textContent.replace(/\s+/g, ' ').trim() || '';
  const areas = [
    'المبادرة وطريقة الحضور في موقف جديد', 'الدخل والمهارات والموارد التي تديرها بنفسك',
    'المحادثات والتعلّم والتنقلات القريبة', 'البيت والأسرة والحياة الخاصة',
    'الهوايات والإبداع وبدايات الحب', 'المهام اليومية والعادات وتقسيم المسؤوليات',
    'الشراكات والاتفاقات بين طرفين', 'الموارد المشتركة والالتزامات ومسائل الثقة',
    'السفر البعيد أو الدراسة المتقدمة أو القناعات', 'العمل والمسؤولية والصورة أمام الآخرين',
    'الأصدقاء والعمل الجماعي والأهداف المشتركة', 'مساحة الراحة والخصوصية وما يجري خلف الكواليس'
  ];
  const lens = {
    sun: ['الحضور وما تنصرف إليه الأولوية', 'تحديد ما يستحق أن تمنحه وقتك'],
    moon: ['المزاج والحاجة إلى الراحة', 'ملاحظة ما يمنحك شعورًا بالأمان'],
    mercury: ['التفكير والكلام وتبادل المعلومات', 'طرح سؤال واضح بدل ترك الأمر للافتراضات'],
    venus: ['العلاقات والذوق وما تمنحه قيمة', 'التعبير عمّا تقدّره من دون مجاملة زائدة'],
    mars: ['الدافع والمبادرة وكيفية التعامل مع الاحتكاك', 'اختيار خطوة واضحة بدل الاستعجال'],
    jupiter: ['التوسّع والتعلّم ورؤية الاحتمالات', 'تجربة فرصة يمكنك متابعتها فعلًا'],
    saturn: ['المسؤولية والحدود وما يحتاج إلى وقت', 'وضع حد أو التزام واقعي بدل وعد أكبر من قدرتك'],
    uranus: ['التجديد والرغبة في كسر المألوف', 'تجربة طريقة مختلفة قبل تغيير كل شيء دفعة واحدة'],
    neptune: ['الخيال والحساسية وما يصعب تحديده', 'التمييز بين ما لاحظته وما تمنّيت حدوثه'],
    pluto: ['النفوذ وما يحتاج إلى تغيير عميق', 'مراجعة نمط متكرر بدل الاكتفاء بمعالجة آخر موقف']
  };
  const hn = ['الأول','الثاني','الثالث','الرابع','الخامس','السادس','السابع','الثامن','التاسع','العاشر','الحادي عشر','الثاني عشر'];
  const digits = s => Number(s.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[^\d]/g,''));
  function node(tag, value, className) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    el.textContent = value;
    return el;
  }
  const signatures = new WeakMap();
  function paint(key, label, rows, empty) {
    const target = one('[data-aq-context="' + key + '"]');
    if (!target || target.closest('[role="tabpanel"]')?.hidden) return;
    const sig = JSON.stringify([label, rows, empty]);
    if (signatures.get(target) === sig) return;
    signatures.set(target, sig);
    const fragment = document.createDocumentFragment();
    if (label) fragment.append(node('p',label,'aq-context-note'));
    if (!rows.length) {
      fragment.append(node('p',empty));
    } else {
      const dl = document.createElement('dl');
      dl.className = 'aq-elements-guide-modes';
      for (const [title, desc] of rows) {
        const row = document.createElement('div');
        row.append(node('dt',title),node('dd',desc));
        dl.append(row);
      }
      fragment.append(dl);
    }
    target.replaceChildren(fragment);
  }
  const chartItems = () => Array.isArray(window.AqSkyChart?.items) ? window.AqSkyChart.items : [];
  function houses() {
    const rendered = all('#swc-houses .swt-h',document).flatMap(card => {
      const house = digits(read(card,'.swt-hn'));
      return all('.swt-hp[data-house-planet]',card).map(badge => ({k:badge.dataset.housePlanet,n:read(badge),house}));
    });
    const usable = rendered.length ? rendered : chartItems();
    const rows = usable.filter(i => lens[i.k] && hn[i.house - 1]).slice()
      .sort((a,b) => a.house - b.house)
      .map(i => [i.n + ' في البيت ' + hn[i.house - 1],
        'تجمع القراءة بين ' + lens[i.k][0] + ' من جهة، وبين ' + areas[i.house - 1] + ' من جهة أخرى.']);
    paint('houses', '',rows,'ستظهر هنا قراءة الكواكب الموجودة في بيوت الخريطة بعد تحميلها.');
  }
  function mine() {
    const sign = read(one('#swc-mine'),'.swm-ban-r > div b');
    const rows = all('#swc-mine .swg-c[data-mk]',document).flatMap(card => {
      const p = lens[card.dataset.mk], h = digits(read(card,'.swg-h')), planet = read(card,'b');
      return p && hn[h-1] && planet ? [[planet + ' في البيت ' + hn[h-1],
        'المجال هنا: ' + areas[h-1] + '. وفي قراءة هذا الموضع، يمكنك البدء من هنا: ' + p[1] + '.']] : [];
    });
    paint('mine', sign ? 'القراءة بحسب اختيارك: ' + sign + '.' : '', rows, 'اختر برجك الشمسي أو طالعك لتظهر قراءة هذا الاختيار.');
  }
  const angleRules = [
    [/اقتران/, 'تتقارب دلالتا الكوكبين، فتُقرآن معًا بدل النظر إلى كلٍّ منهما بمعزل عن الآخر.'],
    [/تسديس|سداسي/, 'توجد مساحة تعاون بين دلالتي الكوكبين؛ يسهل ملاحظتها عندما تبدأ بخطوة عملية.'],
    [/تربيع|مربّع|مربع/, 'يدفع كل كوكب في اتجاه مختلف. قراءة الزاوية تبدأ من تحديد الأولويتين اللتين تتنافسان.'],
    [/تثليث|مثلّث|مثلث/, 'تنسجم دلالتا الكوكبين، فيسهل التعبير عنهما معًا.'],
    [/مقابلة/, 'تظهر الدلالتان على طرفين متقابلين؛ ركّز على ما يحتاج إلى موازنة بينهما.']
  ];
  function angles() {
    const cards = all('.ax',one('#sky-asp')).map(el => ({
      title:read(el,'.ax-t b'), meta:read(el,'.ax-t small'), orb:parseFloat(el.dataset.orb)
    })).filter(x => x.title);
    const rows = cards.map(item => {
      const rule = angleRules.find(([re]) => re.test(item.title + ' ' + item.meta));
      const delta = Number.isFinite(item.orb) ? 'الفارق عن الزاوية الدقيقة: ' + item.orb.toLocaleString('ar-EG',{maximumFractionDigits:2}) + '°.' : '';
      return [item.title, [item.meta && item.meta !== item.title ? item.meta + '.' : '', rule ? rule[1] : '', delta].filter(Boolean).join(' ')];
    });
    paint('angles','',rows,'لا توجد زوايا معروضة لهذا الاختيار.');
  }
  const transitNote = {
    'الآن':'يصف هذا البند موقع الكوكب أو مروره بالبرج في تاريخ القراءة.',
    'تراجع':'اقرأ هذا البند بوصفه فترة حركة ظاهرية للخلف، لا انتقالًا إلى برج آخر بالضرورة.',
    'زاوية':'يتناول هذا البند العلاقة الزاويّة بين الكوكبين، لا دخول أحدهما إلى برج جديد.',
    'طور':'يتناول هذا البند مرحلة إضاءة القمر، وهي معلومة مختلفة عن موقعه في الأبراج.'
  };
  let transitObserver;
  function transits() {
    const panel = one('#swp-transits'), article = one('#aq-transits-guide');
    if (!panel || !article) return;
    // The guide follows the active tab in the shared reading area.
    const root = one('#nowtr-standalone',panel);
    if (!root) return;
    if (!transitObserver) {
      transitObserver = new MutationObserver(schedule);
      transitObserver.observe(root,{childList:true,subtree:true});
      transitObserver.observe(panel,{attributes:true,attributeFilter:['hidden']});
    }
    const isList = Boolean(one('.nt-sky-glass',root));
    article.hidden = !isList;
    if (!isList || panel.hidden) return;
    const cards = all('.nt-body .nt-card',root);
    const seen = new Set();
    const priority = cards.filter(card => {
      const tag = read(card,'.nt-tags b');
      if (!tag || seen.has(tag)) return false;
      seen.add(tag); return true;
    });
    const rows = [...priority,...cards.filter(card => !priority.includes(card))].slice(0,6).flatMap(card => {
      const title = read(card,'.nt-tx strong'), tag = read(card,'.nt-tags b'), sub = read(card,'.nt-tx em'), line = read(card,'.nt-tx small');
      const topic = {'القمر':'المزاج والاحتياج','الشمس':'الأولويات والتعبير عن الذات','عطارد':'التواصل والمعلومات','الزهرة':'العلاقات والاختيارات','المريخ':'الدافع وطريقة التصرّف','المشتري':'فرص التوسّع والتعلّم','زحل':'الالتزام والحدود','أورانوس':'التغيير والاستقلال','نبتون':'الخيال ووضوح التوقّعات','بلوتو':'النفوذ والتغيّر العميق'}[title.split(' ')[0]];
      const note = tag === 'الآن' && topic ? 'من موضوعات قراءة هذا الكوكب: ' + topic + '.' : transitNote[tag] || '';
      return title ? [[title,[sub,line].filter(Boolean).join(' · ') + ((sub || line) ? '. ' : '') + note]] : [];
    });
    const date = read(root,'.nt-sky-date span'), school = read(root,'.nt-chips [aria-current="page"]');
    paint('transits',[school,date].filter(Boolean).join(' · '),rows,'لا توجد عبورات معروضة في هذا الاختيار.');
  }
  function planets() {
    const rows = all('.swc-pc[data-k]',one('#swc-pgrid')).flatMap(card => {
      const title = read(card,'.swc-pc-t b'), place = read(card,'.swc-pc-t small'), status = read(card,'.swc-pc-st'), p = lens[card.dataset.k];
      return title && p ? [[title,[place,status].filter(Boolean).join(' · ') + '. في قراءة الخريطة يشير هذا الكوكب إلى ' + p[0] + '.']] : [];
    });
    paint('planets','',rows,'ستظهر المواضع هنا بعد تحميل الخريطة.');
  }
  // The reference stays last in the HTML, regardless of navigation or cache.
  // Suppress the divider on a standalone transit reader with no context guide.
  function syncDivider() {
    const divider = one('#sky .aq-sky-guide-break');
    if (!divider) return;
    const transitSelected = Boolean(one('#swt-transits[aria-selected="true"]'));
    divider.hidden = transitSelected && Boolean(one('#aq-transits-guide')?.hidden);
  }

  function buildGuideFrame() {
    const context = one('#sky .aq-sky-contexts');
    const divider = one('#sky .aq-sky-guide-break');
    const reference = one('#sky .aq-sky-guide-full');
    if (!context || !divider || !reference || context.parentNode !== reference.parentNode) return;
    let frame = context.closest('.aq-sky-guide-stack');
    if (!frame) {
      frame = document.createElement('section');
      frame.className = 'aq-sky-guide-stack';
      // This route hides legacy direct children; this is its explicit reading section.
      frame.style.setProperty('display','block','important');
      frame.setAttribute('aria-label','أدلة السماء الآن');
      // The reference begins a full-width reading area outside the chart's padded wrapper.
      const sky = context.closest('#sky');
      sky.insertBefore(frame, one(':scope > .aq-sky-site-footer-slot',sky));
      frame.append(context,divider,reference);
      // The route router may replace the public reference article; keep its new heading styled.
      new MutationObserver(buildGuideFrame).observe(frame,{childList:true});
    }
    const topics = {
      'aq-planets-guide':'دليل مواقع الكواكب',
      'aq-transits-guide':'دليل عبور الكواكب',
      'aq-sign-impact-guide':'دليل تأثير السماء على برجك',
      'aq-aspects-guide':'دليل الزوايا الفلكية',
      'aq-houses-guide':'دليل البيوت الفلكية',
      'aq-elements-guide':'دليل العناصر والأنماط'
    };
    const route = location.pathname;
    const referenceLabel = /^\/live-sky\/moon-today\/?$/.test(route)
      ? 'دليل القمر وأطواره'
      : /^\/live-sky\/retrogrades\/?$/.test(route)
        ? 'دليل تراجع الكواكب'
        : 'دليل قراءة السماء الآن';
    const shapes = {
      'aq-planets-guide':'<circle cx="12" cy="12" r="5"/><ellipse cx="12" cy="12" rx="11" ry="3.5" transform="rotate(-27 12 12)"/>',
      'aq-transits-guide':'<path d="M4 8h15m-4-4 4 4-4 4m5 4H5m4-4-4 4 4 4"/>',
      'aq-sign-impact-guide':'<path d="M12 2.8 14.2 9.8 21.2 12 14.2 14.2 12 21.2 9.8 14.2 2.8 12 9.8 9.8Z"/>',
      'aq-aspects-guide':'<path d="m12 3 9 17H3Z"/><circle cx="12" cy="3" r="1"/><circle cx="3" cy="20" r="1"/><circle cx="21" cy="20" r="1"/>',
      'aq-houses-guide':'<path d="m3 11 9-8 9 8M5 10v10h14V10m-9 10v-7h4v7"/>',
      'aq-elements-guide':'<path d="M12 3C10 7 5 11 5 15a7 7 0 0 0 14 0c0-4-5-8-7-12Z"/>',
      reference:'<path d="M12 6C9 4 6 4 3 5v13c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1Zm0 0v13"/>'
    };
    for (const article of [...context.children, reference]) {
      const title = article.querySelector('h2');
      const badge = article.querySelector('.aq-sky-guide-badge');
      if (!title || !badge || title.closest('.aq-sky-guide-heading')) continue;
      const heading = document.createElement('div');
      const icon = document.createElement('span');
      const copy = document.createElement('div');
      heading.className = 'aq-sky-guide-heading';
      icon.className = 'aq-sky-guide-symbol';
      icon.setAttribute('aria-hidden','true');
      icon.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" focusable="false">' + (shapes[article.id] || shapes.reference) + '</svg>';
      badge.textContent = article === reference ? referenceLabel : topics[article.id] || 'دليل التبويب';
      badge.before(heading);
      copy.append(badge,title);
      heading.append(icon,copy);
    }
  }

  async function useSiteFooter() {
    const legacy = one('body > footer.foot');
    const sky = one('#sky');
    if (!sky || !legacy || one('#site-footer')) return;
    try {
      const res = await fetch('/assets/partials/live-sky-site-footer.html', {credentials:'same-origin'});
      if (!res.ok) return;
      const template = document.createElement('template');
      template.innerHTML = await res.text();
      const footer = template.content.querySelector('footer#site-footer.aq-home-footer');
      if (!footer || !legacy.isConnected || one('#site-footer')) return;
      const css = document.createElement('link');
      css.rel = 'stylesheet';
      css.href = '/assets/css/home-footer-directory.css?v=6';
      css.addEventListener('load', () => {
        if (!legacy.isConnected || one('#site-footer')) return;
        for (const id of ['share-site','install-app']) {
          const original = legacy.querySelector('#'+id);
          const newSlot = footer.querySelector('#'+id);
          // Retain the original bound button and its method of activation.
          if (original && newSlot) newSlot.replaceWith(original);
        }
        // Live Sky scrolls inside its own scene; keep the footer in that scrollport.
        const slot = document.createElement('div');
        slot.className = 'aq-sky-site-footer-slot';
        // Legacy rules aggressively hide footers in this route. Only opt in the new footer.
        slot.style.setProperty('display','block','important');
        footer.style.setProperty('display','block','important');
        slot.append(footer);
        sky.append(slot);
        document.body.classList.add('aq-sky-footer-ready');
        const news = document.createElement('script');
        news.src = '/assets/js/home-footer-newsletter.js?v=1';
        document.head.append(news);
      }, {once:true});
      document.head.append(css);
    } catch { /* Keep the original footer if its shared replacement cannot load. */ }
  }
  buildGuideFrame();
  useSiteFooter();

  let queued = false;
  function sync() {
    queued = false;
    for (const [id,fn] of [['houses',houses],['mine',mine],['asp',angles],['planets',planets]]) {
      const panel = one('#swp-' + id);
      if (panel && !panel.hidden) fn();
    }
    transits();
    syncDivider();
  }
  function schedule() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(sync);
  }
  const observer = new MutationObserver(schedule);
  for (const id of ['swc-mine','sky-asp','swc-pgrid','swc-houses']) {
    const host = document.getElementById(id);
    if (host) observer.observe(host,{childList:true,subtree:true});
  }
  for (const id of ['swp-houses','swp-mine','swp-asp','swp-planets','swp-elem','swp-transits']) {
    const panel = document.getElementById(id);
    if (panel) observer.observe(panel,{attributes:true,attributeFilter:['hidden']});
  }
  const tabsHost = one('#swp-planets')?.parentElement;
  if (tabsHost) observer.observe(tabsHost,{childList:true});
  document.addEventListener('aq:chart-data',schedule);
  schedule();
})();
