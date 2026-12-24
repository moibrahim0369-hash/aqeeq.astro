import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const b=await chromium.launch({headless:true});
const linkRow={id:'a2f24010-80be-4aa0-90ff-ee8874401101',user_id:'synthetic-profile-test',input_data:{form:'cp-form',fields:{'cp1-date':'2001-04-18','cp1-time':'09:00','cp1-name':'نور الاختبار','cp2-date':'1994-01-05','cp2-time':'17:35','cp2-name':'مريم الاختبار'},places:{'cp1-city':'361320','cp2-city':'360630'}}};
const wrongRow={...linkRow,id:'a2f24010-80be-4aa0-90ff-ee8874401102',user_id:'not-owner',input_data:{...linkRow.input_data,fields:{...linkRow.input_data.fields,'cp2-name':'خصوصي'}}};
const badRow={...linkRow,id:'a2f24010-80be-4aa0-90ff-ee8874401103',input_data:{...linkRow.input_data,fields:{...linkRow.input_data.fields,'cp1-date':'2000-01-01','cp2-name':'طرف آخر'}}};
const stub=(initial)=>`
(() => {
let row=${JSON.stringify(initial)}, user={id:'synthetic-profile-test',email:'synthetic@example.invalid',user_metadata:{full_name:'نور الاختبار'}}, session={access_token:'synthetic',user}, subscribers=[];
window.__profileMock={writes:[], reads:[], get row(){return row},emit(ev,s){session=s;user=s?.user;subscribers.forEach(cb=>cb(ev,s))}};
function query(t){let p=null;let id='';const q={select(){return q},eq(k,v){if(k==='id')id=v;return q},order(){return q},limit(){return q},in(){return q},neq(){return q},is(){return q},upsert(v){p=v;return q},insert(v){p=v;return q},update(v){p=v;return q},delete(){return q},async single(){return run()},async maybeSingle(){return run()},then(resolve,reject){return Promise.resolve(run()).then(resolve,reject)}};function run(){if(t==='account_saved_charts')return {data:${JSON.stringify([linkRow,wrongRow,badRow])},error:null};if(t!=='profiles')return {data:[],error:null};if(id&&id!==session.user.id)return {data:null,error:{message:'wrong owner'}};if(p){if(p.id!==session.user.id)return {data:null,error:{message:'wrong owner'}};row={...row,...p};window.__profileMock.writes.push({...p})}else window.__profileMock.reads.push(id);return {data:row,error:null}}return q;}
window.supabase={createClient(){return {auth:{getSession:async()=>({data:{session},error:null}),getUser:async()=>({data:{user},error:null}),onAuthStateChange(cb){subscribers.push(cb);setTimeout(()=>cb('INITIAL_SESSION',session),0);return {data:{subscription:{unsubscribe(){}}}}},updateUser:async({data})=>{user.user_metadata={...user.user_metadata,...data};if(session)session.user=user;window.__profileMock.writes.push(data);return {data:{user},error:null}},signOut:async()=>({error:null}),signInWithPassword:async()=>({data:{session},error:null})},from:query,rpc:async()=>({data:[],error:null}),storage:{from(){return {upload:async()=>({error:{message:'blocked in test'}}),getPublicUrl:()=>({data:{publicUrl:''}})}}},functions:{invoke:async()=>({data:null,error:null})},channel(){const c={on(){return c},subscribe(){return c},unsubscribe(){return c}};return c},removeChannel(){}}}};
})();
`;


const a={id:'synthetic-profile-test',first_name:'نور',last_name:'الاختبار',birth_date:'2001-04-18',birth_time:'09:00',birth_time_unknown:false,birth_city:'الفيوم',birth_country:'مصر',avatar_path:null,profile_completed_at:'2026-01-01'};
const bProfile={...a,birth_date:'1994-01-05',birth_time:'17:35',birth_city:'القاهرة'};
const cases=[['today/?aq_design_preview=1',a,'first'],['today/?aq_design_preview=1',bProfile,'second'],['today/?aq_design_preview=1',{...a,birth_time_unknown:true,birth_time:null},'unknown'],['?aq_design_preview=1#today',a,'rooToday'],['#for-you',null,'guestDefault'],['today/?aq_design_preview=1',null,'guestToday']];
const results=[];
async function check([path,profile,key]){
 const p=await b.newPage({viewport:{width:key==='second'?320:390,height:844},timezoneId:'Africa/Cairo',serviceWorkers:'block',ignoreHTTPSErrors:true});let errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.route('**/*',r=>{const u=new URL(r.request().url());if(u.hostname.endsWith('supabase.co'))return r.abort();if(u.pathname.endsWith('/supabase-client.js')){
 const mock=profile?stub(profile):stub(a).replace("session={access_token:'synthetic',user}","session=null").replace("let p=null;let id='';","let p=null;let id='';");
 return r.fulfill({status:200,contentType:'application/javascript',body:mock+'\nexport const supabase=window.supabase.createClient(); window.aqeeqSupabase=supabase; export async function handleDailyStreak(){return null;}'});
 }return r.continue()});
 try{
 await p.goto('http://127.0.0.1:8775/'+path,{waitUntil:'domcontentloaded',timeout:70000});
 if(profile){
 await p.waitForSelector('#aq-personal-today .pt-card',{state:'visible',timeout:60000});
 if(key!=='unknown')assert.equal(await p.locator('header .aqh-join span').first().textContent(),'أنت');
 const data=await p.evaluate(()=>({cards:document.querySelectorAll('#aq-personal-today .pt-card').length,days:[...document.querySelectorAll('#aq-personal-today .pt-day')].map(x=>x.dataset.date),sources:[...document.querySelectorAll('#aq-personal-today .pt-source')].map(x=>x.textContent),types:[...document.querySelectorAll('#aq-personal-today .pt-card')].map(x=>x.dataset.readingType),overflow:document.documentElement.scrollWidth>innerWidth,notice:document.querySelector('#aq-personal-today .pt-notice')?.textContent}));
 if(key==='rooToday')assert.match(p.url(),/\/today\/\?aq_design_preview=1/);assert.equal(data.days.length,7);
 const visual=await p.evaluate(()=>[...document.querySelectorAll('#aq-personal-today .pt-card')].every(e=>{const s=getComputedStyle(e);return s.borderRadius==='0px'&&s.borderTopWidth==='0px'&&s.borderBottomWidth==='0px'&&s.backgroundColor==='rgba(0, 0, 0, 0)'&&s.boxShadow==='none'}));assert.equal(visual,true);assert.equal(await p.locator('#aq-personal-today .pt-label').count(),0);assert.equal(await p.locator('#aq-personal-today .pt-head h1').textContent(),'يومك مع عقيق');assert.ok(await p.locator('#aq-personal-today .pt-head h1').evaluate(e=>parseFloat(getComputedStyle(e).fontSize)<=20));assert.equal(await p.locator('#aq-personal-today .pt-card .pt-meta-footer .pt-date').count(),data.cards);assert.ok(await p.locator('#aq-personal-today .pt-gold-rule').first().evaluate(e=>e.getBoundingClientRect().height<=2));assert.equal(data.overflow,false);assert.equal(new Set(data.days).size,7);
 if(key==='unknown'){assert.ok(data.types.every(x=>x==='number'));assert.match(data.notice,/استكمال البيانات/)}else{assert.ok(data.types.includes('day'));assert.ok(data.types.includes('pattern'));assert.ok(data.types.includes('article'));assert.ok(data.types.includes('general'));assert.ok(data.sources.some(x=>x.includes('البيت')));}
 const summary=p.locator('#aq-personal-today details summary').first();await summary.scrollIntoViewIfNeeded();await summary.click();assert.equal(await summary.evaluate(e=>e.parentElement.open),true);if(key!=='unknown')assert.ok(await p.locator('#aq-personal-today .pt-daycard .pt-detail p').first().textContent());

 if(key==='first'){
 const manage=p.locator('#aq-personal-today .pt-link-manage');
 assert.equal(await manage.locator('option').count(),2);
 await manage.locator('summary').click();await manage.locator('select').selectOption(linkRow.id);await manage.getByRole('button',{name:'حفظ الاختيار'}).click();
 await p.waitForSelector('#aq-personal-today .pt-relationship',{timeout:20000});assert.equal(await p.locator('#aq-personal-today .pt-relationship').count(),7);
 assert.match(await p.locator('#aq-personal-today .pt-relationship').first().textContent(),/مريم الاختبار/);assert.equal(await p.locator('#aq-personal-today').getByText('خصوصي',{exact:true}).count(),0);
 assert.equal(await p.evaluate(()=>window.__profileMock.writes.some(x=>x.aqeeq_today_relationship_v1==='a2f24010-80be-4aa0-90ff-ee8874401101')),true);
 await p.evaluate(()=>window.__profileMock.emit('SIGNED_OUT',null));
 await p.locator('#aq-personal-today .pt-invite h2').filter({hasText:'يومك يبدأ من خريطتك'}).waitFor({timeout:20000});
 assert.equal(await p.locator('#aq-personal-today .pt-card').count(),0);
 assert.equal(await p.locator('header .aqh-join span').first().textContent(),'انضم الآن');
 }
 results.push({key,data});console.log(JSON.stringify({key,pass:true,data,errors}));
 }else if(key==='guestDefault'){await p.locator('#aq-fyg-home').waitFor({state:'visible',timeout:35000});console.log(JSON.stringify({key,pass:true,errors}));}
 else{await p.locator('#aq-personal-today .pt-invite h2').filter({hasText:'يومك يبدأ من خريطتك'}).waitFor({timeout:35000});assert.equal(await p.locator('#aq-personal-today .pt-card').count(),0);console.log(JSON.stringify({key,pass:true,errors}));}
 assert.deepEqual(errors,[]);
 }catch(e){console.log(JSON.stringify({key,pass:false,error:e.message,errors,body:await p.evaluate(()=>document.querySelector('#aq-personal-today')?.innerText.slice(0,600)).catch(()=>null)}));process.exitCode=1}finally{await p.close();}
}
const q=cases.slice();await Promise.all(Array.from({length:2},async()=>{while(q.length)await check(q.shift())}));
const A=results.find(x=>x.key==='first')?.data,B=results.find(x=>x.key==='second')?.data;if(A&&B){assert.notDeepEqual(A.sources,B.sources);console.log('PASS different accounts have different calculated sources')};await b.close();
