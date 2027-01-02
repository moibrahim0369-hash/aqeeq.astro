/* Run against a served checkout: BASE=http://127.0.0.1:8816 node tests/numerology-stable-opening.e2e.js */
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const base=process.env.BASE||'http://127.0.0.1:8816';
const modes=[
 ['life-path','lpform','lpresult',['lp-name'],['lp-date']],
 ['life-path-compatibility','synastry-form','syn-result',['syn-name-a','syn-name-b'],['syn-date-a','syn-date-b']],
 ['destiny-matrix','mform','mresult',['m-name'],['m-date']],
 ['destiny-matrix-compatibility','mxc-form','mxc-result',['mxc-n1','mxc-n2'],['mxc-d1','mxc-d2']],
 ['destiny-matrix-child','mxk-form','mxk-result',['mxk-n'],['mxk-d']]
];
(async()=>{
 const browser=await chromium.launch(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage']}:{});
 try {
  async function page(slug,width=390){
   const ctx=await browser.newContext({viewport:{width,height:844},isMobile:width<600,hasTouch:width<600,locale:'ar-EG'});
   await ctx.route('**/*',r=>r.request().url().startsWith(base)||/^(blob|data):/.test(r.request().url())?r.continue():r.abort());
   const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.goto(base+'/'+slug+'/',{waitUntil:'domcontentloaded'});await p.waitForTimeout(1000);
   const reject=p.getByRole('button',{name:'رفض',exact:true});if(await reject.count()&&await reject.first().isVisible())await reject.first().click();
   return {p,ctx,errors};
  }
  for(const [slug,form,out,names,dates] of modes){
   const {p,ctx,errors}=await page(slug);
   async function fill(year){
    for(let i=0;i<names.length;i++)await p.locator('#'+names[i]).fill('اختبار '+(i+1));
    for(let i=0;i<dates.length;i++){
     const pick=p.locator('#'+dates[i]).locator('xpath=..').locator('select');
     await pick.nth(0).selectOption(String(6+i));await pick.nth(1).selectOption('5');await pick.nth(2).selectOption(String(year+i));
    }
   }
   await fill(slug.endsWith('child')?2020:1999);
   // Observe actual frames, including intermediate renderers and font swaps.
   await p.evaluate(id=>{
    const el=document.getElementById(id);window.legacyFrames=[];window.captureFrames=true;
    function frame(){
     if(!window.captureFrames)return;
     const visible=n=>n&&!n.hidden&&n.getClientRects().length&&getComputedStyle(n).visibility==='visible';
     if(visible(el)){
      const list=el.querySelector('[data-aq-matrix-inline]'),head=el.querySelector('.aqm-acc-title');
      if(!list||!visible(head)||!getComputedStyle(head).fontFamily.includes('Cairo'))window.legacyFrames.push('unprepared result');
     }
     requestAnimationFrame(frame);
    }requestAnimationFrame(frame);
   },out);
   await p.locator('#'+form+' button[type=submit]').first().click();
   await p.locator('#'+out+'[data-aq-num-ready]').waitFor({state:'visible',timeout:30000});
   const card=p.locator('#'+out+' [data-aq-matrix-inline] .aqm-acc-header').first();
   await card.click();await p.waitForTimeout(150);
   await p.locator('[data-aqrb-action=new]:visible').click();
   await p.locator('#'+form).waitFor({state:'visible'});
   await p.waitForTimeout(300);
   assert.equal(await p.locator('#'+out).isVisible(),false,slug);
   for(const date of dates)assert.equal(await p.locator('#'+date).inputValue(),'',slug);
   await fill(slug.endsWith('child')?2021:1998);
   await p.locator('#'+form+' button[type=submit]').first().click();
   await p.locator('#'+out+'[data-aq-num-ready]').waitFor({state:'visible',timeout:30000});
   const frames=await p.evaluate(()=>{window.captureFrames=false;return window.legacyFrames});
   assert.deepEqual(frames,[],slug);assert.deepEqual(errors,[],slug);
   console.log('PASS calculate / accordion / new / recalculate',slug);await ctx.close();
  }
  for(const width of [320,390,1366]){
   const {p,ctx,errors}=await page('life-path',width);
   const navY=()=>p.locator('nav.lpm-modes:visible').evaluate(n=>n.getBoundingClientRect().top);
   assert.ok(Number.isFinite(await navY()));
   for(const [dest,slug] of [['lifepath-compat','life-path-compatibility'],['lifepath','life-path'],['lifepath-compat','life-path-compatibility']]){
    await p.locator('nav.lpm-modes:visible a[href="/'+slug+'/"]').click();
    await p.waitForURL('**/'+slug+'/**');
    await p.locator('#'+dest+' nav.lpm-modes').waitFor({state:'visible'});
    assert.ok(Number.isFinite(await navY()),'canonical mode opening at '+width);
   }
   const formY=()=>p.locator('#synastry-form').evaluate(n=>n.getBoundingClientRect().top);
   const fy=await formY();
   for(const [rel,title] of [['family','المسار العائلي'],['business','مسار الشراكة'],['romantic','المسار العاطفي']]){
    await p.locator('#cpm-modes [data-cpm='+rel+']').evaluate(n=>n.click());
    assert.equal(await p.locator('#syn-type').inputValue(),rel);
    assert.equal(await p.locator('#lifepath-compat .aqhero-title').innerText(),title);
    assert.ok(Math.abs((await formY())-fy)<=2,'relationship layout at '+width);
   }
   assert.deepEqual(errors,[]);console.log('PASS mode and relationship positions',width);await ctx.close();
  }
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
