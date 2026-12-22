"""Reinstate the full legacy bundle tags before projecting independent native pages.
The Home-only loaders and inactive-panel optimization must never leak there.
No native routes are rewritten by importing this module."""
import re,json
from pathlib import Path

def restore_native_shell(shell):
    shell=re.sub(r' data-aq-home-build="[^"]*"','',shell,count=1)
    # Full legacy markup for every native page; no parser-time asset dependency.
    if 'aq-home-legacy-panels-demand' in shell:
        panels=json.loads((Path(__file__).resolve().parents[1]/'assets/data/home-legacy-panels.json').read_text())
        shell=re.sub(r'<script id="aq-home-legacy-panels-demand">.*?</script>','',shell,count=1,flags=re.S)
        for name,html in panels.items():
            shell,n=re.subn(r'<script id="aq-home-panel-'+re.escape(name)+r'">.*?</script>',lambda _:html,shell,count=1,flags=re.S)
            if n!=1: raise ValueError('Missing legacy panel '+name)
    # Keep original hero CSS/URLs and unconditional matrix data on native routes.
    shell=re.sub(r'<noscript id="aq-home-final-css-fallback">.*?</noscript>','',shell,count=1,flags=re.S)
    shell=re.sub(r'assets/images/home/hero-exact-mobile-[a-f0-9]+\.webp','assets/images/home/hero-plate-m.jpg?hero=202612121416',shell)
    shell=re.sub(r'assets/images/home/hero-exact-wide-[a-f0-9]+\.webp','assets/images/home/hero-plate.jpg',shell)
    shell=re.sub(r'<script id="aq-home-matrix-data-demand">.*?</script>',lambda _:'<script>/* ملف بيانات المصفوفة (306KB) يتحمّل بعد اكتمال الصفحة، ومايبطّأش أول ظهور */\n(function(){function l(){var s=document.createElement("script");s.src="assets/js/destiny-matrix-data.js?v=202612091150";document.body.appendChild(s)}if(document.readyState==="complete")setTimeout(l,0);else window.addEventListener("load",function(){setTimeout(l,0)})})();</script>',shell,count=1,flags=re.S)
    if 'aq-home-legacy-guides-demand' in shell:
        guides=json.loads((Path(__file__).resolve().parents[1]/'assets/data/home-legacy-guides.json').read_text())
        shell=re.sub(r'<script id="aq-home-legacy-guides-demand">.*?</script>','',shell,count=1,flags=re.S)
        for name,html in guides.items():
            shell,n=re.subn(r'<script id="aq-home-guide-'+re.escape(name)+r'">.*?</script>',lambda _:html,shell,count=1,flags=re.S)
            if n!=1:raise ValueError('Missing legacy guide '+name)
    if 'aq-home-tool-script-' in shell:
        tags=json.loads((Path(__file__).resolve().parents[1]/'assets/data/home-tool-script-tags.json').read_text())
        for name,tag in tags.items():
            shell,n=re.subn(r'<script id="aq-home-tool-script-'+re.escape(name.removesuffix('.js'))+r'">.*?</script>',lambda _:tag,shell,count=1,flags=re.S)
            if n!=1:raise ValueError('Missing gated native tool '+name)
    originals={
        'aq-home-touch-demand':'<script src="assets/js/aq-bundle-5-4c91864fb7.js?v=sha256-99de27417361fdb9" defer></script>',
        'aq-home-final-css-demand':'<link href="home-final-embedded.css?v=202612121416" rel="stylesheet"/>',

        'aq-home-sign-library-demand':'<script src="assets/js/aq-bundle-3-9423aecddd.js" defer></script>',
        'aq-home-runtime-demand-0':'<script src="assets/js/aq-bundle-7-7c0095ea3d.js?v=20261222-home-pagespeed" defer></script>',
        'aq-home-runtime-demand-1':'<script src="assets/js/aq-bundle-8-5c747a668f.js" defer></script>',
        'aq-home-lite-demand':'<script defer src="assets/js/aq-lite.js?v=202612091150"></script>',
        'aq-home-clearance-demand':'<script defer src="assets/js/aq-header-clearance.js?v=sha256-792fb07c366340a6"></script>',
        'aq-home-runtime-demand-3':'<script src="assets/js/aq-bundle-10-e3d3d5254c.js?v=20261214-guide-load" defer></script>',
        'aq-home-runtime-demand-2':'<script src="assets/js/aq-bundle-11-8ea9d1d92b.js?v=20261222-home-pagespeed" defer></script>',
        'aq-home-inactive-tools':'',
        'aq-home-minified-demand-0':'<script defer src="assets/dist/aq-bundle-js2-bdeaca2ae4.js?v=20261222-natal-progress"></script>',
        'aq-home-numerology-meta-0':'<script src="assets/js/aq-bundle-6-ff60eb33a9.js?v=202612120203" defer></script>',
        'aq-home-numerology-meta-1':'<script defer src="assets/dist/aq-bundle-js3-1a775b6bf4.js?v=202612091150"></script>',
        'aq-home-minified-demand-1':'<script src="assets/js/aq-bundle-9-60dd97291b.js?v=20261222-home-demand" defer></script>',
        'aq-home-early-0':'<script src="/assets/js/native-traits-entry.js?v=1"></script>',
        'aq-home-early-1':'<script src="assets/js/aq-bundle-0-5348feb0bc.js?v=20261211prio1"></script>',
        'aq-home-early-2':'<script src="assets/js/aq-bundle-1-da09945132.js"></script>',
        'aq-home-early-3':'<script src="assets/js/aq-bundle-2-b97f3b5d6e.js?v=202612121910"></script>',
        'aq-home-early-4':'<script src="assets/js/home-light-fetch.js?v=20261222-home-demand"></script>',
        'aq-home-nav-demand':'<script src="assets/js/web-navigation.js?v=20261222-sky-perf"></script>',
        'aq-home-base-demand-1':'<link rel="stylesheet" href="assets/css/aq-bundle-1-37dac89bcd.css">',
        'aq-home-base-demand-2':'<link rel="stylesheet" href="assets/css/aq-bundle-2-eeba0065cc.css?v=20261211cards1">',
        'aq-home-tool-css-0':'<link rel="stylesheet" href="/assets/css/live-sky-moon-sheet.css?v=20261216-moon-sheet-expanded" data-aq-late-style media="print" onload="this.media=\'all\'">',
        'aq-home-tool-css-1':'<link rel="stylesheet" href="/assets/css/vedic-d1-result.css?v=20261215-d1" data-aq-late-style media="print" onload="this.media=\'all\'">',
        'aq-home-tool-css-2':'<link rel="stylesheet" href="assets/css/aq-bundle-3-5e3b81ca14.css?v=202612121720" data-aq-late-style media="print" onload="this.media=\'all\'">',
        'aq-home-tool-css-3':'<link rel="stylesheet" href="assets/css/aq-bundle-5-b28f25659e.css" data-aq-late-style media="print" onload="this.media=\'all\'">',
        'aq-home-tool-css-4':'<link rel="stylesheet" href="assets/css/aq-bundle-6-d95326a938.css">',
        'aq-home-tool-css-5':'<link rel="stylesheet" href="assets/css/matrix-interpretations-scroll.css?v=20261210" data-aq-late-style media="print" onload="this.media=\'all\'">',
        'aq-home-tool-css-6':'<link rel="stylesheet" href="assets/css/year2027-paid-layout.css?v=20261213-reader" data-aq-late-style media="print" onload="this.media=\'all\'">',
        'aq-home-tool-css-7':'<link rel="stylesheet" href="/assets/css/signs-native-forecasts.css?v=202612120215">',
        'aq-home-tool-css-8':'<link rel="stylesheet" href="/assets/css/natal-result-card.css?v=20261214-natal-final" data-aq-late-style media="print" onload="this.media=\'all\'">',
        'aq-home-tool-css-9':'<link rel="stylesheet" href="/assets/css/matrix-route-polish.css?v=20261214-precalc-guide" data-aq-late-style media="print" onload="this.media=\'all\'">',
        'aq-home-tool-css-10':'<link rel="stylesheet" href="/assets/css/vedic-editorial-guides.css?v=20261217" data-aq-late-style media="print" onload="this.media=\'all\'">',
        'aq-home-tool-css-11':'<link rel="stylesheet" href="/assets/css/numerology-focus-stability.css?v=20261218-numerology-qa">',
        'aq-home-tool-css-12':'<link rel="stylesheet" href="assets/css/vedic-compat.css?v=20261211vc1" data-aq-late-style media="print" onload="this.media=\'all\'">',
        'aq-home-tool-css-13':'<link rel="stylesheet" href="assets/css/vedic-match.css?v=202612121720" data-aq-late-style media="print" onload="this.media=\'all\'">',
        'aq-home-css-demand-0':'<link rel="stylesheet" href="assets/css/aq-home-calculator-late.css?v=20261222-home-pagespeed">',
        'aq-home-css-demand-1':'<link rel="stylesheet" href="assets/css/aq-home-signs-late.css?v=20261222-home-pagespeed">',
    }
    for key,value in originals.items():
        shell=re.sub(r'<script id="'+re.escape(key)+r'">.*?</script>',lambda _:value,shell,count=1,flags=re.S)
    shell=re.sub(r'<noscript id="aq-home-base-fallback-[12]">.*?</noscript>','',shell,flags=re.S)
    if 'aq-home-route-css-' in shell:
        tags=json.loads((Path(__file__).resolve().parents[1]/'assets/data/home-route-css-tags.json').read_text())
        for key,tag in tags.items():
            shell,n=re.subn(r'<script id="'+re.escape(key)+r'">.*?</script>',lambda _:tag,shell,count=1,flags=re.S)
            if n!=1:raise ValueError('Missing route CSS tag '+key)
    # The original bundles preserve exact CSS order on native forms and readers.
    for a,z,orig in [
        ('aq-home-input-critical.css','aq-home-calculator-late.css','aq-bundle-4-187d4d53aa.css'),
        ('aq-home-sky-critical-a.css','aq-home-sky-critical-b.css','aq-bundle-9-44d263bd63.css?v=20261215-transit-polish'),
    ]:
        begin=re.search(r'<link rel="stylesheet" href="assets/css/'+re.escape(a)+r'[^"]*">',shell)
        if not begin:continue
        end=re.search(r'<link rel="stylesheet" href="assets/css/'+re.escape(z)+r'[^"]*"[^>]*>',shell[begin.start():])
        if not end:raise ValueError('Missing home CSS tail: '+z)
        stop=begin.start()+end.end()
        if z=='aq-home-calculator-late.css':
            close=re.match(r'<script>.*?</script>',shell[stop:],re.S)
            if close:stop+=close.end()
        shell=shell[:begin.start()]+'<link rel="stylesheet" href="assets/css/'+orig+'">'+shell[stop:]
    # Native pages keep their established external asset tags. Only the Home
    # entry uses content-fingerprinted URLs; navigation assets are shared.
    legacy_urls=json.loads((Path(__file__).resolve().parent/'home-static-native-urls.json').read_text())
    for path,original in legacy_urls.items():
        shell=re.sub(re.escape(path)+r'\?v=sha256-[a-f0-9]{16}(?=["\'])',lambda _:original,shell)
    return shell
