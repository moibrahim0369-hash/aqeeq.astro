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
        'aq-home-css-demand-0':'<link rel="stylesheet" href="assets/css/aq-home-calculator-late.css?v=20261222-home-pagespeed">',
        'aq-home-css-demand-1':'<link rel="stylesheet" href="assets/css/aq-home-signs-late.css?v=20261222-home-pagespeed">',
    }
    for key,value in originals.items():
        shell=re.sub(r'<script id="'+re.escape(key)+r'">.*?</script>',lambda _:value,shell,count=1,flags=re.S)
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
