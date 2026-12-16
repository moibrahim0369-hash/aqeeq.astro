/* Canonical entry points for validated, generated forecast event snapshots. */
(function(){
  'use strict';
  var cairo = new Intl.DateTimeFormat('en-CA',{
    year:'numeric',month:'2-digit',day:'2-digit',timeZone:'Africa/Cairo',calendar:'gregory',numberingSystem:'latn'
  });
  var signName=/^(?:aries|taurus|gemini|cancer|leo|virgo|libra|scorpio|sagittarius|capricorn|aquarius|pisces)$/;
  function day(ms){
    var parts=Object.fromEntries(cairo.formatToParts(ms).map(function(x){return [x.type,x.value];}));
    return parts.year+'-'+parts.month+'-'+parts.day;
  }
  window.AqForecastEventURL=function(kind,key,sign,ms,sky){
    var all=window.AqForecastEventRoutes;
    if(!all||!Number.isFinite(ms)||!signName.test(sign)||typeof key!=='string')return null;
    var date=day(ms), row;
    if(kind==='highlight'&&/^(?:aspect|ingress|station)-\d+-\d*-\d*-\d+$/.test(key)){
      date=day(Number(key.split('-').pop())*1000);
      row=all[date]&&all[date].h&&all[date].h[sign];
      var exact=row&&row[key.replace(/-\d+$/,'')];
      if(exact)return '/signs/'+sign+'/events/'+date+'/'+exact+'/';
    }else if(kind==='context'){
      row=all[date]&&all[date].c&&all[date].c[sign];
      var variants=row&&row[key], slug=variants&&Array.isArray(sky)&&variants[sky.map(function(pair){return pair[0];}).join('-')];
      if(slug)return '/signs/'+sign+'/events/'+date+'/'+slug+'/';
    }else if(kind==='angle'){
      row=all[date]&&all[date].a&&all[date].a[sign];
      if(row&&row[key])return '/signs/'+sign+'/events/'+date+'/'+row[key]+'/';
    }
    return null;
  };
})();
