"""Keep public reading routes responsive without changing their style cascade.

Only calculator/home-only styles are allowed to load after first paint.
Content-addressed bundles get an identical cache key on every public route.
The live chart, forecast, navigation, and modal styles remain blocking.
"""
from pathlib import Path
import hashlib
import re

ROUTES = {"live-sky", "daily-horoscope"}
FORECAST_ONLY_SKIP = {
    "karmic-input.js",
    "vedic-compat-core.js",
    "vedic-compat-data.js",
    "vedic-compat-ui.js",
    "vedic-kaalsarp-types.js",
    "vedic-match-texts.js",
    "vedic-match.js",
    "lifepath-tree.js",
    "year2027-map.js",
    "year2027-calendar-corrections.js",
    "year2027-export.js",
    "year2027-detail.js",
    "year2027-paid-layout.js",
}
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
        if (tag.lower().startswith("<script") and
                asset.group(1).endswith("/web-navigation.js") and
                not re.search(r"\bdefer\b", tag)):
            # On these reading routes the calculator document.write branch
            # is inactive. Let the body parse while the shared CSS downloads.
            tag = tag[:-1] + " defer>"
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
            src = re.search(r'\bsrc="([^"]+)"', tag.split(">", 1)[0])
            if slug == "daily-horoscope" and src and Path(src.group(1).split("?")[0]).name in FORECAST_ONLY_SKIP:
                return ""
            return TAG.sub(transform, tag, count=1)
        return transform(m)
    page = protected.sub(visit, page)
    if slug == "daily-horoscope" and 'id="aq-forecast-native-navigation"' not in page:
        navigation = (root / "assets/js/forecast-native-navigation.js").read_text()
        boot = '<script id="aq-forecast-native-navigation">' + navigation + "</script>"
        page, count = re.subn(r'(<script id="aq-native-route">.*?</script>)', lambda m: m.group() + boot, page, count=1, flags=re.S)
        if count != 1:
            raise ValueError("Missing native forecast route bootstrap")
    return page
