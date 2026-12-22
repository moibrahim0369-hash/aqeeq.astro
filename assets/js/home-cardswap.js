/* Home: swap the system cards with the compatibility cards.
   Smooth carousel: the slides follow the finger, a flick or a pull past a fifth of the width
   commits, and the loop is continuous (last -> first keeps moving the same way, it never runs
   backwards through the other slides). Auto 10s + swipe + dots. */
(function () {
  if(document.documentElement.hasAttribute('data-aq-native-performance')&&/^\/live-sky(?:\/|$)/.test(location.pathname))return;
  var wrap = document.getElementById('aqh-cardswap');
  var track = document.getElementById('aqh-cardswap-track');
  if (!wrap || !track) return;
  var slides = Array.prototype.slice.call(track.children);
  var dots = Array.prototype.slice.call(wrap.querySelectorAll('.aqh-cardswap-dots button'));
  var N = Math.max(1, slides.length);
  var v = 0;                 /* virtual index: grows without wrapping, so motion is always continuous */
  var stopped = false, timer = null, AUTO_MS = 10000;
  var start = null, swallowClick = false, dragging = false;
  var DUR = 520, EASE = 'cubic-bezier(.22,.7,.2,1)';

  function sgn() { return getComputedStyle(document.documentElement).direction === 'rtl' ? 1 : -1; }
  function width() { return wrap.getBoundingClientRect().width || 1; }

  /* put each slide at the virtual position nearest to v, so both neighbours are always in place */
  function place() {
    var s = sgn();
    slides.forEach(function (el, k) {
      var wraps = Math.round((v - k) / N);
      el.style.translate = wraps ? (-s * N * wraps * 100) + '% 0' : '';
    });
  }
  function paint(extraPx, animate) {
    track.style.transition = animate ? 'transform ' + DUR + 'ms ' + EASE : 'none';
    track.style.transform = 'translate3d(calc(' + (sgn() * v * 100) + '% + ' + extraPx + 'px),0,0)';
    var cur = ((v % N) + N) % N;
    dots.forEach(function (d, i) { d.classList.toggle('on', i === cur); });
  }
  function go(to, animate) {
    v = to;
    place();
    paint(0, animate !== false);
  }
  function startAuto() {
    if (stopped || timer) return;
    timer = setInterval(function () { go(v + 1); }, AUTO_MS);
  }
  function stop() {
    stopped = true;
    if (timer) { clearInterval(timer); timer = null; }
  }

  dots.forEach(function (d, k) {
    d.addEventListener('click', function () {
      stop();
      var cur = ((v % N) + N) % N;
      var diff = k - cur;
      if (diff > N / 2) diff -= N; else if (diff < -N / 2) diff += N;
      go(v + diff);
    });
  });

  track.addEventListener('dragstart', function (e) { e.preventDefault(); });

  track.addEventListener('pointerdown', function (e) {
    if (e.button !== undefined && e.button > 0) return;
    stop();
    place();
    start = { id: e.pointerId, x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, t: Date.now(), locked: false };
    dragging = false;
    try { track.setPointerCapture(e.pointerId); } catch (err) {}
  });

  track.addEventListener('pointermove', function (e) {
    if (!start || e.pointerId !== start.id) return;
    start.lx = e.clientX; start.ly = e.clientY;
    var dx = e.clientX - start.x, dy = e.clientY - start.y;
    if (!dragging) {
      if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) dragging = true;
      else return;
    }
    paint(dx, false);          /* the cards follow the finger */
  }, { passive: true });

  function finish(e, cancelled) {
    if (!start || (e && e.pointerId !== undefined && e.pointerId !== start.id)) return;
    var x = (e && e.clientX) || start.lx, y = (e && e.clientY) || start.ly;
    var dx = x - start.x, dy = y - start.y;
    var dt = Math.max(1, Date.now() - start.t);
    start = null;
    var wasDragging = dragging;
    dragging = false;
    var horizontal = Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(dy) * (cancelled ? 2 : 1);
    if (!horizontal) { if (wasDragging) go(v); return; }
    swallowClick = true;
    setTimeout(function () { swallowClick = false; }, 400);
    var fast = Math.abs(dx) / dt > 0.35;
    var far = Math.abs(dx) > width() * 0.2;
    if (fast || far) go(dx * sgn() > 0 ? v + 1 : v - 1);   /* RTL: the next card waits on the left, so the finger pulls it in by moving right */
    else go(v);
  }
  track.addEventListener('pointerup', function (e) { finish(e, false); });
  track.addEventListener('pointercancel', function (e) { finish(e, true); });
  wrap.addEventListener('lostpointercapture', function () { if (start && !dragging) start = null; });

  wrap.addEventListener('click', function (e) {
    if (swallowClick) { e.preventDefault(); e.stopPropagation(); swallowClick = false; }
  }, true);

  window.addEventListener('resize', function () { paint(0, false); });
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { if (timer) { clearInterval(timer); timer = null; } }
    else startAuto();
  });

  place();
  paint(0, false);
  if (/[?&]aqswap=([0-9])\b/.test(location.search)) { stopped = true; go(+RegExp.$1, false); }
  startAuto();
})();
