/* Fit each existing full-screen sheet under the current top bar without changing its original spacing on other routes. */
(() => {
  const bar = document.querySelector('body > header.aqh-header');
  const main = document.querySelector('body > main');
  if (!bar || !main) return;
  const root = document.documentElement;
  const links = Array.from(bar.querySelectorAll('.aq-strip a')).map(link => [link, new URL(link.href)]);
  let frame = 0, touched = null, saved = null;
  function restore() {
    if (!touched) return;
    if (saved.value) touched.style.setProperty('padding-top', saved.value, saved.priority);
    else touched.style.removeProperty('padding-top');
    touched = null; saved = null;
  }
  function fit() {
    frame = 0;
    restore();
    const hash = location.hash.slice(1).split('/')[0];
    const section = hash && document.getElementById(hash);
    if (!section || section.parentElement !== main || section.id === 'home' || !section.classList.contains('sec')) return;
    const style = getComputedStyle(section);
    if (style.position !== 'fixed' || style.display === 'none') return;
    const below = Math.ceil(bar.getBoundingClientRect().bottom) + 8;
    const top = parseFloat(style.top);
    const naturalPad = parseFloat(style.paddingTop) || 0;
    const pad = below - (Number.isFinite(top) ? top : 0);
    if (pad <= naturalPad) return;
    touched = section;
    saved = {value:section.style.getPropertyValue('padding-top'), priority:section.style.getPropertyPriority('padding-top')};
    section.style.setProperty('padding-top', pad + 'px', 'important');
  }
  function onRoute() {
    const current = new URL(location.href);
    const samePath = ([, dest]) => dest.pathname === current.pathname;
    const active = links.find(item => samePath(item) && item[1].hash && item[1].hash === current.hash)
      || links.find(item => samePath(item) && !item[1].hash);
    for (const item of links) {
      const [link] = item;
      if (item === active) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    }
    queue();
  }
  function queue() { if (!frame) frame = requestAnimationFrame(fit); }
  new MutationObserver(queue).observe(root, {attributes:true, attributeFilter:['data-aqr','data-aq-route','dir']});
  if ('ResizeObserver' in window) new ResizeObserver(queue).observe(bar);
  else addEventListener('resize', queue, {passive:true});
  addEventListener('hashchange', onRoute);
  addEventListener('pageshow', onRoute);
  addEventListener('load', onRoute, {once:true});
  onRoute();
})();

/* These chart sheets were the remaining ones that placed a finished reading below
   the original form. Observe only their own completed result, not a submit or
   change to a field. Other charts retain their existing result screens. */
(() => {
  const layouts = [
    ['kigaku', 'kg-form', 'kg-result'],
    ['ziwei', 'zw-form', 'zw-result']
  ];
  const panels = layouts.map(([sectionId, formId, resultId]) => {
    const section = document.getElementById(sectionId);
    const form = section?.querySelector('#' + formId);
    const result = section?.querySelector('#' + resultId);
    return form && result && {section, form, result};
  }).filter(Boolean);
  if (!panels.length) return;

  const style = document.createElement('style');
  style.textContent = `
    html body :is(#kigaku,#ziwei)[data-aq-reading-view] :is(#kg-form,#zw-form,.mxp-head,.mxp-axes,.aq-native-context){display:none!important}
    html body :is(#kigaku,#ziwei) .aq-reading-return{width:min(100%,1180px);margin:10px auto 16px;scroll-margin-block-start:12px}
    html body :is(#kigaku,#ziwei) .aq-reading-return[hidden]{display:none!important}
    html body :is(#kigaku,#ziwei) .aq-reading-edit{min-height:44px;padding:8px 18px;font:inherit;font-weight:650;color:#692338;background:#fffaf0;border:1px solid #c6a575;border-radius:999px;cursor:pointer}
    html body :is(#kigaku,#ziwei) .aq-reading-edit:focus-visible{outline:2px solid #692338;outline-offset:3px}
  `;
  document.head.append(style);
  for (const {section, form, result} of panels) {
    const row = document.createElement('div');
    row.className = 'aq-reading-return';
    row.hidden = true;
    const edit = document.createElement('button');
    edit.type = 'button';
    edit.className = 'aq-reading-edit';
    edit.textContent = 'تعديل البيانات';
    edit.setAttribute('aria-controls', form.id);
    row.append(edit);
    result.before(row);
    let showing = false, previousDisplay;
    function setFormHidden(hide) {
      // Existing chart-theme styles set display with !important even after success.
      if (hide) {
        previousDisplay = [form.style.getPropertyValue('display'), form.style.getPropertyPriority('display')];
        form.style.setProperty('display', 'none', 'important');
      } else if (previousDisplay) {
        if (previousDisplay[0]) form.style.setProperty('display', previousDisplay[0], previousDisplay[1]);
        else form.style.removeProperty('display');
        previousDisplay = null;
      }
    }
    function update() {
      const ready = !result.hidden && result.childElementCount > 0;
      if (ready === showing) return;
      showing = ready;
      setFormHidden(ready);
      row.hidden = !ready;
      section.toggleAttribute('data-aq-reading-view', ready);
      if (!ready || !section.getClientRects().length) return;
      // Supersede the old smooth-scroll to the result below the form.
      try { section.scrollTo({top:0, behavior:'instant'}); } catch { section.scrollTop = 0; }
      edit.focus({preventScroll:true});
    }
    edit.addEventListener('click', () => {
      result.hidden = true;
      result.replaceChildren();
      update();
      try { section.scrollTo({top:0, behavior:'instant'}); } catch { section.scrollTop = 0; }
      // Keep every input value so a correction never requires re-entering the form.
      if (!form.hasAttribute('tabindex')) form.tabIndex = -1;
      form.focus({preventScroll:true});
    });
    new MutationObserver(update).observe(result, {
      childList:true, attributes:true, attributeFilter:['hidden']
    });
    update();
  }
})();

/* Honor the compatibility engines' existing hidden flag even when older
   route/theme styles force display. Their own Edit actions keep control. */
(() => {
  for (const [formId, resultId] of [['cp-form','cp-out'],['vm-form','vm-out']]) {
    const form = document.getElementById(formId);
    const result = document.getElementById(resultId);
    if (!form || !result) continue;
    let owned = false;
    function fitResult() {
      if (form.hidden && !result.hidden && result.childElementCount) {
        form.style.setProperty('display', 'none', 'important');
        owned = true;
      } else if (owned) {
        if (form.style.getPropertyValue('display') === 'none' &&
            form.style.getPropertyPriority('display') === 'important') form.style.removeProperty('display');
        owned = false;
      }
    }
    const observer = new MutationObserver(fitResult);
    observer.observe(form, {attributes:true, attributeFilter:['hidden']});
    observer.observe(result, {childList:true, attributes:true, attributeFilter:['hidden']});
    fitResult();
  }
})();

/* These native route shells share the same chart form theme. Use CSS rules for
   late-mounting forms as well; don't move fields or intercept their events. */
(() => {
  const hasTools = document.querySelector('main :is(#cform,#mform,#lpform,#eam-form,#gk,#tol)');
  if (!hasTools || document.getElementById('aq-calculation-form-style')) return;
  const css = document.createElement('link');
  css.id = 'aq-calculation-form-style';
  css.rel = 'stylesheet';
  css.href = '/assets/css/aq-calculation-form.css?v=202612121825';
  document.head.append(css);
})();

/* Only the account shell contains the locally saved reading dashboard. */
(() => {
  if (!document.getElementById('account') || document.getElementById('aq-account-layout-style')) return;
  const css = document.createElement('link');
  css.id = 'aq-account-layout-style';
  css.rel = 'stylesheet';
  css.href = '/assets/css/aq-account-layout.css?v=202612122231';
  document.head.append(css);
})();

/* The current Life Path reading replaces the legacy action bars. Keep one
   visible edit control and leave the existing edit handler in charge. */
(() => {
  const section = document.getElementById('lifepath');
  const form = section?.querySelector('#lpform');
  const result = section?.querySelector('#lpresult');
  if (!form || !result) return;
  const style = document.createElement('style');
  style.textContent = `
    @layer aqLifePathVisibility {
      #lifepath #lpform[hidden], #lifepath #lpresult[hidden] {display:none!important}
      #lifepath #lpresult > .aq-lp-edit {
        display:inline-flex!important;align-items:center;justify-content:center;
        width:auto!important;min-height:44px;padding:8px 18px!important;
        margin:0 0 14px;border:1px solid #c6a575;border-radius:999px;
        font:inherit!important;font-weight:650!important;
        background:#fffaf0!important;color:#692338!important;cursor:pointer;
      }
      #lifepath #lpresult > .aq-lp-edit:focus-visible {outline:2px solid #692338;outline-offset:3px}
    }
  `;
  document.head.append(style);
  const edit = document.createElement('button');
  edit.type = 'button';
  edit.className = 'btn-edit-lp aq-lp-edit';
  edit.textContent = 'تعديل البيانات';
  edit.setAttribute('aria-controls', form.id);
  function update() {
    if (form.hidden && !result.hidden && result.childElementCount && edit.parentNode !== result) {
      result.prepend(edit);
    }
  }
  const observer = new MutationObserver(update);
  observer.observe(form, {attributes:true, attributeFilter:['hidden']});
  observer.observe(result, {childList:true, attributes:true, attributeFilter:['hidden']});
  update();
})();
