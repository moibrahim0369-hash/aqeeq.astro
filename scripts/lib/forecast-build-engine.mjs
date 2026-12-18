import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

// Delegate all written forecasts, astronomy and ranking to the existing browser scripts.
export function loadForecastBuildEngine(root) {
  const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const c=vm.createContext({Intl,URLSearchParams,location:{pathname:'/build-forecast-events/',search:'',hash:''},setInterval:()=>0,setTimeout:()=>0,document:{getElementById:id=>id==='dfx-standalone'?{}:null}});
c.window=c;
c.AqDay={get:()=>Date.now(),set:()=>{},on:()=>{},isSet:()=>false};
for(const file of ['astronomy.min.js','assets/js/astro-engine.js','assets/js/forecast-constellations.js','assets/js/transit-articles.js','assets/js/forecast-day-highlights.js','assets/js/home-forecast-context.js']){
  vm.runInContext(read(file),c,{filename:file});
}
// Inject a build-only entry at the reader's UI dispatch; do not maintain a copy of
// the ephemeris, generated paragraphs or reading-card selection code.
const source=read('assets/js/home-daily-moonly.js');
const marker='  function startForecastMount() {';
if(source.split(marker).length!==2)throw Error('Forecast reader build entry moved');
const hooks=`
  window.AqBuildEventReading={
    names:DS,
    daily:function(ms,idx){
      var prior=dsign,old=forecastCardAt;
      dsign=idx;forecastCardAt=ms;
      try {
        var c=dailyCard(idx,1);
        return {title:c.title,tag:c.tag,lead:c.lead,body:paras(c.more||[]),extra:c.html||'',facts:c.pre||'',at:ms};
      } finally {dsign=prior;forecastCardAt=old;}
    },
    get:function(ms,idx){
      var prior=dsign, old=forecastCardAt;
      dsign=idx; forecastCardAt=ms;
      try {
        var highlights=highlightItems(ms,idx),
            featured=highlights[0],
            ctx=window.AqHomeForecastContext.cards(ms,idx,featured&&featured.source),
            items=[ctx.moon,ctx.quick,ctx.long].filter(Boolean);
        return {events:highlights.map(function(item){
          return {key:item.event,kind:'highlight',slug:item.source.kind,
            at:item.source.at,source:item.source,title:item.title,tag:item.tag,
            lead:item.lead,body:paras(item.more.concat(eventReadingParts(item.source,idx,false,true))),cover:item.cover,sky:item.sky,
            art:homeSkyArt(item.sky,homeAspectDegree(item.source.degree),item.phase?'phase':item.source.kind==='aspect'?'angle':item.source.kind==='ingress'?'sign':'planet',item.phase)};
        }),contexts:items.map(function(info){
          var r=contextReading(ms,idx,info.id);
          if(!r)throw new Error('Existing context is missing: '+info.id);
          return {key:info.id,kind:'context',at:ms,title:r.title,tag:r.tag,
            lead:r.lead,body:paras(r.more),cover:r.cover,sky:info.sky,
            art:homeSkyArt(info.sky,homeAspectDegree(Number(info.id.split(':')[3])),/^(?:quick|long-angle):/.test(info.id)?'angle':info.id==='moon'?'phase':/^ingress:/.test(info.id)?'sign':'planet',info.id==='moon'?info.meta.split(' · ')[0]:'')};
        })};
      } finally { dsign=prior;forecastCardAt=old; }
    }
  };
  return;
`;
vm.runInContext(source.replace(marker,hooks+'\n'+marker),c,{filename:'home-daily-moonly.js'});
const build=c.AqBuildEventReading;
if(!build||!c.AqTransit||!c.Astro||!c.Astronomy)throw Error('The actual site forecast engine did not load');
  return build;
}
