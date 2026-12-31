import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const script=fs.readFileSync(new URL('../assets/js/home-light-fetch.js',import.meta.url),'utf8');

test('cold home holds hidden interpretation and article fetches until their own interaction',async()=>{
  const called=[], listeners={}; const location={pathname:'/',hash:'',origin:'https://aqeeqastro.com',href:'https://aqeeqastro.com/',search:''};
  const window={fetch:(url)=>{called.push(url);return Promise.resolve({url});},addEventListener:(name,fn)=>{listeners[name]=fn;}};
  vm.runInNewContext(script,{window,location,URL,Promise,setTimeout});
  const catalog=window.fetch('assets/data/featured-content.json?v=9');
  const sky=window.fetch('/assets/data/sky-readings/PH.json');
  const vedic=window.fetch('assets/data/vedic/chart-readings.json?v=1');
  await window.fetch('/version.json');
  assert.deepEqual(called,['/version.json']);
  // A menu/header click should not activate expensive libraries.
  listeners.click({target:{closest:()=>null}});
  assert.equal(called.length,1);
  // Search releases catalog only; detailed reading releases sky only.
  const mk=(wanted)=>({target:{closest:(sel)=>sel.includes(wanted)?{}:null}});
  listeners.click(mk('.aq-strip-search'));
  assert.equal((await catalog).url,'assets/data/featured-content.json?v=9');
  assert.equal(called.length,2);
  listeners.click(mk('.dfx-daily'));
  await window.AqHomeDemand.release('sky');
  assert.equal((await sky).url,'/assets/data/sky-readings/PH.json');
  assert.equal(called.length,3);
  location.hash='#chart';listeners.hashchange();
  assert.equal((await vedic).url,'assets/data/vedic/chart-readings.json?v=1');
  assert.equal(called.length,4);
});

test('Home excludes legacy-only styles but native generation restores their original tags', async () => {
  const {execFileSync}=await import('node:child_process');
  const out=execFileSync('python',['-c',`import sys; sys.path.insert(0,'scripts');from home_runtime_shell import restore_native_shell;print(restore_native_shell(open('index.html').read()))`],{maxBuffer:10*1024*1024}).toString();
  assert.doesNotMatch(out,/aq-home-tool-css-|aq-home-base-demand-|aq-home-base-fallback-|aq-home-base-[12]\.css|aq-home-early-|aq-home-nav-demand|aq-home-minified-demand-|aq-home-legacy-panels-demand|aq-home-panel-|aq-home-core\.min\.js|aq-home-runtime-7\.min\.js/);
  for(const name of ['aq-bundle-1-37dac89bcd.css','aq-bundle-2-eeba0065cc.css','aq-bundle-3-5e3b81ca14.css','aq-bundle-5-b28f25659e.css','aq-bundle-6-d95326a938.css','vedic-editorial-guides.css','matrix-route-polish.css','vedic-match.css'])assert.ok(out.includes(name),name);
});


test('legacy-only panels are never downloaded by bare Home and restored byte-exact for old routes',()=>{
  const root=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
  const code=root.match(/<script id="aq-home-legacy-panels-demand">([\s\S]*?)<\/script>/)[1];
  for(const [hash,search,expected] of [['','',false],['#home','',false],['#matrix-child','',true],['#home','?legacy=1',true]]){
    const writes=[];vm.runInNewContext(code,{location:{pathname:'/',hash,search},URLSearchParams,document:{write:html=>writes.push(html)}});
    assert.equal(writes.length>0,expected);
  }
  const raw=JSON.parse(fs.readFileSync(new URL('../assets/data/home-legacy-panels.json',import.meta.url),'utf8'));
  const sidecar=fs.readFileSync(new URL('../assets/js/home-legacy-panels.js',import.meta.url),'utf8');const win={};vm.runInNewContext(sidecar,{window:win});
  assert.deepEqual(JSON.parse(JSON.stringify(win.__aqLegacyPanels)),raw);
  for(const [id,markup] of Object.entries(raw)){assert.ok(root.includes(`id="aq-home-panel-${id}"`));assert.ok(!root.includes(markup));}
});

test('Home-only minified bundles cannot silently drift behind original code',async()=>{
  const {createHash}=await import('node:crypto');
  const hash=p=>createHash('sha256').update(fs.readFileSync(new URL('../'+p,import.meta.url))).digest('hex');
  const manifest=JSON.parse(fs.readFileSync(new URL('../assets/data/home-minified-manifest.json',import.meta.url),'utf8'));
  for(const [source,entry] of Object.entries(manifest)){
    assert.equal(hash(source),entry.sourceSha256,'Regenerate Home minified bundles after changing '+source);
    assert.equal(hash(entry.output),entry.outputSha256,entry.output);
  }
});

test('primary public forecast and traits entry points agree with the release register',()=>{
  const release=JSON.parse(fs.readFileSync(new URL('../version.json',import.meta.url),'utf8')).release;
  const routes=['daily-horoscope','zodiac-traits',...['aries','taurus','gemini','cancer','leo','virgo','libra','scorpio','sagittarius','capricorn','aquarius','pisces'].map(x=>'signs/'+x)];
  for(const route of routes){const html=fs.readFileSync(new URL('../'+route+'/index.html',import.meta.url),'utf8');const boot=html.match(/<script id="aq-release-boot">([\s\S]*?)<\/script>/)?.[1];if(boot)assert.ok(boot.includes(`var release="${release}"`),route);assert.match(html,/reader-position\.js\?v=sha256-[a-f0-9]{16}/,route);}
});

test('bare Home never loads native result controllers; direct legacy/native entry keeps exact tags',()=>{
  const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
  const html=read('index.html');
  const tags=JSON.parse(read('assets/data/home-tool-script-tags.json'));
  for(const [name,tag] of Object.entries(tags)){
    const id='aq-home-tool-script-'+name.replace(/\.js$/,'');
    const code=html.match(new RegExp('<script id="'+id+'">([\\s\\S]*?)<\\/script>'))?.[1];
    assert.ok(code,name);
    for(const [pathname,hash,search,needed] of [
      ['/','','',false],['/','#home','',false],['/','#vedic-match','',true],
      ['/','#astro-maps','',true],['/','', '?legacy=1',true],['/natal-chart/','','',true]
    ]){
      const writes=[];vm.runInNewContext(code,{location:{pathname,hash,search},URLSearchParams,document:{write:value=>writes.push(value)}});
      assert.deepEqual(writes,needed?[tag]:[],name+' '+pathname+hash);
    }
  }
});

test('Home omits invisible duplicate guides and native routes restore all approved text byte-for-byte',async()=>{
  const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
  const html=read('index.html'), guides=JSON.parse(read('assets/data/home-legacy-guides.json'));
  const code=html.match(/<script id="aq-home-legacy-guides-demand">([\s\S]*?)<\/script>/)?.[1];
  for(const [hash,search,needed] of [['','',false],['#home','',false],['#chart','',true],['#home','?legacy=1',true]]){
    const writes=[];vm.runInNewContext(code,{location:{pathname:'/',hash,search},URLSearchParams,document:{write:x=>writes.push(x)}});
    assert.equal(writes.length>0,needed);
  }
  const win={};vm.runInNewContext(read('assets/js/home-legacy-guides.js'),{window:win});
  assert.deepEqual(JSON.parse(JSON.stringify(win.__aqLegacyGuides)),guides);
  const {execFileSync}=await import('node:child_process');
  const restored=execFileSync('python3',['-c',"import sys;sys.path.insert(0,'scripts');from home_runtime_shell import restore_native_shell;print(restore_native_shell(open('index.html').read()))"],{maxBuffer:10*1024*1024}).toString();
  for(const [id,markup] of Object.entries(guides)){
    assert.ok(html.includes('id="aq-home-guide-'+id+'"'));assert.ok(!html.includes(markup));assert.ok(restored.includes(markup),id);
  }
});

test('Home avoids starting two complete hidden tools and result-only styles, retaining original native routes',async()=>{
 const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
 const html=read('index.html');
 const source=read('assets/js/aq-bundle-10-e3d3d5254c.js');
 const home=read('assets/js/aq-home-runtime-10.js');
 assert.ok(home.endsWith(source.slice(source.indexOf('/* ==== assets/js/smooth-nav.js ==== */'))));
 assert.doesNotMatch(home,/gk-engine\.js|tol-engine\.js|gk-deep-1\.js|tol-texts-1\.js/);
 assert.match(source,/gk-engine\.js/);assert.match(source,/tol-engine\.js/);
 for(const [id,light,full] of [
 ['aq-home-runtime-demand-3','aq-home-runtime-10.min.js','aq-bundle-10-e3d3d5254c.js'],
 ['aq-home-lite-demand','aq-home-lite.js','aq-lite.js'],
 ['aq-home-clearance-demand','aq-home-header-clearance.js','aq-header-clearance.js']]){
  const code=html.match(new RegExp('<script id="'+id+'">([\\s\\S]*?)<\\/script>'))[1];
  for(const [pathname,hash,search,cold] of [['/','','',true],['/','#home','',true],['/','#gk','',false],['/','#tol','',false],['/','','?legacy=1',false],['/gene-keys/','','',false],['/tree-of-life/','','',false]]){
   const writes=[];vm.runInNewContext(code,{location:{pathname,hash,search},URLSearchParams,document:{write:v=>writes.push(v)}});
   assert.equal(writes.length,1);assert.ok(writes[0].includes(cold?light:full));assert.ok(!writes[0].includes(cold?full:light));
  }
 }
 const oldLite=read('assets/js/aq-lite.js');assert.match(oldLite,/lp-matrix-cards\.js/);assert.equal(read('assets/js/aq-home-lite.js'),oldLite.slice(0,oldLite.indexOf('/* مسار الحياة: تحميل طبقة الكروت البيضاء الزجاجية')));
 const oldClear=read('assets/js/aq-header-clearance.js'),newClear=read('assets/js/aq-home-header-clearance.js');
 assert.equal(newClear,oldClear.slice(0,oldClear.indexOf('/* These chart sheets were the remaining ones'))+oldClear.slice(oldClear.indexOf('/* Only the account shell contains'),oldClear.indexOf('/* The current Life Path reading replaces')));
 assert.doesNotMatch(newClear,/aq-calculation-form\.css|aqLifePathVisibility/);
 const {execFileSync}=await import('node:child_process');const native=execFileSync('python',['-c',`import sys;sys.path.insert(0,'scripts');from home_runtime_shell import restore_native_shell;print(restore_native_shell(open('index.html').read()))`],{maxBuffer:10*1024*1024}).toString();
 assert.doesNotMatch(native,/aq-home-runtime-10|aq-home-lite\.js|aq-home-header-clearance\.js/);
 assert.match(native,/aq-bundle-10-e3d3d5254c\.js/);assert.match(native,/assets\/js\/aq-lite\.js/);assert.match(native,/assets\/js\/aq-header-clearance\.js/);
});

test('route-only CSS variants preserve original native cascade and never remove shared route styles',async()=>{
 const {createHash}=await import('node:crypto');const {execFileSync}=await import('node:child_process');
 const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');const hash=s=>createHash('sha256').update(s).digest('hex').slice(0,16);
 const html=read('index.html'), tags=JSON.parse(read('assets/data/home-route-css-tags.json'));let saved=0;
 for(const [id,original] of Object.entries(tags)){
  const url=original.match(/href="([^"]+)"/)[1],path=url.split('?')[0],lite=path.replace('.css','-home-route.css'),light=read(lite);saved+=Buffer.byteLength(read(path))-Buffer.byteLength(light);
  const code=html.match(new RegExp('<script id="'+id+'">([\\s\\S]*?)<\\/script>'))[1];
  for(const [pathname,hashName,search,cold] of [['/','','',true],['/','#home','',true],['/','#signs','',false],['/','#sky','',false],['/','','?legacy=1',false],['/live-sky/','','',false]]){
   const writes=[];vm.runInNewContext(code,{location:{pathname,hash:hashName,search},URLSearchParams,document:{write:v=>writes.push(v)}});
   assert.deepEqual(writes,[cold?original.replace(url,lite+'?v=sha256-'+hash(light)):original]);
  }
 }
 for(const n of [1,2]){
  const original=read('assets/css/aq-home-base-'+n+'.css'),litePath='assets/css/aq-home-base-'+n+'-route.css',lite=read(litePath);assert.ok(html.includes(litePath+'?v=sha256-'+hash(lite)));saved+=Buffer.byteLength(original)-Buffer.byteLength(lite);
 }
 assert.ok(saved>400000,'meaningful reduction in CSS source to parse');
 assert.match(html,/dormant\.has\(key\).*'sky','signs','pay'/);
 const native=execFileSync('python',['-c',`import sys;sys.path.insert(0,'scripts');from home_runtime_shell import restore_native_shell;print(restore_native_shell(open('index.html').read()))`],{maxBuffer:10*1024*1024}).toString();
 assert.doesNotMatch(native,/-home-route\.css|aq-home-base-[12]-route\.css|aq-home-route-css-/);
 for(const f of ['aq-bundle-1-37dac89bcd.css','aq-bundle-2-eeba0065cc.css','aq-bundle-7-7796054c05.css','aq-bundle-9-44d263bd63.css','aq-bundle-16-2d53a6f157.css'])assert.ok(native.includes(f),f);
});

test('Home drops the identical earlier forecast module but retains the final cascade and native reader',()=>{
 const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
 const orig=read('assets/css/aq-bundle-12-5a739b190f.css'),light=read('assets/css/aq-bundle-12-5a739b190f-home-route.css');
 const marker='/* ==== assets/css/home-daily-moonly.css ==== */';
 const start=orig.indexOf(marker),nextModule=orig.indexOf('/* ==== ',start+marker.length),last=orig.lastIndexOf(marker),lastEnd=orig.indexOf('/* ==== ',last+marker.length);
 assert.ok(start>=0&&last>start&&nextModule>start&&lastEnd>last);
 assert.equal(orig.slice(start,nextModule),orig.slice(last,lastEnd));
 assert.equal(light,orig.slice(0,start)+orig.slice(nextModule));
});

test('Home retains the signs sheet and native signs root styles while removing only native descendants',()=>{
 const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
 const orig=read('assets/css/aq-bundle-7-7796054c05.css'),light=read('assets/css/aq-bundle-7-7796054c05-home-route.css');
 for(const selector of ['html body #signs:not(#_a)','html body :is(#signs,#sgs-sheet)','html body :is(#signs,#sgs-sheet) .sg-bd'])assert.ok(orig.includes(selector)&&light.includes(selector),selector);
 assert.ok(orig.includes('html body #signs .sg-cur:not(#_a)'));
 assert.ok(!light.includes('html body #signs .sg-cur:not(#_a)'));
});

test('Home avoids synchronous target measurement while native and resize accessibility remain intact',async()=>{
 const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
 const orig=read('assets/js/aq-bundle-5-4c91864fb7.js'),light=read('assets/js/aq-home-touch-pwa.js');
 const old='test(location.hash)){pad();return;}',patch="test(location.hash)){var join=document.querySelector('.aqh-join');if(join)join.style.setProperty('min-height','36px','important');return;}";
 assert.equal(light,orig.replace(old,patch));
 assert.match(light,/setTimeout\(pad, 200\)/);
 const code=read('index.html').match(/<script id="aq-home-touch-demand">([\s\S]*?)<\/script>/)[1];
 for(const [pathname,hash,search,home] of [['/','','',true],['/','#home','',true],['/','#signs','',false],['/','','?legacy=1',false],['/live-sky/','','',false]]){
  const writes=[];vm.runInNewContext(code,{location:{pathname,hash,search},URLSearchParams,document:{write:x=>writes.push(x)}});
  assert.equal(writes.length,1);
  assert.ok(writes[0].includes(home?'aq-home-touch-pwa.js':'aq-bundle-5-4c91864fb7.js'));
  assert.match(writes[0],/<\/script>$/);
 }
 const {execFileSync}=await import('node:child_process');const native=execFileSync('python',['-c',"import sys;sys.path.insert(0,'scripts');from home_runtime_shell import restore_native_shell;print(restore_native_shell(open('index.html').read()))"],{maxBuffer:10*1024*1024}).toString();assert.doesNotMatch(native,/aq-home-touch-pwa/);assert.match(native,/aq-bundle-5-4c91864fb7.js/);
});
test('Home forecast images appear directly without blur animation; native and legacy readers keep their existing treatment',()=>{
 const source=fs.readFileSync(new URL('../assets/js/aq-soft-img.js',import.meta.url),'utf8');
 for(const [pathname,hash,search,expected] of [['/','','',false],['/','#home','',false],['/','','?legacy=1',true],['/daily-horoscope/','#signs','',true]]){
  const marks=[],listeners={},classes=[];
  const image={complete:false,getAttribute:n=>n==='src'?'sign.svg':null,closest:n=>n==='#dfx'?{}:null,setAttribute:n=>marks.push(n),removeAttribute:()=>{},addEventListener:(n,f)=>listeners[n]=f,classList:{add:n=>classes.push(n),remove:()=>{}}};
  class MutationObserver{observe(){}}
  const document={documentElement:{hasAttribute:()=>true},querySelectorAll:()=>[image]};
  vm.runInNewContext(source,{window:{},location:{pathname,hash,search},URLSearchParams,document,MutationObserver,setTimeout:()=>0});
  assert.equal(marks.includes('data-aql'),expected);
  if(expected){listeners.load();assert.deepEqual(classes,['aq-in'])}else assert.deepEqual(classes,[]);
 }
});

test('Home forecast artwork scans its own rail and waits for nearby cards before reading geometry',()=>{
 const source=fs.readFileSync(new URL('../assets/js/forecast-cards-cons.js',import.meta.url),'utf8');
 const mutations=[],intersections=[],events=[],layout=[];
 const art={};
 const card={style:{},querySelector:s=>s==='.dfx-cc'?art:null,getBoundingClientRect:()=>{layout.push('card');return {left:20,width:200}}};
 const track={children:[card],querySelectorAll:()=>[card],addEventListener:n=>events.push(n),getBoundingClientRect:()=>{layout.push('track');return {left:0,width:400}}};
 let scans=0;
 const root={isConnected:true,querySelector:()=>art};
 const document={documentElement:{},getElementById:()=>root,querySelectorAll:()=>{scans++;return [card]},querySelector:()=>track};
 class MutationObserver{constructor(fn){this.fn=fn;mutations.push(this)}observe(){}disconnect(){}}
 class IntersectionObserver{constructor(fn,options){this.fn=fn;this.options=options;intersections.push(this)}observe(){}disconnect(){}}
 const window={AqConsFig:()=>'',AqConstData:{},AqConsSG:[],IntersectionObserver,matchMedia:()=>({matches:false}),addEventListener:n=>events.push(n)};
 vm.runInNewContext(source,{window,location:{pathname:'/',hash:'',search:''},URLSearchParams,document,MutationObserver,IntersectionObserver,matchMedia:window.matchMedia,requestAnimationFrame:fn=>fn()});
 assert.equal(scans,1);
 for(let i=0;i<20;i++) mutations[1].fn();
 assert.equal(scans,1,'unrelated document updates must not rescan cards');
 mutations[0].fn();assert.equal(scans,2,'a real card mutation still updates the rail');
 assert.deepEqual(layout,[]);
 intersections[0].fn([{isIntersecting:true}]);
 assert.deepEqual(layout,['track','card']);
 assert.ok(card.style.transform.includes('scale('));assert.ok(events.includes('scroll'));
});

test('Home does not fetch the hidden product price before visiting its invest section',()=>{
 const full=fs.readFileSync(new URL('../assets/js/aq-home-runtime-7.js',import.meta.url),'utf8');
 const start=full.indexOf('/* assets/js/invest-page.js */'),end=full.indexOf('/* assets/js/',start+10);
 assert.ok(start>=0&&end>start);
 const source=full.slice(start,end),calls=[],events={};
 const price={hidden:true,textContent:''},section={querySelector:()=>null};
 const window={addEventListener:(n,f)=>events[n]=f,aqeeqSupabase:{from:t=>{calls.push(t);return {select:s=>({eq:(k,v)=>({maybeSingle:()=>({then:(f)=>f({data:{amount_cents:29900,currency:'EGP'}})})})})}}}};
 const document={querySelector:s=>s==='#invest'?section:s==='#inv-price'?price:null};
 const location={hash:'#home'};
 vm.runInNewContext(source,{window,document,location});
 events.load();assert.deepEqual(calls,[]);assert.equal(price.hidden,true);
 location.hash='#signs';events.hashchange();assert.deepEqual(calls,[]);
 location.hash='#invest';events.hashchange();assert.deepEqual(calls,['products']);assert.equal(price.textContent,'299 ج.م');assert.equal(price.hidden,false);
 const native=fs.readFileSync(new URL('../assets/js/aq-bundle-7-7c0095ea3d.js',import.meta.url),'utf8');
 assert.match(native,/window\.addEventListener\('load', price\)/);
});

test('Home numerology metadata excludes long result texts without replacing native calculation bundles',async()=>{
 const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8'),html=read('index.html');
 const modules=[
  ['0','aq-home-name-meta.min.js','assets/js/aq-bundle-6-ff60eb33a9.js'],
  ['1','aq-home-lifepath-meta.min.js','assets/dist/aq-bundle-js3-1a775b6bf4.js']
 ];
 let before=0,after=0;
 for(const [id,light,orig] of modules){
  const code=html.match(new RegExp('<script id="aq-home-numerology-meta-'+id+'">([\\s\\S]*?)<\\/script>'))[1];
  for(const [pathname,hash,search,home] of [['/','','',true],['/','#home','',true],['/','#lifepath','',false],['/','','?legacy=1',false],['/life-path/','','',false]]){
   const writes=[];vm.runInNewContext(code,{location:{pathname,hash,search},URLSearchParams,document:{write:tag=>writes.push(tag)}});
   assert.equal(writes.length,1);assert.ok(writes[0].includes(home?light:orig));assert.match(writes[0],/<\/script>$/);
  }
  before+=Buffer.byteLength(read(orig));after+=Buffer.byteLength(read('assets/js/'+light));
 }
 assert.ok(before-after>140000);
 const {execFileSync}=await import('node:child_process');
 const native=execFileSync('python',['-c',"import sys;sys.path.insert(0,'scripts');from home_runtime_shell import restore_native_shell;print(restore_native_shell(open('index.html').read()))"],{maxBuffer:10*1024*1024}).toString();
 assert.doesNotMatch(native,/aq-home-numerology-meta|aq-home-(name|lifepath)-meta\.min\.js/);
 for(const [, ,orig] of modules)assert.ok(native.includes(orig));
 const nameOriginal=read(modules[0][2]),nameLight=read('assets/js/'+modules[0][1]),dataOriginal=read(modules[1][2]);
 assert.match(nameOriginal,/const EXTRA_READINGS = \(\{"personalYear"/);assert.match(nameLight,/EXTRA_READINGS=\{\}/);
 assert.match(dataOriginal,/global\.AqeeqLifePathData = Object\.freeze\(lifePathData\)/);
 assert.match(nameLight,/calculatePersonalYear/);assert.match(nameLight,/renderPinnaclesChallenges/);
});

test('homepage editorial drawer forecast links open the canonical gateway without changing legacy hashes',()=>{
 const html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
 const code=html.match(/<script id="aq-home-nav-demand">([\s\S]*?)<\/script>/)[1];
 const cases=[['/','','',true],['/','#home','',true],['/index.html','','',true],['/','#signs','',false],['/','','?legacy=1',false],['/live-sky/','','',false],['/life-path/','','',false]];
 for(const [pathname,hash,search,isHome] of cases){
  const writes=[],listeners=[],queries=[],changes=[],marks=[];
  const links=[{scope:'.dr-quick',href:'#signs'},{scope:'#dr-sky',href:'/#signs'},{scope:'.dr-quick',href:'#individual'},{scope:'#dr-sky',href:'/live-sky/'},{scope:'#dr-sky',href:'#for-you'},{scope:'#legacy',href:'#signs'}];
  const drawer={querySelectorAll(sel){queries.push(sel);return links.filter(l=>sel.split(',').includes(l.scope+' a[href="'+l.href+'"]')).map(l=>({setAttribute(k,v){assert.equal(k,'href');changes.push([l.scope,l.href,v]);l.href=v;}}));}};
  const document={write:s=>writes.push(s),documentElement:{setAttribute:s=>marks.push(s)},addEventListener:(name,fn,options)=>listeners.push({name,fn,options}),querySelector:sel=>{assert.equal(sel,'nav.aqh-menu .aqn-dr-body');return drawer;}};
  vm.runInNewContext(code,{location:{pathname,hash,search},URLSearchParams,window:{},navigator:{standalone:false},document});
  assert.equal(writes.length,1);assert.match(writes[0],/assets\/js\/web-navigation\.js\?v=sha256-/);
  assert.equal(writes[0].includes(' defer'),isHome);
  assert.equal(listeners.length,isHome?1:0);
  if(isHome){assert.equal(listeners[0].name,'DOMContentLoaded');assert.equal(listeners[0].options.once,true);listeners[0].fn();assert.equal(queries.length,1);assert.deepEqual(changes,[['.dr-quick','#signs','/daily-horoscope/'],['#dr-sky','/#signs','/daily-horoscope/']]);}
  else assert.deepEqual(changes,[]);
  assert.deepEqual(links.slice(2).map(l=>l.href),['#individual','/live-sky/','#for-you','#signs']);
  assert.deepEqual(marks,[]);
 }
});
