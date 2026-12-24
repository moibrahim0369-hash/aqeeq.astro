import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const b=await chromium.launch({headless:true});
const stub=(initial)=>`
(() => {
let row=${JSON.stringify(initial)}, user={id:'synthetic-profile-test',email:'synthetic@example.invalid',user_metadata:{full_name:'نور الاختبار'}}, session={access_token:'synthetic',user}, subscribers=[];
window.__profileMock={writes:[], reads:[], get row(){return row},emit(ev,s){session=s;user=s?.user;subscribers.forEach(cb=>cb(ev,s))}};
function query(t){let p=null;let id='';const q={select(){return q},eq(k,v){if(k==='id')id=v;return q},order(){return q},limit(){return q},in(){return q},neq(){return q},is(){return q},upsert(v){p=v;return q},insert(v){p=v;return q},update(v){p=v;return q},delete(){return q},async single(){return run()},async maybeSingle(){return run()},then(resolve,reject){return Promise.resolve(run()).then(resolve,reject)}};function run(){if(t!=='profiles')return {data:[],error:null};if(id&&id!==session.user.id)return {data:null,error:{message:'wrong owner'}};if(p){if(p.id!==session.user.id)return {data:null,error:{message:'wrong owner'}};row={...row,...p};window.__profileMock.writes.push({...p})}else window.__profileMock.reads.push(id);return {data:row,error:null}}return q;}
window.supabase={createClient(){return {auth:{getSession:async()=>({data:{session},error:null}),getUser:async()=>({data:{user},error:null}),onAuthStateChange(cb){subscribers.push(cb);setTimeout(()=>cb('INITIAL_SESSION',session),0);return {data:{subscription:{unsubscribe(){}}}}},updateUser:async()=>({data:{user},error:null}),signOut:async()=>({error:null}),signInWithPassword:async()=>({data:{session},error:null})},from:query,rpc:async()=>({data:[],error:null}),storage:{from(){return {upload:async()=>({error:{message:'blocked in test'}}),getPublicUrl:()=>({data:{publicUrl:''}})}}},functions:{invoke:async()=>({data:null,error:null})},channel(){const c={on(){return c},subscribe(){return c},unsubscribe(){return c}};return c},removeChannel(){}}}};
})();
`;

const exact={id:'synthetic-profile-test',first_name:'نور',last_name:'الاختبار',birth_date:'2001-04-18',birth_time:'09:00',birth_time_unknown:false,birth_city:'الفيوم',birth_country:'مصر',avatar_path:null,profile_completed_at:'2026-01-01'};
const cases=[['natal-chart','f-date','f-time','f-city'],['life-path','lp-date'],['destiny-matrix','m-date'],['destiny-matrix-child','mxk-d',null,null,true],['destiny-matrix-compatibility','mxc-d1'],['life-path-compatibility','syn-date-a'],['vedic-chart','eam-b-date','eam-b-time','eam-b-city'],['vedic-marriage-match','vm1-date','vm1-time','vm1-city'],['synastry','cp1-date','cp1-time','cp1-city'],['tree-of-life','tol-f-date','tol-f-time','tol-f-city'],['gene-keys','gk-f-date','gk-f-time','gk-f-city'],['saju','sj-date','sj-time'],['nine-star-ki','kg-date','kg-time'],['zi-wei-dou-shu','zw-date','zw-time'],['human-design','hd-date','hd-time','hd-place'],['vedic-gemstones','vg-date','vg-time','vg-place'],['name-identity','ni-date'],['vedic-year-2027','y27-date','y27-time','y27-city'],['karmic-tail','kt-date']];
const native=JSON.parse(readFileSync(new URL('../scripts/native-tool-pages.json',import.meta.url),'utf8'));
for(const [route,d] of Object.entries(native))if(d.hash.startsWith('astro-maps')&&!cases.some(c=>c[0]===route))cases.push([route,'eam-b-date','eam-b-time','eam-b-city']);
cases.push(['name-numerology','lp-date'],['composite-chart','cp1-date','cp1-time','cp1-city']);
async function test([path,date,time,city,child]){
 const p=await b.newPage({viewport:{width:390,height:844},serviceWorkers:'block',ignoreHTTPSErrors:true});let errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.route('**/*',r=>{const u=new URL(r.request().url());if(u.hostname.endsWith('supabase.co'))return r.abort();if(u.pathname.endsWith('/supabase-client.js'))return r.fulfill({status:200,contentType:'application/javascript',body:stub(exact)+'\nexport const supabase=window.supabase.createClient(); window.aqeeqSupabase=supabase; export async function handleDailyStreak(){return null;}'});return r.continue()});
 try{
 await p.goto('http://127.0.0.1:8765/'+path+'/',{waitUntil:'domcontentloaded',timeout:70000});
 await p.waitForFunction(()=>!!window.AqAccountTools,{},{timeout:35000});await p.waitForFunction(id=>!!document.getElementById(id),date,{timeout:25000});
 if(!child)await p.waitForFunction(id=>document.getElementById(id)?.value==='2001-04-18',date,{timeout:20000});else await p.waitForTimeout(3000);
 if(city&&!child)await p.waitForFunction(id=>{let e=document.querySelector('[data-aq-city-id="'+id+'"] .aq-birth-query')||document.getElementById(id);return String(e?.value).includes('الفيوم')},city,{timeout:20000});
 const result=await p.evaluate(({date,time,city})=>({date:document.getElementById(date)?.value,time:time?document.getElementById(time)?.value:null,city:city?(document.querySelector('[data-aq-city-id="'+city+'"] .aq-birth-query')||document.getElementById(city))?.value:null,second:[...document.querySelectorAll('#mxc-d2,#syn-date-b,#cp2-date,#vm2-date')].filter(e=>e.closest('form')?.getClientRects().length).map(e=>e.value)}),{date,time,city});
 assert.equal(result.date,child?'':'2001-04-18');if(time)assert.equal(result.time,'09:00');if(!child)assert.ok(result.second.every(x=>!x));assert.deepEqual(errors,[]);
 if(path==='natal-chart'||path==='human-design'){
  const place=path==='natal-chart'?p.locator('[data-aq-city-id="f-city"] .aq-birth-query'):p.locator('#hd-place');
  const updateCity=city=>p.evaluate(city=>window.AqAccountTools.update({date:'2001-04-18',name:'نور الاختبار',time:'09:00',noTime:false,birthCity:city,country:'مصر'},'synthetic-profile-test'),city);
  await p.waitForTimeout(1000);await updateCity('القاهرة');
  await p.waitForFunction(id=>(document.querySelector('[data-aq-city-id="'+id+'"] .aq-birth-query')||document.getElementById(id))?.value.includes('القاهرة'),city,{timeout:10000});
  await place.fill('الاسكندرية');
  const option=path==='natal-chart'?p.locator('[data-aq-city-id="f-city"] .aq-birth-list button').filter({hasText:'الإسكندرية'}).first():p.locator('#hd-place-list button').filter({hasText:'الإسكندرية'}).first();
  await option.click({timeout:10000});await updateCity('الفيوم');await p.waitForTimeout(500);assert.match(await place.inputValue(),/الإسكندرية/);
  result.profileEditPreserved=true;
 }
 console.log(JSON.stringify({path,pass:true,result,errors}));
 }catch(e){console.log(JSON.stringify({path,pass:false,error:e.message,errors,data:await p.evaluate(({date,time,city})=>({actual:document.getElementById(date)?.value,t:document.getElementById(time)?.value,city:document.querySelector('[data-aq-city-id="'+city+'"] .aq-birth-query')?.value,body:document.body?.innerText.slice(0,100)}),{date,time,city}).catch(()=>null)}));process.exitCode=1}
 finally{await p.close()}
}
const q=cases.slice();await Promise.all(Array.from({length:3},async()=>{while(q.length)await test(q.shift())}));await b.close();
