/* يخفي نجمة الأربع رؤوس (السباركل) أينما ظهرت، بدون تغيير أي نص. */
(function () {
  'use strict';
  var RX = /^\s*M\s*\d+\s+\d+\s*l\s*[\d.]+\s+[\d.]+\s*L\s*\d+\s+\d+\s*l\s*-?[\d.]+\s+[\d.]+\s*L/;
  function sweep(root) {
    var selector = 'svg path[d]:not([data-ns])';
    var ps = Array.from((root.querySelectorAll ? root : document).querySelectorAll(selector));
    if (root.matches && root.matches(selector)) ps.unshift(root);
    for (var i = 0; i < ps.length; i++) {
      var p = ps[i]; p.setAttribute('data-ns', '1');
      if (RX.test(p.getAttribute('d'))) { var s = p.closest('svg'); if (s) {
          var par = s.parentElement;
          if (par && par.children.length === 1 && !par.textContent.trim()) {
            /* شارة أيقونة فقط: نبدّل النجمة بأيقونة ذهبية بسيطة (دائرة) بدل ترك الشارة فارغة */
            var vb = (s.getAttribute('viewBox') || '0 0 24 24').split(/[ ,]+/), w = parseFloat(vb[2]) || 24, k = w / 24;
            for (var q = s.querySelectorAll('path'), z = 1; z < q.length; z++) q[z].parentNode.removeChild(q[z]);
            p.setAttribute('d', 'M12 4.5a7.5 7.5 0 1 0 0 15a7.5 7.5 0 0 0 0-15zM12 9.5a2.5 2.5 0 1 0 0 5a2.5 2.5 0 0 0 0-5z');
            p.setAttribute('transform', 'scale(' + k + ')');
            p.setAttribute('fill', 'none'); p.setAttribute('stroke', 'currentColor'); p.setAttribute('stroke-width', '1.8');
            s.setAttribute('data-nsr', '1');
          } else { s.classList.add('aq-nostar'); }
        } }
    }
  }
  // A card update only needs its newly mounted SVGs, not a rescan of the entire SPA.
  var t, pending = new Set();
  function flush() {
    var nodes = Array.from(pending); pending.clear();
    nodes.forEach(function (node) {
      if (node.isConnected) sweep(node);
    });
  }
  function later(records) {
    records.forEach(function (record) {
      Array.prototype.forEach.call(record.addedNodes, function (node) {
        if (node.nodeType === 1) pending.add(node);
      });
    });
    if (!pending.size || t) return;
    t = setTimeout(function () { t = 0; flush(); }, 60);
  }
  new MutationObserver(later).observe(document.documentElement, { childList: true, subtree: true });
  sweep(document);
})();
