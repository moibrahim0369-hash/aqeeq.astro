/* معاينة فقط: نفس كروت مكتبة المحتوى المميز (fc-card) بترتيب صفحة «قراءات لا يقولها أحد»:
   كارت أول كبير، وتحته كروت مربعة أصغر في شبكة، والصفحة بتنزل بالاسكرول. */
(function () {
  var SIGNS = [['aries','الحمل'],['taurus','الثور'],['gemini','الجوزاء'],['cancer','السرطان'],['leo','الأسد'],['virgo','العذراء'],['libra','الميزان'],['scorpio','العقرب'],['sagittarius','القوس'],['capricorn','الجدي'],['aquarius','الدلو'],['pisces','الحوت']];
  var SHARED = ['sun-in-twelve-signs','moon-in-twelve-signs','mars-in-twelve-signs','moon-in-signs','rising-sign-compatibility','venus-sign-compatibility','synastry-vs-sun-sign'];
  var ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5"/><path d="M11 6l-6 6 6 6"/></svg>';
  var root = document.getElementById('sgRoot');
  if (!root) return;
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function abs(p){try{return new URL(String(p),document.baseURI).href;}catch(e){return String(p);}}
  function meta(a){ var w=a&&a.words||0; return w? ('<span>'+Math.max(1,Math.round(w/200))+' دقيقة قراءة</span>') : ''; }
  function card(a, chip, href, cls){
    var src = a && a.coverImage ? abs(a.coverImage) : '';
    return '<article class="fc-card '+cls+'">'+
      (src?'<div class="fc-card-img"><img src="'+esc(src)+'" alt="'+esc(a&&a.coverAlt||'')+'" loading="lazy" decoding="async" width="470" height="180"></div>':'')+
      '<div class="fc-card-b"><span class="fc-cat">'+esc(chip)+'</span>'+
      '<h3><a href="'+esc(href)+'">'+esc(a&&a.title||'')+'</a></h3>'+
      '<p>'+esc(a&&a.excerpt||'')+'</p>'+
      '<div class="fc-card-f"><div class="fc-meta">'+meta(a)+'</div><span class="fc-go" aria-hidden="true">'+ARROW+'</span></div>'+
      '</div></article>';
  }
  function sec(title, list, n){
    if(!list.length) return '';
    var lead = list[0], rest = list.slice(1);
    return '<section class="sg-sec"><h2 class="bg-sh"><span>'+esc(title)+'</span><i>'+n+'</i></h2>'+
      '<div class="sg-lead">'+card(lead.item, lead.chip, lead.href, 'sg-big')+'</div>'+
      (rest.length?'<div class="sg-grid">'+rest.map(function(x){return card(x.item,x.chip,x.href,'sg-sq');}).join('')+'</div>':'')+
      '</section>';
  }
  window.AQ_FC().then(function(d){
    var all=(d&&d.articles)||[], bySlug={};
    all.forEach(function(a){ if(a&&a.slug) bySlug[a.slug]=a; });
    var signs = SIGNS.map(function(s){
      var m = bySlug[s[0]+'-myth'] || {slug:s[0]+'-myth', title:'برج '+s[1], excerpt:''};
      return { item:m, chip:'برج '+s[1], href:'signs.html#signs/'+s[0] };
    });
    var html = sec('الأبراج الاثنا عشر', signs, signs.length);
    var basics = all.filter(function(a){return a&&a.category==='أساسيات الأبراج'&&a.slug;})
      .map(function(a){return {item:a, chip:a.category, href:'./#featured-content/'+a.slug};});
    html += sec('أساسيات الأبراج', basics, basics.length);
    var shared = SHARED.map(function(s){return bySlug[s];}).filter(Boolean)
      .map(function(a){return {item:a, chip:a.category, href:'./#featured-content/'+a.slug};});
    html += sec('مقالات بتخص كل الأبراج', shared, shared.length);
    root.innerHTML = html;
  }).catch(function(){ root.innerHTML='<p>تعذر تحميل المقالات.</p>'; });
})();
