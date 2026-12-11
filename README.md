# NYC’s Most In-Demand Middle Schools

A static site: every NYC public middle school with 25+ general-education 6th-grade seats (451 schools), ranked
by applications per seat in DOE's Sept. 2025 entry round, with a map, seven charts and tables, and a card per
school (demand, seats vs. 6th graders, test scores, DOE ratings, SHSAT offers, demographics, and the newer
Sept. 2026 round from MySchools).

Created by Liena Zagare. Live at https://lienaz.github.io/nyc-middle-school-demand/

All figures come from NYC Public Schools (DOE) files; sources and method are on the About page. Every figure
was checked by script against the source files before publishing. Built with the help of AI tools (Anthropic's
Claude). Mistakes are still possible.

## Files
- `index.html` look up a school, `map.html` map, `charts.html` charts, `about.html` sources and notes
- `data/` prebuilt data (schools.js, head.js, charts.js, geo.js); no live queries from readers' browsers
- `common.js`, `cards.js` (chart-card layout), `site.css`, `fonts/` (bundled, no Google calls), `brand/share.png` (link-preview image; no logos or favicons)

## Updating
The working folder (not published) is `admissions-lottery/demand-site/`: `build/build_from_raw.py` writes `site/data/` from the DOE files in `sources/raw/`,
`build/audit.py` checks every figure, `build/make_publish.py --url https://lienaz.github.io/nyc-middle-school-demand/` rebuilds this folder. Then commit
and push in GitHub Desktop.
