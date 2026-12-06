/* معاينة: تاب «الأنماط» جوه صفحة الخريطة الفلكية (?cpt=1) — مش شغال للزوار.
   بينقل نصوص مكتبة الأنماط (كواكب في بيوت/أبراج، الزوايا، الأزواج، التلاتات، المجموعات، حكام البيوت، الراجعة)
   من البلوك المجمّع اللي تحت الخريطة لجوه تاب بنفس شكل التابات الموجودة، وكل صف بيفتح نصه الكامل
   بنفس سلوك مكتبة النصوص. المصدر الوحيد للصفوف هو AqYouLib.patternsHtml حتى تفضل النصوص بتتحمّل عند الفتح. */
(function () {
  'use strict';
  if (!/[?&]cpt=1/.test(location.search)) return;
  if (window.__aqCpt) return;
  window.__aqCpt = true;

  /* كروت الأكورديونات: أبيض فاتح بدل الكريمي — الخلفية بس، نفس العمق والشادو والحدود */
  function recolor() {
    if (document.getElementById('aq-cpt-css')) return;
    var st = document.createElement('style'); st.id = 'aq-cpt-css';
    /* الكريمي جاي من تدرّج على الصف نفسه (linear-gradient #FFFDF7→#FAF1DC) — نلغي التدرّج ونحط أبيض فاتح */
    st.textContent = '#result .nd-list .nd-row,#result .nd-row{background:#FFFDFA!important;background-image:none!important}';
    document.head.appendChild(st);
  }

  /* قسم «ما هي الخريطة الفلكية؟» يتشال من صفحة الخريطة */
  function dropSeoBlock() {
    [].forEach.call(document.querySelectorAll('#chart h2, #chart h3, #chart h4, #chart h5'), function (h) {
      if (!/ما هي الخريطة الفلكية/.test(h.textContent || '')) return;
      var box = h.closest('section') || h.parentNode;
      if (box && box.parentNode && box.id !== 'chart') box.parentNode.removeChild(box);
      else if (h.parentNode) h.parentNode.removeChild(h);
    });
  }

  function dropDump() {
    [].forEach.call(document.querySelectorAll('.axt-pat'), function (b) {
      if (b && b.parentNode) b.parentNode.removeChild(b);
    });
  }

  function build(root) {
    var tabs = root.querySelector('.nd-tabs');
    if (!tabs || tabs.querySelector('[data-nd-tab="patterns"]')) return false;
    var lib = window.AqYouLib, ctx = window.AqeeqChartContext;
    if (!lib || !lib.patternsHtml || !ctx || !ctx.getNatal) return false;
    var mine = null;
    try { mine = ctx.getNatal(); } catch (e) { mine = null; }
    var ch = mine && (mine.ch || mine);
    if (!ch || !ch.bodies || !ch.bodies.length) return false;
    var html = '';
    try { html = lib.patternsHtml(ch) || ''; } catch (e) { html = ''; }
    if (!html) return false;

    var btn = document.createElement('button');
    btn.type = 'button'; btn.setAttribute('role', 'tab');
    btn.setAttribute('data-nd-tab', 'patterns'); btn.setAttribute('aria-selected', 'false');
    btn.textContent = 'الأنماط';
    var anchor = tabs.querySelector('[data-nd-tab="aspects"]') || tabs.lastElementChild;
    if (anchor && anchor.parentNode === tabs) anchor.insertAdjacentElement('afterend', btn); else tabs.appendChild(btn);

    var panel = document.createElement('div');
    panel.className = 'nd-main nd-stack';
    panel.setAttribute('data-nd-panel', 'patterns');
    panel.hidden = true;
    panel.innerHTML = html;
    var asp = root.querySelector('[data-nd-panel="aspects"]');
    if (asp) asp.insertAdjacentElement('afterend', panel); else tabs.parentNode.appendChild(panel);

    btn.addEventListener('click', function () {
      [].forEach.call(root.querySelectorAll('.nd-tabs [data-nd-tab]'), function (t) {
        t.setAttribute('aria-selected', t === btn ? 'true' : 'false');
      });
      [].forEach.call(root.querySelectorAll('[data-nd-panel]'), function (p) {
        var on = p.getAttribute('data-nd-panel') === 'patterns';
        p.hidden = !on;
        if (on) { p.classList.remove('nd-anim'); void p.offsetWidth; p.classList.add('nd-anim'); }
      });
    });
    root.setAttribute('data-cpt', '1');
    dropDump();
    recolor();
    dropSeoBlock();
    return true;
  }

  function scan() {
    var root = document.querySelector('#result .nd-root');
    if (!root || root.hidden) return;
    if (root.getAttribute('data-cpt') === '1') { dropDump(); return; }
    if (!window.AqYouLib || !window.AqYouLib.loadPatterns) return;
    /* loadPatterns بترجع false لو التحميل جاري؛ بنحاول build في كل دورة برضه،
       وbuild بيرجع false لو patternsHtml لسه فاضية فبنعيد في الدورة اللي بعدها */
    try { window.AqYouLib.loadPatterns(); } catch (e) {}
    build(root);
  }

  var n = 0, iv = setInterval(function () { scan(); if (++n > 80) clearInterval(iv); }, 900);
  document.addEventListener('click', function () { setTimeout(scan, 700); }, true);
})();
