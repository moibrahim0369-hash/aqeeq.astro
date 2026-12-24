(() => {
  'use strict';
  const base = document.getElementById('sg-editorial');
  const picker = document.getElementById('picker');
  const page = document.getElementById('signs');
  const pane = page?.querySelector('#panel');
  if (!base || !picker || !page || !pane) return;
  base.setAttribute('role','tabpanel');
  base.setAttribute('aria-labelledby','sgf-native-tab');

  const dayRoute = /^\/daily-horoscope(?:\/(?:index\.html)?)?$/.test(location.pathname);
  // This loader is also included for Vedic hooks by the shared shell.
  // Only the explicit deferred copy drives the horoscope tabs on this route.
  if (dayRoute && (document.currentScript?.src.includes('vedic-hooks=1') || pane.dataset.aqForecastController)) return;
  if (dayRoute) pane.dataset.aqForecastController = 'true';
  const hasDay = dayRoute && typeof window.AqHomeForecastCards === 'function';
  const dayPanel = hasDay ? document.createElement('section') : null;
  if (dayPanel) {
    dayPanel.id = 'sg-day-cards';
    dayPanel.hidden = true;
    dayPanel.setAttribute('role', 'tabpanel');
    dayPanel.setAttribute('aria-labelledby', 'sgf-day-tab');
  }
  const fullPanel = hasDay ? document.createElement('section') : null;
  if (fullPanel) {
    fullPanel.id = 'sgday-full';
    fullPanel.setAttribute('aria-labelledby','sgday-full-title');
  }
  let dayKey = '', dayRequest = 0, homeRail = null;
  const periods = { week:'الأسبوع', month:'الشهر', year:'السنة' };
  const signs = ['aries','taurus','gemini','cancer','leo','virgo','libra','scorpio','sagittarius','capricorn','aquarius','pisces'];
  const names = ['الحمل','الثور','الجوزاء','السرطان','الأسد','العذراء','الميزان','العقرب','القوس','الجدي','الدلو','الحوت'];
  const args = new URLSearchParams(location.search);
  const requestedSign = signs.indexOf(args.get('sign'));
  const requestedAt = args.get('at') || '';
  // The Home «توقعات الأبراج» link already passes its selected instant.
  if (hasDay && /^\d{13}$/.test(requestedAt)) window.AqDay?.set(Number(requestedAt));
  const title = base.querySelector('[data-sgf-title]');
  const content = base.querySelector('[data-sgf-copy]');
  const cache = new Map();
  const requestedPeriod = args.get('forecast');
  let prior = -1, applied = false;
  let active = Object.hasOwn(periods,requestedPeriod), nativeSelection = 'pulse';
  let bannerDate, bannerDay, bannerYear;
  let dayActive = hasDay && !active;
  const linkTemplate = hasDay && document.getElementById('horo-link-template');

  // The host re-creates its native tab row on every sign/tab selection. Reattach
  // our existing panel and tab after each native render; don't replace its engine.
  function syncTabs() {
    const row = pane.querySelector('.sg-tabs-sub');
    const onPage = location.hash === '#signs';
    if (!row) {
      pane.classList.remove('sgf-open','sgday-open');
      base.hidden = true;
      if (dayPanel) dayPanel.hidden = true;
      homeRail?.remove();
      return null;
    }
    const original = Array.from(row.querySelectorAll('button[data-sgsub]'));
    if (original.length !== 3) return null;
    const nativeActive = original.find(b => b.getAttribute('aria-selected') === 'true');
    if (nativeActive) nativeSelection = nativeActive.dataset.sgsub;
    const pulse = original.find(b => b.dataset.sgsub === 'pulse');
    if (hasDay && pulse && !pulse.hidden) {
      pulse.hidden = true;
      pulse.setAttribute('aria-hidden','true');
      pulse.style.setProperty('display','none','important');
      const periods = original.find(b=>b.dataset.sgsub==='periods');
      const label = periods?.querySelector('span');
      if (label) label.textContent = 'دورات الكواكب';
    }
    let tab = row.querySelector('#sgf-native-tab');
    if (!tab) {
      tab = make('button');
      tab.type = 'button';
      tab.id = 'sgf-native-tab';
      tab.setAttribute('role','tab');
      tab.setAttribute('aria-controls',base.id);
      tab.innerHTML = '<i class="sg-sti" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4h14a1 1 0 0 1 1 1v15H4V5a1 1 0 0 1 1-1zM4 9h16M8 3v3m8-3v3m-7 8h6m-3-3v6"/></svg></i><span>توقعات الفترات</span>';
      if (hasDay) row.prepend(tab);
      else row.append(tab);
      // The original stylesheet fixes the number of columns to three.
      row.style.setProperty('grid-template-columns','repeat(4,minmax(0,1fr))','important');
    }
    let dayTab = row.querySelector('#sgf-day-tab');
    if (hasDay && !dayTab) {
      dayTab = make('button');
      dayTab.type = 'button';
      dayTab.id = 'sgf-day-tab';
      dayTab.setAttribute('role', 'tab');
      dayTab.setAttribute('aria-controls', dayPanel.id);
      dayTab.innerHTML = '<i class="sg-sti" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="6" width="16" height="14" rx="2"/><path d="M4 10h16M8 4v4m8-4v4M8 14h3m2 0h3M8 17h3"/></svg></i><span>توقعات يومك</span>';
      row.prepend(dayTab);
      row.style.removeProperty('grid-template-columns');
      row.classList.add('sgday-tab-row');
    }
    if (base.parentElement !== pane) row.after(base);
    if (dayPanel && dayPanel.parentElement !== pane) row.after(dayPanel);
    const open = active && onPage;
    const dayOpen = hasDay && (dayActive || nativeSelection === 'pulse') && !open && onPage;
    original.forEach(b => {
      const current = !open && !dayOpen && b.dataset.sgsub === nativeSelection;
      b.setAttribute('aria-selected',String(current));
      b.tabIndex = current ? 0 : -1;
    });
    tab.setAttribute('aria-selected',String(open));
    tab.tabIndex = open ? 0 : -1;
    if (dayTab) {
      dayTab.setAttribute('aria-selected',String(dayOpen));
      dayTab.tabIndex = dayOpen ? 0 : -1;
    }
    pane.classList.toggle('sgf-open',open);
    pane.classList.toggle('sgday-open',dayOpen);
    base.hidden = !open;
    if (dayPanel) dayPanel.hidden = !dayOpen;
    if (fullPanel) {
      const showFull = !open && !dayOpen && onPage && nativeSelection === 'transits';
      const transits = pane.querySelector('.sg-trbox');
      if (showFull && transits && fullPanel.parentElement !== pane) transits.after(fullPanel);
      if ((!showFull || !transits) && fullPanel.parentElement === pane) fullPanel.remove();
    }
    if (hasDay) {
      // Pulse is now inside Today's reader. Do not leave the host's old
      // pulse cards below the weekly/monthly/yearly reading list.
      pane.querySelector(':scope > .pv-list')?.remove();
      for (const node of pane.querySelectorAll(':scope > :is(.sg-trbox,.sg-chips,.sg-sec)')) {
        if (open || dayOpen) {
          node.dataset.horoInactive = '';
          node.style.setProperty('display','none','important');
        } else if (node.hasAttribute('data-horo-inactive')) {
          node.style.removeProperty('display');
          node.removeAttribute('data-horo-inactive');
        }
      }
      const previousFoot = pane.querySelector(':scope > .sgq-foot:not(.horo-link-cards)');
      if (linkTemplate && previousFoot) previousFoot.replaceWith(linkTemplate.content.cloneNode(true));
    }
    placeHomeRail(dayOpen);
    return row;
  }

  const make = (name, value, cls) => {
    const n = document.createElement(name);
    if (value) n.textContent = value;
    if (cls) n.className = cls;
    return n;
  };
  const ns = 'http://www.w3.org/2000/svg';
  const svg = (paths, cls, weight = '2.35') => {
    const icon = document.createElementNS(ns, 'svg');
    for (const [k,v] of Object.entries({class:cls,viewBox:'0 0 24 24',width:'24',height:'24',fill:'none',stroke:'currentColor','stroke-width':weight,'stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true'})) icon.setAttribute(k,v);
    for (const [kind,attrs] of paths) {
      const node = document.createElementNS(ns,kind);
      for (const [k,v] of Object.entries(attrs)) node.setAttribute(k,v);
      icon.append(node);
    }
    return icon;
  };
  const angleMarks = [
    [/تربيع/, 'M6 6h12v12H6Z', 'tense'],
    [/تثليث/, 'M12 5 20 19H4Z', 'support'],
    [/تسديس/, 'M12 4v16M5 8l14 8M19 8 5 16', 'support'],
    [/مقابلة/, 'M9 15l6-6M9 17a3 3 0 1 1-6 0 3 3 0 1 1 6 0ZM21 7a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z', 'tense'],
    [/اقتران/, 'M14 13a5 5 0 1 1-10 0 5 5 0 1 1 10 0Zm0-4 5-5', 'merge']
  ];
  const planetLabels = [
    ['الشمس','sun'],['القمر','moon'],['عطارد','mercury'],['الزهرة','venus'],['المريخ','mars'],
    ['المشتري','jupiter'],['زحل','saturn'],['أورانوس','uranus'],['نبتون','neptune'],['بلوتو','pluto']
  ];
  const findPlanet = text => planetLabels.find(([ar]) => text.startsWith(ar+' في '))?.[1];
  function forecastMark(host,text,kind) {
    const mark = kind !== 'daily' && angleMarks.find(([match])=>match.test(text));
    const key = kind !== 'daily' && findPlanet(text.replace(/^انتقال /,''));
    const d = mark?.[1] || (key && window.AqeeqGL?.[key]);
    if (!d) return false;
    if (mark) host.dataset.horoTone = mark[2];
    host.replaceChildren(svg([['path',{d}]],'horo-reading-mark','1.9'));
    return true;
  }
  // Pure presentation: keep the native sign state, reading text and dialog lifecycle.
  function polishForecastCards() {
    const scope = () => page.dataset.mode !== 'traits' && location.hash === '#signs';
    const signBanner = page.querySelector('#sg-cur > .sg-bar');
    if (signBanner && !signBanner.querySelector('.horo-sign-line')) {
      const original = page.querySelector('.center > .aq-sky-pulse-title');
      const pulseTitle = original?.cloneNode(true) || make('h2','نبض السماء على برجك','aq-sky-pulse-title');
      // Reuse the original heading without carrying the legacy host's inline
      // positioning resets into the selected sign card.
      pulseTitle.removeAttribute('style');
      pulseTitle.classList.add('horo-sign-line');
      signBanner.prepend(pulseTitle);
    }
    const jump = make('button','اختر برجك لعرض توقعاتك','horo-picker-jump');
    jump.type = 'button';
    jump.setAttribute('aria-controls',picker.id);
    signBanner?.append(jump);
    jump.addEventListener('click',()=>{
      if (!scope()) return;
      const selected = picker.querySelector('.sg-pick[aria-pressed="true"]') || picker.querySelector('.sg-pick');
      selected?.focus({preventScroll:true});
      selected?.scrollIntoView({block:'nearest',inline:'nearest',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
    });
    const cards = () => {
      if (!scope()) return;
      const selectedIndex = Array.from(picker.querySelectorAll('.sg-pick')).findIndex(n=>n.getAttribute('aria-pressed')==='true');
      for(const row of pane.querySelectorAll('.pv-card[data-sgrow],.sg-lrow[data-sgrow]')){
        if (row.dataset.horoCard) continue;
        row.dataset.horoCard = 'true';
        row.setAttribute('aria-haspopup','dialog');
        const action = row.querySelector('.sg-lmore,.sg-lgo,.sg-lchev');
        if (action) {
          action.textContent = 'عرض التفاصيل';
          action.removeAttribute('aria-hidden');
        }
        if (row.matches('[data-sgrow^="tr:"]') && selectedIndex >= 0) {
          const title = row.querySelector(':scope > b');
          const planet = title && window.AqSignDetails?.planet(findPlanet(title.textContent.trim()),selectedIndex);
          if (planet?.sub) {
            const copy = make('span','','sg-row-t');
            title.replaceWith(copy);
            copy.append(title,make('small',planet.sub));
          }
        }
        if (row.matches('.is-rx')) {
          const title = row.querySelector('.sg-row-t > b,:scope > b');
          if (title) {
            // The original state already reports retrograde; avoid saying it twice.
            if (!title.querySelector('.rxb')) title.textContent = title.textContent.replace(/\s*\(راجع\)\s*$/,'');
            else title.querySelector('.rxb').setAttribute('aria-hidden','true');
            title.append(make('span','℞ متراجع','horo-rx'));
          }
        }
      }
    };
    const triggerSelector='.sgday-card[aria-haspopup="dialog"],[data-sgrow].pv-card,[data-sgrow].sg-lrow';
    let trigger = null, triggerIdentity = null;
    const triggerLabel = card => card.getAttribute('aria-label') || card.innerText.trim();
    const triggerHost = card => card.closest('#sgday-home-rail,#sgday-full,.pv-list,.sg-lper')?.id || '';
    page.addEventListener('click',e=>{
      const card = e.target.closest(triggerSelector);
      if (scope() && card) {
        trigger=card;
        triggerIdentity={href:card.getAttribute('href'),event:card.dataset.event,key:card.getAttribute('data-sgrow'),label:triggerLabel(card),host:triggerHost(card)};
      }
    },true);
    // Protected reading data may refresh the card rail while its dialog is open.
    // Restore focus to the same logical card, even when its DOM node was replaced.
    function resolveTrigger(){
      const visible=card=>card?.isConnected&&card.getClientRects().length&&getComputedStyle(card).visibility!=='hidden';
      if(visible(trigger))return trigger;
      if(!triggerIdentity)return null;
      const {href,event,key,label,host}=triggerIdentity;
      const candidates=[...page.querySelectorAll(triggerSelector)].filter(card=>visible(card)&&triggerHost(card)===host);
      return candidates.find(card=>href&&card.getAttribute('href')===href)||candidates.find(card=>event&&card.dataset.event===event)||candidates.find(card=>key&&card.getAttribute('data-sgrow')===key)||candidates.find(card=>triggerLabel(card)===label)||null;
    }
    const readerMark = title => {
      const mark = make('span','','horo-sheet-icon');
      mark.setAttribute('aria-hidden','true');
      const cut = angleMarks.find(([match])=>match.test(title));
      const bodies = planetLabels.filter(([name,key])=>title.includes(name)&&window.AqeeqGL?.[key])
        .sort(([a],[b])=>title.indexOf(a)-title.indexOf(b));
      const draw = (d,cls='horo-reading-mark')=>svg([['path',{d}]],cls,'1.9');
      if (cut && bodies.length === 2) {
        mark.classList.add('horo-sheet-pair');
        mark.dataset.horoTone = cut[2];
        const first = make('span','','horo-sheet-disc');
        const type = make('span','','horo-sheet-disc horo-sheet-aspect');
        const last = make('span','','horo-sheet-disc');
        first.append(draw(window.AqeeqGL[bodies[0][1]]));
        type.append(draw(cut[1]));
        last.append(draw(window.AqeeqGL[bodies[1][1]]));
        mark.append(first,type,last);
      } else if (bodies.length === 1) {
        mark.append(draw(window.AqeeqGL[bodies[0][1]]));
      } else if (/محاق|بدر/.test(title) && window.AqeeqGL?.moon) {
        mark.append(draw(window.AqeeqGL.moon));
      } else if (!forecastMark(mark,title)) {
        const selected = Array.from(picker.querySelectorAll('.sg-pick')).findIndex(b=>b.getAttribute('aria-pressed')==='true');
        const d = window.AqeeqGL?.['s'+selected] || 'M12 6c-3-2-6-2-9-1v13c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zm0 0v13';
        mark.append(draw(d));
      }
      return mark;
    };
    const markDialog = sheet => {
      const hero = sheet.querySelector('.sgs-body > .sgs-hero');
      if (!scope() || !hero || hero.querySelector('.horo-sheet-icon')) return;
      const heading = hero.querySelector('h3');
      if (!heading) return;
      heading.id = 'horo-active-reading';
      heading.before(make('span','توقعات الأبراج','horo-sheet-kicker'));
      hero.prepend(readerMark(heading.textContent.trim()));
    };
    const watchDialog = sheet => {
      const dialog = sheet.querySelector('[role="dialog"]');
      const body = sheet.querySelector('.sgs-body');
      const close = sheet.querySelector('.aqm-foot-close');
      const next = sheet.querySelector('[data-sgn]');
      if (!dialog || !body || !close || !next) return;
      // Match Live Sky: no X above the reading; keep the footer close, Escape
      // and backdrop, and return keyboard focus to the opened forecast card.
      dialog.setAttribute('aria-labelledby','horo-active-reading');
      const arrow = next.querySelector(':scope > [aria-hidden="true"]');
      if (arrow) arrow.replaceChildren(svg([['path',{d:'M15 6l-6 6 6 6'}]],'horo-next-arrow','2'));
      const nextLabel = next.querySelector('small');
      if (nextLabel) nextLabel.textContent='القسم التالي';
      let wasOpen = false;
      const visibility = () => {
        if (sheet.hidden) {
          if (wasOpen && scope()) resolveTrigger()?.focus({preventScroll:true});
          wasOpen=false;
          trigger=null; triggerIdentity=null;
          return;
        }
        if (!scope()) return;
        markDialog(sheet);
        if (!wasOpen) close.focus({preventScroll:true});
        wasOpen=true;
      };
      new MutationObserver(visibility).observe(sheet,{attributes:true,attributeFilter:['hidden']});
      new MutationObserver(()=>markDialog(sheet)).observe(body,{childList:true});
      sheet.addEventListener('keydown',e=>{
        if (e.key!=='Tab' || sheet.hidden || !scope()) return;
        const controls = [...dialog.querySelectorAll('a[href],button:not([disabled]),summary,[tabindex]:not([tabindex="-1"])')]
          .filter(el=>el.getClientRects().length && getComputedStyle(el).visibility!=='hidden');
        if (!controls.length) return;
        const first = controls[0], last=controls.at(-1), active=document.activeElement;
        if ((e.shiftKey && active===first) || (!e.shiftKey && active===last) || !dialog.contains(active)) {
          e.preventDefault();
          (e.shiftKey?last:first).focus();
        }
      });
      visibility();
    };
    const presentDialog = document.getElementById('sgs-sheet');
    if (presentDialog) watchDialog(presentDialog);
    else {
      const onMount = new MutationObserver(()=>{
        const sheet = document.getElementById('sgs-sheet');
        if (!sheet) return;
        onMount.disconnect();
        watchDialog(sheet);
      });
      onMount.observe(document.body,{childList:true});
    }
    new MutationObserver(records=>{
      if(records.some(r=>[...r.addedNodes].some(n=>n.nodeType===1 &&
          (n.matches('.pv-list,.sg-trbox,.sg-sec,#sgday-full') || n.querySelector('.pv-list,.sg-trbox,.sg-sec'))))) cards();
    }).observe(pane,{childList:true,subtree:true});
    window.addEventListener('hashchange',cards);
    window.addEventListener('load',cards,{once:true});
    cards();
  }
  if (hasDay) polishForecastCards();
  // Copy only the text and the approved typographic elements from our published pages.
  const allowed = new Set(['P','B','STRONG','EM','I','UL','OL','LI','H2','H3','H4','H5','H6','BR','BLOCKQUOTE']);
  function copy(node, out) {
    if (node.nodeType === 3) { out.append(document.createTextNode(node.textContent)); return; }
    if (!allowed.has(node.nodeName)) return;
    const dest = make(node.nodeName.toLowerCase());
    node.childNodes.forEach(child => copy(child, dest));
    out.append(dest);
  }
  async function editorial(index, key) {
    const url = '/signs/' + signs[index] + '/' + key + '/';
    if (!cache.has(url)) {
      const job = fetch(url,{headers:{Accept:'text/html'}}).then(async response => {
        if (!response.ok) throw Error('Forecast status ' + response.status);
        const doc = new DOMParser().parseFromString(await response.text(),'text/html');
        const card = doc.getElementById('np-card');
        const heading = card?.querySelector('h2')?.textContent?.trim();
        const flow = card?.querySelector('.np-flow');
        if (card?.dataset.signIndex !== String(index) || !heading || !flow?.textContent.trim()) throw Error('Forecast content unavailable');
        return {heading, parts:Array.from(flow.children)};
      }).catch(error => { cache.delete(url); throw error; });
      cache.set(url,job);
    }
    return cache.get(url);
  }
  function endedPublishedWeek(heading) {
    // Compare the last day printed by the editorial page, inclusive, in Cairo.
    const months = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
    const latin = heading.replace(/[٠-٩۰-۹]/g,d=>String('٠١٢٣٤٥٦٧٨٩۰۱۲۳۴۵۶۷۸۹'.indexOf(d)%10)).trim();
    const last = latin.match(/(?:إلى|حتى|[–—-])\s*(\d{1,2})\s+(\S+)\s+(\d{4})\s*$/u);
    if (!last) return false;
    const [,day,month,year] = last;
    const idx = months.indexOf(month);
    if (idx < 0) return false;
    const date = new Date(Date.UTC(+year,idx,+day));
    if (date.getUTCDate() !== +day || date.getUTCMonth() !== idx) return false;
    const parts = new Intl.DateTimeFormat('en-CA-u-nu-latn',{timeZone:'Africa/Cairo',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts();
    const ymd = Object.fromEntries(parts.map(({type,value})=>[type,value]));
    return date.toISOString().slice(0,10) < [ymd.year,ymd.month,ymd.day].join('-');
  }
  function paintPeriods(index) {
    if (prior === index) return;
    prior = index;
    title.textContent = 'توقعات برج ' + names[index];
    const list = make('div','','sgday-stack sgday-period-list');
    content.replaceChildren(list);
    const models = Object.entries(periods).map(([key,label]) => {
      const card = make('a','','sgday-card');
      card.href = '/signs/' + signs[index] + '/' + key + '/';
      card.dataset.sgfPeriod = key;
      card.setAttribute('aria-haspopup','dialog');
      const symbol = make('span','','sgday-symbol');
      symbol.setAttribute('aria-hidden','true');
      const glyph = key === 'week' ? 'M4 7h16v13H4zM4 11h16M8 4v5m8-5v5' :
        key === 'month' ? 'M4 7h16v13H4zM4 11h16M8 4v5m8-5v5M8 15h2m4 0h2m-8 3h2' :
        'M12 3v4m0 10v4M3 12h4m10 0h4M7 7l2 2m6 6 2 2m0-10-2 2m-6 6-2 2M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z';
      symbol.append(svg([['path',{d:glyph}]],'horo-reading-mark','1.8'));
      const heading = 'توقعات ' + label;
      const meta = make('span','برج ' + names[index],'sgday-meta');
      const description = make('span','القراءة المنشورة لبرجك','sgday-preview');
      const copyBox = make('span','','sgday-copy');
      copyBox.append(meta,make('strong',heading,'sgday-title'),description);
      card.append(symbol,copyBox,readingAction('عرض التفاصيل'));
      list.append(card);
      return {key, card, heading, meta, description};
    });
    list.setAttribute('aria-busy','true');
    const ready=Promise.allSettled(models.map(({key})=>editorial(index,key))).then(results => {
      if (!list.isConnected && prior !== index) return;
      const sequence = [];
      models.forEach((model,i) => {
        const record = results[i];
        if (record.status !== 'fulfilled') {
          model.card.removeAttribute('aria-haspopup');
          model.description.textContent = 'افتح صفحة القراءة';
          return;
        }
        const data = record.value;
        model.meta.textContent = data.heading;
        if (dayRoute && model.key === 'week' && endedPublishedWeek(data.heading)) {
          model.heading = 'آخر قراءة أسبوعية منشورة';
          model.card.querySelector('.sgday-title').textContent = model.heading;
        }
        const teaser = data.parts.find(p=>p.tagName === 'P' && p.textContent.trim())?.textContent.trim();
        if (teaser) model.description.textContent = teaser.split(/(?<=[.!؟])\s+/)[0];
        const copyBody = make('div','','swp-fold');
        copyBody.setAttribute('data-aqrich','');
        data.parts.forEach(node=>copy(node,copyBody));
        for (const node of copyBody.querySelectorAll('p')) node.className = 'swp-read';
        for (const node of copyBody.querySelectorAll('h2,h3,h4,h5,h6')) node.className = 'sgday-section';
        model.pos = sequence.length;
        sequence.push({t:model.heading,sub:encodeText('برج '+names[index]),span:encodeText(data.heading),html:copyBody.outerHTML});
      });
      return sequence;
    }).finally(()=>list.removeAttribute('aria-busy'));
    for (const model of models) model.card.addEventListener('click',e=>{
      if (!window.AqSignDetails?.show || e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      if (!model.card.hasAttribute('aria-haspopup')) return;
      e.preventDefault();
      ready.then(sequence=>{
        if (!sequence || base.hidden || !model.card.isConnected) return;
        if (model.pos == null) location.assign(model.card.href);
        else window.AqSignDetails.show(sequence,model.pos,model.card);
      });
    });
  }
  const encodeText = value => make('span',value).innerHTML;
  function mergeDailyPulse(html,index,ms) {
    // Do not mix the live sky into a deliberately dated reading.
    if (Math.abs(ms-Date.now()) >= 300000) return html;
    const template = make('template');
    template.innerHTML = html;
    const body = template.content.firstElementChild;
    const norm = x => String(x || '').replace(/[\s.!؟،؛]+/g,' ').trim();
    const seen = new Set([...body.querySelectorAll('p')].map(p=>norm(p.textContent)));
    const prose = (node,text) => {
      const cleaned = norm(text);
      if (cleaned && !seen.has(cleaned)) { node.append(make('p',text,'swp-read')); seen.add(cleaned); }
    };
    const intro = make('section','','sgday-pulse-digest');
    let pulse, editorial;
    try { editorial=window.AqSignDaily?.compose(index); } catch (_) {}
    try {
      const engine=window.AqPulseCore;
      if (engine) pulse=engine.sections(index,engine.signLive(index));
    } catch (_) {}
    prose(intro,editorial?.lead);
    editorial?.paras?.forEach(p=>prose(intro,p));
    const sun = pulse?.find(x=>x.k==='week');
    if (sun) {
      const source=make('template'); source.innerHTML=sun.html;
      const extra=make('div');
      extra.append(make('h4','خلفية أسبوعك','sgday-section'));
      extra.append(make('p',sun.sub,'sgday-facts'));
      for (const line of source.content.querySelectorAll('p')) prose(extra,line.textContent);
      if (extra.querySelector('.swp-read')) body.append(extra);
    }
    const lunation=pulse?.find(x=>x.k==='lun');
    if (lunation) {
      const source=make('template'); source.innerHTML=lunation.html;
      const extra=make('div');
      extra.append(make('h4',lunation.t,'sgday-section'));
      for (const line of source.content.querySelectorAll('p')) prose(extra,line.textContent);
      if (extra.querySelector('.swp-read')) body.append(extra);
    }
    const question=pulse?.find(x=>x.k==='ask');
    if (question) {
      const source=make('template'); source.innerHTML=question.html;
      const q = editorial?.q || source.content.textContent.trim();
      if (q && !seen.has(norm(q))) {
        body.append(make('h4','سؤال اليوم','sgday-section'));
        prose(body,q);
      }
    }
    if (intro.childElementCount) {
      intro.prepend(make('h4','نبض يومك','sgday-section'));
      body.insertBefore(intro,body.querySelector('h4'));
    }
    return template.innerHTML;
  }
  // Keep the hub's existing sky context without restoring the old score rows.
  function hubDailyReading(shared,index,ms) {
    const model=shared.readingModel(index);
    model.next=()=>hubDailyReading(shared,(index+1)%names.length,ms);
    if (Math.abs(ms-Date.now()) >= 300000) return model;
    const source=make('div');
    for (const line of [model.lead,...model.more]) source.append(make(line.startsWith('# ') ? 'h4' : 'p',line.replace(/^# /,'')));
    const template=make('template');
    template.innerHTML=mergeDailyPulse(source.outerHTML,index,ms);
    const details=template.content.firstElementChild;
    const fill=part=>[...part.children].map(el=>(el.tagName==='H4'?'# ':'')+el.textContent);
    for(const part of details.querySelectorAll(':scope > div,:scope > .sgday-pulse-digest')) {
      model.more.push(...fill(part));
    }
    const question=[...details.children].find(el=>el.tagName==='H4'&&el.textContent==='سؤال اليوم');
    if(question?.nextElementSibling) model.question=question.nextElementSibling.textContent;
    return model;
  }
  const zodiacGlyphs = Array.from('♈♉♊♋♌♍♎♏♐♑♒♓');
  // Adapt the existing text structure to the native details sheet without
  // copying its animation, controls, or scroll/close behavior.
  function nativeDayHtml(data) {
    const body = make('div','','swp-fold');
    body.setAttribute('data-aqrich','');
    const reading = make('template');
    reading.innerHTML = data.html;
    for (const node of reading.content.children) {
      if (node.tagName === 'H4') body.append(make('h4',node.textContent,'sgday-section'));
      else { if (!node.classList.contains('trm-lead')) node.className='swp-read'; body.append(node.cloneNode(true)); }
    }
    if (data.facts) {
      reading.innerHTML = data.facts;
      const facts = reading.content.querySelector('.dfx-facts');
      if (facts) {
        const line = Array.from(facts.children).map(x => x.querySelector('small').textContent + ': ' + x.querySelector('b').textContent);
        body.insertBefore(make('p',line.join(' · '),'sgday-facts'),body.firstChild.nextSibling);
      }
    }
    if (data.extra) {
      reading.innerHTML = data.extra;
      for (const node of reading.content.children) {
        if (node.tagName === 'H4') body.append(make('h4',node.textContent,'sgday-section'));
        else if (node.matches('.dfx-acc')) {
          for (const item of node.querySelectorAll('.dfx-ac')) {
            const toggle = make('details','','sgday-extra');
            const name = item.querySelector('.dfx-ac-t');
            const label = name.querySelector('b').textContent;
            const preview = name.querySelector('i')?.textContent.trim();
            const score = item.querySelector('.dfx-ac-p,.dfx-rgc b')?.textContent.trim();
            const normalized = score?.replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d))
              .replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d));
            const match = normalized?.match(/^(\d{1,3}(?:[.٫]\d+)?)\s*[%٪]$/);
            const value = match ? Number(match[1].replace('٫','.')) : NaN;
            const summary = make('summary','','horo-extra-summary');
            const text = make('span','','horo-extra-copy');
            text.append(make('span',label,'horo-score-label'));
            if (preview) text.append(make('span',preview,'horo-extra-preview'));
            if (value >= 0 && value <= 100) {
              const theme = /حب|عاطف|جمال|جاذب/.test(label) ? 'rose' :
                /صح|جسم|طاق|راحة/.test(label.replace(/^طاقتك في\s*/,'')) ? 'sage' :
                /مال|عائل|بيت/.test(label) ? 'gold' :
                /مهن|عمل|طموح|إنجاز/.test(label) ? 'wine' : 'plum';
              toggle.dataset.horoScore = theme;
              const ring = make('span','','horo-score-ring');
              const number = make('bdi',score,'horo-score-value');
              number.dir = 'ltr';
              ring.style.setProperty('--horo-score', value + '%');
              ring.append(number);
              summary.append(ring);
            } else if (score) text.append(make('span',score,'horo-extra-preview'));
            const action = make('span','','horo-extra-action');
            action.append(make('span','عرض التفاصيل','horo-extra-open'),
              make('span','إخفاء التفاصيل','horo-extra-close'),
              svg([['path',{d:'m5 9 7 7 7-7'}]],'horo-extra-chevron','2'));
            summary.append(text,action);
            toggle.append(summary);
            for (const part of item.querySelectorAll('.dfx-ac-b p')) {
              part.className='swp-read'; toggle.append(part.cloneNode(true));
            }
            body.append(toggle);
          }
        } else if (node.matches('.dfx-adv')) {
          body.append(make('h4',node.querySelector('b').textContent,'sgday-section'));
          body.append(make('p',node.querySelector('p').textContent,'swp-read'));
        } else if (node.matches('ul')) {
          node.className='sgday-bullets'; body.append(node.cloneNode(true));
        }
      }
    }
    return body.outerHTML;
  }
  function readingAction(label) {
    const action = make('span','','sgday-action');
    const arrow = make('span','←','sgday-action-arrow');
    arrow.setAttribute('aria-hidden','true');
    action.append(make('span',label,'sgday-action-label'),arrow);
    return action;
  }

  let refreshOpenEvent = null;
  if (hasDay) {
    document.addEventListener('aq:sky-texts',() => refreshOpenEvent?.());
    document.addEventListener('aq:sky-aspects-ready',() => refreshOpenEvent?.());
  }
  function eventAspectPair(e) {
    if (e.kind!=='aspect') return '';
    const shape={0:'conj',60:'sext',90:'square',120:'trine',180:'opp'}[Math.min(e.degree,360-e.degree)];
    const order=['sun','moon','mercury','venus','mars','jupiter','saturn','uranus','neptune','pluto'];
    const a=order.indexOf(window.AqDayHighlights.bodyKey(e.i));
    const b=order.indexOf(window.AqDayHighlights.bodyKey(e.j));
    return shape && a>=0 && b>=0 && a!==b ? order[Math.min(a,b)]+'|'+order[Math.max(a,b)]+'|'+shape : '';
  }
  function eventCard(e,index,sequence,shared) {
    const {stamp,date,topic,title,label,bodyText,preview} = window.AqDayHighlights.describe(e,index);
    const a = make('button','','sgday-card');
    a.type = 'button';
    a.dataset.kind = 'today-event';
    a.dataset.eventType = e.kind;
    a.setAttribute('aria-haspopup','dialog');
    const symbol = make('span',zodiacGlyphs[index]+'\uFE0E','sgday-symbol');
    symbol.setAttribute('aria-hidden','true');
    forecastMark(symbol,title,e.kind);
    const cardCopy = make('span','','sgday-copy');
    cardCopy.append(make('span',label+' · '+stamp,'sgday-meta'),make('strong',title,'sgday-title'),make('span',preview,'sgday-preview'));
    a.append(symbol,cardCopy,readingAction('عرض التفاصيل'));
    const fold = make('div','','swp-fold');
    fold.setAttribute('data-aqrich','');
    fold.append(make('h4','ما الذي يحدث؟','sgday-section'),make('p',bodyText,'swp-read'),
      make('h4','كيف تقرؤه على برجك؟','sgday-section'),make('p',preview,'swp-read'));
    const pos = sequence.length;
    const extension = make('div','','sgday-original');
    extension.dataset.sgdayKey = window.AqDayHighlights.key(e) + ':' + index;
    fold.append(extension);
    const pair=eventAspectPair(e);
    if(pair) {
      const editorial = make('section');
      editorial.hidden=true;
      editorial.dataset.aqEventAspect=pair;
      editorial.dataset.aqReadingStyle='horoscope';
      fold.append(editorial);
    }
    // Cache the date-specific base prose, but re-read editorial text when it arrives.
    let baseHTML;
    function fillOriginal(target) {
      const reading = make('template');
      try {
        baseHTML ??= shared.eventReading(e,true,false);
        reading.innerHTML = baseHTML + (pair ? '' : shared.eventReading(e,false,true));
      } catch (_) { return; }
      const parts = Array.from(reading.content.children);
      if (!parts.length) return;
      const out = document.createDocumentFragment();
      for (const part of parts) {
        if (part.tagName === 'H4') out.append(make('h4',part.textContent,'sgday-section'));
        else {
          const p = make('p','','swp-read');
          part.childNodes.forEach(child => copy(child,p));
          out.append(p);
        }
      }
      if (target.textContent !== out.textContent) target.replaceChildren(out);
    }
    const refreshVisible = () => {
      const sheet = document.getElementById('sgs-sheet');
      const current = sheet && !sheet.hidden && sheet.querySelector('.sgday-original');
      if (current && current.dataset.sgdayKey === extension.dataset.sgdayKey) fillOriginal(current);
    };
    sequence.push({
      t:title,title,sub:'برج '+names[index]+' · '+topic,span:date+' · '+stamp+' بتوقيت جهازك',
      get html() {
        fillOriginal(extension);
        refreshOpenEvent = refreshVisible;
        if(pair) queueMicrotask(() => {
          // show()/Next clones the HTML synchronously. Load only the mounted
          // reading, and never replace it with a late result from another card.
          const sheet=document.getElementById('sgs-sheet');
          const current=sheet && !sheet.hidden && sheet.querySelector('.sgday-original');
          if(current?.dataset.sgdayKey===extension.dataset.sgdayKey) {
            window.AqForecastEventEditorial?.load(current.nextElementSibling);
          }
        });
        return fold.outerHTML;
      }
    });
    a.addEventListener('click',() => window.AqSignDetails?.show(sequence,pos,a));
    return a;
  }

  // Keep the original link for indexing, sharing and open-in-new-tab;
  // an ordinary tap uses the same reading sheet as the other forecast cards.
  function zodiacImpactHeading(index) {
    const heading=make('h3','','sgday-group-title aq-zodiac-impact-title');
    heading.append(document.createTextNode('العبورات والزوايا وتأثيرها على '),make('span','برج '+names[index],'aq-impact-sign'));
    return heading;
  }
  function makeHomeRail(ms,index,events,shared) {
    const ctx = window.AqHomeForecastContext;
    const highlights = window.AqDayHighlights;
    if (!ctx || !highlights) return null;
    const event = events.find(e => e.kind !== 'ingress' || e.i !== 0);
    const data = ctx.cards(ms,index,event);
    const result = [];
    if (event) {
      const desc = highlights.describe(event,index);
      const lunation = event.kind === 'aspect' && event.i === 0 && event.j === 1 && [0,180].includes(event.degree);
      const title = lunation ? (event.degree === 0 ? 'لحظة محاق القمر' : 'اكتمال البدر') : desc.title;
      const badge = lunation ? 'طور القمر' : desc.label === 'تغيّر اتجاه الحركة الظاهرية' ? 'تغيّر الحركة' : desc.label;
      result.push({kind:'highlight',id:desc.key,title,meta:badge+' · '+desc.stamp,lead:desc.preview});
    } else if (data.quick) result.push({...data.quick,kind:'context'});
    result.push({...data.moon,kind:'context'});
    if (data.long) result.push({...data.long,kind:'context'});
    const section = make('section','','sgday-home-rail');
    section.id = 'sgday-home-rail';
    section.setAttribute('aria-labelledby','sgday-home-title');
    const title = zodiacImpactHeading(index);
    title.id='sgday-home-title';
    const cards = make('div','','sgday-stack sgday-events');
    section.append(title,cards);
    const isToday = new Date(ms).toDateString() === new Date().toDateString();
    const date = new Intl.DateTimeFormat('ar-EG-u-nu-latn',{day:'numeric',month:'long',year:'numeric'}).format(ms);
    const sequence = [];
    const textHTML = value => make('span',value).innerHTML;
    for (const item of result) {
      const card = make('a','','sgday-card');
      card.dataset.kind = 'home-event';
      card.dataset.event = item.id;
      card.href = window.AqForecastEventURL?.(item.kind,item.id,signs[index],ms,item.sky) ||
        '/forecast-reading/?'+new URLSearchParams({kind:item.kind,sign:signs[index],at:String(ms),event:item.id});
      const symbol = make('span',zodiacGlyphs[index]+'︎','sgday-symbol');
      symbol.setAttribute('aria-hidden','true');
      forecastMark(symbol,item.title,item.kind);
      const copy = make('span','','sgday-copy');
      const badge = item.id==='moon' && !isToday ? 'موضع القمر' : item.badge;
      const meta = [badge,item.meta].filter(Boolean).join(' · ');
      copy.append(make('span',meta,'sgday-meta'),make('strong',item.title,'sgday-title'),make('span',item.lead,'sgday-preview'));
      card.append(symbol,copy,readingAction('عرض التفاصيل'));
      const pos = sequence.length;
      let reading, render;
      const read = () => reading ??= shared.featuredReading(item.kind,item.id,ms);
      if (typeof shared.featuredReading === 'function') {
        card.setAttribute('aria-haspopup','dialog');
        sequence.push({
          t:item.title, title:textHTML(item.title),
          get sub() { return textHTML(read()?.subtitle || meta); },
          span:textHTML(date),
          get html() {
            if (!render) {
              const data = read();
              if (!data) return nativeDayHtml({html:make('p','تعذّر تحميل القراءة الآن.').outerHTML});
              const template = make('template');
              template.innerHTML = nativeDayHtml(data);
              if (data.aspect) {
                const extra = make('section');
                extra.hidden = true;
                extra.dataset.aqEventAspect = data.aspect;
                extra.dataset.aqReadingStyle = 'horoscope';
                extra.dataset.sgdayFeatured = String(pos);
                template.content.firstElementChild.append(extra);
              }
              render = template.innerHTML;
            }
            if (read().aspect) queueMicrotask(() => {
              const sheet = document.getElementById('sgs-sheet');
              const extra = sheet && !sheet.hidden && sheet.querySelector('[data-sgday-featured]');
              if (extra?.dataset.sgdayFeatured === String(pos)) window.AqForecastEventEditorial?.load(extra);
            });
            return render;
          }
        });
        card.addEventListener('click',e => {
          if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
          if (!window.AqSignDetails?.show || !read()) return;
          e.preventDefault();
          window.AqSignDetails.show(sequence,pos,card);
        });
      }
      cards.append(card);
    }
    return section;
  }
  function placeHomeRail(showDay) {
    if (!homeRail) return;
    const next = showDay ? dayPanel?.querySelector(':scope > .sgday-more') : null;
    if (!next) homeRail.remove();
    else if (next.previousElementSibling !== homeRail) next.before(homeRail);
  }

  function paintDay(index) {
    const ms = Math.round(window.AqDay?.get() ?? Date.now());
    const slot = Math.floor(ms / 300000);
    const current = index + ':' + slot;
    if (dayKey === current) return;
    dayKey = current;
    const ticket = ++dayRequest;
    homeRail?.remove();
    homeRail = null;
    dayPanel.setAttribute('aria-busy','true');
    dayPanel.replaceChildren(make('p','جارٍ تجهيز توقعات يومك…','sgday-status'));
    requestAnimationFrame(() => setTimeout(() => {
      if (ticket !== dayRequest) return;
      if ((dayPanel.hidden && fullPanel.parentElement !== pane) || location.hash !== '#signs') {
        dayKey = '';
        dayPanel.removeAttribute('aria-busy');
        return;
      }
      try {
        const shared = window.AqHomeForecastCards(index);
        if (!shared) throw new Error('home forecast not ready');
        const template = make('template');
        template.innerHTML = shared.markup;
        const list = make('div','','sgday-stack');
        const details = make('div','','sgday-stack');
        const readings = [], allReadings = [];
        for (const card of template.content.querySelectorAll('.dfx-card')) {
          const kind = card.hasAttribute('data-daily') ? 'daily' : card.dataset.asp ? 'angle' : 'planet';
          const event = card.dataset.asp || card.dataset.pl;
          const heading = card.querySelector('.dfx-mid strong')?.textContent.trim();
          if (!heading) continue;
          const a = make('button','','sgday-card');
          a.type = 'button';
          a.setAttribute('aria-haspopup','dialog');
          a.dataset.kind = kind;
          if (event) a.dataset.event = event;
          const symbol = make('span',zodiacGlyphs[index] + '\uFE0E','sgday-symbol');
          symbol.setAttribute('aria-hidden','true');
          forecastMark(symbol,heading,kind);
          const copy = make('span','','sgday-copy');
          const badge = card.querySelector('.dfx-top b')?.textContent.trim();
          const subtitle = card.querySelector('.dfx-mid small')?.textContent.trim();
          const preview = card.querySelector('.dfx-mid em')?.textContent.trim();
          const label = kind === 'daily' ? badge : ['برج ' + names[index], subtitle, kind === 'angle' ? badge?.replace(/^اليوم · /,'') : badge]
            .filter(Boolean).filter((value,pos,all) => all.indexOf(value) === pos).join(' · ');
          if (label) copy.append(make('span',label,'sgday-meta'));
          const cardHeading = kind === 'daily' ? 'توقعات برجك ونبض يومك' : heading;
          copy.append(make('strong',cardHeading,'sgday-title'));
          if (preview) copy.append(make('span',preview,'sgday-preview'));
          a.append(symbol,copy,readingAction(kind === 'daily' ? 'عرض تفاصيل يومك' : 'عرض التفاصيل'));
          const sequence = kind === 'daily' ? readings : allReadings;
          const pos = sequence.length;
          let reading, rendered;
          const read = () => reading ??= shared.read(kind,event);
          const planet = () => kind === 'planet' ? window.AqSignDetails?.planet(event,index) : null;
          reading = null;
          sequence.push({
            t: cardHeading,
            get title() { return kind === 'daily' ? cardHeading : planet()?.t || read()?.title || heading; },
            get sub() { return planet()?.sub || read()?.subtitle || subtitle || ''; },
            get span() { return planet()?.span || read()?.time || ''; },
            get nxt() { return planet()?.nxt || (kind === 'angle' ? badge?.replace(/^اليوم · /,'') : '') || ''; },
            get html() {
              if (rendered) return rendered;
              const data=read();
              if (!data) return '<div data-aqrich><p>تعذّر تحميل القراءة الآن.</p></div>';
              const output=nativeDayHtml(data);
              return rendered = kind === 'daily' ? mergeDailyPulse(output,index,ms) : output;
            }
          });
          a.addEventListener('click',() => {
            if (kind === 'daily' && shared.readingModel && window.AqOpenHomeForecastSheet) {
              try {
                if (window.AqOpenHomeForecastSheet(a,hubDailyReading(shared,index,ms))) return;
              } catch (_) { /* Keep the native reader if the shared view cannot load. */ }
            }
            window.AqSignDetails?.show(sequence,pos,a);
          });
          (kind === 'daily' ? list : details).append(a);
        }
        if (!list.querySelector('[data-kind="daily"]')) throw new Error('missing daily card');
        let events = [];
        try { events = window.AqDayHighlights?.events(ms,index) || []; } catch (_) {}
        try { homeRail = makeHomeRail(ms,index,events,shared); } catch (_) {}
        const highlight = make('div','','sgday-stack sgday-events');
        const remaining = make('div','','sgday-stack');
        const overflow = [];
        for (const [i,event] of events.entries()) {
          const top = !homeRail && i < 2;
          (top ? highlight : remaining).append(eventCard(event,index,top ? readings : overflow,shared));
        }
        dayPanel.replaceChildren(list);
        if (highlight.childElementCount) dayPanel.append(make('h3','أهم تأثيرات اليوم','sgday-group-title'),highlight);
        const seeMore = make('button','','sgday-more');
        seeMore.append(readingAction('استكشف العبورات والزوايا'));
        seeMore.type = 'button';
        seeMore.addEventListener('click',() => {
          pane.querySelector('[data-sgsub="transits"]')?.click();
          pane.querySelector('[data-sgsub="transits"]')?.focus({preventScroll:true});
        });
        dayPanel.append(seeMore);
        const h = zodiacImpactHeading(index);
        h.id = 'sgday-full-title';
        fullPanel.replaceChildren(h,details);
        if (overflow.length) fullPanel.append(make('h3',homeRail ? 'أحداث اليوم بالتوقيت' : 'باقي تأثيرات اليوم','sgday-group-title'),remaining);
        placeHomeRail(!dayPanel.hidden);
      } catch (err) {
        dayKey = '';
        const retry = make('button','إعادة المحاولة','sgday-retry');
        retry.type = 'button';
        retry.addEventListener('click',() => paintDay(index),{once:true});
        dayPanel.replaceChildren(make('p','تعذّر تحميل بطاقات اليوم الآن.','sgday-status'),retry);
        const moreRetry = make('button','إعادة تحميل القراءات','sgday-retry');
        moreRetry.type = 'button';
        moreRetry.addEventListener('click',() => paintDay(index),{once:true});
        fullPanel.replaceChildren(make('p','تعذّر تحميل القراءات الإضافية الآن.','sgday-status'),moreRetry);
      } finally { dayPanel.removeAttribute('aria-busy'); }
    },0));
  }
  function mountForecastBannerControls() {
    const signBanner=page.querySelector('#sg-cur > .sg-bar');
    if (signBanner && !bannerDate?.isConnected) {
      const meta = make('div','','horo-banner-period-meta');
      meta.setAttribute('role','group');
      meta.setAttribute('aria-label','تاريخ التوقعات');
      bannerDate = make('button','','horo-banner-date');
      bannerDate.type = 'button';
      bannerDate.setAttribute('aria-haspopup','dialog');
      const icon = make('span','','horo-calendar-icon');
      icon.setAttribute('aria-hidden','true');
      icon.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M8 3v4M16 3v4M3.5 10h17"/></svg>';
      bannerDay = make('time','','horo-banner-day');
      bannerDate.append(icon,make('span','عرض تقويم الشهر'),bannerDay);
      bannerYear = make('a','السنة','horo-banner-year');
      bannerYear.hidden = true;
      meta.append(bannerDate,bannerYear,make('small','تصفّح أيام الجمال والسفر وأنشطة أخرى.','horo-banner-calendar-hint'));
      signBanner.before(meta);
      bannerDate.addEventListener('click',()=>{
        if (location.hash !== '#signs' || page.dataset.mode === 'traits' || !window.AqDay?.set) return;
        if (typeof window.AqOpenHomeCalendar !== 'function') {
          location.assign('/#dfx');
          return;
        }
        window.AqOpenHomeCalendar({
          get:()=>window.AqDay.get(),
          set:ms=>{
            window.AqDay.set(ms);
            pane.querySelector('#sgf-day-tab')?.click();
            refresh();
          }
        });
        const dialog=document.getElementById('dfx-calpage');
        if (dialog) {
          dialog.setAttribute('aria-label','تقويم الشهر');
          const close=dialog.querySelector('.dfx-cp-x');
          close?.focus({preventScroll:true});
          dialog.addEventListener('keydown',e=>{
            if(e.key==='Escape'){
              e.preventDefault();
              dialog.querySelector('.dfx-cp-x')?.click();
            } else if(e.key==='Tab'){
              const controls=[...dialog.querySelectorAll('button:not(:disabled)')];
              const next=e.shiftKey?controls.at(-1):controls[0];
              if(document.activeElement===(e.shiftKey?controls[0]:controls.at(-1))){
                e.preventDefault();
                next?.focus();
              }
            }
          });
          const restore = new MutationObserver(()=>{
            if(!dialog.isConnected){
              restore.disconnect();
              bannerDate?.focus({preventScroll:true});
            }
          });
          // The parent only changes when a page-level overlay is mounted or removed.
          restore.observe(document.body,{childList:true});
        }
      });
    }
  }
  async function refresh() {
    let row = syncTabs();
    if (location.hash !== '#signs') return;
    const choices = Array.from(picker.querySelectorAll('.sg-pick'));
    if (choices.length !== 12) return;
    let mode = page.querySelector('[data-sgtab][aria-selected="true"]');
    if (!applied && requestedSign >= 0) {
      applied = true;
      if (mode?.dataset.sgtab === 'traits') page.querySelector('[data-sgtab="forecast"]')?.click();
      if (choices[requestedSign].getAttribute('aria-pressed') !== 'true') choices[requestedSign].click();
      mode = page.querySelector('[data-sgtab][aria-selected="true"]');
      row = syncTabs();
    }
    const index = choices.findIndex(el => el.getAttribute('aria-pressed') === 'true');
    if (!row || mode?.dataset.sgtab === 'traits' || index < 0) return;
    if (hasDay) mountForecastBannerControls();
    if (bannerDate && bannerYear) {
      const selected = new Date(window.AqDay?.get() ?? Date.now());
      const iso = [selected.getFullYear(),selected.getMonth()+1,selected.getDate()].map(n=>String(n).padStart(2,'0')).join('-');
      if (bannerDay.dateTime !== iso) {
        bannerDay.dateTime=iso;
        bannerDay.textContent=new Intl.DateTimeFormat('ar-EG-u-nu-latn',{day:'numeric',month:'short'}).format(selected);
      }
      const year = '/signs/'+signs[index]+'/year/';
      if (bannerYear.getAttribute('href') !== year) bannerYear.href = year;
      if (bannerYear.hidden) bannerYear.hidden = false;
    }
    if (hasDay && !active && (!dayPanel.hidden || nativeSelection === 'transits')) { paintDay(index); return; }
    if (active) paintPeriods(index);
  }
  new MutationObserver(refresh).observe(picker,{childList:true,subtree:true,attributes:true,attributeFilter:['aria-pressed']});
  new MutationObserver(refresh).observe(pane,{childList:true});
  // Let the host's original button handler run for its three tabs. Restore the
  // selected state first, including if the host doesn't re-render the same tab.
  const positionsBeforeClick = new WeakMap();
  page.addEventListener('click',e => {
    const before = e.target.closest('.sg-tabs-sub button,.sg-tabs-per button');
    if (hasDay && before && !before.hidden) positionsBeforeClick.set(e,{
      offset:page.scrollTop, rootOffset:window.scrollY,
      id:before.id, key:before.dataset.sgsub
    });
    if (e.target.closest('#sgf-day-tab')) {
      dayActive = true;
      active = false;
      refresh();
    } else if (e.target.closest('#sgf-native-tab')) {
      dayActive = false;
      active = true;
      refresh();
    } else if (e.target.closest('.sg-tabs-sub [data-sgsub]')) {
      if (active || dayActive) {
        active = false;
        dayActive = false;
        syncTabs();
      }
      queueMicrotask(refresh);
    } else if (e.target.closest('[data-sgtab]')) {
      if (e.target.closest('[data-sgtab]').dataset.sgtab === 'traits') {
        active = false;
        dayActive = false;
      }
      queueMicrotask(refresh);
    }
  },true);
  pane.addEventListener('click',e=>{
    const state=positionsBeforeClick.get(e);
    if (!state) return;
    // Registered after the native panel handler. Restore immediately after its
    // render and toTop(), rather than a capture-phase microtask that can run
    // before the native listener for a real pointer or keyboard event.
    refresh();
    const current=state.key ? pane.querySelector('[data-sgsub="'+state.key+'"]') :
      state.id ? document.getElementById(state.id) : null;
    current?.focus({preventScroll:true});
    if(window.scrollY!==state.rootOffset) window.scrollTo({top:state.rootOffset,behavior:'instant'});
    if(page.scrollTop!==state.offset) page.scrollTo({top:state.offset,behavior:'instant'});
  });
  page.addEventListener('keydown',e => {
    const row = e.target.closest('.sg-tabs-sub');
    if (!row || !['ArrowRight','ArrowLeft','Home','End'].includes(e.key)) return;
    const tabs = Array.from(row.querySelectorAll('button[role="tab"]:not([hidden])'));
    const at = tabs.indexOf(e.target);
    if (at < 0) return;
    e.preventDefault();
    const rtl = getComputedStyle(row).direction === 'rtl';
    const offset = (e.key === 'ArrowRight' ? 1 : -1) * (rtl ? -1 : 1);
    const target = e.key === 'Home' ? tabs[0] : e.key === 'End' ? tabs.at(-1) : tabs[(at + offset + tabs.length) % tabs.length];
    const native = target.dataset.sgsub;
    target.click();
    queueMicrotask(() => (native ? pane.querySelector('[data-sgsub="' + native + '"]') : pane.querySelector('#' + target.id))?.focus({preventScroll:true}));
  });
  window.addEventListener('hashchange',refresh);
  window.addEventListener('focus',refresh);
  if (hasDay) {
    const today = () => new Date(window.AqDay?.get() ?? Date.now()).toDateString();
    let day = today();
    setInterval(() => {
      if (!document.hidden && location.hash === '#signs' && day !== today()) { day = today(); refresh(); }
    },60000);
  }
  refresh();
})();

/* سياق واحد للتنقل بين D1 وD9 وبقية الخرائط الفيدية. */
(() => {
  const saveNatalDraft = () => {
    try {
      const ctx = window.AqeeqChartContext, n = ctx?.getNatal?.();
      if (!n || !n.y || !n.m || !n.d || !n.placeName || !ctx?.cityIndexByName || ctx.cityIndexByName(n.placeName) < 0) return;
      const pad = value => String(value).padStart(2,'0');
      const payload = JSON.stringify({date:n.y+'-'+pad(n.m)+'-'+pad(n.d),time:n.known?pad(n.hh)+':'+pad(n.mm):'',noTime:!n.known,city:n.placeName,name:n.name||'',gender:n.gender||''});
      sessionStorage.setItem('aq-vedic-birth-v1',payload);
      localStorage.setItem('aq-last-birth-v1',payload);
    } catch (_) {}
  };
  document.addEventListener('aqeeq:natal-ready',saveNatalDraft);
})();

/* لا يُعرض شرط D1 منفردًا كحكم بيتري نهائي. */
(() => {
  const core = window.AqDoshaCore;
  if (!core?.compute || core.__aqPitruQualified) return;
  const compute = core.compute;
  core.compute = function (chart) {
    const result = compute(chart), pitru = result?.doshas?.pitru;
    if (pitru?.present) {
      pitru.present = 'partial';
      pitru.cancel = Array.from(new Set([...(pitru.cancel || []), 'هذه علامة أولية في D1 وليست إثباتًا لبيتري دوشا كاملة. يُراجع الحكم مع الشمس وD12 والنظرات والتخفيفات.']));
    }
    return result;
  };
  core.__aqPitruQualified = true;
  if (window.AqDoshaTexts?.doshas?.pitru) window.AqDoshaTexts.doshas.pitru.name = 'مؤشر بيتري محتمل';
})();

/* جدول الحقائق الفيدي: يشرح الحالة الحسابية بدل أيقونات مبهمة. */
(() => {
  const VC = window.AqVedicChart;
  if (!VC?.mount || VC.__aqFactsTable) return;
  const mount = VC.mount;
  const signs = ['الحمل','الثور','الجوزاء','السرطان','الأسد','العذراء','الميزان','العقرب','القوس','الجدي','الدلو','الحوت'];
  const nk = ['أشويني','بهراني','كريتيكا','روهيني','مريغاشيرا','أردرا','بونارفاسو','بوشيا','أشليشا','ماغا','بورفا فالغوني','أوتارا فالغوني','هاستا','تشيترا','سواتي','فيشاكا','أنورادا','جيشتا','مولا','بورفا أشادا','أوتارا أشادا','شرافانا','دهانيشتا','شاتابيشا','بورفا بهادرابادا','أوتارا بهادرابادا','ريفاتي'];
  const ex = {sun:0,moon:1,mars:9,mercury:5,jupiter:3,venus:11,saturn:6};
  const own = {sun:[4],moon:[3],mars:[0,7],mercury:[2,5],jupiter:[8,11],venus:[1,6],saturn:[9,10]};
  const rel = {sun:{moon:'صديق',mars:'صديق',jupiter:'صديق',venus:'عدو',saturn:'عدو',mercury:'محايد'},moon:{sun:'صديق',mercury:'صديق'},mars:{sun:'صديق',moon:'صديق',jupiter:'صديق',mercury:'عدو',venus:'محايد',saturn:'محايد'},mercury:{sun:'صديق',venus:'صديق',mars:'محايد',jupiter:'محايد',saturn:'محايد',moon:'عدو'},jupiter:{sun:'صديق',moon:'صديق',mars:'صديق',mercury:'عدو',venus:'عدو',saturn:'محايد'},venus:{mercury:'صديق',saturn:'صديق',mars:'محايد',jupiter:'محايد',sun:'عدو',moon:'عدو'},saturn:{mercury:'صديق',venus:'صديق',jupiter:'محايد',mars:'محايد',sun:'عدو',moon:'عدو'}};
  const lord = ['mars','venus','mercury','moon','sun','mercury','venus','mars','jupiter','saturn','saturn','jupiter'];
  const names = {sun:'الشمس',moon:'القمر',mars:'المريخ',mercury:'عطارد',jupiter:'المشتري',venus:'الزهرة',saturn:'زحل',node:'راهو',ketu:'كيتو'};
  const esc = x => String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const degree = lon => { const d=((lon%30)+30)%30, g=Math.floor(d), m=Math.floor((d-g)*60); return g+'°'+String(m).padStart(2,'0')+'′'; };
  function state(x,items){
    const p=((x.lon%30)+30)%30, out=[];
    if(x.key in ex){ if(ex[x.key]===x.sign)out.push('مرتفع'); else if((ex[x.key]+6)%12===x.sign)out.push('هابط'); else if(own[x.key]?.includes(x.sign))out.push('في بيته'); else { const r=rel[x.key]?.[lord[x.sign]]; if(r)out.push(r); } }
    if(x.retro)out.push('متراجع');
    const sun=items.find(y=>y.key==='sun'); if(sun&&['moon','mars','mercury','jupiter','venus','saturn'].includes(x.key)){const a=Math.abs(((x.lon-sun.lon+540)%360)-180), lim={moon:12,mars:17,mercury:14,jupiter:11,venus:10,saturn:15}[x.key]-(x.retro&&['mercury','venus'].includes(x.key)?2:0);if(a<=lim)out.push('محترق');}
    const water=[3,7,11].includes(x.sign)&&p>=29.2, fire=[0,4,8].includes(x.sign)&&p<0.8; if(water||fire)out.push('غاندانتا');
    return out.length?out.join(' · '):'طبيعي';
  }
  VC.mount=function(host,ch,natal,only){
    mount.apply(this,arguments);
    if(!host || only===undefined || String(only)!=='1' || host.querySelector('.aq-vedic-facts'))return;
    const map=VC.build(ch,1), rows=map.items.map(x=>{const n=Math.floor(x.lon/(360/27))%27,p=Math.floor((x.lon%(360/27))/(360/108))+1;return '<tr><th>'+esc(names[x.key]||x.name)+'</th><td>'+signs[x.sign]+'</td><td dir="ltr">'+degree(x.lon)+'</td><td>'+ (x.house+1)+'</td><td>'+nk[n]+' '+p+'</td><td>'+esc(state(x,map.items))+'</td></tr>';}).join('');
    const box=document.createElement('section'); box.className='aq-vedic-facts'; box.innerHTML='<h5>جدول الكواكب والحالات</h5><p>الكرامة والحالة موضحتان بسببها: البرج، الرجوع، القرب من الشمس، أو حدّ غاندانتا.</p><div class="eam-table-wrap"><table class="eam-table"><thead><tr><th>الكوكب</th><th>البرج</th><th>الدرجة</th><th>البيت</th><th>المنزلة / القدم</th><th>الحالة</th></tr></thead><tbody>'+rows+'</tbody></table></div>';
    host.appendChild(box);
  };
  VC.__aqFactsTable=true;
})();

/* الداشا تعرض القاهرة افتراضيًا، مع إبقاء توقيت الجهاز وUTC كاختيارات صريحة. */
(() => {
  const api = window.AqPratyantar;
  if (!api?.createCard || api.__aqCairoZone) return;
  const create = api.createCard;
  api.createCard = function () {
    const card = create.apply(this, arguments), select = card?.querySelector?.('.vpd-zone');
    if (!select) return card;
    let cairo = select.querySelector('option[value="Africa/Cairo"]');
    if (!cairo) {
      cairo = document.createElement('option');
      cairo.value = 'Africa/Cairo'; cairo.textContent = 'القاهرة · توقيت عقيق';
      select.prepend(cairo);
    }
    select.value = 'Africa/Cairo';
    select.dispatchEvent(new Event('change'));
    return card;
  };
  api.__aqCairoZone = true;
})();

/* بعض صفحات الخرائط تُعرّف المحرك بعد هذا الملف. أعد ربط الإضافات مرة واحدة
   بعد اكتمال التحميل، من غير polling دائم أو إعادة إنشاء واجهة المستخدم. */
(() => {
  let tries = 0;
  const retry = () => {
    const ready = window.AqVedicChart?.mount && window.AqPratyantar?.createCard;
    if (ready && !window.__aqVedicHooksReloaded) {
      window.__aqVedicHooksReloaded = true;
      const script = document.createElement('script');
      script.src = Array.from(document.scripts).find(s => /signs-native-forecasts\.js/.test(s.src))?.src + '&vedic-hooks=1';
      if (script.src && script.src !== 'undefined&vedic-hooks=1') document.head.appendChild(script);
      return;
    }
    if (!ready && tries++ < 30) setTimeout(retry, 250);
  };
  document.addEventListener('aqeeq:natal-ready', retry);
  retry();
})();

/* حارس إصدار موحّد للـVargas: لا يغيّر أي درجة أو قاعدة حساب؛ يوضح المنهج
   ويمنع خلط الرسم الغربي داخل صفحات الفيدي، حتى عند فتح أي خريطة مباشرة. */
(() => {
  const SPECIAL = new Set(['D5', 'D6', 'D8', 'D11']);
  const SENSITIVE = new Set(['D30', 'D40', 'D45', 'D60']);
  const noteFor = text => {
    const m = /\bD(?:1|2|3|4|5|6|7|8|9|10|11|12|16|20|24|27|30|40|45|60)\b/.exec(text || '');
    const key = m?.[0] || '';
    let copy = 'نظام الحساب: سيديريال لاهيري · تقسيمات باراشارا · البيوت بالبرج الكامل. الرسم المتاح هنا شمالي أو جنوبي فقط.';
    if (SPECIAL.has(key)) copy += ' هذه خريطة إضافية متقدمة؛ قواعدها ووزنها يختلفان بين المدارس وليست ضمن شُوداشافارغا الكلاسيكية.';
    if (SENSITIVE.has(key)) copy += ' وقت الميلاد هنا شديد الأثر: حرّك الوقت بضع دقائق للمقارنة قبل تثبيت قراءة تفصيلية.';
    return { key, copy };
  };
  const cleanWheels = root => {
    (root || document).querySelectorAll?.('[data-eam-page="sidereal"] button,[data-eam-page="sidereal"] a,[data-eam-page="sidereal"] summary').forEach(el => {
      if (/عجلة الخريطة/i.test(el.textContent || '')) el.remove();
    });
  };
  const annotate = root => {
    cleanWheels(root);
    (root || document).querySelectorAll?.('.vc-card,.vx.vc-card').forEach(card => {
      if (card.querySelector('.aq-varga-method')) return;
      const { key, copy } = noteFor(card.textContent || '');
      if (!key) return;
      const p = document.createElement('p'); p.className = 'aq-varga-method eam-note'; p.textContent = copy;
      const chart = card.querySelector('.vc-chartwrap');
      if (chart) chart.insertAdjacentElement('afterend', p); else card.appendChild(p);
    });
  };
  const install = () => {
    annotate(document);
    const body = document.body;
    if (body && !body.__aqVargaGuard) {
      body.__aqVargaGuard = true;
      new MutationObserver(records => records.forEach(r => r.addedNodes.forEach(n => {
        if (n.nodeType === 1) annotate(n);
      }))).observe(body, { childList: true, subtree: true });
    }
  };
  document.addEventListener('aqeeq:natal-ready', () => setTimeout(install, 0));
  document.addEventListener('DOMContentLoaded', install);
  setTimeout(install, 1200);
})();

/* مؤشرات خريطتك الآن: طبقة عرض فوق الحساب الموجود، لا تغيّر درجة أو قاعدة. */
(() => {
  const esc = value => String(value || '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const context = () => {
    const p = location.pathname;
    if (/shadbala/.test(p)) return 'shadbala';
    if (/ashtakavarga/.test(p)) return 'ashtakavarga';
    if (/d9|navamsa/.test(p)) return 'relationship';
    if (/d10|dashamsha/.test(p)) return 'career';
    if (/d12|dvadashamsha/.test(p)) return 'family';
    if (/d60|shashtiamsha/.test(p)) return 'deep';
    if (/sade-sati/.test(p)) return 'sade';
    if (/dasha|pratyantar/.test(p)) return 'timing';
    return 'birth';
  };
  const icon = { red:'!', gold:'◐', green:'✦', neutral:'i' };
  function css() {
    if (document.getElementById('aq-indicators-css')) return;
    const s = document.createElement('style'); s.id = 'aq-indicators-css'; s.textContent = `
      .aq-indicators{margin:18px 0;padding:18px;border:1px solid #e6d9c2;border-radius:20px;background:#fffdf8;box-shadow:0 10px 24px rgba(57,25,36,.06)}
      .aq-indicators h4{margin:0;color:#5a1828;font-size:1.15rem}.aq-indicators>p{margin:5px 0 14px;color:#625b56;font-size:.9rem}
      .aq-indicator{border:1px solid #e6dccb;border-radius:15px;margin:9px 0;overflow:hidden;background:#fff}.aq-indicator summary{display:flex;align-items:center;gap:9px;padding:12px;cursor:pointer;list-style:none}.aq-indicator summary::-webkit-details-marker{display:none}
      .aq-indicator .aqi-icon{inline-size:25px;block-size:25px;border-radius:50%;display:grid;place-items:center;font-weight:800;flex:none}.aq-indicator b{color:#2d2630}.aq-indicator small{display:block;color:#716862;margin-top:2px}.aq-indicator .aqi-body{padding:0 13px 13px;color:#4e4541;font-size:.91rem;line-height:1.75}.aq-indicator .aqi-help{margin-top:7px;padding:8px 10px;border-radius:9px;background:#eef5ed;color:#285d46}
      .aq-indicator.red{border-color:#9c4a59;background:#fffafb}.aq-indicator.red .aqi-icon{background:#74283b;color:#fff4e8}.aq-indicator.gold{border-color:#d8b86d;background:#fffdf7}.aq-indicator.gold .aqi-icon{background:#e8d39b;color:#553c15}.aq-indicator.green{border-color:#a9c5ad;background:#fbfffb}.aq-indicator.green .aqi-icon{background:#347154;color:white}.aq-indicator.neutral{background:#fbfaf7}.aq-indicator.neutral .aqi-icon{background:#e9e4dc;color:#25354b}.aq-indicator-more{margin-top:10px}.aq-indicator-more>summary{color:#5a1828;cursor:pointer;font-weight:700}
    `; document.head.appendChild(s);
  }
  function card(level, title, reason, brief, relief) {
    return { level, title, reason, brief, relief };
  }
  function relevant(key, ctx) {
    if (ctx === 'relationship') return ['manglik','grahan','shrapit','kaalsarp'].includes(key);
    if (ctx === 'family') return key === 'pitru';
    if (ctx === 'career') return false;
    if (ctx === 'deep') return ['pitru','kaalsarp','grahan','shrapit','kemadruma'].includes(key);
    return true;
  }
  function build(res, ctx) {
    const cards = [], d = res.doshas || {};
    Object.keys(d).forEach(key => {
      const x = d[key]; if (!x || !x.present || !relevant(key, ctx)) return;
      const label = key === 'pitru' ? 'مؤشر بيتري محتمل' : ({manglik:'مانجليك دوشا',kaalsarp:'كال سارب',grahan:'غراهان',shrapit:'شرابيت',guruchandal:'غورو تشاندال',kemadruma:'كيمادروما'}[key] || key);
      const severe = x.present === true && ['kaalsarp','grahan','shrapit'].includes(key);
      const level = key === 'pitru' || x.present === 'partial' ? 'gold' : (severe ? 'red' : 'gold');
      const brief = key === 'pitru' ? 'شرط من D1 ظهر في الحساب؛ لا يثبت الحكم وحده ويُقرأ مع الشمس وD12 والنظرات.' : 'هذه قراءة للشرط الفلكي المتحقق، وليست حكمًا قطعيًا على حياتك.';
      cards.push(card(level, label, (x.lines || []).join(' '), brief, (x.cancel || []).join(' ')));
    });
    /* لا يتحول مؤشر ارتباط واحد إلى «تأخر زواج». لا نعرض هذا التنبيه إلا عند
       اجتماع شرطين معتبرين أو أكثر، وفقط في صفحة نافامشا. */
    if (ctx === 'relationship') {
      const joint = ['manglik','shrapit','grahan','kaalsarp','kemadruma'].filter(key => d[key]?.present);
      if (joint.length >= 2) cards.push(card('gold','مؤشرات نضج وتأخير محتمل في الارتباط',joint.map(key => ({manglik:'مانجليك',shrapit:'شرابيت',grahan:'غراهان',kaalsarp:'كال سارب',kemadruma:'كيمادروما'}[key])).join(' + '),'اجتماع أكثر من مؤشر يستحق قراءة هادئة للالتزام والتوقيت؛ لا يثبت تأخرًا ولا يحدد موعد زواج.','تُقرأ نافامشا مع D1 وحاكم السابع والداشا قبل أي خلاصة.'));
      const navamsa = window.AqVedicChart?.build?.(window.AqVedic?.last?.ch, 9);
      const venus = navamsa?.items?.find(x => x.key === 'venus');
      if (venus && [1,6,11].includes(venus.sign)) cards.push(card('green','عامل دعم للارتباط في D9','الزهرة في '+(['الثور','الميزان','الحوت'][[1,6,11].indexOf(venus.sign)])+' في النافامشا.','إشارة قوة تقليدية في خريطة الارتباط؛ تُستثمر بالاختيار والوضوح ولا تضمن نتيجة بعينها.',''));
    }
    if (ctx === 'career') {
      const dasamsa = window.AqVedicChart?.build?.(window.AqVedic?.last?.ch, 10);
      const saturn = dasamsa?.items?.find(x => x.key === 'saturn');
      if (saturn && [6,9,10].includes(saturn.sign)) cards.push(card('green','عامل مهني داعم في D10','زحل في '+(['الميزان','الجدي','الدلو'][[6,9,10].indexOf(saturn.sign)])+' في الداشامشا.','إشارة تقليدية للانضباط والبناء على المدى البعيد؛ لا تضمن منصبًا أو عائدًا.',''));
      (res.yogas || []).filter(y => /raja|dhana|viparita|gajakesari|budhaaditya|saraswati|ruchaka|bhadra|hamsa|malavya|shasha/.test(y.id)).forEach(y => cards.push(card('green','نقطة قوة',y.line,'تشكيل داعم في D1؛ يستحق أن يُقرأ مع D10 ولا يضمن منصبًا أو مكسبًا.','')));
    }
    else (res.yogas || []).slice(0,4).forEach(y => cards.push(card('green','نقطة قوة',y.line,'تشكيل داعم في الخريطة؛ يصف قابلية يمكن استثمارها، لا نتيجة مضمونة.','')));
    if (ctx === 'shadbala') {
      try {
        const rows = window.AqShadbala?.calculate?.(window.AqVedic?.last?.ch, window.AqVedic?.last?.natal)?.rows || [];
        rows.filter(x => Number.isFinite(x.ratio) && x.ratio >= 1.15).sort((a,b) => b.ratio-a.ratio).slice(0,2).forEach(x => cards.push(card('green','نقطة قوة محسوبة','قوة '+x.name+' '+x.rupas.toFixed(2)+' روبا؛ النسبة '+x.ratio.toFixed(2)+' من الحد التقليدي.','قوة شادبالا تصف موردًا داخل الحساب، ولا تعد بنتيجة أو حدث.','')));
      } catch (_) {}
    }
    if (ctx === 'ashtakavarga') {
      try {
        const r = window.AqAshtakavarga?.calculate?.(window.AqVedic?.last?.ch), names = window.AqVedic?.T?.SG || [];
        const top = r?.sav?.map((points, sign) => ({points,sign})).filter(x => x.points >= 30).sort((a,b) => b.points-a.points).slice(0,2) || [];
        top.forEach(x => cards.push(card('green','تركيز نقاط داعم','برج '+names[x.sign]+' لديه '+x.points+' نقطة في سارفا أشتاكافارغا.','كثافة نقاط ملائمة لقراءة هذا البرج؛ لا تعِد بحدث أو مكسب محدد.','')));
      } catch (_) {}
    }
    return cards;
  }
  function dashaCard() {
    const api = window.AqVedic, last = api?.last, moon = last?.ch?.bodies?.find(x => String(x.key).toLowerCase() === 'moon');
    if (!api?.dashas || !moon?.lon || !last?.natal?.utcMs) return null;
    const list = api.dashas(moon.lon, last.natal.utcMs), now = Date.now();
    const current = list?.find(x => now >= x.s && now < x.e);
    if (!current) return null;
    const name = api.T?.LORDS?.[current.lord] || 'الكوكب الحاكم';
    return card('neutral','الفترة الكوكبية الحالية',name+' · '+new Intl.DateTimeFormat('ar-EG',{dateStyle:'medium',timeZone:'Africa/Cairo'}).format(new Date(current.s))+' – '+new Intl.DateTimeFormat('ar-EG',{dateStyle:'medium',timeZone:'Africa/Cairo'}).format(new Date(current.e)),'معلومة توقيتية من الداشا الحالية؛ المعنى التفصيلي يُقرأ مع الخريطة لا كحكم منفرد.','التوقيت المعروض بحسب Africa/Cairo.');
  }
  function sadeCard(root) {
    const text = root.querySelector('.vh-sade-now')?.textContent || '';
    if (!text) return null;
    if (/داخل ساتي ساتي/.test(text)) {
      const peak = /المرحلة الثانية/.test(text);
      return card(peak ? 'red' : 'gold',peak ? 'ساتي ساتي: الذروة الحالية' : 'ساتي ساتي: مرحلة نشطة',text,'التاريخ والمرحلة محسوبان من القمر وزحل الحالي؛ اللون يصف شدة المرحلة لا حكمًا على مصيرك.','');
    }
    return card('neutral','لا توجد دورة زحل نشطة',text,'معلومة توقيتية محايدة؛ لا تظهر كتحذير.','');
  }
  function render() {
    const root = document.querySelector('#eam-result');
    const core = window.AqDoshaCore, last = window.AqVedic?.last;
    if (!root || root.querySelector('.aq-indicators') || !core || !last?.ch) return false;
    const ctx = context(), cards = build(core.compute(last.ch) || {}, ctx);
    const sade = ctx === 'sade' ? sadeCard(root) : null; if (sade) cards.unshift(sade);
    const dasha = ctx === 'timing' ? dashaCard() : null; if (dasha) cards.unshift(dasha);
    /* الواجهة القديمة كانت تعرض كل الفحوصات حتى غير المتحققة؛ يبقى دليل الخرائط
       متاحًا، لكن يستبدل قسم الدوشات بالمؤشرات الانتقائية الجديدة. */
    root.querySelectorAll('.dq-wrap > .dq').forEach(section => { section.hidden = true; });
    if (!cards.length) cards.push(card('neutral','فحوصات سليمة','لم يتحقق في الحساب الحالي شرط نشط من الفحوصات المرتبطة بهذه الصفحة.','لا يعني ذلك وعدًا بنتيجة؛ فقط لا توجد بطاقة ضغط أو تحذير تستحق أن تشغل الواجهة الآن.',''));
    css();
    const visible = cards.slice(0,3), rest = cards.slice(3);
    const view = x => '<details class="aq-indicator '+x.level+'" open><summary><i class="aqi-icon" aria-hidden="true">'+icon[x.level]+'</i><span><b>'+esc(x.title)+'</b><small>'+esc(x.reason)+'</small></span></summary><div class="aqi-body">'+esc(x.brief)+(x.relief?'<div class="aqi-help"><b>عامل تخفيف</b><br>'+esc(x.relief)+'</div>':'')+'</div></details>';
    const box=document.createElement('section'); box.className='aq-indicators'; box.innerHTML='<h4>مؤشرات خريطتك الآن</h4><p>تظهر الشروط المتحققة فقط، مع سببها وما يخففها عند وجوده.</p>'+visible.map(view).join('')+(rest.length?'<details class="aq-indicator-more"><summary>تفاصيل أعمق ('+rest.length+')</summary>'+rest.map(view).join('')+'</details>':'');
    const hero=root.querySelector('.vx-top'); (hero?.parentNode || root).insertBefore(box, hero?.nextSibling || root.firstChild);
    return true;
  }
  let tries=0; const retry=()=>{ if(!render() && tries++<80) setTimeout(retry,250); };
  document.addEventListener('aqeeq:natal-ready',()=>{tries=0;setTimeout(retry,30)}); document.addEventListener('DOMContentLoaded',retry); retry();
})();

/* غلاف نتائج فيدي موحّد: طبقة ترتيب وهوية فقط فوق محرك عقيق القائم. */
(() => {
  if (!/^\/vedic-(?:chart|d1-rashi|d2-hora|d3-drekkana|d4-chaturthamsha|d5-panchamsha|d6-shashthamsha|d7-saptamsha|d8-ashtamsha|d9-navamsa|d10-dashamsha|d11-ekadashamsha|d12-dvadashamsha|d16-shodashamsha|d20-vimshamsha|d24-siddhamsha|d27-bhamsha|d30-trimshamsha|d40-khavedamsha|d45-akshavedamsha|d60-shashtiamsha|moon-chart|sun-chart|nakshatra|dasha|pratyantar|sade-sati|shadbala|ashtakavarga|varshaphala|marriage-match)\//.test(location.pathname)) return;
  if (window.__aqVedicResultShell) return;
  window.__aqVedicResultShell = true;
  const section = document.getElementById('astro-maps');
  if (!section) return;
  const initializedDetails = new WeakSet();
  const PAGES = {
    'vedic-chart':['D1','راشي','الصورة الأساسية للشخصية والبنية العامة ومسار الحياة.'], 'vedic-d1-rashi':['D1','راشي','الصورة الأساسية للشخصية والبنية العامة ومسار الحياة.'],
    'vedic-sun-chart':['سوريا لاغنا','خريطة الشمس','الحيوية والإرادة والاتجاه والصورة العامة.'], 'vedic-moon-chart':['تشاندرا لاغنا','خريطة القمر','الواقع الشعوري ودورات العقل وما يمنحك الأمان.'],
    'vedic-d2-hora':['D2','هورا','الموارد: الكسب والاحتفاظ بالمال وطريقة التعامل معه.'], 'vedic-d3-drekkana':['D3','دريكانا','الإخوة والشجاعة والمبادرة والمهارات العملية.'], 'vedic-d4-chaturthamsha':['D4','تشاتورثامشا','البيت والاستقرار والعقار والجذور.'],
    'vedic-d5-panchamsha':['D5','بانتشامشا','عدسة مساندة للنفوذ والاعتبار، وتختلف قواعدها بين المدارس.'], 'vedic-d6-shashthamsha':['D6','شاشثامشا','عدسة مساندة للضغوط اليومية، وتختلف قواعدها بين المدارس.'],
    'vedic-d7-saptamsha':['D7','سابتامشا','الأبناء والإبداع وما يمتد بعدك.'], 'vedic-d8-ashtamsha':['D8','أشتامشا','عدسة مساندة للتحولات، وتختلف قواعدها بين المدارس.'],
    'vedic-d9-navamsa':['D9','نافامشا','الارتباط والالتزام والدارما والنضج بجانب D1.'], 'vedic-d10-dashamsha':['D10','داشامشا','المهنة والسمعة والمسؤولية والمساهمة الظاهرة.'],
    'vedic-d11-ekadashamsha':['D11','إيكاداشامشا','عدسة مساندة للمكاسب والدوائر، وتختلف قواعدها بين المدارس.'], 'vedic-d12-dvadashamsha':['D12','دوادشامشا','الوالدان والسلالة والأنماط العائلية الموروثة.'],
    'vedic-d16-shodashamsha':['D16','شوداشامشا','الراحة والمركبات والسهولة والمتع المادية.'], 'vedic-d20-vimshamsha':['D20','فيمشامشا','المسار الروحي والممارسة والصفاء.'],
    'vedic-d24-siddhamsha':['D24','سيدهامشا','التعليم والتعلّم والمعرفة.'], 'vedic-d27-bhamsha':['D27','بهامشا','التحمل ونقاط القوة والهشاشة.'],
    'vedic-d30-trimshamsha':['D30','تريمشامشا','الأنماط الصعبة والضغط الخفي.'], 'vedic-d40-khavedamsha':['D40','خافيدامشا','عدسة للأنماط المرتبطة بالخط الأمومي.'],
    'vedic-d45-akshavedamsha':['D45','أكشافيدامشا','عدسة للأنماط المرتبطة بالخط الأبوي.'], 'vedic-d60-shashtiamsha':['D60','شاشتيامشا','الأنماط العميقة، مع حساسية شديدة لدقة وقت الميلاد.'],
    'vedic-dasha':['الداشا','فيمشوتاري','الفترات الكوكبية الكبرى والصغرى وتوقيتها.'], 'vedic-pratyantar':['براتيانتر','داشا دقيقة','طبقة التوقيت الأدق داخل الفترة الصغرى.'],
    'vedic-sade-sati':['ساتي ساتي','زحل والقمر','دورة زحل الحالية بالنسبة إلى القمر.'], 'vedic-nakshatra':['النكشاترا','المنزل القمري','المنزلة القمرية والقدم وحاكم الدورة.'],
    'vedic-shadbala':['شادبالا','القوى الست','ميزان القوة التقليدي للكواكب.'], 'vedic-ashtakavarga':['أشتاكافارغا','نقاط البروج','النقاط الملائمة في البروج والبيوت.'],
    'vedic-varshaphala':['فارشافالا','السنة الفيدية','قراءة سنة العودة الشمسية ضمن منهجها.'], 'vedic-marriage-match':['التوافق الفيدي','الارتباط','التوافق ومانجليك بوضوح ومن دون أحكام قطعية.']
  };
  const slug = location.pathname.split('/').filter(Boolean).at(-1), meta = PAGES[slug] || PAGES['vedic-chart'];
  const sensitive = new Set(['vedic-d30-trimshamsha','vedic-d40-khavedamsha','vedic-d45-akshavedamsha','vedic-d60-shashtiamsha']);
  const supplementary = new Set(['vedic-d5-panchamsha','vedic-d6-shashthamsha','vedic-d8-ashtamsha','vedic-d11-ekadashamsha']);
  const esc = x => String(x || '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function style(){ if(document.getElementById('aq-vedic-shell-css'))return; const s=document.createElement('style');s.id='aq-vedic-shell-css';s.textContent=`
    #astro-maps[data-eam-page="sidereal"]{background:#fffdf8!important;color:#17283b!important}.aqv-shell-note{margin:10px 0 0;padding:10px 12px;border:1px solid #e6d7ba;border-radius:12px;background:#fffaf0;color:#594b39;font-size:.86rem;line-height:1.75}.aqv-shell-note.gold{border-color:#d6b66e;background:#fff9eb;color:#665020}
    .aqv-birth{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:12px 0 18px;padding:12px 14px;border:1px solid #e7dcc9;border-radius:16px;background:#fffdf9;box-shadow:0 6px 18px rgba(34,37,48,.045)}.aqv-birth b{display:block;color:#17283b}.aqv-birth span{display:block;color:#70685e;font-size:.84rem}.aqv-birth button{border:1px solid #9a6f42;background:#fffaf0;color:#5a1828;border-radius:999px;padding:8px 11px;font:inherit;font-weight:700;white-space:nowrap;cursor:pointer}
    #astro-maps .vx-top{margin-top:0!important;padding:clamp(12px,2.2vw,24px)!important;border:1px solid #e8dcc5!important;border-radius:22px!important;background:#fffefa!important;box-shadow:0 14px 34px rgba(27,39,55,.07)!important}#astro-maps .vc-caption{color:#5a1828!important;font-family:Amiri,serif;font-size:clamp(1.35rem,3vw,1.9rem)!important}#astro-maps .vc-intro{color:#39495b!important;font-size:1rem!important;line-height:1.8!important}
    #astro-maps .vc-styles{gap:8px!important;margin-block:16px!important}#astro-maps .vc-st{border-radius:999px!important;padding:9px 13px!important;border:1px solid #d5bd98!important;background:#fffdf7!important;color:#26384c!important;font:700 .88rem/1.2 inherit!important}#astro-maps .vc-st.on{background:#5a1828!important;color:#fff8ec!important;border-color:#5a1828!important}#astro-maps .vc-chartwrap{margin:0 auto!important;max-width:680px!important;padding:clamp(4px,1vw,12px)!important;background:linear-gradient(145deg,#fffefa,#f8f2e8)!important;border-radius:18px!important}#astro-maps .vc-svg{max-width:100%!important;height:auto!important;display:block;margin:auto}#astro-maps .vc-key{display:flex!important;flex-wrap:wrap;justify-content:center;gap:7px;margin:13px 0 4px!important}#astro-maps .vc-key i{font-style:normal;border:1px solid #e3d8c6;border-radius:999px;padding:4px 8px;font-size:.76rem}.aqv-method{margin:12px 0 0;padding-top:10px;border-top:1px solid #eadfce;color:#625b53;font-size:.8rem;text-align:center}.aqv-method b{color:#5a1828}.aqv-related{margin-top:22px;padding:16px;border:1px solid #e7dcc9;border-radius:18px;background:#fffdfa}.aqv-related h4{margin:0 0 10px;color:#5a1828}.aqv-related a{display:inline-flex;margin:4px 4px 0 0;padding:7px 10px;border:1px solid #ddcdb3;border-radius:999px;color:#26384c;text-decoration:none;font-size:.85rem}
    .aqv-skeleton{margin:16px 0;padding:18px;border:1px solid #eadfce;border-radius:20px;background:#fffdfa}.aqv-skeleton i{display:block;height:13px;border-radius:999px;background:linear-gradient(90deg,#f3eee6,#fffaf2,#f3eee6);background-size:200% 100%;animation:aqvload 1.15s linear infinite;margin:9px 0}.aqv-skeleton i:nth-child(2){height:260px}@keyframes aqvload{to{background-position:-200% 0}}@media(max-width:640px){.aqv-birth{align-items:flex-start;flex-direction:column}.aqv-birth button{align-self:stretch}.aq-indicators{margin-top:14px!important}#astro-maps .vc-chartwrap{margin-inline:-4px!important}.aqv-related a{display:flex;justify-content:center}}
    @media(prefers-reduced-motion:reduce){.aqv-skeleton i{animation:none}}
  `;document.head.appendChild(s); }
  function removeWheels(root){(root||document).querySelectorAll('button,a,summary,[role="button"],h1,h2,h3,h4,p,span').forEach(el=>{const t=el.textContent||'';if(/العجلة\s*والكواكب/.test(t)){el.textContent=t.replace(/العجلة\s*والكواكب/g,'الخريطة والكواكب');return;}if(/(?:عجلة\s*الخريطة|chart\s*wheel|western\s*wheel)/i.test(t)){if(el.matches('button,a,summary,[role="button"]'))el.remove();else el.textContent='';}});}
  function birth(root){const last=window.AqVedic?.last, n=last?.natal;if(!n||root.querySelector('.aqv-birth'))return;const date=n.y&&n.m&&n.d?[n.y,n.m,n.d].map((x,i)=>i?String(x).padStart(2,'0'):x).join('-'):'';const where=n.placeName||n.city||'';const box=document.createElement('section');box.className='aqv-birth';box.innerHTML='<div><b>بيانات خريطتك</b><span>'+esc([date,n.known===false?'وقت غير معروف':n.hh!=null?String(n.hh).padStart(2,'0')+':'+String(n.mm||0).padStart(2,'0'):'',where].filter(Boolean).join(' · '))+'</span></div><button type="button" data-aqv-edit>تعديل البيانات</button>';const head=root.querySelector('.eam-result-head');(head?.parentNode||root).insertBefore(box,head?.nextSibling||root.firstChild);box.querySelector('[data-aqv-edit]').addEventListener('click',()=>{document.querySelector('.vh-pre [data-eam-edit],.eam-edit,[data-eam-edit]')?.click()||document.querySelector('.vh-pre')?.scrollIntoView({behavior:'smooth',block:'start'});});}
  function decorate(root){if(!root||root.hidden)return false;style();removeWheels(root);birth(root);const chart=root.querySelector('.vc-card,#vx-vargas');if(chart&&!chart.querySelector('.aqv-method')){const note=document.createElement('p');note.className='aqv-method';note.innerHTML='<b>نظام لاهيري</b> · الأبراج النجمية · البيوت الكاملة · قواعد '+esc(meta[1])+'.';chart.appendChild(note);if(sensitive.has(slug)){const warn=document.createElement('p');warn.className='aqv-shell-note gold';warn.textContent='تنبيه دقة: هذه الخريطة شديدة الحساسية لوقت الميلاد؛ راجع هامش الدقائق قبل بناء قراءة تفصيلية.';chart.appendChild(warn);}if(supplementary.has(slug)){const warn=document.createElement('p');warn.className='aqv-shell-note';warn.textContent='خريطة مساندة متقدمة: استعمالها وقواعد ترجيحها تختلف بين المدارس، ولا تُقرأ منفصلة عن D1.';chart.appendChild(warn);}}
    root.querySelectorAll('.vc-st').forEach(b=>{const label=b.dataset.s==='s'?'الجنوبي · مربعات':'الشمالي · مُعين';if(b.textContent!==label)b.textContent=label;});
    root.querySelectorAll('.eam-acc').forEach((d,i)=>{
      // Native Varga/reference charts are flat result panels, not user disclosures.
      // Their summary is deliberately CSS-hidden; closing them hides the whole chart.
      if(d.matches?.('details.vh-inline.vc-detail-flat')){if(!d.open)d.open=true;return;}
      if(initializedDetails.has(d))return;initializedDetails.add(d);if(i>0&&d.open)d.open=false;
    });
    if(!root.querySelector('.aqv-related')){const x=document.createElement('nav');x.className='aqv-related';x.setAttribute('aria-label','خطوات فيدية مرتبطة');x.innerHTML='<h4>أكمل القراءة</h4><a href="/vedic-chart/">D1 · راشي</a><a href="/vedic-d9-navamsa/">D9 · نافامشا</a><a href="/vedic-d10-dashamsha/">D10 · داشامشا</a><a href="/vedic-dasha/">الفترات الكوكبية</a><a href="/vedic-maps/">كل الخرائط الفيدية</a>';root.appendChild(x);}return true;}
  function boot(){style();removeWheels(section);const root=section.querySelector('#eam-result');if(root)decorate(root);const form=document.getElementById('eam-form'), date=document.getElementById('eam-b-date');if(form&&date?.value){const submit=form.querySelector('button[type="submit"],input[type="submit"]');if(submit){if(submit.tagName==='INPUT'){if(submit.value!=='افتح خريطتي')submit.value='افتح خريطتي';}else if(submit.textContent!=='افتح خريطتي')submit.textContent='افتح خريطتي';}}const pre=document.querySelector('.vh-pre');if(pre&&!root?.querySelector('#vx-vargas')&&!document.querySelector('.aqv-skeleton')){const sk=document.createElement('div');sk.className='aqv-skeleton';sk.setAttribute('aria-label','جارٍ تجهيز الخريطة');sk.innerHTML='<i></i><i></i><i></i>';pre.insertAdjacentElement('afterend',sk);}if(root?.querySelector('#vx-vargas'))document.querySelector('.aqv-skeleton')?.remove();}
  // The old observer rewrote the submit label and every chart style button
  // on every mutation, so entering a date created a self-sustaining microtask
  // loop. Coalesce real changes into a frame and keep mutations idempotent.
  let queued = false;
  function schedule(){if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;boot();});}
  document.addEventListener('aqeeq:natal-ready',schedule);
  section.addEventListener('input',schedule);
  section.addEventListener('change',schedule);
  document.addEventListener('DOMContentLoaded',schedule,{once:true});
  new MutationObserver(schedule).observe(section,{childList:true,subtree:true});
  schedule();
})();


/* Aqeeq Analytics: install the first-party consent interface once. */
(() => {
  if (!['aqeeqastro.com','www.aqeeqastro.com'].includes(location.hostname) || window.top !== window ||
      document.querySelector('script[data-aq-analytics]')) return;
  const el = document.createElement('script');
  el.async = true;
  el.dataset.aqAnalytics = '1';
  el.src = '/assets/analytics/consent.js';
  document.head.append(el);
})();
