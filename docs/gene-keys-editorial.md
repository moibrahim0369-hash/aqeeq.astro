# Gene Keys Arabic editorial expansion

This independent route-specific layer preserves all legacy Arabic readings, spectrum labels, engine calculations, chart and image download. It lazily loads only after the first result accordion opens; the legacy reading remains available offline or if the expansion cannot load.

Original Aqeeq Arabic authorship: 64 extended key texts, 11 sphere readings, 6 line readings, 66 sphere-specific line passages, 11 pathway reflections. The runtime combines the actual calculated key, sphere, line and diagram neighbor; this is composition, not 4,224 independently written essays. The coverage test enumerates 64 × 11 × 6 possible placements, ensuring each composed body (including unchanged original paragraphs, excluding headings) contains 800–1200 whitespace-delimited words. Not every enumerated combination is necessarily jointly reachable in a specific complete profile.

Method reference (terminology and structure only): [spheres, keys and lines](https://genekeys.com/docs/what-is-a-sphere-gene-key-or-line/), [line keynotes in the Venus and Pearl sequences](https://genekeys.com/docs/why-do-i-have-different-line-keynotes-in-my-venus-or-pearl-sequence/). Expanded prose is independent original reflection, not a translation of proprietary readings. It avoids claiming medical, genomic, financial or biographical facts from the calculation.

`python3 scripts/build-native-tool-pages.py --check gene-keys`; `node tests/gene-keys-editorial-coverage.mjs`; serve the actual project root and run `node tests/gene-keys-editorial-browser.mjs` with the browser setup in the workflow.
