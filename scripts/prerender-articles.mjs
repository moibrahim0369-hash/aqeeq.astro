#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = fileURLToPath(new URL('../', import.meta.url));
const SITE = 'https://aqeeqastro.com';
const INDEX = 'assets/data/featured-content.json';
const rev = '202612121958';
const read = f => fs.readFileSync(path.resolve(ROOT, f), 'utf8');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[c]);
const slugOk = s => typeof s === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s);
const validDate = s => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s)) && new Date(s).toISOString().slice(0, 10) === s;
const contentSection = '<!-- fc-prerender:start -->';
const schemaSection = '<!-- fc-schema:start -->';
function asset(a) {
  const u = new URL(a || '/', SITE);
  if (u.origin !== SITE || !u.pathname.startsWith('/assets/images/') || !fs.existsSync(path.resolve(ROOT, u.pathname.slice(1)))) {
    throw Error('Missing local cover: ' + a);
  }
  return u.pathname;
}
export function resolveBody(a, loader = read) {
  if (Array.isArray(a.body) && a.body.length) return a.body;
  if (!/^\/?assets\/data\/[\w/-]+\.json$/.test(a.bodyUrl || '')) throw Error('Invalid public body source: ' + a.slug);
  const j = JSON.parse(loader(a.bodyUrl.replace(/^\//, '')));
  if (j.slug !== a.slug || !Array.isArray(j.body) || !j.body.length) throw Error('Unavailable body: ' + a.slug);
  return j.body;
}
export function renderBody(blocks, slug) {
  return blocks.map(b => {
    if (b.t === 'cta') return ''; // Same non-editorial CTA treatment as the interactive renderer.
    if (b.t === 'ul') {
      if (!Array.isArray(b.x) || !b.x.every(x => typeof x === 'string')) throw Error('Invalid list: ' + slug);
      return '<ul>' + b.x.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul>';
    }
    if (!['h2', 'quote', 'p'].includes(b.t) || typeof b.x !== 'string') throw Error('Unhandled source block ' + b.t + ': ' + slug);
    const tag = b.t === 'quote' ? 'blockquote' : b.t;
    return '<' + tag + '>' + esc(b.x) + '</' + tag + '>';
  }).join('\n');
}
function renderArticle(a, blocks) {
  if (!a.title || !a.category || !slugOk(a.slug)) throw Error('Invalid article metadata: ' + a.slug);
  const cover = asset(a.coverImage);
  const date = validDate(a.publishedAt) ? a.publishedAt : null;
  const title = esc(a.title), category = esc(a.category), placeholder = /placeholder/i.test(cover);
  const crumb = '<ol class="fc-crumb" aria-label="مسار التنقل" style="width:min(1000px,100%);margin-inline:auto;margin-bottom:14px"><li><a href="/">الرئيسية</a></li><li><a href="/library/">المكتبة</a></li><li aria-current="page">' + category + '</li></ol>';
  const reading = Number.isFinite(a.readingTime) && a.readingTime > 0 ? '<span class="fc-stat">' + esc(a.readingTime) + ' دقائق قراءة</span>' : '';
  const published = date ? '<time class="fc-stat" datetime="' + date + '">' + esc(new Date(date + 'T12:00:00Z').toLocaleDateString('ar-u-nu-latn', {year:'numeric', month:'long', day:'numeric', timeZone:'UTC'})) + '</time>' : '';
  const body = renderBody(blocks, a.slug);
  if (!body.trim()) throw Error('Empty article: ' + a.slug);
  return crumb +
    '<article class="fc-art2" data-fc-prerender="' + a.slug + '" data-content-id="' + esc(a.id) + '" data-content-type="article" data-slug="' + a.slug + '" data-category="' + category + '">' +
    '<div class="fc-hero-card' + (placeholder ? ' fc-hero-ph' : '') + '"><img src="' + esc(cover) + '" alt="' + esc(a.coverAlt) + '" decoding="async">' +
    '<div class="fc-hero-ov"><span class="fc-topic">' + category + '</span><h1 id="fc-art-title" tabindex="-1">' + title + '</h1></div></div>' +
    '<div class="fc-sheet"><div class="fc-stats"><span class="fc-stat">' + category + '</span>' + reading + published + '</div>' +
    (a.excerpt ? '<p class="fc-intro">' + esc(a.excerpt) + '</p>' : '') +
    '<div class="fc-body">' + body + '</div><div class="fc-actions"><span class="fc-saved" role="status"></span></div></div></article>' +
    '<div class="fc-back-cta"><a class="fc-btn" href="/library/">العودة إلى المكتبة</a></div>';
}
function schema(a, url) {
  if (!validDate(a.publishedAt) || !a.title || /placeholder/i.test(a.coverImage || '')) return '';
  const entry = {
    '@context':'https://schema.org', '@type':'Article', url, mainEntityOfPage:{'@type':'WebPage','@id':url},
    headline:a.title, datePublished:a.publishedAt, inLanguage:'ar', image:[SITE + asset(a.coverImage)],
    publisher:{'@type':'Organization', name:'عقيق أسترو', url:SITE + '/'}
  };
  if (a.excerpt || a.hook) entry.description = a.excerpt || a.hook;
  return '<script type="application/ld+json">' + JSON.stringify(entry).replace(/</g, '\\u003c') + '</script>';
}
// Source each share field from the same public article record, never another template page.
function updateShare(html, a, url) {
  const values = {
    'og:title': a.title, 'og:description': a.excerpt || a.hook || a.title,
    'og:url': url, 'og:image': SITE + asset(a.coverImage), 'og:image:alt': a.coverAlt,
    'twitter:title': a.title, 'twitter:description': a.excerpt || a.hook || a.title,
    'twitter:image': SITE + asset(a.coverImage), 'twitter:image:alt': a.coverAlt
  };
  for (const [k,v] of Object.entries(values)) {
    const attr = k.startsWith('og:') ? 'property' : 'name';
    const matcher = new RegExp('<meta\\b[^>]*\\b' + attr + '="' + k + '"[^>]*>\\n?', 'gi');
    const line = '<meta ' + attr + '="' + k + '" content="' + esc(v || '') + '">\n';
    html = html.replace(matcher, '');
    html = html.replace('</head>', line + '</head>');
  }
  return html;
}
export function prerender(a, prev, blocks = resolveBody(a)) {
  const url = SITE + '/articles/' + a.slug + '/';
  if (!prev.includes('rel="canonical" href="' + url + '"') || !prev.includes('data-aq-article="' + a.slug + '"') || /<meta\b[^>]*name="robots"[^>]*noindex/i.test(prev)) {
    throw Error('Not a public canonical article: ' + a.slug);
  }
  const stat = contentSection + '\n' + renderArticle(a, blocks) + '\n<!-- fc-prerender:end -->';
  const schemaHtml = schemaSection + schema(a, url) + '<!-- fc-schema:end -->';
  let html = prev.replace(/<!-- fc-schema:start -->[\s\S]*?<!-- fc-schema:end -->\n?/g, '');
  if (html.includes(contentSection)) {
    html = html.replace(/<!-- fc-prerender:start -->[\s\S]*?<!-- fc-prerender:end -->/, () => stat);
  } else {
    if (!html.includes('<div id="fc-reader-body"></div>')) throw Error('Reader host missing: ' + a.slug);
    html = html.replace('<div id="fc-reader-body"></div>', () => '<div id="fc-reader-body">' + stat + '</div>');
  }
  html = updateShare(html, a, url);
  return html.replace('<h1 id="fc-title">اكتشف</h1>', '<h2 id="fc-title">اكتشف</h2>')
    .replace(/class="fc-page fc-reader( fc-open)?" id="featured-reader"/, 'class="fc-page fc-reader fc-open" id="featured-reader"')
    .replace('</head>', () => schemaHtml + '\n</head>')
    .replace(/(src="assets\/js\/featured-content\.js)\?v=[^"]+"/, '$1?v=' + rev + '"');
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const flags = process.argv.slice(2);
  if (!flags.length || flags.some(s => s !== '--all' && s !== '--check' && !slugOk(s))) throw Error('Usage: node scripts/prerender-articles.mjs [--check] <slug ... | --all>');
  const all = JSON.parse(read(INDEX)).articles;
  const bySlug = new Map(all.map(a => [a.slug, a]));
  const chosen = flags.includes('--all') ? all : flags.filter(s => s !== '--check').map(s => bySlug.get(s) || (() => { throw Error('Unknown slug: ' + s); })());
  if (!chosen.length) throw Error('Select at least one article');
  const errors = [];
  const staged = chosen.flatMap(a => {
    try {
    if (!slugOk(a.slug)) throw Error('Invalid path: ' + a.slug);
    const relative = 'articles/' + a.slug + '/index.html', prev = read(relative);
    return [{ relative, prev, next:prerender(a, prev) }];
    } catch (error) { errors.push(a.slug + ': ' + error.message); return []; }
  });
  if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
  const drift = staged.filter(({prev,next}) => prev !== next);
  if (flags.includes('--check') && drift.length) { console.error('Outdated prerenders:', drift.map(x => x.relative).join(', ')); process.exitCode = 1; }
  else if (!flags.includes('--check')) for (const {relative,next} of drift) { const p = path.resolve(ROOT, relative); const tmp = p + '.prerender-tmp'; fs.writeFileSync(tmp, next); fs.renameSync(tmp, p); }
  console.log('Checked ' + staged.length + ' canonical articles; ' + drift.length + ' changed.');
}
