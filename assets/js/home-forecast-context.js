/* The Home rail uses the same apparent tropical positions as the forecast reader. */
(function () {
  'use strict';
  var HOUR=3600000, DAY=24*HOUR;
  var keys=['moon','sun','mercury','venus','mars','jupiter','saturn','uranus','neptune','pluto'];
  var names=['القمر','الشمس','عطارد','الزهرة','المريخ','المشتري','زحل','أورانوس','نبتون','بلوتو'];
  var signs=['الحمل','الثور','الجوزاء','السرطان','الأسد','العذراء','الميزان','العقرب','القوس','الجدي','الدلو','الحوت'];
  var houses=['الهوية وطريقة حضورك','المال وما تعطيه قيمة','التواصل والتنقل','البيت والعائلة',
    'الإبداع والمتعة','الروتين والعمل اليومي','العلاقات والشراكات','الموارد المشتركة','التعلم والسفر',
    'المهنة والمسؤوليات','الأصدقاء والمشروعات الجماعية','الراحة وما تحتاج إلى مراجعته'];
  var angles={0:'اقتران',60:'تسديس',90:'تربيع',120:'تثليث',180:'مقابلة'};
  var phaseNames=['محاق','هلال متزايد','تربيع أول','أحدب متزايد','بدر','أحدب متناقص','تربيع أخير','هلال متناقص'];
  var fmt=new Intl.DateTimeFormat('ar-EG',{timeZone:window.AqForecastContextTimeZone,day:'numeric',month:'long',hour:'numeric',minute:'2-digit'});
  var number=new Intl.NumberFormat('ar-EG',{maximumFractionDigits:1});
  var dayFmt=new Intl.DateTimeFormat('ar-EG',{timeZone:window.AqForecastContextTimeZone,day:'numeric',month:'long',year:'numeric'});
  var norm=function(v){return (v%360+360)%360;};
  var fold=function(x,y){var d=norm(x-y);return Math.min(d,360-d);};
  var signOf=function(v){return Math.floor(norm(v)/30);};
  var contextMemo,contextAt,pointEngine,pointAstronomy,points=new Map();
  function point(i,ms){
    var A=window.Astro;
    if(A!==pointEngine||window.Astronomy!==pointAstronomy){points.clear();contextMemo=null;pointEngine=A;pointAstronomy=window.Astronomy;}
    var key=i+':'+ms;
    if(points.has(key))return points.get(key);
    var jd=A.jdFromMs(ms),value=norm(A.lonOf(keys[i],jd+A.deltaT(A.yearOf(jd))/86400));
    // Cache exact instants and planets only. No rounding, interpolation or
    // changes to the astronomical engine. Bound memory for long sessions.
    if(points.size>=4096)points.delete(points.keys().next().value);
    points.set(key,value);
    return value;
  }
  function state(i,t){return signOf(point(i,t));}
  function retro(i,t){return norm(point(i,t+HOUR)-point(i,t-HOUR)+180)-180<0;}
  function bisect(a,b,same){
    for(var j=0;j<18&&b-a>1000;j++){var mid=(a+b)/2;if(same(mid))a=mid;else b=mid;}
    return Math.round(b);
  }
  function boundary(i,ms,step,cap,direction){
    var s=state(i,ms),prev=ms;
    for(var j=1;j<=cap;j++){
      var next=ms+j*step*direction;
      if(state(i,next)!==s) return direction>0 ?
        bisect(prev,next,function(t){return state(i,t)===s;}) :
        bisect(next,prev,function(t){return state(i,t)!==s;});
      prev=next;
    }
    return null;
  }
  function phase(e){
    if(e<10||e>=350)return phaseNames[0];
    if(e<80)return phaseNames[1];
    if(e<100)return phaseNames[2];
    if(e<170)return phaseNames[3];
    if(e<190)return phaseNames[4];
    if(e<260)return phaseNames[5];
    if(e<280)return phaseNames[6];
    return phaseNames[7];
  }
  function remaining(to,ms){
    var hr=(to-ms)/HOUR;
    if(hr<1)return 'أقل من ساعة';
    var h=Math.ceil(hr),d=Math.floor(h/24),r=h%24;
    var days=d===1?'يوم':d===2?'يومين':d<=10?number.format(d)+' أيام':number.format(d)+' يومًا';
    var hours=r===1?'ساعة':r===2?'ساعتين':r<=10?number.format(r)+' ساعات':number.format(r)+' ساعة';
    return 'نحو '+(d?days:'')+(d&&r?' و':'')+(r?hours:'');
  }
  function topic(i,s){return houses[(s-i+12)%12];}
  function labelMoment(at,ms){return (at>ms?'تكتمل في ':'اكتملت في ')+fmt.format(at);}
  function peak(i,j,a,ms,windowHours){
    var f=function(t){return fold(point(i,t),point(j,t))-a;}, hits=[];
    // Crossings of a conjunction/opposition must use signed elongation.
    if(a===0||a===180)f=function(t){return norm(point(i,t)-point(j,t)-a+180)-180;};
    var step=windowHours<=24?2*HOUR:6*HOUR,prev=ms-windowHours*HOUR,v=f(prev);
    for(var t=prev+step;t<=ms+windowHours*HOUR;t+=step){
      var q=f(t);
      if(Math.abs(q-v)<180&&((q<0)!==(v<0)||q===0)){
        var negative=v<0;
        hits.push(bisect(prev,t,function(x){return (f(x)<0)===negative;}));
      }
      prev=t;v=q;
    }
    hits.sort(function(x,y){return Math.abs(x-ms)-Math.abs(y-ms);});
    return hits[0]||null;
  }
  function basePositions(ms){
    if(contextAt===ms&&contextMemo&&pointEngine===window.Astro&&pointAstronomy===window.Astronomy)return contextMemo;
    var positions=keys.map(function(_,i){return point(i,ms);}),moon=signOf(positions[0]);
    var from=boundary(0,ms,3*HOUR,30,-1),to=boundary(0,ms,3*HOUR,30,1);
    var a=norm(positions[0]-positions[1]);
    contextAt=ms;contextMemo={positions:positions,moon:moon,from:from,to:to,phase:phase(a),long:longCandidate(ms,positions)};
    return contextMemo;
  }
  function longCandidate(ms,pos){
    var result=[];
    for(var i=2;i<keys.length;i++){
      // A current retrograde is featured only near the beginning, not filler for months.
      if(retro(i,ms)&&!retro(i,ms-7*DAY)){
        (function(n){var at=bisect(ms-7*DAY,ms,function(t){return !retro(n,t);});
          result.push({type:'retro',i:n,when:at,score:82-(ms-at)/DAY});})(i);
      }
      if(i>=4&&state(i,ms)!==state(i,ms-7*DAY)){
        var from=boundary(i,ms,6*HOUR,28,-1);
        if(from)result.push({type:'ingress',i:i,when:from,score:72-(ms-from)/DAY});
      }
      if(i<5)continue;
      for(var j=2;j<i;j++){
        var sep=fold(pos[i],pos[j]), degree=[0,60,90,120,180].reduce(function(a,b){return Math.abs(sep-a)<Math.abs(sep-b)?a:b;});
        var orb=Math.abs(sep-degree);
        if(orb>.9)continue;
        var before=Math.abs(fold(point(i,ms-12*HOUR),point(j,ms-12*HOUR))-degree);
        var after=Math.abs(fold(point(i,ms+12*HOUR),point(j,ms+12*HOUR))-degree);
        if(Math.max(before,after)>1.8)continue;
        var exact=peak(j,i,degree,ms,36); if(!exact)continue;
        result.push({type:'long-angle',i:j,j:i,a:degree,orb:orb,peak:exact,approaching:after<orb,score:64-orb*5+(degree%90===0?5:0)});
      }
    }
    return result.sort(function(a,b){return b.score-a.score;});
  }
  function makeMoon(ms,idx,b){
    var current=b.moon, next=b.to?state(0,b.to+60000):null;
    var detail=b.phase+(b.to?' · يتبقّى '+remaining(b.to,ms):'');
    var movement=next!==null?'ينتقل إلى '+signs[next]+' في '+fmt.format(b.to)+'. ':'';
    return {id:'moon',badge:'القمر الآن',title:'القمر في '+signs[current],meta:detail,
      lead:movement+'في قراءة برجك، يلفت الانتباه إلى '+topic(idx,current)+'.',sky:[[current,'moon']],
      lines:[b.phase+'.',b.from?'دخل برج '+signs[current]+' في '+fmt.format(b.from)+'.':'',movement,
        b.from&&b.to?'مدة مروره في هذا البرج في هذه الدورة: '+remaining(b.to,b.from)+'.':'',
        'في قراءة برجك، يلفت الانتباه إلى '+topic(idx,current)+'.']};
  }
  function makeAngle(ms,idx,b,def,slow){
    var i=def.i,j=def.j,a=def.a,sg=signOf(b.positions[i]),other=signOf(b.positions[j]);
    var at=slow ? def.peak : peak(i,j,a,ms,18), peakLabel=at?labelMoment(at,ms):'على بُعد '+number.format(def.orb)+'° من الدقّة';
    var h=topic(idx,sg), h2=topic(idx,other);
    var focus='في قراءة برجك، تبرز الزاوية '+h+(h2!==h?' و'+h2:'')+'.';
    return {id:(slow?'long-angle':'quick')+':'+i+':'+j+':'+a,badge:slow?'زاوية ممتدة':'زاوية حاضرة',
      title:angles[a]+' '+names[i]+' مع '+names[j],meta:peakLabel,lead:focus,sky:[[sg,keys[i]],[other,keys[j]]],
      lines:[peakLabel+'.','الفارق عن الدقّة عند اللحظة المعروضة: '+number.format(def.orb)+'°. موعد الاكتمال لا يعني انتهاء الزاوية.',focus]};
  }
  function quickOrSky(ms,idx,b){
    var best=null;
    for(var i=1;i<keys.length;i++){
      var sep=fold(b.positions[0],b.positions[i]);
      [0,60,90,120,180].forEach(function(a){var orb=Math.abs(sep-a);if(orb<=4&&(!best||orb<best.orb))best={i:0,j:i,a:a,orb:orb};});
    }
    if(best)return makeAngle(ms,idx,b,best,false);
    var sg=signOf(b.positions[1]),focus='في قراءة برجك، يمرّ التركيز هذا اليوم على '+topic(idx,sg)+'.';
    return {id:'solar-context',badge:'سياق اليوم',title:'الشمس في '+signs[sg],meta:'خلفية اليوم · موضع الشمس',lead:focus,sky:[[sg,'sun']],
      lines:[focus,'هذا الموضع خلفية للقراءة، وليس حدثًا يبدأ أو يكتمل في هذا اليوم.']};
  }
  function buildLong(ms,idx,b,avoid){
    var e=b.long.find(function(d){
      if(!avoid)return true;
      if(d.type==='retro'&&avoid.kind==='station'&&avoid.i===d.i)return false;
      if(d.type==='ingress'&&avoid.kind==='ingress'&&avoid.i===d.i)return false;
      return !(d.type==='long-angle'&&avoid.kind==='aspect'&&avoid.i===d.i&&avoid.j===d.j&&Math.min(avoid.degree,360-avoid.degree)===d.a);
    });
    if(!e)return null;
    if(e.type==='long-angle')return makeAngle(ms,idx,b,e,true);
    var s=signOf(b.positions[e.i]),name=names[e.i],focus='في قراءة برجك، يبرز موضوع '+topic(idx,s)+'.',ingress=e.type==='ingress';
    var timing=ingress?'دخل البرج في '+dayFmt.format(e.when):'بدأ التراجع في '+dayFmt.format(e.when);
    var end=null;
    // A short bounded search supplies the next actual exit when it is near enough.
    if(ingress)end=boundary(e.i,ms,(e.i===4?2:5)*DAY,e.i===4?200:180,1);
    var exit=end?' موعد خروجه التالي: '+dayFmt.format(end)+'.':'';
    return {id:e.type+':'+e.i,badge:ingress?'عبور ممتد':'تراجع جارٍ',
      title:ingress?name+' في '+signs[s]:'تراجع '+name+' في '+signs[s],
      meta:timing,lead:(exit?exit.trim()+' ':'')+focus,sky:[[s,keys[e.i]]],
      lines:[timing+'.',exit,focus,ingress?'موعد الخروج يصف انتقال الكوكب إلى برج آخر، وليس ذروة تأثير شخصي.':'تراجع ظاهر في حركة الكوكب، ولا يحدد فترة شخصية من خريطة الميلاد.']};
  }
  window.AqHomeForecastContext={
    cards:function(ms,idx,avoid){var b=basePositions(ms);return {moon:makeMoon(ms,idx,b),quick:avoid?null:quickOrSky(ms,idx,b),long:buildLong(ms,idx,b,avoid)};},
    byId:function(ms,idx,id){
      var b=basePositions(ms);
      if(id==='moon')return makeMoon(ms,idx,b);
      if(id==='solar-context'||/^quick:/.test(id)){
        var q=quickOrSky(ms,idx,b);return q.id===id?q:null;
      }
      for(var n=0;n<b.long.length;n++){
        var d=b.long[n],key=d.type==='long-angle'?'long-angle:'+d.i+':'+d.j+':'+d.a:d.type+':'+d.i;
        if(key!==id)continue;
        return buildLong(ms,idx,{positions:b.positions,long:[d]},null);
      }
      return null;
    }
  };
})();
