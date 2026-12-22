/* Editorial review: retain original source details, allow bounded inline samples. */
(function () {
  'use strict';

  var section = document.getElementById('lifepath');
  if (!section) return;

  var panels = '#lifepath .lp-ed-interpretations > details, #lpresult details';
  var buttons = '#lpresult [data-lpt], #lpresult [data-lpj-open], #lpresult [data-lpa-open]';
  if(location.pathname.includes('name-numerology'))buttons+=', #lpresult [data-lpg]';
  var selectors = panels.split(', ').map(function (s) { return s + ' > summary'; }).concat(buttons).join(', ');

  // Capture both pointer and native keyboard activation before the reading sheet
  // or details control gets it, including on results rebuilt after a new calculation.
  function preventReading(e) {
    var target = e.target;
    if (target && target.closest && target.closest(selectors)) {
      e.preventDefault();
      e.stopImmediatePropagation();
    }
  }
  section.addEventListener('click', preventReading, true);
  section.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' || e.key === ' ') preventReading(e);
  }, true);

  var style = document.createElement('style');
  style.textContent = panels.split(', ').map(function (s) {
    return s + ' > :not(summary)';
  }).join(', ') + '{display:none!important}' +
    selectors + '{cursor:default!important}';
  document.head.appendChild(style);

  function markPaused() {
    section.querySelectorAll(panels).forEach(function (panel) { panel.open = false; });
    section.querySelectorAll(selectors).forEach(function (control) {
      control.setAttribute('aria-disabled', 'true');
    });
  }
  new MutationObserver(markPaused).observe(section, {childList: true, subtree: true});
  markPaused();
})();
