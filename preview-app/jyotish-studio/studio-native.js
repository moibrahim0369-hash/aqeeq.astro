/* Generated from audited site sources, not an independent ephemeris. Regenerate with build-native.cjs. */
(function(window){"use strict";const Astro=window.Astro,norm=Astro.norm;
const CITY_GROUPS = [
  { g: "مصر", tz: "Africa/Cairo", c: [["القاهرة", 30.0444, 31.2357], ["الجيزة", 30.0131, 31.2089], ["الإسكندرية", 31.2001, 29.9187], ["المنصورة", 31.0409, 31.3785], ["طنطا", 30.7865, 31.0004], ["الزقازيق", 30.5877, 31.5020], ["بنها", 30.4660, 31.1848], ["شبين الكوم", 30.5972, 30.9876], ["دمنهور", 31.0341, 30.4682], ["كفر الشيخ", 31.1107, 30.9388], ["دمياط", 31.4165, 31.8133], ["بورسعيد", 31.2653, 32.3019], ["الإسماعيلية", 30.5965, 32.2715], ["السويس", 29.9668, 32.5498], ["العريش", 31.1316, 33.7984], ["الفيوم", 29.3084, 30.8428], ["بني سويف", 29.0661, 31.0994], ["المنيا", 28.1099, 30.7503], ["أسيوط", 27.1783, 31.1859], ["سوهاج", 26.5591, 31.6957], ["قنا", 26.1551, 32.7160], ["الأقصر", 25.6872, 32.6396], ["أسوان", 24.0889, 32.8998], ["الغردقة", 27.2579, 33.8116], ["شرم الشيخ", 27.9158, 34.3300], ["مرسى مطروح", 31.3543, 27.2373], ["العلمين", 30.8300, 28.9550], ["مرسى علم", 25.0676, 34.8780], ["الوادي الجديد", 25.4500, 30.5500], ["رفح", 31.2800, 34.2400]] },
  { g: "السعودية", c: [["الرياض", 24.7136, 46.6753, "Asia/Riyadh"], ["جدة", 21.4858, 39.1925, "Asia/Riyadh"], ["مكة المكرمة", 21.3891, 39.8579, "Asia/Riyadh"], ["المدينة المنورة", 24.5247, 39.5692, "Asia/Riyadh"], ["الدمام", 26.4207, 50.0888, "Asia/Riyadh"], ["أبها", 18.2164, 42.5053, "Asia/Riyadh"], ["تبوك", 28.3838, 36.5550, "Asia/Riyadh"], ["الطائف", 21.2703, 40.4158, "Asia/Riyadh"], ["جازان", 16.8892, 42.5511, "Asia/Riyadh"], ["حائل", 27.5114, 41.7208, "Asia/Riyadh"], ["بريدة", 26.3592, 43.9818, "Asia/Riyadh"], ["ينبع", 24.0895, 38.0618, "Asia/Riyadh"], ["الأحساء", 25.3830, 49.5860, "Asia/Riyadh"]] },
  { g: "الخليج", c: [["دبي", 25.2048, 55.2708, "Asia/Dubai"], ["أبوظبي", 24.4539, 54.3773, "Asia/Dubai"], ["الشارقة", 25.3463, 55.4209, "Asia/Dubai"], ["الكويت", 29.3759, 47.9774, "Asia/Kuwait"], ["الدوحة", 25.2854, 51.5310, "Asia/Qatar"], ["المنامة", 26.2285, 50.5860, "Asia/Bahrain"], ["مسقط", 23.5880, 58.3829, "Asia/Muscat"]] },
  { g: "الشام والعراق", c: [["عمّان", 31.9454, 35.9284, "Asia/Amman"], ["بيروت", 33.8938, 35.5018, "Asia/Beirut"], ["دمشق", 33.5138, 36.2765, "Asia/Damascus"], ["حلب", 36.2021, 37.1343, "Asia/Damascus"], ["بغداد", 33.3152, 44.3661, "Asia/Baghdad"], ["البصرة", 30.5085, 47.7835, "Asia/Baghdad"], ["أربيل", 36.1911, 44.0092, "Asia/Baghdad"], ["الموصل", 36.3350, 43.1189, "Asia/Baghdad"], ["كركوك", 35.4681, 44.3922, "Asia/Baghdad"], ["النجف", 32.0003, 44.3354, "Asia/Baghdad"], ["كربلاء", 32.6160, 44.0249, "Asia/Baghdad"], ["السليمانية", 35.5613, 45.4309, "Asia/Baghdad"], ["القدس", 31.7683, 35.2137, "Asia/Jerusalem"], ["رام الله", 31.9038, 35.2034, "Asia/Hebron"], ["غزة", 31.5017, 34.4668, "Asia/Gaza"]] },
  { g: "اليمن والسودان وشمال أفريقيا", c: [["صنعاء", 15.3694, 44.1910, "Asia/Aden"], ["عدن", 12.7855, 45.0187, "Asia/Aden"], ["الخرطوم", 15.5007, 32.5599, "Africa/Khartoum"], ["طرابلس", 32.8872, 13.1913, "Africa/Tripoli"], ["بنغازي", 32.1167, 20.0667, "Africa/Tripoli"], ["تونس", 36.8065, 10.1815, "Africa/Tunis"], ["الجزائر", 36.7538, 3.0588, "Africa/Algiers"], ["الدار البيضاء", 33.5731, -7.5898, "Africa/Casablanca"], ["الرباط", 34.0209, -6.8416, "Africa/Casablanca"]] },
  { g: "العالم", c: [["إسطنبول", 41.0082, 28.9784, "Europe/Istanbul"], ["لندن", 51.5074, -0.1278, "Europe/London"], ["باريس", 48.8566, 2.3522, "Europe/Paris"], ["برلين", 52.5200, 13.4050, "Europe/Berlin"], ["روما", 41.9028, 12.4964, "Europe/Rome"], ["مدريد", 40.4168, -3.7038, "Europe/Madrid"], ["موسكو", 55.7558, 37.6173, "Europe/Moscow"], ["نيويورك", 40.7128, -74.0060, "America/New_York"], ["شيكاغو", 41.8781, -87.6298, "America/Chicago"], ["لوس أنجلوس", 34.0522, -118.2437, "America/Los_Angeles"], ["تورنتو", 43.6532, -79.3832, "America/Toronto"], ["سيدني", -33.8688, 151.2093, "Australia/Sydney"], ["مومباي", 19.0760, 72.8777, "Asia/Kolkata"], ["كراتشي", 24.8607, 67.0011, "Asia/Karachi"]] }
];
const CITIES = [];
CITY_GROUPS.forEach(gr => gr.c.forEach(c => CITIES.push({ n: c[0], lat: c[1], lon: c[2], tz: c[3] || gr.tz, g: gr.g })));


  function engineChart(utcMs,natal){
    return Astro.chart({utcMs,lat:natal.ch.lat,lon:natal.ch.lon,hs:['placidus','whole','equal','porphyry'].includes(natal.ch.hs)?natal.ch.hs:'placidus',known:!!natal.ch.known});
  }
  function ayanamsa(jde){
    return Astro.lahiriAyanamsa(jde);
  }
  function siderealChart(natal){
    // Check the original geocentric positions before deriving any Vedic chart.
    // Chart-only callers carry the same TT instant; recover its UTC instant.
    const jde=natal.ch.jde;
    let jd=jde;
    for(let i=0;i<3;i++)jd=jde-Astro.deltaT(Astro.yearOf(jd))/86400;
    const ms=Number.isFinite(natal.utcMs)?natal.utcMs:Astro.msFromJd(jd);
    const verified=Astro.vedicSky(ms);
    if(Math.abs(verified.jde-jde)>1e-7||verified.bodies.some(b=>{
      const prior=natal.ch.bodies.find(p=>p.key===b.key);
      return !prior||!Number.isFinite(prior.lon)||Math.abs(Astro.d180(prior.lon-b.lon))>1e-5;
    }))throw new Error('تعذر التحقق من دقة مواضع الميلاد. أعد حساب الخريطة بعد تحميل المحرك الفلكي.');
    const offset=ayanamsa(natal.ch.jde),ch={...natal.ch,ayanamsa:offset,sidereal:true};
    ch.bodies=natal.ch.bodies.map(b=>({...b,lon:norm(b.lon-offset),sign:Math.floor(norm(b.lon-offset)/30)}));
    if(ch.known){
      ch.asc=norm(ch.asc-offset);ch.mc=norm(ch.mc-offset);
      if(ch.hs==='whole'||ch.hs==='whole-fallback'){
        // Whole-sign boundaries belong to the new zodiac, not rotated tropical cusps.
        const start=Math.floor(ch.asc/30)*30;
        ch.cusps=Array.from({length:12},(_,i)=>norm(start+30*i));
        ch.bodies.forEach(b=>{b.house=Astro.houseOf(b.lon,ch.cusps);});
      }else ch.cusps=ch.cusps.map(x=>norm(x-offset));
    }
    return ch;
  }

window.AqEam={engineChart,siderealChart,ayanamsa,norm,vedicSky:Astro.vedicSky,siderealLongitudeAt:Astro.siderealLongitudeAt};
  function sadeCycles(L) {
    var E=window.AqEam, moonB=L.ch.bodies.find(b=>String(b.key).toLowerCase()==='moon');
    var ms0=Math.floor(E.norm(moonB.lon)/30),targets=[(ms0+11)%12,ms0,(ms0+1)%12];
    var DAY=864e5,now=Date.now(),start=now-34*365.25*DAY,end=now+34*365.25*DAY,step=10*DAY;
    var cache=new Map(), lon=t=>{if(!cache.has(t))cache.set(t,E.siderealLongitudeAt('saturn',t));return cache.get(t);};
    var sign=t=>Math.floor(lon(t)/30), speed=t=>((lon(t+3600000)-lon(t-3600000)+540)%360)-180;
    function root(a,b,f){var fa=f(a);while(b-a>1000){var m=Math.floor((a+b)/2),fm=f(m);if((fa<0)===(fm<0))a=m;else b=m;}return b;}
    var segs=[{sign:sign(start),s:start}],a=start;
    function split(lo,hi){
      var sg=sign(hi),last=segs[segs.length-1];if(sg===last.sign)return;
      var from=last.sign;
      while(hi-lo>1000){var m=Math.floor((lo+hi)/2);if(sign(m)===from)lo=m;else hi=m;}
      last.e=hi;segs.push({sign:sg,s:hi});
    }
    while(a<end){
      var b=Math.min(a+step,end),la=lon(a)%30,lb=lon(b)%30;
      // Saturn cannot cross and recross a sign boundary within ten days
      // unless it starts close to that boundary. Check the station in that case.
      if(Math.min(la,30-la,lb,30-lb)<3){
        var va=speed(a),vb=speed(b);
        if(va*vb<0){var st=root(a,b,speed);split(a,st);split(st,b);}else split(a,b);
      }else split(a,b);
      a=b;
    }
    segs[segs.length-1].e=end;
    var cl=[],cur=null;
    segs.forEach(function(g){
      var k=targets.indexOf(g.sign);if(k<0)return;
      if(!cur||g.s-cur.e>2*365.25*DAY){cur={s:g.s,e:g.e,ph:[[],[],[]]};cl.push(cur);}
      cur.e=g.e;cur.ph[k].push(g);
    });
    cl=cl.filter(c=>c.s>start+40*DAY&&c.e<end-40*DAY&&c.ph.every(p=>p.length));
    return {cl:cl,targets:targets,now:now,active:targets.indexOf(sign(now))};
  }

window.AqStudioNative={cities:CITIES,sadeCycles,revision:'lahiri-mean-v2'};
})(window);
