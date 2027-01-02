const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{chromium}=require('playwright');
const L=require('../assets/js/aqeeq-lifepath-core.js');
const base='http://127.0.0.1:8765',root=path.resolve(__dirname,'..');
const norm=s=>String(s).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/\s+/g,' ').trim();
const style=async l=>l.evaluate(n=>{const s=getComputedStyle(n);return {background:s.backgroundColor,border:s.borderTopColor,radius:s.borderTopLeftRadius,shadow:s.boxShadow,fontSize:s.fontSize,display:s.display}});
(async()=>{const b=await chromium.launch({headless:true,args:['--no-sandbox']});try{
for(const width of [320,390,1280]){
 const ctx=await b.newContext({viewport:{width,height:844},isMobile:width<600,hasTouch:width<600,locale:'ar-EG',acceptDownloads:true,serviceWorkers:'block'});
 const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));
 await p.route('**/*',async r=>{const u=new URL(r.request().url());if(u.origin!==base||r.request().method()!=='GET')return r.abort();let f=path.resolve(root,'.'+decodeURIComponent(u.pathname));if(!f.startsWith(root+path.sep))return r.abort();try{if(fs.statSync(f).isDirectory())f=path.join(f,'index.html');if(!fs.statSync(f).isFile())return r.fulfill({status:404,body:'fixture missing'});return r.fulfill({path:f})}catch{return r.fulfill({status:404,body:'fixture missing'})}});
 async function enter(id,y,m,d,name){const pick=p.locator('#'+id+'-date + .aq-ds');await pick.waitFor({state:'visible'});await pick.locator('.aq-ds-y').selectOption(String(y));await pick.locator('.aq-ds-m').selectOption(String(m));await pick.locator('.aq-ds-d').selectOption(String(d));await p.locator('#'+id+'-name').fill(name);}
 let refCard=null,refBtn=null;
 if(width===390){await p.goto(base+'/karmic-tail/',{waitUntil:'load'});await enter('kt',2004,3,12,'اختبار محلي');await p.locator('#kt-form button[type=submit]').click();const kt=p.locator('#kt-result .kt-banner');await kt.waitFor({state:'visible'});await p.locator('#kt-result [data-kt-public-i]').nth(6).waitFor({state:'visible'});refCard=await style(kt);refBtn=await style(kt.locator('[data-kt-edit]'));console.log('LP_KARMIC_REFERENCE '+JSON.stringify({profile:await kt.getAttribute('data-aqrb-report-profile'),card:refCard,button:refBtn}));}
 await p.goto(base+'/life-path/',{waitUntil:'load'});
 const reject=p.getByRole('button',{name:'رفض',exact:true});if(await reject.count()&&await reject.first().isVisible())await reject.first().click();
 async function submit(d,m,y,n){await enter('lp',y,m,d,n);await p.locator('#lpform button[type=submit]').first().click();await p.locator('#lpresult[data-aq-num-ready]').waitFor({state:'visible',timeout:30000});await p.locator('#lpresult [data-aq-life-group="main"]').waitFor({state:'visible'});}
 const card=p.locator('#lifepath [data-aqrb="lpresult"].aqrb-lp-report'),facts=card.locator('.aqrb-lp-facts'),edit=card.getByRole('button',{name:'تعديل البيانات',exact:true}),fresh=card.getByRole('button',{name:'خريطة جديدة',exact:true}),save=card.getByRole('button',{name:'حفظ الخريطة',exact:true});
 async function check(d,m,y,n){await card.waitFor({state:'visible',timeout:30000});assert.equal(await card.count(),1);const rows=(await facts.locator(':scope > div').allTextContents()).map(norm);
 assert.equal(rows.length,3);assert.ok(rows[0].includes(n||'بدون اسم'),rows.join('|'));assert.ok(rows[1].includes(String(d).padStart(2,'0')+'-'+String(m).padStart(2,'0')+'-'+y),rows.join('|'));const num=L.lifePath(d,m,y);assert.ok(rows[2].includes(String(num)),rows.join('|'));assert.equal(await p.locator('#lpresult .numbadge').first().evaluate(n=>AqLifeEditorialPlan.num(n.textContent)),num);
 assert(await edit.isVisible()&&await fresh.isVisible()&&await save.isVisible());
 const br=await facts.boundingBox(),er=await edit.boundingBox(),fr=await fresh.boundingBox(),sr=await save.boundingBox();assert.ok([er,fr,sr].every(r=>r.y>=br.y+br.height-1),'tools must sit below personal facts');
 assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'no horizontal layout overflow');
 for(const x of await p.locator('#lpresult :is([data-aq-life-group^="pinnacle:"],[data-aq-life-group^="challenge:"]) .aqm-acc-subtitle').all()){assert(await x.isVisible(),'stage age should be visible');assert.match(await x.textContent(),/سن|الميلاد/);}
 assert.equal(await p.locator('#lpresult [data-aq-life-inline] > .aqm-acc-item').count(),14);return {rows,number:num,cardStyle:await style(card),buttonStyle:await style(edit)};}
 await submit(24,8,2001,'اختبار محلي');const a=await check(24,8,2001,'اختبار محلي');console.log('LP_PROFILE '+JSON.stringify({width,...a}));
 assert.equal(a.cardStyle.background,'rgb(255, 255, 255)');assert.equal(a.cardStyle.radius,'24px');assert.equal(a.cardStyle.border,'rgb(227, 205, 159)');assert.equal(a.buttonStyle.radius,'999px');assert.equal(a.buttonStyle.background,'rgb(255, 253, 246)');assert.equal(a.buttonStyle.border,'rgb(211, 179, 116)');
 if(refCard&&refBtn){
  for(const k of ['background','border','radius'])assert.equal(a.cardStyle[k],refCard[k],'card reference '+k);
  for(const k of ['background','border','radius'])assert.equal(a.buttonStyle[k],refBtn[k],'tool reference '+k);
 }
 await edit.click();const modal=p.locator('#aqrb-matrix-edit');await modal.waitFor({state:'visible'});assert.equal(await modal.locator('#aqrb-matrix-edit-name').inputValue(),'اختبار محلي');assert.equal(await modal.getByLabel('اليوم',{exact:true}).inputValue(),'24');assert.equal(await modal.getByLabel('الشهر',{exact:true}).inputValue(),'8');assert.equal(await modal.getByLabel('السنة',{exact:true}).inputValue(),'2001');
 await modal.getByRole('button',{name:'إلغاء',exact:true}).click();await modal.waitFor({state:'hidden'});await check(24,8,2001,'اختبار محلي');
 await edit.click();await modal.waitFor({state:'visible'});await modal.locator('#aqrb-matrix-edit-name').fill('اختبار معدّل');await modal.getByLabel('السنة',{exact:true}).selectOption('1990');await modal.getByLabel('الشهر',{exact:true}).selectOption('5');await modal.getByLabel('اليوم',{exact:true}).selectOption('14');await modal.locator('button[type=submit]').click();await modal.waitFor({state:'hidden'});await p.waitForFunction(()=>document.querySelector('.aqrb-lp-facts')?.textContent.includes('اختبار معدّل'));await p.locator('#lpresult[data-aq-num-ready]').waitFor({state:'visible'});await check(14,5,1990,'اختبار معدّل');
 if(width===390){const [download]=await Promise.all([p.waitForEvent('download',{timeout:30000}),save.click()]);assert.equal(download.suggestedFilename(),'aqeeq-lifepath-tree.png');const file=await download.path();const bytes=fs.readFileSync(file);assert.ok(bytes.length>1000);assert.equal(bytes.subarray(1,4).toString(),'PNG');console.log('LP_PROFILE_PNG '+bytes.length);}
 await fresh.click();await p.locator('#lpform').waitFor({state:'visible'});await card.waitFor({state:'hidden'});assert.ok(!await p.locator('#lpresult').isVisible());await submit(1,1,2000,'');await check(1,1,2000,'');
 assert.deepEqual(errors,[]);console.log('PASS profile '+width+' edit/cancel/recalc/new, stages, no name');await ctx.close();
}
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
