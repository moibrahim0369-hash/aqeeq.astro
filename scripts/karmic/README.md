# Karmic report PDF tooling

Builds the karmic-tail PDFs from the markdown reports. The report texts themselves are
NOT in this repo (they are paid content): the buyer texts and the owner expert copies
live in the locked Supabase table `karmic_content` (`body`, `expert_body`).

To rebuild PDFs locally:
1. Export the markdown from Supabase into this folder (files named `karmic-tail-<code>.md`,
   e.g. `karmic-tail-12-16-4.md`). This folder's markdown and PDF output must never be committed.
2. `python3 scripts/karmic/build.py` renders `out/*.html` and `pdf/*.pdf` next to this script.
3. `python3 scripts/karmic/check.py` sanity-checks the rendered set against `index.json`.
