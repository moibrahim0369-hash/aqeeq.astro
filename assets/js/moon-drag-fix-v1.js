/* The Moon changes day when dragged; the reading sheet itself never pans
   sideways. Keep ordinary vertical swipes and the native date slider. */
(function () {
  'use strict';
  var st = document.createElement('style');
  st.textContent = 'html:has(body > .mn-sheet:not([hidden])),html:has(body > .mn-sheet:not([hidden])) body{overflow:hidden!important;overscroll-behavior:none!important}' +
    '.mn-sheet:not([hidden]) .aqm-sheet-body{overscroll-behavior:contain!important}' +
    '.mn-sheet #mn-moon,.mn-sheet .mn-stage{touch-action:pan-y pinch-zoom!important;-webkit-user-select:none;user-select:none}';
  document.head.appendChild(st);

  var start = null;
  document.addEventListener('touchstart', function (e) {
    start = null;
    if (e.touches.length !== 1 || !e.target.closest ||
        !e.target.closest('.mn-sheet:not([hidden])') || e.target.closest('input[type="range"]')) return;
    var t = e.touches[0];
    start = { x:t.clientX, y:t.clientY, id:t.identifier, axis:null };
  }, {capture:true, passive:true});
  document.addEventListener('touchmove', function (e) {
    if (!start || e.touches.length !== 1) { start = null; return; }
    var t = e.touches[0];
    if (t.identifier !== start.id) { start = null; return; }
    if (!start.axis) {
      var x = Math.abs(t.clientX - start.x), y = Math.abs(t.clientY - start.y);
      if (Math.max(x, y) < 6) return;
      start.axis = x > y ? 'x' : 'y';
    }
    if (start.axis === 'x' && e.cancelable) e.preventDefault();
  }, {capture:true, passive:false});
  function reset() { start = null; }
  document.addEventListener('touchend', reset, true);
  document.addEventListener('touchcancel', reset, true);
  window.AQMoonDragFix = true;
})();
