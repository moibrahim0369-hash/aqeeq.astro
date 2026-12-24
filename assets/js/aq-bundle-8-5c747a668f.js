/* ==== assets/js/aqeeq-platform.js ==== */
/**
 * AQEEQ ASTRO — Master Platform Orchestrator (aqeeq-platform.js)
 * Unifies:
 *  1. Global Navigation, Active Section State & Section Topbars
 *  2. Live Cosmic Observatory Ribbon (Real Sun/Moon/Numerology calculation for today)
 *  3. Personal Observatory Dashboard & Unified Saved Library (Search, Filter, Restore, Delete)
 *  4. 1-Click Profile Birth Data Auto-Fill across Natal Chart (#cform), Matrix (#mform), and Life Path (#lpform)
 *  5. Save-Reading Action Bars & 20-Dimension Natal Chart Chapter Filter
 *  6. Arabic (RTL) / English (LTR) Direction & Shell Switcher
 */

(function () {
  'use strict';

  const STORAGE_KEY_READINGS = 'aqeeq_saved_readings_v1';
  const STORAGE_KEY_PROFILE_CACHE = 'aqeeq_profile_cache_v1';
  const STORAGE_KEY_LANG = 'aqeeq_lang_dir_v1';

  const SIGNS_AR = ['الحمل', 'الثور', 'الجوزاء', 'السرطان', 'الأسد', 'العذراء', 'الميزان', 'العقرب', 'القوس', 'الجدي', 'الدلو', 'الحوت'];
  const SIGNS_GLYPH = ['♈', '♉', '♊', '♋', '♌', '♍', '♎', '♏', '♐', '♑', '♒', '♓'];

  const ARCANA_NAMES_AR = {
    1: '١ · الساحر (المبادرة والقدرة)',
    2: '٢ · الكاهنة العليا (الحدس والسر)',
    3: '٣ · الإمبراطورة (الوفرة والخلق)',
    4: '٤ · الإمبراطور (البناء والسلطة)',
    5: '٥ · الكاهن الأكبر (الحكمة والنظام)',
    6: '٦ · العشاق (الاختيار والانسجام)',
    7: '٧ · العربة (القيادة والإنجاز)',
    8: '٨ · العدالة (التوازن والسببية)',
    9: '٩ · الناسك (البصيرة والعمق)',
    10: '١٠ · عجلة الحظ (الدورات والفرص)',
    11: '١١ · القوة (السيادة الداخلية)',
    12: '١٢ · المعلّق (الرؤية المغايرة)',
    13: '١٣ · التحول (التجديد الجذري)',
    14: '١٤ · الاعتدال (التناغم والشفاء)',
    15: '١٥ · الظل والجاذبية (الوعي بالرغبات)',
    16: '١٦ · البرج (اليقظة والتحرر)',
    17: '١٧ · النجمة (الإلهام والرسالة)',
    18: '١٨ · القمر (الخيال واللاوعي)',
    19: '١٩ · الشمس (الإشراق والنجاح)',
    20: '٢٠ · اليقظة الكبرى (نداء الروح)',
    21: '٢١ · العالم (الاكتمال والشمول)',
    22: '٢٢ · الروح الحرة (البدايات المفتوحة)'
  };

  let currentFilter = 'all';
  let currentSearch = '';
  let currentLang = localStorage.getItem(STORAGE_KEY_LANG) || 'ar';

  // =========================================================================
  // 1. TOAST NOTIFICATION HELPER
  // =========================================================================
  function showToast(message, action) {
    let toast = document.getElementById('aq-global-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'aq-global-toast';
      toast.className = 'aq-toast';
      toast.setAttribute('role', 'status');
      toast.setAttribute('aria-live', 'polite');
      document.body.appendChild(toast);
    }
    toast.textContent = '';
    toast.appendChild(document.createTextNode(message));
    if (action && action.href) {
      const link = document.createElement('a');
      link.className = 'aq-toast-link';
      link.href = action.href;
      link.textContent = action.label || 'افتح';
      toast.appendChild(link);
    }
    toast.classList.add('show');
    clearTimeout(toast.__timer);
    toast.__timer = setTimeout(() => {
      toast.classList.remove('show');
    }, action && action.href ? 6000 : 2800);
  }

  // =========================================================================
  // 2. SYMBOLIC & ASTROLOGICAL QUICK CALCULATORS
  // =========================================================================
  function calcLifePathNumber(dateStr) {
    if (!dateStr) return null;
    const core = window.AqeqLifePathCore, v = core.fromISO(dateStr);
    if (v !== null) return v;
    const digits = String(dateStr).replace(/\D/g, '').split('').map(Number);
    return digits.length ? core.reduceKeepMaster(digits.reduce((a, b) => a + b, 0)) : null;
  }

  function calcMatrixArcana(dateStr) {
    if (!dateStr) return null;
    const digits = String(dateStr).replace(/\D/g, '').split('').map(Number);
    if (!digits.length) return null;
    let sum = digits.reduce((a, b) => a + b, 0);
    while (sum > 22) {
      sum = String(sum).split('').reduce((a, b) => a + Number(b), 0);
    }
    return sum || 22;
  }

  function calcSunSignFromDate(dateStr) {
    if (!dateStr) return null;
    const parts = String(dateStr).split('-').map(Number);
    if (parts.length < 3) return null;
    const m = parts[1];
    const d = parts[2];
    if ((m === 3 && d >= 21) || (m === 4 && d <= 19)) return 0;
    if ((m === 4 && d >= 20) || (m === 5 && d <= 20)) return 1;
    if ((m === 5 && d >= 21) || (m === 6 && d <= 20)) return 2;
    if ((m === 6 && d >= 21) || (m === 7 && d <= 22)) return 3;
    if ((m === 7 && d >= 23) || (m === 8 && d <= 22)) return 4;
    if ((m === 8 && d >= 23) || (m === 9 && d <= 22)) return 5;
    if ((m === 9 && d >= 23) || (m === 10 && d <= 22)) return 6;
    if ((m === 10 && d >= 23) || (m === 11 && d <= 21)) return 7;
    if ((m === 11 && d >= 22) || (m === 12 && d <= 21)) return 8;
    if ((m === 12 && d >= 22) || (m === 1 && d <= 19)) return 9;
    if ((m === 1 && d >= 20) || (m === 2 && d <= 18)) return 10;
    return 11;
  }

  // =========================================================================
  // 3. DAILY COSMIC OBSERVATORY RIBBON (LIVE ASTRONOMY + NUMEROLOGY)
  // =========================================================================
  function updateObservatoryRibbon() {
    const sunEl = document.getElementById('aq-obs-sun');
    const moonEl = document.getElementById('aq-obs-moon');
    const dayNumEl = document.getElementById('aq-obs-daynum');
    const focusEl = document.getElementById('aq-obs-focus');
    const skyPlanetsStrip = document.getElementById('aq-home-sky-planets');
    if (!sunEl && !moonEl) return;

    const now = new Date();
    const isoToday = now.toISOString().slice(0, 10);
    const dayLp = calcLifePathNumber(isoToday) || 1;

    const dayThemesAr = {
      1: 'يوم المبادرة وبداية القرارات المستقلة',
      2: 'يوم الدبلوماسية، الإصغاء، وتعميق الروابط',
      3: 'يوم التعبير الإبداعي، الحوار، والانفتاح',
      4: 'يوم التنظيم، إرساء القواعد، والعمل المتقن',
      5: 'يوم المرونة، التغيير الواعي، وكسر الجمود',
      6: 'يوم التوازن الأسري، الرعاية، والجمال',
      7: 'يوم التأمل العميق، البحث، والهدوء الذهني',
      8: 'يوم الحسم المهني، التخطيط المالي، والإنجاز',
      9: 'يوم الإغلاق الحكيم، التسامح، وتصفية العوائق',
      11: 'يوم البصيرة الفائقة والإلهام الروحي (١١)',
      22: 'يوم البناء الكبير وتحويل الرؤى إلى واقع (٢٢)',
      33: 'يوم الحكمة القلبية والعطاء المتزن (٣٣)'
    };

    try {
      if (window.Astro && typeof window.Astro.chart === 'function') {
        const skyChart = window.Astro.chart({
          utcMs: now.getTime(),
          lat: 30.0444,
          lon: 31.2357,
          known: false
        });
        const degInSign = lon => Math.floor(((Number(lon) % 30) + 30) % 30);
        const sunBody = skyChart.bodies.find(b => b.key === 'sun');
        const moonBody = skyChart.bodies.find(b => b.key === 'moon');
        if (sunBody && sunEl) {
          sunEl.textContent = `${SIGNS_GLYPH[sunBody.sign]} ${SIGNS_AR[sunBody.sign]} (${degInSign(sunBody.lon)}°)`;
        }
        if (moonBody && moonEl) {
          moonEl.textContent = `${SIGNS_GLYPH[moonBody.sign]} القمر في ${SIGNS_AR[moonBody.sign]} (${degInSign(moonBody.lon)}°)`;
        }
        if (skyPlanetsStrip && Array.isArray(skyChart.bodies)) {
          const planetNamesAr = {
            mercury: '☿ عطارد',
            venus: '♀ الزهرة',
            mars: '♂ المريخ',
            jupiter: '♃ المشتري',
            saturn: '♄ زحل'
          };
          const pills = ['mercury', 'venus', 'mars', 'jupiter', 'saturn']
            .map(key => {
              const body = skyChart.bodies.find(b => b.key === key);
              if (!body) return '';
              const retroTag = body.retro ? ' (تراجع ℞)' : '';
              return `<span class="aq-sky-planet-pill"><b>${planetNamesAr[key]}:</b> ${SIGNS_GLYPH[body.sign]} ${SIGNS_AR[body.sign]} ${degInSign(body.lon)}°${retroTag}</span>`;
            })
            .filter(Boolean)
            .join('');
          if (pills) {
            skyPlanetsStrip.innerHTML = pills;
          }
        }
      } else {
        const sIdx = calcSunSignFromDate(isoToday) ?? 0;
        if (sunEl) sunEl.textContent = `${SIGNS_GLYPH[sIdx]} برج ${SIGNS_AR[sIdx]}`;
        if (moonEl) moonEl.textContent = 'اضغط لاستكشاف السماء الآن';
      }
    } catch (_) {
      const sIdx = calcSunSignFromDate(isoToday) ?? 0;
      if (sunEl) sunEl.textContent = `${SIGNS_GLYPH[sIdx]} برج ${SIGNS_AR[sIdx]}`;
    }

    if (dayNumEl) {
      dayNumEl.textContent = `الرقم الكوني ${dayLp} · ${isoToday}`;
    }
    if (focusEl) {
      focusEl.textContent = dayThemesAr[dayLp] || dayThemesAr[1];
    }
  }

  // =========================================================================
  // 4. SAVED READINGS & PERSONAL LIBRARY ENGINE
  // =========================================================================
  function getSavedReadings() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_READINGS);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  }

  function setSavedReadings(list) {
    try {
      localStorage.setItem(STORAGE_KEY_READINGS, JSON.stringify(list.slice(0, 80)));
    } catch (_) {}
    updateSavedCounterBadges();
    renderPersonalLibrary();
    renderHomePersonalInsights();
  }

  function saveReading(item) {
    if (!item || !item.title) return null;
    const list = getSavedReadings();
    const entry = {
      id: 'aq_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      type: item.type || 'natal',
      typeLabel: item.typeLabel || 'قراءة محفوظة',
      title: item.title,
      subtitle: item.subtitle || '',
      route: item.route || '#chart',
      inputs: item.inputs || null,
      payload: item.payload || null,
      createdAt: new Date().toISOString()
    };
    list.unshift(entry);
    setSavedReadings(list);
    showToast('تم حفظ القراءة في مكتبتك الشخصية', { href: '#library', label: 'افتح مكتبتي' });
    return entry;
  }

  function deleteReading(id) {
    const list = getSavedReadings().filter(r => r.id !== id);
    setSavedReadings(list);
    showToast('تم حذف القراءة من المكتبة');
  }

  function updateSavedCounterBadges() {
    const count = getSavedReadings().length;
    document.querySelectorAll('.aq-saved-count').forEach(el => {
      el.textContent = String(count);
    });
  }

  function formatDateShort(isoStr) {
    if (!isoStr) return '';
    try {
      const d = new Date(isoStr);
      return d.toLocaleDateString('ar-EG', { year: 'numeric', month: 'short', day: 'numeric' });
    } catch (_) {
      return String(isoStr).slice(0, 10);
    }
  }

  function restoreSavedReading(item) {
    if (!item) return;
    if (item.inputs) {
      if (item.type === 'natal') {
        location.hash = '#chart';
        setTimeout(() => {
          const nameEl = document.getElementById('f-name');
          const dateEl = document.getElementById('f-date');
          const timeEl = document.getElementById('f-time');
          const noTimeEl = document.getElementById('f-unknown');
          if (nameEl && item.inputs.name) nameEl.value = item.inputs.name;
          if (dateEl && item.inputs.date) {
            dateEl.value = item.inputs.date;
            dateEl.dispatchEvent(new Event('change', { bubbles: true }));
          }
          if (noTimeEl && typeof item.inputs.noTime === 'boolean') {
            noTimeEl.checked = item.inputs.noTime;
            noTimeEl.dispatchEvent(new Event('change', { bubbles: true }));
          }
          if (timeEl && item.inputs.time) {
            timeEl.value = item.inputs.time;
            timeEl.dispatchEvent(new Event('change', { bubbles: true }));
          }
          const form = document.getElementById('cform');
          if (form) form.requestSubmit();
        }, 120);
        return;
      }

      if (item.type === 'matrix-compat' || item.type === 'matrix-child') {
        const child = item.type === 'matrix-child';
        location.hash = child ? '#matrix-child' : '#matrix-compat';
        setTimeout(() => {
          const put = (id, v) => { const e = document.getElementById(id); if (!e) return; e.value = v || ''; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); };
          if (child) { put('mxk-n', item.inputs.name); put('mxk-d', item.inputs.date); }
          else { put('mxc-n1', item.inputs.name1); put('mxc-d1', item.inputs.date1); put('mxc-n2', item.inputs.name2); put('mxc-d2', item.inputs.date2); }
          const form = document.getElementById(child ? 'mxk-form' : 'mxc-form');
          if (form) form.requestSubmit();
        }, 250);
        return;
      }

      if (item.type === 'matrix') {
        location.hash = '#matrix';
        setTimeout(() => {
          const nameEl = document.getElementById('m-name');
          const dateEl = document.getElementById('m-date');
          if (nameEl && item.inputs.name) nameEl.value = item.inputs.name;
          if (dateEl && item.inputs.date) {
            dateEl.value = item.inputs.date;
            dateEl.dispatchEvent(new Event('change', { bubbles: true }));
          }
          const form = document.getElementById('mform');
          if (form) form.requestSubmit();
        }, 120);
        return;
      }

      if (item.type === 'lifepath') {
        location.hash = '#lifepath';
        setTimeout(() => {
          const nameEl = document.getElementById('lp-name');
          const dateEl = document.getElementById('lp-date');
          if (nameEl && item.inputs.name) nameEl.value = item.inputs.name;
          if (dateEl && item.inputs.date) {
            dateEl.value = item.inputs.date;
            dateEl.dispatchEvent(new Event('change', { bubbles: true }));
          }
          const form = document.getElementById('lpform');
          if (form) {
            form.hidden = false;
            form.style.display = 'block';
            form.requestSubmit();
          }
        }, 120);
        return;
      }

      if (item.type === 'compat' && item.route === '#life-path-synastry') {
        location.hash = '#life-path-synastry';
        setTimeout(() => {
          const n1 = document.getElementById('syn-name-a');
          const d1 = document.getElementById('syn-date-a');
          const n2 = document.getElementById('syn-name-b');
          const d2 = document.getElementById('syn-date-b');
          if (n1 && item.inputs.name1) n1.value = item.inputs.name1;
          if (d1 && item.inputs.date1) {
            d1.value = item.inputs.date1;
            d1.dispatchEvent(new Event('change', { bubbles: true }));
          }
          if (n2 && item.inputs.name2) n2.value = item.inputs.name2;
          if (d2 && item.inputs.date2) {
            d2.value = item.inputs.date2;
            d2.dispatchEvent(new Event('change', { bubbles: true }));
          }
          const form = document.getElementById('synastry-form');
          if (form) form.requestSubmit();
        }, 120);
        return;
      }
    }

    if (item.route) {
      if (item.route.startsWith('#')) {
        location.hash = item.route;
      } else {
        location.href = item.route;
      }
    }
  }

  // =========================================================================
  // 5. RENDER PERSONAL OBSERVATORY DASHBOARD & LIBRARY IN #account + HOME
  // =========================================================================
  function getProfileBirthData() {
    const profDate =
      document.getElementById('profile-birth-date')?.value ||
      document.getElementById('prof-bdate')?.value;
    const profPref =
      document.getElementById('profile-preferred-name')?.value?.trim() || '';
    const profName =
      document.getElementById('profile-first-name')?.value?.trim() ||
      document.getElementById('prof-first-name')?.value?.trim() || '';
    const profLast =
      document.getElementById('profile-last-name')?.value?.trim() ||
      document.getElementById('prof-last-name')?.value?.trim() || '';
    const profTime =
      document.getElementById('profile-birth-time')?.value ||
      document.getElementById('prof-btime')?.value;
    const profTimeUnk =
      document.getElementById('profile-time-unknown')?.checked ??
      document.getElementById('prof-btime-unknown')?.checked;
    const profCity =
      document.getElementById('profile-birth-city')?.value?.trim() || '';
    const profCountry =
      document.getElementById('profile-birth-country')?.value?.trim() || '';

    if (profDate) {
      const fullName = profPref || [profName, profLast].filter(Boolean).join(' ').trim();
      const data = {
        name: fullName,
        firstName: profName,
        lastName: profLast,
        preferredName: profPref,
        date: profDate,
        time: profTime || '12:00',
        noTime: Boolean(profTimeUnk),
        city: profCity,
        country: profCountry
      };
      try {
        localStorage.setItem(STORAGE_KEY_PROFILE_CACHE, JSON.stringify(data));
      } catch (_) {}
      return data;
    }

    try {
      const cached = localStorage.getItem(STORAGE_KEY_PROFILE_CACHE);
      if (cached) return JSON.parse(cached);
    } catch (_) {}
    return null;
  }

  function updateCosmicIdentitySummary() {
    const sunNode = document.getElementById('aq-id-sun');
    const lpNode = document.getElementById('aq-id-lp');
    const matrixNode = document.getElementById('aq-id-matrix');
    const savedCountNode = document.getElementById('aq-id-saved-count');

    const homeSunNode = document.getElementById('aq-home-cid-sun');
    const homeLpNode = document.getElementById('aq-home-cid-lp');
    const homeMatrixNode = document.getElementById('aq-home-cid-matrix');
    const homeStatusNode = document.getElementById('aq-home-cid-status');

    const profile = getProfileBirthData();
    const bdate =
      profile?.date ||
      document.getElementById('f-date')?.value ||
      document.getElementById('m-date')?.value ||
      document.getElementById('lp-date')?.value ||
      document.getElementById('q-date')?.value;

    if (bdate) {
      const sIdx = calcSunSignFromDate(bdate);
      const lp = calcLifePathNumber(bdate);
      const arcana = calcMatrixArcana(bdate);

      const sunText = sIdx !== null ? `${SIGNS_GLYPH[sIdx]} برج ${SIGNS_AR[sIdx]}` : 'أدخل تاريخ الميلاد';
      const lpText = lp ? `مسار الحياة ${lp}` : '—';
      const arcanaText = arcana ? (ARCANA_NAMES_AR[arcana] || `أركانا ${arcana}`) : '—';

      if (sunNode) sunNode.textContent = sunText;
      if (lpNode) lpNode.textContent = lpText;
      if (matrixNode) matrixNode.textContent = arcanaText;

      if (homeSunNode) homeSunNode.textContent = sunText;
      if (homeLpNode) homeLpNode.textContent = lpText;
      if (homeMatrixNode) homeMatrixNode.textContent = arcanaText;
      if (homeStatusNode) {
        const displayName = profile?.name ? `لـ ${profile.name} · ` : '';
        homeStatusNode.textContent = `البصمة الفلكية والرقمية المحسوبة ${displayName}لتاريخ الميلاد (${bdate}).`;
      }
    } else {
      if (sunNode) sunNode.textContent = 'أكمل تاريخ ميلادك';
      if (lpNode) lpNode.textContent = 'يحسب تلقائيًا';
      if (matrixNode) matrixNode.textContent = 'يحسب تلقائيًا';
    }

    if (savedCountNode) {
      savedCountNode.textContent = `${getSavedReadings().length} قراءة محفوظة`;
    }
  }

  function renderHomePersonalInsights() {
    const homeBox = document.getElementById('aq-home-personal-insights');
    if (!homeBox) return;

    const all = getSavedReadings();
    if (all.length === 0) {
      homeBox.innerHTML = `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:20px;flex-wrap:wrap;">
          <div>
            <strong style="display:block;font-family:var(--font-display);font-size:1.25rem;color:var(--ink-brown);margin-bottom:6px;">أرشيفك الفلكي الشخصي جاهز للحفظ</strong>
            <p style="margin:0;color:var(--muted-text);font-size:0.92rem;line-height:1.75;max-width:60ch;">عند حساب خريطة ميلادك، مصفوفة القدر، مسار الحياة، أو التوافق، اضغط على زر «حفظ في مكتبتي» لتظهر قراءاتك المحفوظة هنا للرجوع إليها في أي وقت.</p>
          </div>
          <div style="display:flex;gap:10px;flex-wrap:wrap;">
            <a href="#account" class="aq-section-pill">إدارة مكتبتي وحسابي</a>
          </div>
        </div>
      `;
      return;
    }

    const recent = all.slice(0, 3);
    homeBox.innerHTML = `
      <div class="aq-lib-grid">
        ${recent.map(item => `
          <article class="aq-lib-card">
            <div>
              <div class="aq-lib-card-top">
                <span class="aq-lib-type-tag">${String(item.typeLabel || 'قراءة').replace(/[<>]/g, '')}</span>
                <span class="aq-lib-date">${formatDateShort(item.createdAt)}</span>
              </div>
              <h4 class="aq-lib-card-title">${String(item.title || '').replace(/[<>]/g, '')}</h4>
              <p class="aq-lib-card-sub">${String(item.subtitle || '').replace(/[<>]/g, '')}</p>
            </div>
            <div class="aq-lib-card-actions">
              <button type="button" class="aq-lib-open-btn" data-home-open-id="${item.id}">فتح واستعادة القراءة</button>
            </div>
          </article>
        `).join('')}
      </div>
    `;

    homeBox.querySelectorAll('[data-home-open-id]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-home-open-id');
        const target = all.find(r => r.id === id);
        if (target) restoreSavedReading(target);
      });
    });
  }

  function renderPersonalLibrary() {
    const grid = document.getElementById('aq-lib-grid');
    updateCosmicIdentitySummary();
    renderHomePersonalInsights();
    if (!grid) return;

    const all = getSavedReadings();
    const filtered = all.filter(item => {
      const matchType = currentFilter === 'all' || item.type === currentFilter;
      const q = currentSearch.trim().toLowerCase();
      const matchSearch = !q ||
        (item.title && item.title.toLowerCase().includes(q)) ||
        (item.subtitle && item.subtitle.toLowerCase().includes(q)) ||
        (item.typeLabel && item.typeLabel.toLowerCase().includes(q));
      return matchType && matchSearch;
    });

    if (filtered.length === 0) {
      grid.innerHTML = `
        <div style="grid-column: 1 / -1; text-align: center; padding: 32px 20px; border-radius: 16px; border: 1px dashed rgba(198, 165, 107, 0.45); background: #FAF7F0;">
          <strong style="display: block; color: var(--ink-brown); font-family: var(--font-display); font-size: 1.15rem; margin-bottom: 8px;">
            ${all.length === 0 ? 'مكتبتك الشخصية جاهزة لحفظ قراءاتك' : 'لا توجد قراءات مطابقة لبحثك الحالي'}
          </strong>
          <p style="margin: 0 auto 16px; max-width: 460px; font-size: 0.88rem; color: var(--muted-text); line-height: 1.75;">
            ${all.length === 0
              ? 'احسب خريطة ميلادك، مصفوفة القدر، مسار الحياة، التوافق، واضغط «حفظ في مكتبتي» للرجوع إليها في أي وقت.'
              : 'جرّب تغيير كلمة البحث أو اختيار تصنيف آخر لعرض قراءاتك المحفوظة.'}
          </p>
          <div style="display: flex; justify-content: center; gap: 8px; flex-wrap: wrap;">
            <a href="#chart" class="aq-section-pill">حساب خريطة الميلاد</a>
            <a href="#matrix" class="aq-section-pill">مصفوفة القدر</a>
            <a href="#lifepath" class="aq-section-pill">مسار الحياة</a>
          </div>
        </div>
      `;
      return;
    }

    grid.innerHTML = '';
    filtered.forEach(item => {
      const card = document.createElement('article');
      card.className = 'aq-lib-card';
      card.innerHTML = `
        <div>
          <div class="aq-lib-card-top">
            <span class="aq-lib-type-tag">${item.typeLabel || 'قراءة'}</span>
            <span class="aq-lib-date">${formatDateShort(item.createdAt)}</span>
          </div>
          <h4 class="aq-lib-card-title">${String(item.title || '').replace(/[<>]/g, '')}</h4>
          <p class="aq-lib-card-sub">${String(item.subtitle || '').replace(/[<>]/g, '')}</p>
        </div>
        <div class="aq-lib-card-actions">
          <button type="button" class="aq-lib-open-btn" data-open-id="${item.id}">فتح واستعادة القراءة</button>
          <button type="button" class="aq-lib-del-btn" data-del-id="${item.id}" title="حذف القراءة" aria-label="حذف القراءة">حذف</button>
        </div>
      `;

      const openBtn = card.querySelector('[data-open-id]');
      if (openBtn) {
        openBtn.addEventListener('click', () => restoreSavedReading(item));
      }

      const delBtn = card.querySelector('[data-del-id]');
      if (delBtn) {
        delBtn.addEventListener('click', () => {
          if (delBtn.dataset.confirming === 'true') {
            deleteReading(item.id);
          } else {
            delBtn.dataset.confirming = 'true';
            delBtn.textContent = 'تأكيد الحذف؟';
            setTimeout(() => {
              if (delBtn.isConnected) {
                delBtn.dataset.confirming = 'false';
                delBtn.textContent = 'حذف';
              }
            }, 3000);
          }
        });
      }

      grid.appendChild(card);
    });
  }

  function initAccountDashboardAndLibrary() {
    const acctShell = document.querySelector('#account .acct-card-shell');
    if (!acctShell || document.getElementById('aq-personal-observatory-hub')) return;

    const hub = document.createElement('div');
    hub.id = 'aq-personal-observatory-hub';
    hub.className = 'aq-dashboard-grid';
    hub.innerHTML = `
      <!-- Cosmic Identity Summary Strip -->
      <div class="aq-identity-summary" aria-label="ملخص البصمة الفلكية والرقمية">
        <div class="aq-id-metric">
          <span class="aq-id-metric-label">البرج الشمسي</span>
          <strong class="aq-id-metric-val" id="aq-id-sun">أكمل تاريخ ميلادك</strong>
        </div>
        <div class="aq-id-metric">
          <span class="aq-id-metric-label">رقم مسار الحياة</span>
          <strong class="aq-id-metric-val" id="aq-id-lp">يحسب تلقائيًا</strong>
        </div>
        <div class="aq-id-metric">
          <span class="aq-id-metric-label">أركانا مصفوفة القدر</span>
          <strong class="aq-id-metric-val" id="aq-id-matrix">يحسب تلقائيًا</strong>
        </div>
        <div class="aq-id-metric">
          <span class="aq-id-metric-label">الأرشيف الشخصي</span>
          <strong class="aq-id-metric-val" id="aq-id-saved-count">0 قراءة محفوظة</strong>
        </div>
      </div>

      <!-- Quick Launch Observatory Shortcuts -->
      <div class="aq-dash-shortcuts" aria-label="الوصول السريع للأدوات">
        <a href="#chart" class="aq-dash-shortcut">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3"/></svg>
          <span>خريطة الميلاد</span>
        </a>
        <a href="#lifepath" class="aq-dash-shortcut">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4 19l16-14M4 5h6v6M14 13h6v6"/></svg>
          <span>مسار الحياة</span>
        </a>
        <a href="#matrix" class="aq-dash-shortcut">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><polygon points="12 2 22 12 12 22 2 12"/><rect x="6" y="6" width="12" height="12"/></svg>
          <span>مصفوفة القدر</span>
        </a>
        <a href="#compat" class="aq-dash-shortcut">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="9" cy="12" r="5"/><circle cx="15" cy="12" r="5"/></svg>
          <span>التوافق والعلاقات</span>
        </a>
      </div>

      <!-- Personal Library Panel -->
      <div class="aq-library-panel">
        <div class="aq-library-header">
          <h3 class="aq-library-title">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" style="color: var(--aq-accent-gold);"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>
            <span>مكتبة قراءاتي وتقاريري المحفوظة</span>
          </h3>
          <span style="font-size: 0.78rem; color: var(--aq-text-muted);">محفوظة على هذا المتصفح · تستعاد بضغطة واحدة</span>
        </div>

        <div class="aq-library-controls">
          <input
            type="search"
            id="aq-lib-search"
            class="aq-lib-search"
            placeholder="ابحث في قراءاتك المحفوظة (الاسم، التاريخ، نوع القراءة)..."
            aria-label="ابحث في قراءاتك المحفوظة"
          />
          <div class="aq-lib-filters" role="tablist" aria-label="تصفية القراءات المحفوظة">
            <button type="button" class="aq-lib-filter-btn active" data-lib-filter="all">الكل</button>
            <button type="button" class="aq-lib-filter-btn" data-lib-filter="natal">خريطة الميلاد</button>
            <button type="button" class="aq-lib-filter-btn" data-lib-filter="matrix">مصفوفة القدر</button>
            <button type="button" class="aq-lib-filter-btn" data-lib-filter="lifepath">مسار الحياة</button>
            <button type="button" class="aq-lib-filter-btn" data-lib-filter="compat">التوافق</button>
          </div>
        </div>

        <div class="aq-lib-grid" id="aq-lib-grid"></div>
      </div>
    `;

    acctShell.appendChild(hub);

    const searchInput = document.getElementById('aq-lib-search');
    if (searchInput) {
      searchInput.addEventListener('input', () => {
        currentSearch = searchInput.value;
        renderPersonalLibrary();
      });
    }

    hub.querySelectorAll('[data-lib-filter]').forEach(btn => {
      btn.addEventListener('click', () => {
        currentFilter = btn.getAttribute('data-lib-filter') || 'all';
        hub.querySelectorAll('[data-lib-filter]').forEach(b => b.classList.toggle('active', b === btn));
        renderPersonalLibrary();
      });
    });

    renderPersonalLibrary();
    updateSavedCounterBadges();

    document.addEventListener('change', (e) => {
      if (e.target && e.target.id && e.target.id.startsWith('prof-')) {
        updateCosmicIdentitySummary();
      }
    });
  }

  // =========================================================================
  // 6. AUTO-FILL FROM PROFILE & SAVE-TO-LIBRARY ON CALCULATOR RESULTS
  // =========================================================================
  function injectFormAutoFillBars() {
    const formsConfig = [
      {
        formId: 'cform',
        onFill: (prof) => {
          const nameEl = document.getElementById('f-name');
          const dateEl = document.getElementById('f-date');
          const timeEl = document.getElementById('f-time');
          const noTimeEl = document.getElementById('f-unknown');
          if (nameEl && prof.name) nameEl.value = prof.name;
          if (dateEl && prof.date) {
            dateEl.value = prof.date;
            dateEl.dispatchEvent(new Event('change', { bubbles: true }));
          }
          if (noTimeEl && typeof prof.noTime === 'boolean') {
            noTimeEl.checked = prof.noTime;
            noTimeEl.dispatchEvent(new Event('change', { bubbles: true }));
          }
          if (timeEl && prof.time) {
            timeEl.value = prof.time;
            timeEl.dispatchEvent(new Event('change', { bubbles: true }));
          }
          const cityOK = !prof.city || (window.AqeeqChartContext && window.AqeeqChartContext.applyProfileCity && window.AqeeqChartContext.applyProfileCity(prof));
          showToast(cityOK ? 'تم ملء بيانات الميلاد من ملفك الشخصي' : 'تم ملء بيانات الميلاد. اختر مدينة الميلاد من القائمة قبل الحساب');
        }
      },
      {
        formId: 'mform',
        onFill: (prof) => {
          const nameEl = document.getElementById('m-name');
          const dateEl = document.getElementById('m-date');
          if (nameEl && prof.name) nameEl.value = prof.name;
          if (dateEl && prof.date) {
            dateEl.value = prof.date;
            dateEl.dispatchEvent(new Event('change', { bubbles: true }));
          }
          showToast('تم ملء بيانات الميلاد من ملفك الشخصي');
        }
      },
      {
        formId: 'lpform',
        onFill: (prof) => {
          const nameEl = document.getElementById('lp-name');
          const dateEl = document.getElementById('lp-date');
          if (nameEl && prof.name) nameEl.value = prof.name;
          if (dateEl && prof.date) {
            dateEl.value = prof.date;
            dateEl.dispatchEvent(new Event('change', { bubbles: true }));
          }
          showToast('تم ملء بيانات الميلاد من ملفك الشخصي');
        }
      }
    ];

    formsConfig.forEach(cfg => {
      const form = document.getElementById(cfg.formId);
      if (!form || form.querySelector('.aq-autofill-bar')) return;

      const bar = document.createElement('div');
      bar.className = 'aq-autofill-bar';
      bar.innerHTML = `
        <span>استخدام بيانات الميلاد المحفوظة في ملفك الشخصي</span>
        <button type="button" class="aq-autofill-btn">تعبئة تلقائية من حسابي</button>
      `;

      const btn = bar.querySelector('button');
      btn.addEventListener('click', () => {
        const prof = getProfileBirthData();
        if (prof && prof.date) {
          cfg.onFill(prof);
        } else {
          showToast('احفظ تاريخ ميلادك أولاً في قسم «حسابي» أو أدخله هنا وسيتم تذكّره تلقائيًا');
        }
      });

      form.insertBefore(bar, form.firstChild);
    });
  }

  function attachFormCachingAndSaveBars() {
    // 1. Natal Chart
    const chartForm = document.getElementById('cform');
    if (chartForm) {
      chartForm.addEventListener('submit', () => {
        const name = document.getElementById('f-name')?.value?.trim() || '';
        const date = document.getElementById('f-date')?.value || '';
        const time = document.getElementById('f-time')?.value || '12:00';
        const noTime = Boolean(document.getElementById('f-unknown')?.checked);
        if (date) {
          try {
            const prev = getProfileBirthData() || {};
            const same = prev.date === date;
            localStorage.setItem(STORAGE_KEY_PROFILE_CACHE, JSON.stringify(Object.assign({}, same ? prev : {}, { name: name || (same ? prev.name : '') || '', date, time, noTime })));
          } catch (_) {}
          updateCosmicIdentitySummary();
        }
      });
    }

    // Inject Save Bar + 20-Dimension Chapter Filter when Natal Chart is rendered
    const onNatalRendered = (e) => {
      const resultEl = document.getElementById('result');
      if (!resultEl) return;

      // Ensure Recharts resizes when #tb-charts tab is clicked
      const tabCharts = document.getElementById('tb-charts') || document.getElementById('tab-charts');
      if (tabCharts && !tabCharts.__aqResizeBound) {
        tabCharts.__aqResizeBound = true;
        tabCharts.addEventListener('click', () => {
          setTimeout(() => {
            window.dispatchEvent(new Event('resize'));
            if (window.renderPlanetDistribution && window.__lastNatalChart) {
              const rootEl = document.getElementById('planet-distribution-container') || document.getElementById('aq-planet-distribution-root');
              if (rootEl) window.renderPlanetDistribution(rootEl, window.__lastNatalChart);
            }
          }, 60);
        });
      }

      if (resultEl.querySelector('.aq-reading-action-bar')) return;

      const raw = e?.detail || window.AqeeqChartContext?.getNatal?.() || window.__lastNatalChart;
      const chart = raw?.ch && Array.isArray(raw.ch.bodies) ? raw.ch : raw;
      const name = document.getElementById('f-name')?.value?.trim() || 'خريطتي الفلكية';
      const date = document.getElementById('f-date')?.value || '';
      const time = document.getElementById('f-time')?.value || '';
      const noTime = Boolean(document.getElementById('f-unknown')?.checked);
      const sunBody = chart?.bodies?.find(b => (b.key || b.id || '').toLowerCase() === 'sun');
      const moonBody = chart?.bodies?.find(b => (b.key || b.id || '').toLowerCase() === 'moon');
      const subtitle = [
        date,
        sunBody ? `الشمس في ${SIGNS_AR[sunBody.sign]}` : '',
        moonBody ? `القمر في ${SIGNS_AR[moonBody.sign]}` : ''
      ].filter(Boolean).join(' · ');

      const bar = document.createElement('div');
      bar.className = 'aq-reading-action-bar animate-lux-card delay-100 transition-all duration-500 ease-out hover:border-[#BDA16A]/35';
      bar.innerHTML = `
        <div class="aq-reading-meta">
          <span class="aq-reading-badge">التقرير الفلكي الكامل</span>
          <strong style="color: var(--ink-brown); font-size: 0.9rem;">${name.replace(/[<>]/g, '')}</strong>
          <span style="color: var(--muted-text); font-size: 0.8rem;">${subtitle}</span>
        </div>
        <div class="aq-reading-actions">
          <button type="button" class="aq-save-reading-btn transition-all duration-300 hover:-translate-y-0.5" id="aq-save-natal-btn">
            <span>حفظ الخريطة في مكتبتي</span>
          </button>
        </div>
      `;

      const saveBtn = bar.querySelector('#aq-save-natal-btn');
      if (saveBtn) {
        saveBtn.addEventListener('click', () => {
          saveReading({
            type: 'natal',
            typeLabel: 'خريطة الميلاد الفلكية',
            title: name,
            subtitle: subtitle || date,
            route: '#chart',
            inputs: { name, date, time, noTime }
          });
          saveBtn.classList.add('is-saved');
          saveBtn.innerHTML = '<span>محفوظة في مكتبتك</span>';
        });
      }

      const summaryCard = resultEl.querySelector('.chart-summary-card');
      if (summaryCard && summaryCard.nextSibling) {
        resultEl.insertBefore(bar, summaryCard.nextSibling);
      } else {
        resultEl.insertBefore(bar, resultEl.firstChild);
      }

      // Inject Chapter Filter inside #tp1 / #tp-natal
      const tpNatal = document.getElementById('tp1') || document.getElementById('tp-natal');
      if (tpNatal && !tpNatal.querySelector('.aq-chapter-nav')) {
        const nav = document.createElement('div');
        nav.className = 'aq-chapter-nav animate-lux-card delay-150';
        nav.setAttribute('role', 'region');
        nav.setAttribute('aria-label', 'تصفية فصول الخريطة الفلكية');
        nav.innerHTML = `
          <button type="button" class="aq-chapter-chip active transition-all duration-300" data-ch-filter="all">جميع الكواكب والنقاط</button>
          <button type="button" class="aq-chapter-chip transition-all duration-300" data-ch-filter="big3">الثالوث الأساسي (الطالع · الشمس · القمر)</button>
          <button type="button" class="aq-chapter-chip transition-all duration-300" data-ch-filter="personal">الكواكب الشخصية (عطارد · الزهرة · المريخ)</button>
          <button type="button" class="aq-chapter-chip transition-all duration-300" data-ch-filter="social">الكواكب الاجتماعية والكونية</button>
          <button type="button" class="aq-chapter-chip transition-all duration-300" data-ch-filter="karmic">العقد القمرية والكارما</button>
        `;

        nav.querySelectorAll('[data-ch-filter]').forEach(chip => {
          chip.addEventListener('click', () => {
            const cat = chip.getAttribute('data-ch-filter') || 'all';
            nav.querySelectorAll('[data-ch-filter]').forEach(c => c.classList.toggle('active', c === chip));
            const articles = Array.from(tpNatal.querySelectorAll('article.rd'));
            let visibleIndex = 0;
            articles.forEach((art, idx) => {
              const num = idx + 1;
              if (cat === 'all') {
                art.hidden = false;
              } else if (cat === 'big3') {
                art.hidden = !(num >= 1 && num <= 3);
              } else if (cat === 'personal') {
                art.hidden = !(num >= 4 && num <= 6);
              } else if (cat === 'social') {
                art.hidden = !(num >= 7 && num <= 11);
              } else if (cat === 'karmic') {
                art.hidden = !(num >= 12);
              }
              if (!art.hidden) {
                art.classList.remove('animate-lux-card');
                void art.offsetWidth;
                art.style.animationDelay = `${Math.min(visibleIndex * 55, 280)}ms`;
                art.classList.add('animate-lux-card');
                visibleIndex++;
              }
            });
          });
        });

        const firstReading = tpNatal.querySelector('article.rd');
        if (firstReading) {
          tpNatal.insertBefore(nav, firstReading);
        }
      }
    };

    window.addEventListener('aqeeq:chart-rendered', onNatalRendered);

    // 2. Observe Matrix of Destiny (#mresult), Life Path (#lpresult), and Synastry (#cp-out, #syn-result)
    const observeTargets = [
      {
        id: 'mresult',
        type: 'matrix',
        typeLabel: 'مصفوفة القدر',
        route: '#matrix',
        getMeta: () => {
          const name = document.getElementById('m-name')?.value?.trim() || 'مصفوفة القدر';
          const date = document.getElementById('m-date')?.value || '';
          const arc = calcMatrixArcana(date);
          return {
            title: name,
            subtitle: [date, arc ? (ARCANA_NAMES_AR[arc] || `أركانا ${arc}`) : ''].filter(Boolean).join(' · '),
            inputs: { name, date }
          };
        }
      },
      {
        id: 'lpresult',
        type: 'lifepath',
        typeLabel: 'مسار الحياة والأرقام',
        route: '#lifepath',
        getMeta: () => {
          const name = document.getElementById('lp-name')?.value?.trim() || 'قراءة مسار الحياة';
          const date = document.getElementById('lp-date')?.value || '';
          const lp = calcLifePathNumber(date);
          return {
            title: name,
            subtitle: [date, lp ? `مسار الحياة رقم ${lp}` : ''].filter(Boolean).join(' · '),
            inputs: { name, date }
          };
        }
      },
      {
        id: 'cp-out',
        type: 'compat',
        typeLabel: 'توافق الخرائط الفلكية',
        route: '#compat',
        getMeta: () => {
          const n1 = document.getElementById('cp1_name')?.value?.trim() || 'الشخص الأول';
          const n2 = document.getElementById('cp2_name')?.value?.trim() || 'الشخص الثاني';
          return {
            title: `${n1} + ${n2}`,
            subtitle: 'مقارنة الاتصالات الكوكبية والخريطة المركّبة',
            inputs: null
          };
        }
      },
      {
        id: 'syn-result',
        type: 'compat',
        typeLabel: 'شفرة العلاقات ومسار الحياة',
        route: '#life-path-synastry',
        getMeta: () => {
          const n1 = document.getElementById('syn-name-a')?.value?.trim() || 'الطرف الأول';
          const d1 = document.getElementById('syn-date-a')?.value || '';
          const n2 = document.getElementById('syn-name-b')?.value?.trim() || 'الطرف الثاني';
          const d2 = document.getElementById('syn-date-b')?.value || '';
          return {
            title: `${n1} + ${n2}`,
            subtitle: [d1, d2].filter(Boolean).join(' × '),
            inputs: { name1: n1, date1: d1, name2: n2, date2: d2 }
          };
        }
      }
    ];

    observeTargets.forEach(cfg => {
      const container = document.getElementById(cfg.id);
      if (!container) return;

      const observer = new MutationObserver(() => {
        if (container.hidden || !container.innerHTML.trim()) return;
        if (container.querySelector('.aq-reading-action-bar')) return;

        const meta = cfg.getMeta();
        if (meta.inputs?.date) {
          try {
            /* لا نمسّ بيانات صاحب الملف: نكتب فقط إذا لم يكن له تاريخ محفوظ (حساب شخص آخر لا يستبدله، ولا نفقد وقته أو مدينته) */
            const prev = getProfileBirthData();
            if (!prev || !prev.date) {
              localStorage.setItem(STORAGE_KEY_PROFILE_CACHE, JSON.stringify({
                name: meta.inputs.name || '',
                date: meta.inputs.date,
                time: '12:00',
                noTime: true
              }));
            }
          } catch (_) {}
          updateCosmicIdentitySummary();
        }

        const bar = document.createElement('div');
        bar.className = 'aq-reading-action-bar';
        bar.innerHTML = `
          <div class="aq-reading-meta">
            <span class="aq-reading-badge">${cfg.typeLabel}</span>
            <strong style="color: var(--ink-brown); font-size: 0.9rem;">${String(meta.title).replace(/[<>]/g, '')}</strong>
            <span style="color: var(--muted-text); font-size: 0.8rem;">${String(meta.subtitle).replace(/[<>]/g, '')}</span>
          </div>
          <div class="aq-reading-actions">
            <button type="button" class="aq-save-reading-btn">
              <span>حفظ التقرير في مكتبتي</span>
            </button>
          </div>
        `;

        const btn = bar.querySelector('.aq-save-reading-btn');
        btn.addEventListener('click', () => {
          const freshMeta = cfg.getMeta();
          saveReading({
            type: cfg.type,
            typeLabel: cfg.typeLabel,
            title: freshMeta.title,
            subtitle: freshMeta.subtitle,
            route: cfg.route,
            inputs: freshMeta.inputs
          });
          btn.classList.add('is-saved');
          btn.innerHTML = '<span>تم الحفظ في مكتبتك</span>';
        });

        container.insertBefore(bar, container.firstChild);
      });

      observer.observe(container, { childList: true, attributes: true, attributeFilter: ['hidden'] });
    });
  }

  // =========================================================================
  // 7. HOME PILLAR CATEGORY FILTER & ACTIVE ROUTE HIGHLIGHTING
  // =========================================================================
  function initHomePillarFilter() {
    const filterButtons = document.querySelectorAll('[data-pillar-filter]');
    if (!filterButtons.length) return;

    filterButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        const cat = btn.getAttribute('data-pillar-filter') || 'all';
        filterButtons.forEach(b => b.classList.toggle('active', b === btn));

        document.querySelectorAll('.home .grp').forEach(grp => {
          if (grp.classList.contains('hidden-feature')) return;
          const grpId = grp.id;
          const isMatch =
            cat === 'all' ||
            (cat === 'discover' && grpId === 'cat-discover') ||
            (cat === 'relations' && grpId === 'cat-relations') ||
            (cat === 'tarot' && grpId === 'cat-tarot') ||
            (cat === 'account' && grpId === 'cat-account') ||
            (cat === 'forecast' && (grpId === 'cat-account' || grpId === 'cat-forecast'));
          grp.hidden = !isMatch;
          grp.classList.toggle('aq-grp-hidden', !isMatch);
        });
      });
    });
  }

  function syncActiveNavLinks() {
    const hash = location.hash || '#home';
    document.querySelectorAll('.tnav a').forEach(a => {
      const href = a.getAttribute('href');
      a.classList.toggle('aq-nav-active', href === hash);
    });
    document.querySelectorAll('.bnav a').forEach(a => {
      const href = a.getAttribute('href');
      a.classList.toggle('on', href === hash);
    });
  }

  // =========================================================================
  // 8. LANGUAGE & DIRECTION SWITCHER (AR RTL / EN LTR)
  // =========================================================================
  function applyLanguageDirection(lang) {
    currentLang = lang === 'en' ? 'en' : 'ar';
    localStorage.setItem(STORAGE_KEY_LANG, currentLang);

    const html = document.documentElement;
    html.setAttribute('lang', currentLang);
    html.setAttribute('dir', currentLang === 'en' ? 'ltr' : 'rtl');

    const langBtn = document.getElementById('aq-lang-toggle');
    if (langBtn) {
      langBtn.textContent = currentLang === 'en' ? 'عربي · RTL' : 'EN · LTR';
      langBtn.setAttribute('title', currentLang === 'en' ? 'التبديل إلى العربية' : 'Switch interface direction to English LTR');
    }

    document.querySelectorAll('[data-i18n-ar][data-i18n-en]').forEach(el => {
      el.textContent = currentLang === 'en'
        ? el.getAttribute('data-i18n-en')
        : el.getAttribute('data-i18n-ar');
    });
  }

  function initLanguageSwitcher() {
    const langBtn = document.getElementById('aq-lang-toggle');
    if (langBtn) {
      langBtn.addEventListener('click', () => {
        applyLanguageDirection(currentLang === 'ar' ? 'en' : 'ar');
      });
    }
    if (currentLang === 'en') {
      applyLanguageDirection('en');
    }
  }

  // =========================================================================
  // INITIALIZE PLATFORM
  // =========================================================================
  function init() {
    updateObservatoryRibbon();
    initAccountDashboardAndLibrary();
    updateCosmicIdentitySummary();
    renderHomePersonalInsights();
    injectFormAutoFillBars();
    attachFormCachingAndSaveBars();
    initHomePillarFilter();
    initLanguageSwitcher();
    syncActiveNavLinks();
    updateSavedCounterBadges();

    const qDate = document.getElementById('q-date');
    if (qDate) {
      qDate.addEventListener('change', () => {
        updateCosmicIdentitySummary();
      });
    }
    const qForm = document.getElementById('qform');
    if (qForm) {
      qForm.addEventListener('submit', () => {
        const dateVal = document.getElementById('q-date')?.value;
        if (dateVal) {
          try {
            const existing = getProfileBirthData() || {};
            if (!existing.date) {
              localStorage.setItem(STORAGE_KEY_PROFILE_CACHE, JSON.stringify({
                ...existing,
                date: dateVal
              }));
            }
          } catch (_) {}
        }
        setTimeout(updateCosmicIdentitySummary, 50);
      });
    }

    const LIB_ROUTES = ['#library', '#saved', '#my-reports'];
    const keepRoute = (alias, canonical) => (window.AqKeepRoute ? window.AqKeepRoute(alias, canonical) : location.replace(canonical));
    function openLibraryRoute() {
      if (LIB_ROUTES.indexOf(location.hash) === -1) return;
      /* المسجّل: مكتبته جوه «أنت» → تبويب الحفظ. الزائر: لوحة المكتبة في شاشة الحساب. */
      /* وضع المراجعة: الزائر يشوف المكتبة زي المسجّل، مش شاشة دخول */
      const signedIn = !!(window.AqSession && window.AqSession.user) || !!window.AQ_REVIEW_OPEN;
      if (signedIn) {
        keepRoute(location.hash || '#library', '#for-you');
        setTimeout(() => {
          const openSaved = document.querySelector('#for-you [data-sv]');
          if (openSaved) openSaved.click();
        }, 700);
        return;
      }
      keepRoute(location.hash || '#library', '#account');
      setTimeout(() => {
        const panel = document.querySelector('.aq-library-panel');
        if (!panel) return;
        try { panel.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (_) { panel.scrollIntoView(); }
        panel.classList.add('aq-lib-flash');
        setTimeout(() => panel.classList.remove('aq-lib-flash'), 2000);
      }, 400);
    }
    openLibraryRoute();

    window.addEventListener('hashchange', () => {
      syncActiveNavLinks();
      openLibraryRoute();
      if (location.hash === '#account' || location.hash === '#home' || !location.hash) {
        renderPersonalLibrary();
      }
    });
  }

  window.AqeeqPlatform = {
    saveReading,
    deleteReading,
    getSavedReadings,
    restoreSavedReading,
    showToast,
    applyLanguageDirection,
    syncProfileToPlatform: () => {
      updateCosmicIdentitySummary();
      renderHomePersonalInsights();
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
;
/* ==== assets/js/chart-prefill.js ==== */
/* تعبئة بيانات الميلاد المحفوظة تلقائيًا في نماذج الخرائط (الشخص الأول فقط)، وإزالة شريط "تعبئة تلقائية من حسابي"
   وأقسام "كيف تقرأ ..." من صفحات الخرائط. لا يغيّر أي حساب. */
(function () {
  'use strict';
  var G = [
    { form: 'mform', d: 'm-date', n: 'm-name', g: 'm-gender' },
    { form: 'lpform', d: 'lp-date', n: 'lp-name', g: 'lp-gender' },
    { form: 'synastry-form', d: 'syn-date-a', n: 'syn-name-a', g: 'syn-gender-a' },
    { form: 'mxc-form', d: 'mxc-d1', n: 'mxc-n1' },
    { form: 'sj-form', d: 'sj-date', n: 'sj-name', t: 'sj-time', u: 'sj-notime' },
    { form: 'kg-form', d: 'kg-date', n: 'kg-name', g: 'kg-gender', t: 'kg-time', u: 'kg-notime' },
    { form: 'zw-form', d: 'zw-date', n: 'zw-name', g: 'zw-gender', t: 'zw-time', u: 'zw-notime' }
  ];
  function el(id) { return id && document.getElementById(id); }
  function fire(e) { ['input', 'change'].forEach(function (t) { e.dispatchEvent(new Event(t, { bubbles: true })); }); }
  function p2(n) { return ('0' + n).slice(-2); }
  function fill(g) {
    var f = el(g.form), d = el(g.d), C = window.AqeeqChartContext;
    if (!f || !d || g.done || g.edited || d.value || !C || !C.getOrPrefill) return;
    var n; try { n = C.getOrPrefill(); } catch (e) { return; }
    if (!n || !n.y || !n.m || !n.d) return;
    g.done = true;
    d.value = n.y + '-' + p2(n.m) + '-' + p2(n.d); fire(d);
    var nm = el(g.n); if (nm && n.name && !nm.value) { nm.value = n.name; fire(nm); }
    var gd = el(g.g); if (gd && n.gender && !gd.value) { gd.value = n.gender; fire(gd); }
    var u = el(g.u), t = el(g.t);
    if (u) { u.checked = !n.known; fire(u); }
    if (t) { t.value = n.known ? p2(n.hh) + ':' + p2(n.mm) : ''; fire(t); }
    var c = el(g.c);
    if (c && n.placeName) {
      for (var i = 0; i < c.options.length; i++) {
        if (c.options[i].text.indexOf(n.placeName) > -1) { c.value = c.options[i].value; fire(c); break; }
      }
    }
  }
  function clean() {
    document.querySelectorAll('.aq-autofill-bar').forEach(function (b) { b.remove(); });
    document.querySelectorAll('.aq-mx-read').forEach(function (b) { b.remove(); });
  }
  function run() { clean(); G.forEach(fill); }
  function start() {
    G.forEach(function (g) {
      var f = el(g.form); if (!f) return;
      f.addEventListener('input', function (e) { if (e.isTrusted) g.edited = true; }, true);
      f.addEventListener('change', function (e) { if (e.isTrusted) g.edited = true; }, true);
    });
    run();
    new MutationObserver(function () { clean(); }).observe(document.body, { childList: true, subtree: true });
    ['hashchange', 'aqeeq:natal-ready', 'aqeeq:profile-saved', 'aqeeq:cities-ready'].forEach(function (e) { window.addEventListener(e, run); document.addEventListener(e, run); });
    [400, 1200, 2500, 5000].forEach(function (ms) { setTimeout(run, ms); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
;
/* ==== assets/js/readings-v2.js ==== */
/* قراءات النسخة الثانية: طبقة عرض فقط.
   أي نص فيه title + deep (+ verdict أو summary) يُعرض كبطاقة: عنوان، ملخص، وزر «تعمّق أكثر»
   يفتح النص العميق في شيت من الأسفل. أي نص بلا هذه الحقول يبقى على عرضه القديم كما هو.
   لا تكتب نصًا ولا تغيّره: تقرأ الحقول كما هي من ملفات data/synastry. */
(function () {
  'use strict';
  var VERSION = '20261203r1';
  var CSS = [
    '.rv2-card{position:relative;background:linear-gradient(160deg,rgba(255,255,255,.8),rgba(255,250,240,.5))!important;border:1px solid rgba(200,150,58,.42)!important;border-radius:26px!important;backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);box-shadow:0 12px 30px rgba(120,70,30,.12)!important;padding:20px 20px 18px!important;margin:0 0 16px!important}',
    '.rv2-card h3.rv2-t{font-family:Amiri,serif!important;font-weight:700!important;font-size:1.7rem!important;line-height:1.35!important;color:#5a182a!important;margin:0 0 4px!important;letter-spacing:0!important}',
    '.rv2-card .rv2-bar{width:44px;height:2px;border-radius:2px;background:linear-gradient(90deg,#e6c27a,#c8963a);margin:6px 0 12px}',
    '.rv2-card p.rv2-s{margin:0 0 16px!important;font-family:Cairo,system-ui,sans-serif!important;font-size:.98rem!important;line-height:2!important;color:#3a2a22!important;font-weight:600!important}',
    '.rv2-card button.rv2-more{display:flex!important;align-items:center;justify-content:center;gap:8px;width:100%!important;padding:13px!important;border-radius:999px!important;border:1px solid rgba(200,150,58,.6)!important;background:linear-gradient(135deg,#fffefb,#fbf3e3)!important;color:#5a182a!important;font-family:Cairo,system-ui,sans-serif!important;font-weight:800!important;font-size:.95rem!important;line-height:1.2!important;cursor:pointer;box-shadow:0 8px 20px rgba(200,150,58,.22)!important}',
    '.rv2-card button.rv2-more svg{width:16px;height:16px;stroke:currentColor;fill:none;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}',
    '.rv2-sheet{position:fixed;inset:0;z-index:2147480000;display:none}',
    '.rv2-sheet.on{display:block}',
    '.rv2-sheet .rv2-bg{position:absolute;inset:0;background:rgba(58,30,20,.38);backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px)}',
    '.rv2-sheet .rv2-sh{position:absolute;left:0;right:0;bottom:0;max-height:92vh;display:flex;flex-direction:column;overflow:hidden;max-width:520px;margin:0 auto;border-radius:28px 28px 0 0;background:linear-gradient(180deg,rgba(255,252,246,.98),rgba(251,243,227,.98))!important;border:1px solid rgba(200,150,58,.42)!important;box-shadow:0 -14px 40px rgba(90,40,20,.25)}',
    '.rv2-sheet .rv2-h{position:relative;flex:0 0 auto;padding:18px 22px 10px;border-bottom:1px solid rgba(200,150,58,.22)}',
    '.rv2-sheet button.rv2-x{position:absolute;top:18px;left:22px;width:40px;height:40px;border-radius:50%;border:1px solid rgba(200,150,58,.42)!important;background:rgba(255,255,255,.85)!important;color:#5a182a!important;font-family:Cairo,system-ui,sans-serif!important;font-size:20px!important;line-height:1!important;cursor:pointer;padding:0!important}',
    '.rv2-sheet h3.rv2-st{font-family:Amiri,serif!important;font-weight:700!important;font-size:1.7rem!important;line-height:1.35!important;color:#5a182a!important;margin:0 52px 6px 0!important;letter-spacing:0!important}',
    '.rv2-sheet .rv2-bar2{width:44px;height:2px;background:linear-gradient(90deg,#e6c27a,#c8963a);margin:4px 0 2px}',
    '.rv2-sheet .rv2-b{flex:1 1 auto;overflow:auto;-webkit-overflow-scrolling:touch;padding:16px 22px 40px;overscroll-behavior:contain}',
    '.rv2-sheet .rv2-b p{margin:0 0 16px!important;font-family:Cairo,system-ui,sans-serif!important;font-size:1.02rem!important;line-height:2.1!important;color:#3a2a22!important;font-weight:600!important}',
    '.rv2-sheet .rv2-b h5{margin:14px 0 6px!important;font-family:Cairo,system-ui,sans-serif!important;font-size:1.02rem!important;line-height:1.7!important;color:#6A2038!important;font-weight:800!important;padding-inline-start:9px;border-inline-start:3px solid #B98A3E}'
  ].join('');
  function css() {
    if (document.getElementById('rv2-css')) return;
    var s = document.createElement('style'); s.id = 'rv2-css'; s.textContent = CSS;
    document.head.appendChild(s);
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function inline(s) { return esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>'); }
  function renderDeep(t) {
    var out = [], p = [];
    function fp() { if (p.length) { out.push('<p>' + p.map(inline).join('<br>') + '</p>'); p = []; } }
    String(t || '').replace(/\r/g, '').split('\n').forEach(function (line) {
      var v = line.trim(), h = v.match(/^\*\*([^*]+)\*\*$/);
      if (!v) { fp(); return; }
      if (h) { fp(); out.push('<h5>' + inline(h[1]) + '</h5>'); return; }
      p.push(line);
    });
    fp(); return out.join('');
  }
  function fields(e) {
    if (!e) return null;
    if (e.v2 && e.v2.deep) return { title: e.v2.title, verdict: e.v2.verdict || e.v2.summary, deep: e.v2.deep };
    return { title: e.title_v2 || e.title, verdict: e.verdict || e.summary, deep: e.deep };
  }
  function isV2(e) { var f = fields(e); return !!(f && f.title && f.deep && (f.verdict || (e && e.summary))); }
  var store = [], root = null, ttl = null, body = null;
  function build() {
    if (root) return;
    root = document.createElement('div');
    root.className = 'rv2-sheet';
    root.setAttribute('dir', 'rtl');
    root.innerHTML = '<div class="rv2-bg" data-rv2x></div><div class="rv2-sh" role="dialog" aria-modal="true"><div class="rv2-h"><button type="button" class="rv2-x" data-rv2x aria-label="إغلاق">×</button><h3 class="rv2-st"></h3><div class="rv2-bar2"></div></div><div class="rv2-b"></div></div>';
    document.body.appendChild(root);
    ttl = root.querySelector('.rv2-st');
    body = root.querySelector('.rv2-b');
  }
  function open(i) {
    var e = store[i]; if (!e) return;
    build();
    ttl.textContent = e.title || '';
    body.innerHTML = renderDeep(e.deep || '');
    body.scrollTop = 0;
    root.classList.add('on');
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
  }
  function close() {
    if (!root) return;
    root.classList.remove('on');
    document.documentElement.style.overflow = '';
    document.body.style.overflow = '';
  }
  function card(e) {
    var f = fields(e) || {};
    var i = store.push({ title: f.title, verdict: f.verdict || (e && e.summary) || '', deep: f.deep || '' }) - 1;
    return '<div class="rv2-card" dir="rtl"><h3 class="rv2-t">' + esc(store[i].title) + '</h3><div class="rv2-bar"></div><p class="rv2-s">' + esc(store[i].verdict) + '</p><button type="button" class="rv2-more" data-rv2="' + i + '">تعمّق أكثر<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 6.5L9 12l5.5 5.5"/></svg></button></div>';
  }
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest ? ev.target.closest('[data-rv2]') : null;
    if (b) { open(parseInt(b.getAttribute('data-rv2'), 10)); return; }
    if (ev.target.closest && ev.target.closest('[data-rv2x]')) close();
  });
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') close(); });
  css();
  window.AqReadingsV2 = { version: VERSION, isV2: isV2, card: card };
})();
;
/* ==== assets/js/synastry-interpretations.js ==== */
/* نصوص التوافق الفلكي (سيناستري): طبقة عرض فقط. لا تحسب شيئًا في المحرك.
   تقرأ مواضع خريطتي الميلاد من حدث aqeeq:chiron-synastry وتعرض نص كل اتصال بين كوكبين من الشخصين
   من data/synastry/aspect.json (المعتمد فقط). المفتاح: synastry.aspect.<الأسبق>.<النوع>.<الأحدث>. */
(function () {
  'use strict';
  var VERSION = '20261203s20';
  var PL = ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto'];
  var AR = { sun: 'الشمس', moon: 'القمر', mercury: 'عطارد', venus: 'الزهرة', mars: 'المريخ', jupiter: 'المشتري', saturn: 'زحل', uranus: 'أورانوس', neptune: 'نبتون', pluto: 'بلوتو' };
  var GL = { sun: '☉', moon: '☽', mercury: '☿', venus: '♀', mars: '♂', jupiter: '♃', saturn: '♄', uranus: '♅', neptune: '♆', pluto: '♇' };
  var AS = [{ s: 'conjunction', n: 'اقتران', g: '☌', a: 0, o: 8 }, { s: 'sextile', n: 'سداسي', g: '⚹', a: 60, o: 4 },
    { s: 'square', n: 'تربيع', g: '□', a: 90, o: 6 }, { s: 'trine', n: 'تثليث', g: '△', a: 120, o: 6 }, { s: 'opposition', n: 'مقابلة', g: '☍', a: 180, o: 8 }];
  var cache = null, token = 0;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function norm(x) { x = x % 360; return x < 0 ? x + 360 : x; }
  function d180(x) { x = norm(x); return x > 180 ? 360 - x : x; }
  function inline(s) { return esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>'); }
  function render(t) {
    var out = [], p = [];
    function fp() { if (p.length) { out.push('<p>' + p.map(inline).join('<br>') + '</p>'); p = []; } }
    String(t || '').replace(/\r/g, '').split('\n').forEach(function (line) {
      var v = line.trim(), h = v.match(/^\*\*([^*]+)\*\*$/);
      if (!v) { fp(); return; }
      if (h) { fp(); out.push('<h5 class="syn-h">' + inline(h[1]) + '</h5>'); return; }
      p.push(line);
    });
    fp(); return out.join('');
  }
  function load() {
    if (cache) return cache;
    cache = fetch('data/synastry/aspect.json?v=' + VERSION).then(function (r) { return r.ok ? r.json() : []; })
      .then(function (a) { var ix = {}; (Array.isArray(a) ? a : []).forEach(function (e) { if (e && e.status === 'approved' && e.text) ix[e.id] = e; }); return ix; }, function () { return {}; });
    return cache;
  }
  function body(P, k) { var l = P && P.ch && P.ch.bodies || []; for (var i = 0; i < l.length; i++) if (l[i].key === k) return l[i]; return null; }
  function pairs(P1, P2) {
    var list = [];
    PL.forEach(function (a) { PL.forEach(function (b) {
      var A = body(P1, a), B = body(P2, b); if (!A || !B) return;
      var diff = d180(A.lon - B.lon);
      for (var i = 0; i < AS.length; i++) {
        var lim = AS[i].o + ((a === 'sun' || a === 'moon' || b === 'sun' || b === 'moon') ? 1 : 0), o = Math.abs(diff - AS[i].a);
        if (o <= lim) {
          var first = PL.indexOf(a) <= PL.indexOf(b) ? a : b, second = first === a ? b : a;
          list.push({ a: a, b: b, as: AS[i], orb: o, id: 'synastry.aspect.' + first + '.' + AS[i].s + '.' + second }); break;
        }
      }
    }); });
    return list.sort(function (x, y) { return x.orb - y.orb; });
  }
  function mount(d, t) {
    if (!d || !d.first || !d.second) return;
    var out = document.getElementById('cp-out'), stack = out && out.querySelector('.cp-details-stack');
    if (!stack) { if (t < 20) setTimeout(function () { mount(d, t + 1); }, 150); return; }
    var my = ++token;
    load().then(function (ix) {
      if (my !== token) return;
      var old = out.querySelector('.syn-tx'); if (old) old.remove();
      var list = pairs(d.first, d.second).filter(function (x) { return ix[x.id]; });
      if (!list.length) return;
      var n1 = esc(d.first.name || 'الأول'), n2 = esc(d.second.name || 'الثاني');
      var rows = list.map(function (x) {
        var e = ix[x.id];
        if (window.AqReadingsV2 && window.AqReadingsV2.isV2(e)) return window.AqReadingsV2.card(e);
        return '<details class="syn-row"><summary><span class="syn-g">' + GL[x.a] + ' ' + x.as.g + ' ' + GL[x.b] + '</span><span class="syn-t"><b>' + AR[x.a] + ' ' + n1 + ' ' + x.as.n + ' ' + AR[x.b] + ' ' + n2 + '</b><small>' + esc(e.summary || '') + '</small></span><i class="syn-o">' + x.orb.toFixed(1) + '°</i></summary><div class="syn-b">' + render(e.text) + '</div></details>';
      }).join('');
      var el = document.createElement('details');
      el.className = 'lpa-card cp-acc syn-tx';
      el.innerHTML = '<summary class="lpa-sum"><span class="lpa-t">تفاصيل الكواكب بينكما</span><small class="lpa-s">' + list.length + ' اتصالًا بين خريطتيكما</small></summary><div class="lpa-body cp-accordion-body">' + rows + '</div>';
      stack.insertBefore(el, stack.firstChild);
    });
  }
  function css() {
    if (document.getElementById('syn-tx-css')) return;
    var s = document.createElement('style'); s.id = 'syn-tx-css';
    s.textContent = '.syn-tx .syn-row{background:#FFFBF2;border:1px solid #E6CFA6;border-radius:14px;margin:0 0 10px;overflow:hidden}.syn-row>summary{list-style:none;cursor:pointer;display:flex;align-items:center;gap:10px;padding:12px 13px}.syn-row>summary::-webkit-details-marker{display:none}.syn-g{flex:none;min-width:64px;text-align:center;font-size:1.05rem;color:#8A3350;direction:ltr}.syn-t{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px;color:#4A1428}.syn-t b{font-size:.95rem}.syn-t small{font-size:.82rem;line-height:1.6;color:#6b4a52}.syn-o{flex:none;font-style:normal;font-size:.78rem;color:#8A3350;direction:ltr}.syn-b{padding:2px 16px 14px;color:#4A1428;font-size:.97rem;line-height:1.95}.syn-b p{margin:0 0 10px}.syn-h{margin:12px 0 4px;font-size:1rem;color:#6A2038;padding-inline-start:9px;border-inline-start:3px solid #B98A3E}';
    document.head.appendChild(s);
  }
  css();
  window.addEventListener('aqeeq:chiron-synastry', function (e) { var d = e.detail; setTimeout(function () { mount(d, 0); }, 250); });
})();
;
/* ==== assets/js/composite-interpretations.js ==== */
/* نصوص الخريطة المركّبة (سيناستري): طبقة عرض فقط. لا تحسب شيئًا جديدًا في المحرك.
   تقرأ مواضع الخريطة المركّبة من calculateComposite الموجود أصلًا في صفحة التوافق
   وتعرض نصوصها من data/synastry/composite.json (المعتمد فقط).
   الطبقات: composite-sign (كوكب العلاقة في برج)، composite-aspect (اتصال داخل المركّبة)،
   composite-asc (طالع العلاقة)، composite-house (كوكب العلاقة في بيت)، composite-mc (وسط سماء العلاقة). */
(function () {
  'use strict';
  var VERSION = '20261203c2';
  var PL = ['sun', 'moon', 'mercury', 'venus', 'mars'];
  var AR = { sun: 'الشمس', moon: 'القمر', mercury: 'عطارد', venus: 'الزهرة', mars: 'المريخ' };
  var OWN = { sun: 'شمس العلاقة', moon: 'قمر العلاقة', mercury: 'عطارد العلاقة', venus: 'زهرة العلاقة', mars: 'مريخ العلاقة' };
  var GL = { sun: '☉', moon: '☽', mercury: '☿', venus: '♀', mars: '♂' };
  var SG = ['aries', 'taurus', 'gemini', 'cancer', 'leo', 'virgo', 'libra', 'scorpio', 'sagittarius', 'capricorn', 'aquarius', 'pisces'];
  var SGN = { aries: 'الحمل', taurus: 'الثور', gemini: 'الجوزاء', cancer: 'السرطان', leo: 'الأسد', virgo: 'العذراء', libra: 'الميزان', scorpio: 'العقرب', sagittarius: 'القوس', capricorn: 'الجدي', aquarius: 'الدلو', pisces: 'الحوت' };
  var SGG = { aries: '♈', taurus: '♉', gemini: '♊', cancer: '♋', leo: '♌', virgo: '♍', libra: '♎', scorpio: '♏', sagittarius: '♐', capricorn: '♑', aquarius: '♒', pisces: '♓' };
  var ASFULL = { conj: 'conjunction', opp: 'opposition', tri: 'trine', sq: 'square' };
  var ASN = { conj: 'اقتران', opp: 'مقابلة', tri: 'تثليث', sq: 'تربيع' };
  var cache = null, token = 0;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function norm(x) { x = x % 360; return x < 0 ? x + 360 : x; }
  function signOf(lon) { return SG[Math.floor(norm(lon) / 30) % 12]; }
  function inline(s) { return esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>'); }
  function render(t) {
    var out = [], p = [];
    function fp() { if (p.length) { out.push('<p>' + p.map(inline).join('<br>') + '</p>'); p = []; } }
    String(t || '').replace(/\r/g, '').split('\n').forEach(function (line) {
      var v = line.trim(), h = v.match(/^\*\*([^*]+)\*\*$/);
      if (!v) { fp(); return; }
      if (h) { fp(); out.push('<h5 class="syn-h">' + inline(h[1]) + '</h5>'); return; }
      p.push(line);
    });
    fp(); return out.join('');
  }
  function load() {
    if (cache) return cache;
    cache = fetch('data/synastry/composite.json?v=' + VERSION).then(function (r) { return r.ok ? r.json() : []; })
      .then(function (a) { var ix = {}; (Array.isArray(a) ? a : []).forEach(function (e) { if (e && e.status === 'approved' && e.text) ix[e.id] = e; }); return ix; }, function () { return {}; });
    return cache;
  }
  function houseOf(lon, cusps) {
    if (!cusps || cusps.length !== 12) return null;
    lon = norm(lon);
    for (var i = 0; i < 12; i++) {
      var a = norm(cusps[i]), b = norm(cusps[(i + 1) % 12]);
      var span = norm(b - a);
      if (norm(lon - a) < span) return i + 1;
    }
    return null;
  }
  function v2(e) { return !!(e && window.AqReadingsV2 && window.AqReadingsV2.isV2(e)); }
  function row(glyph, title, sub, text, e) {
    if (v2(e)) return window.AqReadingsV2.card(e);
    return '<details class="syn-row"><summary><span class="syn-g">' + glyph + '</span><span class="syn-t"><b>' + esc(title) + '</b><small>' + esc(sub || '') + '</small></span></summary><div class="syn-b">' + render(text) + '</div></details>';
  }
  function mount(d, t) {
    if (!d || !d.first || !d.second || !window.AqeqSynastry) return;
    var comp = document.querySelector('#cp-out .cp-composite .lpa-body');
    if (!comp) { if (t < 20) setTimeout(function () { mount(d, t + 1); }, 150); return; }
    var my = ++token;
    var C = window.AqeqSynastry.calculateComposite(d.first, d.second);
    load().then(function (ix) {
      if (my !== token) return;
      var old = comp.querySelector('.cmps-tx'); if (old) old.remove();
      var blocks = [];
      var signs = [], houses = [], aspects = [];
      (C.positions || []).forEach(function (p) {
        var sg = signOf(p.lon), e = ix['synastry.composite.sign.' + p.key + '.' + sg];
        if (e) signs.push(row(GL[p.key] + ' ' + SGG[sg], OWN[p.key] + ' في ' + SGN[sg], e.summary, e.text, e));
        var h = houseOf(p.lon, C.cusps), eh = h && ix['synastry.composite.house.' + p.key + '.' + h];
        if (eh) houses.push(row(GL[p.key], OWN[p.key] + ' في البيت ' + h, eh.summary, eh.text, eh));
      });
      (C.aspects || []).forEach(function (x) {
        var a = PL.indexOf(x.a) <= PL.indexOf(x.b) ? x.a : x.b, b = a === x.a ? x.b : x.a;
        var ty = ASFULL[x.asp && x.asp.k]; if (!ty) return;
        var e = ix['synastry.composite.aspect.' + a + '.' + ty + '.' + b];
        if (e) aspects.push(row(GL[x.a] + ' ' + (x.asp.g || '') + ' ' + GL[x.b], AR[x.a] + ' العلاقة ' + ASN[x.asp.k] + ' ' + AR[x.b] + ' العلاقة', e.summary, e.text, e));
      });
      var ascE = C.anglesKnown && C.asc != null && ix['synastry.composite.asc.' + signOf(C.asc)];
      var mcE = C.anglesKnown && C.mc != null && ix['synastry.composite.mc.' + signOf(C.mc)];
      if (signs.length) blocks.push('<h5 class="syn-h">شخصية العلاقة: كواكبها في الأبراج</h5>' + signs.join(''));
      if (ascE) blocks.push('<h5 class="syn-h">واجهة العلاقة أمام العالم</h5>' + row('↑ ' + SGG[signOf(C.asc)], 'طالع العلاقة في ' + SGN[signOf(C.asc)], ascE.summary, ascE.text, ascE));
      if (houses.length) blocks.push('<h5 class="syn-h">بيوت العلاقة: أين تعيش طاقتكما</h5>' + houses.join(''));
      if (mcE) blocks.push('<h5 class="syn-h">طموح العلاقة وصورتها العامة</h5>' + row('◇ ' + SGG[signOf(C.mc)], 'وسط سماء العلاقة في ' + SGN[signOf(C.mc)], mcE.summary, mcE.text, mcE));
      if (aspects.length) blocks.push('<h5 class="syn-h">حوار كواكب العلاقة فيما بينها</h5>' + aspects.join(''));
      if (!blocks.length) return;
      var el = document.createElement('div');
      el.className = 'cmps-tx';
      el.innerHTML = '<h5 class="syn-h">قراءة الخريطة المركّبة: العلاقة كشخصية مستقلة</h5><p>الخريطة المركّبة تقرأ العلاقة نفسها ككيان له شخصية ومزاج ولغة، لا كل واحد فيكما وحده.</p>' + blocks.join('');
      comp.appendChild(el);
    });
  }
  window.addEventListener('aqeeq:chiron-synastry', function (e) { mount(e.detail || {}, 0); });
})();
;
/* ==== assets/js/session-guard.js ==== */
/* حالة الدخول + خصوصية الخروج: عند تسجيل الخروج تُمسح بيانات هذا المتصفح (التعبئة التلقائية والمحفوظات المحلية والنشاط)
   وتبقى بيانات الحساب محفوظة على الخادم. تعرض أيضًا window.AqSession وحدث aq:session لبقية الواجهة. لا تمسّ منطق auth. */
(function () {
  'use strict';
  var KEYS = ['aqeeq_profile_cache_v1', 'aqeeq_preferred_name_v1', 'aqeeq_saved_readings_v1', 'aqeeq_activity_v1', 'aq-last-birth-v1', 'aq-gender', 'aqeeq_yp_saved_v1', 'aqeeq_precalc_v1', 'aq-last-calc-v1'];
  var S = window.AqSession = { known: false, user: null, wipe: wipe };
  function wipe() { KEYS.forEach(function (k) { try { localStorage.removeItem(k); } catch (_) {} }); }
  S.isAdmin = false;
  function checkAdmin(user) {
    S.isAdmin = false; document.documentElement.removeAttribute('data-admin');
    if (!user) return;
    try {
      window.aqeeqSupabase.rpc('is_app_admin').then(function (r) {
        if (r && r.data === true && S.user && S.user.id === user.id) {
          S.isAdmin = true; document.documentElement.setAttribute('data-admin', '1');
          if (!window.__aqPaywallOrig) { window.__aqPaywallOrig = window.openPaywallModal; window.openPaywallModal = function () {}; }
          document.dispatchEvent(new CustomEvent('aq:admin'));
        }
      }, function () {});
    } catch (_) {}
  }
  function apply(user) {
    S.known = true; S.user = user || null; checkAdmin(user);
    document.documentElement.setAttribute('data-auth', user ? 'in' : 'out'); document.documentElement.setAttribute('data-auth-known', '1');
    document.dispatchEvent(new CustomEvent('aq:session', { detail: { user: S.user } }));
  }
  function hook() {
    var sb = window.aqeeqSupabase;
    if (!sb || !sb.auth) return false;
    sb.auth.onAuthStateChange(function (ev, session) {
      var user = session && session.user ? session.user : null;
      if (ev === 'SIGNED_OUT') {
        wipe(); apply(null);
        try { location.hash = '#home'; } catch (_) {}
        setTimeout(function () { location.reload(); }, 60);
        return;
      }
      if (ev === 'INITIAL_SESSION' && !user) wipe();
      apply(user);
    });
    return true;
  }
  document.documentElement.setAttribute('data-auth', 'out');
  var n = 0, t = setInterval(function () { if (hook() || ++n > 60) clearInterval(t); }, 150);
})();
;
/* ==== assets/js/inline/page-15.js ==== */
(function(){var t=0;document.addEventListener('scroll',function(){window.__aqScroll=true;clearTimeout(t);t=setTimeout(function(){window.__aqScroll=false;},140);},{capture:true,passive:true});})();
;
/* ==== assets/js/astro-extra-inputs.js ==== */
/* Input heading labels only, no calculation state changes. */
(function(){'use strict';function run(){[['compat','.cpx-head','خريطة التوافق الفلكي','ما الذي يجمعكما، وأين تحتاجان إلى فهم أعمق؟'],['year2027','.y27-intro','ما سيحدث في 2027','أي أبواب تفتحها لك سنة 2027؟']].forEach(function(c){var s=document.getElementById(c[0]);if(!s)return;var h=s.querySelector(c[1]);if(!h||h.querySelector('.aq-form-question'))return;var e=h.querySelector('.eyebrow');if(e)e.textContent='عقيق أسترو · '+c[2];var q=document.createElement('p');q.className='aq-form-question';q.textContent=c[3];var t=h.querySelector('h2');if(t)t.parentNode.insertBefore(q,t.nextSibling);});}if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run);else run();})();
/* Automatic saved-data filling replaces the removed manual bar. Never changes the second person. */
(function(){'use strict';
var groups=[{form:'cp-form',prefix:'cp1'},{form:'y27-form',prefix:'y27'}];
function el(id){return document.getElementById(id);}
function fire(e){e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}));}
function pad(n){return ('0'+n).slice(-2);}
function fill(g){var f=el(g.form),d=el(g.prefix+'-date'),C=window.AqeeqChartContext;if(!f||!d||g.edited||g.done||d.value||!C||!C.getOrPrefill)return;
var n;try{n=C.getOrPrefill();}catch(e){return;}if(!n||!n.y||!n.m||!n.d)return;
var city=el(g.prefix+'-city'),i=C.cityIndexByName&&C.cityIndexByName(n.placeName);if(city&&(typeof i!=='number'||i<0))return;
g.done=true;d.value=n.y+'-'+pad(n.m)+'-'+pad(n.d);fire(d);
var u=el(g.prefix+'-unknown'),t=el(g.prefix+'-time'),name=el(g.prefix+'-name');if(u){u.checked=!n.known;fire(u);}if(t){t.value=n.known?pad(n.hh)+':'+pad(n.mm):'';fire(t);}if(city){city.value=String(i);fire(city);}if(name&&n.name&&!name.value){name.value=n.name;fire(name);}}
function run(){groups.forEach(fill);}
function start(){groups.forEach(function(g){var f=el(g.form);if(!f)return;['input','change'].forEach(function(type){f.addEventListener(type,function(e){if(e.isTrusted&&e.target.id&&e.target.id.indexOf(g.prefix+'-')===0)g.edited=true;if(e.isTrusted&&e.target.closest&&e.target.closest(g.prefix==='cp1'?'#cp1':'#y27-form'))g.edited=true;},true);});});run();var tries=0,t=setInterval(function(){run();if(++tries>=100||groups.every(function(g){return g.done||g.edited;}))clearInterval(t);},150);}
['hashchange','aqeeq:natal-ready','aqeeq:profile-saved','aqeeq:cities-ready'].forEach(function(e){window.addEventListener(e,run);document.addEventListener(e,run);});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();

/* Browser name suggestions off for the first person, matching the second person. */
(function(){'use strict';function run(){['mxc-n1','syn-name-a'].forEach(function(id){var e=document.getElementById(id);if(e)e.setAttribute('autocomplete','off');});}if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run);else run();})();
;
/* ==== assets/js/kigaku-engine.js ==== */
/* عقيق أسترو · محرك تسع النجوم اليابانية (كيو سي كيغاكو) — حساب فعلي من تاريخ الميلاد.
   - سنة النجوم تبدأ عند ليتشون (الشمس عند 315°)، وشهرها يتبع المصطلحات الشمسية الاثني عشر (كل 30°).
   - بدون وقت ميلاد يُحسب آخر اليوم، فيدخل يوم التحول في الشهر الجديد كما في الجداول اليابانية (حسب التاريخ).
   - النجمة الأساسية (هونمي): مجموع أرقام السنة يُختزل إلى رقم واحد r. 11 - r ثم يُطوى إلى 1..9 للجميع (هونمي سي، نجمة سنة الميلاد).
   - نجمة الشهر (غتسوميي) تُحسب من النجمة الأساسية (نجمة السنة التي تدور في مركز لوح السنة):
     سنة 1/4/7 يبدأ شهرها الأول (فبراير) بالرقم 8، و2/5/8 بالرقم 2، و3/6/9 بالرقم 5، ثم تنقص نجمة كل شهر بواحد. */
(function (root) {
  "use strict";
  function mod(a, n) { return ((a % n) + n) % n; }
  function red(n) { n = Math.abs(n); while (n > 9) { var s = 0; String(n).split("").forEach(function (c) { s += +c; }); n = s; } return n; }
  function fold(n) { n = mod(n - 1, 9) + 1; return n; }
  function universalYearStar(y) { return fold(11 - red(y)); }
  function principal(y, female) { return universalYearStar(y); }
  function monthStar(yearUniv, mIdx) { var base = [8, 2, 5][(yearUniv - 1) % 3]; return fold(base - mIdx); }
  function sunLon(astro, d) { return astro.SunPosition(d).elon; }
  function termTime(astro, lon, year) { var t = astro.SearchSunLongitude(lon, new Date(Date.UTC(year, 0, 1)), 400); return t ? t.date : null; }
  function kiYear(astro, utc) { var y = utc.getUTCFullYear(); return utc < termTime(astro, 315, y) ? y - 1 : y; }
  function monthIdx(astro, utc) { return Math.floor(mod(sunLon(astro, utc) - 315, 360) / 30); }
  /* palace of star X in a board whose center holds star C: flight order center, NW, W, NE, S, N, SW, E, SE */
  var FLIGHT = ["center", "NW", "W", "NE", "S", "N", "SW", "E", "SE"];
  function palaceOf(x, c) { return FLIGHT[mod(x - c, 9)]; }
  /* o: year, month, day, hour|null, minute, utcOffset, female(bool، وسيط قديم للتوافق مع الاستدعاءات السابقة فقط) */
  function compute(astro, o) {
    var hasTime = o.hour != null && !isNaN(o.hour);
    var h = hasTime ? o.hour : 23, mi = hasTime ? (o.minute || 0) : 59, off = o.utcOffset == null ? 0 : o.utcOffset;
    var utc = new Date(Date.UTC(o.year, o.month - 1, o.day, h, mi) - off * 3600000);
    var ky = kiYear(astro, utc), mi0 = monthIdx(astro, utc);
    var uni = universalYearStar(ky);
    var pr = principal(ky, !!o.female), ch = monthStar(uni, mi0);
    return { kiYear: ky, monthIdx: mi0, universalYear: uni, principal: pr, character: ch, hasTime: hasTime, female: !!o.female };
  }
  /* لوح السنة: النجمة التي في المركز في سنة ki معينة وموضع نجمة الشخص فيها */
  function yearBoard(y, star) { var c = universalYearStar(y); return { year: y, center: c, palace: palaceOf(star, c) }; }
  var api = { compute: compute, universalYearStar: universalYearStar, principal: principal, monthStar: monthStar, yearBoard: yearBoard, palaceOf: palaceOf, red: red, kiYear: kiYear };
  root.AqKigaku = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
;
/* ==== assets/js/ziwei-engine.js ==== */
/* عقيق أسترو · محرك زي وي دو شو (الخريطة البنفسجية) — حساب فعلي من تاريخ الميلاد.
   - التقويم القمري الصيني: جدول 1900–2100 (طول كل شهر وشهر الكبس) مولّد من التقويم الصيني الرسمي ومفحوص يوميًا مقابل مكتبتين مرجعيتين.
   - سنة الميلاد (الجذع والفرع) من السنة القمرية (رأس السنة الصينية)، وشهر الكبس: بعد اليوم 15 يُحسب للشهر التالي (المعتاد).
   - فرع الساعة: كل ساعتين فرع، 23:00 فما فوق فرع «زي» ويُحسب يومه اليوم التالي.
   - بيت النفس من الشهر والساعة، البيوت الاثنا عشر عكس عقارب الساعة، دورة العنصر (الجو) من جذع وفرع بيت النفس، وموضع نجمة زي وي من اليوم القمري ودورة العنصر. */
(function (root) {
  "use strict";
  var LT = [19416,19168,42352,21717,53856,55632,91476,22176,39632,21970,19168,42422,42192,53840,119381,46400,54944,44450,38320,84343,18800,42160,46261,27216,27968,109396,11104,38256,21234,18800,25958,54432,59984,92821,23248,11104,100067,37600,116951,51536,54432,120998,46416,22176,107956,9680,37584,53938,43344,46423,27808,46416,86869,19872,42416,83315,21168,43432,59728,27296,44710,43856,19296,43748,42352,21088,62051,55632,23383,22176,38608,19925,19152,42192,54484,53840,54616,46400,46752,103846,38320,18864,43380,42160,45690,27216,27968,44870,43872,38256,19189,18800,25776,29859,59984,27480,23232,43872,38613,37600,51552,55636,54432,55888,30034,22176,43959,9680,37584,51893,43344,46240,47780,44368,21977,19360,42416,86390,21168,43312,31060,27296,44368,23378,19296,42726,42208,53856,60005,54576,23200,30371,38608,19195,19152,42192,118966,53840,54560,56645,46496,22224,21938,18864,42359,42160,43600,111189,27936,44448,84835,37744,18936,18800,25776,92326,59984,27424,108228,43744,37600,53987,51552,54615,54432,55888,23893,22176,42704,21972,21200,43448,43344,46240,46758,44368,21920,43940,42416,21168,45683,26928,29495,27296,44368,84821,19296,42352,21732,53600,59752,54560,55968,92838,22224,19168,43476,41680,53584,62034,54560];
  var BR = {"紫微":"PMWWDWMMWWDW","天机":"MXDWLPMXDWLP","太阳":"XBWMWWWDDPBX","武曲":"WMDLMPWMDLMP","天同":"WBLPPMXBWPPM","廉贞":"PLMPLXPLMPLX","天府":"MMMDMDWMDWMD","太阴":"MMWXXXBBLWWM","贪狼":"WMPLMXWMPLMX","巨门":"WBMMXWWBMMXW","天相":"MMMXDDMDMXDD","天梁":"MWMMMXMWXDMX","七杀":"WMMWMPWMMWMP","破军":"MWDXWPMWDXWP"};
  var STEMS = "甲乙丙丁戊己庚辛壬癸", BRANCHES = "子丑寅卯辰巳午未申酉戌亥";
  function mod(a, n) { return ((a % n) + n) % n; }
  function leapMonth(y) { return LT[y - 1900] & 15; }
  function leapDays(y) { return leapMonth(y) ? ((LT[y - 1900] & 0x10000) ? 30 : 29) : 0; }
  function monthDays(y, m) { return (LT[y - 1900] & (0x10000 >> m)) ? 30 : 29; }
  function yearDays(y) { var s = 348, i; for (i = 0x8000; i > 0x8; i >>= 1) s += (LT[y - 1900] & i) ? 1 : 0; return s + leapDays(y); }
  function utcDays(y, m, d) { return Math.round(Date.UTC(y, m - 1, d) / 86400000); }
  /* solar (y,m,d) -> {year, month, leap, day} */
  function toLunar(y, m, d) {
    var off = utcDays(y, m, d) - utcDays(1900, 1, 31);
    if (off < 0) return null;
    var ly = 1900, n;
    while (ly <= 2100 && off >= (n = yearDays(ly))) { off -= n; ly++; }
    if (ly > 2100) return null;
    var lm = leapMonth(ly), leap = false, mo = 1;
    while (mo <= 12) {
      var dd = monthDays(ly, mo);
      if (off < dd) return { year: ly, month: mo, leap: false, day: off + 1 };
      off -= dd;
      if (lm === mo) { var ld = leapDays(ly); if (off < ld) return { year: ly, month: mo, leap: true, day: off + 1 }; off -= ld; }
      mo++;
    }
    return null;
  }
  var STAR_ORDER_Z = [["紫微", 0], ["天机", -1], ["太阳", -3], ["武曲", -4], ["天同", -5], ["廉贞", -8]];
  var STAR_ORDER_F = [["天府", 0], ["太阴", 1], ["贪狼", 2], ["巨门", 3], ["天相", 4], ["天梁", 5], ["七杀", 6], ["破军", 10]];
  var PALACES = ["命宫", "兄弟", "夫妻", "子女", "财帛", "疾厄", "迁移", "仆役", "官禄", "田宅", "福德", "父母"];
  var HUA = { 甲: ["廉贞", "破军", "武曲", "太阳"], 乙: ["天机", "天梁", "紫微", "太阴"], 丙: ["天同", "天机", "文昌", "廉贞"], 丁: ["太阴", "天同", "天机", "巨门"], 戊: ["贪狼", "太阴", "右弼", "天机"], 己: ["武曲", "贪狼", "天梁", "文曲"], 庚: ["太阳", "武曲", "太阴", "天同"], 辛: ["巨门", "太阳", "文曲", "文昌"], 壬: ["天梁", "紫微", "左辅", "武曲"], 癸: ["破军", "巨门", "太阴", "贪狼"] };
  var HUA_NAMES = ["禄", "权", "科", "忌"];
  var KUIYUE = { 甲: [1, 7], 戊: [1, 7], 庚: [1, 7], 乙: [0, 8], 己: [0, 8], 丙: [11, 9], 丁: [11, 9], 壬: [3, 5], 癸: [3, 5], 辛: [6, 2] };
  var LUCUN = { 甲: 2, 乙: 3, 丙: 5, 戊: 5, 丁: 6, 己: 6, 庚: 8, 辛: 9, 壬: 11, 癸: 0 };
  function group(b) { return [0, 8, 4].indexOf(b) >= 0 ? 0 : [2, 6, 10].indexOf(b) >= 0 ? 1 : [5, 9, 1].indexOf(b) >= 0 ? 2 : 3; } /* 申子辰, 寅午戌, 巳酉丑, 亥卯未 */
  var HUO = [[2, 10], [1, 3], [3, 10], [9, 10]], LING = null;
  function starPos(table, group_) { return table[group_]; }
  var HUOSTART = [2, 1, 3, 9], LINGSTART = [10, 3, 10, 10];
  var TIANMA = [2, 8, 11, 5];
  function bureauOf(stem, branch) {
    var sv = Math.floor(stem / 2) + 1, bv = [1, 1, 2, 2, 3, 3, 1, 1, 2, 2, 3, 3][branch];
    var s = sv + bv; if (s > 5) s -= 5;
    return [null, { n: 3, el: 0 }, { n: 4, el: 3 }, { n: 2, el: 4 }, { n: 6, el: 1 }, { n: 5, el: 2 }][s];
  }
  function ziweiPos(day, n) {
    var x = 0; while ((day + x) % n !== 0) x++;
    var q = (day + x) / n, p = mod(2 + q - 1, 12);
    return x % 2 ? mod(p - x, 12) : mod(p + x, 12);
  }
  function brightness(star, b) { var s = BR[star]; return s ? s.charAt(b) : ""; }

  /* o: year, month, day (solar), hour (0-23) | null, female (bool) */
  function compute(o) {
    var hasTime = o.hour != null && !isNaN(o.hour);
    var y = o.year, m = o.month, d = o.day, hb = 0;
    if (hasTime) { hb = Math.floor(mod(o.hour + 1, 24) / 2); if (o.hour >= 23) { var nx = new Date(Date.UTC(y, m - 1, d + 1)); y = nx.getUTCFullYear(); m = nx.getUTCMonth() + 1; d = nx.getUTCDate(); } }
    var L = toLunar(y, m, d); if (!L) return null;
    var lm = L.month; if (L.leap && L.day > 15) lm = lm + 1; if (lm > 12) lm = 1;
    var ys = mod(L.year - 4, 10), yb = mod(L.year - 4, 12), yStem = STEMS.charAt(ys);
    var ming = mod(2 + (lm - 1) - hb, 12), shen = mod(2 + (lm - 1) + hb, 12);
    var yinStem = [2, 4, 6, 8, 0][ys % 5];
    var pal = [], i;
    for (i = 0; i < 12; i++) pal.push({ branch: i, stem: mod(yinStem + mod(i - 2, 12), 10), name: null, major: [], minor: [] });
    for (i = 0; i < 12; i++) pal[mod(ming - i, 12)].name = PALACES[i];
    pal[shen].isBody = true;
    var bu = bureauOf(pal[ming].stem, ming);
    var zp = ziweiPos(L.day, bu.n), tf = mod(4 - zp, 12);
    STAR_ORDER_Z.forEach(function (s) { pal[mod(zp + s[1], 12)].major.push({ id: s[0] }); });
    STAR_ORDER_F.forEach(function (s) { pal[mod(tf + s[1], 12)].major.push({ id: s[0] }); });
    pal.forEach(function (p) { p.major.forEach(function (s) { s.br = brightness(s.id, p.branch); }); });
    function put(star, pos) { pal[mod(pos, 12)].minor.push({ id: star }); }
    put("左辅", 4 + lm - 1); put("右弼", 10 - (lm - 1)); put("文昌", 10 - hb); put("文曲", 4 + hb);
    put("天魁", KUIYUE[yStem][0]); put("天钺", KUIYUE[yStem][1]);
    var lc = LUCUN[yStem]; put("禄存", lc); put("擎羊", lc + 1); put("陀罗", lc - 1);
    var g = group(yb); put("火星", HUOSTART[g] + hb); put("铃星", LINGSTART[g] + hb);
    put("地空", 11 - hb); put("地劫", 11 + hb); put("天马", TIANMA[g]);
    /* الأربع تحولات */
    var hua = HUA[yStem].map(function (st, k) {
      var found = null;
      pal.forEach(function (p) { p.major.concat(p.minor).forEach(function (s) { if (s.id === st) { s.hua = HUA_NAMES[k]; found = p.branch; } }); });
      return { star: st, type: HUA_NAMES[k], branch: found };
    });
    /* الدورات العشرية */
    var yang = ys % 2 === 0, fwd = (yang && !o.female) || (!yang && o.female);
    for (i = 0; i < 12; i++) { var bi = mod(fwd ? ming + i : ming - i, 12); pal[bi].decade = [bu.n + 10 * i, bu.n + 10 * i + 9]; }
    return { lunar: L, lunarMonthUsed: lm, yearStem: ys, yearBranch: yb, hourBranch: hb, hasTime: hasTime, ming: ming, shen: shen, bureau: bu, ziwei: zp, tianfu: tf, palaces: pal, hua: hua, decadeForward: fwd, late: hasTime && o.hour >= 23, female: !!o.female };
  }
  /* السنة القمرية الجارية لتاريخ ما + حركة السنة */
  function flowYear(chart, y, m, d) {
    var L = toLunar(y, m, d); if (!L) return null;
    var ys = mod(L.year - 4, 10), yb = mod(L.year - 4, 12), yStem = STEMS.charAt(ys);
    var hua = HUA[yStem].map(function (st, k) {
      var found = null;
      chart.palaces.forEach(function (p) { p.major.concat(p.minor).forEach(function (s) { if (s.id === st) found = p.branch; }); });
      return { star: st, type: HUA_NAMES[k], branch: found };
    });
    return { lunarYear: L.year, stem: ys, branch: yb, hua: hua, ageLunar: L.year - chart.lunar.year + 1 };
  }
  var api = { compute: compute, toLunar: toLunar, flowYear: flowYear, STEMS: STEMS, BRANCHES: BRANCHES, PALACES: PALACES, HUA_NAMES: HUA_NAMES, brightness: brightness };
  root.AqZiwei = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
;
/* ==== assets/js/kg-texts.js ==== */
/* stub: ملف النصوص العميقة غير موجود؛ الكود بيرجع للنص القديم */
;
/* ==== assets/js/maps2-kigaku.js ==== */
/* عقيق أسترو · واجهة تسع النجوم اليابانية (تعتمد على kigaku-engine.js وastronomy.min.js) */
(function () {
  "use strict";
  var K = window.AqKigaku; if (!K) return;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  /* نصوص عميقة اختيارية: تُحمّل من kg-texts.js، وإن غابت يعود النص القديم كما هو */
  var KW = window.AQ_KG || {};
  function kx(d, k) { return (d && k != null && d[k]) || null; }
  function esc(v) { return String(v == null ? "" : v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  var EL = ["الخشب", "النار", "الأرض", "المعدن", "الماء"], ELCLS = ["wood", "fire", "earth", "metal", "water"];
  var DIRN = { center: "المركز", NW: "الشمال الغربي", W: "الغرب", NE: "الشمال الشرقي", S: "الجنوب", N: "الشمال", SW: "الجنوب الغربي", E: "الشرق", SE: "الجنوب الشرقي" };
  var HOME = { 1: "N", 2: "SW", 3: "E", 4: "SE", 5: "center", 6: "NW", 7: "W", 8: "NE", 9: "S" };
  var S = {
    1: { n: "الماء الأبيض", el: 4, col: "الأبيض والأسود والأزرق الداكن", tri: "الماء العميق",
      t: "هادئ من برّه وعميق من جوّه. تسمع أكتر ما تتكلم، وتعرف تتأقلم مع أي مكان زي الماء ما بياخد شكل الإناء. عندك قدرة على الصبر والمرور من الضيق.",
      s: "حدس قوي، مرونة، قدرة على كتمان الأسرار، وعمق في الفهم.", w: "العزلة وتكرار التفكير. لما تنغلق على نفسك الأمور تكبر في رأسك أكتر من حجمها.",
      work: "تنجح في الأعمال التي تحتاج صبرًا وتركيزًا وفهمًا للناس: البحث، الاستشارة، الكتابة، التحليل.", love: "تحب علاقة هادئة فيها أمان، وتفتح قلبك ببطء. محتاج شريك يحترم صمتك.",
      inner: "من الداخل تميل للتفكير الطويل والانسحاب وقت الضغط، وتحتاج وقتًا لوحدك لتعيد ترتيب مشاعرك." },
    2: { n: "الأرض السوداء", el: 2, col: "الأسود والبني والأصفر الترابي", tri: "الأرض الأم",
      t: "شخص يعتني ويحتمل ويخدم. تشتغل بصمت وتلاحظ التفاصيل اللي غيرك يفوتها. الناس ترتاح لك لأنك ثابت وتعطي بدون ضجة.",
      s: "صبر، التزام، دقة، وقدرة على احتواء الآخرين.", w: "إنك تتحمل أكتر من طاقتك، وتقلق على كل شيء. تعلم تقول لا.",
      work: "مناسب للعمل المنظم والتفصيلي والخدمي: الإدارة، الرعاية، التعليم، الحرف.", love: "تعطي الاهتمام بالأفعال، وتحب شريكًا يقدّر تعبك ويشاركك الحمل.",
      inner: "من الداخل تقلق وتفكر في واجباتك تجاه الناس، وتحس بالراحة لما تكون مفيدًا." },
    3: { n: "الخشب الأخضر المزرق (الرعد)", el: 0, col: "الأخضر الفاتح والأزرق", tri: "الرعد",
      t: "طاقة تبدأ بسرعة وتتحمس فجأة. عندك صوت واضح وحماس معدٍ، وتحب البدايات والمشاريع الجديدة. تقول اللي في قلبك بسرعة.",
      s: "حماس، جرأة، سرعة في البدء، وصدق مباشر.", w: "الاندفاع وسرعة الملل، وإنك تبدأ أكتر ما تكمل.",
      work: "أنسب مجالات البدء والتجربة: المشاريع الجديدة، الإعلام، الموسيقى، البيع، كل ما فيه حركة وطاقة.", love: "تحب بحماس وتزعل بسرعة وتصالح بسرعة. محتاج شريكًا يتحمل طاقتك.",
      inner: "من الداخل متقلب الحماس: فرحة كبيرة ثم هدوء مفاجئ، وتحتاج حرية في الحركة." },
    4: { n: "الخشب الأخضر (الريح)", el: 0, col: "الأخضر الغامق والأزرق الفاتح", tri: "الريح",
      t: "لطيف ومرن ويحب التواصل. تتحرك بين الناس والأماكن بسهولة وتبني الثقة بالكلمة الطيبة. تقدر تقنع بدون ضغط.",
      s: "لباقة، علاقات واسعة، مرونة، وحسن تقدير للأجواء.", w: "التردد وتأجيل القرار، وإنك تحاول إرضاء الجميع.",
      work: "مناسب للتواصل والسفر والتجارة والتسويق والتدريب والعمل مع الناس.", love: "رومانسي وحساس للكلمة، ويحتاج وضوحًا من الطرف الآخر.",
      inner: "من الداخل تفكر كثيرًا في رأي الناس وتخاف من الصدام، فتأخذ وقتًا في الحسم." },
    5: { n: "الأرض الصفراء (المركز)", el: 2, col: "الأصفر والذهبي والبني", tri: "مركز اللوح",
      t: "نجمة المركز، قوية ومؤثرة. الناس تلاحظ وجودك وتتأثر بقراراتك. تحب تمسك الدفة وتعيش بكل أو لا شيء، ومشاعرك قوية.",
      s: "قيادة، حضور، قدرة على التحمّل والبدء من جديد بعد الانهيار.", w: "العناد والسيطرة، والمرور بدورات هدم وبناء.",
      work: "تنجح في القيادة والإدارة والأعمال التي تحتاج قوة قرار وتحمل مسؤولية.", love: "علاقاتك عميقة وقوية، ومحتاج شريكًا لا يخاف من شخصيتك.",
      inner: "من الداخل قوي الإحساس، ولا ترضى بنصف الشيء، وتواجه نفسك بصدق." },
    6: { n: "المعدن الأبيض (السماء)", el: 3, col: "الأبيض والفضي والذهبي", tri: "السماء",
      t: "شخص مبدئي ومسؤول. تحب النظام والاحترام وتعرف تقود بوضوح. الناس تحس منك بالجدية والثقة.",
      s: "قيادة، التزام، رؤية بعيدة، وكرامة.", w: "الكبرياء والكمال الزائد، وصعوبة قبول الخطأ.",
      work: "مناسب للقيادة والإدارة العليا والقانون والتخطيط والأعمال التي تحتاج مسؤولية.", love: "وفي ومحافظ، ويحتاج شريكًا يحترم مبادئه.",
      inner: "من الداخل تحاسب نفسك بقسوة وتحمل هم المسؤولية، وتحتاج تعلم تسامح نفسك." },
    7: { n: "المعدن الأحمر (البحيرة)", el: 3, col: "الأحمر والذهبي والوردي", tri: "البحيرة",
      t: "ظريف وجذاب ويحب المتعة والكلام الطيب. تحب الحياة الحلوة والأجواء المرحة وتنشر السعادة بسهولة.",
      s: "جاذبية، حس فكاهة، ذوق، ومهارة في الكلام.", w: "الإسراف في الراحة والكسل، وتأجيل الجد.",
      work: "مناسب للضيافة والفن والمبيعات والإعلام والتواصل.", love: "رومانسي ويحب الاهتمام والأجواء الجميلة، ويحتاج شريكًا مرحًا.",
      inner: "من الداخل تحب الراحة والمتعة وتقلق إذا غاب التقدير." },
    8: { n: "الأرض البيضاء (الجبل)", el: 2, col: "الأبيض والبيج والأصفر الفاتح", tri: "الجبل",
      t: "ثابت وصبور وحياتك فيها تحولات كبيرة تقف عندها كالجبل. تحب الاستقرار وتبني ببطء، وإذا قررت لا تتراجع بسهولة.",
      s: "ثبات، عزيمة، قدرة على التحول، وحس عملي.", w: "العناد والتمسك الزائد بالماضي.",
      work: "مناسب للعقارات والإدارة والتخزين والتخطيط طويل الأمد والعمل التنظيمي.", love: "جاد وصادق، ويحتاج وقتًا ليثق، وإذا وثق صار سندًا.",
      inner: "من الداخل لا تحب التغيير المفاجئ لكنك تصل لقرارات حاسمة عند الحاجة." },
    9: { n: "النار البنفسجية", el: 1, col: "البنفسجي والأحمر والبرتقالي", tri: "النار",
      t: "شخص لامع وحماسي وعنده رؤية. تضيء المكان وتلفت الأنظار، وعاطفتك قوية وتحب الحقيقة الواضحة. ذكاؤك سريع في التقاط الصورة الكبيرة.",
      s: "رؤية، تألق، شغف، وسرعة بديهة.", w: "الانفعال والتسرع، والاحتراق من كثرة الحماس.",
      work: "مناسب للفن والإعلام والتعليم والقيادة الملهمة وكل ما فيه ظهور وإلهام.", love: "عاطفي ودافئ، ويحتاج شريكًا يفهم حماسه وتقلبه.",
      inner: "من الداخل تشتعل بسرعة وتحتاج تعبّر عن مشاعرك قبل أن تتراكم." }
  };
  var PAL = { center: "سنة الثقل والتركيز: القرارات الكبيرة والمسؤولية، وفرصة لإعادة ترتيب الأساسيات.", NW: "سنة الدعم والفرص: علاقات مع أصحاب الخبرة والمسؤولية، وطريق للتقدم.",
    W: "سنة المتعة والمكافأة: تستمتع بثمار جهدك وتفتح اجتماعيًا.", NE: "سنة التغيير: تغلق صفحة وتبدأ أخرى، وقرارات عن وضعك وحياتك.",
    S: "سنة الوضوح والظهور: تُرى أكثر ويتضح ما كان مخفيًا.", N: "سنة العمق: تراجع نفسك وتتعامل مع ما كان مؤجلًا بهدوء.",
    SW: "سنة العمل والصبر: جهد منتظم وأساسات تبنيها خطوة خطوة.", E: "سنة الانطلاق: بدايات جديدة وطاقة نشاط وتحرك.", SE: "سنة التواصل: علاقات وسفر وتعاملات تتوسع." };
  var REL_GEN = [1, 2, 3, 4, 0]; /* خشب->نار->أرض->معدن->ماء->خشب: ما يولده العنصر */
  function starsOfEl(e) { var r = []; for (var i = 1; i <= 9; i++) if (S[i].el === e) r.push(i); return r; }
  function nums(a) { return a.map(function (x) { return "<b>" + x + "</b>"; }).join(" و"); }
  var ROWS = [["SE", "S", "SW"], ["E", "center", "W"], ["NE", "N", "NW"]], PSTAR = { SE: 4, S: 9, SW: 2, E: 3, center: 5, W: 7, NE: 8, N: 1, NW: 6 };

  // The fixed south-up Lo Shu, personal stars, and rotating annual palace
  // are distinct layers. Values are the same as the reading below.
  var SHORT=["","الماء الأبيض","الأرض السوداء","الخشب الأزرق","الخشب الأخضر","الأرض الصفراء","المعدن الأبيض","المعدن الأحمر","الأرض البيضاء","النار البنفسجية"];
  var JP=["","一白水星","二黒土星","三碧木星","四緑木星","五黄土星","六白金星","七赤金星","八白土星","九紫火星"];
  var TINT=["","#eef4f7","#ece9e5","#e6f0f1","#e7f0e4","#faf1d9","#f2f3f5","#f6e8e8","#f7f3ea","#f0e9f4"];
  var INK=["","#5f7f91","#4e4b49","#4c7c91","#547c5b","#b39750","#969aa6","#a35f60","#b5a88d","#825d91"];
  // Noto Sans CJK JP outlines: SIL Open Font License 1.1. Vector outlines
  // are independent of installed fonts in the detached PNG export.
  var CJK={"学":"M463 347V275H60V204H463V11C463 -3 458 -8 438 -9C417 -10 349 -10 272 -8C285 -29 299 -60 305 -81C396 -81 453 -80 490 -69C527 -57 539 -36 539 10V204H945V275H539V301C628 343 721 407 784 470L735 506L719 502H228V436H644C602 404 551 371 502 347ZM406 820C436 776 467 717 480 674H276L308 690C292 729 250 786 212 828L149 799C180 761 214 712 234 674H80V450H152V606H853V450H928V674H772C806 714 843 762 874 807L795 834C771 786 726 720 688 674H512L553 690C540 733 505 797 471 845Z","土":"M458 837V518H116V445H458V38H52V-35H949V38H538V445H885V518H538V837Z","黒":"M343 90C354 37 360 -32 360 -74L433 -65C433 -24 424 44 411 96ZM546 88C568 36 591 -32 599 -74L672 -57C663 -15 639 52 615 102ZM749 92C798 39 854 -35 879 -81L952 -52C925 -5 867 67 818 117ZM169 118C145 52 101 -14 51 -51L119 -83C172 -41 215 32 240 100ZM236 591H460V492H236ZM535 591H767V492H535ZM236 745H460V648H236ZM535 745H767V648H535ZM55 213V148H947V213H535V298H872V359H535V432H842V805H164V432H460V359H140V298H460V213Z","火":"M201 637C186 526 151 416 70 356L135 312C224 380 258 502 276 621ZM829 639C795 551 733 431 683 357L746 327C798 399 862 513 910 607ZM496 826H455V501C455 385 386 110 49 -18C65 -35 90 -65 100 -81C384 36 476 258 495 356C515 259 613 29 903 -81C914 -60 938 -29 954 -12C607 111 536 387 536 502V826Z","五":"M159 448V375H351C328 257 303 141 280 49H56V-25H946V49H780V448H446L488 669H875V743H120V669H404C393 600 380 524 366 448ZM364 49C384 140 409 255 432 375H703V49Z","星":"M242 594H758V504H242ZM242 739H758V651H242ZM169 799V444H835V799ZM233 443C193 355 123 268 50 212C68 201 99 179 113 165C148 195 184 234 217 277H462V182H182V121H462V12H65V-54H937V12H540V121H832V182H540V277H874V341H540V422H462V341H262C279 367 294 395 307 422Z","白":"M446 844C434 796 411 731 390 680H144V-80H219V-7H780V-75H858V680H473C495 725 519 778 539 827ZM219 68V302H780V68ZM219 376V604H780V376Z","赤":"M734 334C797 253 867 144 896 76L969 111C937 180 864 286 801 363ZM193 358C164 279 101 182 32 122C49 113 77 93 92 79C164 144 230 248 268 338ZM157 719V648H460V505H58V433H361V375C361 252 345 90 159 -32C178 -44 204 -69 215 -86C415 48 436 231 436 373V433H586V14C586 0 581 -3 565 -4C550 -5 498 -6 442 -4C453 -25 465 -57 468 -79C543 -79 592 -78 624 -66C654 -53 664 -31 664 13V433H946V505H537V648H866V719H537V839H460V719Z","気":"M252 591V528H831V591ZM254 842C212 701 135 572 38 492C57 481 92 456 106 443C168 501 224 579 269 669H926V734H299C311 763 322 794 332 825ZM137 448V383H713C719 108 741 -80 874 -81C936 -80 951 -35 958 91C942 101 921 119 905 136C904 51 899 -7 879 -7C803 -7 789 188 788 448ZM161 276C223 241 290 199 353 154C269 78 170 15 64 -30C82 -44 109 -73 120 -88C224 -37 325 30 412 111C483 57 546 2 587 -44L646 12C603 59 538 113 466 166C515 219 558 278 594 341L522 365C491 308 452 255 407 207C343 250 276 291 215 324Z","七":"M339 823V489L49 442L62 367L339 411V108C339 -13 376 -45 501 -45C529 -45 734 -45 763 -45C886 -45 911 13 924 178C902 184 868 199 847 214C838 65 828 30 761 30C717 30 539 30 504 30C432 30 419 44 419 106V424L954 509L942 586L419 502V823Z","水":"M55 584V508H317C267 308 161 158 29 76C48 65 77 35 90 17C237 116 359 304 410 567L359 587L345 584ZM863 678C804 598 707 498 625 428C591 499 563 576 541 655V838H462V26C462 7 455 1 435 0C415 -1 351 -1 278 1C290 -21 305 -59 309 -81C402 -81 459 -78 493 -65C527 -51 541 -27 541 26V457C621 251 741 82 914 -3C928 19 953 50 972 65C839 123 735 232 657 367C744 436 852 541 932 629Z","木":"M460 839V594H67V519H425C335 345 182 174 28 90C46 75 71 46 84 27C226 113 364 267 460 438V-80H539V439C637 273 775 116 913 29C926 50 952 79 970 94C819 178 663 349 572 519H935V594H539V839Z","九":"M80 584V508H345C326 280 261 89 34 -20C53 -34 78 -62 90 -80C332 43 403 257 424 508H653V51C653 -41 678 -65 756 -65C772 -65 858 -65 875 -65C949 -65 969 -21 977 120C955 126 924 139 906 154C902 32 898 8 869 8C851 8 780 8 767 8C735 8 731 15 731 50V584H429C433 663 434 745 434 829H353C353 745 353 663 350 584Z","三":"M123 743V667H879V743ZM187 416V341H801V416ZM65 69V-7H934V69Z","碧":"M576 554H829V455H576ZM576 708H829V610H576ZM57 448 63 385C169 396 320 412 466 428V489L301 472V572H438V631H301V724H456V784H75V724H230V631H84V572H230V465ZM56 336V274H305C237 184 136 109 30 62C45 48 69 16 78 1C132 30 186 65 236 106V-82H312V-44H772V-77H851V187H322C347 214 369 243 389 274H946V336ZM312 16V127H772V16ZM507 768V395H901V768H731L758 829L677 840C673 820 665 793 657 768Z","二":"M141 697V616H860V697ZM57 104V20H945V104Z","六":"M292 389C236 235 144 79 43 -19C63 -31 100 -57 116 -71C215 35 312 200 376 367ZM619 357C714 223 819 41 859 -70L942 -34C897 80 789 256 693 387ZM457 835V604H61V527H940V604H537V835Z","黄":"M592 40C704 0 818 -46 887 -80L942 -30C868 4 747 51 636 87ZM352 87C288 46 161 -3 59 -29C75 -43 98 -67 110 -83C212 -55 339 -6 420 43ZM163 446V104H844V446H538V519H948V588H700V684H882V752H700V840H624V752H379V840H304V752H127V684H304V588H55V519H461V446ZM379 588V684H624V588ZM236 249H461V160H236ZM538 249H769V160H538ZM236 391H461V303H236ZM538 391H769V303H538Z","緑":"M888 387C859 343 808 280 770 242L817 208C856 244 906 299 945 349ZM434 346C474 304 517 245 535 206L591 244C573 283 528 340 488 381ZM365 43 403 -21C466 21 543 74 615 125L591 185C508 131 422 76 365 43ZM296 255C320 197 341 121 346 71L405 90C398 139 377 214 351 271ZM89 268C77 181 59 91 26 30C42 24 71 11 84 2C115 66 139 163 152 258ZM401 498V434H638V0C638 -11 635 -15 623 -15C612 -15 574 -15 534 -14C543 -33 552 -62 555 -80C613 -80 651 -79 676 -68C702 -57 708 -38 708 0V230C748 131 814 32 922 -28C931 -9 954 19 968 33C803 110 736 278 708 420V434H951V498H861V798H455V736H789V649H477V588H789V498ZM28 398 37 331 195 341V-80H261V345L340 350C349 326 357 304 361 285L421 313C406 367 366 454 324 519L269 497C285 471 300 442 314 412L170 405C237 490 314 604 371 696L308 726C280 672 242 606 201 543C186 564 168 586 147 609C184 665 228 747 262 815L196 840C175 784 139 708 107 651L76 679L37 631C82 588 132 531 162 485C140 455 119 426 99 401Z","金":"M202 217C242 160 282 83 294 33L359 61C346 111 304 186 263 241ZM726 243C700 187 654 107 618 57L674 33C712 79 758 152 797 215ZM73 18V-48H928V18H535V268H880V334H535V468H750V530C805 490 862 454 917 426C930 448 949 475 967 493C810 562 637 697 530 841H454C376 716 210 568 37 481C54 465 74 438 84 421C141 451 197 487 249 526V468H456V334H119V268H456V18ZM496 768C555 690 645 606 743 535H262C359 609 443 692 496 768Z","八":"M286 571C259 360 195 112 40 -28C58 -41 87 -67 101 -83C264 68 334 328 371 559ZM260 761V683H607C640 358 710 71 888 -80C906 -61 938 -34 960 -21C776 122 708 421 678 761Z","紫":"M635 81C717 38 823 -31 878 -74L944 -32C887 9 782 74 700 118ZM281 118C225 64 134 11 51 -23C69 -35 98 -61 112 -75C192 -35 289 28 352 90ZM661 301C693 279 728 253 761 226L445 222C537 277 636 345 713 408L641 441C587 394 511 337 434 286C408 302 375 322 341 341C393 377 453 425 500 470L431 501C395 461 337 410 284 371C260 383 236 395 213 405L159 361C226 329 311 281 368 244L329 221L52 219L55 149L460 156V-80H536V158L831 165C854 143 874 122 889 104L957 139C907 196 806 277 725 332ZM110 767V525L41 516L49 448C168 465 341 491 506 515L505 577L339 554V677H499V740H339V840H269V545L176 533V767ZM859 787C803 758 709 727 619 703V840H546V570C546 490 570 469 668 469C689 469 823 469 845 469C921 469 944 497 953 602C933 606 902 617 886 628C883 548 875 536 838 536C809 536 696 536 675 536C627 536 619 541 619 570V641C722 664 837 697 918 734Z","一":"M44 431V349H960V431Z","四":"M90 748V-51H166V20H835V-43H913V748ZM166 93V676H353C344 489 318 349 181 272C198 259 219 234 228 217C383 307 415 464 426 676H558V388C558 327 565 310 583 298C599 285 626 280 649 280C663 280 703 280 717 280C738 280 764 283 779 289C795 296 807 307 813 325C819 343 822 391 824 432C805 438 780 450 766 463C765 419 764 386 761 371C758 356 752 350 746 346C740 344 725 343 712 343C699 343 675 343 666 343C654 343 645 344 639 347C633 351 631 362 631 382V676H835V93Z"};
  function japanese(value,x,y,fs,fill){
    var chars=Array.from(value),scale=fs/1000;
    return '<g aria-label="'+esc(value)+'" fill="'+fill+'" transform="translate('+(x-fs*chars.length/2)+' '+y+')">'+chars.map(function(c,i){
      return '<path d="'+CJK[c]+'" transform="translate('+(i*fs)+' 0) scale('+scale+' '+(-scale)+')"/>';
    }).join("")+'</g>';
  }
  function txt(x,y,value,fs,weight,fill,anchor,dir){
    return '<text x="'+x+'" y="'+y+'" text-anchor="'+(anchor||"middle")+'" direction="'+(dir||"rtl")+'" font-size="'+fs+'" font-weight="'+weight+'" fill="'+fill+'">'+esc(value)+'</text>';
  }
  function rect(x,y,w,h,rx,fill,stroke,sw){
    return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rx+'" fill="'+fill+'"'+(stroke?' stroke="'+stroke+'" stroke-width="'+(sw||1)+'"':'')+'/>';
  }
  function circ(x,y,r,n,fill,stroke){
    return '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="1.2"/>'+txt(x,y+12,n,r<34?37:40,500,stroke,"middle","ltr");
  }
  function sec(t,inner,key){
    return '<details class="kg-reading" id="kg-reading-'+key+'"><summary><span class="kg-reading-title">'+t+'</span><span class="kg-reading-toggle" aria-hidden="true"><span class="kg-show">عرض التفاصيل</span><span class="kg-hide">إغلاق</span><span class="kg-chevron">⌄</span></span></summary><div class="kg-reading-body">'+inner+'<button class="kg-close" type="button" data-kg-close>إغلاق التفاصيل</button></div></details>';
  }
  function p(t){return '<p class="sj-p">'+t+'</p>';}
  function board(pr,ch,annual){
    var g='<svg class="aq-kg-chart" xmlns="http://www.w3.org/2000/svg" width="720" height="1010" viewBox="0 0 720 1010" role="group" aria-label="خريطة تسع النجوم اليابانية" font-family="Noto Sans Arabic,Cairo,Arial,sans-serif" data-kg-principal="'+pr+'" data-kg-character="'+ch+'" data-kg-year="'+annual.year+'" data-kg-center="'+annual.center+'" data-kg-palace="'+esc(DIRN[annual.palace])+'"><defs><pattern id="aq-kg-grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="#c6a56f" stroke-width=".5" opacity=".15"/></pattern></defs>';
    function link(key,label,content,star){
      return '<g class="kg-chart-target" role="button" tabindex="0" data-kg-reading="'+key+'"'+(star?' data-kg-star="'+star+'"':'')+' aria-label="'+esc(label)+'" aria-controls="kg-reading-'+key+'">'+content+'</g>';
    }
    function personal(x,n,key,label,sub,accent){
      return link(key,label+": "+n+" "+SHORT[n],rect(x,128,324,118,16,TINT[n],accent,1.4)+circ(x+267,188,36,n,"#fff",INK[n])+txt(x+224,163,label,17,650,"#63253b","start")+txt(x+224,194,SHORT[n],20,650,"#403a34","start")+txt(x+224,220,sub,14,500,"#736962","start"));
    }
    g+=rect(4,4,712,1002,25,"#fff","#cdb481",1.2)+rect(14,14,692,982,18,"url(#aq-kg-grid)","#e5d8bd",1)+txt(360,55,"خريطة تسع نجومك اليابانية",29,750,"#63253b")+txt(337,82,"NINE STAR KI ·",13,500,"#987b4e","middle","ltr")+japanese("九星気学",413,82,12,"#987b4e")+txt(360,106,"نجمتا الميلاد واللوح السنوي",14,500,"#786b5f");
    g+=personal(32,pr,"principal","نجمة سنة الميلاد","الطبع الأساسي","#a9813d")+personal(364,ch,"character","نجمة شهر الميلاد","الطبع الداخلي","#507e83");
    g+=txt(360,278,"لوح النجوم التقليدي",23,700,"#33493a")+txt(360,302,"الجنوب في الأعلى · الشمال في الأسفل",14,500,"#786b5f");
    ROWS.forEach(function(row,i){row.forEach(function(k,j){
      var n=PSTAR[k],x=36+j*218,y=321+i*146,cx=x+106,year=n===pr,month=n===ch,both=year&&month;
      var key=both?"pair":year?"principal":month?"character":"star-"+n,accent=year?"#a9813d":month?"#507e83":INK[n];
      var c=rect(x,y,212,140,14,TINT[n],accent,year||month?2.6:1);
      if(both)c+=rect(x+4,y+4,204,132,10,"none","#507e83",1.5);
      c+=circ(cx,y+59,31,n,"#fff",INK[n])+txt(cx,y+20,DIRN[k],12,550,"#72675d")+txt(cx,y+107,SHORT[n],17,650,"#3b3030");
      if(both)c+=rect(x+18,y+115,86,20,10,"#e9d8b4")+rect(x+108,y+115,86,20,10,"#d6e7e9")+txt(x+61,y+130,"نجمة السنة",11,700,"#795727")+txt(x+151,y+130,"نجمة الشهر",11,700,"#426d73");
      else if(year||month)c+=rect(x+36,y+115,140,20,10,year?"#e9d8b4":"#d6e7e9")+txt(cx,y+130,year?"نجمة سنة الميلاد":"نجمة شهر الميلاد",11,700,year?"#795727":"#426d73");
      else c+=japanese(JP[n],cx,y+128,11,INK[n]);
      g+=link(key,n+" "+SHORT[n]+" · "+DIRN[k],c,n);
    });});
    var a=annual.center;
    g+=link("annual","دورة العام "+annual.year+" · "+DIRN[annual.palace],rect(36,780,648,175,17,"#fff","#dac59f",1)+txt(360,810,"دورة العام الحالية · "+annual.year,22,700,"#63253b")+txt(360,837,"مركز لوح العام",14,500,"#786b5f")+circ(200,888,38,a,TINT[a],INK[a])+txt(200,941,SHORT[a],15,650,"#3b3030")+txt(475,874,"موضع نجمتك",16,650,"#63253b")+txt(475,909,DIRN[annual.palace],27,700,"#33493a")+txt(475,937,"في لوح هذه السنة",14,500,"#786b5f"));
    g+=txt(360,980,"AQEEQ ASTRO",12,500,"#987b4e","middle","ltr")+'</svg>';
    return '<div class="kg-chart-frame">'+g+'<p class="kg-chart-note">اضغط على أي نجمة أو لوحة العام لعرض تفسيرها أدناه. اختلاف موضع النجمة في دورة العام لا يغيّر نجمة ميلادك.</p></div>';
  }
  function wireChart(box){
    function toggle(target){
      var d=box.querySelector("#kg-reading-"+target.getAttribute("data-kg-reading"));if(!d)return;
      var directory=box.querySelector("#kg-directory");if(directory&&directory.contains(d))directory.open=true;
      d.open=true;var summary=d.querySelector("summary");if(summary)summary.focus({preventScroll:true});d.scrollIntoView({behavior:"smooth",block:"start"});
    }
    box.querySelectorAll("[data-kg-reading]").forEach(function(node){node.addEventListener("click",function(){toggle(node);});node.addEventListener("keydown",function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();toggle(node);}});});
    box.querySelectorAll("[data-kg-close]").forEach(function(node){node.addEventListener("click",function(){var d=node.closest("details");if(!d)return;d.open=false;var s=d.querySelector("summary");if(s){s.focus({preventScroll:true});s.scrollIntoView({behavior:"smooth",block:"nearest"});}});});
  }
  function directory(){
    var h='<details class="kg-reading kg-directory" id="kg-directory"><summary><span class="kg-reading-title">دليل النجوم التسع</span><span class="kg-reading-toggle" aria-hidden="true"><span class="kg-show">عرض التفاصيل</span><span class="kg-hide">إغلاق</span><span class="kg-chevron">⌄</span></span></summary><div class="kg-reading-body"><p class="sj-p">هذا دليل عام لمعاني النجوم في النظام، وليس تفسيرًا شخصيًا لنجمة ميلادك. افتح أي نجمة للمقارنة.</p>';
    for(var n=1;n<=9;n++){var a=S[n];h+=sec(n+" · "+a.n,p("<b>العنصر:</b> "+EL[a.el]+" · "+DIRN[HOME[n]])+p(a.t)+p("<b>نقاط القوة:</b> "+a.s)+p("<b>ما ينتبه له صاحب النجمة:</b> "+a.w)+p("<b>في العمل:</b> "+a.work)+p("<b>في الحب:</b> "+a.love)+p("<b>الطبع الداخلي:</b> "+a.inner)+p("<b>الألوان:</b> "+a.col),"star-"+n);}
    return h+'<button class="kg-close" type="button" data-kg-close>إغلاق الدليل</button></div></details>';
  }
  function style(){
    if(document.getElementById("aq-kg-chart-style"))return;
    var s=document.createElement("style");s.id="aq-kg-chart-style";s.textContent="#kg-result .kg-chart-frame{width:100%;max-width:720px;margin:0 auto 20px;direction:rtl;padding:0;background:#fff;border-radius:20px}\n#kg-result .aq-kg-chart{display:block;width:100%;height:auto;overflow:visible;touch-action:manipulation}\n#kg-result .kg-chart-target{cursor:pointer;outline:none}\n#kg-result .kg-chart-target:focus-visible>rect:first-child{stroke:#63253b;stroke-width:4}\n#kg-result .kg-chart-note{font-size:.86rem;line-height:1.8;color:#77685a;text-align:center;margin:8px 12px 12px}\n#kg-result .kg-reading-group{width:100%;max-width:720px;margin:0 auto 18px;text-align:right;direction:rtl}\n#kg-result .kg-reading-group>h3{font-size:1.1rem;color:#63253b;padding:8px 4px;margin:0 0 4px}\n#kg-result .kg-reading{background:white;border:1px solid #d8c5a1;border-radius:16px;margin:9px 0;overflow:visible;scroll-margin-top:120px}\n#kg-result .kg-reading>summary{cursor:pointer;display:flex;list-style:none;align-items:center;justify-content:space-between;gap:9px;padding:14px 13px;color:#63253b;min-height:48px;line-height:1.55;box-sizing:border-box;outline-offset:3px}\n#kg-result .kg-reading>summary::-webkit-details-marker{display:none}\n#kg-result .kg-reading-title{font-weight:750;min-width:0;flex:1;font-size:clamp(.91rem,3.7vw,1.05rem)}\n#kg-result .kg-reading-toggle{flex:none;display:flex;align-items:center;gap:6px;color:#795727;background:#faf4e8;border:1px solid #eadbbd;padding:5px 7px;border-radius:9px;font-size:clamp(.68rem,2.8vw,.86rem);white-space:nowrap}\n#kg-result .kg-reading .kg-hide{display:none}\n#kg-result .kg-reading[open]>summary .kg-show{display:none}\n#kg-result .kg-reading[open]>summary .kg-hide{display:inline}\n#kg-result .kg-reading[open]>summary .kg-chevron{transform:rotate(180deg)}\n#kg-result .kg-reading-body{padding:4px 14px 14px;border-top:1px solid #eadfc9;line-height:1.9;color:#382c29}\n#kg-result .kg-reading-body .sj-p{text-align:right}\n#kg-result .kg-close{display:block;margin:12px auto 0;border:1px solid #d8c5a1;border-radius:10px;padding:8px 14px;background:#fffaf0;color:#63253b;font:inherit;font-size:.85rem;cursor:pointer}\n#kg-result .kg-directory .kg-reading{margin:9px 0;scroll-margin-top:120px}\n@media(max-width:390px){#kg-result .kg-reading>summary{padding:11px 8px;gap:5px}#kg-result .kg-reading-body{padding:4px 10px 12px}}";
    document.head.appendChild(s);
  }
  function render(r, box, name, now, astro) {
    KW = window.AQ_KG || KW;   /* النص المقفول ممكن يوصل بعد تحميل الملف */
    var a = S[r.principal], c = S[r.character], same = r.principal === r.character;
    var out = name ? '<h3 class="sj-name">' + esc(name) + '</h3>' : "";
    var cur=K.kiYear(astro,now), annual=K.yearBoard(cur,r.principal);
    out += board(r.principal,r.character,annual);
    var rel = "";
    if (same) rel = p("نجمتك الأساسية ونجمة شخصيتك هي نفسها، فشخصيتك الظاهرة وشخصيتك الداخلية متقاربتان. أنت واضح مع نفسك، وتأخذ طابع هذه النجمة بقوة أكبر.") + (kx(KW.pair, r.principal + "-" + r.character) ? p(kx(KW.pair, r.principal + "-" + r.character)) : "") + (kx(KW.relUse, 0) ? p(kx(KW.relUse, 0)) : "") + (kx(KW.need, r.character) ? p(kx(KW.need, r.character)) : "");
    else {
      var e1 = a.el, e2 = c.el, how;
      if (e1 === e2) how = "عنصراهما واحد، فتتفقان في الطابع ويقوي أحدهما الآخر.";
      else if (REL_GEN[e1] === e2) how = "عنصرك الأساسي يغذي عنصر شخصيتك، فتجد أن ما تعطيه للعالم يغذي حياتك الداخلية.";
      else if (REL_GEN[e2] === e1) how = "عنصر شخصيتك يغذي عنصرك الأساسي، فتجد دعمًا من داخلك لما تظهره للناس.";
      else how = "العنصران في علاقة ضغط، فيحصل أحيانًا شد بين ما تظهره وما تحس به، وهو ما يعطي شخصيتك عمقًا بقدر ما تفهمه.";
      var ri = (e1 === e2) ? 0 : (REL_GEN[e1] === e2 ? 1 : (REL_GEN[e2] === e1 ? 2 : 3));
      rel = p("تظهر للناس بطابع نجمة <b>" + r.principal + " (" + a.n + ")</b>، وتتصرف من الداخل بطابع نجمة <b>" + r.character + " (" + c.n + ")</b>. " + how) + (kx(KW.pair, r.principal + "-" + r.character) ? p(kx(KW.pair, r.principal + "-" + r.character)) : "") + (kx(KW.relUse, ri) ? p(kx(KW.relUse, ri)) : "") + (kx(KW.need, r.character) ? p(kx(KW.need, r.character)) : "");
    }
    out += '<section class="kg-reading-group" aria-label="قراءة النجمتين"><h3>قراءة نجمتَي الميلاد</h3>' +
      sec("نجمتك الأساسية: " + r.principal + " " + a.n, '<h4 class="sj-h4">أنت من الخارج</h4>' + (kx(KW.out, r.principal) ? p(kx(KW.out, r.principal)) : "") + p(a.t) + p("<b>نقاط قوتك:</b> " + a.s) + p("<b>ما تنتبه له:</b> " + a.w) + p("<b>في العمل:</b> " + a.work) + (kx(KW.work, r.principal) ? p(kx(KW.work, r.principal)) : "") + p("<b>في الحب:</b> " + a.love),"principal") +
      sec("نجمة شخصيتك: " + r.character + " " + c.n, '<h4 class="sj-h4">أنت من الداخل</h4>' + (kx(KW.in, r.character) ? p(kx(KW.in, r.character)) : "") + p(c.inner) + p("<b>في العلاقات القريبة:</b> " + c.love) + (kx(KW.love, r.character) ? p(kx(KW.love, r.character)) : "") + (kx(KW.need, r.character) ? p(kx(KW.need, r.character)) : ""),"character") +
      sec("الجمع بين النجمتين", rel,"pair") + '</section><section class="kg-reading-group" aria-label="العناصر والانسجام"><h3>العناصر والانسجام</h3>' +
      sec("العنصر واللون والاتجاه", (kx(KW.elem, r.principal) ? p(kx(KW.elem, r.principal)) : "") + p("عنصرك الأساسي <b>" + EL[a.el] + "</b> وهو من " + a.tri + ". ألوان نجمتك: " + a.col + ". موضع نجمتك على اللوح: " + DIRN[HOME[r.principal]] + ".") +
        p("العنصر الذي يغذيك هو <b>" + EL[REL_GEN.indexOf(a.el)] + "</b>، فألوانه وأجواؤه تريحك. والعنصر الذي تغذيه أنت هو <b>" + EL[REL_GEN[a.el]] + "</b>.") + (kx(KW.elemUse, r.principal) ? p(kx(KW.elemUse, r.principal)) : ""),"element") +
      sec("انسجامك مع النجوم", (function () {
        var gen = starsOfEl(REL_GEN.indexOf(a.el)), same_ = starsOfEl(a.el).filter(function (x) { return x !== r.principal; }), out_ = starsOfEl(REL_GEN[a.el]);
        var ctl = [0, 1, 2, 3, 4].filter(function (e) { return e !== a.el && REL_GEN[e] !== a.el && REL_GEN[a.el] !== e; });
        return (kx(KW.harmony, r.principal) ? p(kx(KW.harmony, r.principal)) : "") + p("<b>تدعمك طبيعيًا:</b> نجوم " + nums(gen) + " (عنصرها يغذيك).") + p("<b>تتقاربان بسهولة:</b> " + (same_.length ? "نجوم " + nums(same_) + " من نفس عنصرك." : "لا توجد نجمة أخرى بنفس عنصرك.")) +
          p("<b>تعطيها وتغذيها:</b> نجوم " + nums(out_) + ". علاقتك معها فيها عطاء منك، وتحتاج توازنًا حتى لا تتعب.") + p("<b>تحتاج فهمًا أكثر معها:</b> نجوم " + nums(ctl.reduce(function (z, e) { return z.concat(starsOfEl(e)); }, [])) + " لأن طبعها يختلف عن طبعك.") + (kx(KW.harmonyUse, r.principal) ? p(kx(KW.harmonyUse, r.principal)) : "");
      })(),"harmony") + '</section><section class="kg-reading-group" aria-label="الدورة السنوية"><h3>الدورة السنوية وطريقة الحساب</h3>' +
      sec("سنتك الحالية", (function () {
        var b1=annual, b2=K.yearBoard(cur+1,r.principal);
        return p("سنة النجوم الحالية (<b>" + cur + "</b>، تبدأ من ليتشون في 4 فبراير تقريبًا): نجمة المركز فيها <b>" + b1.center + "</b>، ونجمتك في <b>" + DIRN[b1.palace] + "</b>. " + PAL[b1.palace]) +
          (kx(KW.yearStar, b1.center) ? p("<b>طابع السنة:</b> " + kx(KW.yearStar, b1.center)) : "") +
          (kx(KW.yearPalace, b1.palace) ? p("<b>موقعك منها:</b> " + kx(KW.yearPalace, b1.palace)) : "") +
          p("السنة التالية (<b>" + (cur + 1) + "</b>): نجمة المركز <b>" + b2.center + "</b>، ونجمتك في <b>" + DIRN[b2.palace] + "</b>. " + PAL[b2.palace]) +
          p("اقرأ سنتك كاتجاه لا كحكم: الموضع يقول أين يقع انتباهك، والنجمة تقول بأي طبع تتعامل مع ما يأتي. لا تنتظر أن يحدث شيء، بل اعرف أين تضع جهدك هذه السنة، وما الذي يحتاج منك أن تصبر عليه حتى تأتي دورته.");
      })(),"annual") +
      sec("كيف حُسبت؟", p("الحساب فعلي بموضع الشمس: سنة النجوم تبدأ عند ليتشون لا عند 1 يناير، وشهرها يتبع المصطلحات الشمسية الاثني عشر. نجمتك الأساسية تُحسب من مجموع أرقام سنة الميلاد (11 ناقص المجموع المختزل، ثم إعادته إلى 1–9) بالطريقة اليابانية نفسها للجميع، ونجمة الشهر من مجموعة نجمة السنة وشهر الميلاد الشمسي.") +
        p("وُلدت ضمن سنة النجوم <b>" + r.kiYear + "</b>" + (r.hasTime ? "" : ". لم تُدخل وقت الميلاد، فحُسب آخر اليوم حسب التوقيت المدخل؛ قد تتغير النتيجة في يوم التحول إذا وُلدت قبل لحظة بدايته.") ),"calculation") + '</section><section class="kg-reading-group" aria-label="دليل النجوم">' + directory() + '</section>';
    style(); box.innerHTML = out; wireChart(box);
  }
  function init() {
    var f = $("#kg-form"); if (!f) return;
    var obsolete=$("#kg-gender",f); if(obsolete){obsolete.required=false;var field=obsolete.closest(".field");if(field)field.hidden=true;obsolete.disabled=true;}
    var out = $("#kg-result"), err = $("#kg-err"), tz = $("#kg-tz");
    if (tz && !tz.options.length) tz.innerHTML = [[2, "القاهرة (+2)"], [3, "الرياض / بغداد / الكويت (+3)"], [4, "الإمارات / مسقط (+4)"], [1, "تونس / الجزائر (+1)"], [0, "المغرب / لندن (0)"], [9, "كوريا / اليابان (+9)"], [8, "الصين (+8)"]].map(function (o) { return '<option value="' + o[0] + '">' + o[1] + '</option>'; }).join("");
    var nt = $("#kg-notime"), tm = $("#kg-time"); if (nt && tm) nt.addEventListener("change", function () { tm.disabled = nt.checked; });
    f.addEventListener("submit", function (e) {
      e.preventDefault(); err.hidden = true;
      try {
        if (!window.Astronomy) throw new Error("مكتبة الحساب لم تُحمّل بعد. أعد المحاولة بعد لحظات.");
        var d = ($("#kg-date").value || "").split("-").map(Number);
        if (d.length !== 3 || !d[0]) throw new Error("اكتب تاريخ الميلاد.");
        if (d[0] < 1900 || d[0] > 2100) throw new Error("التاريخ المتاح من 1900 إلى 2100.");
        // Older generated forms may retain the obsolete gender control.
        var h = null, mi = 0; if (!(nt && nt.checked) && tm.value) { var t = tm.value.split(":").map(Number); h = t[0]; mi = t[1] || 0; }
        var r = K.compute(window.Astronomy, { year: d[0], month: d[1], day: d[2], hour: h, minute: mi, utcOffset: Number(tz.value) });
        render(r, out, ($("#kg-name").value || "").trim(), new Date(), window.Astronomy); out.hidden = false; out.scrollIntoView({ behavior: "smooth", block: "start" });
      } catch (x) { err.textContent = x.message || "تعذر الحساب."; err.hidden = false; }
    });
  }
  if (typeof window !== "undefined") window.AqKigakuUI = { render: render };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
;
/* ==== assets/js/zw-texts.js ==== */
/* stub: ملف النصوص العميقة غير موجود؛ الكود بيرجع للنص القديم */
;
/* ==== assets/js/maps2-ziwei.js ==== */
/* عقيق أسترو · واجهة زي وي دو شو (تعتمد على ziwei-engine.js) */
(function () {
  "use strict";
  var Z = window.AqZiwei; if (!Z) return;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  function esc(v) { return String(v == null ? "" : v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  var ANIMAL = ["الفأر", "الثور", "النمر", "الأرنب", "التنين", "الأفعى", "الحصان", "الماعز", "القرد", "الديك", "الكلب", "الخنزير"];
  var ELN = ["الخشب", "النار", "الأرض", "المعدن", "الماء"];
  var ST = {
    "紫微": ["زي وي", "الإمبراطور: قيادة ومسؤولية",
      "نجمة الإمبراطور. تحب الصدارة والترتيب وتحس بمسؤولية تجاه الناس اللي حواليك. كرامتك مهمة عندك، وغالبًا يراك الناس قائدًا حتى لو ما قلت.",
      "تشتغل أحسن لما يكون عندك قرار ومساحة، وتتعب من الأوامر بدون منطق.", "تحب شريكًا يحترمك ويقدّرك، وتعطي حماية وثقة.", "تتعامل مع المال كأمان ومكانة وتحب الحساب المنظم."],
    "天机": ["تيان جي", "الحكيم: تفكير وتخطيط",
      "نجمة العقل والتخطيط. تفكر كثيرًا وتلاحظ التفاصيل وتغيّر خطتك بسرعة لما ترى طريقًا أحسن. فضولك ما يقف.",
      "مناسب للتحليل والاستشارة والتعلم السريع، ويتعبك الروتين الجامد.", "تحب الحوار الذكي وتحس بالأمان مع من يفهم كلامك، وقلقك الزائد قد يتعب القريبين منك.", "تدبّر أمورك بخطط وبدائل وتحب تعرف التفاصيل قبل القرار."],
    "太阳": ["تاي يانغ", "الشمس: عطاء وحضور",
      "نجمة الشمس. كرم وحضور وطاقة تظهر للناس. تحب تعطي وتُرى، وتفرح لما تفيد غيرك.",
      "تلمع في الأدوار التي فيها ظهور وتأثير، وتتعب من جهد لا يراه أحد.", "عطاؤك كبير ويحتاج تقديرًا، ولو ما اتقدّر تنطفئ.", "قد تصرف بسخاء على من حولك، فتحتاج توازنًا بين العطاء ونفسك."],
    "武曲": ["وو تشيو", "الحاسم: انضباط وإنجاز",
      "نجمة الحسم والانضباط. صريح وعملي وتحب النتائج الواضحة. كلمتك ثابتة ولا تحب الدوران.",
      "قوي في الإدارة والتنفيذ والمالية والأعمال التي تحتاج التزامًا.", "تعبّر بالأفعال أكثر من الكلام، وأسلوبك قد يبدو جافًا وهو في الحقيقة اهتمام.", "علاقتك بالمال جدية: حساب ودقة وشطارة في الإنجاز."],
    "天同": ["تيان تونغ", "المسالم: راحة وطيبة",
      "نجمة الراحة والطيبة. مزاجك هادئ وتحب تعيش بسلام وتتجنب الصدام. فيك جانب طفولي يحب الاستمتاع.",
      "تنجح في بيئة ودودة، وتنفر من الضغط والمنافسة الحادة وقد تؤجل لما تتعب.", "لطيف ومتسامح، وتحب الراحة المشتركة.", "لا تحب المخاطرة وتفضل دخلًا مريحًا ومستقرًا."],
    "廉贞": ["ليان جين", "العاطفي: حدة وجاذبية",
      "نجمة العاطفة والجاذبية. فيك حدة ومبدأ وتأثر قوي، وتميل للشيء بكل قلبك أو ترفضه.",
      "قوي في الأعمال التي فيها حس وتأثير: القانون والفن والقيادة والتفاوض.", "عاطفتك عميقة وغيرتك واضحة، وتبحث عن علاقة صادقة وقوية.", "تحب المكسب الذي يأتي من جهد وتأثير شخصي."],
    "天府": ["تيان فو", "الخزنة: أمان واستقرار",
      "نجمة الخزنة والأمان. صبور ومنظم وتحب الاستقرار والحفظ. تشيل المسؤولية وتحمي ناسك.",
      "ممتاز في الإدارة والمحاسبة والإشراف وكل ما يتطلب استمرارًا.", "وفي وثابت، وتفضل علاقة آمنة ومستقرة.", "تميل للادخار والحفظ والتخطيط بعيد المدى."],
    "太阴": ["تاي ين", "القمر: حساسية وذوق",
      "نجمة القمر. حساسية وحدس وذوق راقٍ، وتحب الهدوء والتأمل. مشاعرك عميقة وتهتم بالتفاصيل.",
      "تفيد في الرعاية والفن والتصميم والكتابة والعمل الهادئ المنظم.", "رقة وحنان، وتحتاج أمانًا عاطفيًا.", "تدير أمورك بهدوء وتجمع الأشياء تدريجيًا."],
    "贪狼": ["تان لانغ", "الشغوف: طموح وجاذبية",
      "نجمة الرغبة والطموح والجاذبية. فضول وتجريب وشغف بالجديد، وتحب المتعة والعلاقات.",
      "تنجح في المجالات الاجتماعية والإبداع والتسويق والترفيه والبيع.", "جاذبية قوية وحماس، وتحتاج وضوحًا في رغبتك بالالتزام.", "تتحرك بنشاط وتفتح أكثر من باب، وتحتاج ضبطًا حتى لا تتشتت."],
    "巨门": ["جو من", "المحلل: كلام ونقد",
      "نجمة الكلام والتحليل. عقلك ناقد ودقيق وتسأل «ليه» كثيرًا. لسانك قوي، وكلامك قد يوضح وقد يجرح.",
      "مناسب للتعليم والقانون والإعلام والبحث وكل ما يحتاج كلامًا وتحليلًا.", "تحب الصراحة والنقاش، وسوء الفهم بالكلام هو أكبر تحدٍّ لك.", "يأتي دخلك غالبًا من لسانك وخبرتك."],
    "天相": ["تيان شيانغ", "الوزير: دعم وتوازن",
      "نجمة الوزير والمساعد. لطيف ومرتب وتحب المساعدة، وتعرف تساند غيرك وتوازن الأمور. تهتم بالعدل والمظهر.",
      "ممتاز في التنسيق والإدارة والمساندة والتوفيق بين الناس.", "تهتم بالقرب والمساعدة، وتحتاج شريكًا يقدّر اهتمامك.", "تحسن التنظيم والتوازن بين المصروف والمدخل."],
    "天梁": ["تيان ليانغ", "الحامي: حكمة ونصيحة",
      "نجمة الحماية والحكمة. تحب تنصح وتحمي وتشيل عن الناس، وفيك وقار يظهر مبكرًا. تفضل الصدق على المجاملة.",
      "مناسب للتعليم والاستشارة والقانون والرعاية وأدوار الإرشاد.", "حنون وحامٍ، وقد تتصرف كأخ أكبر أكثر من حبيب.", "ما تجري ورا المكسب السريع."],
    "七杀": ["تشي شا", "المقاتل: جرأة وحسم",
      "نجمة المقاتل. شجاعة وحسم وحب للتحدي. تكره التردد وتتحرك بسرعة، وحياتك فيها تغييرات كبيرة.",
      "تنجح في الأدوار الصعبة: قيادة الأزمات، العمل الميداني، المشاريع الجديدة.", "قوي ومستقل، ولا تحب الارتباط الخانق.", "تتحرك بسرعة لما ترى فرصة وتحسب خطواتك."],
    "破军": ["بو جون", "المجدد: تغيير وبداية",
      "نجمة التغيير والتجديد. تكسر القديم لتبني الجديد وتكره الجمود. حياتك فيها تحولات كبيرة وبدايات جديدة.",
      "مناسب للتغيير والتطوير والابتكار وبناء المشاريع من الصفر.", "علاقاتك قد تمر بتحولات، وتحتاج شريكًا يفهم حاجتك للتجديد.", "حركتك مع المال متغيرة، وتحتاج انضباطًا حتى لا يضيع ما بنيته."]
  };
  var MN = { "左辅": ["زوو فو", "مُعين يأتي من الأصدقاء والزملاء"], "右弼": ["يو بي", "مساعدة وتعاون من المحيطين"], "文昌": ["ون تشانغ", "ذكاء كتابي ودقة ودراسة"], "文曲": ["ون تشيو", "موهبة في الكلام والفن"],
    "天魁": ["تيان كوي", "كبير أو صاحب خبرة يفتح لك باب"], "天钺": ["تيان يوي", "دعم هادئ وفرصة تأتي بالعلاقات"], "禄存": ["لو تسون", "ثبات وحفظ لما تملكه"],
    "擎羊": ["تشينغ يانغ", "حدة وجرأة وصراحة قد تتحول لصدام"], "陀罗": ["توو لو", "إصرار وبطء وتمسك بالأمور"], "火星": ["هو شينغ", "انفعال سريع وحماس"], "铃星": ["لينغ شينغ", "غضب مكتوم وتركيز"],
    "地空": ["دي كونغ", "تفكير غير تقليدي وتخلٍّ"], "地劫": ["دي جيه", "يجعل الأشياء تُعاد وتُبنى من جديد"], "天马": ["تيان ما", "حركة وسفر وتنقل"] };
  var HELP = ["左辅", "右弼", "文昌", "文曲", "天魁", "天钺", "禄存", "天马"];
  var BRN = { M: "في أقوى حالاتها", W: "قوية", D: "جيدة", L: "مفيدة", P: "معتدلة", B: "ضعيفة نسبيًا", X: "خافتة وتحتاج جهدًا" };
  /* نصوص عميقة اختيارية: تُحمّل من zw-texts.js، وإن غابت يعود النص القديم كما هو */
  var W = window.AQ_ZW || {};
  function wx(d, k) { return (d && k != null && d[k]) || null; }
  var PAL = { "命宫": ["النفس", "ذاتك وشخصيتك وكيف تظهر للعالم"], "兄弟": ["الإخوة", "الإخوة والأقران والعلاقات المتكافئة"], "夫妻": ["الشريك", "الزواج والعلاقة الأقرب والشريك"],
    "子女": ["الأبناء", "الأبناء والإبداع وما تنتجه"], "财帛": ["المال", "طريقة كسبك وتعاملك مع المال"], "疾厄": ["الراحة الجسدية", "عاداتك مع التعب والضغط وكيف ترتاح"],
    "迁移": ["الخارج", "السفر والأماكن الجديدة وكيف يراك الناس خارج بيتك"], "仆役": ["الأصدقاء", "الأصدقاء وفريق العمل والمساندون"], "官禄": ["العمل", "العمل والمسار المهني والطموح"],
    "田宅": ["البيت", "البيت والملكية والأساس الذي تقف عليه"], "福德": ["الراحة الداخلية", "راحة بالك وهواياتك وكيف تستمتع"], "父母": ["الوالدان", "الوالدان والرؤساء والتوجيه الذي تتلقاه"] };
  var HUA_T = { "禄": ["الوفرة", "فرص وخير يتدفق هنا، ومكان تجد فيه سهولة"], "权": ["السلطة", "قوة وإصرار وسعي للتحكم هنا"], "科": ["الوضوح", "سمعة طيبة وفهم ودعم يأتي هنا"], "忌": ["التعلّق", "نقطة تعلق وقلق تحتاج انتباهًا، ومكان تتعلم فيه الكثير"] };
  var STEMN = "جاب أول بينغ جونغ مو غي غيونغ شين إيم غيه".split(" ");
  var COLORS = {"禄":["#4e7659","#e1eee2"],"权":["#9c693b","#f2e7d4"],"科":["#537c8a","#e1edf0"],"忌":["#923f58","#f4e2e8"]};
  // Noto Sans CJK SC glyph outlines (SIL OFL 1.1, https://github.com/notofonts/noto-cjk/blob/main/LICENSE), embedded so PNG downloads retain traditional stem/branch characters.
  var ZW_GLYPHS = {"甲":"M462 705V539H203V705ZM541 705H797V539H541ZM462 468V305H203V468ZM541 468H797V305H541ZM126 777V178H203V233H462V-80H541V233H797V181H877V777Z","乙":"M95 758V681H633C116 251 90 176 90 101C90 13 160 -40 307 -40H758C884 -40 925 8 938 217C916 222 883 233 862 244C855 73 836 37 764 37H298C221 37 171 58 171 107C171 160 205 233 795 713C802 717 807 721 811 725L758 762L740 758Z","丙":"M105 549V-79H180V478H452C441 370 394 243 200 150C219 136 244 109 256 92C386 160 456 244 494 328C584 259 683 170 734 111L787 168C729 232 613 327 518 397C525 425 530 452 533 478H822V20C822 4 817 -1 798 -1C779 -2 711 -3 642 0C652 -22 664 -54 667 -76C756 -76 816 -75 851 -63C887 -51 897 -27 897 20V549H536V552V699H932V773H68V699H455V552V549Z","丁":"M60 748V671H487V43C487 21 478 14 453 13C426 12 336 12 242 15C257 -9 273 -46 279 -71C395 -71 469 -70 513 -56C556 -43 573 -18 573 43V671H939V748Z","戊":"M668 788C730 754 805 703 843 667L890 716C851 752 775 801 713 832ZM503 836C506 769 511 704 516 642H140V398C140 267 129 92 31 -33C47 -42 78 -68 90 -82C197 52 214 254 214 398V570H522C538 418 561 284 597 177C511 95 408 29 292 -19C308 -33 336 -63 347 -78C450 -30 543 31 625 106C674 2 741 -65 834 -78C913 -97 952 -33 968 128C949 137 922 153 907 167C896 55 881 -9 852 -6C778 3 723 64 682 161C765 248 834 351 886 471L814 494C774 397 720 312 655 237C627 330 608 444 595 570H940V642H589C584 705 580 769 578 836Z","己":"M153 454V81C153 -32 205 -58 366 -58C402 -58 706 -58 745 -58C907 -58 939 -11 957 169C934 173 901 186 881 199C869 46 853 16 746 16C678 16 415 16 363 16C252 16 230 28 230 81V381H751V318H830V781H140V705H751V454Z","庚":"M803 364V264H591C593 287 594 311 594 334V364ZM521 650V581H270V520H521V429H227V364H521V334C521 311 520 287 517 264H261V202H504C474 112 396 29 197 -21C213 -37 232 -65 241 -80C438 -26 527 59 565 155C629 27 739 -49 909 -82C919 -62 939 -33 955 -17C782 9 671 80 616 202H876V364H958V429H876V581H594V650ZM803 429H594V520H803ZM467 824C481 799 496 769 508 741H126V467C126 316 119 102 35 -51C54 -57 88 -73 102 -85C188 74 201 307 201 467V672H948V741H597C583 773 562 814 544 845Z","辛":"M424 823C443 790 462 748 477 712H125V643H883V712H560C544 752 518 805 494 846ZM684 640C668 585 638 508 612 455H334L387 473C376 516 346 585 317 637L248 615C275 565 301 498 312 455H55V385H459V228H103V157H459V-80H536V157H904V228H536V385H946V455H687C712 504 740 566 762 620Z","壬":"M797 827C639 770 349 727 99 702C107 685 118 654 121 634C230 644 346 657 458 674V421H50V348H458V27H119V-46H892V27H537V348H951V421H537V687C658 708 771 733 861 763Z","癸":"M890 700C853 663 793 615 743 579C716 605 692 634 669 664C718 698 775 743 820 786L760 829C729 794 680 749 635 714C610 754 588 797 570 842L504 821C555 694 630 582 724 495H289C365 568 428 662 464 773L417 794L404 790H119V726H370C346 675 315 628 278 586C242 618 182 658 133 685L87 642C136 612 195 570 230 537C169 480 100 436 30 409C45 396 65 369 74 351C135 378 195 414 250 460V424H461V324L459 288H109V217H443C409 133 315 46 62 -21C79 -36 101 -65 110 -82C338 -18 447 65 498 151C637 80 809 -18 896 -80L939 -12C845 51 664 147 526 214L527 217H894V288H539L540 323V424H749V473C800 429 857 393 917 365C929 384 951 413 969 428C903 454 842 492 787 538C840 572 900 617 948 659Z","子":"M465 540V395H51V320H465V20C465 2 458 -3 438 -4C416 -5 342 -6 261 -2C273 -24 287 -58 293 -80C389 -80 454 -78 491 -66C530 -54 543 -31 543 19V320H953V395H543V501C657 560 786 650 873 734L816 777L799 772H151V698H716C645 640 548 579 465 540Z","丑":"M134 419V344H328C317 226 305 112 292 23H46V-50H956V23H774C791 221 807 538 815 776H112V701H356C351 615 344 517 335 419ZM433 701H734C732 612 728 515 723 419H411C419 516 427 614 433 701ZM371 23C382 111 393 225 404 344H718C711 226 703 113 695 23Z","寅":"M591 46C705 3 822 -47 892 -82L950 -29C873 6 751 54 636 96ZM346 95C285 50 152 1 45 -24C59 -40 79 -66 89 -81C201 -54 333 -4 413 51ZM178 458V99H827V458H535V542H780V605H216V542H461V458ZM251 251H461V159H251ZM535 251H752V159H535ZM251 397H461V308H251ZM535 397H752V308H535ZM437 832C447 809 460 780 469 755H79V568H153V686H845V568H922V755H554C544 783 528 818 514 845Z","卯":"M564 743V-79H637V673H838V192C838 178 834 173 820 173C804 172 756 172 702 174C713 152 725 119 729 98C797 98 844 99 874 112C903 125 911 149 911 191V743ZM117 131C134 146 165 158 360 222C329 128 257 42 95 -23C111 -37 133 -64 142 -81C419 33 453 212 453 392V650H382V392C382 359 381 327 376 295L194 240V673C284 699 394 737 478 777L413 827C339 787 212 737 119 711V261C119 220 100 201 84 193C95 178 111 149 117 132Z","辰":"M291 610V540H862V610ZM319 -79C339 -64 373 -52 607 23C605 39 603 70 605 92L394 30V358H513C582 150 711 5 915 -61C926 -40 948 -11 964 4C865 31 783 79 718 143C782 184 856 239 915 291L849 333C806 289 737 232 677 189C638 238 607 295 584 358H948V428H216L217 493V715H923V789H140V493C140 333 131 111 34 -46C54 -54 88 -73 103 -86C179 39 205 209 213 358H318V60C318 16 296 -7 279 -18C292 -32 312 -62 319 -79Z","巳":"M132 781V115C132 -22 182 -55 346 -55C384 -55 694 -55 736 -55C893 -55 926 -1 944 161C922 166 889 179 869 192C854 52 838 19 734 19C669 19 394 19 340 19C229 19 209 37 209 114V380H760V319H837V781ZM760 454H209V707H760Z","午":"M54 381V305H462V-81H539V305H947V381H539V632H871V706H288C304 744 319 784 332 824L254 843C213 706 142 573 56 489C75 479 109 456 124 443C170 494 214 559 252 632H462V381Z","未":"M459 839V676H133V602H459V429H62V355H416C326 226 174 101 34 39C51 24 76 -5 89 -24C221 44 362 163 459 296V-80H538V300C636 166 778 42 911 -25C924 -5 949 25 966 40C826 101 673 226 581 355H942V429H538V602H874V676H538V839Z","申":"M186 420H458V267H186ZM186 490V636H458V490ZM816 420V267H536V420ZM816 490H536V636H816ZM458 840V708H112V138H186V195H458V-79H536V195H816V143H893V708H536V840Z","酉":"M60 773V700H355V576H116V-77H186V-26H814V-77H887V576H642V700H942V773ZM186 42V141H814V42ZM186 205V287C200 273 213 256 220 243C395 300 426 387 427 507H567V372C567 297 590 279 669 279C686 279 786 279 803 279H814V205ZM186 303V507H355C354 420 330 349 186 303ZM427 576V700H567V576ZM642 507H814V346L796 344C776 344 693 344 679 344C646 344 642 349 642 373Z","戌":"M680 788C742 756 816 707 852 672L899 722C862 757 787 803 726 832ZM545 839C548 778 551 719 555 662H139V399C139 268 129 92 39 -34C55 -43 87 -69 100 -83C176 20 203 166 212 293H512V365H215V399V590H560C573 430 594 288 627 176C552 94 463 27 361 -23C377 -38 404 -68 414 -84C504 -35 584 26 655 98C697 1 754 -62 833 -75C909 -96 949 -34 965 131C946 139 918 156 903 170C894 60 879 -5 853 -1C791 7 745 66 710 160C788 254 852 365 900 493L827 513C791 413 743 324 684 245C660 341 644 459 634 590H946V662H629C625 719 623 779 621 839Z","亥":"M797 430C653 211 384 65 58 -8C76 -28 94 -58 103 -79C282 -35 443 30 579 117C681 56 798 -22 859 -75L927 -22C862 31 745 106 645 162C733 228 808 304 867 391ZM183 369C207 378 245 383 506 401C390 313 243 246 87 204C105 185 124 156 133 136C385 210 607 346 737 532L667 567C645 534 619 503 590 474L316 460C366 512 427 580 475 637H946V710H559L574 715C559 750 527 806 500 846L424 823C446 789 470 745 485 710H58V637H378C328 579 255 500 229 478C207 460 180 452 162 448C168 431 179 389 183 369Z","紫":"M628 92C710 50 816 -17 872 -60L933 -18C876 22 771 85 690 128ZM283 119C226 68 135 17 53 -17C70 -28 97 -52 110 -65C190 -27 286 33 349 93ZM187 283C206 291 235 296 434 313C353 273 285 244 252 232C194 208 152 194 119 191C127 172 137 137 140 122C167 132 205 136 472 156V1C472 -11 469 -14 453 -15C438 -16 387 -16 328 -14C339 -33 351 -60 355 -80C428 -80 476 -79 507 -69C539 -58 547 -40 547 -1V161L800 179C831 150 857 122 875 99L940 131C893 189 797 272 718 329L657 300C684 280 713 256 741 232L343 208C472 259 602 323 729 401L678 452C639 426 597 400 555 377L347 361C407 389 468 423 525 461L470 503C388 441 279 387 245 373C214 359 189 351 167 348C175 330 184 297 187 283ZM110 767V522L41 514L49 445C169 463 343 488 508 513L506 574L348 553V669H504V731H348V840H275V543L178 531V767ZM861 779C805 749 710 718 619 694V840H546V575C546 498 570 478 668 478C689 478 823 478 846 478C921 478 944 505 953 609C932 613 903 624 886 634C883 555 875 542 839 542C809 542 696 542 675 542C627 542 619 547 619 576V632C722 656 837 689 919 725Z","微":"M198 840C162 774 91 693 28 641C40 628 59 600 68 584C140 644 217 734 267 815ZM327 318V202C327 132 318 42 253 -27C266 -36 292 -63 301 -76C376 3 392 116 392 200V258H523V143C523 103 507 87 495 80C505 64 518 33 523 16C537 34 559 53 680 134C674 147 665 171 661 189L585 141V318ZM737 568H859C845 446 824 339 788 248C760 333 740 428 727 528ZM284 446V381H617V392C631 378 647 359 654 349C666 370 678 393 688 417C704 327 724 243 752 168C708 88 649 23 570 -27C584 -40 606 -68 613 -82C684 -34 740 25 784 94C819 22 863 -36 919 -76C930 -58 953 -30 969 -17C907 21 859 84 822 164C875 274 906 407 925 568H961V634H752C765 696 775 762 783 829L713 839C697 684 670 533 617 428V446ZM303 759V519H616V759H561V581H490V840H432V581H355V759ZM219 640C170 534 92 428 17 356C30 340 52 306 60 291C89 320 118 354 147 392V-78H216V492C242 533 266 575 286 617Z","斗":"M237 722C318 684 422 625 475 585L520 648C467 688 360 744 281 780ZM123 492C213 453 328 392 386 350L431 415C373 455 255 512 167 548ZM59 191 69 117 624 198V-80H703V210L945 245L934 316L703 283V839H624V272Z","数":"M443 821C425 782 393 723 368 688L417 664C443 697 477 747 506 793ZM88 793C114 751 141 696 150 661L207 686C198 722 171 776 143 815ZM410 260C387 208 355 164 317 126C279 145 240 164 203 180C217 204 233 231 247 260ZM110 153C159 134 214 109 264 83C200 37 123 5 41 -14C54 -28 70 -54 77 -72C169 -47 254 -8 326 50C359 30 389 11 412 -6L460 43C437 59 408 77 375 95C428 152 470 222 495 309L454 326L442 323H278L300 375L233 387C226 367 216 345 206 323H70V260H175C154 220 131 183 110 153ZM257 841V654H50V592H234C186 527 109 465 39 435C54 421 71 395 80 378C141 411 207 467 257 526V404H327V540C375 505 436 458 461 435L503 489C479 506 391 562 342 592H531V654H327V841ZM629 832C604 656 559 488 481 383C497 373 526 349 538 337C564 374 586 418 606 467C628 369 657 278 694 199C638 104 560 31 451 -22C465 -37 486 -67 493 -83C595 -28 672 41 731 129C781 44 843 -24 921 -71C933 -52 955 -26 972 -12C888 33 822 106 771 198C824 301 858 426 880 576H948V646H663C677 702 689 761 698 821ZM809 576C793 461 769 361 733 276C695 366 667 468 648 576Z"};
  var STEMA = ["جيا","يي","بينغ","دينغ","وو","جي","غنغ","شين","رن","غوي"];
  function keyOf(pl) {return "house-"+pl.branch;}
  function labelOf(pl) {return "بيت "+PAL[pl.name][0];}
  function branchOf(pl) {return STEMA[pl.stem]+" · "+ANIMAL[pl.branch];}
  function details(key,t,inner,extra) { return '<details class="zw-acc zw-reading'+(extra?' '+extra:'')+'" id="zw-reading-'+key+'"><summary><span>'+t+'</span><span class="zw-show">عرض التفاصيل <span aria-hidden="true">⌄</span></span></summary><div class="zw-reading-body">'+inner+'<button type="button" class="zw-close">إغلاق التبويب</button></div></details>'; }
  function sec(key,t,inner) { return details(key,t,inner); }
  function p(t) { return '<p class="sj-p">' + t + '</p>'; }
  function sn(id) { return (ST[id] || MN[id] || [id])[0]; }
  function brOf(s) { return s.br ? " (" + BRN[s.br] + ")" : ""; }
  function palName(pl) { return PAL[pl.name][0]; }
  /* Traditional 12 palaces in the fixed 4×4 perimeter. */
  var GRID = [[5, 6, 7, 8], [4, null, null, 9], [3, null, null, 10], [2, 1, 0, 11]];
  function unknown(c) {return "لم يُدخل وقت الميلاد؛ استُخدم فرع الفأر (子، 23:00–01:00) افتراضيًا. مواضع البيوت ونجومها ودورات العمر تقريبية وغير مؤكدة؛ أدخل وقت الميلاد الدقيق لتحديدها.";}
  function board(c) {
    var ink="#392b2c", gold="#a9813d", teal="#5b8a7b", muted="#776954", L=c.lunar, ming=c.palaces[c.ming],body=c.palaces[c.shen],z=c.palaces[c.ziwei];
    function rect(x,y,w,h,fill,stroke,r,sw){return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+fill+'" stroke="'+(stroke||"none")+'" stroke-width="'+(sw||1)+'"/>';}
    function txt(x,y,v,size,fill,weight,ltr,max){return '<text x="'+x+'" y="'+y+'" fill="'+(fill||ink)+'" font-size="'+size+'" font-weight="'+(weight||400)+'" text-anchor="middle" direction="'+(ltr?"ltr":"rtl")+'"'+(max?' textLength="'+max+'" lengthAdjust="spacingAndGlyphs"':'')+'>'+esc(v)+'</text>';}
    function glyphs(x,y,str,size,fill){return '<g aria-label="'+esc(str)+'">'+Array.from(str).map(function(ch,i){return '<path fill="'+fill+'" d="'+ZW_GLYPHS[ch]+'" transform="translate('+(x+i*size)+' '+y+') scale('+(size/1000)+' '+(-size/1000)+')"/>';}).join("")+'</g>';}
    function group(key,label,inside,extra){return '<g role="button" tabindex="0" data-zw-reading="'+key+'" aria-label="'+esc(label)+'" style="cursor:pointer" '+(extra||"")+'><title>'+esc(label)+'</title>'+inside+'</g>';}
    function badge(x,y,hua,major){var color=COLORS[hua],height=major?18:13;return rect(x,y-height+4,55,height,color[1],color[0],5,.6)+txt(x+27.5,y,HUA_T[hua][0],major?10.5:9.5,color[0],650);}
    function starLine(s,x,y,major){var nm=sn(s.id),size=major?17:12, max=s.hua?115:175;return '<g data-zw-star="'+esc(s.id)+'" data-zw-star-kind="'+(major?"major":"minor")+'"'+(s.hua?' data-zw-hua="'+esc(s.hua)+'"':'')+'>'+txt(x+(s.hua?33:0),y,nm,size,major?ink:muted,major?650:400,false,nm.length*size*.57>max?max:0)+(s.hua?badge(x-90,y,s.hua,major):"")+'</g>';}
    var summary = ELN[c.bureau.el]+" "+c.bureau.n, lunar=L.year+"/"+L.month+"/"+L.day+(L.leap?" (كبيس)":"");
    var out='<svg class="aq-zw-chart" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 1160" role="group" aria-label="خريطتك زي وي دو شو" data-zw-bureau="'+esc(summary)+'" data-zw-lunar="'+esc(lunar)+'" data-zw-ming="'+esc(branchOf(ming))+'" data-zw-body="'+esc(labelOf(body))+'" data-zw-ziwei="'+esc(labelOf(z))+'" data-zw-time="'+(c.hasTime?"محدد":"فرع الفأر افتراضي")+'" style="display:block;width:100%;height:auto;max-width:900px;margin:auto;font-family:Cairo,Arial,sans-serif"><defs><pattern id="zw-gold-grid" width="28" height="28" patternUnits="userSpaceOnUse"><path d="M28 0H0V28" stroke="#c9ad73" stroke-width=".65" opacity=".18" fill="none"/></pattern></defs>';
    out+=rect(4,4,892,1152,"#ffffff","#cdb481",25,1.2)+rect(14,14,872,1132,"url(#zw-gold-grid)","#e5d8bd",18)+txt(450,58,"خريطة زي وي دو شو",35,"#67223c",700)+txt(410,87,"ZI WEI DOU SHU",14,muted,500,true)+glyphs(490,88,"紫微斗数",14,gold)+txt(450,116,"لوحة البيوت الاثنا عشر · عقيق أسترو",15,muted,500);
    GRID.forEach(function(row,ri){row.forEach(function(b,ci){
      if(b==null)return;
      var pl=c.palaces[b],x=26+216*ci,y=150+216*ri,isM=b===c.ming,isB=b===c.shen;
      var fill=isM?"#fcf5e6":isB?"#eff7f3":"#fff",stroke=isM?gold:isB?teal:"#a58d62";
      var cell=rect(x,y,200,200,fill,stroke,6,isM||isB?3:2.1);
      if(isM&&isB)cell+=rect(x+4,y+4,192,192,"none",teal,4,1.8);
      cell+=rect(x+6,y+6,188,28,isM?"#f2e7d4":isB?"#e1eee2":"#f6f3ee","none",4)+txt(x+100,y+26,palName(pl),19,isM?gold:isB?teal:"#67223c",700,false, palName(pl).length>18?176:0)+glyphs(x+14,y+51,Z.STEMS.charAt(pl.stem)+Z.BRANCHES.charAt(b),15,gold)+txt(x+145,y+51,pl.decade.join(" – "),13,muted,500,true)+txt(x+100,y+65,branchOf(pl),11,muted,400);
      cell+='<path d="M'+(x+12)+' '+(y+70)+'h176" stroke="#d9c5a0" stroke-width="1"/>';
      var major=pl.major,minor=pl.minor,top=y+87;
      if(!major.length)cell+=txt(x+100,top,"بلا نجمة رئيسية",13,muted,500);
      major.forEach(function(s,i){cell+=starLine(s,x+100,top+i*19,true);});
      var minTop=top+Math.max(1,major.length)*19, available=y+176-minTop;
      var step=Math.min(14,available/Math.max(1,minor.length-1));
      // Maximum 6 minors in real engine; always display every one.
      minor.forEach(function(s,i){cell+=starLine(s,x+100,minTop+i*step,false);});
      if(isM||isB)cell+=txt(x+100,y+193,isM&&isB?"النفس · الجسد":isM?"النفس":"الجسد",13,isM?gold:teal,700);
      out+=group(keyOf(pl),labelOf(pl),cell,'data-zw-house="'+b+'" data-zw-major="'+major.length+'" data-zw-minor="'+minor.length+'"');
    });});
    var center=rect(242,366,416,416,"#fff","#c2a775",6,2.1)+txt(450,410,"ملخص خريطتك",27,"#67223c",700)+txt(450,443,"الدورة العنصرية",15,muted,500)+txt(450,470,summary,26,gold,700)+txt(450,510,"تاريخ الميلاد القمري",15,muted,500)+txt(450,537,lunar,20,ink,600,true)+txt(450,576,"بيت النفس · "+branchOf(ming),17,gold,650)+txt(450,607,"بيت الجسد · "+palName(body),17,teal,650)+txt(450,638,"زي وي · "+palName(z),17,ink,650);
    center+=txt(450,686,c.hasTime?"وقت الميلاد محدد":"وقت الميلاد غير معروف",16,c.hasTime?muted:"#923f58",600)+(!c.hasTime?txt(450,713,"فرع الفأر افتراضي · النتائج تقريبية",15,"#923f58",600):"")+txt(450,754,"اضغط لعرض التفاصيل",14,muted,500);
    out+=group("summary","خريطتك بإيجاز",center,'data-zw-center="true"');
    Z.HUA_NAMES.forEach(function(h,i){var x=26+i*216,cx=x+100,color=COLORS[h];out+=group("transformations",HUA_T[h][0],rect(x,1026,200,43,color[1],color[0],20,1.2)+txt(cx,1053,HUA_T[h][0],20,color[0],650),'data-zw-legend="'+h+'"');});
    out+=txt(450,1103,"الذهبي: بيت النفس     ·     الأخضر المزرق: بيت الجسد",18,muted,500)+txt(450,1135,"العمر بالسنوات القمرية الصينية · الساحات تعرض النجوم الفعلية",15,muted,400)+"</svg>";
    return '<div class="zw-chart-wrap">'+out+'<p class="sj-board-note">خريطتك بتقسيم زي وي دو شو التقليدي. اضغط أي بيت أو الملخص أو أحد التحولات لفتح قراءته.</p></div>';
  }
  function bindReadings(box) {
    function open(key){var d=box.querySelector("#zw-reading-"+key);if(!d)return;var parent=d.parentElement.closest("details");while(parent){parent.open=true;parent=parent.parentElement.closest("details");}d.open=true;d.scrollIntoView({block:"start",behavior:"smooth"});}
    box.querySelector(".aq-zw-chart").addEventListener("click",function(e){var g=e.target.closest("[data-zw-reading]");if(g)open(g.dataset.zwReading);});
    box.querySelector(".aq-zw-chart").addEventListener("keydown",function(e){var g=e.target.closest("[data-zw-reading]");if(g&&(e.key==="Enter"||e.key===" ")){e.preventDefault();open(g.dataset.zwReading);}});
    box.querySelectorAll(".zw-close").forEach(function(b){b.addEventListener("click",function(){var d=b.closest("details");d.open=false;d.querySelector("summary").focus({preventScroll:true});d.scrollIntoView({block:"nearest",behavior:"smooth"});});});
  }
  function starsOf(pl) { return pl.major; }
  function palText(c, pl, key) {
    var pn = PAL[pl.name], src = pl, borrowed = false, segs = [];
    if (!pl.major.length) { src = c.palaces[(pl.branch + 6) % 12]; borrowed = true; }
    var idx = { "夫妻": 4, "官禄": 3, "财帛": 5 }[pl.name];
    function plain(h) { return String(h).replace(/<[^>]+>/g, " ").length; }
    function add(pri, html, must) { if (html) segs.push({ p: pri, h: html, m: !!must }); }
    add(1, p(wx(W.pal, pl.name) || pn[1] + "."), true);
    if (borrowed) {
      add(2, p(wx(W.empty, pl.name) || "البيت بلا نجمة رئيسية، فيُقرأ من البيت المقابل له."), true);
      add(2, p("ويُقرأ هنا من البيت المقابل: <b>" + palName(src) + "</b> — " + PAL[src.name][1] + "."));
    }
    src.major.forEach(function (s) {
      var d = ST[s.id], line = wx(W.star, s.id + "|" + pl.name);
      if (!line) { if (pl.name === "命宫") line = d[2]; else if (idx) line = d[idx]; else line = "هنا تظهر طاقة «" + d[0] + "» (" + d[1] + ")"; }
      var br = wx(W.br, s.br);
      add(1, '<p class="sj-p"><b>' + d[0] + " " + esc(s.id) + "</b>" + brOf(s) + (s.hua ? " · تحول " + HUA_T[s.hua][0] : "") + ": " + line + (br ? " " + br : "") + "</p>", true);
      if (s.hua) add(5, p("<b>تحول " + HUA_T[s.hua][0] + " في هذا البيت:</b> " + (wx(W.hua, s.hua) || "")));
    });
    if (src.major.length === 2) {
      var a = src.major[0].id, b2 = src.major[1].id;
      var pt = wx(W.pair, a + "+" + b2) || wx(W.pair, b2 + "+" + a);
      if (pt) add(3, p("<b>النجمتان معًا:</b> " + pt));
    }
    var mi = pl.minor.filter(function (s) { return MN[s.id]; });
    if (mi.length) {
      add(4, p("<b>نجوم مساعدة:</b> " + mi.map(function (s) { return MN[s.id][0] + " (" + MN[s.id][1] + ")" + (s.hua ? " · تحول " + HUA_T[s.hua][0] : "") }).join("، ") + "."));
      mi.forEach(function (s) { var mt = wx(W.minor, s.id); if (mt) add(7, p("<b>" + MN[s.id][0] + ":</b> " + mt)); });
    }
    var at = wx(W.act, pl.name);
    if (at) add(6, p(at));
    if (!segs.length) return "";
    var total = 0, out = "";
    segs.slice().sort(function (a, b) { return a.p - b.p; }).forEach(function (g) {
      var l = plain(g.h);
      if (g.m || total + l <= 1450) { out += g.h; total += l; }
    });
    return details(keyOf(pl),labelOf(pl)+" · "+branchOf(pl),out);
  }
  function render(c, box, name, now) {
    W = window.AQ_ZW || W;
    var ming = c.palaces[c.ming], body = c.palaces[c.shen];
    var out = (!c.hasTime ? '<p class="zw-warning" role="status">'+unknown(c)+'</p>' : "") + (name ? '<h3 class="sj-name">' + esc(name) + '</h3>' : "") + board(c);
    var L = c.lunar;
    out += '<div class="sj-plain">';
    out += sec("summary","خريطتك بإيجاز", p("ميلادك بالتقويم القمري الصيني: يوم <b>" + L.day + "</b> من الشهر <b>" + (L.leap ? "الكبيس " : "") + L.month + "</b> سنة <b>" + L.year + "</b>، وهي سنة " + Z.STEMS.charAt(c.yearStem) + Z.BRANCHES.charAt(c.yearBranch) + " (" + ANIMAL[c.yearBranch] + ").") +
      p("بيت نفسك في فرع <b>" + Z.BRANCHES.charAt(c.ming) + "</b>، ودورة عنصرك <b>" + ELN[c.bureau.el] + " " + c.bureau.n + "</b>، ونجمة زي وي عندك في بيت «<b>" + palName(c.palaces[c.ziwei]) + "</b>». " + (c.hasTime ? "" : unknown(c))) +
      p("بيت الجسد (مكان ثقلك العملي في الحياة) في <b>" + palName(body) + "</b>.") +
      p("وإذا أردت جملة واحدة تلخص خريطتك: ما يواجه به الناس فيك هو " + (ming.major.length ? "طبع «" + ST[ming.major[0].id][0] + "»" : "طبع البيت المقابل لبيت نفسك") + "، وثقل عملك اليومي يقع في " + PAL[body.name][1] + ".") +
      (function () {
        var ji = c.hua.filter(function (h) { return h.type === "忌"; })[0] || {}, lu = c.hua.filter(function (h) { return h.type === "禄"; })[0] || {};
        var jp = ji.branch == null ? null : c.palaces[ji.branch], lp = lu.branch == null ? null : c.palaces[lu.branch];
        return p("نجمة زي وي نفسها تحل في بيت «" + palName(c.palaces[c.ziwei]) + "»، وهذا يفسر أين تريد أن تكون لك الكلمة الأولى: " + PAL[c.palaces[c.ziwei].name][1] + ". راقب هذا المجال، فهو المكان الذي تطلب فيه الاعتراف أكثر من غيره.") +
        p("أطول درس في خريطتك يقع في " + (jp ? "بيت «" + palName(jp) + "»" : "أحد بيوتك") + "، لأن تحول التعلق يحل فيه: ما تتعلق به هناك يأخذ منك وقتًا أكثر من أي شيء آخر. وأسهل باب يُفتح لك هو " + (lp ? "بيت «" + palName(lp) + "»" : "حيث تحل الوفرة") + ". اعرف الاثنين، فهما يشرحان كثيرًا من إيقاع حياتك.");
      })() + (c.late ? p("وُلدت بعد الساعة 23:00، وهي ساعة «زي» التي يحسب لها اليوم التالي في هذه الطريقة.") : ""));
    out += palText(c, ming, false);
    out += sec("houses","البيوت الاثنا عشر", c.palaces.slice().sort(function (a, b) { return Z.PALACES.indexOf(a.name) - Z.PALACES.indexOf(b.name); }).filter(function (x) { return x.name !== "命宫"; }).map(function (x) { return palText(c, x, false); }).join(""));
    out += sec("transformations","التحولات الأربعة", p("تتحدد من جذع سنة ميلادك، وتبين أين تسهل أمورك وأين تحتاج تعلمًا:") + c.hua.map(function (h) {
      var pl = h.branch == null ? null : c.palaces[h.branch];
      return p("<b>" + HUA_T[h.type][0] + " (" + h.type + ")</b>: " + (MN[h.star] ? MN[h.star][0] : ST[h.star][0]) + (pl ? " في بيت " + palName(pl) : "") + ". " + HUA_T[h.type][1] + ".") + (wx(W.huaUse, h.type) ? p(wx(W.huaUse, h.type)) : "");
    }).join(""));
    var by = c.lunar.year, cur = Z.toLunar(now.getFullYear(), now.getMonth() + 1, now.getDate()), age = cur ? cur.year - by + 1 : null;
    out += sec("decades","دورات عمرك", p("كل دورة عشر سنوات وتنتقل بين بيوتك" + (age ? ". عمرك الآن بالحساب الصيني <b>" + age + "</b>." : ".")) +
      c.palaces.filter(function (x) { return x.decade; }).sort(function (a, b) { return a.decade[0] - b.decade[0]; }).slice(0, 10).map(function (x) {
        var isNow = age && age >= x.decade[0] && age <= x.decade[1];
        var dec = isNow ? wx(W.dec, x.name) : null;
        return p((isNow ? "<b>◄ الآن: " : "<b>") + "من " + x.decade[0] + " إلى " + x.decade[1] + "</b>: بيت " + palName(x) + " (" + PAL[x.name][1] + ")" + (x.major.length ? " بنجوم " + x.major.map(function (s) { return ST[s.id][0]; }).join(" و") : "") + ".") + (dec ? p("<b>دورتك الحالية:</b> " + dec) : "");
      }).join(""));
    var fy = Z.flowYear(c, now.getFullYear(), now.getMonth() + 1, now.getDate());
    if (fy) {
      var fp = c.palaces[fy.branch];
      out += sec("year","سنتك الحالية", p("السنة القمرية الجارية <b>" + fy.lunarYear + "</b> (" + Z.STEMS.charAt(fy.stem) + Z.BRANCHES.charAt(fy.branch) + "، " + ANIMAL[fy.branch] + "). تتجه الأنظار فيها إلى بيت <b>" + palName(fp) + "</b> (" + PAL[fp.name][1] + ").") +
        fy.hua.map(function (h) { var pl = h.branch == null ? null : c.palaces[h.branch]; return p("<b>" + HUA_T[h.type][0] + "</b> هذه السنة: " + (MN[h.star] ? MN[h.star][0] : ST[h.star][0]) + (pl ? " عندك في بيت " + palName(pl) : "") + "."); }).join("") +
        (wx(W.year, fp.name) ? p("<b>طابع السنة:</b> " + wx(W.year, fp.name)) : "") +
        p("اقرأ هذه السنة كتغيير في التركيز لا كحكم على النتيجة. البيت الذي تتجه إليه الأنظار هو ما ستحتاج أن تعطيه وقتًا وانتباهًا، وما تعطيه سيعطيك. وما تتجاهله هذا العام لا يختفي، ينتظر دورة أخرى.") +
        p("عمليًا: ضع هذه السنة هدفًا واحدًا يخص بيت «" + palName(fp) + "»، وهدفًا آخر لا علاقة له به، حتى لا تصير حياتك كلها في مكان واحد. وراجع بعد ستة أشهر: ما الذي تغير فعلًا؟ الجواب يقول لك هل تحركت مع السنة أم انتظرتها."));
    }
    out += sec("calculation","كيف حُسبت؟", p("الحساب فعلي من تقويم صيني قمري كامل لسنوات 1900 إلى 2100، فتاريخ ميلادك يتحول إلى يوم وشهر وسنة قمرية، وساعة ميلادك إلى واحد من اثني عشر فرعًا. من الشهر والساعة يتحدد بيت النفس، ومن جذع السنة وبيت النفس تتحدد دورة العنصر، ومنها موضع نجمة زي وي، وبقية النجوم تُوزّع حولها."));
    out += '</div>'; box.innerHTML = '<style>#zw-result .zw-reading{background:#fff;border:1px solid #d9c5a0;border-radius:15px;margin:14px 0;padding:0;scroll-margin-top:145px;box-shadow:0 3px 12px #9b7b4210;overflow:hidden}#zw-result .zw-reading>summary{cursor:pointer;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:16px 14px;font-weight:700;color:#392b2c;list-style:none}#zw-result .zw-reading>summary::-webkit-details-marker{display:none}#zw-result .zw-show{font-size:12px;white-space:nowrap;color:#8b6732;border:1px solid #d6bb7d;border-radius:8px;padding:6px 9px;font-weight:600}#zw-result .zw-reading[open]>summary .zw-show span{display:inline-block;transform:rotate(180deg)}#zw-result .zw-reading-body{padding:0 14px 16px}#zw-result .zw-close{display:block;margin:14px auto 0;padding:8px 16px;border:1px solid #c8ad76;border-radius:8px;background:white;color:#67223c;font:inherit;cursor:pointer}#zw-result .aq-zw-chart [role=button]:focus-visible{outline:3px solid #67223c;outline-offset:2px}#zw-result .zw-warning{border:1px solid #c8ad76;border-radius:10px;background:#fff8e9;padding:12px;color:#67223c}</style>' +out; bindReadings(box);
  }
  function init() {
    var f = $("#zw-form"); if (!f) return;
    var out = $("#zw-result"), err = $("#zw-err"), nt = $("#zw-notime"), tm = $("#zw-time");
    if (nt && tm) nt.addEventListener("change", function () { tm.disabled = nt.checked; });
    f.addEventListener("submit", function (e) {
      e.preventDefault(); err.hidden = true;
      try {
        var d = ($("#zw-date").value || "").split("-").map(Number);
        if (d.length !== 3 || !d[0]) throw new Error("اكتب تاريخ الميلاد.");
        if (d[0] < 1901 || d[0] > 2099) throw new Error("التاريخ المتاح من 1901 إلى 2099.");
        var g = $("#zw-gender").value; if (!g) throw new Error("اختر الجنس، فاتجاه دورات العمر يتبعه.");
        var h = null; if (!(nt && nt.checked) && tm.value) h = Number(tm.value.split(":")[0]);
        var c = Z.compute({ year: d[0], month: d[1], day: d[2], hour: h, female: g === "female" });
        if (!c) throw new Error("تعذر تحويل التاريخ.");
        
        render(c, out, ($("#zw-name").value || "").trim(), new Date()); out.hidden = false; out.scrollIntoView({ behavior: "smooth", block: "start" });
      } catch (x) { err.textContent = x.message || "تعذر الحساب."; err.hidden = false; }
    });
  }
  if (typeof window !== "undefined") window.AqZiweiUI = { render: render, palText: palText };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
