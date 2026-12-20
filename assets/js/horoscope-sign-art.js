/* Use the existing illustrated Home sign badges on the forecast banner only. */
(() => {
  'use strict';
  const root = document.querySelector('#signs[data-aq-horoscope-page]');
  const identity = root?.querySelector('#sg-cur > .sg-bar > .sg-bar-id');
  if (!identity) return;
  const signs = ['الحمل','الثور','الجوزاء','السرطان','الأسد','العذراء','الميزان','العقرب','القوس','الجدي','الدلو','الحوت'];
  function update() {
    const title = identity.querySelector('.sg-bar-l1 b');
    const date = identity.querySelector('.aq-zodiac-facts > small');
    const badge = identity.querySelector(':scope > .sg-bd');
    if (!title || !date || !badge || title.hasAttribute('data-horo-illustrated')) return;
    const name = title.textContent.trim().replace(/^برج\s+/,'');
    const index = signs.indexOf(name);
    if (index < 0) return;

    const prefix = document.createElement('span');
    prefix.className = 'horo-sign-prefix';
    prefix.textContent = 'برج';
    const nameText = document.createElement('span');
    nameText.className = 'horo-sign-name';
    nameText.textContent = name;
    title.setAttribute('data-horo-illustrated','');
    title.replaceChildren(prefix,' ',nameText);

    const dates = date.textContent.trim().replace(/^المواليد:\s*/,'').split(/\s*[-–—−]\s*/);
    if (dates.length === 2 && dates.every(Boolean)) date.textContent = 'مواليد برج '+name+' من '+dates[0]+' إلى '+dates[1];
    const art = new Image(88,88);
    art.alt = '';
    art.decoding = 'async';
    art.className = 'horo-sign-sketch';
    art.addEventListener('load',()=>badge.classList.add('horo-sketch-ready'),{once:true});
    art.addEventListener('error',()=>art.remove(),{once:true});
    art.src = '/assets/images/report-2027/zodiac/'+(index+1)+'.svg';
    badge.append(art);
  }
  new MutationObserver(update).observe(identity,{subtree:true,childList:true});
  update();
})();
