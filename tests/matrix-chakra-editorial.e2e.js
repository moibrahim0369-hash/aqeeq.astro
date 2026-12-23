const assert=require('node:assert/strict'),path=require('path'),{chromium}=require('playwright'),adapter=require('../assets/js/matrix-method-adapter.js');
const base=process.env.BASE||'http://127.0.0.1:8883';
const sample=(position,number,preview=false)=>({schemaVersion:1,mode:'individual',position,number,version:'test-only',preview,blocks:[{k:'h2',t:'عنوان تجريبي '+position+' '+number},{k:'p',t:'نص اختبار فقط.'}],reflection_question:'سؤال مراجعة؟'});
const keys=['sahasrara','ajna','vishuddha','anahata','manipura','svadhisthana','muladhara'],roles=['physics','energy','emotions'];
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/tmp/chromium',args:['--no-sandbox','--disable-dev-shm-usage']});try{
for(const [width,preview] of [[320,true],[390,false],[1366,false]]){
 const p=await browser.newPage({viewport:{width,height:844},isMobile:width<600,hasTouch:width<600,locale:'ar-EG'}),requests=[],errors=[];p.on('pageerror',e=>errors.push(e.message));await p.route('**/*',async r=>{
  const u=r.request().url();
  if(u.includes('/functions/v1/astro-content')&&r.request().method()==='POST'){const body=r.request().postDataJSON();const files={};for(const path of body?.paths||[]){const m=/^matrix\/editorial\/individual\/(chakra_\w+)-(\d{2})\.json$/.exec(path);if(m){requests.push(path);files[path]=preview?{locked:true,hook:sample(m[1],+m[2],true)}:sample(m[1],+m[2])}}return r.fulfill({status:200,contentType:'application/json',headers:{'Access-Control-Allow-Origin':'*'},body:JSON.stringify({locked:preview,files})})}
  const m=/\/assets\/data\/matrix\/editorial\/individual\/(chakra_\w+)-(\d{2})\.json/.exec(u);if(m&&u.startsWith(base)){requests.push(m[0]);return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(sample(m[1],+m[2],preview))})}
  return u.startsWith(base)||/^(blob|data):/.test(u)?r.continue():r.abort();
 });
 await p.goto(base+'/destiny-matrix/',{waitUntil:'domcontentloaded'});await p.waitForTimeout(600);await p.waitForFunction(()=>!!window.AqMatrixChakraEditorial);
 const reject=p.getByRole('button',{name:'رفض',exact:true});if(await reject.count()&&await reject.first().isVisible())await reject.first().click();
 await p.locator('#m-name').fill('اختبار');
 const pick=p.locator('#m-date').locator('xpath=..').locator('select');await pick.nth(0).selectOption('6');await pick.nth(1).selectOption('5');await pick.nth(2).selectOption('1999');await p.locator('#mform button[type=submit]').click();await p.locator('#mresult[data-aq-num-ready]').waitFor({state:'visible',timeout:30000});
 await p.locator('[data-aq-workspace-tab=chak]').click();const section=p.locator('#aqm-workspace-chak');await section.locator('.aqm-chakra-expanded-editorial').waitFor({state:'visible',timeout:20000});assert.equal(await section.locator('.aqm-chakra-detail').count(),3);assert.equal(requests.length,0);
 const m=adapter.calculateDestinyMatrix('1999-05-06');
 for(const key of [keys[0],keys[1],keys[2]]){const card=section.locator('[data-chakra-key='+key+']');await card.locator('summary').click();await card.locator('.aqm-chakra-editorial-part').first().waitFor({state:'visible',timeout:20000});for(const role of roles){const x=card.locator('[data-chakra-role='+role+']'),n=m.chakras.rows[key][role];assert.equal(Number(await x.getAttribute('data-chakra-number')),n);assert.equal(await x.locator('.aqm-g-h1').textContent(),'عنوان تجريبي chakra_'+key+'_'+role+' '+n)}assert.equal(await card.locator('.aqm-chakra-editorial-part').count(),3);await card.getByRole('button',{name:'إغلاق القراءة'}).click();assert.equal(await card.locator('.aqm-chakra-editorial-part').first().isVisible(),false)}
 assert.ok(requests.length>=9&&requests.length<=18,JSON.stringify(requests));assert.equal(await section.locator('#aqm-chakras').isVisible(),true);assert.equal(await p.locator('#aqm-sec-chakras .aqm-chakra-table').count(),1);assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);assert.deepEqual(errors,[]);console.log('PASS chakra exact 3 role values, lazy three cards, no eager load, table retained, width',width);await p.close();
}
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
