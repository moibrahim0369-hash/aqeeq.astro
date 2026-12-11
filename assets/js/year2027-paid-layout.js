/* Presentation only. Organize already rendered, authorized report nodes in place. */
(function () {
  'use strict';
  var result = document.getElementById('y27-result');
  if (!result || typeof MutationObserver !== 'function') return;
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
  function layout() {
    var host = result.querySelector('#y27-paid');
    if (!host) return;
    if (host.dataset.y27PaidLayout === 'true') {
      // A repeated purchase-status render replaces this reference node. Keep
      // its original location in the new hierarchy, without duplicating nav.
      var reference = host.querySelector('#y27-library');
      var download = host.querySelector('#y27-pdf');
      var footer = download && download.closest('.y27-actions');
      if (reference && footer && reference.parentNode === host && footer.parentNode === host &&
          reference.nextElementSibling !== footer) host.insertBefore(reference, footer);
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
    entries.forEach(function (entry) { nav.appendChild(button(entry.label, entry.node)); });
    if (recap) nav.appendChild(button('ملخص ٢٠٢٦', recap));
    references.forEach(function (item) { nav.appendChild(button(item[0], item[1])); });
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

  new MutationObserver(layout).observe(result, {
    childList: true, subtree: true, attributes: true, attributeFilter: ['data-lock']
  });
  layout();
})();
