# Human Design — calculation engine (unpublished draft)

This is a standalone calculation module, not a live Aqeeq page. It implements chart mechanics as specified in the Human Design tradition; the interpretation is a reflection framework, not a scientific diagnosis or measurement of personality. The astronomical positions are computed, while the meanings belong to the tradition.

## What is implemented

- Two sets of 13 activations (birth/Personality and prenatal/Design): Sun, Earth, Moon, lunar nodes, Mercury, Venus, Mars, Jupiter, Saturn, Uranus, Neptune and Pluto.
- Design time is found by a bracketed search for the Sun's **88°** prior tropical longitude, independent of calendar-day spacing.
- 64 gates × six lines, with the same wheel order as the existing Gene Keys engine (gate 41 begins at 302° tropical / 2° Aquarius). Each gate is 5.625°; each line 0.9375°.
- Earth opposite Sun and ascending/descending lunar nodes opposite one another. Default true/osculating node computed from the geocentric lunar position and velocity, as already used in Aqeeq's Western engine. Optional mean-node polynomial for comparison, clearly labeled.
- Nine centers with all 64 gates mapped uniquely. The authentic 36 numbered channel pairs determine whether centers are defined. Hanging gate vs defined channel vs completely open center are distinguished.
- Generator / Manifesting Generator / Projector / Manifestor / Reflector from the defined Sacral and graph connectivity between the Throat and any of the four motors. Manifesting Generator is a generator subtype. Both generator forms use the original school strategy, waiting and responding.
- Authority hierarchy: emotional, sacral, splenic, ego-manifested, ego-projected, self-projected, mental/no direct inner authority, lunar/no direct inner authority.
- Profile as birth-Sun line / design-Sun line (12 valid combinations), single/split/triple/quadruple definition and exact clusters, incarnation-cross four-gate tuple and angle (right-angle, juxtaposition, left-angle). No unverified cross-name catalogue.

## API / future UI integration

Load `astronomy.min.js` before `assets/js/human-design-engine.js`. Browser global `AqeeqHumanDesign`; Node CommonJS export. The module has no DOM coupling, third-party network calls, dependencies beyond the repository's astronomical library, or data persistence.

```js
// Reuse the existing historical time-zone conversion from the site's astro-engine.js.
const birthMs = Astro.localToUtcMs(1991, 5, 14, 7, 40, 'America/Denver', 'reject');
const chart = AqeeqHumanDesign.compute(birthMs, {nodeMode:'true'});
console.log(chart.profile, chart.type, chart.authority); // 5/1 generator emotional
```

Use the existing strict place picker and IANA zone for historical local clock conversion. Location is needed for civil time, not an ascendant or houses. Do not silently choose noon when birth time is missing. A date/time without a known zone is incomplete. The existing resolver rejects nonexistent and ambiguous DST times; for an ambiguous time, require the actual offset or user clarification.

The output contains:

- `birthMs`, `designMs`, `nodeMode`, `version`, `zodiac`, and the astronomical reference frame.
- `personality` and `design`: 13 ordered entries each with `body`, `gate`, `line`, `lon`, `center`, `side`, and distance to line/gate boundaries in degrees.
- `profile`, `profileLines`, `incarnationCross` (numbers and angle), `type`, `strategy`, `authority`, `hasInnerAuthority`, `signature`, `notSelf`, `definition` and `definitionGroups`.
- `centers` (all 9), `gates` (all 64, with design/personality/both/none sources), `channels` (all 36, with per-end source and complete-definition flag), and convenient lists.
- `boundaryActivations` for angular distances less than 0.02° from a line boundary. This is a geometry flag, **not** a measured error bar or guarantee about unknown birth time.

The visual UI should draw a custom vector layout of the factual topology, clearly identifying both provenance colors and definition states. For accessible mobile use, all gates/channels should also exist in semantic inline details. The chart download can use the existing watermark/export approach. Keep calculations independent from text and visual layout; do not recolor a center simply because one of its gates is activated. Complete white (undefined) and completely open (no active gates) are separate conditions.

Suggested original Arabic sections: profile + type/strategy/authority summary, actual planetary activations on both sides, centers, full/half channels, all activated gates and line numbers, and cross tuple. Explain the system's claims as interpretive rather than established health, genetics or behavioral science. Avoid borrowing commercial interpretations, proprietary graphics or logos.

## Verification

Run: `node tests/human-design-engine.test.cjs`.

The unit suite covers 384 line midpoints and exact lower boundaries, all 36 isolated connections, graph type/authority rules (including split motor-to-throat connectivity), four definition-group counts, true/mean node difference, six public example charts (156 independent gate.line values), 240 instants across 1900–2100, 12 profiles, 5 type labels, Earth/node opposition and invalid input rejection. Public numeric chart outputs are fixtures, not copied interpretations. The independent examples match the gate/line pairs; design timestamps typically differ by seconds due to ephemeris conventions, so fixtures allow a 1–2 minute difference, not arbitrary rounding. No claim is made of perfect boundary agreement with every commercial software configuration.

One older NewSunWare 1982 report labels the chart "Splenic Awareness Generated" although the Sacral is defined and Solar Plexus undefined. Its gate/line data is a valid reference; its authority label is not used as the modern traditional hierarchy reference, which explicitly places Sacral above Spleen. One official Maia Mechanics example labels Reflector authority "None"; we output `authority:'lunar'` and `hasInnerAuthority:false`, retaining the distinction.

## Sources

Primary definitions / original school:
- https://jovianarchive.com/pages/human-design-dictionary — 88° calculation, types, profile and definition.
- https://jovianarchive.com/blogs/human-design-basics/debunking-5-common-myths-about-generators-and-the-sacral-center — generator strategy and MG subtype.
- https://jovianarchive.com/pages/what-is-inner-authority-in-human-design — authority precedence.
- https://jovianarchive.com/pages/ego-manifested-authority-in-human-design-the-will-that-speaks — Heart-to-Throat direct or indirect connection.
- https://jovianarchive.com/pages/channels-in-human-design-the-life-force — full channels, definition.
- https://jovianarchive.com/pages/understanding-definition-in-human-design — connected components.
- https://jovianarchive.com/products/angles-and-profiles — profile angles.
- https://www.ihdschool.com/get-your-chart — need reliable birth time and historical timezone; the physical city coordinates are not used.
- https://bornblueprint.com/human-design-channels and https://bornblueprint.com/human-design-gates — independent numerical topology cross-check, not copied texts.

Fixture sources are linked inline in the test file: Maia Mechanics (Jovian Archive software), Born Blueprint's fictional example, NewSunWare published numerical output, and Zen Human Design published output. The true node was specifically chosen because it agrees with the Maia chart's node lines in cases where the mean node does not.

## Unpublished visual preview

An original Aqeeq-style vector draft is available in `docs/previews/human-design-preview.svg` and `docs/previews/human-design-preview.html`, computed from the fictional Jordan fixture (1991-05-14 13:40 UTC). The HTML uses a responsive graph-only viewport below 690 px and stacks the activation tables below it, preserving the nine centers and 64 gate labels. Wide layout includes the two 13-activation panels. `assets/js/human-design-svg.js` exposes `render(chart,{demo:true,idPrefix:'unique'})`, with `graphOnly:true` for a central graph crop; its topology comes from `chart.channels`, not the drawing. A striped red/dark fill denotes both sides of an activated gate/channel half. `node tests/human-design-svg.test.cjs` checks all 36 routes/endpoints, geometric half splitting, 64 unique gate labels, 9 centers, 26 correct activation entries and source colors. Wide and mobile graph-only SVG raster previews were inspected; full native page interaction and the responsive HTML browser layout still require integration testing.

## Advanced layers (v2)
Each line is partitioned into six Colors, each Color into six Tones, each Tone into five Bases (69,120 base bins, each 18.75 arcseconds). Numeric Color, Tone and Base are now returned with each activation. Test all 69,120 bin midpoints and 26 published Maia Mechanics five-part activation values, all exact from the reference positions. From the actual 1983-05-07 16:00 UTC timestamp the engine agrees on all 26 through Tone; 24 of 26 match Base, only Neptune differs (roughly 11 arcseconds ephemeris discrepancy). Accordingly Base is labelled approximate throughout, not silently presented as exact. Color/Tone within 15 arcseconds of a boundary are flagged as a geometric sensitivity heuristic, not a proven accuracy bound.

Four Variable arrows derive from Design Sun/Earth (Determination), Design Nodes (Environment), Personality Sun/Earth (Motivation) and Personality Nodes (Perspective). Tones 1–3 orient left, 4–6 right; Color identifies a traditional family. The cited Maia report verifies PRR DRR and all four Color/Tone pairs. This is not a nutritional prescription and does not prescribe food, medicine, or diagnosis. The 36 channels are assigned uniquely to seven families within three traditional groups; Integration is grouped with the Individual circuit. The 192 cross names are not imported or inferred; the actual four-gate tuple and profile angle are displayed.

Additional primary sources:
- https://jovianarchive.com/blogs/deeper-mechanics-system-theory/an-introduction-to-hexagram-line-substructure-color
- https://jovianarchive.com/pages/the-basics-of-substructure-in-human-design
- https://jovianarchive.com/pages/human-design-dictionary
- https://jovianarchive.com/blogs/deeper-mechanics-system-theory/variable-the-blueprint-of-brain-body-and-mind
- https://jovianarchive.com/blogs/deeper-mechanics-system-theory/leftness-rightness-and-variable-in-human-design
- https://jovianarchive.com/pages/finding-your-place-understanding-environment-in-human-design
- https://jovianarchive.com/pages/seeing-through-your-unique-perspective-understanding-view-in-human-design
- https://jovianarchive.com/pages/the-gift-of-awareness-understanding-motivation-in-human-design
- https://jovianarchive.com/pages/nourishing-your-body-through-dietary-regimen-the-foundation-of-alignment (conventional family names only)
- https://jovianarchive.com/pages/what-is-circuitry-in-human-design
- https://jovianarchive.com/blogs/chart-interpretations-components/keynoting-stephen-kings-design-part-2 (distinguishes 10–34 Centering and 20–57 Knowing from four Integration channels)
- https://hd.uwyn.com/learn/channels (independent complete circuit classification comparison).

## Native calculator on isolated branch
/human-design/ uses the existing public site shell and footer, validated same-origin AqBirthAtlas search, and Astro.localToUtcMs(...,'reject') historical timezone conversion. It requires a selected city and an exact known time for adult charts from 1900 onward, rejects ambiguous/nonexistent times, and never substitutes noon. Birth inputs remain in browser memory; no external reading API, account requirement or persistence. The page presents all 9 centers, 64 gates, 36 channels, 26 activations, the type/strategy/authority/profile/definition/signature, seven circuit families, numeric incarnation cross and four variables. Clicking on chart geometry opens corresponding accordion; detailed interpretation copy is intentionally deferred on user request. Download is a client-generated 2160×2630 PNG with chart and brand watermark. No shared directory/menu/nav/sitemap changed; coordinate with maintainer before those changes.

Run:
- node tests/human-design-engine.test.cjs (16 groups, all pass locally)
- node tests/human-design-svg.test.cjs
- node tests/human-design-browser.test.cjs (Playwright Chromium installed; PR workflow verifies actual native UI, not just unit tests).

The local environment was missing Chromium, so runtime browser verification is required in PR CI before publication. The broad interpretation library, named cross catalogue, advanced exact subtypes, composites, transits, timing products, richer expert mode and PDF reports are not included. The astronomical calculation is distinct from the traditional interpretation system.
