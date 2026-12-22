import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { prerender, renderBody, resolveBody } from '../scripts/prerender-articles.mjs';
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const sample = ['2027-year-of-the-inner-compass', 'vedic-sun-in-aries', 'saturn-myths'];
test('prerenders exact authored article text for 3 representative articles', () => {
  const idx = JSON.parse(read('assets/data/featured-content.json')).articles;
  const unescape = txt => txt.replace(/&(amp|lt|gt|quot|#39);/g, (_,c) => ({amp:'&',lt:'<',gt:'>',quot:'"','#39':"'"}[c]));
  assert.ok(idx.find(a=>a.slug===sample[0]).bodyUrl);
  assert.ok(idx.find(a=>a.slug===sample[1]).bodyUrl);
  assert.ok(Array.isArray(idx.find(a=>a.slug===sample[2]).body));
  for (const slug of sample) {
    const a = idx.find(a=>a.slug===slug), html = read('articles/' + slug + '/index.html'), b = resolveBody(a);
    const art = html.split('<!-- fc-prerender:start -->')[1].split('<!-- fc-prerender:end -->')[0];
    assert.match(art, /class="fc-art2"/);
    assert.ok(art.includes('data-fc-prerender="' + slug + '"'));
    assert.equal(unescape(art.match(/<h1 id="fc-art-title" tabindex="-1">([^<]+)<\/h1>/)[1]), a.title);
    const body = art.match(/<div class="fc-body">([\s\S]*?)<\/div>/)[1];
    const texts = [...body.matchAll(/<(?:p|h2|li|blockquote)>([^<]*)<\//g)].map(m=>unescape(m[1]));
    assert.deepEqual(texts, b.filter(x=>x.t!=='cta').flatMap(x=>x.x));
    assert.ok(html.includes('class="fc-page fc-reader fc-open" id="featured-reader"'));
    assert.ok(html.includes('href="/library/"'));
    const entry = html.match(/<script type="application\/ld\+json">([^<]+)<\/script>/);
    if (/placeholder/i.test(a.coverImage)) assert.equal(entry, null);
    else {
      const schema = JSON.parse(entry[1]);
      assert.equal(schema.headline, a.title); assert.equal(schema.datePublished, a.publishedAt);
      assert.equal(schema.url, 'https://aqeeqastro.com/articles/' + slug + '/');
    }
    assert.equal(prerender(a, html, b), html);
  }
  assert.equal(renderBody([{t:'p',x:'<"&>'}], 'test'), '<p>&lt;&quot;&amp;&gt;</p>');
});
test('failed or pending enhancement never replaces a valid same-slug reader', async () => {
  const js = read('assets/js/featured-content.js');
  const stagedFunctions = js.slice(js.indexOf('  function matchingPrerender'), js.indexOf('  var FROM = '));
  async function simulate(prerenderSlug, article, wants) {
    let written=0, wireCount=0, badCount=0, pending, route='sample';
    const art = prerenderSlug && {getAttribute:()=>prerenderSlug};
    const host = { set innerHTML(_) { written++; } };
    const env = {
      bySlug:()=>article,isArticlePage:()=>false,
      reader:{classList:{add(){}}},
      currentSlug:()=>route,
      ensureBody:()=>new Promise((_,no)=>{pending=no;}),
      showMissing:()=>badCount++,
      $:(q,el)=>q==='#fc-reader-body'?host:q==='[data-fc-prerender]'?art:q==='[data-body-retry]'?{addEventListener(){}}:q==='#fc-art-title'?{textContent:'Test'}:q==='.fc-actions'?{insertAdjacentHTML(){}}:{},
      wireShare:()=>wireCount++, shareMenuFor:()=>'', ICO:{}, offline:false, esc:s=>s
    };
    vm.createContext(env); vm.runInContext(stagedFunctions, env);
    env.showReader('sample');
    if(pending){pending(Error('unavailable')); for(let i=0;i<4;i++)await Promise.resolve();}
    assert.deepEqual([written,wireCount,badCount],wants);
  }
  await simulate('sample',{bodyUrl:'test'},[0,1,0]);
  await simulate('sample',null,[0,1,0]);
  await simulate('other',{bodyUrl:'test'},[2,0,0]);
  await simulate('other',null,[0,0,1]);
});
