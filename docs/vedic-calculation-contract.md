# Aqeeq Vedic calculation contract — lahiri-mean-v2 (2026-12-21)

Scope: calculation infrastructure; not a guarantee about future life events. A report must not claim exact certainty about outcomes.

## One calculation source

- `assets/js/inline/page-06.js` supplies the Astronomy Engine geocentric calculation, Lahiri correction, civil-time conversion and mean node. `Astro.vedicSky` and `Astro.siderealLongitudeAt` are the supported precision entry points for new Vedic transit calculations. The strict entry points throw if the planetary library cannot calculate; no guessed longitude.
- Use apparent geocentric longitude, Lahiri with the existing nutation correction, mean Rahu and Ketu exactly 180° opposite. Do not mix true node or tropical positions in a sidereal report. Whole-sign houses for Vedic tools.
- Existing Vimshottari convention remains 365.25 days per year. Normalize Moon longitude and use half-open intervals, exact parent endpoints for the subperiod. Do not silently convert to a 360-day or different year convention.
- D1–D60 are not harmonic multiples with one universal formula. The published D5/D6/D8/D11 methods are explicit variants; D11 uses the Raman reverse count. Exact higher divisional lagna is especially sensitive to birth time. Validate the method as well as the astronomical longitude.
- Civil times use IANA timezone history. Reject nonexistent and duplicate wall-clock birth times unless the actual offset is explicitly supplied. Calendar day anchors may use compatible disambiguation; never silently resolve a birth-time fold with a guess.
- Sade Sati phase segments are separate half-open intervals; a retrograde exit is not active time even if within the broader cycle. Ingress roots are numerically bracketed, not assumed exact to the second against other ephemerides.
- Marriage: eight scores max 1/2/3/4/5/6/7/8. The chosen version uses the published symmetric Vashya and Yoni tables, five Vashya groups with 15° split in Sagittarius/Capricorn, the published Ritvi Graha Maitri scoring table, Maitreya's directional Gana rule (groom row), and raw Bhakoot/Nadi (do not auto-cancel unless an explicitly selected convention supports it). Manglik checks Lagna and Moon independently; distinguish own sign from exaltation. No exact marriage score with guessed birth time.
- Paid annual model: identical browser/server core, same Astronomy Engine code and Dasha functions generated from the source. Use direct longitude roots for transits, stations and conjunctions; coarse sampling only brackets events. The one-second numerical tolerance is not a guarantee of astronomical absolute accuracy. The server's prior interpolated ephemeris must not be used for exact contacts.
- Before adding a calculator/report, add a regression fixture, specify school and node convention, import the common functions, and run the regression suite. Never add a parallel hardcoded 24-degree ayanamsa.

## References for this revision

- Swiss Ephemeris (comparison baseline, not bundled): https://www.astro.com/swisseph/
- Maitreya / Saravali documented independent scoring variants: https://saravali.github.io/astrology/koota_gana.html ; https://saravali.github.io/astrology/koota_yoni.html ; https://saravali.github.io/astrology/koota_dina.html ; https://saravali.github.io/astrology/koota_rasi.html ; https://saravali.github.io/astrology/koota_nadi.html
- Ritvi published score convention (Vashya, Yoni, Graha Maitri, worked example): https://astroritvi.com/kundli-milan/ashtakoota/
- 16 classical varga worked example, Cancer 14°25': https://www.astrolguru.com/tools/divisional-charts-calculator
- Independent published varga rules: https://www.astronode.dev/guides/divisional-chart-calculation
- Swiss ephemeris commercial licensing: https://www.astro.com/swisseph/swephinfo_e.htm

## Release gate

Run `node --test tests/vedic-precision-v2.test.js` and existing tests. Verify the delivered browser bundles and generated standalones contain the same core; verify release of the server functions separately (a Git merge is not proof of a Supabase deployment). Test a real end-to-end non-production purchase/report before treating paid delivery as validated. Comparison of a worked 16-varga example and all supported division boundary invariants does not substitute for a separately generated multi-date external D1–D60 fixture set. Birth chart precision, event root numerical precision, and interpretive prediction uncertainty are different claims.

## Tamil 10 Porutham verification (2026-12-21)

- `tamil-strict-v1` is an explicitly chosen Tamil convention, not the North Indian points or a universal compatibility verdict. Inclusive bride-to-groom counts; all ten return `yes`/`no`. The reference order is visible in both UIs. The ten checks use the strict sign, lord and star tables described by [Navatara](https://navatara.in/learn/10-porutham-explained); no silently applied regional exceptions. Rajju and Vedha are displayed as review flags independently of the count. A failed flag is not a prediction about the relationship.
- Independent cross-check: [pyastro](https://pyastro.com/tools/porutham) and [AstroLogics](https://developers.astrologics.in/docs/south-indian-matching) confirm the common 15 Tamil Vedha pairs, inclusive Mahendra counting, and strict Rajju groups; document differences in Dina, Rasi, Gana and Vashya. We deliberately use Navatara's documented strict rules to avoid blending variants.
- Regression: Pushya bride/Ashwini groom yields seven matches with all ten individual outcomes identical to the published worked example; all 11,664 pada pairs match all ten published aggregate pass rates and the published distributions of total grades (35.2%, 38.2%, 26.7%). Includes tests for all 15 Tamil Vedha pairs, role reversal, Mahendra counting and priority flags. This is exact agreement with the selected benchmark convention, not a guarantee of future events or an independent per-pair external data export.

## Birth-time regression gate (2026-12-21)
- All new tools must pass civil dates through `Astro.localToUtcMs`; do not use JavaScript Date.UTC normalization to accept unchecked birth inputs. Manual UTC offset must be finite and within ±14 hours and applied only after validating the wall-clock date/time using UTC. For a repeated local time the actual historical offset must be entered, not the current city's offset.
- Independent Python zoneinfo audit against exact deployed core: 3,942 cases, 24 IANA zones, sampled dates from 1900 to 2100 and folds/gaps/deleted civil days, all passed using ICU 78.3/tz 2026e. 102 representative frozen fixtures are now in the mandatory precision tests. Future law changes and different timezone database versions can change future conversion; update fixtures deliberately if their reference data changes.
- For new Vedic calculators, reuse the existing sidereal/house/varga/dasha functions and strict planetary entry points; never create a second calculation implementation or show an exact result from an assumed birth time. Include a regression test in the release gate before shipping.

## Engine identity and fail-closed Vedic charts (2026-12-21)
- Calculation contract: `lahiri-mean-v2`. Pinned MIT Astronomy Engine bundle SHA-256: `d1b3ab4b86aa409f78c0f0d95162a847496cba7e938eb6f4712cf9c1c45f4a2e` (exact bytes, not an inferred semantic version). CI verifies the same library content on server and browser.
- Vedic chart conversion verifies the original unrounded classical longitudes and mean node against the strict ephemeris at the same birth instant, and marriage requires the same strict ephemeris before using its natal data. Missing/failed library or inconsistent natal input must stop Vedic calculation rather than silently show a legacy approximation. Formatting and rounding are only for presentation.
- Browser IANA history is supplied by its runtime; older operating system/browser datasets may differ. The pinned independent fixtures verify the corresponding behavior in CI, not that every visitor's timezone database is up to date. Display unknown time limitations; do not invent an Ascendant, exact marriage score or precise higher varga for an ambiguous input.
