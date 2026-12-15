/* Shared day-specific forecasts for Home, the sign page and the original reader. */
(() => {
  'use strict';
  const names = ['الحمل','الثور','الجوزاء','السرطان','الأسد','العذراء','الميزان','العقرب','القوس','الجدي','الدلو','الحوت'];
  let eventsKey, eventsCache = [];
  // Bound the scan to the selected civil day. Use the same apparent tropical
  // longitudes/time conversion as the native pulse, not a list of canned dates.
  const movingBodies = ['moon','sun','mercury','venus','mars','jupiter','saturn','uranus','neptune','pluto'];
  const bodyNames = ['القمر','الشمس','عطارد','الزهرة','المريخ','المشتري','زحل','أورانوس','نبتون','بلوتو'];
  const rulerIndex = [4,3,2,0,1,2,3,9,5,6,7,8];
  const houses = [
    'الهوية وطريقة حضورك','المال وما تعطيه قيمة','التواصل والتنقل','البيت والعائلة',
    'الإبداع والمتعة','الروتين والعمل اليومي','العلاقات والشراكات','الموارد المشتركة',
    'التعلم والسفر','المهنة والمسؤوليات','الأصدقاء والمشروعات الجماعية','الراحة وما تفضّل أن تتركه بعيدًا عن الضوضاء'
  ];
  const angles = new Map([[0,'اقتران'],[60,'تسديس'],[90,'تربيع'],[120,'تثليث'],[180,'مقابلة'],
    [240,'تثليث'],[270,'تربيع'],[300,'تسديس']]);
  function dayEvents(ms,index) {
    const day = new Date(ms);
    const start = new Date(day.getFullYear(),day.getMonth(),day.getDate()).getTime();
    const end = new Date(day.getFullYear(),day.getMonth(),day.getDate()+1).getTime();
    if (eventsKey !== start) {
      const astro = window.Astro;
      const norm = deg => ((deg % 360) + 360) % 360;
      const signed = deg => norm(deg + 180) - 180;
      const hour = 3600000;
      const memo = new Map();
      const lon = (i,t) => {
        let point = memo.get(t);
        if (!point) {
          const jd = astro.jdFromMs(t);
          point = { jd:jd + astro.deltaT(astro.yearOf(jd)) / 86400, lon:[] };
          memo.set(t,point);
        }
        return point.lon[i] ??= norm(astro.lonOf(movingBodies[i],point.jd));
      };
      const signAt = (i,t) => Math.floor(lon(i,t) / 30);
      const motion = (i,t) => signed(lon(i,t+hour) - lon(i,t-hour));
      const root = (a,b,state) => {
        const first = state(a);
        for (let n=0;n<16;n++) {
          const m = (a+b)/2;
          if (state(m) === first) a=m; else b=m;
        }
        return b;
      };
      const hits = [];
      const add = e => { if (e.at >= start && e.at < end) hits.push(e); };
      for (let a=start;a<end;) {
        const b = Math.min(a+3*hour,end);
        for (let i=0;i<movingBodies.length;i++) {
          const from = signAt(i,a), to = signAt(i,b);
          if (from !== to) add({kind:'ingress',i,from,to,at:root(a,b,t=>signAt(i,t)===from)});
          if (i >= 2) {
            const va = motion(i,a), vb = motion(i,b);
            if ((va < 0) !== (vb < 0)) {
              const at = root(a,b,t=>motion(i,t)<0);
              add({kind:'station',i,to:signAt(i,at),direct:vb>=0,at});
            }
          }
          for (let j=i+1;j<movingBodies.length;j++) {
            const rel = t => norm(lon(i,t)-lon(j,t));
            const qa = rel(a), qb = rel(b);
            for (const [degree,name] of angles) {
              const da = signed(qa-degree), db = signed(qb-degree);
              if ((da < 0) === (db < 0) || Math.abs(da-db) >= 180) continue;
              const at = root(a,b,t=>signed(rel(t)-degree)<0);
              add({kind:'aspect',i,j,to:signAt(i,at),other:signAt(j,at),degree,name,at});
            }
          }
        }
        a=b;
      }
      eventsCache = hits;
      eventsKey = start;
    }
    const rank = e => (e.kind === 'station' ? 60 : e.kind === 'ingress' ? 48 :
      e.i === 0 && e.j === 1 && (e.degree === 0 || e.degree === 180) ? 58 :
      e.degree === 0 || e.degree === 90 || e.degree === 180 || e.degree === 270 ? 34 : 23)
      + (e.i === rulerIndex[index] || e.j === rulerIndex[index] ? 12 : 0)
      + (e.to === index || e.other === index ? 9 : 0) + (e.i === 0 ? 5 : 0);
    return [...eventsCache].sort((a,b) => rank(b)-rank(a) || a.at-b.at);
  }
  const key = e => [e.kind,e.i,e.j ?? '',e.degree ?? '',Math.floor(e.at / 1000)].join('-');
  function describe(e,index) {
    const stamp = new Intl.DateTimeFormat('ar-EG',{hour:'numeric',minute:'2-digit'}).format(e.at);
    const date = new Intl.DateTimeFormat('ar-EG',{weekday:'long',day:'numeric',month:'long'}).format(e.at);
    const house = (e.to-index+12)%12, body = bodyNames[e.i];
    const topic = houses[house];
    let title, label, bodyText, preview;
    if (e.kind === 'ingress') {
      title = 'انتقال ' + body + ' إلى برج ' + names[e.to];
      label = e.i === 0 ? 'انتقال القمر' : 'دخول برج';
      preview = 'في قراءة برج ' + names[index] + '، ينتقل التركيز إلى ' + topic + '.';
      bodyText = 'الانتقال من برج ' + names[e.from] + ' إلى برج ' + names[e.to] +
        '. لحظة الانتقال تقع في هذا اليوم، لكن القراءة المرتبطة بالموضع تمتد إلى ما بعده.';
    } else if (e.kind === 'station') {
      title = (e.direct ? 'عودة الحركة المباشرة لـ' : 'بداية تراجع ') + body;
      label = 'تغيّر اتجاه الحركة الظاهرية';
      preview = 'يحدث التحوّل في برج ' + names[e.to] + '، ويرتبط في قراءة برجك بـ' + topic + '.';
      bodyText = 'تتبدّل جهة حركة ' + body + ' الظاهرية كما تُرى من الأرض. الموعد يحدد بداية التحوّل، لا مدة أثره.';
    } else {
      const other = (e.other-index+12)%12;
      title = e.name + ' ' + body + ' مع ' + bodyNames[e.j];
      label = 'ذروة الزاوية';
      preview = other===house ? 'في قراءة برجك، تبرز الزاوية موضوع ' + topic + '.' : 'في قراءة برجك، تربط الزاوية بين ' + topic + ' و' + houses[other] + '.';
      bodyText = 'تصل المسافة الزاويّة بين ' + body + ' و' + bodyNames[e.j] + ' إلى ' +
        Math.min(e.degree,360-e.degree) + '°. هذا موعد اكتمال الزاوية، وليس بالضرورة بداية تأثيرها أو نهايته.';
    }
    return {key:key(e),stamp,date,topic,title,label,bodyText,preview};
  }
  window.AqDayHighlights = {events:dayEvents,describe,key,bodyKey:i=>movingBodies[i]};
})();
