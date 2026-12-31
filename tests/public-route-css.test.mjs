import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {trimPublicCss,generate} from '../scripts/build-public-route-css.mjs';
import {generateForecastRuntime} from '../scripts/build-forecast-route-runtime.mjs';
import {spawnSync} from 'node:child_process';
import vm from 'node:vm';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');

test('conservative route CSS removes only fully excluded selector branches',()=>{
 const kept=[
  '#chart[data-x="y"]{display:none}',
  '#chart:has(.x y){color:red}',
  '#chart + #signs{color:red}',
  '#chart .foo, #signs .foo{color:red}',
  ':is(#chart, #signs) .foo{color:red}',
  '#chart:not(.x, .y){color:red}',
  '@font-face{font-family:a;src:url(a.woff2)}',
  '@keyframes spin{from{opacity:0}to{opacity:1}}',
  '@scope (#chart){.foo{color:red}}',
  '#chart .nested{&:hover{color:red}}',
  'html[data-aqr="signs"] .foo{color:red}',
 ];
 const removed=[
  '#chart .foo{width:3px}',
  '#chart>.foo{width:3px}',
  '#chart[attr="x y"] .foo{width:3px}',
  '#chart .foo,#matrix .bar{width:3px}',
  'html[data-aqr="home"] .foo{width:3px}',
 ];
 assert.equal(trimPublicCss(kept.join('')+removed.join(''),'signs'),kept.join(''));
 assert.equal(trimPublicCss('@layer x{#chart .a{color:red}}@layer y{.a{color:blue}}','signs'),'@layer x{}@layer y{.a{color:blue}}');
 assert.equal(trimPublicCss('@media (width > 5px){#chart .x{a:b}.y{c:d}}','signs'),'@media (width > 5px){.y{c:d}}');
 assert.equal(trimPublicCss('#chart .foo{color:red','signs'),'#chart .foo{color:red');
});
test('native public variants are reproducible, retain fallbacks, and target only the readings',()=>{
 const manifest=generate(root,true);
 for(const [route,entries] of Object.entries(manifest.routes)){
  const html=read(route+'/index.html');
  assert.equal((html.match(/data-aq-public-full-css="/g)||[]).length,entries.length);
  assert.equal((html.match(/id="aq-public-route-css-fallback"/g)||[]).length,1);
  for(const entry of entries){
   assert.ok(html.includes('/'+entry.output+'?v=sha256-'+entry.sha256.slice(0,16)));
   assert.ok(html.includes('data-aq-public-full-css="'+entry.source));
   assert.ok(html.includes('<noscript><link')&&html.includes(entry.source));
  }
 }
 assert.ok(read('index.html').includes('home-final-embedded.css'));
 assert.ok(!read('index.html').includes('data-aq-public-full-css='));
});

test('native reading preload priorities exclude the home-only blocking script and image',()=>{
 for(const route of ['daily-horoscope','live-sky']){
  const html=read(route+'/index.html');
  assert.doesNotMatch(html,/<script[^>]+src="\/?assets\/js\/home-light-fetch\.js/);
 }
 const forecast=read('daily-horoscope/index.html');
 assert.doesNotMatch(forecast,/<link[^>]+rel="preload"[^>]+href="\/?assets\/images\/home\/hero-plate\.jpg/);
 assert.equal((forecast.match(/<link rel="preload" href="\/assets\/fonts\/Cairo-800\.woff" as="font" type="font\/woff" crossorigin>/g)||[]).length,1);
 assert.ok(fs.existsSync(path.join(root,'assets/fonts/Cairo-800.woff')));
 // The current home build inlines the guard instead of requesting the file.
 assert.ok(read('assets/js/home-light-fetch.js').includes('if(!/^\\/(?:index\\.html)?$/.test(location.pathname))return;'));
 assert.match(read('index.html'),/<link[^>]+rel="preload"[^>]+href="assets\/images\/home\/hero-exact-/);
});

test('forecast runtime is reproducible and syntax-valid; calculator routes keep complete runtime',()=>{
 const manifest=generateForecastRuntime(root,true);
 const html=read('daily-horoscope/index.html');
 assert.ok(html.includes('/'+manifest.output+'?v=sha256-'+manifest.sha256.slice(0,16)));
 assert.ok(html.includes('/'+manifest.runtime9.output+'?v=sha256-'+manifest.runtime9.sha256.slice(0,16)));
 assert.doesNotMatch(html,/<script[^>]+src="\/?assets\/js\/aq-native-runtime-9\.js/);
 assert.doesNotMatch(html,/<script[^>]+src="\/?assets\/js\/aq-native-runtime-7\.min\.js/);
 assert.equal((html.match(/id="aq-forecast-route-navigation"/g)||[]).length,1);
 assert.ok(read('natal-chart/index.html').includes('aq-native-runtime-7.min.js')||read('natal-chart/index.html').includes('aq-bundle-7-7c0095ea3d.js'));
 const result=spawnSync(process.execPath,['--check',path.join(root,manifest.output)],{encoding:'utf8'});
 assert.equal(result.status,0,result.stderr);
});
test('forecast legacy navigation keeps its own tabs and opens the complete calculator document',()=>{
 const boot=read('assets/js/forecast-route-navigation.js');
 function run(hash){
  const messages=[],events={};
  const context={location:{pathname:'/daily-horoscope/',hash,replace:url=>messages.push(url),assign:url=>messages.push(url)},
   document:{getElementById:()=>null,readyState:'complete',addEventListener:(name,fn)=>{events[name]=fn;}},
   addEventListener:(name,fn)=>{events[name]=fn;},sessionStorage:{setItem(){}}};
  vm.runInNewContext(boot,context);
  return {messages,events};
 }
 assert.deepEqual(run('#signs').messages,[]);
 assert.deepEqual(run('#sg-editorial').messages,[]);
 assert.deepEqual(run('#chart').messages,['/natal-chart/']);
 assert.deepEqual(run('#sky').messages,['/live-sky/']);
 assert.deepEqual(run('#matrix').messages,['/destiny-matrix/']);
 assert.deepEqual(run('#astro-maps/sidereal').messages,['/#astro-maps/sidereal']);
});

test('forecast shell no longer eagerly loads the unrelated matrix dataset or home hero',()=>{
 const html=read('daily-horoscope/index.html');
 assert.doesNotMatch(html,/destiny-matrix-data\.js\?v=202612091150/);
 assert.match(html,/<img[^>]+class="hs-plate"[^>]+loading="lazy"[^>]+fetchpriority="low"/);
 assert.match(read('index.html'),/destiny-matrix-data\.js\?v=202612091150/);
});
