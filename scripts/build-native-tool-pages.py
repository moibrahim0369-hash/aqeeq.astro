#!/usr/bin/env python3
"""Project native app screens to indexable, directly served paths from the canonical shell.

Use after edits to index.html or the route registry. The original boot, app controller,
forms and assets remain intact. Fragment initialization is same-document history replace,
not a new document request. Slash form matches the Pages directory URL.
"""
import argparse
import hashlib
import json
import re
from html import escape
from html.parser import HTMLParser
from pathlib import Path
import sys
sys.path.insert(0, str(Path(__file__).resolve().parent))
from native_seo_entry import isolate_indexable_entry
from native_sky_performance import optimize_native_sky
from native_shared_performance import apply_native_shared_runtime
from native_public_fast_open import apply_public_fast_open
from native_numerology_performance import apply_numerology_featured_demand
from native_matrix_stage_guides import stage_matrix_guides
from native_lifepath_date_mount import stage_route_dates
from home_runtime_shell import restore_native_shell

ROOT = Path(__file__).resolve().parents[1]
ORIGIN = "https://aqeeqastro.com"
STYLES = """
<style id="aq-standalone-style">
.aq-native-context{box-sizing:border-box;width:min(960px,100% - 32px);margin:clamp(36px,7vw,72px) auto;padding:clamp(18px,4vw,36px);color:#4b342e;background:#fffdf9;border:1px solid #e8d7ba;border-radius:20px;line-height:1.9;position:relative}
.aq-native-context :is(h1,h2){color:#641e37;margin:0 0 8px;font-size:clamp(1.3rem,3vw,1.8rem)}
.aq-native-context p{margin:0}
.aq-native-context figure{width:min(100%,560px);margin:22px auto 0}
.aq-native-context img{width:100%;height:auto;display:block;border-radius:14px}
.aq-native-context figcaption{color:#6b523d;font-size:.88rem;margin-top:8px}
@media print{.aq-native-context{display:none!important}}

.aq-editorial-guide{box-sizing:border-box;width:min(880px,calc(100% - 32px));margin:38px auto 56px;padding:clamp(20px,4vw,40px);border:1px solid #dfd0b5;border-radius:18px;background:#fffdf8;color:#3d302a;direction:rtl;text-align:start;line-height:1.95;font-size:1rem;overflow-wrap:anywhere;box-shadow:0 8px 30px #4b233309}
.aq-editorial-guide .aq-ed-kicker{font-size:.82rem;color:#896638;letter-spacing:.02em;font-weight:700;margin:0 0 10px}
.aq-editorial-guide h2{font-size:clamp(1.4rem,4vw,2rem)!important;line-height:1.45;color:#641e37!important;margin:0 0 18px!important;text-align:start!important;border-bottom:1px solid #d8bf8a;padding-bottom:14px}
.aq-editorial-guide h3{font-size:clamp(1.05rem,3vw,1.28rem)!important;line-height:1.55;color:#641e37!important;margin:24px 0 8px!important;text-align:start!important}
.aq-editorial-guide p{color:#493a32!important;line-height:1.95!important;margin:0 0 12px!important;text-align:start!important;max-width:none!important}
.aq-editorial-guide .aq-ed-links{border-top:1px solid #e5d7be;margin-top:24px;padding-top:16px;display:flex;gap:10px;flex-wrap:wrap;align-items:center}
.aq-editorial-guide .aq-ed-links a{display:inline-block;border:1px solid #d8c4a1;border-radius:9px;padding:7px 12px;color:#641e37;background:#fbf4e5;text-decoration:none;white-space:normal}
.aq-native-context>.aq-editorial-guide{width:100%;margin:24px 0 0;padding:0;border:0;box-shadow:none;background:transparent}
@media(max-width:480px){.aq-editorial-guide{width:calc(100% - 24px);padding:20px;line-height:1.85}.aq-editorial-guide .aq-ed-links a{flex:1 1 100%}}
@media print{.aq-editorial-guide{display:none!important}}
</style>
"""

class Target(HTMLParser):
    def __init__(self, source, target):
        super().__init__(convert_charrefs=False)
        self.offsets = [0]
        self.offsets.extend(m.end() for m in re.finditer("\n", source))
        self.target = target
        self.depth = 0
        self.start = None
        self.end = None
        self.feed(source)

    def position(self):
        line, offset = self.getpos()
        return self.offsets[line - 1] + offset

    def handle_starttag(self, name, attrs):
        if name != "section" or self.end is not None:
            return
        if self.depth or dict(attrs).get("id") == self.target:
            if not self.depth:
                self.start = self.position() + len(self.get_starttag_text())
            self.depth += 1

    def handle_endtag(self, name):
        if name != "section" or not self.depth:
            return
        self.depth -= 1
        if not self.depth:
            self.end = self.position()

def substitute(pattern, replacement, src):
    src, matched = re.subn(pattern, lambda _: replacement, src, count=1, flags=re.S)
    if matched != 1:
        raise ValueError(f"Shell format changed; cannot find {pattern}")
    return src

NUMEROLOGY_FIRST_PAINT = {"destiny-matrix", "destiny-matrix-child", "destiny-matrix-compatibility", "life-path", "life-path-compatibility"}

def numerology_first_paint(page, slug):
    if slug not in NUMEROLOGY_FIRST_PAINT:
        return page
    def version(name):
        return hashlib.sha256((ROOT / "assets" / name).read_bytes()).hexdigest()[:16]
    prefix = '<link id="aqrb-early-css" rel="stylesheet" href="/assets/css/chart-result-banner.css?v=sha256-' + version("css/chart-result-banner.css") + '">' + '<script src="/assets/js/native-opening.js?v=sha256-' + version("js/native-opening.js") + '"></script>'
    suffix = '<script id="aq-num-first-paint-entry">document.getElementById("aqrb-early-css").id="aqrb-css";</script><script defer src="/assets/js/chart-result-banner.js?v=sha256-' + version("js/chart-result-banner.js") + '"></script>'
    if slug.startswith("destiny-matrix"):
        suffix = '<script defer src="/assets/js/matrix-workspace.js?v=sha256-' + version("js/matrix-workspace.js") + '"></script><script defer src="/assets/js/matrix-editorial.js?v=sha256-' + version("js/matrix-editorial.js") + '"></script>' + suffix
    result, count = re.subn(r'<script src="[^"]*web-navigation\.js(?:\?[^"]*)?"></script>', lambda m: prefix + m[0] + suffix, page, count=1)
    if count != 1:
        raise ValueError("Missing numerology navigation entry: " + slug)
    return result

def project(shell, slug, item, guide_html=""):
    # Callers (including the route contract tests) may pass the Home source directly.
    shell = restore_native_shell(shell)
    route = item["hash"]
    assert re.fullmatch(r"[a-z0-9-]+(?:/[a-z0-9-]+)?", route), route
    target = route.split("/")[0]
    canonical = f"{ORIGIN}/{slug}/"
    title = item["title"]
    desc = item["description"]
    profile = {"@context":"https://schema.org","@type":"WebPage","@id":canonical,
               "url":canonical,"name":title,"description":desc,"inLanguage":"ar",
               "isPartOf":{"@id":ORIGIN+"/#website"}}
    if item.get("example"):
        profile["image"] = f'{ORIGIN}/assets/images/chart-examples/{item["example"]["file"]}'
    blob = json.dumps(profile, ensure_ascii=False, separators=(",",":")).replace("<", "\\u003c")

    marker = Target(shell, target)
    if marker.end is None:
        raise ValueError(f"Missing native section #{target} for /{slug}/.")
    # Destiny Matrix shares its full educational guide with the native form.
    # Do not generate a second guide or a visible post-result context block.
    if slug in {"vedic-chart", "vedic-d1-rashi"}:
        # The D1 entry reader lives inside the shared route, not after its result.
        if shell.count('id="aq-editorial-vedic-chart"') != 1 or (guide_html and shell.count(guide_html.strip()) != 1):
            raise ValueError("Vedic D1 editorial guide must match the shared form source")
    elif route == "astro-maps/sidereal" and item.get("params", {}).get("vedic"):
        # Embed only this tool's article for crawlers and visitors. Other guides
        # remain lazy assets, and the original D1 reader is not duplicated here.
        key = item["params"]["vedic"]
        if key == "lunar":
            key = "nak"
        slot = '<div id="aq-vedic-specialized-slot" hidden></div>'
        if not guide_html or shell.count(slot) != 1:
            raise ValueError(f"Missing specialized guide for /{slug}/.")
        shell = shell.replace(slot, f'<div id="aq-vedic-specialized-slot" data-vedic-key="{escape(key, quote=True)}">{guide_html.strip()}</div>', 1)
        shell, removed = re.subn(r'<div class="aq-vedic-ed-wrap">.*?</article></div><script id="aq-d1-guide-state">.*?</script>', "", shell, count=1, flags=re.S)
        if removed != 1:
            raise ValueError("Missing shared D1 reader")
    elif slug in {"destiny-matrix", "life-path", "destiny-matrix-child", "destiny-matrix-compatibility", "life-path-compatibility", "vedic-marriage-match"}:
        if not guide_html or shell.count(guide_html.strip()) != 1:
            raise ValueError("Editorial guide must match the shared form source")
    elif slug == "vedic-varga-charts":
        # Use the existing D1 entry visibility controls on the directory only.
        # The original D1 text remains intact in the root and D1 pages.
        if not guide_html or shell.count('id="aq-editorial-vedic-chart"') != 1:
            raise ValueError("Missing Vedic directory or shared entry reader")
        shell = substitute(r'<div class="aq-vedic-ed-wrap">.*?</article></div>',
                           '<div class="aq-vedic-ed-wrap">' + guide_html.strip() + '</div>', shell)
    elif slug == "vedic-year-2027":
        # Keep the samples and comparison first, and keep the guide inside the
        # public reader so the existing result-view controls also hide it.
        anchor = '<section class="r27-tool-search" aria-labelledby="r27-tool-search-title">'
        if not guide_html or shell.count(anchor) != 1:
            raise ValueError("Missing 2027 public reader anchor")
        shell = shell.replace(anchor, guide_html.strip() + "\n" + anchor, 1)
    elif item.get("heading") and item.get("intro"):
        contextual = ('<section class="aq-native-context" aria-labelledby="aq-native-context-title">'
                      f'<h1 id="aq-native-context-title">{escape(item["heading"])}</h1>'
                      f'<p>{escape(item["intro"])}</p>')
        if item.get("example"):
            vis = item["example"]
            if not re.fullmatch(r"[a-z0-9-]+\.webp",vis["file"]):
                raise ValueError("Unexpected example image name")
            contextual += (f'<figure><img src="/assets/images/chart-examples/{vis["file"]}" '
                           f'width="{int(vis.get("width",720))}" height="{int(vis.get("height",720))}" '
                           f'loading="lazy" decoding="async" alt="{escape(vis["alt"], quote=True)}">'
                           '<figcaption>مثال تعليمي حُسب ببيانات افتراضية، وليس خريطة لشخص بعينه.</figcaption></figure>')
        if slug == "live-sky" and guide_html:
            # Embed the independent article inside the live-sky wrap, ahead of
            # the context that the live-sky route's presentation layer adapts.
            close_wrap = marker.end - len("</div>")
            if shell[close_wrap:marker.end] != "</div>":
                raise ValueError("Missing live-sky wrap anchor")
            shell = shell[:close_wrap] + guide_html.strip() + shell[close_wrap:marker.end] + contextual + "</section>" + shell[marker.end:]
        else:
            shell = shell[:marker.end] + contextual + guide_html + "</section>" + shell[marker.end:]
    head, body = shell.split("</head>", 1)
    head = re.sub(r"web-navigation\.css(?:\?v=[^\"\x27]*)?", "web-navigation.css?v=20261218-editorial-reader", head)
    generic_title = re.search(r"<title>(.*?)</title>", head, flags=re.S).group(1)
    head = substitute(r"<title>.*?</title>", f"<title>{escape(title)}</title>", head)
    for name,val in (("description",desc),("og:title",title),("og:description",desc),
                     ("og:url",canonical),("twitter:title",title),("twitter:description",desc)):
        pattern = rf'<meta (name|property)="{re.escape(name)}" content="[^"]*">'
        prop = "property" if name.startswith("og:") else "name"
        head = substitute(pattern, f'<meta {prop}="{name}" content="{escape(val, quote=True)}">', head)
    head = substitute(r'<link rel="canonical" href="[^"]*">',f'<link rel="canonical" href="{canonical}">',head)
    for language in ("ar","x-default"):
        head = substitute(rf'<link rel="alternate" hreflang="{language}" href="[^"]*"\s*/?>',
                          f'<link rel="alternate" hreflang="{language}" href="{canonical}">',head)
    head = substitute(r'<script type="application/ld\+json">.*?</script>',
                      f'<script type="application/ld+json">{blob}</script>',head)

    # Existing app routes own the fragment; only initialize when the visitor did not supply one.
    # An absolute path+query+hash is necessary with a root <base>, and never changes the resource.
    params = item.get("params", {})
    if any(key not in {"vedic", "report"} or not isinstance(value, str)
           or not re.fullmatch(r"[a-z0-9:-]+", value) for key,value in params.items()):
        raise ValueError(f"Unrecognized native route parameter for /{slug}/.")
    encoded = json.dumps(params, separators=(",",":"))
    title_js = json.dumps(title, ensure_ascii=False).replace("<", "\\u003c")
    generic_js = json.dumps(generic_title, ensure_ascii=False).replace("<", "\\u003c")
    runtime = (
        '<base href="/">'
        '<script id="aq-native-route">(function(){'
        f'var route={json.dumps("#"+route)};'
        f'window.AqNativeRoute=Object.freeze({{hash:route,params:Object.freeze({encoded})}});'
        'if(!location.hash) location.replace(location.pathname+location.search+route);'
        f'var title={title_js}, fallback={generic_js};'
        'function match(){return location.hash===route;}'
        'function preserve(){if(match()&&document.title!==title)document.title=title;}'
        'document.addEventListener("DOMContentLoaded",function(){'
        'var node=document.querySelector("head title");'
        'if(node)new MutationObserver(preserve).observe(node,{childList:true,characterData:true,subtree:true});'
        'preserve();},{once:true});'
        'addEventListener("hashchange",function(){'
        'if(match())preserve();else if(document.title===title)document.title=fallback;'
        '});'
        '})();</script>'
    )
    head = head.replace("<head>","<head>"+runtime,1)
    head = re.sub(r'<link rel="preload" as="image" media="[^"]+" href="assets/images/home/hero-plate[^"]+" fetchpriority="high"\s*/?>', '', head)

    if slug in {"natal-chart", "life-path", "life-path-compatibility"}:
        # The shared shell still contains the home hero, hidden on this route.
        body = re.sub(
            r'(<img\b[^>]*\bclass="hs-plate"[^>]*?) fetchpriority="high"',
            r'\1 loading="lazy"',
            body,
        )

    # Keep the approved guides on the calculators with in-place tool tabs.
    if slug in ["destiny-matrix","destiny-matrix-compatibility","destiny-matrix-child","life-path","life-path-compatibility","synastry","composite-chart","vedic-marriage-match"]:
        head = re.sub(r'<script\b[^>]*src="/assets/js/public-guide-footer\.js[^"]*"[^>]*></script>', '', head)
        head += '\n<script defer src="/assets/js/public-guide-footer.js?v=3" data-aq-site-footer-rollout></script>\n'

    # A JS-disabled browser should still render the page-specific material and the real form.
    # Do not simulate calculations or alter native focus/selection.
    head += STYLES + (
        f'<noscript><style>html body section.sec#{target}#{target}'
        '{display:block!important;position:relative!important;inset:auto!important;'
        'height:auto!important;min-height:100vh!important;max-height:none!important;'
        'overflow:visible!important;visibility:visible!important;opacity:1!important;'
        'background:#fffaf0!important;color:#422b27!important}'
        f'html body main > section.sec:not(#{target})'
        '{display:none!important}</style></noscript>'
    )
    page = "<!-- Generated by scripts/build-native-tool-pages.py from index.html. -->\n"+head+"</head>"+body
    if slug == "live-sky":
        page = optimize_native_sky(page)
        page = page.replace('<html dir="rtl" lang="ar">','<html dir="rtl" lang="ar" data-aq-native-performance>',1)
        return isolate_indexable_entry(page,target)
    page=isolate_indexable_entry(page, target, True) if slug == "vedic-varga-charts" else page
    return apply_numerology_featured_demand(numerology_first_paint(apply_native_shared_runtime(page), slug), slug)

def apply_unified_overlay(page, slug, root):
    """Reapply explicitly reviewed route-local editorial changes after generation.

    Each optional overlay lists unique exact source anchors in order. An anchor
    mismatch must stop the build: quietly skipping it would remove approved
    questions or guides when the shared shell changes.
    """
    file = root / "scripts" / "native-tool-unified" / (slug + ".json")
    if not file.is_file():
        return page
    data = json.loads(file.read_text(encoding="utf-8"))
    if data.get("slug") != slug or not isinstance(data.get("replacements"), list):
        raise ValueError(f"Malformed native editorial overlay: {file}")
    for i, entry in enumerate(data["replacements"], 1):
        before, after = entry.get("before"), entry.get("after")
        if not isinstance(before, str) or not before or not isinstance(after, str) or not after:
            raise ValueError(f"Invalid native editorial overlay for /{slug}/ step {i}")
        # A generated page may already include this exact addition if the
        # shared shell was later updated. Never duplicate it.
        if page.count(after) == 1:
            continue
        # Symbol calculators are mounted in a separate deterministic builder
        # after the generic native route has been generated. Its opening and
        # CSS sentinels do not exist yet in that phase; the symbol builder
        # validates and applies those two exact steps before writing.
        if (slug in {"gene-keys", "tree-of-life"}
                and (before.startswith('<div class="center mxp-head">') or before == "<!-- aq-symbol-css:start -->")
                and page.count(before) == 0 and page.count(after) == 0):
            continue
        if page.count(after) > 1 or page.count(before) != 1:
            raise ValueError(f"Native editorial overlay /{slug}/ anchor {i} changed; review before generating")
        page = page.replace(before, after, 1)
    boot = "<link rel=\"stylesheet\" href=\"/assets/css/unified-editorial-reading.css?v=20261224-green1\"><style id=\"aq-unified-opening-guard\">html body section.sec[data-aq-unified-active] .aqhero-copy:has(>h2.aqhero-title):not(:has(>h1.aqhero-title)){display:none!important}</style><script defer src=\"/assets/js/unified-calculator-hero.js?v=20261224-2\"></script>"
    if boot not in page:
        if page.count("<head>") != 1:
            raise ValueError(f"Missing unique native head for /{slug}/")
        page = page.replace("<head>", "<head>" + boot, 1)
    return page


def stage_vedic_results(page, slug, root):
    """Match the existing public D1, Varga and dedicated timing entry points."""
    charts = {"vedic-chart", "vedic-d1-rashi", "vedic-varga-charts"}
    tools = {"vedic-dasha", "vedic-pratyantar", "vedic-nakshatra", "vedic-sade-sati",
             "vedic-shadbala", "vedic-varshaphala", "vedic-ashtakavarga"}
    if slug not in charts | tools:
        return page

    def url(asset):
        version = hashlib.sha256((root / asset).read_bytes()).hexdigest()[:16]
        return "/" + asset + "?v=sha256-" + version

    if slug in tools:
        style = '<link rel="stylesheet" href="' + url('assets/css/vedic-tool-results.css') + '">'
        if style not in page:
            page = page.replace('<head>', '<head>' + style, 1)
        return page
    # An overlay can already carry the D1 assets. Avoid loading a second
    # presentation controller from a restored legacy Home shell.
    if "vedic-d1-vargas.js" in page:
        page = re.sub(r'<script\b[^>]*src="[^"]*vedic-d1-result\.js[^"]*"[^>]*></script>', "", page)
        page = re.sub(r'<link\b[^>]*href="[^"]*vedic-d1-result\.css[^"]*"[^>]*>', "", page)
    for ext in ('css', 'js'):
        src = url(f'assets/{ext}/vedic-d1-vargas.{ext}')
        pattern = rf'/?assets/{ext}/vedic-d1-(?:result|vargas)\.{ext}(?:\?[^"\s<>]*)?(?=")'
        page, n = re.subn(pattern, lambda _: src, page)
        if n != 1:
            raise ValueError(f"Expected a single D1 {ext} asset on {slug}")
    return page


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--root", type=Path, default=ROOT)
    parser.add_argument("--config", type=Path, default=None)
    parser.add_argument("--check", action="store_true")
    parser.add_argument("slugs", nargs="*")
    args = parser.parse_args()
    root = args.root
    choices = json.loads((args.config or root/"scripts/native-tool-pages.json").read_text())
    shell = restore_native_shell((root/"index.html").read_text())
    for slug in args.slugs or choices:
        if not re.fullmatch(r"[a-z0-9-]+",slug):
            raise ValueError(f"Invalid route slug {slug!r}")
        dest = root/slug/"index.html"
        item = choices[slug]
        guide = item.get("guide")
        if guide and guide != slug:
            raise ValueError(f"Unexpected guide name for /{slug}/.")
        guide_html = (root / "scripts" / "native-tool-guides" / (slug + ".html")).read_text() if guide else ""
        key = item.get("params", {}).get("vedic") if item.get("hash") == "astro-maps/sidereal" else None
        if key and slug != "vedic-d1-rashi":
            if key == "lunar":
                key = "nak"
            file = "vargas" if re.fullmatch(r"c:[0-9]+", key) else "tools"
            entries = json.loads((root / "assets" / "data" / f"vedic-editorial-{file}.json").read_text())
            entry = entries.get(key)
            if not entry or entry["slug"] != slug:
                raise ValueError(f"Missing specialized Vedic guide for /{slug}/")
            guide_html = entry["html"]

        content = apply_unified_overlay(project(shell, slug, item, guide_html), slug, root)
        content = stage_matrix_guides(content, slug)
        if slug == "vedic-d9-navamsa":
            # Scoped presentation-only repair; no other native route receives it.
            note = "native-navamsa-method-note.js"
            version = hashlib.sha256((root / "assets" / "js" / note).read_bytes()).hexdigest()[:16]
            tag = '<script defer src="/assets/js/' + note + '?v=sha256-' + version + '"></script>'
            content, n = re.subn(r'<script\b[^>]+src="[^"]*aq-native-runtime-7\.min\.js(?:\?[^"]*)?"[^>]*></script>',lambda m: tag + m.group(),content,count=1)
            if n != 1:
                raise ValueError("Missing D9 native runtime anchor")
        if slug == "life-path-compatibility":
            # Independent utilities, not part of the two-person result.
            anchor = '<div class="lpx-compat" id="lpcompat">'
            related = '<nav id="aq-num-compat-modes" class="lpm-modes lpm-has-identity" data-aq-num-nav aria-label="أنظمة علم الأرقام وأدواته"><a href="/life-path/" class="lpm-mode"><span class="lpm-mic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 20C5 11 11 6 19 5c0 8-4 14-14 15zM5 20l9-9"/></svg></span><span class="lpm-mlb">الفيثاغورسي (الغربي)</span></a><a href="/vedic-numerology/" class="lpm-mode"><span class="lpm-mic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v4m0 12v4M2 12h4m12 0h4M4.9 4.9l2.8 2.8m8.6 8.6 2.8 2.8M19.1 4.9l-2.8 2.8m-8.6 8.6-2.8 2.8"/></svg></span><span class="lpm-mlb">الهندي (الفيدي)</span></a><a href="#lifepath-compat" class="lpm-mode is-on" aria-current="page"><span class="lpm-mic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19c4 0 3-5 8-5s4-5 8-5"/><circle cx="4" cy="19" r="1.4"/><circle cx="20" cy="9" r="1.4"/><path d="M4 5c4 0 3 5 8 5"/></svg></span><span class="lpm-mlb">توافق المسارات</span></a><a href="/name-identity/" class="lpm-mode" data-name-identity-nav=""><span class="lpm-mic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v18M4 9l8-6 8 6M4 15l8 6 8-6"/><circle cx="12" cy="12" r="3"/></svg></span><span class="lpm-mlb">هندسة الاسم والهوية</span></a><a href="/numerology-place/" class="lpm-mode"><span class="lpm-mic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 11 9-8 9 8v10h-6v-7H9v7H3z"/></svg></span><span class="lpm-mlb">طاقة المكان</span></a><a href="/numerology-business/" class="lpm-mode"><span class="lpm-mic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V4h8v3M3 12h18M10 12v3h4v-3"/></svg></span><span class="lpm-mlb">طاقة العمل</span></a></nav>'
            if content.count(anchor) != 1:
                raise ValueError("Missing Life Path compatibility form anchor")
            if 'id="aq-num-compat-modes"' not in content:
                content = content.replace(anchor, related + anchor, 1)
            nav_style = '<style id="aq-native-num-compat-nav">@layer aq-mode-placement {\n  #lifepath-compat:has(#synastry-form:not([hidden])) .lpx-wrap > nav[data-aq-num-nav] {\n    display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;\n    gap:8px!important;width:100%!important;max-width:680px!important;box-sizing:border-box!important\n  }\n  #lifepath-compat:has(#synastry-form:not([hidden])) nav[data-aq-num-nav] a.lpm-mode {\n    min-width:0!important;min-height:52px!important;height:auto!important;\n    padding:7px 6px!important;white-space:normal!important;box-sizing:border-box!important\n  }\n  #lifepath-compat:has(#synastry-form:not([hidden])) nav[data-aq-num-nav] .lpm-mlb {\n    font-size:clamp(11px,3vw,14px)!important;white-space:normal!important;line-height:1.45!important;text-align:center!important\n  }\n  #lifepath-compat:has(#synastry-form:not([hidden])) nav[data-aq-num-nav] .lpm-mic{flex:none!important}\n  @media(max-width:600px){#lifepath-compat:has(#synastry-form:not([hidden])) .lpx-wrap > nav[data-aq-num-nav]{grid-template-columns:repeat(2,minmax(0,1fr))!important}}\n}</style>'
            if 'id="aq-native-num-compat-nav"' not in content:
                content = content.replace("</head>", nav_style + "</head>", 1)
            script = "numerology-name-compatibility.js"
            version = hashlib.sha256((root / "assets" / "js" / script).read_bytes()).hexdigest()[:16]
            tag = '<script defer src="/assets/js/' + script + '?v=sha256-' + version + '"></script>'
            if tag not in content:
                content = content.replace("</head>", tag + "</head>", 1)
        content = stage_route_dates(content, slug)
        content = apply_public_fast_open(content, slug, root)
        content = stage_vedic_results(content, slug, root)
        if args.check:
            if not dest.is_file() or dest.read_text() != content:
                parser.error(f"{dest} is stale; re-run build-native-tool-pages.py")
        else:
            dest.parent.mkdir(parents=True, exist_ok=True)
            dest.write_text(content)
        print(f"/{slug}/")

if __name__ == "__main__":
    main()
