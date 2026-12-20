import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {test} from 'node:test';
const root=new URL('../',import.meta.url);
const read=f=>fs.readFileSync(new URL(f,root),'utf8');
const alias=read('transits/now/index.html');
const routeJs=read('assets/js/live-sky-seo-routes.js');
const target='/live-sky/transits/';
test('old shared URLs keep date, event and school; canonical points to live transit page',()=>{
  assert.ok(alias.includes('rel="canonical" href="https://aqeeqastro.com'+target+'"'));
  assert.ok(alias.includes('content="noindex,follow"'));
  let destination;
  vm.runInNewContext(alias.match(/<script>([\s\S]*?)<\/script>/)[1],{URLSearchParams,location:{search:'?at=1797292802521&t=a-sun-jupiter-trine&school=western&unused=1',replace:p=>destination=p}});
  const url=new URL(destination,'https://aqeeqastro.com');
  assert.equal(url.pathname,target);
  assert.equal(url.searchParams.get('at'),'1797292802521');
  assert.equal(url.searchParams.get('t'),'a-sun-jupiter-trine');
  assert.equal(url.searchParams.get('school'),'western');
  assert.equal(url.searchParams.get('view'),'transits');
  assert.equal(url.searchParams.has('unused'),false);
  assert.equal(url.hash,'#sky');
});
test('opening a dedicated transit route creates reader state before legacy tab handler',()=>{
  let url=new URL('https://aqeeqastro.com'+target+'?school=vedic');
  let clicked=false, replacementCount=0;
  const history={state:null,replaceState(_s,_t,p){url=new URL(p,url);replacementCount++}};
  const location={get pathname(){return url.pathname},get search(){return url.search},get hash(){return url.hash}};
  const document={title:'العبورات الفلكية اليوم',querySelector(s){if(s==='#swt-transits')return {click(){assert.equal(url.pathname,target);assert.equal(url.searchParams.get('view'),'transits');assert.equal(url.searchParams.get('school'),'vedic');assert.equal(url.hash,'#sky');clicked=true;}};return null;},querySelectorAll(){return [];},addEventListener(){}};
  const intervals=[];
  vm.runInNewContext(routeJs,{URLSearchParams,location,history,document,window:{},addEventListener(){},setInterval(f){intervals.push(f);return intervals.length;},clearInterval(){},console});
  intervals.forEach(f=>f());
  assert.ok(clicked);
  assert.equal(replacementCount,1);
});
test('transit directory links to the new canonical public routes; target pages exist in sitemap',()=>{
  const hub=read('transits/index.html'), sitemap=read('sitemap.xml');
  for(const p of [target,'/live-sky/planets-today/','/live-sky/retrogrades/','/astrological-transit/']){
    assert.ok(hub.includes('href="'+p+'"'));
    assert.ok(sitemap.includes('<loc>https://aqeeqastro.com'+p+'</loc>'));
    assert.ok(read(p.slice(1)+'index.html').includes('href="https://aqeeqastro.com'+p+'"'));
  }
  assert.ok(!sitemap.includes('<loc>https://aqeeqastro.com/transits/now/</loc>'));
});
