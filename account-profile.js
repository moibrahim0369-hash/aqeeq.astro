/**
 * ============================================================================
 * AQEEQ ASTRO — PERSONAL ACCOUNT ("YOU" EXPERIENCE) & PROFILE COMPLETION
 * ============================================================================
 * يدير تجربة الحساب الشخصي بعد تسجيل الدخول (بالبريد أو Google OAuth):
 *   1. بطاقة الهوية الشخصية والفلكية (Profile Summary Card) مع صورة الحساب أو الأحرف الأولى
 *   2. استكمال الملف الشخصي الموجّه بعد الدخول عبر Google (Guided Profile Onboarding)
 *   3. الاسم الأول، اسم العائلة، والاسم المفضّل للعرض (Preferred Display Name)
 *   4. تاريخ الميلاد، وقت الميلاد (مع خيار "لا أعرف وقت ميلادي بدقة")، ومدينة/دولة الميلاد
 *   5. صورة شخصية اختيارية قابلة للتخطي مع معاينة فورية
 *   6. مزامنة فورية مع حاسبات خريطة الميلاد، مسار الحياة، ومصفوفة القدر
 */
(function () {
  window.AQ_AUTO_WELCOME=false;
  var AVATAR_BUCKET = 'avatars';
  var PROFILE_COLS = 'id, first_name, last_name, birth_date, birth_time, birth_time_unknown, birth_city, birth_country, avatar_path, profile_completed_at';
  var DISMISS_KEY = 'aqeeq_profile_prompt_dismissed_v1';
  var LOCAL_CACHE_KEY = 'aqeeq_profile_cache_v1';
  var PREF_NAME_KEY = 'aqeeq_preferred_name_v1';
  var currentUser = null;
  var currentProfile = null;
  var selectedAvatarFile = null;
  var isEditingProfile = false;
  var profileSavePending = false;
  var railsPromise=null;
  var journey = null, journeyPromise = null, profileLoadGeneration = 0, loadedOwner = null, loadingOwner = null;
  var verifiedPlace = null, openingJourney = false;
  var JOURNEY_DISMISS_PREFIX = 'aqeeq_profile_journey_v2_seen:';
  var ownCache = null;
  var accountToolsPromise=import('/assets/js/account-tools.js?v=sha256-a7d9191986655624').catch(function(){return null;});
  function syncAccountTools(){accountToolsPromise.then(function(){var u=currentUser; if(u){window.AqAccountTools?.authSession(u.id);window.AqAccountTools?.update(ownCache,u.id);}else window.AqAccountTools?.authSession(null);});}
  var PROFILE_CACHE_OWNER = "aqeeq_profile_cache_owner_v2";
  // The signed-in account is the authoritative birth-data source, never a calculator or an unsaved edit.
  window.AqeeqProfileSnapshot = function () {
    if (currentUser || window.AqSession?.user) return currentUser && (!window.AqSession?.known || window.AqSession.user?.id===currentUser.id) && currentProfile?.birth_date && ownCache ? { ...ownCache } : null;
    return undefined;
  };
  function hasDate(p) { return !!(p && p.birth_date); }
  function displayName(p,u) {
    var meta = u && u.user_metadata || {};
    return (meta.preferred_name || [p && p.first_name,p && p.last_name].filter(Boolean).join(' ') || meta.full_name || meta.name || '').trim();
  }
  function seenKey(u) { return JOURNEY_DISMISS_PREFIX + u.id; }
  function markSeen(u) { if (!u) return; try { localStorage.setItem(seenKey(u),'1'); } catch (_) {} }
  function hasSeen(u) { try { return localStorage.getItem(seenKey(u)) === '1'; } catch (_) { return false; } }
  function goDashboard() {
    if (location.pathname === '/' || location.pathname === '/index.html') location.hash = '#for-you';
    else location.assign('/#for-you');
  }
  function restoreOwnedCache() {
    if(!currentUser)return;
    try{if(ownCache&&currentProfile?.birth_date)localStorage.setItem(LOCAL_CACHE_KEY,JSON.stringify(ownCache));else localStorage.removeItem(LOCAL_CACHE_KEY);}catch(_){}
  }
  function securePersonalChart() {
    const context=window.AqeeqChartContext;
    if(!context||context.__aqProfileOwnerGuard||typeof context.getMine!=='function')return;
    const original=context.getMine, originalPrefill=context.getOrPrefill;
    context.getMine=function(){
      if(currentUser||window.AqSession?.user){
        if(!ownCache?.date||!verifiedPlace||ownCache.noTime)return null;
        restoreOwnedCache();
      }
      return original.apply(this,arguments);
    };
    context.getOrPrefill=function(){if(window.AqSession&&!window.AqSession.known)return null;if(currentUser||window.AqSession?.user)return context.getMine();return originalPrefill?.apply(this,arguments);};
    context.__aqProfileOwnerGuard=true;
  }
  function refreshJourneyDashboard() { if (journey && currentUser) { restoreOwnedCache();securePersonalChart();journey.renderDashboard(currentProfile,currentUser); } }
  function getJourney() {
    if(!railsPromise&&document.getElementById('for-you')&&new URLSearchParams(location.search).get('aq_design_preview')==='1')railsPromise=import('/assets/js/account-reading-rails.js?v=sha256-f6789069a49e306d').catch(function(){});
    if (!journeyPromise) journeyPromise = import('/assets/js/account-journey-v2.js?v=sha256-b2cee59a738e9f71').then(function(m){
      journey=m.createJourney({getUser:function(){return currentUser},getProfile:function(){return currentProfile},displayName:displayName,
        hasVerifiedPlace:function(){return !!verifiedPlace},onEdit:function(){openProfileJourney(true)},
        onSkip:function(edit){markSeen(currentUser);isEditingProfile=false;updateViewMode();if(!edit)goDashboard();},
        openTool:function(tool,url){openPersonalTool(tool,url)}});
      return journey;
    }).catch(function(e){journeyPromise=null;throw e;});
    return journeyPromise;
  }
  async function openProfileJourney(edit) {
    if(!currentUser||openingJourney||profileSavePending)return;
    var u=currentUser, form=$('profile-completion-form');if(!form)return;openingJourney=true;
    try {
      var j=await getJourney();if(!currentUser||currentUser.id!==u.id)return;
      isEditingProfile=!!edit; fillProfileForm(currentProfile,u);syncDateControlsFromValue();
      j.open(form,!!edit);
    } catch(e) { if(currentUser&&currentUser.id===u.id){location.hash='#account';var wrap=$('profile-form-wrapper');if(wrap)wrap.hidden=false;showProfileMsg('تعذر فتح شاشة الترحيب. يمكنك تعديل بياناتك هنا.');} }
    finally{openingJourney=false;}
  }
  function openPersonalTool(tool,url) {
    // Explicit personal launch: scope the pending request to this user and exact tool.
    if(currentUser)try{sessionStorage.setItem('aqeeq-profile-open-tool-v2',JSON.stringify({owner:currentUser.id,tool:tool}));}catch(_){}
    location.assign(url);
  }
  function clearProfileCache() {
    try { localStorage.removeItem(LOCAL_CACHE_KEY);localStorage.removeItem('aqeeq_precalc_v1');localStorage.removeItem(PROFILE_CACHE_OWNER); } catch (_) {}
    ownCache=null;verifiedPlace=null;syncAccountTools();
  }
  function syncDateControlsFromValue() {
    var date=$('profile-birth-date'),u=$('profile-date-unknown');if(!date||!u)return;
    var v=date.value.split('-');['day','month','year'].forEach(function(k,i){var e=$('aqpj-date-'+k);if(e){var n=v[2-i];e.value=n?String(Number(n)):'';e.disabled=u.checked;}});
  }
  function enhanceDateControls() {
    var date=$('profile-birth-date');if(!date||$('aqpj-date-day'))return;
    var f=date.closest('.field'),grid=document.createElement('div');grid.className='aqpj-dategrid';
    var labels=['اليوم','الشهر','السنة'],months=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
    ['day','month','year'].forEach(function(k,i){var e=document.createElement('select');e.id='aqpj-date-'+k;e.setAttribute('aria-label',labels[i]);e.add(new Option(labels[i],''));var max=i===0?31:i===1?12:new Date().getFullYear(),min=i===2?1900:1;for(var n=i===2?max:min;i===2?n>=min:n<=max;i===2?n--:n++)e.add(new Option(i===1?months[n-1]:String(n),String(n)));grid.appendChild(e);});
    date.hidden=true;date.required=false;date.__aqds=true;date.before(grid);
    var label=document.createElement('label');label.className='aqpj-check';label.innerHTML='<input id="profile-date-unknown" type="checkbox"> لا أعرف تاريخ ميلادي';grid.after(label);
    var unknown=$('profile-date-unknown');
    grid.addEventListener('change',function(){var d=+$('aqpj-date-day').value,m=+$('aqpj-date-month').value,y=+$('aqpj-date-year').value;
      var t=new Date(Date.UTC(y,m-1,d));date.value=d&&m&&y&&t.getUTCFullYear()===y&&t.getUTCMonth()===m-1&&t.getUTCDate()===d&&t.getTime()<=Date.now()?String(y)+'-'+String(m).padStart(2,'0')+'-'+String(d).padStart(2,'0'):'';
      date.dispatchEvent(new Event('input',{bubbles:true}));showProfileMsg('');});
    date.addEventListener('change',syncDateControlsFromValue);
    unknown.addEventListener('change',function(){if(unknown.checked)date.value='';syncDateControlsFromValue();showProfileMsg('');});
    syncDateControlsFromValue();
  }


  function $(id) { return document.getElementById(id); }

  // أعمدة القاعدة: avatar_path و profile_completed_at. نضيف أسماء مشتقة يستعملها باقي الكود.
  function normalizeProfile(row) {
    if (!row) return row;
    row.avatar_url = row.avatar_path || null;
    row.profile_completed = Boolean(row.profile_completed_at);
    return row;
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function getInitials(first, last, pref, email) {
    var source = (pref || [first, last].filter(Boolean).join(' ') || email || 'ع').trim();
    var parts = source.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
      return (parts[0].charAt(0) + ' ' + parts[1].charAt(0)).toUpperCase();
    }
    return source.slice(0, 2).toUpperCase();
  }

  // Keep an in-progress natal record intact across session/profile refreshes.
  var natalEdited = false;
  document.addEventListener('input', markNatalEdited, true);
  document.addEventListener('change', markNatalEdited, true);
  function markNatalEdited(e) {
    if (e.isTrusted && e.target && e.target.closest && e.target.closest('#cform')) natalEdited = true;
  }

  function syncWithPlatformCache(profile, prefName) {
    if (!profile || !profile.birth_date) { clearProfileCache(); refreshJourneyDashboard(); return; }
    var fullName = (prefName || [profile.first_name, profile.last_name].filter(Boolean).join(' ')).trim();
    var cachePayload = {
      name: fullName,
      firstName: profile.first_name || '',
      lastName: profile.last_name || '',
      preferredName: prefName || '',
      date: profile.birth_date,
      time: profile.birth_time && !profile.birth_time_unknown ? String(profile.birth_time).slice(0, 5) : '',
      noTime: Boolean(profile.birth_time_unknown || !profile.birth_time),
      city: verifiedPlace ? verifiedPlace.alias : '',
      birthCity: profile.birth_city || '',
      country: profile.birth_country || ''
    };
    try {
      ownCache=cachePayload; localStorage.setItem(LOCAL_CACHE_KEY, JSON.stringify(cachePayload));
      if(currentUser)localStorage.setItem(PROFILE_CACHE_OWNER,currentUser.id);
      if (prefName !== undefined) {
        localStorage.setItem(PREF_NAME_KEY, prefName);
      }
    } catch (_) {}

    // All calculator forms are now populated by the owner-scoped account-tools module.
    // Do not repeat the old partial write here: it could overwrite a fresh chart or a manually edited field.
    if (window.AqeeqPlatform && typeof window.AqeeqPlatform.syncProfileToPlatform === 'function') {
      window.AqeeqPlatform.syncProfileToPlatform();
    }
    restoreOwnedCache();securePersonalChart();refreshJourneyDashboard();syncAccountTools();
  }
  async function resolveProfilePlace(profile,user) {
    verifiedPlace=null;if(!profile?.birth_city||!profile?.birth_country||!user)return;
    try{
      // The global atlas may load after the account module; wait briefly without blocking the form.
      for(var i=0;i<60&&!window.AqBirthAtlas?.load;i++)await new Promise(r=>setTimeout(r,100));
      const atlas=window.AqBirthAtlas;if(!atlas?.load){forgetIncompleteToolPlace(user);return;}
      const d=await atlas.load(),norm=atlas.norm,cs=d.countries.filter(x=>x.terms.includes(norm(profile.birth_country)));
      if(cs.length!==1){forgetIncompleteToolPlace(user);return;}
      const found=d.cities.filter(x=>x.country.code===cs[0].code&&x.terms.includes(norm(profile.birth_city)));
      if(found.length!==1){forgetIncompleteToolPlace(user);return;} // Ambiguous saved names are never guessed.
      if(!currentUser||currentUser.id!==user.id||currentProfile!==profile)return;
      const place=found[0],alias=place.name+' — '+place.country.name,C=window.__aqCITIES?.();
      if(Array.isArray(C)&&!C.some(c=>c.__aqProfileAlias===place.id))C.push({n:alias,g:place.country.name,lat:place.lat,lon:place.lon,tz:place.zone,__aqGeoNameId:place.id,__aqProfileAlias:place.id});
      verifiedPlace={place,alias};
      syncWithPlatformCache(profile,displayName(profile,user));applyPersonalTool();
      document.dispatchEvent(new CustomEvent('aqeeq:profile-ready',{detail:{userId:user.id}}));
    }catch(_){if(currentProfile===profile)forgetIncompleteToolPlace(user);}
  }
  function forgetIncompleteToolPlace(user) {
    if(!currentUser||currentUser.id!==user.id)return;
    try{const p=JSON.parse(sessionStorage.getItem('aqeeq-profile-open-tool-v2')||'null');if(p?.owner===user.id){const id=p.tool==='natal'?'f-city':p.tool==='genes'?'gk-f-city':null;if(id)window.AqBirthAtlas?.clearSaved?.(id);sessionStorage.removeItem('aqeeq-profile-open-tool-v2');}}catch(_){}
  }
  function applyPersonalTool() {
    if(!currentUser||new URLSearchParams(location.search).has('saved_chart'))return;
    let pending=null;try{pending=JSON.parse(sessionStorage.getItem('aqeeq-profile-open-tool-v2')||'null')}catch(_){}
    const paths={'/natal-chart/':'natal','/life-path/':'life','/destiny-matrix/':'matrix','/gene-keys/':'genes'};
    const tool=paths[location.pathname];if(!tool)return;
    const requested=pending&&pending.owner===currentUser.id&&pending.tool===tool;
    if(!currentProfile?.birth_date){if(requested)try{sessionStorage.removeItem('aqeeq-profile-open-tool-v2')}catch(_){}return;}
    const formIds={natal:['f-name','f-date','f-time','f-unknown','f-city'],life:['lp-name','lp-date'],matrix:['m-name','m-date'],genes:['gk-f-name','gk-f-date','gk-f-time','gk-f-unknown','gk-f-city']};
    const ids=formIds[tool];if(!ids||!$(ids[1]))return;
    const set=(id,value)=>{var e=$(id);if(!e||!value||(!requested&&e.value))return;e.value=value;e.dispatchEvent(new Event('change',{bubbles:true}));};
    set(ids[0],displayName(currentProfile,currentUser));set(ids[1],currentProfile.birth_date);
    if(ids[2]&&requested){var time=$(ids[2]),unknown=$(ids[3]);if(time){time.value=currentProfile.birth_time&&!currentProfile.birth_time_unknown?String(currentProfile.birth_time).slice(0,5):'';time.dispatchEvent(new Event('change',{bubbles:true}));}if(unknown){unknown.checked=!currentProfile.birth_time||currentProfile.birth_time_unknown;unknown.dispatchEvent(new Event('change',{bubbles:true}));}}
    let placeOK=!ids[4];
    if(ids[4]&&verifiedPlace&&window.AqBirthAtlas?.selectSaved)placeOK=window.AqBirthAtlas.selectSaved(ids[4],verifiedPlace.place,requested);
    else if(ids[4]&&requested&&!currentProfile.birth_city&&window.AqBirthAtlas?.clearSaved)placeOK=window.AqBirthAtlas.clearSaved(ids[4]);
    if(requested&&placeOK){try{sessionStorage.removeItem('aqeeq-profile-open-tool-v2')}catch(_){}}
  }
  function retryPersonalTool(user) {
    // Gene Keys creates its city selector lazily. Retry only while the same
    // account owns an explicit shortcut, and never after manual input.
    for(const delay of [350,1000,2500,5000,8500,12000])setTimeout(function(){if(currentUser?.id===user.id&&sessionStorage.getItem('aqeeq-profile-open-tool-v2'))applyPersonalTool();},delay);
  }

  function fillCountries() {
    var sel = $('profile-birth-country');
    var geo = window.AQEEQ_GEO || [];
    if (!sel || sel.options.length > 1) return;
    geo.forEach(function (c) {
      var o = document.createElement('option');
      o.value = c.name; o.textContent = c.name;
      sel.appendChild(o);
    });
  }

  function fillRegions(country, selected) {
    var sel = $('profile-birth-city');
    if (!sel) return;
    var geo = window.AQEEQ_GEO || [];
    var hit = geo.filter(function (c) { return c.name === country; })[0];
    sel.innerHTML = '';
    var first = document.createElement('option');
    first.value = ''; first.textContent = hit ? 'اختر المحافظة / الولاية' : 'اختر الدولة أولًا';
    sel.appendChild(first);
    if (hit) {
      var list = hit.regions.slice();
      // قيمة محفوظة سابقًا خارج القائمة تبقى متاحة حتى لا تضيع
      if (selected && list.indexOf(selected) === -1) list.unshift(selected);
      list.forEach(function (r) {
        var o = document.createElement('option');
        o.value = r; o.textContent = r;
        sel.appendChild(o);
      });
    }
    sel.disabled = !hit;
    sel.value = selected || '';
  }

  function setPlaceValues(city, country) {
    var cs = $('profile-birth-country');
    if (!cs) return;
    window.AqBirthAtlas?.resetSaved?.('profile-birth-city');
    if (country && !Array.prototype.some.call(cs.options, function (o) { return o.value === country; })) {
      var o = document.createElement('option');
      o.value = country; o.textContent = country;
      cs.appendChild(o);
    }
    cs.value = country || '';
    fillRegions(country || '', city || '');
  }

  function dismissProfilePrompt() {
    markSeen(currentUser);
    try { sessionStorage.setItem(DISMISS_KEY, '1'); } catch (_) {}
    location.hash = '#home';
  }

  function ensureProfileElements() {
    var userCard = $('acct-user');
    if (!userCard || $('account-profile-completion')) return;

    var section = document.createElement('section');
    section.id = 'account-profile-completion';
    section.className = 'profile-completion';
    section.hidden = true;
    section.innerHTML =
      /* 1. بطاقة الهوية الشخصية والفلكية (تظهر عند اكتمال الملف الشخصي) */
      '<div id="profile-summary-card" class="profile-summary-card" hidden>' +
        '<div class="profile-summary-top">' +
          '<div class="profile-summary-identity">' +
            '<div class="profile-avatar-circle" id="profile-summary-avatar">ع</div>' +
            '<div class="profile-summary-Titles">' +
              '<h3 id="profile-summary-name">عضو عقيق أسترو</h3>' +
              '<p id="profile-summary-email" dir="ltr"></p>' +
            '</div>' +
          '</div>' +
          '<button type="button" class="btn ghost sm" id="profile-edit-btn">' +
            '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>' +
            '<span>تعديل البيانات الشخصية</span>' +
          '</button>' +
        '</div>' +
        '<div class="profile-summary-grid">' +
          '<div class="profile-summary-item">' +
            '<span>تاريخ الميلاد</span>' +
            '<strong id="profile-summary-date">—</strong>' +
          '</div>' +
          '<div class="profile-summary-item">' +
            '<span>وقت الميلاد</span>' +
            '<strong id="profile-summary-time">—</strong>' +
          '</div>' +
          '<div class="profile-summary-item">' +
            '<span>مكان الميلاد</span>' +
            '<strong id="profile-summary-place">—</strong>' +
          '</div>' +
        '</div>' +
        '<div class="profile-quick-launch">' +
          '<span class="profile-quick-launch-label">انتقل مباشرة لقراءاتك الشخصية ببياناتك المحفوظة:</span>' +
          '<div class="profile-quick-links">' +
            '<a href="#chart" class="profile-quick-pill" data-quick-calc="chart">خريطة الميلاد</a>' +
            '<a href="#lifepath" class="profile-quick-pill" data-quick-calc="lifepath">مسار الحياة</a>' +
            '<a href="#matrix" class="profile-quick-pill" data-quick-calc="matrix">مصفوفة القدر</a>' +
          '</div>' +
        '</div>' +
      '</div>' +

      /* 2. نموذج استكمال أو تعديل البيانات الشخصية والفلكية */
      '<div id="profile-form-wrapper">' +
        '<div class="profile-onboarding-banner" id="profile-onboarding-banner">' +
          '<button type="button" id="profile-close-btn" class="profile-close-btn" aria-label="إغلاق وإكمال البيانات لاحقًا"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>' +
          '<h4>' +
            '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/></svg>' +
            '<span id="profile-banner-title">استكمال بياناتك الفلكية والشخصية</span>' +
          '</h4>' +
          '<p id="profile-banner-desc">لماذا نطلب بيانات ميلادك؟ يُستخدم <b>تاريخ الميلاد</b> لحساب برجك الشمسي ومسار حياتك ومصفوفة القدر، بينما يُستخدم <b>وقت ومكان الميلاد</b> لتحديد البرج الطالع والبيوت الاثني عشر في خريطة الميلاد (ويمكنك اختيار «لا أعرف وقت ميلادي بدقة» في أي وقت).</p>' +
        '</div>' +

        '<form id="profile-completion-form" class="cform" novalidate>' +
          '<div class="profile-photo-row">' +
            '<img id="profile-avatar-preview" class="profile-photo-preview" alt="صورة الملف الشخصي" hidden />' +
            '<div class="profile-avatar-circle" id="profile-avatar-fallback">ع</div>' +
            '<div class="profile-photo-actions">' +
              '<label for="profile-avatar-file" class="profile-photo-btn">' +
                '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>' +
                '<span>اختيار صورة شخصية (اختياري)</span>' +
              '</label>' +
              '<input id="profile-avatar-file" type="file" accept="image/*" hidden />' +
              '<span class="profile-photo-hint">يمكنك تخطي الصورة وسيتم عرض أحرف اسمك الأولى بأناقة</span>' +
            '</div>' +
          '</div>' +

          '<div class="profile-form-grid">' +
            '<div class="field">' +
              '<label for="profile-first-name">الاسم الأول (اختياري)</label>' +
              '<input id="profile-first-name" type="text" maxlength="80" autocomplete="given-name" placeholder="اسمك الأول" />' +
            '</div>' +
            '<div class="field">' +
              '<label for="profile-last-name">اسم العائلة (اختياري)</label>' +
              '<input id="profile-last-name" type="text" maxlength="80" autocomplete="family-name" placeholder="اسم العائلة" />' +
            '</div>' +
            '<div class="field field-full">' +
              '<label for="profile-preferred-name">الاسم الذي تحب أن نخاطبك به (اختياري)</label>' +
              '<input id="profile-preferred-name" type="text" maxlength="80" placeholder="كيف تحب أن نخاطبك داخل المنصة؟" />' +
            '</div>' +
            '<div class="field">' +
              '<label for="profile-birth-date">تاريخ الميلاد</label>' +
              '<input id="profile-birth-date" type="hidden" dir="ltr" />' +
            '</div>' +
            '<div class="field">' +
              '<label for="profile-birth-time">وقت الميلاد (للطالع والبيوت)</label>' +
              '<input id="profile-birth-time" type="hidden" dir="ltr" />' +
              '<label class="profile-checkbox-row" for="profile-time-unknown">' +
                '<input id="profile-time-unknown" type="checkbox" />' +
                '<span>لا أعرف وقت ميلادي بدقة</span>' +
              '</label>' +
            '</div>' +
            '<div class="field">' +
              '<label for="profile-birth-country">دولة الميلاد (اختياري)</label>' +
              '<select id="profile-birth-country"><option value="">اختر الدولة</option></select>' +
            '</div>' +
            '<div class="field">' +
              '<label for="profile-birth-city">دولة ومدينة الميلاد (اختياري)</label>' +
              '<select id="profile-birth-city" disabled><option value="">اختر الدولة أولًا</option></select>' +
            '</div>' +
          '</div>' +

          '<div class="profile-privacy-note">' +
            'تُستخدم البيانات المحفوظة لتعبئة أدواتك، ويمكنك تعديلها من حسابك.' +
          '</div>' +

          '<p id="profile-msg" class="ferr" role="alert" hidden></p>' +
          '<div style="display:flex; gap:10px; flex-wrap:wrap; margin-top:14px;">' +
            '<button id="profile-save" class="btn" type="submit" style="flex:1;">حفظ بياناتي والبدء</button>' +
            '<button id="profile-cancel-edit" class="btn ghost" type="button" hidden>إلغاء التعديل</button>' +
          '</div>' +
        '</form>' +
      '</div>';

    var actionsStack = userCard.querySelector('.acct-actions-stack');
    if (actionsStack) {
      userCard.insertBefore(section, actionsStack);
    } else {
      userCard.appendChild(section);
    }

    fillCountries();
    enhanceDateControls();
    enhanceTimeControls();
    // Optional account photo and display-name controls stay in an explicit editing area.
    var extras=document.createElement('details');extras.className='aqpj-profile-extra';extras.innerHTML='<summary>خيارات الاسم والصورة (اختياري)</summary>';
    var nativeForm=$('profile-completion-form'),photo=nativeForm.querySelector('.profile-photo-row'),pref=$('profile-preferred-name').closest('.field');
    nativeForm.querySelector('.profile-form-grid').after(extras);extras.append(photo,pref);
    $('profile-birth-country').addEventListener('change', function () { fillRegions(this.value, ''); });
    $('profile-close-btn').addEventListener('click', dismissProfilePrompt);
    $('profile-time-unknown').addEventListener('change', syncBirthTimeUnknownState);
    ($('profile-avatar-file') || $('profile-avatar')).addEventListener('change', onAvatarChanged);
    $('profile-completion-form').addEventListener('submit', onProfileSubmit);
    $('profile-edit-btn').addEventListener('click', function () {
      openProfileJourney(true);
    });
    $('profile-cancel-edit').addEventListener('click', function () {
      if(journey)journey.close();isEditingProfile=false;updateViewMode();
    });

    // أزرار الانتقال السريع للحاسبات مع التعبئة التلقائية
    section.querySelectorAll('[data-quick-calc]').forEach(function (link) {
      link.addEventListener('click', function () {
        if (currentProfile) {
          var pref = $('profile-preferred-name') ? $('profile-preferred-name').value.trim() : '';
          syncWithPlatformCache(currentProfile, pref);
        }
      });
    });
  }

  function showProfileMsg(text, ok) {
    var msg = $('profile-msg');
    if (!msg) return;
    if (!text) {
      msg.hidden = true;
      msg.textContent = '';
      msg.classList.remove('ok');
      return;
    }
    msg.hidden = false;
    msg.textContent = text;
    msg.classList.toggle('ok', Boolean(ok));
  }

  function setProfileLoading(loading) {
    var btn = $('profile-save');
    if (!btn) return;
    btn.disabled = loading;
    btn.textContent = loading ? 'جارٍ حفظ بياناتك الفلكية...' : 'حفظ بياناتي والبدء';
  }

  function syncTimeControlsFromValue() {
    var v=$('profile-birth-time'),u=$('profile-time-unknown');if(!v||!u)return;
    var m=/^(\d{1,2}):(\d{2})/.exec(v.value||'');var h=$('aqpj-time-hour'),mi=$('aqpj-time-minute'),ap=$('aqpj-time-ap');
    if(!h||!mi||!ap)return;h.value=m?String(+m[1]%12||12):'';mi.value=m?String(+m[2]):'';ap.value=m?(+m[1]>=12?'pm':'am'):'';[h,mi,ap].forEach(e=>e.disabled=u.checked);
  }
  function enhanceTimeControls() {
    var v=$('profile-birth-time');if(!v||$('aqpj-time-hour'))return;v.hidden=true;v.__aqds=true;
    var grid=document.createElement('div');grid.className='aqpj-dategrid aqpj-timegrid';
    ['hour','minute','ap'].forEach(function(k,i){var e=document.createElement('select');e.id='aqpj-time-'+k;e.setAttribute('aria-label',['الساعة','الدقيقة','صباحًا أو مساءً'][i]);e.add(new Option(['الساعة','الدقيقة','ص / م'][i],''));if(i===2){e.add(new Option('صباحًا','am'));e.add(new Option('مساءً','pm'));}else for(var n=i===0?1:0;n<=(i===0?12:59);n++)e.add(new Option(i===0?String(n):String(n).padStart(2,'0'),String(n)));grid.append(e)});
    v.before(grid);grid.addEventListener('change',function(){var h=+$('aqpj-time-hour').value,m=+$('aqpj-time-minute').value,ap=$('aqpj-time-ap').value;v.value=h&&ap?String(h%12+(ap==='pm'?12:0)).padStart(2,'0')+':'+String(m).padStart(2,'0'):'';showProfileMsg('');});v.addEventListener('change',syncTimeControlsFromValue);syncTimeControlsFromValue();
  }
  function syncBirthTimeUnknownState() {
    var unknown = $('profile-time-unknown');
    var birthTime = $('profile-birth-time');
    if (!unknown || !birthTime) return;
    if (unknown.checked) {
      birthTime.value = '';
      birthTime.disabled = true;
    } else {
      birthTime.disabled = false;
    }
    syncTimeControlsFromValue();
  }

  function setAvatarPreview(url, initialsText) {
    var img = $('profile-avatar-preview');
    var fallback = $('profile-avatar-fallback');
    var summaryAvatar = $('profile-summary-avatar');

    if (url) {
      if (img) {
        img.src = url;
        img.hidden = false;
      }
      if (fallback) fallback.hidden = true;
      if (summaryAvatar) {
        summaryAvatar.innerHTML = '<img src="' + escapeHtml(url) + '" alt="صورة الحساب" />';
      }
    } else {
      if (img) {
        img.removeAttribute('src');
        img.hidden = true;
      }
      if (fallback) {
        fallback.hidden = false;
        fallback.textContent = initialsText || 'ع';
      }
      if (summaryAvatar) {
        summaryAvatar.textContent = initialsText || 'ع';
      }
    }
  }

  function onAvatarChanged(e) {
    var file = e.target.files && e.target.files[0];
    selectedAvatarFile = null;
    if (!file) return;
    if (!file.type || file.type.indexOf('image/') !== 0) {
      showProfileMsg('اختار ملف صورة صالح (JPG أو PNG أو WebP).');
      e.target.value = '';
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      showProfileMsg('حجم الصورة كبير. الحد الأقصى ٥ ميجابايت.');
      e.target.value = '';
      return;
    }
    selectedAvatarFile = file;
    showProfileMsg('');
    setAvatarPreview(URL.createObjectURL(file));
  }

  function splitFullName(fullName) {
    var clean = (fullName || '').trim().replace(/\s+/g, ' ');
    if (!clean) return { firstName: '', lastName: '' };
    var parts = clean.split(' ');
    return {
      firstName: parts.shift() || '',
      lastName: parts.join(' ')
    };
  }

  function isProfileComplete(profile) {
    if (!profile) return false;
    var hasFirst = Boolean((profile.first_name || '').trim());
    var hasLast = Boolean((profile.last_name || '').trim());
    var hasBirthDate = Boolean(profile.birth_date);
    var hasCity = Boolean((profile.birth_city || '').trim());
    var hasCountry = Boolean((profile.birth_country || '').trim());
    var hasTimeChoice = Boolean(profile.birth_time_unknown) || Boolean(profile.birth_time);
    return Boolean(profile.profile_completed) && hasFirst && hasLast && hasBirthDate && hasCity && hasCountry && hasTimeChoice;
  }

  function updateViewMode() {
    var summaryCard=$('profile-summary-card'),formWrapper=$('profile-form-wrapper');
    if(!summaryCard||!formWrapper)return;
    summaryCard.hidden=false;formWrapper.hidden=true;
    var btn=$('profile-edit-btn');if(btn)btn.disabled=profileSavePending;
  }

  function fillProfileForm(profile, user) {
    ensureProfileElements();
    var meta = (user && user.user_metadata) || {};
    var split = splitFullName(meta.full_name || meta.name || '');
    var first = (profile && profile.first_name) || meta.first_name || split.firstName || '';
    var last = (profile && profile.last_name) || meta.last_name || split.lastName || '';
    var storedPref = '';
    try { storedPref = localStorage.getItem(PROFILE_CACHE_OWNER)===user?.id ? localStorage.getItem(PREF_NAME_KEY)||'' : ''; } catch (_) {}
    var pref = meta.preferred_name || storedPref || '';

    $('profile-first-name').value = first;
    $('profile-last-name').value = last;
    if ($('profile-preferred-name')) $('profile-preferred-name').value = pref;
    $('profile-birth-date').value = (profile && profile.birth_date) || '';
    if($('profile-date-unknown'))$('profile-date-unknown').checked=false;
    syncDateControlsFromValue();
    $('profile-birth-time').value = (profile && profile.birth_time ? String(profile.birth_time).slice(0, 5) : '');
    $('profile-time-unknown').checked = Boolean(profile && profile.birth_time_unknown);
    setPlaceValues(profile && profile.birth_city, profile && profile.birth_country);

    var initials = getInitials(first, last, pref, user && user.email);
    setAvatarPreview((profile && profile.avatar_url) || meta.avatar_url || meta.picture || '', initials);
    syncBirthTimeUnknownState();

    // تحديث بطاقة الملخص الشخصي
    var displayTitle = pref || [first, last].filter(Boolean).join(' ').trim() || (user && user.email) || 'عضو عقيق أسترو';
    if ($('profile-summary-name')) $('profile-summary-name').textContent = displayTitle;
    if ($('profile-summary-email')) $('profile-summary-email').textContent = (user && user.email) || '';
    if ($('profile-summary-date')) $('profile-summary-date').textContent = fmtBirthDate(profile && profile.birth_date);
    if ($('profile-summary-time')) {
      $('profile-summary-time').textContent = (profile && profile.birth_time_unknown)
        ? 'وقت غير محدد (خريطة شمسية)'
        : fmtBirthTime(profile && profile.birth_time);
    }
    if ($('profile-summary-place')) {
      var placeStr = [profile && profile.birth_city, profile && profile.birth_country].filter(Boolean).join('، ');
      $('profile-summary-place').textContent = placeStr || 'غير محدد';
    }

    syncWithPlatformCache(profile,pref);
  }

  /* تنسيق تاريخ ووقت الميلاد زي باقي الموقع: أرقام عربية وأسماء شهور عربية. */
  function fmtBirthDate(iso) {
    if (!iso) return 'غير محدد';
    var p = String(iso).slice(0, 10).split('-');
    if (p.length !== 3) return String(iso);
    try {
      var d = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2]));
      if (isNaN(d.getTime())) return String(iso);
      return d.toLocaleDateString('ar-EG', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
    } catch (e) { return String(iso); }
  }
  function fmtBirthTime(t) {
    if (!t) return 'غير محدد';
    var m = String(t).match(/^(\d{1,2}):(\d{2})/);
    if (!m) return String(t);
    try {
      var d = new Date(Date.UTC(2000, 0, 1, +m[1], +m[2]));
      return d.toLocaleTimeString('ar-EG', { hour: 'numeric', minute: '2-digit', timeZone: 'UTC' });
    } catch (e) { return m[1] + ':' + m[2]; }
  }

  function applyCompletionGate(profile) {
    var complete = isProfileComplete(profile);
    var actions = $('profile-summary-actions') || $('account-actions') || { hidden: false };
    actions.hidden = !complete;
    var buyBtn = $('acct-buy');
    var reportBtn = $('acct-generate-report');
    var userCard = $('acct-user');

    if (userCard) {
      userCard.setAttribute('data-profile-complete', complete ? 'true' : 'false');
    }
    if (buyBtn) {
      buyBtn.disabled = !complete;
      buyBtn.title = complete ? '' : 'أكمل بيانات ملفك الشخصي أولًا';
    }
    if (reportBtn && !complete) {
      reportBtn.disabled = true;
    }
    updateViewMode();
  }

  async function ensureInitialProfileRow(user) {
    var sb = window.aqeeqSupabase;
    var meta = user.user_metadata || {};
    var split = splitFullName(meta.full_name || meta.name || '');
    var payload = {
      id: user.id,
      first_name: meta.first_name || split.firstName || null,
      last_name: meta.last_name || split.lastName || null,
      avatar_path: meta.avatar_url || meta.picture || null
    };

    var res = await sb
      .from('profiles')
      .upsert(payload, { onConflict: 'id' })
      .select(PROFILE_COLS)
      .single();

    if (res.error) throw res.error;
    return normalizeProfile(res.data);
  }

  async function fetchOrCreateProfile(user) {
    var sb = window.aqeeqSupabase;
    var res = await sb
      .from('profiles')
      .select(PROFILE_COLS)
      .eq('id', user.id)
      .maybeSingle();

    if (res.error) throw res.error;
    if (res.data) return normalizeProfile(res.data);
    return ensureInitialProfileRow(user);
  }

  async function uploadAvatarIfNeeded(user) {
    if (!selectedAvatarFile) {
      return (currentProfile && currentProfile.avatar_url) || (user.user_metadata && (user.user_metadata.avatar_url || user.user_metadata.picture)) || null;
    }

    var sb = window.aqeeqSupabase;
    var file = selectedAvatarFile;
    if (file.size > 5 * 1024 * 1024) {
      throw new Error('Avatar file size exceeds 5MB limit');
    }
    var ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';
    var path = user.id + '/avatar-' + Date.now() + '.' + ext;
    var uploadRes = await sb.storage.from('avatars').upload(path, selectedAvatarFile, {
      cacheControl: '3600',
      upsert: true,
      contentType: selectedAvatarFile.type
    });

    if (uploadRes.error) throw uploadRes.error;
    var pub = sb.storage.from(AVATAR_BUCKET).getPublicUrl(path);
    return pub && pub.data ? pub.data.publicUrl : null;
  }

  async function onProfileSubmit(e) {
    e.preventDefault();
    if (!currentUser || !window.aqeeqSupabase || profileSavePending) return;
    showProfileMsg('');

    var firstName = $('profile-first-name').value.trim();
    var lastName = $('profile-last-name').value.trim();
    var preferredName = $('profile-preferred-name') ? $('profile-preferred-name').value.trim() : '';
    var birthDate = $('profile-birth-date').value;
    var birthTimeUnknown = $('profile-time-unknown').checked;
    var birthTime = birthTimeUnknown ? null : ($('profile-birth-time').value || null);
    var birthCity = $('profile-birth-city').value.trim();
    var birthCountry = $('profile-birth-country').value.trim();

    var dateUnknown=!!$('profile-date-unknown')?.checked;
    if(!birthDate&&!dateUnknown){
      showProfileMsg('اختر تاريخ ميلاد صحيحًا، أو حدد «لا أعرف تاريخ ميلادي»، أو تخطَّ هذه الخطوة.');return;
    }
    if(birthDate){var dt=new Date(birthDate+'T00:00:00Z');if(!/^\d{4}-\d{2}-\d{2}$/.test(birthDate)||!Number.isFinite(dt.getTime())||dt.toISOString().slice(0,10)!==birthDate||dt.getTime()>Date.now()){showProfileMsg('اختر تاريخ ميلاد صحيحًا.');return;}}
    if(!birthTime)birthTimeUnknown=true;
    if((birthCity&&!birthCountry)||(!birthCity&&birthCountry)){showProfileMsg('اختر مدينة ودولة من دليل الأماكن، أو اتركهما فارغتين.');return;}

    profileSavePending = true;
    var saveUser = currentUser;
    var persisted = false;
    setProfileLoading(true);
    try {
      var avatarUrl = await uploadAvatarIfNeeded(saveUser);
      var timeUnknown = birthTimeUnknown;
      var res = await window.aqeeqSupabase
        .from('profiles')
        .upsert({ id: saveUser.id, first_name: firstName || null, last_name: lastName || null, birth_date: birthDate || null, birth_time: birthTime, birth_time_unknown: timeUnknown, birth_city: birthCity || null, birth_country: birthCountry || null, avatar_path: avatarUrl, profile_completed_at: (firstName && lastName && birthDate && birthCity && birthCountry && (timeUnknown || birthTime)) ? new Date().toISOString() : (currentProfile?.profile_completed_at || null), updated_at: new Date().toISOString() }, { onConflict: 'id' })
        .select(PROFILE_COLS)
        .single();

      if (res.error) throw res.error;
      persisted = true;
      if (!currentUser || currentUser.id !== saveUser.id) return;

      // حفظ الاسم المفضّل في بيانات المستخدم المحلية وبيانات الجلسة
      try {
        localStorage.setItem(PREF_NAME_KEY, preferredName);
        if (window.aqeeqSupabase.auth && typeof window.aqeeqSupabase.auth.updateUser === 'function') {
          window.aqeeqSupabase.auth.updateUser({ data: { preferred_name: preferredName } }).then(function(r){if(!r.error&&currentUser?.id===saveUser.id&&r.data?.user){currentUser=r.data.user;syncWithPlatformCache(currentProfile,preferredName);}}).catch(function () {});
        }
      } catch (_) {}

      currentProfile = normalizeProfile(res.data);
      verifiedPlace=null;selectedAvatarFile = null;
      var wasEdit=isEditingProfile;isEditingProfile = false;markSeen(saveUser);
      fillProfileForm(currentProfile, currentUser);
      applyCompletionGate(currentProfile);
      showProfileMsg('تم حفظ ملفك الشخصي وتحديث هويتك الفلكية بنجاح.', true);
      document.dispatchEvent(new CustomEvent('aqeeq:profile-saved', { detail: { userId: saveUser.id } }));
      resolveProfilePlace(currentProfile,saveUser);
      if(journey&&journey.isOpen()){journey.close();refreshJourneyDashboard();if(!wasEdit)goDashboard();}
    } catch (err) {
      console.error('Profile completion save failed:', err);
      if (currentUser && currentUser.id === saveUser.id) {
        showProfileMsg(persisted ? 'تم حفظ البيانات في حسابك، لكن تعذر تحديث العرض. أعد تحميل الصفحة لعرضها.' : 'تعذر حفظ البيانات حاليًا. تحقق من اتصالك وحاول مرة أخرى.');
      }
      if (!persisted) document.dispatchEvent(new CustomEvent('aqeeq:profile-save-failed', { detail: { userId: saveUser.id } }));
    } finally {
      profileSavePending = false;
      setProfileLoading(false);
    }
  }

  async function handleUserSession(session) {
    ensureProfileElements();
    var section=$('account-profile-completion');if(!section)return;
    var user=session&&session.user||null;
    if(!user){profileLoadGeneration++;try{localStorage.removeItem(PREF_NAME_KEY)}catch(_){}var hadAccount=!!(currentUser||loadedOwner||ownCache);try{hadAccount=hadAccount||!!localStorage.getItem(PROFILE_CACHE_OWNER)}catch(_){}currentUser=null;currentProfile=null;loadedOwner=null;loadingOwner=null;selectedAvatarFile=null;if(hadAccount)clearProfileCache();section.hidden=true;if(journey)journey.reset();syncAccountTools();return;}
    if(currentUser&&currentUser.id!==user.id){profileLoadGeneration++;try{localStorage.removeItem(PREF_NAME_KEY)}catch(_){}currentProfile=null;loadedOwner=null;loadingOwner=null;clearProfileCache();if(journey)journey.reset();}
    currentUser=user;securePersonalChart();syncAccountTools();
    if(loadedOwner===user.id||loadingOwner===user.id)return;
    var generation=++profileLoadGeneration;loadingOwner=user.id;selectedAvatarFile=null;section.hidden=false;showProfileMsg('');
    try{
      var fetched=await fetchOrCreateProfile(user);
      if(generation!==profileLoadGeneration||!currentUser||currentUser.id!==user.id)return;
      currentProfile=fetched;loadedOwner=user.id;verifiedPlace=null;isEditingProfile=false;
      fillProfileForm(currentProfile,user);applyCompletionGate(currentProfile);applyPersonalTool();retryPersonalTool(user);
      var j=await getJourney();if(generation!==profileLoadGeneration||!currentUser||currentUser.id!==user.id)return;
      refreshJourneyDashboard();
      setTimeout(function(){if(currentUser?.id===user.id)refreshJourneyDashboard()},1000);
      resolveProfilePlace(currentProfile,user);
      // One optional invitation, only after authentication; existing profiles with any saved date never see it.
      if(!hasDate(currentProfile)&&!hasSeen(user)&&!/[?&]code=/.test(location.search)&&!location.hash.includes('recovery'))openProfileJourney(false);
    }catch(err){
      if(generation!==profileLoadGeneration||!currentUser||currentUser.id!==user.id)return;
      console.error('Failed to load profile completion state:',err);showProfileMsg('تعذر تحميل بيانات الملف الشخصي. يرجى المحاولة مرة أخرى.');
    }finally{if(generation===profileLoadGeneration)loadingOwner=null;}
  }
  // Old "أدخل بيانات ميلادك" links should always open the same server-backed form.
  document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('[data-ob]');if(!a||!currentUser)return;e.preventDefault();e.stopImmediatePropagation();openProfileJourney(true);},true);
  document.addEventListener('aqeeq:cities-ready',function(){if(currentProfile&&currentUser&&!verifiedPlace)resolveProfilePlace(currentProfile,currentUser);else applyPersonalTool();});
  document.addEventListener('aqeeq:natal-ready',refreshJourneyDashboard);
  window.addEventListener('load',function(){applyPersonalTool();securePersonalChart();},{once:true});
  document.addEventListener('input',function(e){if(e.isTrusted&&e.target.closest?.('#cform,#mform,#lpform,#gk-form,#gkform'))try{sessionStorage.removeItem('aqeeq-profile-open-tool-v2')}catch(_){}},true);

  function initProfileCompletion() {
    if (!window.aqeeqSupabase) return;
    ensureProfileElements();

    window.aqeeqSupabase.auth.getSession().then(function (res) {
      var session = res && res.data ? res.data.session : null;
      handleUserSession(session);
    });

    window.aqeeqSupabase.auth.onAuthStateChange(function (_event, session) {
      handleUserSession(session);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', securePersonalChart);
    document.addEventListener('DOMContentLoaded', initProfileCompletion);
  } else {
    initProfileCompletion();
  }
})();
