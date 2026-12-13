/* Enhances the existing homepage picker; selection stays with its native handler. */
(function () {
  'use strict';
  const triggerSelector = '#dfx [data-pick], #dfx-sheet .dfx-chg';
  const assetBase = new URL('../images/report-2027/zodiac/', document.currentScript.src);
  let opener = null, active = null;
  const isLive = element => element && element.isConnected && element.getClientRects().length;
  function recoverFocus() {
    if (active && !active.isConnected) {
      active = null;
      const back = isLive(opener) ? opener : document.querySelector('#dfx-sheet .dfx-chg, #dfx .dfx-sgb[data-pick]');
      if (isLive(back)) back.focus({ preventScroll: true });
      opener = null;
    }
  }
  function decorate() {
    const overlay = document.getElementById('dfx-pk');
    if (!overlay || overlay === active) return;
    const panel = overlay.querySelector('.dfx-pk-in');
    const choices = Array.from(overlay.querySelectorAll('.dfx-pk-g button[data-sg]'));
    if (!panel || choices.length !== 12 || choices.some((button, i) => button.dataset.sg !== String(i))) return;
    active = overlay;
    overlay.classList.add('aq-home-zodiac');
    panel.dir = 'rtl';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'true');
    const title = panel.querySelector('b');
    const hint = panel.querySelector('u');
    if (title) {
      title.id = 'aq-home-zodiac-title';
      title.textContent = 'اختر طالعك';
      panel.setAttribute('aria-labelledby', title.id);
    } else panel.setAttribute('aria-label', 'اختر طالعك');
    if (hint) {
      hint.id = 'aq-home-zodiac-hint';
      hint.textContent = 'تتغيّر بطاقات التوقعات والعبور بحسب الطالع الذي تختاره.';
      panel.setAttribute('aria-describedby', hint.id);
    }
    const close = document.createElement('button');
    close.type = 'button';
    close.className = 'aq-home-zodiac-close';
    close.setAttribute('aria-label', 'إغلاق اختيار البرج');
    close.textContent = '×';
    close.addEventListener('click', () => overlay.click());
    panel.prepend(close);
    choices.forEach((button, i) => {
      button.setAttribute('aria-pressed', String(button.classList.contains('on')));
      // Drop the legacy glyph before asking the network for the new art.
      // Keep the fixed image slot and the readable sign name from first paint.
      button.querySelectorAll(':scope > svg').forEach(glyph => glyph.remove());
      const art = new Image(64, 64);
      art.alt = '';
      art.setAttribute('aria-hidden', 'true');
      art.decoding = 'async';
      art.className = 'aq-home-zodiac-art';
      art.addEventListener('load', () => { art.classList.add('is-ready'); }, { once: true });
      button.prepend(art);
      art.src = new URL((i + 1) + '.svg', assetBase);
    });
    overlay.addEventListener('keydown', event => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        overlay.click();
      } else if (event.key === 'Tab') {
        const first = close, last = choices[choices.length - 1], focus = document.activeElement;
        if ((event.shiftKey && (focus === first || !panel.contains(focus))) ||
            (!event.shiftKey && (focus === last || !panel.contains(focus)))) {
          event.preventDefault();
          (event.shiftKey ? last : first).focus();
        }
      }
    });
    (choices.find(button => button.classList.contains('on')) || choices[0]).focus({ preventScroll: true });
  }
  document.addEventListener('click', event => {
    const button = event.target.closest && event.target.closest(triggerSelector);
    if (button && !active) opener = button;
  }, true);
  document.addEventListener('keydown', event => {
    if (event.key !== 'Enter' && event.key !== ' ' || event.repeat || event.defaultPrevented) return;
    const trigger = event.target.closest && event.target.closest(triggerSelector);
    if (!trigger || trigger.tagName === 'BUTTON' || trigger.tagName === 'A') return;
    event.preventDefault();
    event.stopPropagation();
    trigger.click();
  }, true);
  new MutationObserver(() => { recoverFocus(); decorate(); }).observe(document.body, { childList: true });
  decorate();
})();

/* Home calendar presentation only. Keep the existing date engine and forecast art. */
(function () {
  'use strict';
  const M = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
  const dateText = d => d.getDate() + ' ' + M[d.getMonth()] + ' ' + d.getFullYear();
  const noon = (d, n = 0) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12);
  let section = null, panel = null, opener = null;
  const updates = new MutationObserver(sync);
  const discovery = new MutationObserver(attach);
  function attach() {
    const s = document.querySelector('#home #dfx');
    if (s && s !== section) {
      section = s;
      discovery.disconnect();
      updates.disconnect();
      updates.observe(s, { childList: true, subtree: true });
      sync();
    }
  }
  function sync(records) {
    if (records && !records.some(r => r.target.matches('.dfx-chips, .dfx-trk, .dfx-track, .dfx-days, #dfx'))) return;
    if (!section?.isConnected || !window.AqDay) return;
    const selected = noon(new Date(window.AqDay.get())), today = noon(new Date());
    const dateButton = section.querySelector('.dfx-calbtn');
    if (dateButton && !dateButton.querySelector('.aq-date-label')) {
      const label = document.createElement('span');
      label.className = 'aq-date-label';
      label.textContent = 'اختر تاريخًا';
      dateButton.append(label);
      dateButton.setAttribute('aria-haspopup', 'dialog');
    }
    dateButton?.setAttribute('aria-label', 'اختر تاريخًا؛ اليوم المختار ' + dateText(selected));
    const chips = section.querySelectorAll('.dfx-chips .dfx-chip');
    const last = selected.getTime() === today.getTime() ? 1 : noon(selected, 1) <= today ? 1 : 0;
    chips.forEach((chip, i) => {
      const d = noon(selected, i - chips.length + 1 + last);
      const active = +d === +selected, locked = d > today, label = chip.querySelector('b');
      chip.dataset.ms = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 9).getTime();
      chip.classList.toggle('on', active);
      chip.classList.toggle('lock', locked);
      chip.disabled = locked;
      chip.setAttribute('aria-disabled', String(locked));
      chip.setAttribute('aria-pressed', String(active));
      chip.setAttribute('aria-label', dateText(d));
      if (label && label.textContent !== String(d.getDate())) label.textContent = d.getDate();
    });
    const badge = section.querySelector('.dfx-daily .dfx-top b');
    const copy = +selected === +today ? 'برجك اليوم' : dateText(selected);
    if (badge && badge.textContent !== copy) badge.textContent = copy;
  }
  function decoratePanel() {
    if (!panel?.isConnected) return;
    const box = panel.querySelector('.dfx-cp-in'), bar = panel.querySelector('.dfx-cp-bar');
    if (!box || !bar || box.querySelector('.aq-cal-title')) return;
    const heading = document.createElement('h2');
    heading.className = 'aq-cal-title';
    heading.id = 'aq-cal-title';
    heading.textContent = 'اختر تاريخًا';
    box.prepend(heading);
    panel.setAttribute('aria-labelledby', heading.id);
    const month = bar.querySelector('h3');
    month?.setAttribute('aria-live', 'polite');
    const now = new Date();
    const monthText = month?.textContent?.trim();
    const next = bar.querySelector('[data-nav="1"]');
    if (next && monthText === M[now.getMonth()] + ' ' + now.getFullYear()) next.disabled = true;
    panel.querySelectorAll('.dfx-grid .dfx-day').forEach(b => {
      b.setAttribute('aria-pressed', String(b.classList.contains('on')));
      if (b.classList.contains('now')) b.setAttribute('aria-current', 'date');
      if (b.dataset.ms) b.setAttribute('aria-label', dateText(new Date(+b.dataset.ms)));
    });
    const back = document.createElement('button');
    back.type = 'button';
    back.className = 'aq-cal-today';
    back.textContent = 'العودة لليوم';
    box.append(back);
    back.addEventListener('click', () => {
      panel?.querySelector('.dfx-cp-x')?.click();
      window.AqDay.set(Date.now());
    });
  }
  const calendar = new MutationObserver(() => {
    if (panel && !panel.isConnected) {
      panel = null;
      if (opener?.isConnected) opener.focus({ preventScroll: true });
      opener = null;
    }
    if (!opener || panel) return;
    panel = document.getElementById('dfx-calpage');
    if (!panel) { opener = null; return; }
    panel.classList.add('aq-home-calendar');
    const resize = new MutationObserver(decoratePanel);
    resize.observe(panel, { childList: true });
    decoratePanel();
    (panel.querySelector('.dfx-day.on:not(:disabled)') || panel.querySelector('.dfx-cp-x'))?.focus({ preventScroll: true });
    panel.addEventListener('click', e => { if (e.target === panel) panel.querySelector('.dfx-cp-x')?.click(); });
    panel.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        panel.querySelector('.dfx-cp-x')?.click();
      }
      if (e.key === 'Tab') {
        const buttons = [...panel.querySelectorAll('button:not(:disabled)')];
        const first = buttons[0], last = buttons.at(-1), focus = document.activeElement;
        if ((e.shiftKey && (focus === first || !panel.contains(focus))) ||
            (!e.shiftKey && (focus === last || !panel.contains(focus)))) {
          e.preventDefault();
          (e.shiftKey ? last : first)?.focus();
        }
      }
    });
  });
  document.addEventListener('click', e => {
    const target = e.target.closest?.('#home #dfx .dfx-calbtn');
    if (target) opener = target;
  }, true);
  calendar.observe(document.body, { childList: true });
  discovery.observe(document.getElementById('home') || document.body, { childList: true, subtree: true });
  attach();
})();
