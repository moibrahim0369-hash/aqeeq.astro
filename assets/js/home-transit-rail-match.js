(() => {
  const home = document.querySelector('#home.aqh');
  if (!home) return;
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const stableHome = /^\/(?:index\.html)?$/.test(location.pathname) &&
    document.documentElement.hasAttribute('data-aq-home-stable') &&
    /^(#|#home)?$/.test(location.hash) && !new URLSearchParams(location.search).has('legacy');
  let last = [], lastCards = [], artObservers = [], frame = 0, transitRoot = null, transitObserver = null;
  function reset() {
    for (const observer of artObservers) observer.disconnect();
    for (const rail of last) rail.classList.remove('aq-transit-observed');
    last = []; lastCards = []; artObservers = [];
  }
  function paint() {
    frame = 0;
    for (const link of home.querySelectorAll('#dfx-chips a[href="/?forecast=today#signs"], #dfx-chips a[href="/signs/#free-forecasts"]')) {
      link.href = '/daily-horoscope/';
    }
    const target = home.querySelector('#nowtr');
    if (stableHome && target !== transitRoot) {
      transitObserver?.disconnect(); transitRoot = target;
      if (target) {
        transitObserver = new MutationObserver(queue);
        transitObserver.observe(target, {childList:true,subtree:true});
      }
    }
    const rails = target ? Array.from(target.querySelectorAll('.nt-track')) : [];
    const cards = rails.flatMap(rail => Array.from(rail.querySelectorAll('.nt-card')));
    if (rails.length === last.length && rails.every((rail, i) => rail === last[i]) &&
        cards.length === lastCards.length && cards.every((card, i) => card === lastCards[i])) return;
    reset(); last = rails; lastCards = cards;
    if (!('IntersectionObserver' in window) || motion.matches) return;
    for (const rail of rails) {
      const observer = new IntersectionObserver(entries => {
        for (const entry of entries) entry.target.classList.toggle('aq-transit-in-view', entry.intersectionRatio >= .62);
      }, {root: rail, threshold: .62});
      rail.classList.add('aq-transit-observed');
      for (const card of rail.querySelectorAll('.nt-card')) observer.observe(card);
      artObservers.push(observer);
    }
  }
  function queue() { if (!frame) frame = requestAnimationFrame(paint); }
  // Home mounts the forecasts and transit shell as direct children. Do not
  // rescan the entire landing page on unrelated article/forecast mutations.
  // Existing native/legacy markup retains its broader observation.
  new MutationObserver(queue).observe(home, {childList:true,subtree:!stableHome});
  motion.addEventListener?.('change', () => { reset(); queue(); });
  queue();
})();
