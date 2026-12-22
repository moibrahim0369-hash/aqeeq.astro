"""Remove unrelated calculator assets from the native Sky document only."""
import re
SCRIPTS=['aq-bundle-3-9423aecddd','aq-bundle-6-ff60eb33a9','karmic-input','forecast-focus-glow','vedic-direct-route','home-paid-banner-swipe','vedic-compat-core','vedic-compat-data','vedic-compat-ui','vedic-kaalsarp-types','vedic-match-texts','vedic-match','lifepath-tree','year2027-map','year2027-calendar-corrections','year2027-export','year2027-detail','year2027-paid-layout','home-zodiac-picker','home-transit-rail-match']
STYLES=[]
ASSETS=['aq-bundle-js2-bdeaca2ae4','aq-bundle-5-4c91864fb7','aq-bundle-7-7c0095ea3d','aq-bundle-9-50c9c07729','aq-bundle-10-a568bf5f1e','aq-bundle-11-8ea9d1d92b','live-sky-planet-rows','live-sky-seo-routes','web-navigation']
def optimize_native_sky(s):
 for a in SCRIPTS:s=re.sub(r'<script\b[^>]*\bsrc="[^"]*/?'+re.escape(a)+r'\.js(?:\?[^"]*)?"[^>]*>\s*</script>','',s,flags=re.I)
 for a in STYLES:s=re.sub(r'<link\b[^>]*\bhref="[^"]*/?'+re.escape(a)+r'\.css(?:\?[^"]*)?"[^>]*>','',s,flags=re.I)
 for a in ASSETS:s=re.sub(r'('+re.escape(a)+r'\.js)(?:\?[^"\s<>]*)?',r'\1?v=20261222-sky-responsive',s)
 if 'live-sky-native-navigation.js' not in s:s=s.replace('</head>','<script defer src="/assets/js/live-sky-native-navigation.js?v=20261222-sky-responsive"></script></head>',1)
 return s
