#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {loadForecastBuildEngine} from './lib/forecast-build-engine.mjs';

const root=fileURLToPath(new URL('../',import.meta.url));
process.env.TZ='Africa/Cairo';
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const c=vm.createContext({Intl});c.window=c;
for(const s of ['forecast-event-routes-data.js','forecast-event-route.js'])vm.runInContext(read('assets/js/'+s),c);
const all=c.AqForecastEventRoutes;assert.ok(Object.keys(all).length);
const refs=new Set();
for(const [date,day] of Object.entries(all)){
 for(const [kind,tracks] of [['highlight',day.h],['context',day.c],['angle',day.a]]){
  for(const [sign,items] of Object.entries(tracks||{})){
   const at=new Date(date+'T12:00:00').getTime();
   for(const [key,value] of Object.entries(items)){
    if(kind==='context')for(const [sig,slug] of Object.entries(value)){
      const uri=c.AqForecastEventURL(kind,key,sign,at,sig.split('-').map(x=>[+x,'']));
      assert.equal(uri,'/signs/'+sign+'/events/'+date+'/'+slug+'/');refs.add(uri);
    }else {
      const eventId=kind==='highlight'?key+'-'+Math.floor(at/1000):key;
      const uri=c.AqForecastEventURL(kind,eventId,sign,at);
      assert.equal(uri,'/signs/'+sign+'/events/'+date+'/'+value+'/');refs.add(uri);
    }
   }
  }
 }
}
const rows=JSON.parse(read('assets/data/forecast-event-index.json'));
const sitemap=[...read('sitemap-forecast-events.xml').matchAll(/<loc>https:\/\/aqeeqastro\.com(\/[^<]*)<\/loc>/g)].map(x=>x[1]);
assert.equal(new Set(sitemap).size,sitemap.length);
assert.equal(sitemap.length,rows.length+1);
assert.ok(sitemap.includes('/signs/forecast-events/'));
const recorded=new Set(rows.map(r=>r.href));assert.equal(recorded.size,rows.length);
for(const {href,sign,date} of rows){
 const html=read(href.slice(1)+'index.html');
 assert.ok(html.includes('<link rel="canonical" href="https://aqeeqastro.com'+href+'">'));
 assert.ok(html.includes('href="/signs/'+sign+'/today/"'));
 assert.ok(html.includes('name="robots" content="index,follow'));
 assert.ok(html.includes('class="aq-event-reading"'));assert.ok(html.includes('class="aq-event-art"'));
 if(html.includes('data-aq-event-aspect=')){
   assert.equal((html.match(/data-aq-event-aspect=/g)||[]).length,1);
   assert.ok(/data-aq-event-aspect="[a-z]+\|[a-z]+\|(conj|sext|square|trine|opp)" hidden/.test(html));
   assert.ok(html.includes('src="/assets/js/forecast-event-editorial.js?'));
 }

 assert.equal((html.match(/<h1>/g)||[]).length,1);
 assert.ok(sitemap.includes(href));assert.ok(html.includes(date));
}
for(const href of refs)assert.ok(recorded.has(href));
const build=loadForecastBuildEngine(root);
const signs='aries taurus gemini cancer leo virgo libra scorpio sagittarius capricorn aquarius pisces'.split(' ');
let seen=0;
for(const d of Object.keys(all)){
 const at=new Date(d+'T12:00:00').getTime();
 for(const [n,sign] of signs.entries()){
  for(const event of build.get(at,n).events){
   const url=c.AqForecastEventURL('highlight',event.key,sign,at,event.sky);
   assert.ok(url,sign+' missing exact event '+event.key);
   const html=read(url.slice(1)+'index.html');
   assert.ok(html.includes('<h1>'+event.title+'</h1>'));
   assert.ok(html.includes('<time datetime="'+new Date(event.at).toISOString()+'">'));
   const originalBody=event.body.replace('بتوقيت جهازك.','بتوقيت القاهرة.').replace(/<(\/?)(h4)\b/g,'<$1h2');
   assert.ok(html.includes('<div class="aq-event-reading">'+originalBody), sign+' mismatched archived reading '+event.key);
   seen++;
  }
 }
}
for(const sign of signs)assert.ok(rows.some(x=>x.sign===sign));
assert.equal(c.AqForecastEventURL('context','moon','../../',Date.now(),[[11,'moon']]),null);
console.log('Verified '+rows.length+' static pages, '+refs.size+' linked routes and '+seen+' exact events across all 12 signs.');
