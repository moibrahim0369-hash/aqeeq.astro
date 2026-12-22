/* Home carousels: reveal-on-scroll animation and a gentle auto-rotation every 3 minutes (transits row + library rows). Order and text are untouched. */
(function () {
  'use strict';
  if (document.documentElement.hasAttribute('data-aq-home-stable')) return; // This Home uses the visible forecast, transit and article shelves instead.
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var RING = 180000, lastTouch = 0, wired = new WeakSet();
  function cardsOf(t) { return Array.prototype.filter.call(t.children, function (c) { return c.nodeType === 1 && !c.classList.contains('aqh-car-btn'); }); }
  function observe(t, io) { cardsOf(t).forEach(function (c) { if (!c.__fl) { c.__fl = 1; c.classList.add('fl-c'); io.observe(c); } }); }
  function wire(t) {
    if (!t || wired.has(t)) return; wired.add(t);
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('fl-in'); } });
    }, { root: t, threshold: 0.18, rootMargin: '0px 30px 0px 30px' });
    function vis() { var r = t.getBoundingClientRect(); if (!r.width) return; cardsOf(t).forEach(function (c) { var q = c.getBoundingClientRect(); if (q.right > r.left + 8 && q.left < r.right - 8) c.classList.add('fl-in'); }); }
    t.__vis = vis;
    t.addEventListener('scroll', function () { clearTimeout(t.__fv); t.__fv = setTimeout(vis, 90); }, { passive: true });
    [300, 900, 2000, 4000].forEach(function (ms) { setTimeout(vis, ms); });
    observe(t, io); t.classList.add('fl-track');
    new MutationObserver(function () { observe(t, io); }).observe(t, { childList: true });
    ['pointerdown', 'touchstart', 'wheel', 'keydown'].forEach(function (ev) { t.addEventListener(ev, function () { lastTouch = Date.now(); }, { passive: true }); });
  }
  function rotate(t) {
    var cs = cardsOf(t); if (cs.length < 5) return;
    var n = Math.min(3, Math.floor(cs.length / 3));
    t.classList.add('fl-out');
    setTimeout(function () {
      for (var i = 0; i < n; i++) { var c = cardsOf(t)[0]; c.classList.remove('fl-in'); t.appendChild(c); }
      t.scrollTo({ left: 0, behavior: 'auto' });
      cardsOf(t).forEach(function (c) { c.classList.remove('fl-in'); });
      requestAnimationFrame(function () { t.classList.remove('fl-out'); setTimeout(function () { t.__vis && t.__vis(); }, 80); requestAnimationFrame(function () { cardsOf(t).forEach(function (c, i) { c.style.transitionDelay = (i * 45) + 'ms'; }); }); });
      setTimeout(function () { cardsOf(t).forEach(function (c) { c.style.transitionDelay = ''; }); }, 1200);
    }, reduce ? 0 : 420);
  }
  function tracks() { var rows=[document.querySelector('#hsx-tr .hsx-track')]; if (!document.documentElement.hasAttribute('data-aq-home-stable')) rows.push(document.getElementById('aqh-track'),document.getElementById('aqh-track2')); return rows.filter(Boolean); }
  function scan() { tracks().forEach(wire); }
  var sc = setInterval(scan, 700); setTimeout(function () { clearInterval(sc); setInterval(scan, 5000); }, 30000);
  window.addEventListener('hsx:tr', function () { setTimeout(scan, 50); });
  setInterval(function () {
    if (document.hidden || Date.now() - lastTouch < 20000) return;
    tracks().forEach(function (t, i) { setTimeout(function () { rotate(t); }, i * 500); });
  }, RING);
  window.__flRotate = function () { tracks().forEach(rotate); };
})();
