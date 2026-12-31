"""Keep public reading routes responsive without changing their style cascade.

Only calculator/home-only styles are allowed to load after first paint.
Content-addressed bundles get an identical cache key on every public route.
The live chart, forecast, navigation, and modal styles remain blocking.
"""
from pathlib import Path
import hashlib
import json
import re

ROUTES = {"live-sky", "daily-horoscope"}
LATE_STYLES = {
    "matrix-interpretations-scroll.css",
    "report-2027-landing.css",
    "year2027-paid-layout.css",
    "vedic-compat.css",
    "vedic-match.css",
    "home-guide.css",
    "home-library-rail.css",
    "home-paid-banners.css",
}
TAG = re.compile(r'<(?:link|script)\b[^>]*>', re.I)
ASSET = re.compile(r'\b(?:href|src)="(/?assets/(?:css|js|dist)/[^"?#]+)(?:\?[^"]*)?"')
BUNDLE = re.compile(r'aq-bundle-[a-z0-9]+-([a-f0-9]{10})\.(?:css|js)$')
DEFER_ATTRS = ' data-aq-public-noncritical media="print" onload="this.media=\'all\'"'


def apply_public_fast_open(page, slug, root):
    if slug not in ROUTES:
        return page

    def transform(match):
        tag = match.group()
        asset = ASSET.search(tag)
        if not asset:
            return tag
        path = asset.group(1).lstrip("/")
        filename = Path(path).name
        # The digest-bearing filename is itself an additional invariant.
        # Manually-versioned or mutated legacy assets stay network-validated.
        bundle = BUNDLE.fullmatch(filename)
        if bundle:
            digest = hashlib.sha256((root / path).read_bytes()).hexdigest()
            if digest.startswith(bundle.group(1)):
                new = asset.group(1) + "?v=sha256-" + digest[:16]
                tag = tag[:asset.start(1)] + new + tag[asset.end()-1:]
        if (filename not in LATE_STYLES or not tag.lower().startswith("<link")
                or 'rel="stylesheet"' not in tag or re.search(r'\bmedia\s*=', tag)
                or 'data-aq-public-noncritical' in tag):
            return tag
        # Leave the original link in its original cascade position; it is
        # activated when downloaded. Keep an equivalent no-JS fallback.
        closing = "/>" if tag.endswith("/>") else ">"
        async_tag = tag[:-len(closing)].rstrip() + DEFER_ATTRS + closing
        return async_tag + "<noscript>" + tag + "</noscript>"

    # Only rewrite actual HTML tags, never strings embedded in script blocks
    # or the no-JS fallback when this pass is run more than once.
    protected = re.compile(r'<noscript\b[^>]*>.*?</noscript\s*>|<script\b[^>]*>.*?</script\s*>|<link\b[^>]*>', re.I | re.S)
    def visit(m):
        tag = m.group()
        if tag.lower().startswith("<noscript"):
            return tag
        if tag.lower().startswith("<script"):
            return TAG.sub(transform, tag, count=1)
        return transform(m)
    page = apply_public_priorities(protected.sub(visit, page), slug, root)
    if slug == "daily-horoscope":
        page = apply_forecast_runtime(page, root)
        page = isolate_forecast_assets(page)
    return apply_public_route_css(page, slug, root)


def apply_public_route_css(page, slug, root):
    """Use a smaller exact-slice cascade on the native public route.

    The untouched original remains the no-JavaScript and legacy-hash fallback.
    Refuse to generate against stale source/variant bytes.
    """
    manifest = json.loads((root / "assets/data/public-route-css-manifest.json").read_text())
    entries = manifest["routes"][slug]
    by_source = {item["source"]: item for item in entries}
    for item in entries:
        for path, digest in ((item["source"], item["sourceSha256"]), (item["output"], item["sha256"])):
            if hashlib.sha256((root / path).read_bytes()).hexdigest() != digest:
                raise ValueError(f"{path} stale; run node scripts/build-public-route-css.mjs")

    def rewrite(match):
        tag = match.group()
        if not tag.lower().startswith("<link") or 'rel="stylesheet"' not in tag:
            return tag
        if 'data-aq-public-full-css' in tag:
            return tag
        attr = re.search(r'\bhref="([^"]+)"', tag)
        if not attr:
            return tag
        original = attr.group(1)
        item = by_source.get(original.split("?")[0].lstrip("/"))
        if not item:
            return tag
        if re.search(r'\bmedia\s*=', tag):
            raise ValueError(f"Unexpected media condition on public CSS: {original}")
        url = "/" + item["output"] + "?v=sha256-" + item["sha256"][:16]
        light = tag[:attr.start(1)] + url + tag[attr.end(1):]
        closing = "/>" if light.endswith("/>") else ">"
        light = light[:-len(closing)].rstrip() + ' data-aq-public-full-css="' + original + '"' + closing
        return light + "<noscript>" + tag + "</noscript>"

    protected = re.compile(r'<noscript\b[^>]*>.*?</noscript\s*>|<script\b[^>]*>.*?</script\s*>|<link\b[^>]*>', re.I | re.S)
    page = protected.sub(rewrite, page)
    for item in entries:
        marker = "/" + item["output"] + "?v=sha256-" + item["sha256"][:16]
        if page.count(marker) != 1:
            raise ValueError(f"Missing/duplicate public route variant for {slug}: {marker}")
    if 'id="aq-public-route-css-fallback"' not in page:
        fallback = (root / "assets/js/public-route-css-fallback.js").read_text()
        page = page.replace("</head>", '<script id="aq-public-route-css-fallback">' + fallback + "</script></head>", 1)
    return page

def apply_public_priorities(page, slug, root):
    """Stop the home-only no-op from blocking public route parsing.
    Preload the actual forecast header font instead of the hidden home hero.
    """
    page = re.sub(r'<script\b(?=[^>]*\bsrc="/?assets/js/home-light-fetch\.js(?:\?[^"]*)?")[^>]*>\s*</script>', '', page, flags=re.I)
    if slug != "daily-horoscope":
        return page
    page = re.sub(r'<link\b(?=[^>]*\brel="preload")(?=[^>]*\bhref="/?assets/images/home/hero-plate\.jpg(?:\?[^"]*)?")[^>]*>', '', page, flags=re.I)
    font = '/assets/fonts/Cairo-800.woff'
    if not (root / font.lstrip('/')).is_file():
        raise ValueError(f"Missing forecast header font: {font}")
    preload = '<link rel="preload" href="' + font + '" as="font" type="font/woff" crossorigin>'
    if preload not in page:
        first_font = re.search(r'<link\b(?=[^>]*\brel="preload")(?=[^>]*\bas="font")[^>]*>', page, flags=re.I)
        if not first_font:
            raise ValueError("Missing native font preload insertion point")
        page = page[:first_font.start()] + preload + page[first_font.start():]
    return page

def apply_forecast_runtime(page, root):
    """Load only the tested forecast runtime modules on this route.
    Other panels open their canonical documents with the complete runtime.
    """
    item = json.loads((root / "assets/data/forecast-route-runtime-manifest.json").read_text())
    for name, digest in ((item["source"], item["sourceSha256"]), (item["output"], item["sha256"])):
        if hashlib.sha256((root / name).read_bytes()).hexdigest() != digest:
            raise ValueError(f"{name} stale; run node scripts/build-forecast-route-runtime.mjs")
    new_url = "/" + item["output"] + "?v=sha256-" + item["sha256"][:16]
    page = re.sub(r'(\bsrc=")(?:/?assets/js/aq-native-runtime-7\.min\.js)(?:\?[^"]*)?(")', lambda m: m[1]+new_url+m[2], page)
    if page.count(new_url) != 1:
        raise ValueError("Missing or duplicated forecast-only runtime")
    runtime9 = item["runtime9"]
    for name, digest in ((runtime9["source"], runtime9["sourceSha256"]), (runtime9["output"], runtime9["sha256"])):
        if hashlib.sha256((root / name).read_bytes()).hexdigest() != digest:
            raise ValueError(f"{name} stale; run node scripts/build-forecast-route-runtime.mjs")
    url9 = "/" + runtime9["output"] + "?v=sha256-" + runtime9["sha256"][:16]
    page = re.sub(r'(\bsrc=")(?:/?assets/js/aq-native-runtime-9\.js)(?:\?[^"]*)?(")', lambda m: m[1]+url9+m[2], page)
    if page.count(url9) != 1:
        raise ValueError("Missing or duplicated forecast-only runtime9")
    if 'id="aq-forecast-route-navigation"' not in page:
        navigation = (root / "assets/js/forecast-route-navigation.js").read_text()
        boot = '<script id="aq-forecast-route-navigation">' + navigation + '</script>'
        page, count = re.subn(r'(<script id="aq-native-route">.*?</script>)', lambda m: m[1]+boot, page, count=1, flags=re.S)
        if count != 1:
            raise ValueError("Missing native forecast bootstrap")
    return page

def isolate_forecast_assets(page):
    """The matrix panel opens its complete canonical page, not this shell.
    Its legacy post-load dataset is unnecessary for forecast readings.
    Keep the real homepage hero out of forecast's eager image priorities.
    """
    loader = r'<script>/\* ملف بيانات المصفوفة \(306KB\).*?destiny-matrix-data\.js\?v=202612091150.*?</script>'
    page, count = re.subn(loader, '', page, count=1, flags=re.S)
    if count != 1 and 'destiny-matrix-data.js?v=202612091150' in page:
        raise ValueError("Unexpected legacy matrix loader")
    hero = r'<img\b[^>]*\bclass="hs-plate"[^>]*>'
    def lazy(match):
        tag = re.sub(r'\s+fetchpriority="high"', '', match.group())
        if not re.search(r'\bloading=', tag):
            tag = tag[:-1] + ' loading="lazy" fetchpriority="low">'
        return tag
    page, count = re.subn(hero, lazy, page, count=1)
    if count != 1:
        raise ValueError("Missing off-route home hero")
    return page
