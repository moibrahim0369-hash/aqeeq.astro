# Aqeeq Jyotish Studio · عقيق جيوتيش
Isolated phase-one workspace. Preview index is noindex; no production links, engines, deployment config or existing SEO pages changed. The preview does not calculate charts from the form. No customer data is submitted, persisted or sent to a server. Draft printing is not the existing PDF production exporter.

- Three tabs: individual, pair, personal forecasts.
- Every chapter has an independent report preset, plus complete and custom selection.
- Native nested accordions, scoped notes, Arabic / Sanskrit transliteration labels; no interpretation texts fabricated.
- studio-core.js provides an explicit immutable natal context adapter using the existing AqVedicChart, AqVedic, AqDoshaCore, AqShadbala, AqAshtakavarga, AqVarshaphala APIs; signatures reviewed against the Dec 21 active repository. The production boundary fromNatal calls the audited AqEam.siderealChart conversion; it never substitutes an ephemeris.
- studio-ui.js mount returns setNatalContext(natal) for explicit authorized integration; initial preview is intentionally unconnected. No global last-client context is read automatically. Changing tabs clears private notes and selection. A real integration should preserve separate explicitly identified cases in an authenticated owner workspace.
- D27/D30/D40/D45/D60 blocked until existing precision-gate contract is hooked in. Unknown-time D1 excludes house assertions; other numbered charts and time-dependent deductions are blocked.
- Pair matching (Ashtakoota and Tamil 10 Porutham; existing engine confirmed, wiring pending), generalized annual/monthly period scanner, event inference, birth conditions, Panchanga, Jaimini extensions, private server authorization, actual PDF renderer and all editorial text require validation/integration. Birth chart interpretations do not establish delivery method, actual incidents, fertility, diagnoses, intent, or legal marriage type.
- Next: connect the existing birth form using Astro.localToUtcMs and strict natal calculation, then test parity against the latest main. Hook report model to private content and owner authorization; verify current calculator baseline, browser responsive behavior, and privacy before publishing. Do not merge old engine files.
Run: node studio-core.test.js

## Active repository and calculation contract
Migrated from the isolated prototype to moibrahim0369-hash/aqeeq.astro, whose CNAME is aqeeqastro.com. Baseline b566ef342423e91dcbcb986d79a8810ef1ff5a08 (2026-12-21). Follow docs/vedic-calculation-contract.md (lahiri-mean-v2), merged PRs #327, #329, #336, #339. The existing regression suite, strict ephemeris, timezone handling, segmented Sade Sati, and matching conventions are mandatory; no formulas duplicated. UI remains disconnected and tests here use mocks; no claim of parity or release readiness.
