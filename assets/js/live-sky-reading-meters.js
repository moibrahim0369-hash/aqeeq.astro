(function () {
  'use strict';
  if (!document.body.classList.contains('aq-live-sky-tabs')) return;

  var planet = '.swp-sheet #sky-panel .swp-deg:not(.swp-pdeg)';
  var impact = '.mns-sheet .mns-hero';
  var transit = '#swp-transits .nt-one .nt-m';
  var candidates = planet + ',' + impact + ',' + transit;
  var processed = new WeakSet();

  function node(tag, cls, text) {
    var el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text) el.textContent = text;
    return el;
  }

  function heading(label, value, unit) {
    var head = node('div', 'aq-sky-meter-heading');
    var end = node('strong', 'aq-sky-meter-value');
    var number = node('bdi', '', value);
    number.dir = 'ltr';
    end.append(number, node('small', '', unit));
    head.append(node('b', '', label), end);
    return head;
  }

  function degree(text) {
    text = String(text || '').replace(/[٠-٩۰-۹]/g, function (digit) { return String(digit.charCodeAt(0) & 15); });
    var match = String(text || '').match(/(\d{1,2})\s*°\s*(\d{1,2})\s*[′']/);
    if (!match || +match[1] >= 30 || +match[2] >= 60) return null;
    return { text: +match[1] + '°' + match[2].padStart(2, '0') + '′', value: +match[1] + +match[2] / 60 };
  }

  function updatePlanet(card) {
    var track = card.querySelector('.swp-track'), dot = card.querySelector('.swp-dot');
    var panel = card.closest('#sky-panel');
    var hero = panel.querySelector('.swp-hero');
    if (hero) updateResidence(hero, panel, '.trm-slot,.trm-ring', ' في ');
    var pill = panel.querySelector('.swp-pill.is-sign');
    var position = degree(pill && pill.textContent);
    if (!track || !dot || !position) return;
    var pct = parseFloat(dot.style.getPropertyValue('--p'));
    if (!Number.isFinite(pct)) return;
    track.style.setProperty('--aq-sky-progress', pct + '%');
    track.setAttribute('aria-hidden', 'true');
    card.removeAttribute('role');
    card.removeAttribute('aria-label');
    var previousScale = card.querySelector('.swp-scale');
    if (previousScale) previousScale.replaceWith(degreeScale());
    else track.after(degreeScale());
    card.prepend(heading('موضعه داخل البرج', position.text, 'من 30°'));
    card.classList.add('aq-sky-planet-meter');
  }

  function degreeScale() {
    var scale = node('div', 'aq-sky-degree-scale');
    ['0°', '10°', '20°', '30°'].forEach(function (label) { scale.append(node('span', '', label)); });
    return scale;
  }

  function updateResidence(hero, body, legacySelector, nameSuffix) {
    var sky = window.AqSky, stay = window.AqReadingBlock?.stay;
    if (!body) return;
    var slot = body.querySelector('.mns-txt .trm-slot[data-k]');
    var title = hero.querySelector('h3')?.textContent || '';
    var planets = sky?.PLANETS || {};
    var key = slot?.dataset.k || Object.keys(planets).find(function (k) {
      return title.startsWith(planets[k].n + nameSuffix);
    });
    var moment = window.AqeeqSkyMoonMoment?.();
    var ms = Number.isFinite(moment?.utcMs) ? moment.utcMs : Number(slot?.dataset.ms || Date.now());
    // This reader uses one text line instead of the shared elapsed-time ring.
    body.querySelectorAll(legacySelector).forEach(function (el) { el.remove(); });
    if (!stay || !Number.isFinite(ms) || !planets[key]) return;
    var period = stay(key, ms);
    var next = period && sky.SIGNS[period.next];
    if (!next || !(period.end > ms)) return;
    var hours = (period.end - ms) / 36e5, days = hours / 24;
    var duration = hours < 1 ? 'أقل من ساعة' : hours < 48 ? 'نحو ' + Math.round(hours) + ' ساعة' :
      days < 60 ? 'نحو ' + Math.round(days) + ' يومًا' : days < 730 ? 'نحو ' + Math.round(days / 30.44) + ' شهرًا' :
        'نحو ' + Math.round(days / 36.525) / 10 + ' سنة';
    var host = hero.querySelector('.swp-ht,.mns-meta');
    if (!host) return;
    var row = hero.querySelector('.aq-impact-countdown');
    var message = 'متبقٍّ ' + duration + ' حتى الانتقال إلى برج ' + next.n;
    if (row) row.textContent = message;
    else if (host.matches('.swp-ht')) host.append(node('p', 'aq-impact-countdown', message));
    else host.after(node('p', 'aq-impact-countdown', message));
  }

  function updateImpact(hero) {
    updateResidence(hero, hero.closest('.mns-body'), '.mns-txt .trm-slot,.mns-txt .trm-ring', ' في بيتك ');
    var source = hero.querySelector('.mns-meta bdi');
    var position = degree(source && source.textContent);
    if (!position) return;
    var card = node('div', 'aq-sky-impact-meter');
    var track = node('div', 'swp-track');
    var dot = node('span', 'swp-dot');
    var pct = (position.value / 30 * 100).toFixed(2) + '%';
    track.style.setProperty('--aq-sky-progress', pct);
    track.setAttribute('aria-hidden', 'true');
    dot.style.setProperty('--p', pct);
    track.append(dot);
    card.append(heading('موضع الكوكب داخل البرج', position.text, 'من 30°'), track, degreeScale(),
      node('p', 'aq-sky-meter-note', 'الشريط يوضّح درجة الكوكب داخل البرج، وليس شدّة تأثيره على بيتك.'));
    hero.after(card);
  }

  function updateMoon(facts) {
    var glass = facts.closest('.mnx-glass');
    var source = facts.firstElementChild;
    var value = source && source.querySelector('b');
    var match = value && value.textContent.match(/^(\d{1,3})%$/);
    if (!glass || !match || +match[1] > 100) return;
    var card = glass.nextElementSibling;
    if (!card || !card.classList.contains('aq-sky-moon-meter')) {
      card = node('div', 'aq-sky-moon-meter');
      var track = node('div', 'swp-track');
      track.setAttribute('aria-hidden', 'true');
      track.append(node('span', 'swp-dot'));
      var scale = node('div', 'aq-sky-degree-scale');
      ['0%', '25%', '50%', '75%', '100%'].forEach(function (label) { scale.append(node('span', '', label)); });
      card.append(heading('إضاءة القمر', value.textContent, 'من قرص القمر'), track, scale,
        node('p', 'aq-sky-meter-note', 'النسبة توضّح الجزء المضاء من قرص القمر في اليوم المختار.'));
      glass.after(card);
    }
    var number = card.querySelector('.aq-sky-meter-value bdi');
    if (number.textContent !== value.textContent) number.textContent = value.textContent;
    card.querySelector('.swp-track').style.setProperty('--aq-sky-progress', value.textContent);
    card.querySelector('.swp-dot').style.setProperty('--p', value.textContent);
    source.hidden = true;
  }

  function updateTransit(card) {
    var title = card.querySelector('.nt-ml');
    var fill = card.querySelector('.nt-bar i');
    var elapsed = card.querySelector('.nt-mc small');
    if (!title || !fill || !elapsed) return;
    var pct = parseFloat(fill.style.width);
    if (!Number.isFinite(pct)) return;
    var sheet = card.closest('.aq-tr-sheet');
    if (sheet) {
      var mid = card.querySelector('.nt-mc strong');
      var left = mid && mid.textContent.match(/(?:^| · )باقي (.+)$/);
      var header = sheet.querySelector('.aq-tr-sheet-head > div:last-child');
      var finish = card.querySelector('.nt-me > div:last-child small')?.textContent.trim();
      var end = card.querySelector('.nt-me > div:last-child strong')?.textContent.trim() || '';
      if (left && header && finish) {
        var when = end.startsWith('بعد أكثر من ') ? 'أكثر من ' + left[1] : 'نحو ' + left[1];
        when = when.replace(/[٠-٩۰-۹]/g, function (d) { return String(d.charCodeAt(0) & 15); });
        header.append(node('p', 'aq-transit-countdown', finish + ' بعد ' + when));
      }
      card.querySelector('.nt-bar')?.remove();
      card.querySelector('.nt-mc')?.remove();
      card.classList.add('aq-sky-transit-meter', 'aq-transit-dates');
      return;
    }
    if (/^\s*المدة الكلية/.test(elapsed.textContent)) {
      var headingEl = heading(title.textContent, Math.min(100, Math.max(0, pct)).toFixed(1).replace(/\.0$/, '') + '%', 'مضى من المدة');
      title.replaceWith(headingEl);
    }
    card.classList.add('aq-sky-transit-meter');
    card.querySelector('.nt-bar').setAttribute('aria-hidden', 'true');
  }

  function enhance(el) {
    if (processed.has(el) || !el.isConnected) return;
    processed.add(el);
    if (el.matches(planet)) updatePlanet(el);
    else if (el.matches(impact)) updateImpact(el);
    else if (el.matches(transit)) updateTransit(el);
  }

  function scan(root) {
    if (root.matches(candidates)) enhance(root);
    if (root.matches('.mn-sheet .mnx-facts')) updateMoon(root);
    root.querySelectorAll('.mnx-facts').forEach(function (facts) {
      if (facts.closest('.mn-sheet')) updateMoon(facts);
    });
    root.querySelectorAll('.swp-deg,.mns-hero,.nt-m').forEach(function (el) {
      if (el.matches(candidates)) enhance(el);
    });
  }
  var surfaces = new MutationObserver(function (records) {
    records.forEach(function (record) {
      if (record.target.nodeType === 1 && record.target.matches('.mn-sheet .mnx-facts')) updateMoon(record.target);
      record.addedNodes.forEach(function (el) { if (el.nodeType === 1) scan(el); });
    });
  });
  function watch(root) {
    surfaces.observe(root, { childList: true, subtree: true });
    scan(root);
  }
  document.querySelectorAll('#swc,.swp-sheet,.mn-sheet').forEach(watch);
  new MutationObserver(function (records) {
    records.forEach(function (record) {
      record.addedNodes.forEach(function (el) {
        if (el.nodeType === 1 && el.matches('.swp-sheet,.mn-sheet')) watch(el);
      });
    });
  }).observe(document.body, { childList: true });
}());
