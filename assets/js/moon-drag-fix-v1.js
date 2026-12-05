/* سحب القمر أفقيًا كان بيسحب الصفحة معاه. الحل: touch-action:none على القمر نفسه
   + منع تمرير اللمس أثناء السحب + قفل تمرير الصفحة في الفترة دي. */
(function () {
  'use strict';
  var st = document.createElement('style');
  st.textContent = '#mn-moon,.mn-stage{touch-action:none;-webkit-user-select:none;user-select:none}' +
    '.aqm-sheet-body{overscroll-behavior:contain}' +
    'body.mn-dragging{overflow:hidden;touch-action:none}';
  document.head.appendChild(st);
  var dragging = false, prevOverflow = '';
  function start(e) {
    var t = e.target;
    if (!t || !t.closest || !t.closest('#mn-moon')) return;
    dragging = true;
    prevOverflow = document.body.style.overflow || '';
    document.body.classList.add('mn-dragging');
    document.body.style.overflow = 'hidden';
  }
  function move(e) {
    if (!dragging) return;
    if (e.cancelable) e.preventDefault();
  }
  function end() {
    if (!dragging) return;
    dragging = false;
    document.body.classList.remove('mn-dragging');
    document.body.style.overflow = prevOverflow;
  }
  document.addEventListener('pointerdown', start, true);
  document.addEventListener('touchstart', start, { capture: true, passive: true });
  document.addEventListener('pointermove', move, { capture: true, passive: false });
  document.addEventListener('touchmove', move, { capture: true, passive: false });
  document.addEventListener('pointerup', end, true);
  document.addEventListener('pointercancel', end, true);
  document.addEventListener('touchend', end, true);
  window.AQMoonDragFix = true;
})();
