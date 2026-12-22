/* Run against the local site: python3 -m http.server 8765 */
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto('http://localhost:8765/natal-chart/');
    await page.locator('#cform').waitFor({ state: 'visible' });
    await page.evaluate(() => {
      const form = document.querySelector('#cform');
      window.__natalProgress = [];
      new MutationObserver(() => window.__natalProgress.push({
        busy: form.getAttribute('aria-busy') === 'true',
        spinner: !!form.querySelector('.aq-natal-calculating'),
        disabled: form.querySelector('button[type=submit]').disabled
      })).observe(form, { childList: true, subtree: true, attributes: true, attributeFilter: ['aria-busy','disabled'] });
      document.querySelector('#f-date').value = '';
      form.requestSubmit();
    });
    assert.match(await page.locator('#ferr').innerText(), /تاريخ الميلاد/);
    assert.equal(await page.evaluate(() => window.__natalProgress.some(x=>x.busy)), false);
    await page.evaluate(() => {
      const date = document.querySelector('#f-date'), time = document.querySelector('#f-time'), city = document.querySelector('#f-city');
      date.value = '1992-05-12'; time.value = '20:45'; document.querySelector('#f-unknown').checked = false;
      const cairo = [...city.options].find(x => x.textContent.includes('القاهرة') && x.value !== '');
      if (cairo) city.value = cairo.value;
      for (const [el, type] of [[date,'input'],[time,'input'],[city,'change']]) el.dispatchEvent(new Event(type,{bubbles:true}));
      const form = document.querySelector('#cform');
      form.requestSubmit();
      form.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));
    });
    await page.locator('#result').waitFor({state:'visible', timeout:30000});
    const outcome=await page.evaluate(() => ({
      shown:window.__natalProgress.some(x=>x.busy&&x.spinner&&x.disabled),
      cleared:!document.querySelector('#cform').hasAttribute('aria-busy')&&!document.querySelector('.aq-natal-calculating'),
      bodies:JSON.parse(sessionStorage.getItem('aq-report-draft')||'{}').chartData?.bodies?.length
    }));
    assert.equal(outcome.shown,true);assert.equal(outcome.cleared,true);assert.ok(outcome.bodies>=10);
    assert.deepEqual(errors,[]);
    console.log('Natal progress: validated input, visible busy state, successful calculation, cleanup.');
  } finally { await browser.close(); }
})().catch(error=>{console.error(error);process.exit(1);});
