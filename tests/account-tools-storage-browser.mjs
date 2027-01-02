import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const b=await chromium.launch({headless:true});
const stub=(initial)=>`
(() => {
let row=${JSON.stringify(initial)}, user={id:'synthetic-profile-test',email:'synthetic@example.invalid',user_metadata:{full_name:'نور الاختبار'}}, session={access_token:'synthetic',user}, subscribers=[];
window.__profileMock={writes:[], reads:[], get row(){return row},emit(ev,s){session=s;user=s?.user;subscribers.forEach(cb=>cb(ev,s))}};
function query(t){let p=null;let id='',uid='',del=false;const q={select(){return q},eq(k,v){if(k==='id')id=v;if(k==='user_id')uid=v;return q},order(){return q},limit(){return q},in(){return q},neq(){return q},is(){return q},upsert(v){p=v;return q},insert(v){p=v;return q},update(v){p=v;return q},delete(){del=true;return q},async single(){return run()},async maybeSingle(){return run()},then(resolve,reject){return Promise.resolve(run()).then(resolve,reject)}};function run(){if(t==='account_saved_charts'){let rows=JSON.parse(sessionStorage.getItem('synthetic-saved')||'[]');if(p){if(p.user_id!==session.user.id)return {data:null,error:{message:'wrong owner'}};const old=rows.find(x=>x.fingerprint===p.fingerprint&&x.user_id===p.user_id),entry={...p,id:old?.id||crypto.randomUUID(),created_at:new Date().toISOString()};rows=rows.filter(x=>x.id!==entry.id);rows.push(entry);sessionStorage.setItem('synthetic-saved',JSON.stringify(rows));return {data:entry,error:null}}if(del){rows=rows.filter(x=>!(x.id===id&&x.user_id===session.user.id));sessionStorage.setItem('synthetic-saved',JSON.stringify(rows));return {data:null,error:null}}const filtered=rows.filter(x=>x.user_id===session.user.id&&(!uid||x.user_id===uid)&&(!id||x.id===id));return {data:id?filtered[0]||null:filtered,error:null}}if(t!=='profiles')return {data:[],error:null};if(id&&id!==session.user.id)return {data:null,error:{message:'wrong owner'}};if(p){if(p.id!==session.user.id)return {data:null,error:{message:'wrong owner'}};row={...row,...p};window.__profileMock.writes.push({...p})}else window.__profileMock.reads.push(id);return {data:row,error:null}}return q;}
window.supabase={createClient(){return {auth:{getSession:async()=>({data:{session},error:null}),getUser:async()=>({data:{user},error:null}),onAuthStateChange(cb){subscribers.push(cb);setTimeout(()=>cb('INITIAL_SESSION',session),0);return {data:{subscription:{unsubscribe(){}}}}},updateUser:async()=>({data:{user},error:null}),signOut:async()=>({error:null}),signInWithPassword:async()=>({data:{session},error:null})},from:query,rpc:async()=>({data:[],error:null}),storage:{from(){return {upload:async()=>({error:{message:'blocked in test'}}),getPublicUrl:()=>({data:{publicUrl:''}})}}},functions:{invoke:async()=>({data:null,error:null})},channel(){const c={on(){return c},subscribe(){return c},unsubscribe(){return c}};return c},removeChannel(){}}}};
})();
`;

const exact={id:'synthetic-profile-test',first_name:'نور',last_name:'الاختبار',birth_date:'2001-04-18',birth_time:'09:00',birth_time_unknown:false,birth_city:'الفيوم',birth_country:'مصر',avatar_path:null,profile_completed_at:'2026-01-01'};

const p=await b.newPage({viewport:{width:390,height:844},serviceWorkers:'block',ignoreHTTPSErrors:true});let errors=[];p.on('pageerror',e=>errors.push(e.message));
await p.route('**/*',r=>{const u=new URL(r.request().url());if(u.hostname.endsWith('supabase.co'))return r.abort();if(u.pathname.endsWith('/supabase-client.js'))return r.fulfill({status:200,contentType:'application/javascript',body:stub(exact)+'\nexport const supabase=window.supabase.createClient(); window.aqeeqSupabase=supabase; export async function handleDailyStreak(){return null;}'});return r.continue()});
try{
await p.goto('http://127.0.0.1:8765/name-identity/',{waitUntil:'domcontentloaded',timeout:70000});
await p.waitForFunction(()=>document.getElementById('ni-date').value==='2001-04-18',{},{timeout:35000});
await p.locator('#ni-birth-name').fill('سارة الاختبار');
const date=p.locator('#ni-date + .aq-num-date-row select');assert.equal(await date.count(),3);assert.equal(await date.nth(0).inputValue(),'18');assert.equal(await date.nth(1).inputValue(),'4');assert.equal(await date.nth(2).inputValue(),'2001');await date.nth(0).selectOption('25');await date.nth(1).selectOption('9');await date.nth(2).selectOption('1999');assert.equal(await p.locator('#ni-date').inputValue(),'1999-09-25');
await p.locator('#ni-submit').click();await p.waitForSelector('#ni-result:not([hidden])',{timeout:35000});
await p.waitForSelector('#ni-result [data-aq-account-save]',{timeout:35000});
assert.equal(await p.evaluate(()=>sessionStorage.getItem('synthetic-saved')),null);
await p.locator('#ni-result [data-aq-account-save]').click();
await p.waitForFunction(()=>JSON.parse(sessionStorage.getItem('synthetic-saved')||'[]').length===1,{},{timeout:20000});
const saved=await p.evaluate(()=>JSON.parse(sessionStorage.getItem('synthetic-saved'))[0]);assert.equal(saved.user_id,'synthetic-profile-test');assert.equal(saved.birth_date,'1999-09-25');assert.equal(saved.input_data.fields['ni-birth-name'],'سارة الاختبار');
console.log('PASS explicit save, no autosave of third-party chart',saved.id);
await p.goto('http://127.0.0.1:8765/?aq_design_preview=1#for-you',{waitUntil:'domcontentloaded',timeout:85000});await p.waitForSelector('#aq-account-charts-list .aq-account-chart',{timeout:45000});
assert.ok((await p.locator('#aq-account-charts-list').innerText()).includes('سارة الاختبار'));
await p.waitForSelector('#aqpr-rails .aqpr-card',{timeout:60000});console.log('PASS dashboard rails',await p.locator('#aqpr-rails .aqpr-section').count(),await p.locator('#aqpr-rails .aqpr-badge').first().innerText());
await p.locator('#aqpr-rails').scrollIntoViewIfNeeded();await p.locator('#aqpr-rails .aqpr-card').first().click();await p.waitForSelector('#fy-body .yp-det',{state:'visible',timeout:8000});console.log('PASS actual detail link',await p.locator('#fy-body .yp-det h3').textContent());
await p.locator('#aqpj-back-deep').click();await p.locator('#aqpj-dash-head-action').click();await p.waitForSelector('#fy-body .yp-set',{state:'visible',timeout:20000});console.log('PASS account settings opens');
await p.locator('#aqpj-back-deep').click();
await p.locator('#aq-account-charts-list .aq-account-chart button').filter({hasText:'فتح'}).click();
await p.waitForURL(/name-identity/);await p.waitForFunction(()=>document.getElementById('ni-date').value==='1999-09-25'&&document.getElementById('ni-birth-name').value==='سارة الاختبار',{},{timeout:35000});console.log('PASS saved chart restored instead of owner profile',await p.locator('#ni-birth-name').inputValue());
await p.goto('http://127.0.0.1:8765/?aq_design_preview=1#for-you',{waitUntil:'domcontentloaded',timeout:85000});await p.waitForSelector('#aq-account-charts-list .aq-account-chart',{timeout:45000});p.once('dialog',d=>d.accept());await p.locator('#aq-account-charts-list .aq-account-remove').click();await p.waitForFunction(()=>JSON.parse(sessionStorage.getItem('synthetic-saved')||'[]').length===0,{},{timeout:20000});console.log('PASS explicit delete');
console.log('page errors',JSON.stringify(errors));assert.deepEqual(errors,[]);
}catch(e){console.error(e,errors,await p.evaluate(()=>({hash:location.hash,fy:document.querySelector('#fy-body')?.innerText?.slice(0,1800),detail:document.querySelector('#fy-body .yp-det')?.outerHTML?.slice(0,700),cls:document.querySelector('#for-you')?.className,rail:document.querySelector('#aqpr-rails [data-cyc]')?.dataset.cyc,cards:[...document.querySelectorAll('#fy-body [data-cyc]')].slice(0,4).map(n=>n.dataset.cyc)})).catch(()=>null));process.exitCode=1}finally{await b.close()}
