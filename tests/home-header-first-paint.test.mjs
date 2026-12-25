import assert from 'node:assert/strict';
import fs from 'node:fs';
import {test} from 'node:test';
import './bell-notifications.test.cjs';
import './classical-astro-glyphs.test.mjs';

const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const report = fs.readFileSync(new URL('../assets/css/report-2027-landing.css', import.meta.url), 'utf8');

test('home header geometry is available before the deferred report CSS', () => {
  const critical = html.match(/<style id="aq-home-header-first-paint">([\s\S]*?)<\/style>/);
  assert.ok(critical);
  const wordmark = report.split('/* Use the full Arabic wordmark in RTL instead of the legacy English-only lockup. */')[1].split('/* Official entry')[0].trim();
  const strip = report.split('/* Quick links: one quiet, naturally scrolling editorial row. */')[1].split('@media(prefers-reduced-motion:reduce){header.aqh-header .aq-strip{scroll-behavior:auto}}')[0].trim();
  assert.ok(critical[1].includes(wordmark));
  assert.ok(critical[1].includes(strip));
  assert.ok(critical.index < html.indexOf('<link rel="stylesheet" href="assets/css/report-2027-landing.css'));
  assert.ok(critical.index < html.indexOf('</head>'));
});

test('both Join button shine layers are disabled before any legacy styles load', () => {
  const style = html.match(/<style id="aq-header-static-join">([\s\S]*?)<\/style>/);
  assert.ok(style);
  assert.match(style[1], /@layer aqHeaderStaticJoin/);
  assert.match(style[1], /\.aqh-join::before,html body header\.aqh-header \.aqh-join::after\{animation:none!important;content:none!important;display:none!important\}/);
  assert.ok(style.index < html.indexOf('<link rel="stylesheet"'));
});

test('approved menu keeps a plain crescent and tool shelf uses matching editorial icons',()=>{
 const native=fs.readFileSync(new URL('../assets/js/web-navigation.js', import.meta.url),'utf8');
 const publicHeader=fs.readFileSync(new URL('../assets/js/public-forecast-header.js', import.meta.url),'utf8');
 for(const source of [native,publicHeader]){
  assert.ok(source.includes('aq-approved-drawer-v2'));
  assert.ok(!source.includes('M20 15A8 8 0 0 1 9 4a8.4 8.4 0 1 0 11 11Zm-4-8h5m-2.5-2.5v5'));
 }
 const section=html.match(/<section id="aq-home-tool-shortcuts"[\s\S]*?<\/section>/)?.[0];assert.ok(section);
 const links=[...section.matchAll(/<a class="aq-tool-shelf-card"[^>]*href="([^"]+)"/g)].map(m=>m[1]);
 assert.deepEqual(links,['/tree-of-life/','/gene-keys/','/saju/','/saju/','/nine-star-ki/','/zi-wei-dou-shu/','/vedic-sade-sati/','/vedic-marriage-match/','/vedic-dasha/','/vedic-nakshatra/','/vedic-d10-dashamsha/']);
 assert.equal([...section.matchAll(/<h3 class="aq-tool-shelf-title"[^>]*>/g)].length,11);
});
