# Aqeeq Jyotish Studio · عقيق جيوتيش

Isolated, noindex development workspace in the active aqeeq.astro repository. No existing production route, calculation source, deployment config, login, payment, or SEO files changed.

## What works

- 3 tabs: individual (13 chapters, 118 topics), pair (6 chapters, 20 topics), personal forecasts (3 chapters, 15 topics).
- Birth form with explicit known time, 1900–2100 date range, city list from the audited calculator, manual coordinates and IANA zone/optional explicit historical UTC offset. Reuse the first person's in-memory input/context across tabs; isolate the second person. No localStorage, server calls to submit details, or stored customer records. Edits invalidate calculated readings and report notes to prevent mixing cases.
- Real strict ephemeris (lahiri-mean-v2), D1/22 chart views, native north/south SVG, positions, houses, Nakshatra, existing Dosha/Yoga/Moksha, Shadbala, Ashtakavarga, Vimshottari Maha/Antar/Pratyantar, Sade Sati (engine's current-time ±34-year scan), Ashtakoota and Tamil 10 Porutham with reference direction, calendar period transit snapshots at start/end and clipped Dasha intervals, annual Varshaphala.
- D27/D30/D40/D45/D60 require declared time uncertainty and pass the existing five-sample stability check. Failure is displayed, not replaced with a guessed chart. Other divisions still depend on birth time. This is not continuous uncertainty proof.
- Nested topic accordions show computed evidence lazily; each chapter is a report preset. User-entered notes, chosen topics, customizable title, real chart illustrations, cover and contents are combined in an A4 print preview. Browser print/save PDF is a development draft, not a production exporter. Empty interpretations and unavailable facts are explicitly marked.

## Source contract

Active repo baseline b566ef342423e91dcbcb986d79a8810ef1ff5a08 (2026-12-21); docs/vedic-calculation-contract.md, PRs #327/#329/#336/#339. Existing astronomy.min.js SHA256 d1b3ab4b86aa409f78c0f0d95162a847496cba7e938eb6f4712cf9c1c45f4a2e.
Studio-native.js copies the existing strict conversion, engineChart, city catalog and Sade Sati function verbatim from their original sources because their containing production UI modules are not standalone. Run build-native.cjs --check against the current checkout; regenerate if changed, and rerun tests. No new ephemeris or Sade formula. Existing chart, dosha, compatibility, Dasha, strength and annual functions are called directly. The new evidence layer organizes those facts, not automatic predictions.

## Validation

From a full checkout:
- node preview-app/jyotish-studio/build-native.cjs --check
- node preview-app/jyotish-studio/studio-core.test.js
- node preview-app/jyotish-studio/studio-integration.test.cjs
- node --test tests/vedic-precision-v2.test.js (existing mandatory release gate)

The first three passed against locally retrieved, pinned engine source; the existing whole-repository suite and real browser responsive/print verification were not run in this isolated scratch checkout. No public deployment.

## Remaining release gates

- Owner authentication and backend authorization for expert content. noindex is NOT access control; do not publish customer data or paid library content here.
- Author and review interpretations, compound rules and conflicting indicators. Panchanga, Arudha, Avasthas, Jaimini extensions, inferred marriage windows, Chara/Yogini Dasha and actual future-event rules not implemented; headings are marked or display supporting evidence only. Neither bodily birth circumstances nor divorce, fertility, private intent or legal marriage type can be established as facts from a chart.
- Forecasts use period boundary snapshots and exact Dasha overlap, not full transit ingress/event scan. Varshaphala currently uses birth coordinates; require residence/location confirmation for production. Full year and selected month are separate; monthly topics require a selected month.
- Integrate owner notes with protected library and production PDF exporter, add a completeness/review gate, multilingual editorial translation and locale-aware layout, and verify privacy and real browser desktop/mobile plus PDF page breaks and font shaping before sale. User notes intentionally remain in session memory only.
