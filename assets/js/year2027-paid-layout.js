/* Presentation only. Organize already rendered, authorized report nodes in place. */
(function () {
  'use strict';
  var result = document.getElementById('y27-result');
  if (!result || typeof MutationObserver !== 'function') return;
  var section = result.closest('#year2027');
  if (!section) return;
  var param = 'y27-section';
  var keys = ['ruling-period','saturn','relationships','cautions','work-and-money','months','year-pledge'];
  var extraKeys = ['recap-2026','chart','birth-data','detailed-calendar','other-transits'];
  var homeTitle = '';
  var active = null, currentHost = null, lastControl = null, bannerSeen = null;

  function requested() {
    var key = new URL(location.href).searchParams.get(param);
    return keys.concat(extraKeys).indexOf(key) > -1 ? key : '';
  }
  function href(key) {
    var url = new URL(location.href);
    if (key) url.searchParams.set(param, key);
    else url.searchParams.delete(param);
    return url.pathname + url.search + '#year2027';
  }
  function onReport() {
    return location.hash === '#year2027' ||
      (/^\/vedic-year-2027\/?$/.test(location.pathname) && !location.hash);
  }
  function top() {
    var body = section.closest('main');
    var persist = body && body.scrollTop;
    if (persist) body.scrollTop = 0;
    section.scrollTop = 0;
    window.scrollTo(0, 0);
  }
  function openedRows() {
    var host = result.querySelector('#y27-paid[data-y27-paid-layout="true"]');
    return host ? Array.from(host.querySelectorAll(':scope > details[data-y27-page]')) : [];
  }
  function sectionLink(label, key, extra) {
    var a = text('a', label, extra || 'y27-paid-jump');
    a.href = href(key);
    a.dataset.y27RouteLink = key;
    return a;
  }
  function showRoute(focus) {
    var key = onReport() ? requested() : '';
    var available = openedRows();
    var row = available.find(function (node) { return node.dataset.y27Page === key; });
    var notice = section.querySelector('.y27-section-reopen');
    if (notice) notice.hidden = !key || !!row || !result.hidden;
    var host = row ? row.parentNode : null;
    if (active && active !== row) { active.open = false; active.classList.remove('y27-section-active'); }
    if (currentHost && currentHost !== host) {
      currentHost.removeAttribute('data-y27-section-view');
      currentHost.querySelectorAll('.y27-page-control').forEach(function (n) { n.remove(); });
    }
    section.classList.toggle('y27-section-view', !!row);
    if (row === active && host === currentHost && !focus) return;
    var returning = active && !row;
    active = row || null;
    currentHost = host;
    if (row) {
      host.querySelectorAll('.y27-page-control').forEach(function (n) { n.remove(); });
      host.dataset.y27SectionView = key;
      var j = available.indexOf(row);
      var controls = document.createElement('header');
      controls.className = 'y27-page-control y27-page-head';
      var counter = text('p', 'القسم ' + (j + 1).toLocaleString('ar-EG') + ' من ' + available.length.toLocaleString('ar-EG'));
      var head = text('h2', title(row), 'y27-page-title');
      head.tabIndex = -1;
      controls.append(counter, head, sectionLink('كل أقسام التقرير', '', 'y27-page-index-link'));
      host.insertBefore(controls, row);
      var nav = document.createElement('nav');
      nav.className = 'y27-page-control y27-page-nav';
      nav.setAttribute('aria-label', 'أقسام التقرير');
      if (j > 0) nav.appendChild(sectionLink('السابق: ' + title(available[j - 1]), available[j - 1].dataset.y27Page));
      if (j < available.length - 1) nav.appendChild(sectionLink('التالي: ' + title(available[j + 1]), available[j + 1].dataset.y27Page));
      if (nav.children.length) host.insertBefore(nav, row.nextSibling);
      row.classList.add('y27-section-active');
      row.open = true;
      if (!homeTitle) homeTitle = document.title;
      document.title = title(row) + ' | تقرير عقيق 2027';
      if (focus) head.focus({preventScroll:true});
      top();
    } else {
      if (returning && homeTitle) { document.title = homeTitle; homeTitle = ''; }
      if (focus && returning && lastControl && lastControl.isConnected) lastControl.focus();
    }
  }

  function resultFrame() {
    var banner = result.querySelector('.y27-banner');
    var display = onReport() && !result.hidden && !!banner;
    document.documentElement.classList.toggle('y27-reading-mode', display);
    section.classList.toggle('y27-reading-mode', display);
    if (banner && banner !== bannerSeen) {
      bannerSeen = banner;
      var field = section.querySelector('#y27-name');
      var caption = banner.querySelector('.y27b-cap > b');
      var name = field && field.value.trim();
      if (caption && (name || caption.textContent.trim() === 'صديق عقيق')) {
        caption.textContent = name || 'قراءتك الشخصية';
        caption.dir = 'auto';
      }
      if (display) requestAnimationFrame(top);
    }
  }

  function update() {
    resultFrame();
    arrange();
    var changed = syncRows();
    showRoute(changed && !!requested());
  }

  function route(key, control) {
    if (control && !requested()) lastControl = control;
    if (key !== requested()) history.pushState(history.state, '', href(key));
    showRoute(true);
  }
  function intercept(event) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    var link = event.target.closest('[data-y27-route-link]');
    var summary = event.target.closest('summary');
    var row = summary && summary.parentElement;
    var key = link ? link.dataset.y27RouteLink :
      row && row.matches('details[data-y27-page]') && row.dataset.y27Page;
    if (key === null || key === undefined || key === false) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    route(key, link || summary);
  }

  function syncRows() {
    var host = result.querySelector('#y27-paid[data-y27-paid-layout="true"]');
    if (!host) return false;
    var changed = false;
    Array.from(host.querySelectorAll(':scope > details.y27-acc')).forEach(function(row) {
      var node = row.querySelector('[data-y27-section]');
      var key = node ? keys[Number(node.dataset.y27Section)] :
        row.hasAttribute('data-y27-closing') || row.querySelector('[data-y27-closing]') ? 'recap-2026' :
        row.classList.contains('y27-mapacc') ? 'chart' :
        row.id === 'y27-profile' || row.querySelector('#y27-profile') ? 'birth-data' :
        row.id === 'y27-months-detail' || row.querySelector('#y27-months-detail') ? 'detailed-calendar' :
        row.id === 'y27-library' ? 'other-transits' : '';
      if (!key || row.dataset.y27Page === key) return;
      row.dataset.y27Page = key;
      changed = true;
      var summary = row.querySelector('summary');
      if (summary) {
        summary.removeAttribute('aria-haspopup');
        summary.removeAttribute('aria-expanded');
      }
    });
    return changed;
  }

  var core = [
    ['0', 'الفترة الحاكمة', 'الفترة التي تحكم سنتك'],
    ['1', 'عبور زحل', 'ثقل زحل على قمرك'],
    ['2', 'العلاقات', 'علاقاتك الكارمية'],
    ['3', 'نقاط الحذر', 'نقاط الحذر وكيف تتجاوزها'],
    ['4', 'العمل والمال', 'أفضل مسار للعمل والمال'],
    ['5', 'أشهر ٢٠٢٧', 'أشهر سنتك'],
    ['6', 'ميثاق السنة', 'ميثاقك لعام 2027']
  ];

  function title(row) {
    var label = row.querySelector('summary .y27-t');
    return label && label.firstChild ? label.firstChild.textContent.trim() : '';
  }
  function text(tag, value, css) {
    var el = document.createElement(tag);
    if (css) el.className = css;
    el.textContent = value;
    return el;
  }
  function button(label, target, pdf) {
    var control = text('button', label, 'y27-paid-jump');
    control.type = 'button';
    control.addEventListener('click', function () {
      var row = target.isConnected ? target : target.id && document.getElementById(target.id);
      var to = row && (pdf ? row : row.querySelector('summary'));
      if (!to || !to.isConnected) return;
      if (pdf) {
        to.scrollIntoView({ block: 'center' });
        to.focus({ preventScroll: true });
      } else {
        // Use the report's own detail sheet (including focus, close and next).
        to.click();
      }
    });
    return control;
  }
  function insertHeading(host, anchor, label) {
    host.insertBefore(text('h3', label, 'y27-paid-divider'), anchor);
  }
  function arrange() {
    var host = result.querySelector('#y27-paid');
    if (!host) return;
    if (host.dataset.y27PaidLayout === 'true') {
      // A repeated purchase-status render replaces this reference node. Keep
      // its original location in the new hierarchy, without duplicating nav.
      var reference = host.querySelector('#y27-library');
      var download = host.querySelector('#y27-pdf');
      var footer = download && download.closest('.y27-actions');
      if (reference && footer && reference.parentNode === host && footer.parentNode === host &&
          reference.nextElementSibling !== footer && !host.hasAttribute('data-y27-section-view')) host.insertBefore(reference, footer);
      return;
    }
    var rows = Array.prototype.slice.call(host.children).filter(function (row) {
      return row.matches('details.y27-acc');
    });
    var find = function (selector, prefix) {
      return rows.find(function (row) {
        return row.matches(selector) ||
          !!row.querySelector(selector) ||
          (!!prefix && title(row).indexOf(prefix) === 0);
      });
    };
    var entries = core.map(function (item) {
      return { label: item[1], node: find('[data-y27-section="' + item[0] + '"]', item[2]) };
    });
    // The existing successful renderer changes these originally locked rows
    // to data-lock=open and replaces placeholders with the full reading.
    // Never reorganize a locked/free result or trigger a purchase/check.
    if (!entries.every(function (entry) {
      return entry.node && entry.node.dataset.lock === 'open';
    })) return;
    var pdf = host.querySelector('#y27-pdf');
    var renderedPaid = host.querySelector(
      '[data-y27-section] .y27-complete-entry, [data-y27-section] .y27-period, [data-y27-section] .y27-covenant'
    );
    if (!pdf || !renderedPaid) return;
    var pdfActions = pdf.closest('.y27-actions');
    var anchor = pdfActions && pdfActions.parentNode === host ? pdfActions : null;
    var recap = find('[data-y27-closing]', 'ملخص 2026');
    var references = [
      ['تفاصيل الخريطة', find('.y27-mapacc')],
      ['بيانات الميلاد', find('#y27-profile')],
      ['التقويم المفصّل', find('#y27-months-detail')],
      ['بقية العبورات', find('#y27-library')]
    ].filter(function (item) { return item[1]; });

    host.dataset.y27PaidLayout = 'true';
    var overview = document.createElement('section');
    overview.className = 'y27-paid-overview';
    overview.setAttribute('aria-labelledby', 'y27-paid-overview-heading');
    var head = text('h3', 'سنتك في لمحة');
    head.id = 'y27-paid-overview-heading';
    overview.appendChild(head);
    var glance = result.querySelector('.y27-glance');
    if (glance) overview.appendChild(glance); // existing computed cards, not derived copy
    var nav = document.createElement('nav');
    nav.className = 'y27-paid-nav';
    nav.setAttribute('aria-label', 'التنقّل داخل تقرير ٢٠٢٧');
    entries.forEach(function (entry, i) { nav.appendChild(sectionLink(entry.label, keys[i])); });
    if (recap) nav.appendChild(sectionLink('ملخص ٢٠٢٦', 'recap-2026'));
    var refKeys = {'تفاصيل الخريطة':'chart','بيانات الميلاد':'birth-data','التقويم المفصّل':'detailed-calendar','بقية العبورات':'other-transits'};
    references.forEach(function (item) { nav.appendChild(sectionLink(item[0], refKeys[item[0]])); });
    nav.appendChild(button('انتقل إلى تنزيل الملف', pdf, true));
    result.insertBefore(overview, host);
    result.insertBefore(nav, host);

    var hint = result.querySelector('.y27-hint');
    if (hint) hint.hidden = true;
    insertHeading(host, anchor, 'محاور قراءتك');
    entries.forEach(function (entry) { host.insertBefore(entry.node, anchor); });
    if (recap) {
      insertHeading(host, anchor, 'قبل بداية السنة');
      host.insertBefore(recap, anchor);
    }
    if (references.length) {
      insertHeading(host, anchor, 'مراجع وتفاصيل إضافية');
      references.forEach(function (item) { host.insertBefore(item[1], anchor); });
    }
  }

  var resume = text('p', 'لفتح هذا القسم، افتح تقريرك بالبيانات نفسها أولًا. الرابط وحده لا يعرض القراءة.', 'y27-section-reopen');
  resume.setAttribute('role', 'status');
  resume.hidden = true;
  var form = section.querySelector('#y27-form');
  if (form) form.before(resume);
  if (requested()) {
    var robots = document.createElement('meta');
    robots.name = 'robots';
    robots.content = 'noindex, nofollow';
    document.head.appendChild(robots);
  }
  result.addEventListener('click', intercept, true);
  new MutationObserver(update).observe(result, {
    childList: true, subtree: true, attributes: true, attributeFilter: ['data-lock', 'hidden']
  });
  window.addEventListener('hashchange', update);
  window.addEventListener('popstate', function () { update(); });
  update();
})();


/* Keep the two premium entry forms visually aligned with the current chart
   calculators. Native date controls inherit the document locale on Android,
   so set an explicit Latin-numeral locale only for these date values. */
(function () {
  'use strict';
  function card(title, copy, className) {
    var section = document.createElement('section');
    section.className = 'aq-premium-explainer ' + className;
    section.innerHTML = '<h3>' + title + '</h3><p>' + copy + '</p>';
    return section;
  }
  function prepareDate(id) {
    var input = document.getElementById(id);
    if (!input) return;
    input.lang = 'en-GB';
    input.dir = 'ltr';
    input.inputMode = 'numeric';
    input.classList.add('aq-premium-date');
  }
  function mount() {
    prepareDate('y27-date');
    prepareDate('kt-date');

    var yearForm = document.getElementById('y27-form');
    if (yearForm && !document.getElementById('y27-seo-explainer')) {
      var yearCopy = 'تُبنى القراءة على خريطة الميلاد الفيدية: الطالع والقمر، وفترات الداشا، وعبور الكواكب البطيئة خلال السنة. لذلك لا تكتفي ببرج واحد، بل تربط توقيت السنة بالعمل والعلاقة والبيت بحسب بياناتك أنت.';
      var yearCard = card('كيف يُقرأ تقرير 2027 الفيدي؟', yearCopy, 'aq-premium-explainer--year');
      yearCard.id = 'y27-seo-explainer';
      yearForm.insertAdjacentElement('afterend', yearCard);
    }

    var karmic = document.getElementById('kt-explain');
    if (karmic && !document.getElementById('kt-seo-explainer')) {
      var karmicCopy = 'في منهج مصفوفة القدر، الذيل الكارمي هو ثلاثة أرقام من تاريخ الميلاد تُقرأ كخيط متكرر: الجذر الذي يبدأ منه النمط، وما يتفرع عنه في العلاقات والعمل، ثم الصورة التي تظهر في اختياراتك اليومية. الهدف ليس الحكم عليك، بل تسمية الدرس كي تتعامل معه بوعي.';
      var karmicCard = card('كيف يظهر الذيل الكارمي في يومك؟', karmicCopy, 'aq-premium-explainer--karmic');
      karmicCard.id = 'kt-seo-explainer';
      karmic.appendChild(karmicCard);
    }

    if (!document.getElementById('aq-premium-entry-style')) {
      var css = document.createElement('style');
      css.id = 'aq-premium-entry-style';
      css.textContent = '.aq-premium-date{font-family:ui-monospace,SFMono-Regular,Consolas,monospace!important;direction:ltr!important;text-align:left!important;font-variant-numeric:lining-nums tabular-nums}.aq-premium-explainer{margin:18px auto 0;max-width:680px;padding:17px 18px;border:1px solid rgba(183,138,82,.35);border-radius:18px;background:rgba(255,253,248,.78);box-shadow:0 10px 24px rgba(74,18,36,.07);color:#3a2a2a;text-align:right}.aq-premium-explainer h3{margin:0 0 7px;color:#6b1e34;font-size:1.04rem;line-height:1.55}.aq-premium-explainer p{margin:0;line-height:1.95;font-size:.94rem}.aq-premium-explainer--year{border-inline-start:4px solid #6b1e34}.aq-premium-explainer--karmic{border-inline-start:4px solid #b78a52}@media(max-width:600px){.aq-premium-explainer{margin-top:14px;padding:15px 14px;border-radius:15px}.aq-premium-explainer p{font-size:.9rem;line-height:1.9}}';
      document.head.appendChild(css);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount, { once: true });
  else mount();
})();
