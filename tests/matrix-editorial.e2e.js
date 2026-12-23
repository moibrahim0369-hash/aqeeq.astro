/* Private editorial payloads are deliberately not present in the repository.
 * Test the native UI with a synthetic protected-content response instead. */
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const base=process.env.BASE||'http://127.0.0.1:8816';
const sample=(position,number,preview=false)=>({schemaVersion:1,mode:'individual',position,number,version:'test-only',preview,blocks:[{k:'h2',t:'عنوان تجريبي للموضع '+position},{k:'p',t:'هذه بيانات اختبار مصطنعة للتحقق من العرض فقط.'}],reflection_question:'سؤال تجريبي؟'});
const tailSample=(code,preview=false)=>({schemaVersion:1,mode:'individual',position:'karmic_tail',code,version:'test-only',preview,legacy:{title:'الذيل الأصلي '+code,label:'اسم الأصل '+code,blocks:[{k:'h2',t:'عنوان الأصل المطابق '+code},{k:'p',t:'نص أصلي محفوظ تجريبي.'},{k:'li',t:'مفتاح قديم'},{k:'c',t:'تفصيل قديم.'}]},blocks:[{k:'h2',t:'تفسير التركيبة المطابقة '+code},{k:'p',t:'توسعة افتراضية لا تحتوي على بيانات حقيقية.'}],reflection_question:'سؤال تجريبي'});
const compositeWitness=['1999-05-06','2000-01-06','1900-08-18','1900-09-11','1969-04-22','1900-10-10'];
const missingProgramCodes=new Set(['6-6-18','18-9-9','11-17-6','7-19-12']);
const compositeEngine=require('../assets/js/matrix-method-adapter.js');
const compositeCodes=new Set(compositeWitness.flatMap(d=>{const P=compositeEngine.calculateDestinyMatrix(d).compositePrograms;return [P.personalTriad,P.spiritualTriad,P.materialTriad].map(x=>x.join('-'));}));
const compositeBase={schemaVersion:2,section:'composite_programs',entries:[...compositeCodes].filter(c=>!missingProgramCodes.has(c)).concat(['18-6-6','9-9-18','6-17-11','12-19-7']).map(code=>({code,title:'الأصل المطابق '+code,summary:'ملخص محفوظ '+code,deep:{pattern:'نمط محفوظ',daily:'تجربة محفوظة',remedy:'خطوة محفوظة',reflection_question:'سؤال محفوظ'}}))};
const sampleProgram=(code,preview=false)=>({schemaVersion:1,mode:'individual',position:'composite_program',code,version:'test-only',preview,blocks:[{k:'h2',t:'البرنامج المستقل '+code},{k:'p',t:'نص اختبار فقط.'}],reflection_question:'سؤال تجريبي'});
const legacySample={positions:{
 money:{blocks:[{k:'h2',t:'بوابة المال: التدفق السلس'},{k:'p',t:'هذا النص القديم التجريبي يبقى ظاهراً إلى جانب القراءة الموسعة.'}],reflection_question:'سؤال قديم؟'},
 love:{blocks:[{k:'h2',t:'قراءة الحب الأصلية'},{k:'p',t:'نص أصلي تجريبي يبقى بجانب القراءة الموسعة.'}]},
 tail_entry:{blocks:[{k:'h2',t:'كيف يظهر الذيل في اليوم العادي يظهر في هذا المثال التجريبي عند تكرار نمط في الحياة اليومية مع أسئلة متعددة. # أثره على من حوله هذه فقرة تجريبية منفصلة تحتوي على تفاصيل متعددة محفوظة. # ما يحل العقدة يحلها اختبار الفصل بين العنوان والنص في القراءة التجريبية.'}]},
 mission:{blocks:[{k:'h2',t:'كيف تتحول الرسالة إلى عمل يومي الرسالة مثال تجريبي نحتاج إلى الحفاظ على كل كلمة فيه. # ما الذي يؤجل الرسالة أكثر ما يؤخرها مثال مستقل يوضح المشكلة. # حين يلتقي الصوت بالناس في العمل يمكن اختبار تنسيق هذه الفقرة الطويلة حتى لا تتحول إلى عنوان.'}]}
},reference:{blocks:[]}};
(async()=>{
 const browser=await chromium.launch(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage']}:{});
 try {
 for(const [width,preview] of [[320,true],[390,false],[1366,false]]){
  const ctx=await browser.newContext({viewport:{width,height:844},isMobile:width<600,hasTouch:width<600,locale:'ar-EG'});
  await ctx.route('**/*',async r=>{
   const url=r.request().url();
   if(url.includes('/functions/v1/astro-content')&&r.request().method()==='POST'){
    const b=r.request().postDataJSON();const files={};
    for(const path of b?.paths||[]){
     const m=/^matrix\/editorial\/individual\/(core|core_intimacy|forecast_day|forecast_week|forecast_month|forecast_year|personal|money|money_material|love|love_entry|channel_balance|talents_sky|talents_actualization|talents_extension|talents_mother|talents_father|father_upper|father_lower|father_combined|mother_upper|mother_lower|mother_combined|ancestry_root|ancestry_common|mission_personal|mission_social|mission_spiritual|children_care|children_generation|transformation_balance|transformation_sky|transformation_earth|repetition|age_00|age_10|age_20|age_30|age_40|age_50|age_60|age_70)-(\d+)\.json$/.exec(path);
     if(m)files[path]=preview?{locked:true,hook:sample(m[1],Number(m[2]),true)}:sample(m[1],Number(m[2]));
     else if(path==='matrix/sections/composite_programs.json')files[path]=preview?{locked:true,hook:{...compositeBase,entries:compositeBase.entries.slice(0,1)}}:compositeBase;
     else if(/^matrix\/editorial\/individual\/program-\d+-\d+-\d+\.json$/.test(path)){const c=path.match(/program-(\d+-\d+-\d+)/)[1];files[path]=preview?{locked:true,hook:sampleProgram(c,true)}:sampleProgram(c);}
     else if(/^matrix\/editorial\/individual\/karmic_tail-\d+-\d+-\d+\.json$/.test(path)){const c=path.match(/karmic_tail-(\d+-\d+-\d+)/)[1];files[path]=preview?{locked:true,hook:tailSample(c,true)}:tailSample(c);}
     else if(/^matrix\/gemini\/pos-\d+\.json$/.test(path))files[path]={...legacySample,number:Number(path.match(/pos-(\d+)/)[1])};
     else if(path==='matrix/gemini/tails.json')files[path]={tails:[]};
    }
    return r.fulfill({status:200,contentType:'application/json',headers:{'Access-Control-Allow-Origin':'*'},body:JSON.stringify({locked:preview,files})});
   }
   if(/\/assets\/data\/matrix\/gemini\/pos-\d+\.json/.test(url)&&url.startsWith(base))return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({...legacySample,number:Number(url.match(/pos-(\d+)/)[1])})});
   if(/\/assets\/data\/matrix\/gemini\/tails\.json/.test(url)&&url.startsWith(base))return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({tails:[]})});
   if(url.includes('/assets/data/matrix/sections/composite_programs.json')&&url.startsWith(base))return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(preview?{...compositeBase,entries:compositeBase.entries.slice(0,1)}:compositeBase)});
   const programMatch=/\/assets\/data\/matrix\/editorial\/individual\/program-(\d+-\d+-\d+)\.json/.exec(url);
   if(programMatch&&url.startsWith(base))return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(sampleProgram(programMatch[1],preview))});
   const tailMatch=/\/assets\/data\/matrix\/editorial\/individual\/karmic_tail-(\d+-\d+-\d+)\.json/.exec(url);
   if(tailMatch&&url.startsWith(base))return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(tailSample(tailMatch[1],preview))});
   const m=/\/assets\/data\/matrix\/editorial\/individual\/(core|core_intimacy|forecast_day|forecast_week|forecast_month|forecast_year|personal|money|money_material|love|love_entry|channel_balance|talents_sky|talents_actualization|talents_extension|talents_mother|talents_father|father_upper|father_lower|father_combined|mother_upper|mother_lower|mother_combined|ancestry_root|ancestry_common|mission_personal|mission_social|mission_spiritual|children_care|children_generation|transformation_balance|transformation_sky|transformation_earth|repetition|age_00|age_10|age_20|age_30|age_40|age_50|age_60|age_70)-(\d+)\.json/.exec(url);
   if(m&&url.startsWith(base))return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(sample(m[1],Number(m[2]),preview))});
   return url.startsWith(base)||/^(blob|data):/.test(url)?r.continue():r.abort();
  });
  const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(base+'/destiny-matrix/',{waitUntil:'domcontentloaded'});await p.waitForTimeout(1000);
  const reject=p.getByRole('button',{name:'رفض',exact:true});if(await reject.count()&&await reject.first().isVisible())await reject.first().click();
  async function calc(day,month,year){
   await p.locator('#m-name').fill('اختبار');
   const pick=p.locator('#m-date').locator('xpath=..').locator('select');
   await pick.nth(0).selectOption(String(day));await pick.nth(1).selectOption(String(month));await pick.nth(2).selectOption(String(year));
   await p.locator('#mform button[type=submit]').click();
   await p.locator('#mresult[data-aq-num-ready]').waitFor({state:'visible',timeout:30000});
  }
  await calc(6,5,1999);
  async function check(position='core',adult=true){
   const key=position==='core'?'core':'personal_A';
   const id=position==='core'?'center':'personal';
   const n=await p.locator('#mresult svg.aqm-svg [data-position='+key+']').getAttribute('data-arcana');
   const section=p.locator('#aqm-sec-'+id);await section.locator('.aqm-acc-header').click();
   const unit=section.locator('.aqm-editorial-unit');await unit.waitFor({state:'visible',timeout:20000});
   const part=unit.locator('[data-aq-editorial-role='+position+']');
   assert.ok((await part.locator('.aqm-slot-title').textContent()).includes('الأركانا '+n));
   assert.equal(await part.locator('.aqm-g-h1').textContent(),'عنوان تجريبي للموضع '+position);
   if(position==='core'){const sex=unit.locator('[data-aq-editorial-role=core_intimacy]');assert.equal(await sex.count(),adult?1:0,'adult-only companion');if(adult)assert.equal(await sex.locator('.aqm-g-h1').textContent(),'عنوان تجريبي للموضع core_intimacy');}
   assert.equal(await section.locator('.aqm-content-grid').isVisible(),false,'legacy grid must be hidden');
   assert.equal(await part.locator('.aqm-reflection').count(),preview?0:1);
   await section.locator('[data-aq-matrix-close]').click();assert.equal(await unit.isVisible(),false);
   return n;
  }
  async function moneyCheck(){
   const section=p.locator('#aqm-sec-money_line');await section.locator('.aqm-acc-header').click();const unit=section.locator('.aqm-editorial-unit');await unit.waitFor({state:'visible',timeout:20000});
   const keys={money:'money',money_material:'axis_right_mid',channel_balance:'balance'};
   for(const [role,key] of Object.entries(keys)){
    const n=await p.locator('#mresult svg.aqm-svg [data-position='+key+']').getAttribute('data-arcana');
    const part=unit.locator('[data-aq-editorial-role='+role+']');
    assert.ok((await part.locator('.aqm-slot-title').textContent()).includes('الأركانا '+n));
    assert.equal(await part.locator('.aqm-g-h1').textContent(),'عنوان تجريبي للموضع '+role);
    assert.equal(await part.locator('.aqm-reflection').count(),preview?0:1);
   }
   await section.getByText('بوابة المال: التدفق السلس',{exact:true}).waitFor({state:'visible',timeout:15000});
   assert.equal(await section.locator('.aqm-content-grid').isVisible(),true,'approved original money content remains visible');
   assert.equal(await unit.locator('.aqm-editorial-part').count(),3);
   await section.locator('[data-aq-matrix-close]').click();
  }
  async function loveCheck(adult=true){
   const section=p.locator('#aqm-sec-love_line');await section.locator('.aqm-acc-header').click();
   const unit=section.locator('.aqm-editorial-unit');
   if(adult){
    await unit.waitFor({state:'visible',timeout:20000});
    for(const [role,key] of Object.entries({love:'love',love_entry:'tail_D2',channel_balance:'balance'})){
     const n=await p.locator('#mresult svg.aqm-svg [data-position='+key+']').getAttribute('data-arcana');
     const part=unit.locator('[data-aq-editorial-role='+role+']');
     assert.ok((await part.locator('.aqm-slot-title').textContent()).includes('الأركانا '+n));
     assert.equal(await part.locator('.aqm-g-h1').textContent(),'عنوان تجريبي للموضع '+role);
    }
    assert.equal(await unit.locator('.aqm-editorial-part').count(),3);
   }else {await section.getByText('قراءة الحب الأصلية',{exact:true}).waitFor({state:'visible'});assert.equal(await unit.count(),0);}
   await section.getByText('قراءة الحب الأصلية',{exact:true}).waitFor({state:'visible',timeout:15000});
   await section.locator('[data-aq-matrix-close]').click();
  }
  async function talentCheck(){
   const section=p.locator('#aqm-sec-talents');await section.locator('.aqm-acc-header').click();const unit=section.locator('.aqm-editorial-unit');await unit.waitFor({state:'visible',timeout:20000});
   const keys={talents_sky:'talents_B',talents_actualization:'axis_top_mid',talents_extension:'axis_top_outer',talents_mother:'mother_top',talents_father:'father_top'};
   for(const [role,key] of Object.entries(keys)){
    const n=await p.locator('#mresult svg.aqm-svg [data-position='+key+']').getAttribute('data-arcana');
    const part=unit.locator('[data-aq-editorial-role='+role+']');assert.ok((await part.locator('.aqm-slot-title').textContent()).includes('الأركانا '+n));
    assert.equal(await part.locator('.aqm-g-h1').textContent(),'عنوان تجريبي للموضع '+role);
   }
   assert.equal(await unit.locator('.aqm-editorial-part').count(),5);assert.equal(await section.locator('.aqm-content-grid').isVisible(),true);
   await section.locator('[data-aq-matrix-close]').click();
  }
  async function fatherCheck(){
   const section=p.locator('#aqm-sec-father_line');await section.locator('.aqm-acc-header').click();const unit=section.locator('.aqm-editorial-unit');await unit.waitFor({state:'visible',timeout:20000});
   const upper=Number(await p.locator('#mresult svg.aqm-svg [data-position=father_top]').getAttribute('data-arcana')),lower=Number(await p.locator('#mresult svg.aqm-svg [data-position=father_bottom]').getAttribute('data-arcana'));
   const combined=Number(await section.locator('.aqm-acc-badges .aqm-bn').nth(2).textContent());assert.equal(combined,require('../assets/js/matrix-method-adapter.js').reduceArcana(upper+lower));
   for(const [role,n] of Object.entries({father_upper:upper,father_lower:lower,father_combined:combined})){
    const part=unit.locator('[data-aq-editorial-role='+role+']');assert.ok((await part.locator('.aqm-slot-title').textContent()).includes('الأركانا '+n));assert.equal(await part.locator('.aqm-g-h1').textContent(),'عنوان تجريبي للموضع '+role);
   }
   assert.equal(await unit.locator('.aqm-editorial-part').count(),3);assert.equal(await section.locator('.aqm-content-grid').isVisible(),true);await section.locator('[data-aq-matrix-close]').click();
  }
  async function motherCheck(){
   const section=p.locator('#aqm-sec-mother_line');await section.locator('.aqm-acc-header').click();const unit=section.locator('.aqm-editorial-unit');await unit.waitFor({state:'visible',timeout:20000});
   const upper=Number(await p.locator('#mresult svg.aqm-svg [data-position=mother_top]').getAttribute('data-arcana')),lower=Number(await p.locator('#mresult svg.aqm-svg [data-position=mother_bottom]').getAttribute('data-arcana'));
   const combined=Number(await section.locator('.aqm-acc-badges .aqm-bn').nth(2).textContent());assert.equal(combined,require('../assets/js/matrix-method-adapter.js').reduceArcana(upper+lower));
   for(const [role,n] of Object.entries({mother_upper:upper,mother_lower:lower,mother_combined:combined})){
    const part=unit.locator('[data-aq-editorial-role='+role+']');assert.ok((await part.locator('.aqm-slot-title').textContent()).includes('الأركانا '+n));assert.equal(await part.locator('.aqm-g-h1').textContent(),'عنوان تجريبي للموضع '+role);
   }
   assert.equal(await unit.locator('.aqm-editorial-part').count(),3);assert.equal(await section.locator('.aqm-content-grid').isVisible(),true);await section.locator('[data-aq-matrix-close]').click();
  }
  async function ancestryCheck(){
   const section=p.locator('#aqm-sec-ancestral_programs');await section.locator('.aqm-acc-header').click();const unit=section.locator('.aqm-editorial-unit');await unit.waitFor({state:'visible',timeout:20000});
   for(const [role,key] of Object.entries({ancestry_root:'ancestral_center',ancestry_common:'common_center'})){
    const n=await p.locator('#mresult svg.aqm-svg [data-position='+key+']').getAttribute('data-arcana');const part=unit.locator('[data-aq-editorial-role='+role+']');assert.ok((await part.locator('.aqm-slot-title').textContent()).includes('الأركانا '+n));assert.equal(await part.locator('.aqm-g-h1').textContent(),'عنوان تجريبي للموضع '+role);
   }
   assert.equal(await unit.locator('.aqm-editorial-part').count(),2);assert.equal(await section.locator('.aqm-content-grid').isVisible(),true);await section.locator('[data-aq-matrix-close]').click();
  }
  async function missionCheck(){
   const section=p.locator('#aqm-sec-purposes');await section.locator('.aqm-acc-header').click();const unit=section.locator('.aqm-editorial-unit');await unit.waitFor({state:'visible',timeout:20000});
   const P=require('../assets/js/matrix-method-adapter.js').calculateDestinyMatrix('1999-05-06');const roles=['mission_personal','mission_social','mission_spiritual'];const values=[P.purposes.personal,P.purposes.social,P.purposes.spiritual];
   for(let i=0;i<3;i++){const n=Number(await section.locator('.aqm-acc-badges .aqm-bn').nth(i).textContent());assert.equal(n,values[i]);const part=unit.locator('[data-aq-editorial-role='+roles[i]+']');assert.ok((await part.locator('.aqm-slot-title').textContent()).includes('الأركانا '+n));assert.equal(await part.locator('.aqm-g-h1').textContent(),'عنوان تجريبي للموضع '+roles[i]);}
   assert.equal(await unit.locator('.aqm-editorial-part').count(),3);assert.equal(await section.locator('.aqm-content-grid').isVisible(),true);await section.locator('[data-aq-matrix-close]').click();
  }
  async function childrenCheck(){
   const section=p.locator('#aqm-sec-children_line');await section.locator('.aqm-acc-header').click();const unit=section.locator('.aqm-editorial-unit');await unit.waitFor({state:'visible',timeout:20000});
   const P=require('../assets/js/matrix-method-adapter.js').calculateDestinyMatrix('1999-05-06');const roles=['children_care','children_generation'];const values=[P.childrenLine.childEnergy,P.childrenLine.generationKey];
   for(let i=0;i<2;i++){const n=Number(await section.locator('.aqm-acc-badges .aqm-bn').nth(i).textContent());assert.equal(n,values[i]);const part=unit.locator('[data-aq-editorial-role='+roles[i]+']');assert.ok((await part.locator('.aqm-slot-title').textContent()).includes('الأركانا '+n));assert.equal(await part.locator('.aqm-g-h1').textContent(),'عنوان تجريبي للموضع '+roles[i]);}
   assert.equal(await unit.locator('.aqm-editorial-part').count(),2);assert.equal(await section.locator('.aqm-content-grid').isVisible(),true);await section.locator('[data-aq-matrix-close]').click();
  }
  async function transformationCheck(){
   const section=p.locator('#aqm-sec-transformation_rx');await section.locator('.aqm-acc-header').click();const unit=section.locator('.aqm-editorial-unit');await unit.waitFor({state:'visible',timeout:20000});
   const P=require('../assets/js/matrix-method-adapter.js').calculateDestinyMatrix('1999-05-06');const roles=['transformation_balance','transformation_sky','transformation_earth'];const values=[P.transformationKeys.balancePoint,P.transformationKeys.skyAxis,P.transformationKeys.earthAxis];
   for(let i=0;i<3;i++){const n=Number(await section.locator('.aqm-acc-badges .aqm-bn').nth(i).textContent());assert.equal(n,values[i]);const part=unit.locator('[data-aq-editorial-role='+roles[i]+']');assert.ok((await part.locator('.aqm-slot-title').textContent()).includes('الأركانا '+n));assert.equal(await part.locator('.aqm-g-h1').textContent(),'عنوان تجريبي للموضع '+roles[i]);}
   assert.equal(await unit.locator('.aqm-editorial-part').count(),3);assert.equal(await section.locator('.aqm-content-grid').isVisible(),true);await section.locator('[data-aq-matrix-close]').click();
  }
  async function ageCheck(){
   const section=p.locator('#aqm-sec-age_cycles');await section.locator('.aqm-acc-header').click();const unit=section.locator('.aqm-editorial-unit');await unit.waitFor({state:'visible',timeout:20000});
   const P=require('../assets/js/matrix-method-adapter.js').calculateDestinyMatrix('1999-05-06');
   for(let i=0;i<8;i++){const age=i*10,role='age_'+String(age).padStart(2,'0'),n=Number(await section.locator('.aqm-acc-badges .aqm-bn').nth(i).textContent());assert.equal(n,P.ageMap[age]);const part=unit.locator('[data-aq-editorial-role='+role+']');assert.ok((await part.locator('.aqm-slot-title').textContent()).includes('الأركانا '+n));assert.equal(await part.locator('.aqm-g-h1').textContent(),'عنوان تجريبي للموضع '+role);}
   assert.equal(await unit.locator('.aqm-editorial-part').count(),8);assert.equal(await section.locator('.aqm-content-grid').isVisible(),true);await section.locator('[data-aq-matrix-close]').click();
  }
  async function compositeCheck(date){
   const section=p.locator('#aqm-sec-composite_programs');await section.locator('.aqm-acc-header').click();const unit=section.locator('.aqm-composite-editorial');await unit.waitFor({state:'visible',timeout:20000});
   const P=compositeEngine.calculateDestinyMatrix(date).compositePrograms,groups=new Map();for(const [kind,t] of [['personal',P.personalTriad],['spiritual',P.spiritualTriad],['material',P.materialTriad]]){const c=t.join('-');if(!groups.has(c))groups.set(c,[]);groups.get(c).push(kind)}
   assert.equal(await unit.locator('.aqm-ordered-program').count(),groups.size);
   for(const [code,kinds] of groups){const card=unit.locator('[data-program-code="'+code+'"]');assert.equal(await card.getAttribute('data-program-kinds'),kinds.join(','));assert.equal(await card.locator('.aqm-program-context').count(),kinds.length);
    if(missingProgramCodes.has(code))await card.getByText('البرنامج المستقل '+code,{exact:true}).waitFor({state:'visible',timeout:20000});
    else if(!preview||compositeBase.entries[0].code===code)await card.getByText('الأصل المطابق '+code,{exact:true}).waitFor({state:'visible',timeout:20000});
    else await card.getByText('تفسير هذه التركيبة المطابقة غير متاح ضمن القراءة الحالية؛ لا نعرض تفسيرًا لتركيبة معكوسة.',{exact:true}).waitFor({state:'visible',timeout:20000});
   }
   assert.equal(await section.locator('.aqm-content-grid').isVisible(),false);await section.locator('[data-aq-matrix-close]').click();
  }
  const old=await check();const oldPersonal=await check('personal');await moneyCheck();await loveCheck();await talentCheck();await fatherCheck();await motherCheck();await ancestryCheck();await missionCheck();await childrenCheck();await transformationCheck();await ageCheck();await compositeCheck('1999-05-06');
  await p.locator('[data-aq-workspace-tab=code]').click();
  const rcard=p.locator('details[data-repetition-number]').first();await rcard.waitFor({state:'visible',timeout:10000});const rn=Number(await rcard.getAttribute('data-repetition-number'));
  assert.ok(rn>=1&&rn<=22);assert.equal(await rcard.locator('.aqmx-repeat-reading .aqm-g-h1').count(),0);
  await rcard.locator('summary').click();await rcard.locator('.aqmx-repeat-reading .aqm-g-h1').first().waitFor({state:'visible',timeout:20000});assert.equal(await rcard.locator('.aqmx-repeat-reading .aqm-g-h1').first().textContent(),'عنوان تجريبي للموضع repetition');assert.ok(await rcard.locator('.aqmx-position').count()>1);await rcard.locator('summary').click();
  await p.locator('[data-aq-workspace-tab=fc]').click();
  const day=p.locator('.aqm-fc-c-day .aqm-fc-open');
  const dn=await day.getAttribute('data-fc-arcana');
  await day.click();const forecast=p.locator('#aqm-forecast-editorial');await forecast.locator('.aqm-g-h1').first().waitFor({state:'visible',timeout:15000});
  assert.equal(await forecast.locator('.aqm-g-h1').first().textContent(),'عنوان تجريبي للموضع forecast_day');
  assert.ok((await forecast.locator('.aqm-slot-title').textContent()).includes('الأركانا '+dn));
  assert.equal(await day.getAttribute('aria-expanded'),'true');
  await forecast.getByRole('button',{name:'إغلاق القراءة'}).click();assert.equal(await forecast.count(),0);
  assert.equal(await day.getAttribute('aria-expanded'),'false');
  const week=p.locator('.aqm-fc-c-week .aqm-fc-open'),wn=await week.getAttribute('data-fc-arcana');
  await week.click();await forecast.locator('.aqm-g-h1').first().waitFor({state:'visible',timeout:15000});
  assert.equal(await forecast.locator('.aqm-g-h1').first().textContent(),'عنوان تجريبي للموضع forecast_week');
  assert.ok((await forecast.locator('.aqm-slot-title').textContent()).includes('الأركانا '+wn));
  assert.equal(await week.getAttribute('aria-expanded'),'true');
  await day.click();await forecast.locator('.aqm-g-h1').first().waitFor({state:'visible',timeout:15000});
  assert.equal(await forecast.locator('.aqm-g-h1').first().textContent(),'عنوان تجريبي للموضع forecast_day');
  assert.equal(await week.getAttribute('aria-expanded'),'false');
  await forecast.getByRole('button',{name:'إغلاق القراءة'}).click();assert.equal(await forecast.count(),0);
  const month=p.locator('.aqm-fc-c-month .aqm-fc-open'),mn=await month.getAttribute('data-fc-arcana');
  await month.click();await forecast.locator('.aqm-g-h1').first().waitFor({state:'visible',timeout:15000});
  assert.equal(await forecast.locator('.aqm-g-h1').first().textContent(),'عنوان تجريبي للموضع forecast_month');
  assert.ok((await forecast.locator('.aqm-slot-title').textContent()).includes('الأركانا '+mn));
  await forecast.getByRole('button',{name:'إغلاق القراءة'}).click();
  const listed=p.locator('.aqm-fc-month .aqm-fc-open').first(),ln=await listed.getAttribute('data-fc-arcana');
  await listed.click();await forecast.locator('.aqm-g-h1').first().waitFor({state:'visible',timeout:15000});
  assert.equal(await forecast.locator('.aqm-g-h1').first().textContent(),'عنوان تجريبي للموضع forecast_month');
  assert.ok((await forecast.locator('.aqm-slot-title').textContent()).includes('الأركانا '+ln));
  assert.equal(await forecast.evaluate(e=>e.tagName),'LI');
  await forecast.getByRole('button',{name:'إغلاق القراءة'}).click();assert.equal(await forecast.count(),0);
  const yearCard=p.locator('.aqm-fc-c-year .aqm-fc-open'),yn=await yearCard.getAttribute('data-fc-arcana');
  await yearCard.click();await forecast.locator('.aqm-g-h1').first().waitFor({state:'visible',timeout:15000});
  assert.equal(await forecast.locator('.aqm-g-h1').first().textContent(),'عنوان تجريبي للموضع forecast_year');
  assert.ok((await forecast.locator('.aqm-slot-title').textContent()).includes('الأركانا '+yn));
  await forecast.getByRole('button',{name:'إغلاق القراءة'}).click();assert.equal(await forecast.count(),0);
  await p.locator('[data-aq-workspace-tab=read]').click();
  async function checkTail(expected){
   const tail=p.locator('#aqm-sec-karmic_tail');
   const code=(await Promise.all(['tail_D2','tail_D3','tail_entry'].map(k=>p.locator('#mresult svg.aqm-svg [data-position='+k+']').getAttribute('data-arcana')))).join('-');
   if(expected)assert.equal(code,expected);
   assert.equal((await tail.locator('.aqm-acc-badges .aqm-bn').allTextContents()).join('-'),code);
   assert.equal(await tail.getAttribute('data-kt-redirect'),null);
   await tail.locator('.aqm-acc-header').click();
   const exact=tail.locator('.aqm-tail-editorial');await exact.locator('.aqm-tail-extension h5').first().waitFor({state:'visible',timeout:15000});
   assert.equal(await exact.getAttribute('data-aq-tail-code'),code);
   assert.equal(await exact.locator('.aqm-tail-archive-name').textContent(),'الاسم الأرشيفي · اسم الأصل '+code);
   assert.equal(await exact.locator('.aqm-tail-extension h5').first().textContent(),'تفسير التركيبة المطابقة '+code);
   assert.equal(await exact.locator('.aqm-tail-original h5').first().textContent(),'عنوان الأصل المطابق '+code);
   assert.equal(await exact.locator('.aqm-tail-original .aqm-g-c').textContent(),'تفصيل قديم.');
   assert.equal(await exact.locator('.aqm-reflection').count(),preview?0:1);
   assert.equal(await tail.locator('.aqm-g-tail-title').isVisible(),false);
   return tail;
  }
  const tail=await checkTail();
  await tail.getByText('كيف يظهر الذيل في اليوم العادي',{exact:true}).waitFor({state:'visible',timeout:15000});
  assert.equal(await tail.locator('h6.aqm-g-h2').getByText('أثره على من حوله',{exact:true}).count(),1);
  assert.ok((await tail.locator('.aqm-content-grid').innerText()).includes('هذه فقرة تجريبية منفصلة تحتوي على تفاصيل متعددة محفوظة.'));
  await tail.locator('[data-aq-matrix-close]').click();
  await p.locator('[data-aq-workspace-tab=expert]').click();
  await p.locator('#mresult svg.aqm-svg [data-position=core]').evaluate(n=>n.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true})));
  assert.equal(await p.locator('[data-aq-workspace-tab=read]').getAttribute('aria-selected'),'true');
  await p.locator('#aqm-sec-center .aqm-editorial-unit').waitFor({state:'visible'});
  assert.equal(await p.locator('#aqm-sec-center .aqm-content-grid').isVisible(),false);
  await p.locator('#aqm-sec-center [data-aq-matrix-close]').click();
  await p.locator('[data-aq-workspace-tab=expert]').click();
  await p.locator('#mresult svg.aqm-svg [data-position=personal_A]').evaluate(n=>n.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true})));
  assert.equal(await p.locator('[data-aq-workspace-tab=read]').getAttribute('aria-selected'),'true');
  await p.locator('#aqm-sec-personal .aqm-editorial-unit').waitFor({state:'visible'});
  assert.equal(await p.locator('#aqm-sec-personal .aqm-g-h1').textContent(),'عنوان تجريبي للموضع personal');
  await p.locator('#aqm-sec-personal [data-aq-matrix-close]').click();
  await p.locator('[data-aq-workspace-tab=expert]').click();
  await p.locator('#mresult svg.aqm-svg [data-position=axis_right_mid]').evaluate(n=>n.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true})));
  assert.equal(await p.locator('[data-aq-workspace-tab=read]').getAttribute('aria-selected'),'true');
  await p.locator('#aqm-sec-money_line .aqm-editorial-unit').waitFor({state:'visible'});
  assert.equal(await p.locator('#aqm-sec-money_line [data-aq-editorial-role=money_material] .aqm-g-h1').textContent(),'عنوان تجريبي للموضع money_material');
  await p.locator('#aqm-sec-money_line [data-aq-matrix-close]').click();
  await p.locator('[data-aqrb-action=new]:visible').click();await calc(8,7,1994);
  const updated=await check();assert.notEqual(old,updated);const updatedPersonal=await check('personal');assert.notEqual(oldPersonal,updatedPersonal);await moneyCheck();
  if(process.env.TAIL_ALL==='1'&&width===390){
   const A=require('../assets/js/matrix-method-adapter.js'),witness={};
   for(let y=1970;y<=1976;y++)for(let mo=1;mo<=12;mo++)for(let d=1;d<=28;d++){
    const P=A.calculateDestinyMatrix(`${y}-${String(mo).padStart(2,'0')}-${String(d).padStart(2,'0')}`);const code=[P.intermediate.D2,P.intermediate.D3,P.anchors.D].join('-');if(!witness[code])witness[code]=[d,mo,y];
   }
   assert.equal(Object.keys(witness).length,26);
   for(const [code,date] of Object.entries(witness)){
    await p.locator('[data-aqrb-action=new]:visible').click();await calc(...date);const tail=await checkTail(code);await tail.locator('[data-aq-matrix-close]').click();console.log('PASS ordered karmic tail',code,date.join('/'));
   }
  }
  if(process.env.COMPOSITE_ALL==='1'&&width===390){for(const date of compositeWitness.slice(1)){await p.locator('[data-aqrb-action=new]:visible').click();const [y,m,d]=date.split('-').map(Number);await calc(d,m,y);await compositeCheck(date);console.log('PASS exact composite program witness',date)}}
  await p.locator('[data-aqrb-action=new]:visible').click();await calc(6,7,2022);await check('core',false);await loveCheck(false);
  const minorTail=p.locator('#aqm-sec-karmic_tail');await minorTail.locator('.aqm-acc-header').click();await minorTail.getByText('مصفوفة الطفل',{exact:true}).waitFor({state:'visible'});assert.equal(await minorTail.locator('.aqm-tail-extension').count(),0);await minorTail.locator('[data-aq-matrix-close]').click();
  assert.deepEqual(errors,[]);console.log('PASS editorial center, personal and money',width,preview?'guest preview':'full',old,updated);
  await ctx.close();
 }
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
