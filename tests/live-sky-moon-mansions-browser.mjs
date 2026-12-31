import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {chromium} from 'playwright';
const site=process.env.MOON_SITE||'http://127.0.0.1:8765';
const b=await chromium.launch({args:['--no-sandbox']});
await mkdir('moon-mansion-preview',{recursive:true});
try{
 for(const width of [320,390,1440]){
  const page=await b.newPage({viewport:{width,height:900},timezoneId:'Africa/Cairo'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(site+'/live-sky/',{waitUntil:'domcontentloaded'});
  await page.locator('.sk-moon-btn').waitFor({state:'visible',timeout:45000});
  const chart=page.locator('#swc-svg');
  const chartBefore=await chart.innerHTML();
  const quick=page.locator('#swc .swc-quick [data-off="7"]');
  await quick.click();
  await page.waitForFunction(()=>window.AqeeqSkyMoonMoment?.()&&!window.AqeeqSkyMoonMoment().live);
  const moment=await page.evaluate(()=>window.AqeeqSkyMoonMoment());
  const expectedChart=await chart.innerHTML();
  assert.notEqual(expectedChart,chartBefore);
  await page.locator('.sk-moon-btn').click();
  const sheet=page.locator('.mn-sheet:not([hidden])');await sheet.waitFor({state:'visible'});
  const read=()=>sheet.locator('.mnm-status').evaluate(el=>({index:+el.dataset.mnmIndex,phase:+el.dataset.mnmPhase,time:Date.parse(el.querySelector('.mnm-at time').dateTime),next:[...el.querySelectorAll('.mnm-timing time')].map(t=>Date.parse(t.dateTime))}));
  let observed=await read();
  assert.equal(observed.time,moment.utcMs,width+' chart-selected time');
  const ephemeris=await page.evaluate(ms=>{const x=window.AqeeqMoonMansionAt(ms);return {index:x.index,phase:x.phase,next:[+x.nextP,+x.nextM]}},observed.time);
  assert.deepEqual({index:observed.index,phase:observed.phase,next:observed.next},ephemeris);
  assert.equal(await sheet.locator('.mnm-phases details').count(),8);
  assert.equal(await sheet.locator('[data-mnm-pick]').count(),28);
  assert.equal(await sheet.locator('.mn-stage>.mnm-art').count(),1);
  assert.equal(await sheet.locator('.mn-gold-disk image[href="/assets/images/live-sky/golden-lunar-surface.webp"]').count(),2);
  assert.equal(await sheet.locator('[data-mnm-acc="general"]').count(),1);
  assert.ok(await sheet.locator('[data-mnm-acc="general"] .mn-lead').innerText());
  const dateBefore=observed.time;
  await sheet.locator('[data-mn-step="1"]').click();observed=await read();
  assert.equal(observed.time,dateBefore+86400000);
  assert.notEqual(observed.index,ephemeris.index);
  await sheet.locator('#mn-range').fill('12');observed=await read();
  assert.equal(observed.time,dateBefore+12*86400000);
  assert.notEqual(observed.phase,ephemeris.phase);
  const original=observed;
  if(width===390){
   for(let i=0;i<28;i++){
    const btn=sheet.locator('[data-mnm-pick="'+i+'"]'),name=await btn.locator('b').innerText();
    await btn.click();assert.equal(await sheet.locator('[data-mnm-pick="'+i+'"]').getAttribute('aria-pressed'),'true');
    assert.match(await sheet.locator('.mnm-reading>summary').innerText(),new RegExp(name.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')));
    assert.ok(await sheet.locator('.mnm-reading .mn-rd p').isVisible());
    assert.ok(await sheet.locator('.mnm-reading .mn-act-y p').innerText());
    assert.deepEqual(await read(),original,'browsing a mansion must not alter selected instant');
   }
  }
  await sheet.locator('[data-mn-tab=compass]').click();
  assert.deepEqual(await read(),original);
  assert.equal(await sheet.locator('.mn-wheel [data-mn-ph]').count(),8);
  assert.match(await sheet.locator('.mn-wheel').textContent(),/التربيع/);
  assert.match(await sheet.locator('.mn-wheel').textContent(),/محاق/);
  assert.equal(await sheet.locator('.mnm-phases details').count(),8);
  if(width===390){
   for(let i=0;i<8;i++){
    await sheet.locator('.mn-wheel [data-mn-ph="'+i+'"]').click();
    assert.equal(await sheet.locator('[data-mnm-acc="phase-'+i+'"]').getAttribute('open'),'');
    assert.ok(await sheet.locator('[data-mnm-acc="phase-'+i+'"] .mn-act-y p').isVisible());
    assert.deepEqual(await read(),original,'browsing phases must not shift date');
   }
  }
  await sheet.locator('[data-mn-step="1"]').click();
  assert.equal((await read()).time,original.time+86400000);
  const panel=sheet.locator('.aqm-sheet-panel');
  assert.ok(await panel.evaluate(e=>e.scrollWidth<=e.clientWidth+2),'panel overflow '+width);
  assert.ok(await sheet.locator('.aqm-sheet-body').evaluate(e=>e.scrollWidth<=e.clientWidth+2),'body overflow '+width);
  await sheet.locator('[data-mn-tab=compass]').scrollIntoViewIfNeeded();
  await page.screenshot({path:'moon-mansion-preview/compass-'+width+'.png',animations:'disabled'});
  await sheet.locator('[data-mn-now]').click();
  assert.ok(Math.abs((await read()).time-Date.now())<60000);
  await sheet.locator('[data-mn-tab=moon]').click();
  await sheet.locator('[data-mn-tab=moon]').scrollIntoViewIfNeeded();
  await page.screenshot({path:'moon-mansion-preview/moon-'+width+'.png',animations:'disabled'});
  await sheet.locator('.aqm-foot-close').click();
  await page.locator('.mn-sheet').waitFor({state:'hidden'});
  assert.equal(await chart.innerHTML(),expectedChart,'Moon browsing must not alter underlying selected Sky chart');
  assert.deepEqual(errors,[],width+': no uncaught JS errors');
  console.log('PASS',width,'viewport; 8 phases / 28 mansions; chart time, forward and slider, independent reading, compass date, return-to-now and native close; no overflow or JS errors');
  await page.close();
 }
}finally{await b.close();}
