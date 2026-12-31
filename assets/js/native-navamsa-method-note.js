/* Keep the original Varga methodology note when the standalone D9 chart
   redraws its own children. This never creates a note or changes its wording;
   only the original note removed from the still-active card can be restored. */
(() => {
  'use strict';
  const canonical = () =>
    /^\/vedic-d9-navamsa\/(?:index\.html)?$/.test(location.pathname) &&
    window.AqNativeRoute?.hash === '#astro-maps/sidereal' &&
    window.AqNativeRoute.params?.vedic === 'c:9' &&
    !['vedic','legacy','print','pdf','embed','download','checkout','payment','result'].some(k => new URLSearchParams(location.search).has(k));
  if (!canonical()) return;
  function install() {
    const root = document.getElementById('eam-content');
    if (!root || root.__aqNavamsaMethodNote) return;
    root.__aqNavamsaMethodNote = true;
    const observer = new MutationObserver(records => {
      if (!root.isConnected) { observer.disconnect(); return; }
      if (!canonical() || location.hash !== '#astro-maps/sidereal') return;
      for (const record of records) {
        const card = record.target;
        if (card.nodeType !== 1 || !card.isConnected || !card.matches('.vc-card') ||
            !card.closest('#eam-result[data-vh="c:9"] details[data-vh-g="c:9"].vc-detail-flat')) continue;
        const note = [...record.removedNodes].find(n => n.nodeType === 1 && n.matches('p.aq-varga-method.eam-note'));
        if (!note || card.querySelector('.aq-varga-method')) continue;
        const wrap = card.querySelector(':scope > .vc-chartwrap');
        if (!wrap?.querySelector('svg.vc-svg')) continue;
        // A genuine chart redraw replaces the chart wrapper too. Ignore a
        // standalone note removal by another UI action.
        const redrawn = records.some(r => r.target === card && [...r.addedNodes].includes(wrap));
        if (redrawn) wrap.after(note);
      }
    });
    observer.observe(root, { childList:true, subtree:true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', install, { once:true });
  else install();
})();
