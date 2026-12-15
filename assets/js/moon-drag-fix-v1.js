/* Keep the page fixed while the Moon sheet is visible. The Moon accepts a
   horizontal pointer drag; a vertical swipe scrolls the sheet, not the page. */
(function () {
  'use strict';
  var st = document.createElement('style');
  st.textContent = 'html:has(body > .mn-sheet:not([hidden])),html:has(body > .mn-sheet:not([hidden])) body{overflow:hidden!important;overscroll-behavior:none!important}' +
    '.mn-sheet:not([hidden]) .aqm-sheet-body{overscroll-behavior:contain!important}' +
    '.mn-sheet #mn-moon,.mn-sheet .mn-stage{touch-action:pan-y!important;-webkit-user-select:none;user-select:none}';
  document.head.appendChild(st);
  window.AQMoonDragFix = true;
})();
