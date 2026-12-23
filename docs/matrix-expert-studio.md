# Matrix expert studio (candidate)
- Scope: individual adult chart only; child and partnership expert reports remain separate future work.
- 15 independently priced products; no checkout, no prefilled prices, no automatic delivery or client storage.
- Client PDFs reuse exact approved Fusha position records, legacy content where present, exact ordered tails/programs, four forecast periods plus month archive, chakra roles and repetition.
- Direct offline PDF download with locally hosted Arabic fonts, official mark and native chart; editable preview and browser print alternative.
- Private Egyptian library lives in a distinct RLS-protected database table; never commit translations, user identities, prices or client data to this public repository. Source version, SHA-256 and block structure must match before showing a translation; missing translations are labeled.
- Deployed private owner allowlist and schema verified with SQL role simulation, owner identity provisioned privately. Pricing tables verified empty after rollback test; no rate/price assumed.
- Draft stage: 4 verified Egyptian records; the remaining 1,245 individual records still require editorial work. This is not completion of the full Egyptian library.
- Tests: use `node tests/matrix-expert-studio.test.cjs`; browser fixtures `node tests/matrix-expert-private.e2e.cjs` and `node tests/matrix-expert-report.test.cjs`, providing CHROMIUM_PATH if needed. Actual private-source tail 12-19-7 was exported offline and visually checked; 86/86 exact position records for a representative all-chapter calculation were found in the protected database.
- Do not claim a live authenticated browser export until verified. Re-run native tool generation/CI and verify the public guest path plus owner's signed-in path before considering published.
