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
