'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const sb={module:{exports:{}},window:{},console,Date,Math,Intl};
vm.createContext(sb);
vm.runInContext(read('astronomy.min.js'),sb);sb.Astronomy=sb.window.Astronomy;
vm.runInContext(read('assets/js/astro-engine.js')+'\nwindow.Astro = Astro;',sb);
const A=sb.window.Astro;
vm.runInContext(read('assets/js/vedic-extras.js'),sb);
vm.runInContext(read('assets/js/vedic-compat-core.js'),sb);
const V=sb.window.AqVedic,C=sb.window.AqVedicCompat;
test('Cairo spring-forward rejects nonexistent local midnight; NY rejects gap and fold',()=>{
 assert.throws(()=>A.localToUtcMs(2026,4,24,0,30,'Africa/Cairo'),e=>e.code==='NONEXISTENT_LOCAL_TIME');
 assert.throws(()=>A.localToUtcMs(2026,3,8,2,30,'America/New_York'),e=>e.code==='NONEXISTENT_LOCAL_TIME');
 assert.throws(()=>A.localToUtcMs(2026,11,1,1,30,'America/New_York'),e=>e.code==='AMBIGUOUS_LOCAL_TIME');
 assert.equal(A.localToUtcMs(2026,11,1,1,30,'America/New_York','later')-A.localToUtcMs(2026,11,1,1,30,'America/New_York','earlier'),3600000);
 assert.equal(A.localToUtcMs(2026,4,24,1,30,'Africa/Cairo'),Date.parse('2026-04-23T22:30:00Z'));
 assert.equal(A.localToUtcMs(2026,1,15,12,0,'Asia/Kathmandu'),Date.parse('2026-01-15T06:15:00Z'));
 assert.throws(()=>A.localToUtcMs(2026,2,30,12,0,'UTC'));
});
test('one geocentric Lahiri engine: chart and direct ephemeris agree at four dates',()=>{
 for(const date of ['1962-07-04T03:20:00Z','1985-02-28T23:55:00Z','1999-09-25T09:00:00Z','2012-02-29T05:05:00Z']){
 const utcMs=Date.parse(date),ch=A.chart({utcMs,lat:0,lon:0,known:false}),sky=A.vedicSky(utcMs);
 for(const b of sky.bodies){const x=ch.bodies.find(x=>x.key===b.key);assert.ok(Math.abs(A.d180(x.lon-b.lon))<1e-7,b.key);}
 assert.equal(A.lahiriAyanamsa(ch.jde),A.lahiriAyanamsa(sky.jde));
 }
});
test('compatibility: 27 Yoni placements, missing Lagna, Vashya splits, directional Gana, Dasha Dina',()=>{
 const expected=[0,1,2,3,3,4,5,2,5,6,6,7,8,9,8,9,10,10,4,11,12,11,13,0,13,7,1];
 for(let i=0;i<27;i++)assert.equal(C.person({moon:(i+0.5)*360/27}).yoni,expected[i]);
 const p=(moon,extra={})=>({moon,known:true,asc:moon,mars:moon,jupiter:moon,...extra});
 const row=(a,b,id,opt)=>C.compute(a,b,opt).ashtakoot.rows.find(r=>r.id===id).pts;
 assert.equal(C.person(p(254.999)).vashya,1);assert.equal(C.person(p(255)).vashya,0);
 assert.equal(C.person(p(284.999)).vashya,0);assert.equal(C.person(p(285)).vashya,2);
 assert.equal(C.person(p(30,{known:false,asc:null})).manglik.present,true);
 assert.equal(C.person(p(30,{known:false,asc:null})).manglik.complete,false);
 const a=p(1),b=p(15);assert.equal(row(a,b,'gana',{groomIsA:true}),5);assert.equal(row(a,b,'gana',{groomIsA:false}),6);
 assert.equal(typeof C.compute(a,b).dashakoot.rows.find(r=>r.id==='dina').ok,'string');
 for(let i=0;i<108;i++)for(let j=0;j<108;j++){
 const x=p((i+0.5)*360/108),y=p((j+0.5)*360/108),r=C.compute(x,y);
 assert.equal(r.ashtakoot.rows.length,8);assert.ok(r.ashtakoot.total>=0&&r.ashtakoot.total<=36);
 assert.equal(r.ashtakoot.total,r.ashtakoot.rows.reduce((s,k)=>s+k.pts,0));
 for(const k of r.ashtakoot.rows)assert.ok(k.pts>=0&&k.pts<=k.max);
 }
});
test('Vimshottari wraps longitude and each subperiod ends exactly at parent boundary',()=>{
 const birth=Date.parse('2000-01-01T00:00:00Z'),m=V.dashas(360,birth);
 assert.equal(m[0].lord,0);assert.equal(m[0].s,birth);
 for(const d of m){const subs=V.antars(d);assert.equal(subs[0].s,d.s);assert.equal(subs[8].e,d.e);for(let i=1;i<9;i++)assert.equal(subs[i].s,subs[i-1].e);}
});
test('Sade Sati interruption: Aquarius Moon July 2027 is outside, intervals are not merged',()=>{
 const src=read('assets/js/vedic-hub.js').match(/function sadeCycles\(L\) \{[\s\S]*?\n  \}/)[0];
 const now=Date.parse('2027-07-26T12:00:00Z');
 const context={window:{AqEam:{norm:A.norm,siderealLongitudeAt:A.siderealLongitudeAt}},Date:{now:()=>now},Math,Map};
 const r=vm.runInNewContext('('+src+')({ch:{bodies:[{key:"moon",lon:315}]}})',context);
 assert.equal(r.active,-1);
 const cycle=r.cl.find(c=>c.s<=now&&now<c.e);
 assert.ok(cycle,'cycle spans retrograde interruption');
 assert.ok(!cycle.ph.flat().some(p=>p.s<=now&&now<p.e));
 assert.ok(cycle.ph.some(p=>p.length>1));
});
test('actual browser bundle contains calculation changes, paid core byte-identical',()=>{
 const outer=read('assets/js/aq-bundle-7-7c0095ea3d.js'),dist=read('assets/dist/aq-bundle-js2-bdeaca2ae4.js');
 const source=read('assets/js/astro-engine.js').match(/const Astro = \(\(\) => \{[\s\S]*?\n\}\)\(\);/)[0];
 assert.ok(dist.includes(source));assert.ok(outer.includes('revision:\'lahiri-mean-v2\''));
 assert.equal(read('assets/js/year2027-core.js'),read('supabase/functions/_shared/year2027-core.js'));
 assert.ok(read('supabase/functions/_shared/astro-engine.js').includes(source));
});
test('published 16-varga worked reference + every supported division on both sides of boundaries',()=>{
 // Independent public worked example: Astrolguru 14°25' Cancer (Parashara).
 const worked={1:3,2:3,3:7,4:6,7:0,9:7,10:3,12:8,16:7,20:9,24:2,27:9,30:11,40:1,45:9,60:7};
 for(const [n,sg] of Object.entries(worked))assert.equal(V.div(90+14+25/60,+n),sg,'D'+n);
 const sizes=[1,2,3,4,5,6,7,8,9,10,11,12,16,20,24,27,30,40,45,60];
 for(const n of sizes)for(let s=0;s<12;s++){
   const thresholds=n===30?(s%2?[0,5,12,20,25,30]:[0,5,10,18,25,30]):Array.from({length:n+1},(_,j)=>30*j/n);
   for(let j=1;j<thresholds.length;j++){
     const t=30*s+thresholds[j],a=V.div(t-1e-5,n),b=V.div(t+1e-5,n);
     assert.ok(Number.isInteger(a)&&a>=0&&a<12);assert.ok(Number.isInteger(b)&&b>=0&&b<12);
     if(j<thresholds.length-1)assert.notEqual(a,b,'D'+n+' boundary '+t);
   }
 }
});
test('same server and browser ephemeris, shared annual model, station and ingress checks',async()=>{
 const {default:S}=await import('../supabase/functions/_shared/astro-engine.js');
 const {ayanamsa,dashas,antars}=await import('../supabase/functions/_shared/vedic-engine.js');
 const utcMs=Date.parse('1985-02-28T23:55:00Z'),opts={utcMs,lat:51.5,lon:-0.1,known:true,hs:'whole'};
 const ch=A.chart(opts),serverChart=S.chart(opts);
 assert.equal(serverChart.asc,ch.asc);
 for(const k of ['sun','moon','mars','mercury','jupiter','venus','saturn','node'])assert.equal(S.siderealLongitudeAt(k,utcMs),A.siderealLongitudeAt(k,utcMs));
 assert.equal(ayanamsa(ch.jde),A.lahiriAyanamsa(ch.jde));
 const moon=A.siderealLongitudeAt('moon',utcMs);
 assert.equal(JSON.stringify(dashas(moon,utcMs)),JSON.stringify(V.dashas(moon,utcMs)));
 assert.equal(JSON.stringify(antars(dashas(moon,utcMs)[0])),JSON.stringify(V.antars(V.dashas(moon,utcMs)[0])));
 vm.runInContext(read('assets/js/year2027-core.js'),sb);
 const R=sb.window.AqYear2027Core;
 const E={ayanamsa:A.lahiriAyanamsa,siderealLongitudeAt:A.siderealLongitudeAt,siderealChart:({ch})=>({...ch,asc:A.norm(ch.asc-A.lahiriAyanamsa(ch.jde)),bodies:ch.bodies.map(b=>({...b,lon:A.norm(b.lon-A.lahiriAyanamsa(ch.jde))}))})};
 const out=R.compute({utcMs,ch},E,V);
 assert.equal(out.revision,'lahiri-mean-v2');assert.ok(out.stations.length>=10);assert.ok(out.hits.length>100);
 for(const k of R.KEYS)for(const seg of out.segs[k].slice(1)){
   const key=k==='rahu'||k==='ketu'?'node':k;
   const at=t=>Math.floor(A.norm(A.siderealLongitudeAt(key,t)+(k==='ketu'?180:0))/30);
   assert.equal(at(seg.s+2000),seg.sign);assert.notEqual(at(seg.s-2000),seg.sign);
 }
 for(const st of out.stations){
   const v=t=>A.d180(A.siderealLongitudeAt(st.planet,t+3600000)-A.siderealLongitudeAt(st.planet,t-3600000));
   assert.equal(v(st.t+3600000)>0,st.direct);assert.notEqual(v(st.t-3600000)>0,st.direct);
 }
 for(const hit of out.hits)assert.ok(hit.orb<0.0002);
});

test('native and direct Vedic routes load versioned shared scripts without stale content fingerprints',()=>{
 const re=/(assets\/(?:dist\/aq-bundle-js2-bdeaca2ae4\.js|js\/(?:aq-bundle-7-7c0095ea3d\.js|aq-native-runtime-7\.min\.js|vedic-compat-(?:core|data|ui)\.js|vedic-match(?:-texts)?\.js|vedic-direct-route(?:-native)?\.js|astro-engine\.js|vedic-forecast-engine\.js|year2027-core\.js)))(?:\?v=([^"'\s<>]+))?/g;
 // The Home entry has content fingerprints; native/legacy routes still have
 // deliberately distinct cache labels from their own deployed loaders. Bare
 // path references in present() are checks, not requests.
 const legacy=require('./helpers/production-page').productionPage().shell;
 const allowed=new Map();
 function allow(file,version){assert.ok(version,file+' missing release');if(!allowed.has(file))allowed.set(file,new Set());allowed.get(file).add(version);}
 for(const m of legacy.matchAll(re))allow(m[1],m[2]);
 const loader=read('assets/js/vedic-direct-route.js');
 for(const m of loader.matchAll(re))if(m[2])allow(m[1],m[2]);
 // The already published native navigation repair deliberately has its own
 // cache label for the exact same runtime file.
 allow('assets/js/aq-bundle-7-7c0095ea3d.js','20261222-nav-stable');
 const crypto=require('node:crypto');
 function verify(file,version,origin){
   assert.ok(version,origin+' '+file+' missing release');
   assert.ok(fs.existsSync(path.join(__dirname,'..',file)),origin+' '+file+' missing file');
   if(version.startsWith('sha256-')){
     const bytes=fs.readFileSync(path.join(__dirname,'..',file));
     assert.equal(version,'sha256-'+crypto.createHash('sha256').update(bytes).digest('hex').slice(0,16),origin+' stale content fingerprint '+file);
   }else assert.ok(allowed.get(file)?.has(version),origin+' unknown native release '+file+' '+version);
 }
 for(const f of ['vedic-compat-core','vedic-compat-data','vedic-compat-ui','vedic-match','vedic-match-texts'])assert.ok(allowed.has('assets/js/'+f+'.js'));
 assert.ok(allowed.has('assets/dist/aq-bundle-js2-bdeaca2ae4.js'));
 const dirs=fs.readdirSync(path.join(__dirname,'..'),{withFileTypes:true}).filter(d=>d.isDirectory()&&(/^(vedic-|synastry$|natal-chart$)/.test(d.name))).map(d=>path.join(d.name,'index.html')).filter(p=>p!=='vedic-maps/index.html'&&p!=='vedic-gemstones/index.html'&&p!=='vedic-lab/index.html'&&p!=='vedic-numerology/index.html'&&fs.existsSync(path.join(__dirname,'..',p)));
 assert.ok(dirs.length>=30);
 for(const f of [legacy,...dirs.map(read)]){
   const matches=[...f.matchAll(re)];assert.ok(matches.length>0,'missing native runtime');
   const counts=new Map();
   for(const m of matches){verify(m[1],m[2],'native markup');counts.set(m[1],(counts.get(m[1])||0)+1);}
   assert.equal(counts.get('assets/dist/aq-bundle-js2-bdeaca2ae4.js'),1,'duplicate or missing core');
   assert.equal((counts.get('assets/js/aq-bundle-7-7c0095ea3d.js')||0)+(counts.get('assets/js/aq-native-runtime-7.min.js')||0),1,'duplicate or missing shared runtime');
 }
 // Indian numerology is a separate date/name tool without an ephemeris.
 // Validate every local fingerprint and ensure the native astrology runtime
 // is not loaded; the dedicated browser workflow tests this actual form.
 const num=read('vedic-numerology/index.html');
 assert.equal([...num.matchAll(re)].length,0,'Indian numerology must not mount a native astrology runtime');
 for(const f of ['assets/css/vedic-numerology.css','assets/js/vedic-numerology-core.js','assets/js/vedic-numerology-readings.js','assets/js/vedic-numerology-ui.js','assets/css/aq-numerology-native-layout.css','assets/js/aq-numerology-native-layout.js']){
   const marker='/'+f+'?v=sha256-',offset=num.indexOf(marker);
   assert.ok(offset>=0,'Indian numerology missing fingerprint '+f);
   assert.equal(num.slice(offset+marker.length,offset+marker.length+16),crypto.createHash('sha256').update(fs.readFileSync(path.join(__dirname,'..',f))).digest('hex').slice(0,16),'Indian numerology stale fingerprint '+f);
 }
 // The dedicated gemstone route is a standalone calculator, not a native shell.
 // Check the same shared-engine fingerprint contract and its explicit dependency
 // order without forcing the large native rendering bundle into this route.
 const gem=read('vedic-gemstones/index.html');
 const shared=[...gem.matchAll(re)];
 assert.equal(shared.length,1,'gemstone calculator must load only its standalone shared ephemeris core');
 assert.equal(shared[0][1],'assets/js/astro-engine.js');
 verify(shared[0][1],shared[0][2],'gemstone standalone');
 const gems=['assets/css/vedic-gemstones.css','assets/js/vedic-gemstones-engine.js','assets/js/vedic-gemstones-ui.js'];
 for(const file of gems){
   const marker='/'+file+'?v=sha256-',offset=gem.indexOf(marker);
   assert.ok(offset>=0,'missing standalone fingerprint '+file);
   assert.equal(gem.indexOf(marker,offset+marker.length),-1,'duplicate standalone asset '+file);
   verify(file,'sha256-'+gem.slice(offset+marker.length,offset+marker.length+16),'gemstone standalone');
 }
 const dependencies=['/assets/js/public-birth-places.js','/astronomy.min.js','/assets/js/astro-engine.js','/assets/js/vedic-gemstones-engine.js','/assets/js/vedic-gemstones-ui.js'];
 const positions=dependencies.map(d=>gem.indexOf('src="'+d));
 assert.ok(positions.every((p,i)=>p>=0&&(i===0||p>positions[i-1])),'gemstone dependency order');

 // The retired educational lab must not load a calculator or training script.
 const lab=read('vedic-lab/index.html');
 assert.match(lab,/<meta name="robots" content="noindex,follow">/);
 assert.match(lab,/<meta http-equiv="refresh" content="0;url=\/vedic-chart\/">/);
 assert.doesNotMatch(lab,/<script\b/);
 assert.ok(!fs.existsSync(path.join(__dirname,'..','vedic-lab/core.js')));
 assert.ok(!fs.existsSync(path.join(__dirname,'..','vedic-lab/lab.js')));
 const loadCalls=[...loader.matchAll(re)].filter(m=>m[2]);
 assert.equal(loadCalls.length,2,'fallback must load exactly the core and runtime');
 assert.match(loadCalls[0][1],/aq-bundle-js2/);assert.match(loadCalls[1][1],/aq-bundle-7/);
 for(const m of loadCalls)verify(m[1],m[2],'direct fallback');
 const nativeLoader=read('assets/js/vedic-direct-route-native.js');
 assert.match(nativeLoader,/present\('\/assets\/js\/aq-native-runtime-7\.min\.js'\)/,'optimized native runtime detected without duplication');
 const nativeCalls=[...nativeLoader.matchAll(re)].filter(m=>m[2]);
 assert.equal(nativeCalls.length,2,'native fallback still loads exactly core and original runtime');
 for(const m of nativeCalls)verify(m[1],m[2],'native direct fallback');
});
test('strict Tamil Porutham: independent worked example, gender order, all 11664 pada pairs',()=>{
 // Navatara published worked example Pushya bride, Ashwini groom, and exhaustive published proportions.
 // https://navatara.in/learn/10-porutham-explained
 const p=(n,g)=>({moon:n,gender:g,known:true,asc:n,mars:n,jupiter:n});
 const worked=C.compute(p(1,'male'),p(100,'female')).dashakoot;
 const statuses=Object.fromEntries(worked.rows.map(r=>[r.id,r.ok]));
 assert.equal(JSON.stringify(statuses),JSON.stringify({dina:'no',gana:'yes',mahendra:'no',deergha:'yes',yoni:'yes',rasi:'yes',adhipati:'yes',vasya:'no',rajju:'yes',vedha:'yes'}));
 assert.equal(worked.yes,7);assert.equal(worked.method,'tamil-strict-v1');
 const reversed=C.compute(p(100,'female'),p(1,'male')).dashakoot;
 assert.equal(JSON.stringify(reversed),JSON.stringify(worked));
 assert.equal(C.compute(p(100,''),p(1,'male')).ashtakoot.groom,'b');
 assert.equal(C.compute(p(100,'female'),p(1,'')).ashtakoot.groom,'b');
 const partial=C.compute(p(100,'female'),p(260,'male')).dashakoot;
 assert.equal(partial.rows.find(r=>r.id==='rajju').ok,'no');assert.equal(partial.rows.find(r=>r.id==='vedha').ok,'no');assert.equal(partial.gates.length,2);
 const at=(nak)=>(nak+.5)*360/27;
 const incompatible=[[0,17],[1,16],[2,15],[3,14],[5,21],[6,20],[7,19],[8,18],[9,26],[10,25],[11,24],[12,23],[4,13],[4,22],[13,22]];
 for(const [a,b] of incompatible)for(const order of [[a,b],[b,a]]){
   const r=C.compute(p(at(order[0]),'female'),p(at(order[1]),'male')).dashakoot;
   assert.equal(r.rows.find(x=>x.id==='vedha').ok,'no');assert.equal(r.rows.find(x=>x.id==='rajju').ok,'no');
 }
 const counts={},grades={};let both=0,perfect=0;
 for(let i=0;i<108;i++)for(let j=0;j<108;j++){
   const r=C.compute(p((i+.5)*360/108,'female'),p((j+.5)*360/108,'male')).dashakoot;
   assert.equal(r.rows.length,10);assert.equal(r.yes,r.rows.filter(x=>x.ok==='yes').length);
   for(const row of r.rows){assert.ok(row.ok==='yes'||row.ok==='no',row.id);counts[row.id]=(counts[row.id]||0)+(row.ok==='yes'?1:0);}
   const m=r.rows.find(x=>x.id==='mahendra');assert.equal(m.ok,[4,7,10,13,16,19,22,25].includes(m.c)?'yes':'no');
   if(!r.gates.length)both++;if(r.yes===10)perfect++;
   grades[r.grade]=(grades[r.grade]||0)+1;
 }
 const percentages=Object.fromEntries(Object.entries(counts).map(([k,n])=>[k,+((n/11664)*100).toFixed(1)]));
 assert.deepEqual(percentages,{dina:55.6,gana:55.6,mahendra:29.6,deergha:51.9,yoni:92.9,rasi:63.5,adhipati:63.9,vasya:23.6,rajju:79,vedha:95.9});
 assert.equal(both,9216);assert.equal(+(perfect/11664*100).toFixed(1),0.4);
 assert.equal(+(grades['قوي']/11664*100).toFixed(1),35.2);assert.equal(+(grades['متوسط']/11664*100).toFixed(1),38.2);
 assert.equal(+((grades['ضعيف']+grades['مراجعة راجو أو فيدها'])/11664*100).toFixed(1),26.7);
 console.log('Tamil 10 Porutham benchmark: 11664 pairs, all ten independent proportions match:',percentages);
});

test('birth time: 102 independent Python zoneinfo fixtures; reject ambiguous/nonexistent birth time',()=>{
 const cases=JSON.parse(read('tests/fixtures/vedic-birth-time-iana.json'));
 assert.equal(cases.length,102);
 for(const [tz,y,m,d,h,min,expected] of cases){
   const msg=[tz,y,m,d,h,min].join(' ');
   if(expected.length===0) assert.throws(()=>A.localToUtcMs(y,m,d,h,min,tz),e=>e.code==='NONEXISTENT_LOCAL_TIME',msg);
   else if(expected.length===2){
     assert.throws(()=>A.localToUtcMs(y,m,d,h,min,tz),e=>e.code==='AMBIGUOUS_LOCAL_TIME',msg);
     assert.equal(A.localToUtcMs(y,m,d,h,min,tz,'earlier'),expected[0],msg);
     assert.equal(A.localToUtcMs(y,m,d,h,min,tz,'later'),expected[1],msg);
   }else assert.equal(A.localToUtcMs(y,m,d,h,min,tz),expected[0],msg);
 }
});
test('manual birth inputs share the civil calendar validator and bound the offset',()=>{
 for(const f of ['assets/js/inline/page-06.js','assets/dist/aq-bundle-js2-bdeaca2ae4.js','assets/js/vedic-match.js']){
   const s=read(f),n=f.endsWith('vedic-match.js')?1:2;
   assert.equal((s.match(/Math\.abs\(off\) > 14/g)||[]).length,n,f);
   assert.equal((s.match(/(?:window\.)?Astro\.localToUtcMs\(y, m, d, hh, mm, ['"]UTC['"]\) - off \* 3600000/g)||[]).length,n,f);
   assert.ok(!s.includes('utcMs = Date.UTC(y, m - 1, d, hh, mm) - off * 3600000;'),f);
 }
 assert.equal(A.localToUtcMs(1999,9,25,7,16,'UTC')-3*3600000,Date.parse('1999-09-25T04:16:00Z'));
 assert.throws(()=>A.localToUtcMs(2001,2,29,7,16,'UTC'));
 assert.throws(()=>A.localToUtcMs(2000,2,29,24,0,'UTC'));
});


test('pinned Astronomy Engine binary is identical in browser and server',()=>{
 const crypto=require('node:crypto'),browser=read('astronomy.min.js'),server=read('supabase/functions/_shared/astronomy-engine.js');
 assert.equal(crypto.createHash('sha256').update(browser).digest('hex'),'d1b3ab4b86aa409f78c0f0d95162a847496cba7e938eb6f4712cf9c1c45f4a2e');
 assert.ok(server.includes(browser),'Server astronomy engine must include the pinned browser library unchanged');
});
test('Vedic sidereal chart refuses fallback and verifies original unrounded longitudes',()=>{
 const f='assets/js/extended-astro-charts.js';
 const extract=s=>s.match(/function siderealChart\(natal\)\{[\s\S]*?\n  \}/)[0];
 const src=extract(read(f));assert.equal(extract(read('assets/js/aq-bundle-7-7c0095ea3d.js')),src);
 const sidereal=vm.runInNewContext('('+src+')',{Astro:A,ayanamsa:A.lahiriAyanamsa,norm:A.norm,Math,Number,Array});
 for(const d of ['1900-01-01T12:00:00Z','1950-07-01T01:00:00Z','1999-09-25T04:16:00Z','2026-12-21T00:00:00Z','2100-12-31T23:59:00Z']){
   const utcMs=Date.parse(d),ch=A.chart({utcMs,lat:30,lon:31,known:true,hs:'whole'});
   assert.ok(Number.isFinite(sidereal({utcMs,ch}).asc));
   assert.ok(Number.isFinite(sidereal({ch}).asc));
   const wrong={...ch,bodies:ch.bodies.map(b=>b.key==='moon'?{...b,lon:b.lon+0.01}:b)};
   assert.throws(()=>sidereal({utcMs,ch:wrong}),/تعذر التحقق/);
 }
 const utcMs=Date.parse('1999-09-25T04:16:00Z'),ch=A.chart({utcMs,lat:30,lon:31,known:true,hs:'whole'});
 const previous=sb.Astronomy;try{sb.Astronomy=undefined;assert.throws(()=>sidereal({utcMs,ch}),/تعذر حساب/);}finally{sb.Astronomy=previous;}
 assert.ok(read('assets/js/vedic-match.js').includes('window.Astro.vedicSky(utcMs);'));
});

test('Retired public Vedic expert mode has no active launchers, private notes requests or setter',()=>{
 for(const asset of ['assets/js/vedic-hub.js','assets/js/aq-bundle-7-3abbe1f5c1.js','assets/js/aq-bundle-7-edea3c8785.js','assets/js/aq-bundle-7-c47ce79e01.js','assets/js/aq-bundle-7-7c0095ea3d.js','assets/js/aq-year27-native-core-3e98bfda6b.js','assets/dist/aq-bundle-defer-ed6c262044-fc6.js','assets/js/aq-native-runtime-7.min.js']){
  const body=read(asset);
  assert.doesNotMatch(body,/expert_notes|expertCard|vh-ex-slot|AqVedicExpert\s*=(?!=)/,asset);
 }
});
