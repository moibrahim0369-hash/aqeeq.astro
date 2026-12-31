import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';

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
