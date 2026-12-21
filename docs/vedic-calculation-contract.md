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
