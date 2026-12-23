/* Offline integration test: actual native engine/UI and exact reader validators,
 * synthetic fixture-only response bodies. No real client or production service. */
const {chromium}=require('playwright');const assert=require('node:assert/strict');const path=require('node:path');const fs=require('node:fs');
const here=__dirname,repo=process.env.AQEEQ_REPO||path.resolve(here,'..');
const js=f=>path.join(repo,'assets/js',f);
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||process.env.CHROMIUM||undefined,headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 const page=await browser.newPage({viewport:{width:390,height:844}});const issues=[];page.on('pageerror',e=>issues.push(e.message));
 const html='<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><style>body{margin:0;font-family:Tahoma,Arial,sans-serif}svg.aqm-svg{max-width:100%}#mresult{width:100%}</style></head><body><div id="mresult"></div></body></html>';await page.route('http://localhost/**',route=>route.fulfill({contentType:'text/html',body:html}));await page.goto('http://localhost/');
 await page.addScriptTag({path:js('matrix-method-adapter.js')});
 await page.addScriptTag({path:js('destiny-matrix-data.js')});
 await page.evaluate(()=>{
  const txt='نص اصطناعي لاختبار مسار التقرير فقط، بدون أي ادعاء عن شخص حقيقي. هذا نص من نموذج الاختبار، وليس قراءة منشورة.';
  window.fixtureBlocks=(p,n)=>[{k:'h2',t:'اختبار العنوان '+p+' '+n},{k:'p',t:txt+' '+p+' '+n+' '+txt.repeat(3)}];
  window.fixturePreview=false;window.fixtureDelay=0;window.fixtureOwner=true;window.fixtureRequests=[];
  const payload=(position,n,code)=>({schemaVersion:1,mode:'individual',position,...(n?{number:n}:{code}),preview:window.fixturePreview,version:'fixture-v1',blocks:fixtureBlocks(position,n||code),reflection_question:'سؤال المراجعة التجريبي '+(n||code)});
  window.fetch=async (url,opt)=>{
    const name=String(url).match(/individual\/([^?]+)\.json/)?.[1];if(!name)throw Error('fixture path not expected '+url);window.fixtureRequests.push(name);if(window.fixtureDelay)await new Promise(r=>setTimeout(r,window.fixtureDelay));
    let data;if(name.startsWith('karmic_tail-')){const code=name.slice(12);data={...payload('karmic_tail',0,code),legacy:{title:'أرشيف الذيل '+code,blocks:fixtureBlocks('قديم',code)}};}else if(name.startsWith('program-'))data=payload('composite_program',0,name.slice(8));else{const m=/^(.+)-(\d{2})$/.exec(name);data=payload(m[1],+m[2]);}return {ok:true,json:async()=>data};
  };
  function line(n){const deep={reflection_question:'سؤال الأصل '+n}; ['theme','potential','challenge','practice','questions','channel','gift','trap','roots','fallPatterns','path','stage','light','shadow','family','protocol','reflectiveQuestions'].forEach(k=>deep[k]='نص أصلي اصطناعي '+k+' '+n);return {id:n,summary:'ملخص الأصل '+n,deep,fromMother:{summary:'الأصل الأمومي '+n,deep},fromFather:{summary:'الأصل الأبوي '+n,deep}}}
  const codes=[];for(let a=1;a<=22;a++)for(let b=1;b<=22;b++)for(let c=1;c<=22;c++){const code=[a,b,c].join('-');codes.push({code,title:'برنامج '+code,summary:'ملخص البرنامج '+code,deep:{pattern:'نمط '+code,daily:'يوم '+code,remedy:'توازن '+code,reflection_question:'سؤال '+code}})}
  const arcs=Array.from({length:22},(_,i)=>line(i+1));
  window.AqeeqMatrix={section:async id=>({schemaVersion:2,section:id,entries:id==='composite_programs'?codes:arcs}),gemini:async n=>({number:n,positions:Object.fromEntries(['core','money','love','mission','tail_entry'].map(p=>[p,{blocks:fixtureBlocks(p,n)}])),reference:{blocks:[]}}),geminiTails:async()=>({tails:[]}),karmicTail:async()=>null,arcana:async n=>({id:n,core:{psychology:'اختبار',gift:'اختبار',shadowTrap:'اختبار',growth:'اختبار'},chakras:{}}),chakraLower:async()=>({chakras:{},arcana:{}}),authoredCompletion:async()=>({})};
  window.AqSession={known:true,user:{id:'fixture'},isAdmin:true};
 });
 await page.addScriptTag({path:js('numerology-matrix.js')});await page.addScriptTag({path:js('matrix-editorial.js')});await page.addScriptTag({path:js('matrix-chakra-editorial.js')});
 await page.addScriptTag({path:path.join(here,'../assets/js/matrix-expert-report.js')});await page.addScriptTag({path:path.resolve(here,'../assets/js/matrix-expert-studio.js')});await page.addScriptTag({path:path.join(here,'../assets/js/matrix-expert-session.js')});
 await page.evaluate(()=>AqeeqMatrixUI.render(document.getElementById('mresult'),'2001-08-24','مستخدم الاختبار','male'));
 await page.waitForTimeout(100);
 await page.evaluate(async()=>{
  if(!crypto.subtle)throw Error('secure fixture context expected');
  window.fixtureCollectCalls=[];window.fixtureTableCalls=[];window.fixtureOwnerCalls=0;window.fixtureFailDB=false;window.fixtureRows=[];window.fixtureBadRows=[];
  function rows(...list){return list.flatMap(x=>x.chapters.flatMap(ch=>ch.records))}
  const original=AqMatrixExpertReport.collectReport;const report=await original(mresult,['center','personal','karmic_tail'],{ownerCheck:async()=>true});
  async function hash(blocks){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(AqMatrixExpertStudio.canonicalBlocks(blocks)));return Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,'0')).join('')}
  for(const rec of rows(report)){
   const orig=rec.sourceBlocks||rec.blocks,h=await hash(orig),data={schemaVersion:1,status:'approved',locale:'ar-EG',sourcePath:rec.sourcePath,sourceVersion:rec.sourceVersion,sourceSha256:h,blocks:orig.map((b,i)=>({k:b.k,t:'قراية مصرية معتمدة '+rec.sourceKey+' '+i})),reflection_question:'سؤال بالمصري: إيه اللي لفت نظرك؟'};
   if(rec.legacyBlocks?.length){data.legacySourceSha256=await hash(rec.legacyBlocks);data.legacyBlocks=rec.legacyBlocks.map((b,i)=>({k:b.k,t:'قراية الأرشيف بالمصري '+i}));data.legacyTitle='عنوان الأرشيف بالمصري';if(rec.legacyLabel)data.legacyLabel=rec.legacyLabel}
   const row={source_path:rec.sourcePath,source_version:rec.sourceVersion,source_sha256:h,payload:data};window.fixtureRows.push(row);
   if(rec.sourceKey.startsWith('personal-'))window.fixtureBadRows.push({...row,source_sha256:'0'.repeat(64)},{...row,source_version:'wrong-version'});else window.fixtureBadRows.push(row)
  }
  window.fixtureCurrentRows=fixtureBadRows;
  window.aqeeqSupabase={rpc:async name=>{fixtureOwnerCalls++;if(name!=='is_matrix_expert_owner')throw Error('unexpected RPC');return {error:null,data:fixtureOwner}},from:name=>{if(name!=='matrix_expert_dialect')throw Error('unexpected table');let paths=[],versions=[],selection='',signal;const builder={select(s){selection=s;return this},in(col,v){if(col==='source_path')paths=v;else if(col==='source_version')versions=v;else throw Error('unexpected query');return this},abortSignal(sig){signal=sig;return this},then(ok,bad){fixtureTableCalls.push({paths:[...paths],selection});return Promise.resolve().then(()=>signal?.aborted?{error:'aborted',data:null}:fixtureFailDB?{error:'denied',data:null}:{error:null,data:fixtureCurrentRows.filter(x=>paths.includes(x.source_path)&&(!versions.length||versions.includes(x.source_version)))}).then(ok,bad)}};return builder}};
  AqMatrixExpertReport.collectReport=async (out,ids,options)=>{fixtureCollectCalls.push([...ids]);return original(out,ids,options)};
  const p=document.createElement('section');p.id='aqm-workspace-expert';mresult.append(p);window.fixturePanel=p;
 });
 // Non-owner: optimistic injected callback cannot open a public fallback.
 await page.evaluate(async()=>{AqSession.user=null;AqSession.isAdmin=false;await AqMatrixExpertSession.mount(fixturePanel,{out:mresult,ownerCheck:async()=>true})});
 assert.equal(await page.locator('#aqm-workspace-expert').textContent(),'');assert.equal(await page.evaluate(()=>fixtureCollectCalls.length),0);
 await page.evaluate(async()=>{AqSession.user={id:'fixture'};AqSession.isAdmin=true;fixtureOwner=false;await AqMatrixExpertSession.mount(fixturePanel,{out:mresult})});
 assert.equal(await page.locator('#aqm-workspace-expert').textContent(),'');assert.equal(await page.evaluate(()=>fixtureTableCalls.length),0);
 // Authorized mount creates all 17 native headers and no reading requests.
 await page.evaluate(async()=>{fixtureOwner=true;window.fixtureCleanup=await AqMatrixExpertSession.mount(fixturePanel,{out:mresult})});
 const cards=page.locator('#aqm-workspace-expert .aqxs-card');assert.equal(await cards.count(),17);assert.equal(await page.locator('#aqm-workspace-expert details[open]').count(),0);assert.equal(await page.evaluate(()=>fixtureCollectCalls.length),0);assert.equal(await page.evaluate(()=>fixtureTableCalls.length),0);
 assert.equal(await page.locator('#aqm-workspace-expert').getByRole('button',{name:/PDF|تقرير|السعر/}).count(),0);
 for(const width of [320,390,1366]){await page.setViewportSize({width,height:800});const overflow=await page.locator('.aqxs-session').evaluate(e=>e.scrollWidth-e.clientWidth);assert.ok(overflow<=1,'session horizontal overflow '+width);const min=await cards.evaluateAll(cs=>Math.min(...cs.map(c=>c.querySelector('summary').getBoundingClientRect().height)));assert.ok(min>=44,'mobile tap target');}
 await page.setViewportSize({width:390,height:844});const center=page.locator('.aqxs-card[data-chapter-id=center]'),centerSummary=center.locator('summary');await centerSummary.scrollIntoViewIfNeeded();const y=await page.evaluate(()=>scrollY);await centerSummary.focus();await centerSummary.press('Enter');await center.locator('[data-state=ready].aqxs-status').waitFor({timeout:5000});const y2=await page.evaluate(()=>scrollY);assert.ok(Math.abs(y2-y)<=2,'opening changed scroll from '+y+' to '+y2);
 assert.equal(await center.locator('.aqxs-record').count(),2);assert.equal(await center.locator('.aqxs-badge[data-state=incomplete]').count(),0);assert.equal(await center.getByText(/قراية مصرية معتمدة/).count(),4);assert.equal(await center.getByText(/نص اصطناعي لاختبار مسار التقرير/).count(),0);assert.deepEqual(await page.evaluate(()=>fixtureCollectCalls),[['center']]);assert.deepEqual(await page.evaluate(()=>fixtureTableCalls[0].paths.sort()),['matrix/editorial/individual/core-07.json','matrix/editorial/individual/core_intimacy-07.json']);
 // Second card is independently lazy. Wrong SHA and wrong version cannot masquerade as Egyptian.
 const personal=page.locator('.aqxs-card[data-chapter-id=personal]');await personal.locator('summary').click();await personal.locator('[data-state=incomplete].aqxs-status').waitFor({timeout:5000});assert.equal(await center.locator('.aqxs-record').count(),2);assert.equal(await personal.locator('.aqxs-badge[data-state=incomplete]').count(),1);assert.equal(await personal.getByText(/نص اصطناعي|قراية مصرية معتمدة/).count(),0);assert.deepEqual(await page.evaluate(()=>fixtureCollectCalls),[['center'],['personal']]);
 await page.evaluate(()=>fixtureCurrentRows=fixtureRows);await personal.getByRole('button',{name:'إعادة المحاولة'}).click();await personal.locator('[data-state=ready].aqxs-status').waitFor({timeout:5000});assert.equal(await personal.locator('.aqxs-record').count(),1);
 // Exact tail requires the separately versioned and hashed archive plus modern blocks.
 const tail=page.locator('.aqxs-card[data-chapter-id=karmic_tail]');await tail.locator('summary').click();await tail.locator('[data-state=ready].aqxs-status').waitFor({timeout:5000});assert.equal(await tail.getByText(/قراية الأرشيف بالمصري/).count(),2);assert.equal(await tail.locator('h4 bdi').textContent(),'6-5-17');
 // Collapse clears private body, preserves other cards, and refreshes authorization when reopened.
 await tail.getByRole('button',{name:'إغلاق التبويب'}).click();await page.waitForTimeout(50);assert.equal(await tail.locator('.aqxs-record').count(),0);assert.equal(await tail.locator('summary').evaluate(el=>document.activeElement===el),true);assert.equal(await center.locator('.aqxs-record').count(),2);
 // In-flight close aborts the independent load and cannot paint a late result.
 await page.evaluate(()=>fixtureDelay=200);await tail.locator('summary').click();await tail.locator('[data-state=pending].aqxs-status').waitFor();await tail.locator('summary').click();await page.waitForTimeout(300);assert.equal(await tail.locator('.aqxs-record').count(),0);assert.equal(await tail.locator('[aria-busy=true]').count(),0);await page.evaluate(()=>fixtureDelay=0);
 // Private query error fails closed, not with Arabic Fusha filler.
 await page.evaluate(()=>fixtureFailDB=true);await tail.locator('summary').click();await tail.locator('[data-state=error].aqxs-status').waitFor({timeout:5000});assert.equal(await tail.locator('.aqxs-record').count(),0);await page.evaluate(()=>fixtureFailDB=false);await tail.getByRole('button',{name:'إعادة المحاولة'}).click();await tail.locator('[data-state=ready].aqxs-status').waitFor({timeout:5000});
 // User/account change clears every section and pending request.
 await page.evaluate(()=>{AqSession.user={id:'another'};AqSession.isAdmin=false;document.dispatchEvent(new CustomEvent('aq:session'))});assert.equal(await cards.count(),0);assert.equal(await page.locator('#aqm-workspace-expert').textContent(),'');
 // Recalculation while session is open destroys stale reading content.
 await page.evaluate(async()=>{AqSession.user={id:'fixture'};AqSession.isAdmin=true;window.fixtureCleanup=await AqMatrixExpertSession.mount(fixturePanel,{out:mresult})});await centerSummary.click();await center.locator('[data-state=ready].aqxs-status').waitFor({timeout:5000});await page.evaluate(()=>{const previous=fixturePanel;AqeeqMatrixUI.render(mresult,'1998-11-11','بيانات أخرى','female');window.oldFixturePanel=previous});await page.waitForTimeout(100);assert.equal(await page.evaluate(()=>oldFixturePanel.textContent),'');assert.equal(await cards.count(),0);
 assert.equal(issues.length,0,issues.join('\n'));console.log(JSON.stringify({checked:['guest and owner RPC denial','17 headers and no upfront readings','320/390/1366 width and 44px targets','keyboard open and no scroll jump','exact source path+version+SHA','partial label, no Fusha filler','retry exact translation','tail archive/modern hash and ordered code','independent close and aborted load','private library error closed','account change and stale chart wipe']},null,2));await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
