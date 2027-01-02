/* يضيف بعد قراءة الفترات: «الدوشا واليوغا والموكشا» ثم «دليل الخرائط». */
(function () {
  'use strict';
  var C = window.AqDoshaCore, T = window.AqDoshaTexts;
  if (!C || !T || !window.AqVedic || window.AqVedic.__dosha) return;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var ST = { true: ['موجودة', 'on'], partial: ['موجودة بشكل خفيف', 'part'], false: ['غير موجودة', 'off'] };
  var NOTE = 'الحساب على نظام لاهيري وبيوت البرج الكامل، وتختلف المدارس في بعض الشروط.';
  function row(t, r, kind) {
    var key = String(r.present), st = ST[key];
    var label = kind === 'yoga' ? 'موجودة' : st[0], cls = kind === 'yoga' ? 'off' : st[1];
    if (kind === 'dosha' && t && t.sk === 'بيتري · أسلاف' && key === 'partial') label = 'مؤشر بيتري محتمل';
    if (r.label) label=esc(r.label);
    var h = '<details class="dq-it dq-' + cls + '"><summary><span class="dq-n">' + esc(t.name) + '</span><span class="dq-t">' + esc(t.tag) + '</span><span class="dq-s">' + label + '</span></summary><div class="dq-b">';
    if (r.lines && r.lines.length) h += '<div class="dq-y"><b>في خريطتك</b>' + r.lines.map(function (l) { return '<p>' + esc(l) + '</p>'; }).join('') + '</div>';
    if (r.cancel && r.cancel.length) h += '<div class="dq-c"><b>ما الذي يغيّر القراءة؟</b>' + r.cancel.map(function (l) { return '<p>' + esc(l) + '</p>'; }).join('') + '</div>';
    h += '<p><b>ما هي؟</b> ' + esc(t.what) + '</p>';
    if (t.meaning && (kind!=='dosha' || r.present)) h += '<p><b>ماذا تعني؟</b> ' + esc(t.meaning) + '</p>';
    if (t.cancel) h += '<p><b>كيف نراجع التخفيف؟</b> ' + esc(t.cancel) + '</p>';
    if (r.refs && r.present) {
      var tips={1:'كيف تبدأ الخلاف؟ جرّب وصف الموقف قبل الدفاع عن نفسك.',2:'هل تتغير نبرة صوتك عند الحديث عن المال أو الأهل؟ اتفقا على حدود واضحة للإنفاق والتدخل.',4:'ما الذي تحتاجه كي تشعر بالراحة في البيت؟ قسّما المهام بدل انتظار أن يلاحظ الطرف الآخر التعب.',7:'هل تتحول المفاوضة إلى محاولة للانتصار؟ ابدأ بسؤال شريكك عمّا يريد حمايته.',8:'كيف تتعامل مع الغموض في الثقة أو المال المشترك؟ اطلب توضيحًا قبل افتراض نية الطرف الآخر.',12:'هل تنسحب عند التوتر؟ حدّد وقتًا للعودة إلى الحوار حتى لا يبدو الصمت عقابًا.'};
      var focus=r.refs.indexOf('الطالع')>=0?r.house:r.fromMoon;
      h+='<p><b>درس محتمل في العلاقة</b> '+esc(tips[focus])+'</p><p>للتعمّق، راجع السابع وحاكمه والزهرة ونافامشا D9. لا يحدّد المؤشر وحده موعد الزواج أو نجاحه.</p>';
    }
    if (t.tradition && r.present) h += '<p><b>ما يذكره التقليد</b> ' + esc(t.tradition) + '</p>';
    return h + '</div></details>';
  }
  function html(res) {
    var h = '<section class="eam-card vx dq"><h4>الدوشا واليوغا والموكشا</h4><p class="dq-lead">افتح كل اسم لرؤية موضعه في خريطتك وشروطه. اقرأ الدوشا كتحدٍّ محتمل، واليوغا كتركيب يحتاج إلى تقييم قوة كواكبه.</p>';
    h += '<h5 class="dq-gh">الدوشا والتحديات الفيدية</h5>' + Object.keys(T.doshas).map(function (k) { return row(T.doshas[k], res.doshas[k], 'dosha'); }).join('');
    h += '<h5 class="dq-gh">اليوغا والمواهب والبركات</h5>';
    if (res.yogas.length) h += res.yogas.map(function (y) { return row(T.yogas[y.id], { present: true, lines: [y.line], cancel: [] }, 'yoga'); }).join('');
    else h += '<p class="dq-none">لم يظهر تركيب ضمن ما أمكن فحصه من اليوغات الثلاث عشرة. يحتاج بعضها إلى وقت ميلاد دقيق.</p>';
    h += '<h5 class="dq-gh">الموكشا</h5>' + row(T.moksha, res.moksha, 'moksha').replace('dq-on', 'dq-mk').replace('>موجودة<', '>اقرأها<');
    return h + '<p class="eam-note">' + NOTE + (res.known ? '' : ' وقت الميلاد غير معروف. تعذّر العدّ من الطالع، وقراءة القمر تقريبية إذا تغيّر برجه خلال يوم الميلاد.') + '</p></section>';
  }
  function guide() {
    var h = '<section class="eam-card vx dq"><h4>دليل الخرائط الفيدية</h4><p class="dq-lead">ماذا تقرأ من كل خريطة.</p>';
    h += Object.keys(T.charts).map(function (k) { var s = T.charts[k], i = s.indexOf(':'); return '<details class="dq-it dq-g"><summary><span class="dq-n">' + esc(s.slice(0, i)) + '</span></summary><div class="dq-b"><p>' + esc(s.slice(i + 1).trim()) + '</p></div></details>'; }).join('');
    return h + '</section>';
  }
  var orig = window.AqVedic.render;
  window.AqVedic.render = function (result, ch, natal, helpers) {
    orig.apply(this, arguments);
    try {
      var res = C.compute(ch); if (!res) return;
      var box = document.createElement('div'); box.className = 'vx-wrap dq-wrap'; box.innerHTML = html(res) + guide();
      var host = result.querySelector('.vx-wrap:not(.vx-top)') ; if (host && host.parentNode) host.parentNode.insertBefore(box, host.nextSibling); else result.appendChild(box);
      if (window.AqeeqGender) window.AqeeqGender.apply(box, natal && natal.gender);
    } catch (e) { console.warn(e); }
  };
  window.AqVedic.__dosha = true;
})();
