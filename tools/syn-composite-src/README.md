Source texts for data/synastry/composite.json (compat page, الخريطة المركّبة). Not published pages.
The composite chart already exists in the page calculation (assets/js/inline/page-06.js: calculateComposite,
midpoints of sun/moon/mercury/venus/mars, composite aspects, composite ASC/MC/cusps when both birth times are known).
This layer only writes the texts; it does not change the calculation.

- csNN.py : composite planet-in-sign texts. dict T[key]=(summary,text); key = <planet>.<sign>
  (planet: sun moon mercury venus mars; sign: aries..pisces). 60 total.
- caNN.py : composite aspect texts. dict A[key]=(summary,text); key = <earlier>.<type>.<later>
  (planet order: sun moon mercury venus mars; type: conjunction opposition trine square — the four the page computes). 40 total.
- csc.py  : composite ascendant-in-sign texts. dict C[sign]=(summary,text). 12 total.
- chNN.py : composite planet-in-house texts. dict H[key]=(summary,text); key = <planet>.<house 1-12>. 60 total.
- cmc.py  : composite midheaven-in-sign texts. dict M[sign]=(summary,text). 12 total.

build.py paths point at /tmp/syncomp; copy this folder there and run it (repo clone expected at /tmp/aqeeq.astro).
Then bump VERSION in assets/js/composite-interpretations.js, node scripts/stamp-release.js <id>, bash tests/check-index-lock.sh, push.
Template for full format: mk() in cs01.py (signs), ca01.py (aspects), csc.py (asc), ch01.py (houses), cmc.py (mc).
Every text at least 1300 chars; build prints any text under 1400.
