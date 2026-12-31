import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import vm from 'node:vm';

const root=new URL('../',import.meta.url);
const read=p=>fs.readFileSync(new URL(p,root),'utf8');
const late=new Set(['matrix-interpretations-scroll.css','report-2027-landing.css','year2027-paid-layout.css','vedic-compat.css','vedic-match.css','home-guide.css','home-library-rail.css','home-paid-banners.css']);

test('public reading pages defer only optional tool styles and retain their no-JS fallback',()=>{
 for(const route of ['live-sky','daily-horoscope']){
  const html=read(route+'/index.html');
  const links=[...html.matchAll(/<link\b[^>]*data-aq-public-noncritical[^>]*>/g)];
  assert.ok(links.length>=5,route);
  for(const [tag] of links){
   const url=tag.match(/href="([^"]+)"/)[1], filename=url.split('/').pop().split('?')[0];
   assert.ok(late.has(filename),filename);
   assert.ok(tag.includes('media="print"')&&tag.includes("onload=\"this.media='all'\""),tag);
   assert.ok(html.includes(tag+'<noscript><link'),filename);
   assert.ok(html.includes('<noscript>'+tag.replace(/ data-aq-public-noncritical media="print" onload="this.media='all'"/,'')+'</noscript>'),filename);
  }
  for(const name of ['web-navigation.css','unified-editorial-reading.css',route==='live-sky'?'live-sky-chart-panel.css':'forecast-sky-layout.css']){
   const tag=[...html.matchAll(/<link\b[^>]*>/g)].map(m=>m[0]).find(t=>t.includes(name));
   assert.ok(tag&&!tag.includes('media="print"'),route+': '+name);
  }
  assert.ok(!read('natal-chart/index.html').includes('data-aq-public-noncritical'));
 }
});

test('public routes share verifiable cache keys for unmodified content-addressed bundles',()=>{
 const home=read('index.html');
 for(const route of ['live-sky','daily-horoscope']){
  const html=read(route+'/index.html');let shared=0;
  for(const [,path,prefix,fingerprint] of html.matchAll(/(?:href|src)="\/?(assets\/(?:css|js|dist)\/aq-bundle-[a-z0-9]+-([a-f0-9]{10})\.(?:css|js))\?v=sha256-([a-f0-9]{16})"/g)){
   if(!fingerprint.startsWith(prefix))continue;
   assert.equal(createHash('sha256').update(fs.readFileSync(new URL(path,root))).digest('hex').slice(0,16),fingerprint,path);
   if(home.includes(path+'?v=sha256-'+fingerprint))shared++;
  }
  assert.ok(shared>=8,route+' should reuse home cache keys');
 }
});

test('forecast keeps the shared navigation ordering and never runs dedicated unrelated calculator modules',()=>{
 const html=read('daily-horoscope/index.html');
 const sky=read('live-sky/index.html');
 for(const h of [html,sky])assert.match(h,/<script\b[^>]*src="[^"]*web-navigation\.js[^"]*">/);
 const source=read('assets/js/forecast-native-navigation.js');
 assert.ok(html.includes('<script id="aq-forecast-native-navigation">'+source+'</script>'));
 const removed=["karmic-input.js","vedic-compat-core.js","vedic-compat-data.js","vedic-compat-ui.js","vedic-kaalsarp-types.js","vedic-match-texts.js","vedic-match.js","lifepath-tree.js","year2027-map.js","year2027-calendar-corrections.js","year2027-export.js","year2027-detail.js","year2027-paid-layout.js"];
 for(const name of removed)assert.ok(![...html.matchAll(/<script\b[^>]*src="([^"]+)"[^>]*>/g)].some(m=>m[1].split('?')[0].split('/').pop()===name),name);
 assert.ok(html.includes('signs-native-forecasts.js')&&html.includes('home-forecast-reading-sheet.js'));
 assert.ok(read('vedic-marriage-match/index.html').includes('vedic-match.js'));
 assert.ok(read('vedic-year-2027/index.html').includes('year2027-detail.js'));
});
test('forecast links preserve their calculator destination, hash, and modified-click behavior',()=>{
 const src=read('assets/js/forecast-native-navigation.js');
 function boot(hash,path='/daily-horoscope/'){
  const calls=[],events={};
  const bind=(k,fn)=>{const prev=events[k];events[k]=prev?(e=>{prev(e);fn(e)}):fn};
  const location={pathname:path,hash,replace:u=>calls.push(['replace',u]),assign:u=>calls.push(['assign',u])};
  const c={location,addEventListener:bind,document:{addEventListener:bind,getElementById:()=>null}};
  vm.runInNewContext(src,c);
  return {calls,events,location};
 }
 assert.deepEqual(boot('#signs').calls,[]);
 assert.deepEqual(boot('#compat').calls,[['replace','/synastry/#compat']]);
 assert.deepEqual(boot('#astro-maps/sidereal').calls,[['replace','/#astro-maps/sidereal']]);
 assert.deepEqual(boot('#compat','/natal-chart/').calls,[]);
 const f=boot('#signs');
 const event=(hash,extra={})=>({button:0,target:{closest:()=>({getAttribute:()=>hash,hasAttribute:()=>false,target:''})},preventDefault(){},stopImmediatePropagation(){},...extra});
 f.events.click(event('#signs'));assert.deepEqual(f.calls,[]);
 f.events.click(event('#lifepath',{ctrlKey:true}));assert.deepEqual(f.calls,[]);
 f.events.click(event('#lifepath'));assert.deepEqual(f.calls,[['assign','/life-path/#lifepath']]);
 f.location.hash='#year2027';f.events.hashchange();assert.deepEqual(f.calls[1],['replace','/vedic-year-2027/#year2027']);
});

test('forecast tab replaces above-row content without losing the visible scroll anchor',()=>{
 const callbacks=[],clicks=[];let top=522;
 const page={scrollTop:334,scrollHeight:3000,clientHeight:800,scrollTo({top:next}){top-=next-this.scrollTop;this.scrollTop=next;}};
 const row={isConnected:true,getBoundingClientRect:()=>({top})};
 const button={hidden:false,getAttribute:()=> 'false',closest:()=>row};
 const location={pathname:'/daily-horoscope/',hash:'#signs'};
 vm.runInNewContext(read('assets/js/forecast-native-navigation.js'),{
  location,window:{scrollY:0},
  addEventListener:()=>{},
  document:{addEventListener:(k,f)=>{if(k==='click')clicks.push(f);},getElementById:()=>page,querySelector:()=>row},
  requestAnimationFrame:f=>callbacks.push(f)
 });
 const e={target:{closest:s=>s.includes('button')?button:null},button:0};
 for(const f of clicks)f(e);
 top+=115;callbacks.shift()();
 assert.equal(top,522);assert.equal(page.scrollTop,449);
 top+=4;callbacks.shift()();assert.equal(top,522);assert.equal(page.scrollTop,453);
});
