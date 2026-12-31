import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import vm from 'node:vm';import {createRequire} from 'node:module';
const require=createRequire(import.meta.url),A=require('../assets/js/interpretation-library.js');
const base=path.resolve('assets/data/natal-public'), manifest=JSON.parse(fs.readFileSync(path.join(base,'manifest.json'),'utf8'));
const all=[];
for(const [body,b] of Object.entries(manifest.bodies)){
 const raw=fs.readFileSync(path.join(base,body+'.json'));assert.equal(crypto.createHash('sha256').update(raw).digest('hex'),b.sha256);const r=JSON.parse(raw);assert.equal(r.length,b.count);for(const e of r){assert.equal(e.status,'approved');if(/^(asc|dsc|mc|ic)$/.test(body)){assert.match(e.id,new RegExp('^natal\\.angle\\.'+body+'\\.(aries|taurus|gemini|cancer|leo|virgo|libra|scorpio|sagittarius|capricorn|aquarius|pisces)$'));}else if(e.id.startsWith('natal.aspect.')){const k=e.id.split('.');assert.equal(k.length,5);assert.equal(k[2],body);assert(A.ASPECT_BODIES.indexOf(k[4])>A.ASPECT_BODIES.indexOf(body));assert(A.ASPECTS.some(a=>a.slug===k[3]));}else{assert.match(e.id,new RegExp('^natal\\.(core|sign_only)\\.'+body+'\\.'));}assert(e.text.split(/\s+/).length>=2100);assert.deepEqual(Object.keys(e).sort(),['id','status','summary','text','title','version']);}all.push(...r);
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

test('approved public angle path is exact; absent or unrelated angle files retain legacy behavior',async()=>{
 const loader=fs.readFileSync('assets/js/natal-public-loader.js','utf8');
 const sample=all.find(e=>e.id==='natal.angle.asc.aries');assert(sample);
 async function fetchRow(body,row){
  let calls=[];const window={fetch:async(input,init)=>{calls.push({input,init});const u=new URL(String(input),'https://aqeeqastro.com/');if(u.pathname.endsWith('/manifest.json'))return new Response(JSON.stringify({schema:1,bodies:{[body]:{count:1,sha256:'a'.repeat(64)}}}));if(u.pathname==='/assets/data/natal-public/'+body+'.json')return new Response(JSON.stringify([row]));return new Response('legacy',{status:402});}};
  vm.runInNewContext(loader,{window,document:{baseURI:'https://aqeeqastro.com/'},location:{origin:'https://aqeeqastro.com'},URL,Response,Map,Date,Number,Object});
  const r=await window.fetch('data/interpretations/'+body+'.json');return {r,calls};
 }
 let {r,calls}=await fetchRow('asc',sample);assert.equal(r.status,200);assert.deepEqual(await r.json(),[sample]);assert.equal(calls.length,2);assert(calls.every(c=>c.init.credentials==='omit'));
 for(const a of ['asc','dsc','mc','ic'])for(const sign of A.SIGN_EN){let t=await fetchRow(a,{...sample,id:'natal.angle.'+a+'.'+sign});assert.equal(t.r.status,200,a+' '+sign)}
 for(const bad of [{...sample,id:'natal.angle.dsc.aries'},{...sample,id:'natal.angle.asc.aries.extra'},{...sample,id:'natal.angle.asc.unknown'},{...sample,id:'natal.core.asc.house1'},{...sample,id:'natal.sign_only.asc.aries'},{...sample,status:'draft'},{...sample,private_notes:'do not expose'}]){
 const t=await fetchRow('asc',bad);assert.equal(t.r.status,402,bad.id);assert.equal(t.calls.length,3);
 }
 const nonAngle=await fetchRow('sun',{...sample,id:'natal.angle.sun.aries'});assert.equal(nonAngle.r.status,402);
 const absentWindow={fetch:async(input)=>new URL(String(input),'https://aqeeqastro.com/').pathname.endsWith('/manifest.json')?new Response(JSON.stringify(manifest)):new Response('legacy',{status:402})};
 vm.runInNewContext(loader,{window:absentWindow,document:{baseURI:'https://aqeeqastro.com/'},location:{origin:'https://aqeeqastro.com'},URL,Response,Map,Date,Number,Object});
 assert.equal((await absentWindow.fetch('data/interpretations/dsc.json')).status,402);
});
test('exact known ASC reading is rendered once in axes; uncertain time omits all axes',()=>{
 const ix=A.indexOf([all]),body=A.PLANETS.map((key,i)=>({key,lon:(i*30+3)%360,house:i+1,retro:false})),cusps=Array.from({length:12},(_,i)=>i*30);
 const ctx=known=>({ch:{known,bodies:body,cusps,asc:3,mc:270}}),known=A.build(ctx(true)),u=A.build(ctx(false));
 assert(A.files(known).includes('asc'));assert(!A.files(u).includes('asc'));
 const S=A.sections(known,ix),entry=ix['natal.angle.asc.aries'];assert(S.angles.includes(A.renderText(entry.text)));assert.equal((S.angles.match(/data-il-id="natal.angle.asc.aries"/g)||[]).length,1);
 assert(!S.planetTpl.sun.includes('natal.angle.asc.aries'));assert(!S.houseTpl[1].includes('natal.angle.asc.aries'));
 const U=A.sections(u,ix);assert.equal(U.angles,'');assert.deepEqual(U.houseTpl,{});
 const taurus=A.sections(A.build({ch:{known:true,bodies:body,cusps,asc:33,mc:270}}),ix);
 assert(!taurus.angles.includes('natal.angle.asc.aries'));
});

test('strict aspect whitelist accepts 264 canonical combinations and rejects invalid or private rows',async()=>{
 const loader=fs.readFileSync('assets/js/natal-public-loader.js','utf8');
 const sample=all.find(e=>e.id==='natal.aspect.sun.conjunction.moon');assert(sample);
 async function check(body,row,want){
  const window={fetch:async(input)=>{const u=new URL(String(input),'https://aqeeqastro.com/');if(u.pathname.endsWith('/manifest.json'))return new Response(JSON.stringify({schema:1,bodies:{[body]:{count:1,sha256:'a'.repeat(64)}}}));if(u.pathname==='/assets/data/natal-public/'+body+'.json')return new Response(JSON.stringify([row]));return new Response('legacy',{status:402});}};
  vm.runInNewContext(loader,{window,document:{baseURI:'https://aqeeqastro.com/'},location:{origin:'https://aqeeqastro.com'},URL,Response,Map,Date,Number,Object});
  const r=await window.fetch('data/interpretations/'+body+'.json');assert.equal(r.status,want,row.id);
 }
 let valid=0,invalid=0;
 for(let i=0;i<A.ASPECT_BODIES.length;i++)for(let j=i+1;j<A.ASPECT_BODIES.length;j++)for(const {slug:t} of A.ASPECTS){
  const a=A.ASPECT_BODIES[i],b=A.ASPECT_BODIES[j],bad=(a==='sun'&&['venus','mercury'].includes(b)&&t!=='conjunction')||(a==='mercury'&&b==='venus'&&['square','trine','opposition'].includes(t));
  await check(a,{...sample,id:['natal','aspect',a,t,b].join('.')},bad?402:200);bad?invalid++:valid++;
 }
 assert.equal(valid,264);assert.equal(invalid,11);
 for(const id of ['natal.aspect.moon.conjunction.sun','natal.aspect.sun.conjunction.sun','natal.aspect.sun.conjunction.unknown','natal.aspect.sun.trine.lilith','natal.aspect.sun.quincunx.moon','natal.aspect.sun.conjunction.moon.other','natal.aspect.moon.conjunction.venus'])await check('sun',{...sample,id},402);
 await check('sun',{...sample,private_notes:'never expose'},402);
 await check('sun',{...sample,status:'draft'},402);
});
test('exact conjunction displays in actual aspect section, across sign boundary and with uncertain time, never for wrong separation',()=>{
 const ix=A.indexOf([all]),id='natal.aspect.sun.conjunction.moon',entry=ix[id];
 const build=(known,sun,moon)=>A.build({ch:{known,bodies:[{key:'sun',lon:sun,house:1},{key:'moon',lon:moon,house:1}],cusps:Array.from({length:12},(_,i)=>i*30),asc:0,mc:270}});
 for(const [known,sun,moon] of [[true,3,6],[true,359,1],[false,3,6]]){
  const model=build(known,sun,moon),s=A.sections(model,ix);assert(A.files(model).includes('sun'));assert(s.aspects.includes(A.renderText(entry.text)));assert.equal(s.aspects.split('data-il-id="'+id+'"').length,2);
  if(!known){assert.equal(s.angles,'');assert.deepEqual(s.houseTpl,{});}
 }
 assert(!A.sections(build(true,3,40),ix).aspects.includes(id));
});
