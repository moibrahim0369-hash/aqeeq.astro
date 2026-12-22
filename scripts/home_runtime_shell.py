"""Reinstate the full legacy bundle tags before projecting independent native pages.
The Home-only loaders and inactive-panel optimization must never leak there.
No native routes are rewritten by importing this module."""
import re

def restore_native_shell(shell):
    originals={
        'aq-home-sign-library-demand':'<script src="assets/js/aq-bundle-3-9423aecddd.js" defer></script>',
        'aq-home-runtime-demand-0':'<script src="assets/js/aq-bundle-7-7c0095ea3d.js?v=20261222-home-pagespeed" defer></script>',
        'aq-home-runtime-demand-1':'<script src="assets/js/aq-bundle-8-5c747a668f.js" defer></script>',
        'aq-home-runtime-demand-2':'<script src="assets/js/aq-bundle-11-8ea9d1d92b.js?v=20261222-home-pagespeed" defer></script>',
        'aq-home-inactive-tools':'',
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
    return shell
