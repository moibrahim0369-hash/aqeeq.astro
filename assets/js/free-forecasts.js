(() => {
  const params = new URLSearchParams(location.search);
  const daily = document.getElementById('td-sign-forecasts');
  if (daily) {
    const signs = {
      aries: 'الحمل', taurus: 'الثور', gemini: 'الجوزاء', cancer: 'السرطان',
      leo: 'الأسد', virgo: 'العذراء', libra: 'الميزان', scorpio: 'العقرب',
      sagittarius: 'القوس', capricorn: 'الجدي', aquarius: 'الدلو', pisces: 'الحوت'
    };
    const sign = params.get('sign');
    if (Object.prototype.hasOwnProperty.call(signs, sign)) {
      const periods = new Set(['today', 'week', 'month', 'year']);
      for (const link of daily.querySelectorAll('[data-af-period-link]')) {
        const period = link.dataset.afPeriodLink;
        if (periods.has(period)) link.href = '/signs/' + sign + '/' + period + '/';
      }
      daily.querySelector('[data-af-period-context]').textContent = 'اختر فترة قراءة برج ' + signs[sign] + '.';
    }
  }
  const panel = document.getElementById('free-forecasts');
  if (!panel) return;
  const controls = panel.querySelector('.af-controls');
  const buttons = Array.from(controls.querySelectorAll('button[data-af-period]'));
  const links = Array.from(panel.querySelectorAll('a[data-af-sign]'));
  const status = panel.querySelector('.af-status');
  const allowed = new Set(buttons.map(b => b.dataset.afPeriod));
  function activate(key) {
    if (!allowed.has(key)) return;
    let active;
    for (const b of buttons) {
      const match = b.dataset.afPeriod === key;
      b.setAttribute('aria-pressed', String(match));
      if (match) active = b;
    }
    for (const link of links) link.href = link.dataset.afSign + '/' + key + '/';
    status.textContent = key === 'today' ? 'اختر برجك لقراءة نبض اليوم.' : active.dataset.afLabel + ' · اختر برجك.';
  }
  for (const b of buttons) b.addEventListener('click', () => activate(b.dataset.afPeriod));
  controls.hidden = false;
  const requested = params.get('period');
  activate(allowed.has(requested) ? requested : 'today');
})();
