# Aqeeq Jyotish Studio · عقيق جيوتيش

Isolated, noindex development workspace in the active aqeeq.astro repository. No existing production route, calculation source, deployment config, login, payment, or SEO files changed.

## What works

- 3 tabs: individual (16 chapters, 172 topics), pair (7 chapters, 32 topics), personal forecasts (4 chapters, 32 topics). All 153 original topic IDs retained; 83 additive topic templates.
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

## Expert editorial contract — Aqeeq Astro
Preserve all existing tools, titles, topic IDs, report presets, chart engine, public routes and visual identity. Expand the depth inside existing chapters before adding more headings. Goal: a private, sale-ready expert workspace, not more public calculators.
- Individual natal reading includes a lifespan atlas from birth (Maha, Antar and Pratyantar), contextual past reflection and future windows; the independent forecasts tool magnifies a chosen calendar range. Explain the kind of potential opportunity or pressure, including income source, knowledge, career visibility, partnerships, social network, home, education, travel, family resources and inheritance.
- Cover modern career paths (digital media, content creation, entrepreneurship, employment, freelance and partnerships), education and interrupted study, childhood, family patterns, beliefs and changes of worldview, intimacy between adults, relationship privacy and nontraditional commitments, coping/escapism and habits. Address difficult subjects directly, but use questions and alternatives, never infer a person's actual religion, sexual conduct, addiction, legal relationship status, medical history, traumatic incident or third-party misconduct from a chart. Do not put these sensitive topics into a client's report without expert review and appropriate consent.
- Interpretations should connect natal house, lord, occupants, relevant divisions, strength and supporting/opposing indicators; date windows should connect actual Dasha intervals and actual transit calculations. Distinguish precise astronomical arithmetic from interpretive hypotheses: no promise of 100% event prediction or guarantee of marriage, profit, loss, inheritance, or divorce. Do not present retrograde as a verified cause of specific failures.
- Optional spiritual practices (reflection, journaling, meditation, service, routines) may accompany practical countermeasures, but must not promise to remove bad luck, change fate, cure addiction or replace professional care. No paid remedies or risky practices required.
- Preserve the central source for all reports; use the customer's confirmed facts and the expert's editable observations, not invented biography. Require privacy/authentication, review and verified PDF before public release.
- Priority (owner update): finalize all three layouts, nested chapter/topic accordions, editable slots, report presets and coverage inventory first; complete missing calculation adapters, private client workspace and verified report output next. Write the actual interpretation library last. Do not add independent schools until the current office is ready.

### Life atlas — first increment
The existing individual chapter now browses major periods, subperiods within a selected major period, and precise subperiods within a selected subperiod. Original engine parent intervals are used without shortening subdivisions; display clips pre-birth portions only. Details include actual D1 positions, whole-sign house ownership (no sign rulership assigned to nodes), dignity, retrograde flag and associated life domains of the period lords. These are traceable interpretive prompts, not a compound event forecast. The scope selected in each accordion also determines its evidence in the report draft, and notes are scoped to that selection. The existing cycle ends at the engine's first nine-major-period horizon, not a prediction of lifespan. Automated tests exercise all available subdivision boundaries and two distinct charts. Browser, typography, print and independent calculation parity remain unverified for this increment.


## Structure-first milestone
- 27 chapters, 236 durable topic IDs, 40 selectable chapter/composite/full report presets. The existing three tabs, titles, color palette, original 153 topics and map count remain intact.
- Every topic has its own lazy editor: primary reading, supporting/opposing evidence, examples, practical guidance, expert notes and a timing slot where appropriate. The same field IDs render in the report draft. A selected chapter or topic can be previewed without any birth data (explicit draft, no fictional results). Calculated evidence can be included or excluded. New topics declare evidence routes; missing or sensitive calculations remain visibly unavailable rather than fabricated.
- `studio-reading-template.json` is the empty editorial inventory keyed by topic ID and field ID. It contains no client data and no interpretation. The workspace supports an explicit local `resolveReading` hook for future authorized, case-specific compilation; session edits override that hook and appear in the same report slot. Do not put paid texts or client data in this public preview. The next production step is owner authorization and private library integration.
- Relationship type selector and expanded Friendship / Family / Professional templates. The selector describes the intended report context; it does not claim that the chart proves someone's relationship history.
- Daily, tomorrow, weekly, monthly, quarter, half-year, yearly and explicit custom/multi-year date scopes (up to 10 years) use the existing local-time conversion and strict sidereal boundary positions with clipped Dasha intervals. Full transit event scans, season/annual-location confirmation and compound timing rules remain pending; the range chapter makes the evidence limits explicit.
- `node studio-core.test.js` validates the topic and field inventory and all report presets; existing integration tests now exercise the original and additive evidence and calendar range boundaries. `studio-browser.test.cjs` covers mobile/desktop interactions and report preview when a working Chromium executable and local server are available. This environment has a Chromium wrapper but no executable binary; the browser test could not launch. No production publication, print quality, authentication or private storage is claimed complete.

## Chapter chart and report mapping
All 27 chapters now have explicit relevant natal chart references, lazily accessible in a nested "خرائط الفصل" accordion. The report uses the same chart mapping and selected north/south diagram convention, with its own include-charts toggle. In pair mode the respective charts of both clients are separate. The 22-chart technical chapter only includes the full atlas when that topic is selected; blocked sensitive chart divisions show their existing precision warning instead of fabricated diagrams. Forecast chapters show natal references explicitly, not false transit/annual diagrams. The real engine integration verifies north/south SVGs for the core chapter maps. Private demo hosting is a separate copy; do not treat it as the production publication or completed PDF QA.
