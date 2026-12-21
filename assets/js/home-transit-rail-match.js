(() => {
  const home = document.querySelector('#home.aqh');
  if (!home) return;
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let last = [], artObservers = [], frame = 0;
  function reset() {
    for (const observer of artObservers) observer.disconnect();
    for (const rail of last) rail.classList.remove('aq-transit-observed');
    last = []; artObservers = [];
  }
  function paint() {
    frame = 0;
    for (const link of home.querySelectorAll('#dfx-chips a[href="/?forecast=today#signs"], #dfx-chips a[href="/signs/#free-forecasts"]')) {
      link.href = '/daily-horoscope/';
    }
    const rails = Array.from(home.querySelectorAll('#nowtr .nt-track'));
    if (rails.length === last.length && rails.every((rail, i) => rail === last[i])) return;
    reset(); last = rails;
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
  new MutationObserver(queue).observe(home, {childList:true,subtree:true});
  motion.addEventListener?.('change', () => { reset(); queue(); });
  queue();
})();
