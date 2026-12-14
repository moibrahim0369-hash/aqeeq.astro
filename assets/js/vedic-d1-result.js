/* D1 reading presentation. The sidereal engine, natal positions and library stay unchanged. */
(() => {
  'use strict';
  const chart = window.AqVedicChart;
  if (!chart || chart.mount.d1Presentation) return;
  const mount = chart.mount;
  const signs = window.AqVedic.T.SG;
  const unit = 360 / 27;
  const degrees = value => {
    const degree = (value % 30 + 30) % 30;
    return Math.floor(degree) + '°' + String(Math.floor(degree % 1 * 60)).padStart(2, '0') + '′';
  };
  const labels = {
    n: 'في النمط الشمالي، البيت الأول في المعين العلوي وتتوالى البيوت عكس عقارب الساعة. الأرقام داخل الخانات هي أرقام الأبراج.',
    s: 'في النمط الجنوبي، لكل برج خانة ثابتة. يبدأ الحمل في الخانة الثانية من يسار الصف الأعلى، ثم تتوالى الأبراج مع عقارب الساعة.'
  };
  function element(tag, cls, value) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (value) node.textContent = value;
    return node;
  }
  function facts(box, map, ch) {
    const moon = map.items.find(item => item.key === 'moon');
    const strip = element('dl','vd1-facts');
    function fact(title, value, angle) {
      const row = element('div'), detail = element('dd','',value);
      if (Number.isFinite(angle)) {
        const digits = element('bdi','',degrees(angle));
        digits.dir = 'ltr';
        detail.append(' · ', digits);
      }
      row.append(element('dt','',title),detail);
      strip.append(row);
    }
    const known = map.basis === 'asc';
    fact(known ? 'الطالع · لاغنا' : 'مرجع الرسم',
      (known ? '' : 'القمر في ') + signs[map.lagna], known ? ch.asc : null);
    if (moon) {
      fact('برج القمر', signs[moon.sign], moon.lon);
      const star = window.AqVedic.T.NK[Math.floor(moon.lon / unit)];
      if (star) fact('منزل القمر · نكشاترا', star[0] + ' · البادا ' + (Math.floor((moon.lon % unit) / (unit / 4)) + 1));
    }
    box.append(strip);
  }
  function organizeLegacy(result, extension) {
    const keep = /^أزواج كواكبك|^الدوشا واليوغا والموكشا|^كال سارب دوشا/;
    const body = extension.querySelector('.vd1-extra-body');
    function collect() {
      result.querySelectorAll(':scope > details.eam-acc').forEach(section => {
        const title = section.querySelector('.eam-acc-t')?.textContent.trim();
        if (!title || !keep.test(title)) return;
        // The hub's original sheet handler only captures direct result children.
        section.classList.add('vd1-legacy-detail');
        section.open = false;
        section.style.removeProperty('display');
        body.append(section);
      });
      extension.hidden = !body.children.length;
    }
    collect();
    const observer = new MutationObserver(collect);
    observer.observe(result, {childList:true});
    const owner = result.parentElement;
    if (owner) {
      const cleanup = new MutationObserver(() => {
        if (result.isConnected && result.contains(extension)) return;
        observer.disconnect();
        cleanup.disconnect();
      });
      cleanup.observe(result, {childList:true});
      cleanup.observe(owner, {childList:true});
    }
  }
  function readingControls(section) {
    function configure() {
      section.querySelectorAll('.vn-houses').forEach(list => {
        if (list.dataset.vd1Acc) return;
        list.dataset.vd1Acc = '1';
        const houses = [...list.querySelectorAll(':scope > .vn-house')];
        houses.forEach(house => {
          house.open = false;
          const trigger = house.querySelector('summary > i');
          if (trigger) trigger.textContent = '';
          house.addEventListener('toggle', () => {
            if (house.open) houses.forEach(sibling => { if (sibling !== house) sibling.open = false; });
          });
        });
      });
    }
    configure();
    new MutationObserver(configure).observe(section,{childList:true});
  }
  function decorate(host,ch) {
    const result = host.closest('#eam-result');
    const cover = host.querySelector('.vc-d1-head');
    const wrap = host.querySelector('.vc-chartwrap');
    const styles = host.querySelector('.vc-styles');
    const guide = host.querySelector('.vc-guide');
    if (!result || !cover || !wrap || !styles || !guide) return;
    const stage = host.closest('.vh-d1-stage'), map = chart.build(ch,1);
    stage.classList.add('vd1-focused');
    // Keep the hub's original chart as an internal seed, not an export candidate.
    const seed = result.querySelector(':scope > .vx-top');
    if (seed) seed.dataset.vhG = 'misc';
    host.querySelector('.vc-key')?.remove();
    cover.querySelector('span').textContent = 'D1 · راشي · لاهيري';
    cover.querySelector('p').textContent = 'ابدأ من الرسم، ثم افتح مواضع الكواكب أو قراءة البيوت لمعرفة التفاصيل.';
    facts(cover,map,ch);
    const board = element('section','vd1-board');
    board.append(styles,wrap,guide);
    cover.after(board);
    const known = map.basis === 'asc';
    const note = element('p','vd1-reference', known
      ? 'ط = الطالع، ℞ = حركة تراجعية. اضغط «تكبير الخريطة» لقراءة الرموز.'
      : 'وقت الميلاد غير معروف. يبدأ الرسم من برج القمر، لذلك لا نعرض طالعًا محسوبًا أو قراءة شخصية للبيوت.');
    wrap.after(note);
    const buttons = [...styles.querySelectorAll('.vc-st')];
    const title = 'خريطة الميلاد الفيدية · راشي D1';
    function setStyle(style) {
      const old = wrap.querySelector('svg.vc-svg');
      const template = document.createElement('template');
      template.innerHTML = style === 's' ? chart.svgSouth(map,title) : chart.svg(map,title);
      const svg = template.content.firstElementChild;
      if (!known) {
        const mark = svg.querySelector('[data-planet="lagna"]');
        if (mark) {
          const label = mark.querySelector('text'), tip = mark.querySelector('title');
          if (label) label.textContent = 'قم';
          if (tip) tip.textContent = 'القمر · مرجع الرسم';
        }
        const desc = svg.querySelector('desc');
        if (desc) desc.textContent = 'عرض مواضع الكواكب بالبروج النجمية. يبدأ الرسم من برج القمر لعدم توفر وقت الميلاد.';
      }
      if (old) old.replaceWith(svg); else wrap.prepend(svg);
      buttons.forEach(button => {
        const selected = button.dataset.s === style;
        button.classList.toggle('on',selected);
        button.setAttribute('aria-pressed',String(selected));
      });
      guide.querySelector('.vc-note').textContent = labels[style] +
        (style === 's' ? (known ? ' الخط المائل يحدّد خانة الطالع.' : ' الخط المائل يحدّد خانة القمر المرجعية.') : '');
    }
    buttons.forEach(button => {
      button.textContent = button.dataset.s === 'n' ? 'شمالي · مُعين' : 'جنوبي · شبكة';
    });
    let style = 'n';
    try { if (localStorage.getItem('aq-vedic-style') === 's') style = 's'; } catch (_) {}
    // Replace just the drawing on layout changes: don't reset open readings or refetch texts.
    styles.addEventListener('click', event => {
      const button = event.target.closest('.vc-st');
      if (!button) return;
      event.stopImmediatePropagation();
      if (button.dataset.s === style) return;
      style = button.dataset.s;
      try { localStorage.setItem('aq-vedic-style',style); } catch (_) {}
      setStyle(style);
    },true);
    if (wrap.querySelector('.vc-svg')?.classList.contains(style === 's' ? 'vc-south' : 'vc-north') && known) {
      buttons.forEach(button => button.setAttribute('aria-pressed',String(button.dataset.s === style)));
      guide.querySelector('.vc-note').textContent = labels[style] + (style === 's' ? ' الخط المائل يحدّد خانة الطالع.' : '');
    } else setStyle(style);

    const below = element('div','vd1-below');
    const data = element('section','vd1-section');
    data.append(element('h3','','مواضع الميلاد'));
    const positions = host.querySelector('.vc-positions');
    if (positions) {
      positions.querySelector('summary').textContent = known ? 'الكواكب والدرجات والبيوت' : 'الكواكب والدرجات';
      if (!known) positions.querySelectorAll('.vc-sg').forEach(node => { node.textContent = node.textContent.split(' · ')[0]; });
      data.append(positions);
    }
    below.append(data);
    const reading = host.querySelector('.vn-reading');
    if (reading) {
      const article = element('section','vd1-section vd1-reading');
      article.append(element('h3','',known?'قراءة البيوت':'قراءة الكواكب في الأبراج'),reading);
      readingControls(reading);
      below.append(article);
    }
    const technical = element('section','vd1-section vd1-technical');
    technical.append(element('h3','','التفاصيل الفيدية'));
    host.querySelectorAll(':scope > .vc-ext:not(.vc-positions)').forEach(node => {
      if (known) technical.append(node); else node.remove();
    });
    const extra = element('details','vd1-extra');
    extra.hidden = true;
    extra.append(element('summary','','الدلالات الإضافية'),element('div','vd1-extra-body'));
    technical.append(extra);
    const routes = element('nav','vd1-links');
    routes.setAttribute('aria-label','أدوات فيدية مرتبطة');
    [['/vedic-nakshatra/','المنزل القمري'],['/vedic-dasha/','الفترات الكوكبية · داشا'],['/vedic-d9-navamsa/','الخريطة الفرعية · D9']].forEach(([url,label]) => {
      const link = element('a','',label);
      link.href = url; routes.append(link);
    });
    technical.append(routes);
    below.append(technical);
    host.append(below);
    if (known) organizeLegacy(result,extra);
  }
  chart.mount = function(host,ch,natal,only) {
    const answer = mount.apply(this,arguments);
    if (only === 1 && host?.closest('.vh-d1-stage')) decorate(host,ch);
    return answer;
  };
  chart.mount.d1Presentation = true;
})();
