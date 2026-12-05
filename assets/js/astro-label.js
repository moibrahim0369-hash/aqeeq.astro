/* سطر الوضع الفلكي فوق عنوان النص: اسم الكوكب/الكواكب + رموزها. يُبنى من بيانات النص (id / catalog) فقط، ولا يلمس أي نص. */
(function(){'use strict';if(window.AqLabel)return;
var T='\uFE0E';
var PL={sun:['الشمس','☉'],moon:['القمر','☽'],mercury:['عطارد','☿'],venus:['الزهرة','♀'],mars:['المريخ','♂'],jupiter:['المشتري','♃'],saturn:['زحل','♄'],uranus:['أورانوس','♅'],neptune:['نبتون','♆'],pluto:['بلوتو','♇'],chiron:['كيرون','⚷'],lilith:['ليليث','⚸'],northnode:['العقدة الشمالية','☊'],truenode:['العقدة الشمالية','☊'],southnode:['العقدة الجنوبية','☋'],ascendant:['الطالع','AC'],asc:['الطالع','AC'],midheaven:['وسط السماء','MC'],mc:['وسط السماء','MC']};
var SG={aries:['الحمل','♈'],taurus:['الثور','♉'],gemini:['الجوزاء','♊'],cancer:['السرطان','♋'],leo:['الأسد','♌'],virgo:['العذراء','♍'],libra:['الميزان','♎'],scorpio:['العقرب','♏'],sagittarius:['القوس','♐'],capricorn:['الجدي','♑'],aquarius:['الدلو','♒'],pisces:['الحوت','♓']};
var AS={conj:['☌','اقتران','يقترن ب'],sext:['⚹','تسديس','يسدّس'],sq:['□','تربيع','يربّع'],tri:['△','تثليث','يثلّث'],opp:['☍','مقابلة','يقابل']};
var HN=['','الأول','الثاني','الثالث','الرابع','الخامس','السادس','السابع','الثامن','التاسع','العاشر','الحادي عشر','الثاني عشر'];
var EL={fire:['العنصر الناري',['aries','leo','sagittarius']],earth:['العنصر الترابي',['taurus','virgo','capricorn']],air:['العنصر الهوائي',['gemini','libra','aquarius']],water:['العنصر المائي',['cancer','scorpio','pisces']]};
var MD={cardinal:['الصفة الكاردينالية',['aries','cancer','libra','capricorn']],fixed:['الصفة الثابتة',['taurus','leo','scorpio','aquarius']],mutable:['الصفة المتحولة',['gemini','virgo','sagittarius','pisces']]};
var HM={north:'النصف الشمالي',south:'النصف الجنوبي',east:'النصف الشرقي',west:'النصف الغربي'};
var FG={stellium:'ستيليوم',tsquare:'المربع التائي',grandtrine:'المثلث الكبير',grandcross:'الصليب الكبير',yod:'يود (إصبع القدر)',kite:'الطائرة الورقية',mysticrect:'المستطيل الغامض',bowl:'نمط الوعاء',bucket:'نمط الدلو',seesaw:'نمط الأرجوحة'};
var EC={solar:['الكسوف الشمسي','☉'],lunar:['الخسوف القمري','☽'],'natal-solar':['كسوف شمسي في ميلادك','☉'],'natal-lunar':['خسوف قمري في ميلادك','☽']};
function g(a){return a.map(function(x){return x+(/^[A-Z]/.test(x)?'':T)}).join(' ')}
function sgs(l){return l.map(function(k){return SG[k][1]})}
/* returns {glyphs:[...], text:'...'} or null when the id has no known pattern */
function spec(it){
 var id=String(it.id||''),m,c=it.catalog;
 if(c){var q=c.split('|'),a=PL[q[0]],b=PL[q[2]],s=AS[q[1]];if(a&&b&&s)return{glyphs:[a[1],s[0],b[1]],text:a[0]+' العابر '+(q[1]==='conj'?'يقترن ب':s[2]+' ')+(q[2]==='asc'||q[2]==='mc'?b[0]:b[0]+' الولادي')};}
 if(m=/^bold-ast-house-([a-z]+)-(\d+)$/.exec(id)){var p=PL[m[1]];if(p)return{glyphs:[p[1]],text:p[0]+' في البيت '+HN[+m[2]]}}
 if(m=/^bold-ast-sign-([a-z]+)-([a-z]+)$/.exec(id)){var p2=PL[m[1]],s2=SG[m[2]];if(p2&&s2)return{glyphs:[p2[1],s2[1]],text:p2[0]+' في برج '+s2[0]}}
 if(m=/^bold-ast-asp-([a-z]+)-([a-z]+)-([a-z]+)$/.exec(id)){var x=PL[m[1]],y=PL[m[2]],z=AS[m[3]];if(x&&y&&z)return{glyphs:[x[1],z[0],y[1]],text:z[1]+' '+x[0]+' و'+y[0]}}
 if(m=/^bold-ast-triple-house-([a-z]+)-([a-z]+)-([a-z]+)-(\d+)$/.exec(id)){var t1=PL[m[1]],t2=PL[m[2]],t3=PL[m[3]];if(t1&&t2&&t3&&HN[+m[4]])return{glyphs:[t1[1],t2[1],t3[1]],text:t1[0]+' و'+t2[0]+' و'+t3[0]+' في البيت '+HN[+m[4]]}}
 if(m=/^bold-ast-retro-([a-z]+)$/.exec(id)){var r=PL[m[1]];if(r)return{glyphs:[r[1],'℞'],text:r[0]+' الراجع في خريطتك'}}
 if(m=/^bold-ast-pat-dominance-house-(\d+)$/.exec(id))return{glyphs:[],text:'هيمنة البيت '+HN[+m[1]]};
 if(m=/^bold-ast-pat-element-([a-z]+)$/.exec(id)){var e=EL[m[1]];if(e)return{glyphs:sgs(e[1]),text:e[0]}}
 if(m=/^bold-ast-pat-modality-([a-z]+)$/.exec(id)){var d=MD[m[1]];if(d)return{glyphs:sgs(d[1]),text:d[0]}}
 if(m=/^bold-ast-pat-hemisphere-([a-z]+)$/.exec(id)){if(HM[m[1]])return{glyphs:[],text:HM[m[1]]}}
 if(m=/^bold-ast-pat-figure-([a-z]+)$/.exec(id)){if(FG[m[1]])return{glyphs:[],text:'نمط في الخريطة: '+FG[m[1]]}}
 if(m=/^bold-ast-pat-eclipse-([a-z-]+)$/.exec(id)){var k=EC[m[1]];if(k)return{glyphs:[k[1]],text:k[0]}}
 if(m=/^sign-([a-z]+)$/.exec(id)){var sg=SG[m[1]];if(sg)return{glyphs:[sg[1]],text:'برج '+sg[0]}}
 if(m=/^lilith-([a-z]+)$/.exec(id)){var l=SG[m[1]];if(l)return{glyphs:['⚸',l[1]],text:'ليليث في برج '+l[0]}}
 return null}
function html(it){var s=it&&it.glyphs?it:spec(it||{});if(!s)return '';
 return '<div class="aql" dir="rtl">'+(s.glyphs.length?'<span class="aql-g" dir="ltr" aria-hidden="true">'+g(s.glyphs)+'</span>':'')+'<span class="aql-t">'+String(s.text).replace(/[&<>]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;'}[c]})+'</span></div>'}
/* puts the label right before `titleEl`; safe to call twice */
function attach(titleEl,it){if(!titleEl||!titleEl.parentNode)return false;var prev=titleEl.previousElementSibling;if(prev&&prev.classList.contains('aql'))return true;var h=html(it);if(!h)return false;titleEl.insertAdjacentHTML('beforebegin',h);return true}
window.AqLabel={spec:spec,html:html,attach:attach};
})();
