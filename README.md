# Comhar na nOileán website (draft)

A fast, bilingual website for GitHub Pages. No WordPress, database or plugins.

## See it online
1. In this repository, go to **Settings**, then **Pages**.
2. Under "Build and deployment", choose **Deploy from a branch**, then `main` and `/docs`, and press **Save**.
3. After a minute or two the site is at `https://aoc238.github.io/comhar/`.

That address is public. Search engines are asked to ignore the site while it is a draft.

## Change something
| To change | Edit |
|---|---|
| A LEADER call | `content/calls.json` |
| News on the homepage | `content/news.json` |
| Reports | `content/reports.json` |
| Islands, population, ferries, websites | `content/islands.json` |
| Inside pages, staff, Board | `content/pages.mjs` |
| Homepage and LEADER page wording | the `ga` and `en` sections of `build.mjs` |

Then run `node build.mjs` (Node 18 or later, nothing to install). It rebuilds `docs/`, which is what visitors see. Don't edit `docs/` by hand.

LEADER calls open and close by themselves on the dates in `calls.json`. To see another day, add `?date=2026-04-02` to the address.

## Old content
- Text from every page and post of the old site is saved in `backup/oileain-ie-content.json`. Old news and finished programmes are built from it.
- `backup/content-plan.csv` shows where each old page went.
- Every old page address redirects to its new page once the domain points here.

## Before launch
- **Copy the documents.** PDFs and Word files still sit on the current oileain.ie. Copy the old site's `wp-content/uploads` folder into `static/wp-content/uploads` and rebuild. Every document link then keeps working. If the domain is switched first, those links break.
- Have a fluent speaker check the Irish: `Irish-to-check.md`.
- Confirm the island positions on the map, which are approximate.
- Replace or add photos. The homepage photo of Inis Oírr came from the old site and is only 960 pixels wide. Put a new one at `src/assets/inis-oirr.webp`.
- Set `DRAFT=false` in `build.mjs`, rebuild, then set the domain in Settings, Pages.

## Credits
Fonts: Alegreya and Alegreya Sans (SIL Open Font License). Coastline: Natural Earth (public domain).
