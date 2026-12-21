/* Computes the same tropical geocentric apparent longitude as Live Sky, using the existing Astronomy Engine. */
(function(){
  const root=document.querySelector('.aq-planet-archive');
  if(!root||!window.Astronomy)return;
  const byId=id=>document.getElementById(id);
  const names=['الحمل','الثور','الجوزاء','السرطان','الأسد','العذراء','الميزان','العقرب','القوس','الجدي','الدلو','الحوت'];
  const lon=ms=>((Astronomy.Ecliptic(Astronomy.GeoVector(Astronomy.Body.Neptune,new Date(ms),true)).elon%360)+360)%360;
  function update(){
    try{
      const now=Date.now(), l=lon(now), sign=Math.floor(l/30), d=l%30;
      const min=Math.min(1799,Math.floor(d*60)), label=Math.floor(min/60)+'°'+String(min%60).padStart(2,'0')+'′';
      const delta=((lon(now+43200000)-lon(now-43200000)+540)%360)-180;
      const motion=byId('aq-neptune-motion'), pos=byId('aq-neptune-place'), degree=byId('aq-neptune-degree');
      motion.textContent=delta<0?'متراجع':'مباشر';motion.classList.toggle('is-retro',delta<0);motion.classList.toggle('is-direct',delta>=0);
      pos.textContent=label+' '+names[sign]; degree.textContent=label;
      const track=byId('aq-neptune-track');track.style.setProperty('--aq-sky-progress',(d/30*100)+'%');
      const dot=byId('aq-neptune-dot');dot.style.setProperty('--p',(d/30*100)+'%');dot.hidden=false;
      byId('aq-neptune-phase').textContent=sign!==0?'نبتون الآن في '+names[sign]:d<10?'بداية الدخول':d<20?'منتصف البرج':'نهاية البرج';
      byId('aq-neptune-note').textContent=sign!==0?'هذه الصفحة تشرح عبوره في الحمل؛ المؤشر يعرض موقعه الحالي في '+names[sign]+'.':d<10?'الطاقة جديدة وما زالت تتشكل، وأثرها يبدأ بالظهور تدريجيًا.':d<20?'تتعمق موضوعات العبور تدريجيًا.':'تقترب دورة هذا البرج من نهايتها.';
      const dates=['2038-05-22','2038-10-21','2039-03-23'].map(x=>Date.parse(x+'T00:00:00Z'));
      if(sign===0){const next=dates.find(t=>t>now);if(next){const years=(next-now)/(365.2425*86400000);byId('aq-neptune-countdown').textContent='متبقٍّ نحو '+(years>=1?years.toFixed(1)+' سنة':Math.max(1,Math.round((next-now)/86400000))+' يومًا')+' حتى الانتقال التالي إلى برج الثور';}}
    }catch(e){/* Static archive stays readable if live calculation is unavailable. */}
  }
  update();
})();
