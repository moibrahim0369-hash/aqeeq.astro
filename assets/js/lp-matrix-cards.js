/* مسار الحياة: طبقة عرض أخيرة — بتسيب النصوص زي ما هي بالحرف وتظبط الشكل بس:
   كروت بيضاء زجاجية في عمود واحد، فواصل أقسام، وعناوين فرعية ونقط مرتبة.
   مفيش أي حساب ولا أي نص بيتغيّر أو بيتشال. */
(function () {
  'use strict';
  var res = document.getElementById('lpresult');
  if (!res) return;

  function divider(txt) {
    var d = document.createElement('div');
    d.className = 'lpm-div';
    d.textContent = txt;
    return d;
  }

  /* نقط «•» جوه الفقرة تتحول لعناوين فرعية أو قوائم نقط، بنفس كلمات النص */
  function tidy(body) {
    if (!body || body.getAttribute('data-lpm') === '1') return;
    body.setAttribute('data-lpm', '1');
    [].slice.call(body.querySelectorAll('p')).forEach(function (p) {
      if (p.closest('.lpa-rows, .aqeq-pc-grid, .lpa-row, li')) return;
      if (p.querySelector('a, button, input, select, textarea, img, svg')) return;
      var t = (p.textContent || '').replace(/\s+/g, ' ').trim();
      if (!t) return;
      var m = /^[•●▪◦]\s*/.exec(t);
      if (m) {
        var rest = t.replace(/^[•●▪◦]\s*/, '');
        if (rest.length < 120 && /[:：]\s*$/.test(rest)) {
          p.textContent = rest;
          p.classList.add('lpm-h');
        } else {
          var ul = document.createElement('ul');
          ul.className = 'lpm-ul';
          var li = document.createElement('li');
          li.textContent = rest;
          ul.appendChild(li);
          p.parentNode.replaceChild(ul, p);
        }
        return;
      }
      if (t.length < 95 && /[:：]\s*$/.test(t) && !p.querySelector('b, strong')) {
        p.classList.add('lpm-h');
      }
    });
  }

  function run() {
    if (!res.querySelector('.lpa-card, details.lp-section')) return;
    res.classList.add('lpm-on');

    /* 1) الكروت الستة القصيرة: فاصل «لمحة سريعة عن خريطتك» فوقهم */
    var quickStack = res.querySelector('.aq-lp-blueprint-summary .lpa-stack');
    var quickVisible = quickStack && quickStack.offsetParent !== null;
    if (quickVisible && !res.querySelector('[data-lpm-div="quick"]')) {
      var dq = divider('لمحة سريعة عن خريطتك');
      dq.setAttribute('data-lpm-div', 'quick');
      quickStack.parentNode.insertBefore(dq, quickStack);
    }

    /* 2) الأقسام الإضافية: فاصل «أقسام إضافية من خريطتك» فوقهم */
    var pinn = res.querySelector('.aq-lp-pinnacles-wrap') || res.querySelector('.aqeq-pc-wrap');
    if (pinn && pinn.offsetParent !== null && pinn.querySelector('details') && !res.querySelector('[data-lpm-div="extra"]')) {
      var de = divider('أقسام إضافية من خريطتك');
      de.setAttribute('data-lpm-div', 'extra');
      pinn.parentNode.insertBefore(de, pinn);
    }

    /* 2b) شبكة lpg: عمود واحد بالستايل المتفق عليه (inline عشان يغلب أي قاعدة في الموقع) */
    [].slice.call(res.querySelectorAll('.lpg')).forEach(function (g) {
      g.style.setProperty('display', 'block', 'important');
      g.style.setProperty('grid-template-columns', '1fr', 'important');
    });

    /* 3) الكروت تتفتح في مكانها (أكورديون) مش في نافذة سفلية، وأول كارت في كل مجموعة مفتوح */
    var groups = [
      res.querySelectorAll('.aq-lp-blueprint-summary details.lpa-card'),
      res.querySelectorAll('.lp-sections details.lp-section'),
      res.querySelectorAll('.aqeq-pc-wrap details.lpa-card')
    ];
    groups.forEach(function (g) {
      [].slice.call(g).forEach(function (d, i) {
        d.classList.remove('lpc-row');
        d.removeAttribute('data-lpc');
        if (!d.hasAttribute('data-lpm-open')) {
          d.setAttribute('data-lpm-open', '1');
          d.open = i === 0;
        }
      });
    });

    /* 4) تنسيق جوه الكروت */
    [].slice.call(res.querySelectorAll('.lpa-body, .lp-sec-body')).forEach(tidy);
  }

  var t = 0;
  function schedule() { clearTimeout(t); t = setTimeout(run, 120); }
  new MutationObserver(schedule).observe(res, { childList: true, subtree: true });
  run();
  setTimeout(run, 600);
  setTimeout(run, 1800);
})();

/* ٥) الصفوف تفتح بانل زجاجي في مكانها بدل المودال — نفس نص الموقع بالحرف، من غير أي تغيير */
(function () {
 'use strict';
 try {
 var res = document.getElementById('lpresult');
 if (!res) return;
 var cache = {}, openKind = null;

 var css = document.createElement('style');
 css.textContent = '#lpresult .lpm-panel{background:#FFFEFA;border:1px solid rgba(198,168,124,.28);border-radius:20px;box-shadow:0 10px 30px rgba(80,60,30,.07);padding:18px 20px;margin:8px 0 14px;color:#2f2a24;font-size:15.5px;line-height:2;text-align:right}' +
 '#lpresult .lpm-panel[hidden]{display:none!important}' +
 '#lpresult .lpm-panel p{margin:0 0 10px}' +
 '#lpresult .lpm-panel .lpm-h{font-family:Amiri,serif;font-weight:700;font-size:17px;color:#7b2a2a;margin:16px 0 6px}' +
 '#lpresult .lpm-panel ul.lpm-ul{margin:0 0 12px;padding-inline-start:20px}' +
 '#lpresult .lpm-panel ul.lpm-ul li{margin:0 0 6px}' +
 '#lpresult .lpm-panel table{width:100%;border-collapse:collapse;margin:10px 0}' +
 '#lpresult .lpm-panel td,#lpresult .lpm-panel th{border:1px solid rgba(198,168,124,.3);padding:6px 8px}' +
 '#lpresult .lpg-row[aria-expanded="true"]{background:#FFFEFA}';
 document.head.appendChild(css);

 function panelFor(row) {
 var p = row.nextElementSibling;
 if (p && p.className && String(p.className).indexOf('lpm-panel') > -1) return p;
 p = document.createElement('div');
 p.className = 'lpm-panel';
 p.hidden = true;
 row.parentNode.insertBefore(p, row.nextSibling);
 return p;
 }

 function tidy(root) {
 [].slice.call(root.querySelectorAll('p')).forEach(function (p) {
 if (p.closest('.lpa-rows, .aqeq-pc-grid, .lpa-row, li, table')) return;
 var t = (p.textContent || '').replace(/\s+/g, ' ').trim();
 if (!t) return;
 var m = /^[•●▪◦]\s*/.exec(t);
 if (m) {
 var rest = t.replace(/^[•●▪◦]\s*/, '');
 if (rest.length < 120 && /[:：]\s*$/.test(rest)) { p.textContent = rest; p.classList.add('lpm-h'); }
 else {
 var ul = document.createElement('ul'); ul.className = 'lpm-ul';
 var li = document.createElement('li'); li.textContent = rest; ul.appendChild(li);
 p.parentNode.replaceChild(ul, p);
 }
 } else if (t.length < 95 && /[:：]\s*$/.test(t) && !p.querySelector('b, strong')) {
 p.classList.add('lpm-h');
 }
 });
 }

 function hideSheet() {
 var s = document.querySelector('.aqm-sheet.lps-sheet');
 if (s) s.style.setProperty('display', 'none', 'important');
 document.body.style.removeProperty('overflow');
 document.documentElement.style.removeProperty('overflow');
 }

 function show(row, panel, kind) {
 if (openKind === kind && !panel.hidden) {
 panel.hidden = true; row.setAttribute('aria-expanded', 'false'); openKind = null; return;
 }
 [].slice.call(document.querySelectorAll('#lpresult .lpm-panel')).forEach(function (x) { x.hidden = true; });
 [].slice.call(document.querySelectorAll('#lpresult .lpg-row')).forEach(function (x) { x.setAttribute('aria-expanded', 'false'); });
 if (cache[kind]) { panel.innerHTML = cache[kind]; tidy(panel); }
 panel.hidden = false;
 row.setAttribute('aria-expanded', 'true');
 openKind = kind;
 }

 document.addEventListener('click', function (e) {
 var row = e.target && e.target.closest ? e.target.closest('.lpg-row') : null;
 if (!row || !res.contains(row)) return;
 var kind = row.getAttribute('data-lpg') || ('k' + [].indexOf.call(document.querySelectorAll('#lpresult .lpg-row'), row));
 var panel = panelFor(row);
 if (cache[kind]) { e.preventDefault(); e.stopImmediatePropagation(); show(row, panel, kind); return; }
 /* أول مرة: نخلي الموقع يبني الشيت، نلقط نصه، نخفيه قبل الرسم، ونعرضه في البانل */
 var done = false;
 var mo = new MutationObserver(function () {
 if (done) return;
 var s = document.querySelector('.aqm-sheet.lps-sheet');
 var body = s && s.querySelector('.lps-body');
 if (!body) return;
 done = true; mo.disconnect();
 cache[kind] = body.innerHTML;
 hideSheet();
 panel.innerHTML = cache[kind]; tidy(panel);
 });
 mo.observe(document.body, { childList: true, subtree: true });
 show(row, panel, kind);
 setTimeout(function () { if (!done) { done = true; mo.disconnect(); hideSheet(); } }, 3000);
 }, true);
 } catch (err) {}
})();
