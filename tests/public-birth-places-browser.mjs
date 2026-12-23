import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const BASE=process.env.AQ_TEST_BASE||'http://127.0.0.1:8765';
const browser=await chromium.launch({args:['--no-sandbox']});
const page=await browser.newPage({viewport:{width:390,height:844}});
const picker=(id)=>page.locator('.aq-birth-picker').filter({has:page.locator('input.aq-birth-query')});
async function city(id,query='Fayoum'){
 const q=page.locator('#'+id).locator('xpath=preceding-sibling::div[contains(@class,"aq-birth-picker")][1]'); await q.waitFor({state:'visible',timeout:25000});
 await q.locator('input').fill('+20');await q.getByRole('button',{name:/مصر/}).first().waitFor();
 await q.getByRole('button',{name:/مصر/}).first().click();
 await q.locator('input').fill(query);
 await q.getByRole('button',{name:/الفيوم/}).first().waitFor();await q.getByRole('button',{name:/الفيوم/}).first().click();
 const record=await page.locator('#'+id).evaluate(s=>window.__aqCITIES()[Number(s.value)]);
 assert.equal(record.__aqGeoNameId,361320);assert.equal(record.tz,'Africa/Cairo');assert.ok(Math.abs(record.lat-29.30995)<1e-6);
 return q;
}
async function birthForm(path,ids,result){
 await page.goto(BASE+path,{waitUntil:'domcontentloaded'});
 const form=page.locator('#'+ids[0]).locator('xpath=ancestor::form[1]');
 await form.waitFor({state:'visible',timeout:25000});
 for(const id of ids)await city(id);
 for(const q of await form.getByLabel('اليوم',{exact:true}).all())await q.selectOption({label:'15'});
 for(const q of await form.getByLabel('الشهر',{exact:true}).all())await q.selectOption({label:'مايو'});
 for(const q of await form.getByLabel('السنة',{exact:true}).all())await q.selectOption({label:'1994'});
 for(const q of await form.locator('input[type=checkbox][id*="unknown"]').all())await q.check();
 for(const q of await form.locator('input[id*=name]').all())if(await q.isVisible())await q.fill('اختبار تجريبي');
 await form.evaluate(f=>{for(const e of f.querySelectorAll('input[type=date]'))if(!e.value){e.value='1994-05-15';e.dispatchEvent(new Event('change',{bubbles:true}));}});
 const q=await city(ids[0]);await q.locator('input').fill('الغيوم');await q.getByRole('status').getByText(/لا توجد نتيجة/).waitFor();
 assert.equal(await page.locator('#'+ids[0]).inputValue(),'');const submit=form.locator('button[type=submit],input[type=submit]').first();await submit.click();
 await q.getByRole('status').getByText(/اختر مدينة/).waitFor();
 assert.equal(await page.locator('#'+ids[0]).inputValue(),'');
 await city(ids[0],'الفيوم');
 await q.getByRole('button',{name:/مسح/}).click();assert.equal(await page.locator('#'+ids[0]).inputValue(),'');
 await city(ids[0]);await submit.click();try{await page.locator(result).waitFor({state:'visible',timeout:15000})}catch(e){console.log('Form diagnostic',path,await form.evaluate(f=>[...f.querySelectorAll('input[id], select[id], [role=alert], .ferr')].map(n=>[n.id,n.type,n.type==='password'?'':n.value??n.textContent.trim()])));throw e}
 console.log(path,'valid calculation UI displayed');
}
try{
 await birthForm('/natal-chart/',['f-city'],'#result');
 await birthForm('/gene-keys/',['gk-f-city'],'#gk-out');
 await birthForm('/vedic-chart/',['eam-b-city'],'#eam-content .eam-chart, #eam-content svg');
 await birthForm('/synastry/',['cp1-city','cp2-city'],'#cp-out');
 await page.goto(BASE+'/today/',{waitUntil:'domcontentloaded'});await page.locator('#td-city-btn').click();
 await page.locator('#td-city-q').fill('+1');await page.locator('#td-city-list button').filter({hasText:'Canada'}).waitFor({state:'visible'});
 await page.locator('#td-city-list button').filter({hasText:'United States'}).waitFor({state:'visible'});
 await page.locator('#td-city-q').fill('الكيوم');await page.locator('#td-city-list').getByText(/لا توجد نتيجة/).waitFor();
 await page.locator('#td-city-q').fill('Fayoum');await page.locator('#td-city-list button').filter({hasText:'الفيوم'}).first().click();assert.match(await page.locator('#td-city-btn').innerText(),/الفيوم/);
 await page.goto(BASE+'/live-sky/',{waitUntil:'domcontentloaded'});const loc=page.locator('#aq-sky-place-query');await loc.waitFor({state:'visible'});await loc.fill('Fayoum');await page.locator('#aq-sky-place-results li').filter({hasText:'الفيوم'}).first().click();
 assert.match(await page.locator('.aq-sky-place-note').innerText(),/الفيوم/);await loc.fill('الغيوم');await page.locator('.aq-sky-place-note').getByText(/لا توجد نتيجة/).waitFor();
 console.log('Shared atlas UI and location validation smoke passed.');
} finally {await browser.close()}
