/* استثمر في ذاتك — صفحة تقديم مميزة قبل صفحة التقارير المدفوعة (#invest).
   ملف مستقل تمامًا عن journey-intro (ملفات مختلفة) حتى لا يتعارض العمل عليهما.
   الحركة تعمل في كل فتحة، مش أول مرة بس. */
(function () {
  if (window.__aqvInvestIntro) return;
  window.__aqvInvestIntro = 1;

  var ar = function (n) { return String(n); };

  var ORN = '<div class="aqv-orn" aria-hidden="true"><i></i><i></i></div>';

  var BENEFITS = [
    ['ترى نمطك', 'نقاط قوتك، وما تكرّره دون أن تشعر، ومفتاح الخروج منه.'],
    ['تفهم علاقاتك', 'لماذا تقترب من نوع معين من الناس، وأين يتكرر السيناريو نفسه، وكيف تتعامل معه.'],
    ['تعرف توقيتك', 'أفضل أوقات القرار، والفترات التي تحتاج إلى هدوء، وما تقوله سنتك القادمة.'],
    ['يبقى معك مكتوبًا', 'تقرير كامل تقرؤه على الموقع، وتنزّله بصيغة PDF، وترجع إليه متى شئت.']
  ];

  var STEPS = [
    ['سجّل دخولك', 'وأكمل بيانات الميلاد مرة واحدة.'],
    ['اختر تقريرك', 'الخريطة الكاملة، أو رقمك الكارمي، أو قراءة سنتك.'],
    ['حوّل المبلغ', 'عبر محفظة أو PayPal بحسب بلدك، ثم نؤكد الطلب ويصلك على بريدك.']
  ];

  function html() {
    var h = '<div class="aqv-bar" aria-hidden="true"><i></i></div><div class="aqv-in">';
    h += '<section class="aqv-hero"><i class="aqv-emblem" data-r aria-hidden="true"></i>' + ORN +
      '<span class="aqv-eyebrow" data-r>عقيق أسترو · تقارير مميزة</span>' +
      '<h2 data-r style="--d:120ms">استثمر<br><em>في ذاتك</em></h2>' +
      '<p class="aqv-lead" data-r style="--d:300ms">هنا لا تقرأ عن برجك، بل عن نفسك: <b>تقرير محسوب من خريطتك أنت</b>، مكتوب لك وحدك، وليس كلامًا لكل الناس.</p>' +
      '<div class="aqv-meta" data-r style="--d:460ms"><span>محسوب من تاريخ ميلادك</span><span>مكتوب بالعربية</span><span>نسخة PDF على بريدك</span></div>' +
      '<div class="aqv-hint" data-r style="--d:640ms">مرّر لأسفل<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6"/></svg></div>' +
      '</section>';

    h += '<section class="aqv-sec aqv-s1"><span class="aqv-n" data-r>01</span>' +
      '<h3 class="aqv-t" data-r style="--d:80ms">سؤال واحد قبل كل شيء</h3>' +
      '<p class="aqv-p" data-r style="--d:160ms">لو سُئلت: <b>ما الذي يتكرر في حياتك ولا تستطيع إيقافه؟</b> فبماذا تجيب؟<br>التقرير يجيب عن هذا السؤال من خريطتك: النمط الذي تعيده، والوقت الذي تقوى فيه، والقرار الذي تؤجله.</p>' +
      '<div class="aqv-cmp" data-r style="--d:260ms">' +
        '<div class="aqv-them"><h3>توقعات البرج</h3><p>كلام عام للجميع، يتغير كل يوم وينتهي عند آخر سطر.</p></div>' +
        '<div class="aqv-you"><h3>تقريرك</h3><p>محسوب من خريطتك، مكتوب لك وحدك، ويبقى معك.</p></div>' +
      '</div></section>';

    h += '<section class="aqv-sec aqv-s2"><span class="aqv-n" data-r>02</span>' +
      '<h3 class="aqv-t" data-r style="--d:80ms">ما الفائدة التي ستشعر بها؟</h3>' +
      '<p class="aqv-p" data-r style="--d:160ms">لا نبيعك أوراقًا، بل وضوحًا في أمر تعيشه كل يوم ولا تجد له تفسيرًا.</p>' +
      '<ul class="aqv-list">' + BENEFITS.map(function (b, i) {
        return '<li data-r style="--d:' + (200 + i * 90) + 'ms"><span class="aqv-i">' + ar(i + 1) + '</span><div><strong>' + b[0] + '</strong><span>' + b[1] + '</span></div></li>';
      }).join('') + '</ul></section>';

    h += '<section class="aqv-sec aqv-s3"><span class="aqv-n" data-r>03</span>' +
      '<h3 class="aqv-t" data-r style="--d:80ms">ليس كلامًا يُقال لكل الناس</h3>' +
      '<p class="aqv-p" data-r style="--d:160ms">نحسب خريطتك من تاريخ ميلادك وساعته ومكانه: الكواكب والبيوت والزوايا بينها. ثم نكتب القراءة بالعربية بلغة واضحة، دون تعقيد ودون وعود.</p>' +
      '<p class="aqv-p aqv-quote" data-r style="--d:240ms">القراءة تريك الاحتمال والوقت، والقرار يبقى قرارك أنت.</p></section>';

    h += '<section class="aqv-sec aqv-s4"><span class="aqv-n" data-r>04</span>' +
      '<h3 class="aqv-t" data-r style="--d:80ms">كيف يصلك التقرير؟</h3>' +
      '<ol class="aqv-steps">' + STEPS.map(function (s, i) {
        return '<li data-r style="--d:' + (160 + i * 110) + 'ms"><b>' + ar(i + 1) + '</b><div><strong>' + s[0] + '</strong><small>' + s[1] + '</small></div></li>';
      }).join('') + '</ol></section>';

    h += '<section class="aqv-end" data-r>' + ORN +
      '<h3>هل أنت مستعد؟</h3>' +
      '<p>كل التقارير في مكان واحد، وكل تقرير يبدأ بمعاينة مجانية. يظهر السعر بحسب بلدك وقت الطلب.</p>' +
      '<button type="button" class="aqv-go" data-aqv-go>شاهد التقارير المميزة<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg></button>' +
      '<button type="button" class="aqv-shut" data-aqv-close>إغلاق</button>' +
      '<p class="aqv-note">الدفع بتحويل مباشر، دون بيانات بطاقة.</p></section>';

    h += '</div>';
    return h;
  }

  var el, io, bar, opener = null;

  function build() {
    if (el) return;
    el = document.createElement('div');
    el.className = 'aqv';
    el.id = 'aqv';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-label', 'استثمر في ذاتك');
    el.tabIndex = -1;
    document.body.appendChild(el);
    el.addEventListener('scroll', function () {
      var max = el.scrollHeight - el.clientHeight;
      var p = max > 0 ? Math.min(1, Math.max(0, el.scrollTop / max)) : 0;
      if (bar) bar.style.transform = 'scaleX(' + p + ')';
    }, { passive: true });
  }

  /* إعادة بناء المحتوى في كل فتحة: عناصر جديدة = الحركة تبدأ من الأول كل مرة */
  function mount() {
    el.innerHTML = html();
    bar = el.querySelector('.aqv-bar i');
    if (io) io.disconnect();
    io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { root: el, threshold: 0.15, rootMargin: '0px 0px -6% 0px' });
  }

  function reveal() {
    var nodes = el.querySelectorAll('[data-r]');
    if (!('IntersectionObserver' in window)) {
      nodes.forEach(function (n) { n.classList.add('in'); });
      return;
    }
    nodes.forEach(function (n) { if (n.classList.contains('aqv-hint')) { n.classList.add('in'); } else { io.observe(n); } });
  }

  function open(from) {
    build();
    opener = from || null;
    mount();
    el.scrollTop = 0;
    if (bar) bar.style.transform = 'scaleX(0)';
    document.body.classList.add('aqv-lock');
    el.classList.add('is-open');
    /* إطارين قبل تشغيل المراقب: الصفحة ترسم الحالة المخفية، فالحركة تتعاد في كل مرة */
    requestAnimationFrame(function () { requestAnimationFrame(reveal); });
    setTimeout(function () { try { el.focus({ preventScroll: true }); } catch (e) { el.focus(); } }, 60);
  }

  function close() {
    if (!el || !el.classList.contains('is-open')) return;
    el.classList.remove('is-open');
    document.body.classList.remove('aqv-lock');
    if (opener && opener.focus) { try { opener.focus({ preventScroll: true }); } catch (e) { opener.focus(); } }
  }

  function toReports() {
    close();
    if (location.hash === '#invest') {
      /* لو الصفحة مفتوحة بالفعل، نرجّعها لأولها */
      var s = document.getElementById('invest');
      if (s && s.scrollIntoView) s.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      location.hash = '#invest';
    }
  }

  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var cta = t.closest('#aqh-invest-cta');
    if (cta) { e.preventDefault(); e.stopPropagation(); open(cta); return; }
    if (!el || !el.classList.contains('is-open')) return;
    if (t.closest('[data-aqv-go]')) { e.preventDefault(); toReports(); return; }
    if (t.closest('[data-aqv-close]')) { e.preventDefault(); close(); return; }
  }, true);

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && el && el.classList.contains('is-open')) close();
  });
  /* فتح مباشر للمعاينة عبر #aqv-open (مع تمرير اختياري #aqv-open@600) */
  var __aqm2 = location.hash.match(/^#aqv-open(?:@(\d+))?$/);
  if (__aqm2) { try { open(null); } catch (e) {} if (__aqm2[1]) setTimeout(function () { if (el) el.scrollTop = +__aqm2[1]; }, 700); }
})();
