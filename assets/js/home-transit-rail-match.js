(() => {
  const home = document.querySelector('#home.aqh');
  if (!home) return;
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let last = null, artObserver = null, frame = 0;
  function paint() {
    frame = 0;
    for (const link of home.querySelectorAll('#dfx-chips a[href="/?forecast=today#signs"], #dfx-chips a[href="/signs/#free-forecasts"]')) {
      link.href = '/daily-horoscope/';
    }
    const rail = home.querySelector('#nowtr .nt-track');
    if (rail === last) return;
    if (artObserver) artObserver.disconnect();
    artObserver = null;
    last = rail;
    const pill = home.querySelector('#nowtr .nt-pill');
    const action = pill?.querySelector('.nt-pc > span');
    if (action) action.textContent = 'عرض العبورات';
    const label = pill?.getAttribute('aria-label');
    if (label?.startsWith('استكشف ')) pill.setAttribute('aria-label', label.replace('استكشف ', 'عرض '));
    const schools = pill?.querySelector('.aq-nt-schools');
    if (schools?.firstChild?.nodeType === Node.TEXT_NODE && schools.lastChild?.nodeType === Node.TEXT_NODE) {
      schools.firstChild.nodeValue = 'غربي ';
      schools.lastChild.nodeValue = ' فيدي';
    }
    if (!rail || !('IntersectionObserver' in window) || motion.matches) return;
    artObserver = new IntersectionObserver(entries => {
      for (const entry of entries) {
        entry.target.classList.toggle('aq-transit-in-view', entry.intersectionRatio >= .62);
      }
    }, {root: rail, threshold: .62});
    rail.classList.add('aq-transit-observed');
    for (const card of rail.querySelectorAll('.nt-card')) artObserver.observe(card);
  }
  function queue() { if (!frame) frame = requestAnimationFrame(paint); }
  new MutationObserver(queue).observe(home, {childList:true,subtree:true});
  motion.addEventListener?.('change', () => { if (last) last.classList.remove('aq-transit-observed'); last = null; queue(); });
  queue();
})();
