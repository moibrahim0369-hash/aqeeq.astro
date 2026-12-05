/* تابات مجموعات فوق مكتبة المحتوى المميز. التاب بيفلتر المكتبة كلها (مع الترقيم والعدّاد)
   لأنه بيضغط شيب التصنيف نفسه اللي المكتبة بتستخدمه — مفيش فلترة على الظاهر بس. */
(function () {
  'use strict';
  var TABS = [
    ['الكل', 'الكل'],
    ['الأبراج', 'الأبراج'],
    ['الكواكب والنقاط', 'الكواكب'],
    ['العبورات', 'العبور'],
    ['التراجعات', 'التراجعات'],
    ['قراءات لا يقولها أحد', 'حياة وأسرار'],
    ['علوم الطاقة', 'علوم الطاقة'],
    ['الرموز', 'الرموز'],
    ['الحب والعلاقات', 'الحب والعلاقات'],
    ['يوميات وهوية', 'يوميات وهوية'],
    ['العائلة والأصدقاء', 'العائلة والأصدقاء'],
    ['المال والجذب', 'المال والجذب'],
    ['التوقعات والمواسم', 'التوقعات والمواسم']
  ];
  var done = false;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  function hideFilters() {
    document.querySelectorAll('#featured-content .fc-filters').forEach(function (f) {
      f.setAttribute('data-lt-hidden', '1');
      f.style.setProperty('display', 'none', 'important');
    });
  }
  function build() {
    if (done) return true;
    var filters = document.getElementById('fc-filters');
    if (!filters) return false;
    done = true;
    // شيب مخفي لكل تاب مش موجود أصلاً، عشان نستخدم فلتر المكتبة نفسه
    TABS.forEach(function (t) {
      var key = t[1];
      if (filters.querySelector('.fc-chip[data-cat="' + key.replace(/"/g, '\\"') + '"]')) return;
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'fc-chip lt-chip-hidden';
      b.setAttribute('data-cat', key);
      b.setAttribute('aria-pressed', 'false');
      b.hidden = true;
      b.style.display = 'none';
      b.textContent = key;
      filters.appendChild(b);
    });
    var bar = document.createElement('div');
    bar.className = 'lt-bar';
    bar.setAttribute('role', 'tablist');
    bar.setAttribute('aria-label', 'مجموعات المكتبة');
    bar.innerHTML = '<div class="lt-track">' + TABS.map(function (t) {
      return '<button type="button" class="lt-tab" role="tab" data-key="' + esc(t[1]) + '" aria-selected="false">' + esc(t[0]) + '</button>';
    }).join('') + '</div>';
    hideFilters();
    var tools = filters.closest('.fc-tools') || filters;
    if (tools && tools.parentNode) tools.parentNode.insertBefore(bar, tools);
    else {
      var wrap = document.querySelector('#featured-content .fc-wrap') || filters.parentElement;
      wrap.insertBefore(bar, wrap.firstChild);
    }

    function sync() {
      var active = null;
      var pressed = filters.querySelector('.fc-chip[aria-pressed="true"]');
      if (pressed) active = pressed.getAttribute('data-cat');
      bar.querySelectorAll('.lt-tab').forEach(function (b) {
        var on = b.getAttribute('data-key') === active;
        b.setAttribute('aria-selected', on ? 'true' : 'false');
        b.classList.toggle('is-on', on);
        if (on && b.scrollIntoView) b.scrollIntoView({ block: 'nearest', inline: 'center' });
      });
    }
    bar.addEventListener('click', function (e) {
      var b = e.target.closest('.lt-tab'); if (!b) return;
      var chip = filters.querySelector('.fc-chip[data-cat="' + b.getAttribute('data-key').replace(/"/g, '\\"') + '"]');
      if (chip) chip.click();
      setTimeout(sync, 60);
    });
    filters.addEventListener('click', function () { setTimeout(sync, 60); });
    setTimeout(sync, 300);
    return true;
  }

  function boot() {
    if (build()) return;
    var n = 0, t = setInterval(function () { if (build() || ++n > 80) clearInterval(t); }, 250);
  }
  /* المكتبة بتعيد رسم نفسها عند تغيير التصنيف، فالتابات بترجع تتزرع تاني */
  function watch() {
    var host = document.getElementById('featured-content');
    if (!host || !window.MutationObserver) return;
    var pending = false;
    new MutationObserver(function () {
      if (pending) return;
      pending = true;
      setTimeout(function () {
        pending = false;
        hideFilters();
        if (document.querySelector('.lt-bar')) return;
        done = false;
        build();
      }, 120);
    }).observe(host, { childList: true, subtree: true });
  }
  window.AQLibraryTabs = { build: build, TABS: TABS };
  function start() { boot(); watch(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
