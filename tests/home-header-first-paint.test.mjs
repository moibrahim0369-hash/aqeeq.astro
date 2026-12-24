import assert from 'node:assert/strict';
import fs from 'node:fs';
import {test} from 'node:test';
import './bell-notifications.test.cjs';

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
