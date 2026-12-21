import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';

const src=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const hub=src('library/index.html');
const model=JSON.parse(src('assets/js/library-shelves.js').match(/^  const config=(\{.*\});$/m)[1]);
const source=JSON.parse(src('assets/data/featured-content.json')).articles;
const energy=JSON.parse(src('assets/data/energy/index.json')).items;

test('library tabs use a single public catalogue, without changing article routes',()=>{
  const cats=model.topics.flatMap(t=>t.categories);
  const bySlug=new Map(source.map(a=>[a.slug,a]));
  assert.equal(new Set(cats).size,cats.length);
  assert.equal(bySlug.size,source.length);
  for(const {slug,title,category} of source){
    assert.match(slug,/^[-a-z0-9]+$/);
    assert(title);
    assert(cats.includes(category),category);
    assert(existsSync(new URL('../articles/'+slug+'/index.html',import.meta.url)),slug);
  }
  // The original bold archive also listed these energy readings. All still
  // have their direct article route and use the same body in the catalogue.
  for(const {id,bodyUrl} of energy) assert.equal(bySlug.get(id)?.bodyUrl,bodyUrl,id);
  for(const topic of model.topics){
    const href=topic.id==='all'?'/library/':'/library/?topic='+topic.id;
    assert(hub.includes('data-library-topic="'+topic.id+'" href="'+href+'"'));
  }
});
test('homepage and the old bold archive lead directly to the library tab',()=>{
  const script=src('index.html').match(/assets\/js\/aq-bundle-9-[a-f0-9]+\.js/)[0];
  const bundle=src(script);
  assert(bundle.includes('dfx-sgb dfx-trb" href="/library/?topic=bold"'));
  assert(src('bold.html').includes('url=/library/?topic=bold'));
  for(const route of ['energy','relations','diary','family','secrets','lifepath']){
    const page=src('library/'+route+'/index.html');
    assert(page.includes('library-shelves.js'),route);
    assert(page.includes('rel="canonical" href="https://aqeeqastro.com/library/'+route+'/">'),route);
  }
});
