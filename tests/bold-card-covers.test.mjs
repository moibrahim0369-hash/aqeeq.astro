import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
test('real Bold covers resolve to local files regardless of leading slash; malformed paths stay placeholders', () => {
  const src = read('assets/js/bold-page.js').split('  window.AQ_FC()')[0] + '\n globalThis.cardTest={coverSrc,card};\n})();';
  const listeners = {};
  const root = { addEventListener(type, cb, capture) {listeners[type] = {cb,capture};} };
  const ctx = { URL, location:{origin:'https://aqeeqastro.com'}, document:{getElementById:()=>root} };
  vm.runInNewContext(src, ctx);
  const articles = JSON.parse(read('assets/data/featured-content.json')).articles.filter(x => x.slug.startsWith('bold-'));
  assert.ok(articles.length > 450);
  for (const a of articles) {
    const src = ctx.cardTest.coverSrc(a.coverImage);
    if (/placeholder/i.test(a.coverImage)) assert.equal(src,'',a.slug);
    else {
      assert.match(src,/^\/assets\/images\//,a.slug);
      assert.ok(fs.existsSync(new URL('..' + src, import.meta.url)), a.slug);
      assert.match(ctx.cardTest.card(a),/width="320" height="320" loading="lazy"/);
    }
    assert.ok(fs.existsSync(new URL('../articles/' + a.slug + '/index.html', import.meta.url)), a.slug);
  }
  for (const bad of [null,'',' ','javascript:run()','//external.example/assets/images/z.jpg','/assets/images/../fake.jpg']) {
    assert.equal(ctx.cardTest.coverSrc(bad),'');
    assert.match(ctx.cardTest.card({coverImage:bad}),/bg-card2-ph/);
  }
  const klass = new Set(['bg-card2-img']); let removed = 0;
  const parentNode = {classList:{contains:c=>klass.has(c),add:c=>klass.add(c)}};
  assert.equal(listeners.error.capture,true);
  listeners.error.cb({target:{tagName:'IMG',parentNode,remove(){removed++;}}});
  assert.equal(removed,1);
  assert.ok(klass.has('bg-card2-ph'));
  listeners.error.cb({target:{tagName:'IMG',parentNode:{classList:{contains:()=>false}},remove(){removed++;}}});
  assert.equal(removed,1);
});
