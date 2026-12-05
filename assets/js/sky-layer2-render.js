/* الطبقة الثانية تحت قراءة العبور: AqLayer2[planet][house-1] = {t?: عنوان, x: نص}.
   تُلحق بعد كتلة القراءة نفسها بنفس نمط الفقرات، والعنوان فقط إن وُجد. لا تنسخ أي نص: تقرأ AqLayer2 عند الرسم. */
(function () {
  'use strict';
  var NAT_ORD = ['الأول','الثاني','الثالث','الرابع','الخامس','السادس','السابع','الثامن','التاسع','العاشر','الحادي عشر','الثاني عشر'];
  var NAT_AREA = ['الذات والحضور','المال والقيمة','الكلام والتعلم والتنقل','البيت والجذور','الحب والإبداع والمتعة','العمل اليومي والروتين','الشراكة والعلاقات القريبة','العمق والمال المشترك','السفر والمعنى والإيمان','المسار والمكانة','الأصدقاء والآمال','الباطن والعزلة'];
  function reword(t) {
    return t.replace(/(?:بيتك|البيت) (الحادي عشر|الثاني عشر|الأول|الثاني|الثالث|الرابع|الخامس|السادس|السابع|الثامن|التاسع|العاشر)/g, function (m, o) {
      var i = NAT_ORD.indexOf(o); return i < 0 ? m : 'مجال ' + NAT_AREA[i];
    });
  }
  function paras(t) {
    var s = String(t).replace(/([.؟!])\s+/g, '$1\u0001').split('\u0001'), out = [], cur = '';
    s.forEach(function (x) { cur = cur ? cur + ' ' + x : x; if (cur.split(/\s+/).length >= 55) { out.push(cur); cur = ''; } });
    if (cur) out.push(cur); return out;
  }
  function layer(k, h, rw) {
    var L = window.AqLayer2, e = L && L[k] && L[k][h - 1]; if (!e || !e.x) return [];
    var o = []; if (e.t) o.push('<b>' + e.t + '</b>');
    paras(rw ? reword(e.x) : e.x).forEach(function (x) { o.push(x); });
    return o;
  }
  function ps(a) { return a.map(function (x) { return '<p>' + x + '</p>'; }).join(''); }
  function add(html, extra) { return (extra && /<\/div>\s*$/.test(html)) ? html.replace(/<\/div>\s*$/, extra + '</div>') : html; }
  function wrap() {
    var B = window.AqReadingBlock; if (!B || B.__l2) return; B.__l2 = 1;
    var ob = B.block, on = B.nat, op = B.natParas;
    B.block = function (k, h, full, ms) { return add(ob.apply(B, arguments), ps(layer(k, h, false))); };
    if (on) B.nat = function (k, sg) { var h = on.apply(B, arguments); return h ? add(h, ps(layer(k, sg + 1, true))) : h; };
    if (op) B.natParas = function (k, sg) { var a = op.apply(B, arguments); return a && a.length ? a.concat(layer(k, sg + 1, true)) : a; };
  }
  wrap();
})();
