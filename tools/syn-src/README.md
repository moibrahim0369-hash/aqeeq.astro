Source texts for data/synastry/aspect.json (compat page). Not published pages.
Each aNN.py defines dict T[key]=(summary,text); key = <earlier planet>.<type>.<later planet>
(planet order: sun moon mercury venus mars jupiter saturn uranus neptune pluto).
a01x/a02xx/a04xx are supplements merged by build.py. build.py paths point at /tmp/syn; copy this folder there and run it.
Then bump VERSION in assets/js/synastry-interpretations.js, node scripts/stamp-release.js <id>, bash tests/check-index-lock.sh, push.
Template for full format: mk() in a11.py.
draft_a12.py: mercury-venus and mercury-mars drafts, too thin (~600-1000 chars); expand to ~1300+ before renaming to a12.py.
