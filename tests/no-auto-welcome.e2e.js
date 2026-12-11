'use strict';

const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const BASE = process.env.TEST_SITE_URL || 'http://127.0.0.1:8765';

(async () => {
  const b = await chromium.launch(process.env.CHROMIUM_PATH
    ? { executablePath: process.env.CHROMIUM_PATH }
    : {});
  try {
    for (const width of [390, 1440]) {
      const p = await b.newPage({ viewport: { width, height: 900 } });
      await p.route('**/*', route =>
        new URL(route.request().url()).origin === BASE ? route.continue() : route.abort());
      await p.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
      await p.waitForFunction(() => window.AqeeqFirstRun && window.AQ_FIRSTOPEN);
      const verifyHome = async () => {
        await p.locator('#home h1').first().waitFor({ state: 'visible' });
        assert.ok(await p.evaluate(() =>
          !document.querySelector('#aq-fr:not([hidden]), #aqfo, .aq-fr-open, html.aqfo') &&
          ['', '#home'].includes(location.hash) &&
          window.AQ_FIRSTOPEN.on === false), 'Home without either welcome screen or forced sign-in');
      };
      // The old path used delayed timers after DOMContentLoaded; read after both.
      await p.waitForTimeout(1000);
      await verifyHome();
      // A returning tab may still have the older welcome journey in storage.
      await p.evaluate(() => {
        localStorage.setItem('aq-fr-seen-v1', '1');
        localStorage.setItem('aq-firstopen-v1', '1');
        sessionStorage.setItem('aq-fr-journey-v1', 'await-auth');
      });
      await p.reload({ waitUntil: 'domcontentloaded' });
      await p.waitForFunction(() => window.AqeeqFirstRun && window.AQ_FIRSTOPEN);
      await p.waitForTimeout(1000);
      await verifyHome();
      await p.goto(BASE + '/#chart');
      await p.locator('#chart').waitFor({ state: 'visible' });
      assert.equal(new URL(p.url()).hash, '#chart');
      await p.goto(BASE + '/#account');
      await p.locator('#account').waitFor({ state: 'visible' });
      assert.equal(new URL(p.url()).hash, '#account');
      assert.equal((await p.request.get(BASE + '/begin/')).status(), 200);
      console.log('PASS', width, 'new and returning visitors, chart and explicit account access');
      await p.close();
    }
  } finally { await b.close(); }
})().catch(err => { console.error(err); process.exitCode = 1; });
