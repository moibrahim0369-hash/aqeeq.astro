#!/usr/bin/env node
// Adds cross-links only; do not regenerate or reinterpret any forecast body.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { SIGNS, PERIODS, STYLE_TAG, forecastNav, signCalendarLink } from './lib/forecast-navigation.mjs';
function update(file, mutate) {
  const url = new URL('../' + file, import.meta.url);
  const old = fs.readFileSync(url, 'utf8');
  const html = mutate(old);
  if (html !== old) fs.writeFileSync(fileURLToPath(url), html);
}
const addCss = html => html.includes(STYLE_TAG) ? html : html.replace('</head>', STYLE_TAG + '\n</head>');
for (const [slug] of SIGNS) {
  for (const [key] of PERIODS) {
    update('signs/' + slug + '/' + key + '/index.html', html => {
      if (!html.includes('<main class="sgt-main">') || !html.includes('</h1>')) throw Error('Missing forecast title: ' + slug + '/' + key);
      if (html.includes('class="af-period-nav"')) return addCss(html);
      return addCss(html)
        .replace('</h1>', '</h1>\n' + forecastNav(slug, key))
        .replace(/ · <a href="\.\.\/(?:today|week|month|year)\/">[^<]+<\/a>/g, '')
        .replace('<a href="/signs/">كل الأبراج</a>', '<a href="/signs/?period=' + key + '#free-forecasts">كل الأبراج</a> · ' + signCalendarLink(slug));
    });
  }
}
update('today/index.html', html => {
  // The restored calendar has its own persistent guide and canonical navigation.
  if (html.includes('id="td-guide-title"')) return html;
  if (html.includes('id="td-sign-forecasts"')) return addCss(html);
  if (!html.includes('</main>')) throw Error('Missing daily forecast main');
  const guide = '<section class="td-panel af-daily-guide" id="td-sign-forecasts" aria-labelledby="td-sign-forecasts-title"><h2 id="td-sign-forecasts-title">توقعات الأبراج</h2><p data-af-period-context>اختر الفترة، ثم البرج الذي تريد قراءته.</p>' + forecastNav() + '</section>';
  // Keep the site-wide daily reading first; put period shortcuts just after the header.
  return addCss(html).replace('</header>', '</header>\n' + guide)
    .replace('</body>', '<script defer src="/assets/js/free-forecasts.js?v=2"></script>\n</body>');
});
update('signs/index.html', html => html.replace('/assets/js/free-forecasts.js?v=1', '/assets/js/free-forecasts.js?v=2'));
