# Aqeeq Astro i18n (English layer)

Branch: `i18n-wip`. Nothing here is on `main` and nothing is published.

Arabic is the source of truth and the default. This layer adds English on top of
the existing pages without editing any Arabic text, any library text, or any
article.

## What's in this folder

| File | What it is |
| --- | --- |
| `en.json` | The English dictionary. Keys are the exact Arabic strings as they appear in the page; values are the English. 1,757 entries. |
| `i18n.js` | Runtime. Detects the language, sets `lang`/`dir`, translates the page, and keeps translating content added later by scripts. |
| `inventory.json` | Full audit of the visible Arabic UI text: 68 pages, 3,271 strings, 1,884 unique, with per-page counts by category and translation status. |
| `inventory.md` | The same audit as a readable summary. |

## How the language is chosen

1. `?lang=en` or `?lang=ar` in the URL, remembered in `localStorage`.
2. A saved choice from a previous visit.
3. The phone or browser language (`en*` -> English, `ar*` -> Arabic).
4. The country guessed from the device time zone, for English-speaking
   countries only.

Anything else stays Arabic. If the dictionary fails to load, the page stays
Arabic rather than showing a half-translated page.

## How translation works

The runtime walks the page's text nodes and a few attributes (`placeholder`,
`aria-label`, `title`, `alt`, `value`) and swaps a node only when its whole
normalized text matches a key in `en.json`. A string that isn't in the
dictionary is left in Arabic, never blanked. A `MutationObserver` repeats the
same pass for anything scripts add later.

Skipped on purpose (these are content, not UI): `#featured-content`,
`#featured-reader`, `.fc-page`, `#library`, `.lib-text`, and anything marked
`data-no-i18n`.

## Adding a string

1. Find the Arabic exactly as it renders.
2. Add it to `en.json` under `strings`.
3. Reload with `?lang=en`.

To regenerate the audit after content changes, run the extractor from the repo
root:

```
python3 tools/i18n/extract.py > i18n/inventory.json
```

## Preview

Any page with `?lang=en` shows the English layer:

- `https://aqeeqastro.com/?lang=en`
- `https://aqeeqastro.com/vedic-chart/?lang=en`
- `https://aqeeqastro.com/saju/?lang=en`

Add `?lang=ar` to go back to Arabic. The choice sticks for that device.

## Status

- Static pages: 68 of 68 fully covered, every Arabic text node on the page has
  an English match (3,271 strings, 1,884 unique).
- Not covered yet: text that scripts generate at runtime (form validation
  messages, result screens, chart-reading panels, the account and payment
  states built in JS). That's roughly 25,000 Arabic string literals across 188
  JS files, most of them data (city names, text libraries), with the real UI
  strings in a much smaller set. It needs its own pass, file by file.
- Layout: English sets `dir="ltr"`. The pages were built RTL-first, so spacing,
  icons and a few aligned blocks will need a visual pass before this ships.
  Nothing about the layout has been verified yet.
