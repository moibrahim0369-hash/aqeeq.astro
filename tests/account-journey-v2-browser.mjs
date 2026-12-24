import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const b=await chromium.launch({headless:true});
// Synthetic signed-in user and in-memory profiles; no real authentication, upload or DB requests.
const stub=(initial)=>`
(() => {
let row=${JSON.stringify(initial)}, user={id:'synthetic-profile-test',email:'synthetic@example.invalid',user_metadata:{full_name:'نور الاختبار'}}, session={access_token:'synthetic',user}, subscribers=[];
window.__profileMock={writes:[], reads:[], get row(){return row},emit(ev,s){session=s;user=s?.user;subscribers.forEach(cb=>cb(ev,s))}};
function query(t){let p=null;let id='';const q={select(){return q},eq(k,v){if(k==='id')id=v;return q},order(){return q},limit(){return q},in(){return q},neq(){return q},is(){return q},upsert(v){p=v;return q},insert(v){p=v;return q},update(v){p=v;return q},delete(){return q},async single(){return run()},async maybeSingle(){return run()},then(resolve,reject){return Promise.resolve(run()).then(resolve,reject)}};function run(){if(t!=='profiles')return {data:[],error:null};if(id&&id!==session.user.id)return {data:null,error:{message:'wrong owner'}};if(p){if(p.id!==session.user.id)return {data:null,error:{message:'wrong owner'}};row={...row,...p};window.__profileMock.writes.push({...p})}else window.__profileMock.reads.push(id);return {data:row,error:null}}return q;}
window.supabase={createClient(){return {auth:{getSession:async()=>({data:{session},error:null}),getUser:async()=>({data:{user},error:null}),onAuthStateChange(cb){subscribers.push(cb);setTimeout(()=>cb('INITIAL_SESSION',session),0);return {data:{subscription:{unsubscribe(){}}}}},updateUser:async()=>({data:{user},error:null}),signOut:async()=>({error:null}),signInWithPassword:async()=>({data:{session},error:null})},from:query,rpc:async()=>({data:[],error:null}),storage:{from(){return {upload:async()=>({error:{message:'blocked in test'}}),getPublicUrl:()=>({data:{publicUrl:''}})}}},functions:{invoke:async()=>({data:null,error:null})},channel(){const c={on(){return c},subscribe(){return c},unsubscribe(){return c}};return c},removeChannel(){}}}};
})();
`;
async function page(initial,w=390,h=844) {
 const p=await b.newPage({viewport:{width:w,height:h},isMobile:w<600,hasTouch:w<600,ignoreHTTPSErrors:true,deviceScaleFactor:1,serviceWorkers:"block"});
 let errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.route('**/*',r=>{const u=new URL(r.request().url());if(u.hostname.endsWith('supabase.co'))return r.abort();if(u.pathname.endsWith('/supabase-client.js'))return r.fulfill({status:200,contentType:'application/javascript',body:stub(initial)+'\nexport const supabase=window.supabase.createClient(); window.aqeeqSupabase=supabase; export async function handleDailyStreak(){return null;}'});return r.continue()});
 await p.goto('http://127.0.0.1:8765/',{waitUntil:'domcontentloaded',timeout:85000});return {p,errs};
}
try{
 const {p,errs}=await page(null);
 await p.waitForSelector('#aqpj-welcome:not([hidden])',{timeout:45000});console.log('welcome displayed',await p.evaluate(()=>document.querySelector('#aqpj-overlay')?.getBoundingClientRect().width));
 await p.waitForTimeout(500);
 await p.locator('#aqpj-welcome [data-action=start]').click();await p.locator('#aqpj-benefits [data-action=details]').click();await p.waitForSelector('#aqpj-birth:not([hidden])');
 await p.selectOption('#aqpj-date-year','2001');await p.selectOption('#aqpj-date-month','4');await p.selectOption('#aqpj-date-day','18');
 assert.equal(await p.inputValue('#profile-birth-date'),'2001-04-18');
 await p.waitForTimeout(250);
 await p.click('#profile-save');await p.waitForFunction(()=>window.__profileMock.writes.some(r=>r.birth_date==='2001-04-18'),{},{timeout:20000});await p.waitForFunction(()=>location.hash==='#for-you'&&!document.querySelector('#aqpj-overlay'),{},{timeout:20000});
 const w=await p.evaluate(()=>window.__profileMock.writes.at(-1));assert.equal(w.birth_time,null);assert.equal(w.birth_time_unknown,true);assert.equal(w.birth_city,null);assert.equal(w.birth_country,null);assert.equal(w.id,'synthetic-profile-test');
 const cache=await p.evaluate(()=>JSON.parse(localStorage.getItem('aqeeq_profile_cache_v1')));assert.equal(cache.date,'2001-04-18');assert.equal(cache.noTime,true);assert.equal(cache.city,'');
 await p.waitForSelector('#aqpj-overview:not([hidden])');await p.waitForTimeout(600);
 assert.equal(await p.locator('#aqpj-profile-status').textContent(),'التاريخ محفوظ');console.log('PASS date only + dashboard',JSON.stringify(w),'page errors',errs);
 await p.locator('#aqpj-overview [data-action=edit]').first().click();await p.waitForSelector('#aqpj-birth:not([hidden])');const picker=p.locator('#aqpj-overlay .aq-birth-query');await picker.fill('الفيوم');await p.waitForSelector('#aqpj-overlay .aq-birth-list li',{timeout:45000});console.log('city results',await p.locator('#aqpj-overlay .aq-birth-list li').allTextContents());await p.locator('#aqpj-overlay .aq-birth-list li button').filter({hasText:'الفيوم'}).first().click();await p.uncheck('#profile-time-unknown');await p.selectOption('#aqpj-time-hour','9');await p.selectOption('#aqpj-time-minute','0');await p.selectOption('#aqpj-time-ap','am');await p.click('#profile-save');await p.waitForFunction(()=>window.__profileMock.writes.at(-1).birth_city==='الفيوم',{},{timeout:20000});
 const full=await p.evaluate(()=>window.__profileMock.writes.at(-1));assert.equal(full.birth_country,'مصر');assert.equal(full.birth_time,'09:00');console.log('PASS verified place + time',JSON.stringify(full));await p.close();
 const q=await page(null,320,640);await q.p.waitForSelector('#aqpj-welcome:not([hidden])',{timeout:45000});const before=await q.p.evaluate(()=>window.__profileMock.writes.length);await q.p.locator('#aqpj-welcome [data-action=skip]').click();await q.p.waitForSelector('#aqpj-overview:not([hidden])',{timeout:20000});assert.equal(await q.p.evaluate(()=>window.__profileMock.writes.length),before);assert.equal(await q.p.locator('#aqpj-date-output').textContent(),'لم تضف تاريخ ميلادك');console.log('PASS skip no birth write + 320',q.errs);await q.p.close();
 const existing={id:'synthetic-profile-test',first_name:'نور',last_name:'الاختبار',birth_date:'2001-04-18',birth_time:null,birth_time_unknown:true,birth_city:null,birth_country:null,avatar_path:null,profile_completed_at:null};
 const z=await page(existing,1280,900);
 await z.p.waitForFunction(()=>localStorage.getItem('aqeeq_profile_cache_v1')?.includes('2001-04-18'),{},{timeout:45000});
 assert.ok(!(await z.p.locator('#aqpj-overlay').count()));assert.equal(await z.p.evaluate(()=>window.__profileMock.writes.length),0);await z.p.evaluate(()=>location.hash='#for-you');await z.p.waitForSelector('#aqpj-overview:not([hidden])');assert.deepEqual(z.errs,[]);console.log('PASS existing date, no forced prompt and no overwrite + desktop',z.errs);await z.p.close();
 {
 const exact={id:'synthetic-profile-test',first_name:'نور',last_name:'الاختبار',birth_date:'2001-04-18',birth_time:'09:00',birth_time_unknown:false,birth_city:'الفيوم',birth_country:'مصر',avatar_path:null,profile_completed_at:'2026-01-01'};
 const exactContext=await page(exact);const p=exactContext.p,errs=exactContext.errs;
 await p.waitForFunction(()=>window.AqeeqProfileSnapshot?.()?.city==='الفيوم — مصر',{},{timeout:45000});await p.evaluate(()=>{localStorage.setItem('aqeeq_profile_cache_v1',JSON.stringify({name:'Other person',date:'1999-01-01',time:'01:00',city:'القاهرة'}));});const safeMine=await p.evaluate(()=>{const m=window.AqeeqChartContext?.getMine();return {cache:window.AqeeqProfileSnapshot(),mine:m&&{name:m.name,y:m.y,m:m.m,d:m.d,lat:m.lat,lon:m.lon}}});console.log('safeMine personal profile',safeMine);assert.equal(safeMine.mine?.y,2001);assert.equal(safeMine.mine?.d,18);assert.equal(safeMine.cache.date,'2001-04-18');
 for (const [tool,route,id] of [['life','/life-path/','lp-date'],['matrix','/destiny-matrix/','m-date'],['natal','/natal-chart/','f-date'],['genes','/gene-keys/','gk-f-date']]) {
   await p.evaluate(t=>{sessionStorage.setItem('aqeeq-profile-open-tool-v2',JSON.stringify({owner:'synthetic-profile-test',tool:t}))},tool);
   await p.goto('http://127.0.0.1:8765'+route,{waitUntil:'domcontentloaded',timeout:85000});
   await p.waitForFunction(id=>document.getElementById(id)?.value==='2001-04-18',id,{timeout:35000});
   if(tool==='natal'||tool==='genes'){const prefix=tool==='natal'?'f':'gk-f';await p.waitForFunction(prefix=>document.getElementById(prefix+'-time')?.value==='09:00'&&document.querySelector('[data-aq-city-id="'+prefix+'-city"] .aq-birth-query')?.value.includes('الفيوم'),prefix,{timeout:35000});}
   console.log('PASS saved profile prefilled',tool);
 }
 console.log('errors',errs);
 assert.deepEqual(errs,[]);await p.close();
 }
}catch(e){console.error(e);process.exitCode=1}finally{await b.close()}
