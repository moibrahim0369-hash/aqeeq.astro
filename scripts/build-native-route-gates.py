#!/usr/bin/env python3
"""Generate native-only copies that defer hidden Home and Sky panels.

Keep the shared canonical bundles intact. Each copy differs exclusively in
its route guard: opening another panel resumes the original code path.
"""
from pathlib import Path
import argparse

ROOT = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--check', action='store_true')
args = parser.parse_args()
pairs = [
    ('aq-bundle-9-76f168bf0d.js', 'aq-native-runtime-9.js',
     r"""function nativeChartEntry() {
    return /^\/natal-chart(?:\/(?:index\.html)?)?$/.test(location.pathname) &&
      (!location.hash || location.hash === '#chart');""",
     "function nativeChartEntry() {\n    return !!window.AqNativeRoute && location.hash!=='#home' && !location.hash.startsWith('#home/') && !location.hash.startsWith('#home?');"),
    ('aq-bundle-11-8ea9d1d92b.js', 'aq-native-runtime-11.js',
     "var nativePage = root.hasAttribute('data-aq-native-performance');",
     "var nativePage = !!window.AqNativeRoute || root.hasAttribute('data-aq-native-performance');"),
]
for source, output, old, new in pairs:
    source = ROOT / 'assets/js' / source
    output = ROOT / 'assets/js' / output
    text = source.read_text()
    assert text.count(old) == 1, source
    expected = text.replace(old, new, 1).encode()
    if args.check:
        assert output.read_bytes() == expected, output
    else:
        output.write_bytes(expected)
    print(output.name, len(expected), 'bytes')

if args.check:
    import xml.etree.ElementTree as ET
    from native_shared_performance import apply_native_shared_runtime
    files = set()
    for sitemap in ROOT.glob('sitemap*.xml'):
        for loc in ET.parse(sitemap).iter('{http://www.sitemaps.org/schemas/sitemap/0.9}loc'):
            url = loc.text or ''
            if not url.startswith('https://aqeeqastro.com/') or url.endswith('.xml'):
                continue
            path = ROOT / url.removeprefix('https://aqeeqastro.com/')
            path = path / 'index.html' if path.is_dir() else path
            if path.is_file():
                files.add(path)
    count = 0
    for path in files:
        text = path.read_text()
        assert apply_native_shared_runtime(text) == text, path
        if 'aq-native-runtime-11.js' in text or 'aq-native-runtime-9.js' in text:
            assert 'id="aq-native-route"' in text and 'data-aq-native-performance' not in text[:1000], path
            count += 1
    assert count > 0
    print(count, 'canonical routes using native route gates')
