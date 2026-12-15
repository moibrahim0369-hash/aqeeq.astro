/* Preserve the original sign picker and forecast rendering; dress the native header only. */
(function () {
  'use strict';
  const bar = document.querySelector('#signs #sg-cur > .sg-bar');
  const identity = bar && bar.querySelector('.sg-bar-id');
  if (!identity) return;

  const elements = { 'ناري': 'fire', 'ترابي': 'earth', 'هوائي': 'air', 'مائي': 'water' };
  function polish() {
    const line = identity.querySelector('.sg-bar-l1');
    const title = line && line.querySelector('b');
    const date = line && line.querySelector('small');
    const chips = identity.querySelector('.sg-bar-l2');
    const element = chips && chips.firstElementChild;
    const ruler = chips && chips.lastElementChild;
    if (!title || !date || !element || !ruler || element === ruler) return;

    const facts = document.createElement('span');
    facts.className = 'aq-zodiac-facts';
    const kind = elements[element.textContent.trim()] || 'neutral';
    const isJupiter = ruler.textContent.split(':').pop().trim() === 'المشتري';
    title.classList.add('aq-glass-sign-name');
    date.prepend('المواليد: ');
    element.prepend('الطابع: ');
    chips.before(facts);
    facts.append(date, chips);
    bar.dataset.aqElement = kind;
    if (isJupiter) bar.dataset.aqRuler = 'jupiter';
    else delete bar.dataset.aqRuler;
  }
  new MutationObserver(polish).observe(identity, { childList: true });
  polish();
}());
