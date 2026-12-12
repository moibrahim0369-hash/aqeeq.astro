# Public search publishing

Keep one canonical, directly accessible URL per public page. Do not list private, paid result, or customer data URLs.

After editing the public article catalog/body files, regenerate the affected pages with `node scripts/prerender-articles.mjs <slug ...>` (or `--all`) and verify `node scripts/prerender-articles.mjs --all --check`. The output is the same public article body, media, and share description, not new editorial text. Include new canonical articles in sitemap-articles.xml and public illustrative images in sitemap-images.xml. User-generated charts are not public image assets.

`node scripts/build-sign-today-pages.mjs` generates the 12 canonical daily sign URLs and keeps them listed in sitemap.xml. Daily readings continue to use the live calculation; never freeze a dated prediction into these pages.

Submit sitemap-index.xml once in Google Search Console; do not make manual per-page requests part of every release. Use the Pages report to track indexing and Performance with search type Image to track actual image visibility. Publishing a sitemap does not guarantee inclusion or ranking.
