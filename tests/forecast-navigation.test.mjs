import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { SIGNS, PERIODS } from '../scripts/lib/forecast-navigation.mjs';

const read = p => fs.readFileSync(new URL('../' + p, import.meta.url), 'utf8');
test('every free period links to all real canonical pages for its own sign', () => {
  for (const [slug, name] of SIGNS) for (const [period] of PERIODS) {
    const path = 'signs/' + slug + '/' + period + '/';
    const html = read(path + 'index.html');
    assert.match(html, new RegExp('<h1>[^<]*' + name));
    assert.ok(html.includes('https://aqeeqastro.com/' + path));
    const nav = html.match(/<nav class="af-period-nav".*?<\/nav>/s)[0];
    assert.equal((nav.match(/aria-current="page"/g) || []).length, 1);
    assert.ok(nav.includes('/' + period + '/" data-af-period-link="' + period + '" aria-current="page"'));
    for (const [to] of PERIODS) {
      const target = '/' + 'signs/' + slug + '/' + to + '/';
      assert.ok(nav.includes('href="' + target + '"'));
      assert.ok(read(target.slice(1) + 'index.html').includes('rel="canonical" href="https://aqeeqastro.com' + target + '"'));
    }
    assert.ok(html.includes('/today/?sign=' + slug));
    assert.ok(html.includes('/signs/?period=' + period + '#free-forecasts'));
  }
});
test('daily period entry preserves explicit sign and chooser preserves explicit period', () => {
  const script = read('assets/js/free-forecasts.js');
  const html = read('today/index.html');
  assert.ok(html.includes('id="td-sign-forecasts"'));
  for (const [period] of PERIODS) assert.ok(html.includes('/signs/?period=' + period + '#free-forecasts'));
  const periods = PERIODS.map(([period]) => ({ dataset: { afPeriodLink: period, afPeriod: period, afLabel: period }, href: '', setAttribute(k,v) { this[k] = v; }, addEventListener() {} }));
  const status = {}, links = [{ dataset: { afSign: 'virgo' } }], controls = {hidden:true,querySelectorAll:() => periods};
  const daily = { querySelectorAll: () => periods, querySelector: () => status };
  const chooser = { querySelector: s => s === '.af-controls' ? controls : status, querySelectorAll: () => links };
  const run = (search, d, p) => vm.runInNewContext(script, {
    URLSearchParams, location:{search},
    document:{ getElementById: id => id === 'td-sign-forecasts' ? d : p }
  });
  run('?sign=virgo', daily, null);
  for(const period of periods) assert.equal(period.href, '/signs/virgo/' + period.dataset.afPeriodLink + '/');
  run('?sign=__proto__', daily, null);
  assert.equal(periods[0].href,'/signs/virgo/today/');
  run('?period=week', null, chooser);
  assert.equal(links[0].href, 'virgo/week/');
  assert.equal(periods[1]['aria-pressed'], 'true');
  run('?period=invalid', null, chooser);
  assert.equal(links[0].href, 'virgo/today/');
  assert.equal(periods[0]['aria-pressed'], 'true');
});
