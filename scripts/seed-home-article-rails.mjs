#!/usr/bin/env node
// Keep the real article cards available before the larger client catalog arrives.
import fs from 'node:fs';
const index = new URL('../index.html', import.meta.url);
const initial = fs.readFileSync(index, 'utf8');
const { articles } = JSON.parse(fs.readFileSync(new URL('../assets/data/featured-content.json', import.meta.url)));
const lookup = new Map(articles.map(a => [a.slug,a]));
const ar = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const picks = [
  ['aqh-track', ['2027-year-of-the-inner-compass','saturn-myths','how-to-read-the-sky','matrix-22-arcana']],
  ['aqh-track2', ['sade-sati','saturn-over-moon','saturn-hermetic-path','symbol-and-reading']]
];
function render(k) {
  const a = lookup.get(k);
  if (!a || !a.title || !a.coverImage || /placeholder/i.test(a.coverImage) || !fs.existsSync(new URL('../articles/' + k + '/index.html', import.meta.url))) {
    throw Error('Unavailable home article: ' + k);
  }
  return '<article class="aqh-article" data-content-id="' + esc(a.id) + '" data-content-type="article" data-slug="' + k + '" data-category="' + esc(a.category) + '">' +
    '<img src="' + esc(a.coverImage) + '" alt="' + esc(a.coverAlt) + '" loading="lazy" decoding="async" draggable="false">' +
    '<div class="aqh-article-txt"><time>' + esc(a.category) + '</time><h3><a class="aqh-article-link" href="/articles/' + k + '/" data-slug="' + k + '">' +
    esc(a.title) + '</a></h3>' + (a.excerpt ? '<p class="aqh-intro">' + esc(a.excerpt) + '</p>' : '') + '</div><span class="aqh-go" aria-hidden="true">' + ar + '</span></article>';
}
let html = initial;
for (const [id, slugs] of picks) {
  const rendered = slugs.map(render).join('');
  const mark = '<!-- home-seed:' + id + ' -->';
  const end = '<!-- /home-seed:' + id + ' -->';
  const start = html.indexOf(mark);
  if (start >= 0) {
    const stop = html.indexOf(end, start); if (stop < 0) throw Error('Unclosed seed ' + id);
    html = html.slice(0,start) + mark + rendered + html.slice(stop);
  } else {
    const track = new RegExp('(<div[^>]*id="' + id + '"[^>]*>)(?:<div class="aqh-article-skel"[^>]*><i></i><i></i><i class="s"></i></div>)*(?=</div>)');
    if (!track.test(html)) throw Error('Seed host not found ' + id);
    html = html.replace(track, (_, tag) => tag + mark + rendered + end);
  }
}
html = html.replace('id="aqh-row2" hidden', 'id="aqh-row2"');
if (!html.includes('id="aq-home-route-guard"')) {
  const before = '<script id="aq-firstopen-switch">';
  const css = '<style id="aq-home-route-guard">@layer aqHomeRouteGuard{html[data-aqr="home"] body #featured-content:not(:target),html[data-aqr="home"] body #featured-reader:not(:target){display:none!important}}</style>';
  if (!html.includes(before)) throw Error('Early route marker not found');
  html = html.replace(before, css + before);
}
if (process.argv.includes('--check')) { if (html !== initial) throw Error('Home article rails are stale'); }
else if (html !== initial) fs.writeFileSync(index,html);
