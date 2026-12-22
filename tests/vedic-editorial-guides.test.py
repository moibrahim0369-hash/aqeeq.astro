"""Check both actual public HTML and regeneration of the 28 specialized Vedic routes."""
import importlib.util
import json
import re
from pathlib import Path

root = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location("native_builder", root / "scripts/build-native-tool-pages.py")
builder = importlib.util.module_from_spec(spec)
spec.loader.exec_module(builder)
home_shell = (root / "index.html").read_text()
# The cold Home shell skips hidden calculator editorial markup; native
# pages still restore the exact original guides before projecting routes.
shell = builder.restore_native_shell(home_shell)
assert shell.count('id="aq-editorial-vedic-chart"') == 1
assert shell.count('id="aq-editorial-vedic-marriage-match"') == 1
registry = json.loads((root / "scripts/native-tool-pages.json").read_text())
data = {}
for group in ("vargas", "tools"):
    data.update(json.loads((root / "assets/data" / f"vedic-editorial-{group}.json").read_text()))
assert len(data) == 28
assert len({v["slug"] for v in data.values()}) == 28
expected = {v["params"]["vedic"] if v["params"]["vedic"] != "lunar" else "nak"
            for slug, v in registry.items() if v["hash"] == "astro-maps/sidereal"
            and v.get("params", {}).get("vedic") and slug != "vedic-d1-rashi"}
assert set(data) == expected
assert shell.count('<div id="aq-vedic-specialized-slot" hidden></div>') == 1
assert shell.count('id="aq-editorial-vedic-chart"') == 1
assert shell.count('id="aq-editorial-vedic-marriage-match"') == 1
for key, entry in data.items():
    slug, guide = entry["slug"], entry["html"]
    actual = (root / slug / "index.html").read_text()
    rebuilt = builder.project(shell, slug, registry[slug], guide)
    for page in (actual, rebuilt):
        assert page.count(guide) == 1, (slug, "missing or duplicated content")
        assert page.count('id="aq-vedic-specialized-slot"') == 1, slug
        assert f'data-vedic-key="{key}"' in page, slug
        assert 'id="aq-editorial-vedic-chart"' not in page, (slug, "D1 duplicated")
        assert 'id="eam-form"' in page and 'id="eam-content"' in page, slug
        assert f'<link rel="canonical" href="https://aqeeqastro.com/{slug}/">' in page, slug
        assert '/assets/js/vedic-editorial-guides.js?v=20261217' in page, slug
        assert page.index('id="eam-form"') < page.index(guide), slug
    for url in re.findall(r'href="/([^"#?]+?)/"', guide):
        assert (root / url / "index.html").is_file(), (slug, "broken guide link", url)
    assert len(re.sub(r"<[^>]*>", " ", guide).split()) >= 400, slug

match_guide = (root / "scripts/native-tool-guides/vedic-marriage-match.html").read_text().strip()
match_page = (root / "vedic-marriage-match/index.html").read_text()
for page in (shell, match_page, builder.project(shell, "vedic-marriage-match", registry["vedic-marriage-match"], match_guide)):
    assert page.count(match_guide) == 1
    assert 'id="vm-form"' in page and 'id="vm-out"' in page
css = (root / "assets/css/vedic-editorial-guides.css").read_text()
assert '#astro-maps.eam-view-result #aq-vedic-specialized-slot' in css
assert '#vedic-match:has(#vm-out:not([hidden])) .aq-vedic-match-reader' in css
print("PASS: 28 specialized Vedic routes, regeneration, internal links, and marriage guide")
