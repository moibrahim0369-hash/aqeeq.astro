/* Annual report model. All dates and longitudes are derived from the site's Lahiri engine. */
(function(root){
  'use strict';
  var DAY=86400000,START=Date.UTC(2026,10,30,22),SPLIT=Date.UTC(2027,2,31,22),END=Date.UTC(2027,11,31,22),Y0=Date.UTC(2026,11,31,22);
  var KEYS=['saturn','jupiter','rahu','ketu','mars','venus','sun','moon','mercury'];
  var NAMES={saturn:'زحل',jupiter:'المشتري',rahu:'راهو',ketu:'كيتو',mars:'المريخ',venus:'الزهرة',sun:'الشمس',moon:'القمر',mercury:'عطارد',node:'راهو'};
  var AREAS=["نفسك والطريقة التي تبدأ بها","مالك وما تقدّمه والمقابل الذي تطلبه","كلامك وتعلّمك والناس القريبون منك","بيتك وأسرتك وما يريحك داخل المكان","حبك وإبداعك وأبناؤك إن وُجدوا في حياتك","عملك اليومي وعاداتك والطلبات التي تتحملها","علاقتك القريبة أو شراكتك في العمل","الثقة والخصوصية والمال المشترك","تعلّمك وسفرك والأفكار التي تعيش بها","عملك وما تريد أن يعرفه الناس عنك","أصدقاؤك والناس الذين تشاركهم هدفًا","نومك وراحتك والوقت الذي تحتاجه لنفسك"];
  var RULES={saturn:[9,10],jupiter:[8,11],mars:[0,7],venus:[1,6],sun:[4],moon:[3],mercury:[2,5]};
  var norm=x=>((x%360)+360)%360,delta=(a,b)=>((a-b+540)%360)-180;
  var body=(ch,k)=>(ch.bodies||[]).find(b=>String(b.key).toLowerCase()===k);
  function point(ch,k){var b=body(ch,k==='rahu'||k==='ketu'?'node':k);if(!b)throw new Error('موضع '+(NAMES[k]||k)+' غير متاح من المحرك.');return norm(b.lon+(k==='ketu'?180:0));}
  function compute(natal,E,V){
    if(!natal||!natal.ch)throw new Error('بيانات الميلاد غير مكتملة.');
    var ch=E.siderealChart(natal),moon=body(ch,'moon');if(!moon)throw new Error('تعذر حساب قمر الميلاد.');
    var known=!!ch.known,lagna=known?Math.floor(ch.asc/30):null;
    var hOf=sg=>known?(sg-lagna+12)%12+1:null,cache=new Map(),fallbackCache=new Map();
    function at(k,t){
      var source=k==='rahu'||k==='ketu'?'node':k, m=cache.get(source);
      if(!m){m=new Map();cache.set(source,m);}
      if(!m.has(t)){
        if(E.siderealLongitudeAt)m.set(t,E.siderealLongitudeAt(source,t));
        else {
          if(!fallbackCache.has(t))fallbackCache.set(t,E.vedicSky?E.vedicSky(t):E.engineChart(t,natal));
          var c=fallbackCache.get(t);m.set(t,norm(point(c,source)-E.ayanamsa(c.jde)));
        }
      }
      return norm(m.get(t)+(k==='ketu'?180:0));
    }
    function zero(lo,hi,f) {
      var fl=f(lo),fh=f(hi);if(fl===0)return lo;if(fh===0)return hi;
      while(hi-lo>1000){var mid=Math.floor((lo+hi)/2);if((f(mid)<0)===(fl<0))lo=mid;else hi=mid;}return hi;
    }
    var STEP=12*3600000,times=[];for(var t=START;t<=END;t+=STEP)times.push(t);
    var segs={},stations=[],hits=[],natals=(ch.bodies||[]).filter(n=>['sun','moon','mercury','venus','mars','jupiter','saturn','node'].includes(n.key));
    KEYS.forEach(k=>{
      var series=times.map(t=>({t,lon:at(k,t)})),stationary=!['rahu','ketu','sun','moon'].includes(k);
      var speeds=new Map(),list=[],s=START,sg=Math.floor(series[0].lon/30);
      function speed(t){if(!speeds.has(t))speeds.set(t,delta(at(k,t+3600000),at(k,t-3600000)));return speeds.get(t);}
      function visit(a,b){
        if(b.t<=a.t)return;
        var next=Math.floor(b.lon/30);
        if(next!==sg){var lo=a.t,hi=b.t;while(hi-lo>1000){var mid=Math.floor((lo+hi)/2);if(Math.floor(at(k,mid)/30)===sg)lo=mid;else hi=mid;}
          list.push({planet:k,sign:sg,house:hOf(sg),s:s,e:hi});s=hi;sg=next;}
        natals.forEach(n=>{
          var d0=delta(a.lon,n.lon),d1=delta(b.lon,n.lon);
          if(d0*d1<=0&&Math.abs(d1-d0)<90&&d0!==d1){
            var when=zero(a.t,b.t,t=>delta(at(k,t),n.lon)),orb=Math.abs(delta(at(k,when),n.lon));
            if(orb<0.0002&&!hits.some(h=>h.planet===k&&h.natal===n.key&&Math.abs(h.t-when)<2000))hits.push({planet:k,natal:n.key,t:when,lon:at(k,when),orb});
          }
        });
      }
      for(var i=1;i<series.length;i++){
        var a=series[i-1],b=series[i],v=delta(b.lon,a.lon);
        // Only slow-motion brackets can contain a station. Check the actual
        // derivative there, split at the station, then resolve both halves.
        // The 0.2-degree threshold is conservative for a 12-hour bracket.
        if(stationary&&Math.abs(v)<0.2){
          var v0=speed(a.t),v1=speed(b.t);
          if(v0*v1<0){
            var st=zero(a.t,b.t,speed),mid={t:st,lon:at(k,st)};
            stations.push({planet:k,t:st,lon:mid.lon,direct:v1>0});
            visit(a,mid);visit(mid,b);continue;
          }
        }
        visit(a,b);
      }
      list.push({planet:k,sign:sg,house:hOf(sg),s:s,e:END});segs[k]=list;
    });
    var birth=Number.isFinite(natal.utcMs)?natal.utcMs:(ch.jde-2440587.5)*DAY,periods=[];
    V.dashas(moon.lon,birth).forEach(m=>V.antars(m).forEach(a=>{if(a.e>Y0&&a.s<END)periods.push({maha:m.lord,lord:a.lord,s:Math.max(a.s,Y0),e:Math.min(a.e,END),actualStart:a.s,actualEnd:a.e});}));
    if(!periods.length)throw new Error('لا توجد فترات محسوبة لهذه السنة.');
    return {known:known,lagna:lagna,moon:moon.lon,periods:periods,segs:segs,stations:stations.sort((a,b)=>a.t-b.t),hits:hits.sort((a,b)=>a.t-b.t),revision:'lahiri-mean-v2',computedAt:Date.now()};
  }
  function periodsAt(R,now){return R.periods.find(p=>p.s<=now&&p.e>now)||R.periods.find(p=>p.s>now)||R.periods[R.periods.length-1];}
  function timeline(R){var out=[];KEYS.forEach(k=>R.segs[k].forEach(s=>{if(s.e>Y0)out.push(Object.assign({},s,{s:Math.max(s.s,Y0),family:'annual'}));}));return out.sort((a,b)=>a.s-b.s||KEYS.indexOf(a.planet)-KEYS.indexOf(b.planet));}
  function lordHouses(k,lagna){return (RULES[k]||[]).map(s=>(s-lagna+12)%12+1);}
  var api={compute:compute,timeline:timeline,periodsAt:periodsAt,lordHouses:lordHouses,KEYS:KEYS,NAMES:NAMES,AREAS:AREAS,START:START,SPLIT:SPLIT,END:END,Y0:Y0,norm:norm,delta:delta};
  root.AqYear2027Core=api;if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
