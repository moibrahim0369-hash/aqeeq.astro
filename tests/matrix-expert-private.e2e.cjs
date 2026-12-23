const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const workspace=fs.readFileSync(path.join(__dirname,'../assets/js/matrix-workspace.js'),'utf8');
const studio=fs.readFileSync(path.join(__dirname,'../assets/js/matrix-expert-studio.js'),'utf8');
const fakeReport=`
window.AqMatrixExpertReport={
 chapterCatalog:()=>[{id:'center',title:'الجوهر'},{id:'money_line',title:'المال'},{id:'talents',title:'المواهب'},{id:'purposes',title:'الغاية'}],
 collectReport:async(out,ids,{ownerCheck})=>{if(!await ownerCheck())throw Error('forbidden');window.collectCalls.push(ids);return {chapters:ids.map(id=>({id,title:id,records:[{title:'قراءة',sourcePath:'matrix/editorial/individual/core-07.json',sourceVersion:'v1',blocks:[{k:'p',t:'النص الفصيح الأصلي'}]}]}))}},
 mountPreview:async(panel,report,{ownerCheck,title})=>{if(!await ownerCheck())throw Error('forbidden');panel.textContent=title+' — معاينة';return ()=>{panel.textContent='';}}
};`;
const fixture=`<!doctype html><html dir="rtl"><head><meta charset="utf-8"><style>body{font-family:Arial;width:100%;margin:0}.sec{padding:12px}#mresult{max-width:720px;margin:auto}</style></head><body><div id="mresult"><section class="aqm-shell"><svg class="aqm-svg"><g data-position="core" data-arcana="7"></g></svg><div class="aqm-tabs"><a class="aqm-tab">التفسيرات</a></div><div id="aqm-chakras"></div><div class="aqm-lines"></div><div id="aqm-forecast"></div><div id="aqm-readings"><article class="aqm-acc-item" id="aqm-sec-center"><h4 class="aqm-acc-title">الجوهر</h4><div class="aqm-acc-badges"><span>7</span></div></article></div></section></div><script>
window.AqSession={isAdmin:false,user:null};window.rpcAllow=false;window.collectCalls=[];window.saves=[];
window.aqeeqSupabase={rpc:async()=>({data:window.rpcAllow,error:null}),from:(name)=>({
 select:()=>({eq:async()=>({data:[],error:null}),in:async()=>({data:[],error:null})}),
 upsert:async(v)=>{window.saves.push(v);return {error:null}}
})};
window.setLogin=(user,admin,rpc)=>{window.AqSession={user:user?{id:user}:null,isAdmin:admin};window.rpcAllow=rpc;document.dispatchEvent(new CustomEvent('aq:session'));if(admin)document.dispatchEvent(new CustomEvent('aq:admin'))}
</script><script src="/assets/js/matrix-workspace.js"></script><script>window.AqMatrixWorkspace.prepare(document.getElementById('mresult'))</script></body></html>`;
(async()=>{
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||process.env.CHROMIUM||undefined,headless:true,args:['--no-sandbox']});
for(const width of [320,390,1366]){
 const page=await browser.newPage({viewport:{width,height:900}});const errors=[];page.on('pageerror',e=>errors.push(String(e)));
 let moduleLoads=0;
 await page.route('https://example.test/**',route=>{const u=new URL(route.request().url());if(u.pathname.endsWith('matrix-workspace.js'))return route.fulfill({contentType:'application/javascript',body:workspace});if(u.pathname.endsWith('matrix-expert-studio.js')){moduleLoads++;return route.fulfill({contentType:'application/javascript',body:studio})}if(u.pathname.endsWith('matrix-expert-report.js'))return route.fulfill({contentType:'application/javascript',body:fakeReport});return route.fulfill({contentType:'text/html',body:fixture})});
 await page.goto('https://example.test/');const tab=page.locator('[data-aq-workspace-tab=expert]');
 assert(!await tab.isVisible());assert.equal(moduleLoads,0);
 await page.evaluate(()=>setLogin('nonowner',false,false));assert(!await tab.isVisible());
 await page.evaluate(()=>setLogin('claimed-owner',true,false));await page.waitForTimeout(50);assert(!await tab.isVisible());assert.equal(moduleLoads,0);
 await page.evaluate(()=>setLogin('claimed-owner',true,true));await tab.waitFor({state:'visible'});await page.evaluate(()=>{window.rpcAllow=false});await tab.click();await page.getByText('تعذّر فتح مكتب الخبير الآن.').waitFor();assert.equal(moduleLoads,0);
 await page.evaluate(()=>setLogin(null,false,false));assert(!await tab.isVisible());
 await page.evaluate(()=>setLogin('verified-owner',true,true));await tab.click();await page.getByText('مكتب عقيق · وضع الخبير').waitFor();
 await page.locator('.aqxe-select').first().selectOption('money');
 await page.locator('.aqxe-input').fill('650.50');await page.getByRole('button',{name:'حفظ السعر'}).click();await page.getByText('تم حفظ السعر الخاص بك.').waitFor();
 assert.deepEqual(await page.evaluate(()=>saves),[{owner_id:'verified-owner',product_id:'money',price_minor:65050,currency:'EGP'}]);
 await page.getByRole('button',{name:'فتح قراءة الجلسة بالمصري'}).click();await page.getByText('المصرية المعتمدة: 0 من 3').waitFor();assert.equal(await page.getByText('النسخة الفصحى الأصلية · المصرية قيد الإعداد').count(),3);
 await page.getByRole('button',{name:'معاينة تقرير العميل PDF'}).click();await page.getByText('تقرير المال والعمل — معاينة').waitFor();
 const fit=await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1);assert(fit,'overflow at '+width);
 await page.evaluate(()=>setLogin(null,false,false));assert(!await tab.isVisible());assert.equal(await page.locator('#aqm-workspace-expert').textContent(),'');assert.equal(errors.length,0,JSON.stringify(errors));await page.close();
}
await browser.close();console.log('PASS: 320/390/1366, guest and non-owner blocked, fake owner RPC denied, authorized price isolation, explicit source fallback, logout clears private panel.');
})().catch(e=>{console.error(e);process.exit(1)});
