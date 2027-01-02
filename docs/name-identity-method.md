# Aqeeq identity engine: calculation conventions

This module adds independent indicators without editing legacy calculation/reading files. They are traditional numerology calculations, not scientific measurements or predictions of an individual's character or outcomes. It never ranks suggested names as lucky, unlucky, healthy or guaranteed to succeed.

## Existing results preserved

- `name_engine.js`, `assets/js/aqeeq-lifepath-core.js`, `pinnacles_challenges.js` remain the authoritative existing implementations. Their values are passed through. Original Arabic spelling retains the earlier cyclic 1–9 table, which is **not** traditional Arabic Abjad.
- Life Path uses Aqeeq's previously locked sum of Gregorian date digits, keeping 11/22/33 during reduction. Existing Pinnacles and Challenges retain their period convention and their texts. Karmic debts keep existing exact compound detection (13, 14, 16, 19); missing name values are separately listed as Karmic Lessons, never called debts.
- Latin name core fields use Aqeeq's preserved single-total reduction; the Pythagorean A–Z mapping is the modern repeating 1–9 mapping. The alternate Decoz per-name group reduction is available separately in `latin.referenceGrouped` as an audit field, not a replacement.

## Date-derived additions

- Attitude = day + month, to a single root, no masters for this field.
- Period Cycles = separately reduced birth month, day, year preserving 11/22/33. The first cycle lasts exactly 36 minus the Life Path root **elapsed years** (ages start inclusive, end exclusive); second lasts 27 years; third remaining life. This is distinct from Aqeeq's four existing Pinnacles (which use their own existing inclusive age labels). No change to Pinnacle or Challenge results.
- Birthday retains its original day in addition to reduced value and raw total.
- Birth-grid counts are Gregorian numerical date digits; leading formatting zeros and all actual zeros excluded from all cells and axes. The number of omitted zeros is diagnostic only. Chinese Lo Shu magic square [4,9,2;3,5,7;8,1,6] is offered for its geometry. A separately labeled David Phillips birth-grid [3,6,9;2,5,8;1,4,7] contains mental, emotional and practical rows. Each has its own eight straight geometric axes; all 3 represented = full, none = empty, otherwise partial. No cross-tradition borrowing of arrow meanings or additional computed numbers.
- Personal cycles mirror Aqeeq's existing `AqeqNameReadings` method precisely: personal year sums birth day and month plus target year digits and reduces to 1–9. Personal month uses that year value plus calendar month, personal day uses the personal month value plus calendar day; both retain 11 and 22 (not 33). They are separate from birthday-based Essence.

## Name-derived additions

- Hidden Passion = all tied most frequent values in the exact submitted spelling. Karmic Lessons = all unrepresented values 1–9. Subconscious Self = number represented. Balance = initial values of each space-separated written name word, reduced without masters.
- Latin spelling is written or edited by the visitor. No automatic transliteration; normalized A–Z accents, whitespace, apostrophes and hyphens are accounted for. All written A/E/I/O/U count as vowels. W is consonant in the selected convention. Y defaults to consonant consistent with legacy; explicitly supplied zero-based normalized-letter indices for Y pronounced as a vowel are possible. No letters in a group = unavailable, not zero. The existing Arabic no-written-vowels fallback remains only in the legacy output, not a newly invented Latin or Abjad category.
- Eastern Abjad/Jummal is a separate additive 28-letter raw total from 1 to 1000. Eastern standard used in Egypt and much of the eastern Islamic world; western variant differs in several values and is not substituted. Normalization convention: أ/إ/آ/ٱ→ا; ى/ئ→ي; ؤ→و; ة→ه; standalone hamza has no value and is disclosed as ignored; diacritics and tatweel omitted. No vowels or Latin correspondences assigned by Abjad, no reduction into Pythagorean categories.
- Bridge = absolute difference of the two displayed Aqeeq single roots; a real zero bridge is allowed. Life Path–Expression and Soul Urge–Personality use the original Latin birth profile. Master root 11→2, 22→4, 33→6. Values, raw totals, reduction steps and compound totals are explicitly retained.
- Original Maturity = Life Path + original legacy birth-name Expression. Separate Latin Birth, current and alias maturity comparisons are hypothetical derived contrasts; they do not overwrite the original.
- Transits: physical from first name, mental middle name, spiritual last name. Multiple supplied middle words concatenate; explicit first/middle/last parts allow compound names. Default space grouping is disclosed, not hidden. In two-part names the last name is used on both mental/spiritual planes as specified in the Decoz method; all three current values contribute to the sum. A single word cannot supply full birth-name Essence. Each letter lasts its value in completed years; first begins at age zero and the letter sequence repeats after its total duration. Essence = three active letter values; raw total, root and master display preserved. Birthday boundaries are inclusive start/exclusive end; February 29 anniversaries use Feb 28 in non-leap years, a stated implementation convention. Calendar-year view lists the distinct birthday periods intersecting that year. Unknown date/Latin name yields unavailable; future birth date has no current age.
- Alias/current/candidate comparisons derive from exact submitted spellings; birth name never replaced. Comparisons consist of actual same-root flags, differences, name frequency changes, and Abjad totals when both Arabic. No compatibility percentage, ranking, unsupported outcome or name recommendation promise. Purpose is context metadata.

## Primary/traditional method references

- Hans Decoz's own calculation guide: https://www.worldnumerology.com/do-your-own-reading/
- Decoz's Attitude number (explicit no master for this number): https://www.worldnumerology.com/numerology-attitude-number/
- Decoz's transit-duration examples incl. Thomas Cruise Mapother: https://www.worldnumerology.com/numerology-articles/numerology-transits.html
- Decoz's Essence cycle, birthday-to-birthday: https://www.worldnumerology.com/numerology-articles/essence-cycles.html
- Decoz's Bridge method: https://www.worldnumerology.com/numerology-bridge-numbers/
- David Phillips, *The Complete Book of Numerology* (birth chart and arrows chapters, author's text): https://books.google.com/books?id=xogGqJzowKYC and authorized extract https://www.everand.com/book/770608260/The-Complete-Book-of-Numerology-Discovering-the-Inner-Self
- Mathematical Association of America historical description of Lo Shu geometry: https://old.maa.org/press/periodicals/convergence/the-magic-squares-of-manuel-moschopoulos-magic-squares-before-moschopoulos
- Historical Arabic manuscript terminology and eastern/western table: https://www.nlm.nih.gov/hmd/arabic/glossary.html#Abjad ; https://www.iranicaonline.org/articles/abjad/

## Integration

Load original name engine, life path core and Pinnacles/Challenges first, then `assets/js/aqeeq-identity-engine.js`. Browser global `AqeeqIdentityEngine`; CommonJS also exports it.

- `birthProfile(dateISO, asOfISO)`
- `nameProfile({name,latinName,yVowels,nameParts})`; `nameParts` optional object first, middle, last must concatenate to all letters of the submitted Latin spelling.
- `analyze({birthDate,birthName,latinBirthName,currentName,latinCurrentName,aliasName,latinAliasName,asOf,purpose,yVowels,birthNameParts,currentYVowels,aliasYVowels,currentNameParts,aliasNameParts})`.
- `compare({...analyzeOptions,candidates:[{name,latinName,yVowels,nameParts}]})`
- Return indicators with `rawTotal,value,root,isMaster` or null when unavailable, frequency arrays and counts, `flags`, purpose and convention metadata; no browser storage or network. Optional name or DOB allows partial result. Use explicit as-of date in reproducible tests.

## Additional Pythagorean fields (January 2027)

- Cornerstone / Capstone are first and last letters of the first birth-name component; First Vowel is its first pronounced vowel as encoded by the explicit Y policy. Family Name is just a final-component subtotal, not a claim of inheritance.
- Rational Thought follows the calculation guide’s explicitly single-root convention: sum the first-name letter values with actual day of birth, then reduce without master numbers. The separate article discusses master cases; these are not silently mixed into this convention.
- Planes of Expression uses the four rows in Hans Decoz’s published letter chart: physical E,W,D,M; mental A,H,J,N,P,G,L; emotional I,O,R,Z,B,S,T,X; intuitive K,F,Q,U,Y,C,V. Count actual letters and reduce their sums; an empty plane remains 0, not a personality deficit. The four raw sums recover exactly the Expression total.
- Core comparison preserves existing master roots and actual bridge differences; no invented compatibility scores. Raw compound sums are shown. The conventional master set remains 11/22/33. No unsupported number of luck, color, or other school’s invented formula.
- Source: https://www.worldnumerology.com/numerology-articles/planes-of-expression.html (chart https://www.worldnumerology.com/assets/img/planes-of-expression-chart.png), https://www.worldnumerology.com/numerology-articles/numerology-special-letters.html and https://www.worldnumerology.com/do-your-own-reading/.
- The 10 existing extended reading topics display as clearly titled subsections within 14 native accordion families: one comprehensive Life Path, one name profile and Maturity, four independent date families (birthday/attitude; personal timing; three Period Cycles; birth grid and cross-source frequency), four Pinnacles, four Challenges. The seven name/timing topics keep the original narrative, and the three date topics each have their own parent. All prior readings remain available and lazily load on opening the parent. Name-numerology’s native independently triggered accordions remain unchanged.
