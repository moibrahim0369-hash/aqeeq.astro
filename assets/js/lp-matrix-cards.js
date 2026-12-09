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
