import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import vm from 'node:vm';import {createRequire} from 'node:module';
const require=createRequire(import.meta.url),A=require('../assets/js/interpretation-library.js');
const base=path.resolve('assets/data/natal-public'), manifest=JSON.parse(fs.readFileSync(path.join(base,'manifest.json'),'utf8'));
const all=[];
for(const [body,b] of Object.entries(manifest.bodies)){
 const raw=fs.readFileSync(path.join(base,body+'.json'));assert.equal(crypto.createHash('sha256').update(raw).digest('hex'),b.sha256);const r=JSON.parse(raw);assert.equal(r.length,b.count);for(const e of r){assert.equal(e.status,'approved');assert.match(e.id,new RegExp('^natal\\.(core|sign_only)\\.'+body+'\\.'));assert(e.text.split(/\s+/).length>=2100);assert.deepEqual(Object.keys(e).sort(),['id','status','summary','text','title','version']);}all.push(...r);
}
test('public manifest exactly matches reviewed natal entries and contains only display fields',()=>{assert.equal(all.length,manifest.count);assert.equal(new Set(all.map(e=>e.id)).size,manifest.count);assert.equal(all.reduce((s,e)=>s+e.text.trim().split(/\s+/).length,0),manifest.words);assert(manifest.count>=253)});
test('static public data is used first; private and unfinished routes preserve original behavior',async()=>{
 let calls=[];let window={fetch:async(input,init)=>{calls.push({input,init});const u=new URL(String(input),'https://aqeeqastro.com/');if(u.pathname.startsWith('/assets/data/natal-public/')){const f=path.join(base,path.basename(u.pathname));return fs.existsSync(f)?new Response(fs.readFileSync(f),{status:200}):new Response('missing',{status:404});}return new Response('legacy',{status:402});}};
 vm.runInNewContext(fs.readFileSync('assets/js/natal-public-loader.js','utf8'),{window,document:{baseURI:'https://aqeeqastro.com/'},location:{origin:'https://aqeeqastro.com'},URL,Response,Map,Date,Number,Object});
 let r=await window.fetch('data/interpretations/sun.json?v=unchanged');assert.equal(r.status,200);assert.equal(r.headers.get('X-Aqeeq-Natal-Source'),'public-review');assert.equal((await r.json()).length,manifest.bodies.sun.count);
 assert.equal(calls.length,2);assert(calls.every(c=>c.init.credentials==='omit'));assert(!JSON.stringify(calls).includes('birth'));
 assert.equal((await window.fetch('assets/data/interpretations/sun.json?v=other')).status,200);assert.equal(calls.length,2);
 for(const p of ['data/interpretations/reference.json','data/vedic/chart-readings.json','data/matrix/individual.json','https://other.example/data/interpretations/sun.json'])assert.equal((await window.fetch(p)).status,402);
 assert.equal(calls.length,6);
});
test('actual natal interpretation renderer receives exact completed house/sign and omits houses for unknown time',()=>{
 const ix=A.indexOf([all]),body=A.PLANETS.map((key,i)=>({key,lon:(i*30+3)%360,house:i+1,retro:false}));
 let known=A.build({ch:{known:true,bodies:body,cusps:Array.from({length:12},(_,i)=>i*30),asc:0,mc:270}});let html=A.sections(known,ix);assert(html.planetTpl.sun.includes('natal.core.sun.house1'));assert(html.planetTpl.sun.includes('natal.sign_only.sun.aries'));assert(html.planetTpl.sun.includes(A.renderText(ix['natal.core.sun.house1'].text)));
 let unknown=A.build({ch:{known:false,bodies:body,cusps:Array.from({length:12},(_,i)=>i*30),asc:0,mc:270}});let u=A.sections(unknown,ix);assert(!u.planetTpl.sun.includes('natal.core.sun.house1'));assert(u.planetTpl.sun.includes('natal.sign_only.sun.aries'));
});
