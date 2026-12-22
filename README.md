# Waystone & Tablet Presets

**Live site:** https://coreyoneill97.github.io/poe2-trade-presets/

One-click trade-search presets for **Path of Exile 2, patch 1.0 (Conquerors of Wraeclast)**. Pick a league, pick a preset, and the official trade site opens in a new tab with every filter already applied.

Static HTML, CSS and vanilla JavaScript. No build step, no dependencies, no backend, no accounts, no tracking.

![Waystone & Tablet Presets — Waystone tab](preview.png)

## Run it locally

- Double-click `index.html`, or
- serve the folder: `python -m http.server 8080` and open `http://localhost:8080`.

## Share it

Upload this folder to any static host. There is nothing to configure.

- **Netlify Drop / Cloudflare Pages:** drag the folder into the dashboard.
- **GitHub Pages:** push the folder to a repository, then open *Settings → Pages → Deploy from a branch* and pick the branch root.
- **Any web server / object storage:** copy the folder as-is (the runtime site is just the four HTML/CSS/JS files; `README.md` and `preview.png` are optional).

## What is in the site

- **League picker** — Conquerors of Wraeclast, HC Conquerors of Wraeclast, Standard and Hardcore. Changing it rebuilds every link; the choice is remembered in `localStorage`.
- **Waystone tab (3 presets)** — six-mod (zero-revive) Tier 15 Waystones at three budgets: **≤ 15 ex**, **5–10 chaos** and **20+ chaos**.
- **Tablets tab (24 presets)** — every base Precursor Tablet in three price bands: **Super cheap**, **Regular** and **Pumped & juiced**. Cheap tiers accept magic or rare tablets; the other two require rare.
- **27 links total.** Every link opens the official [trade site](https://www.pathofexile.com/trade2), sorted cheapest first.

### Waystone presets

All three require **Tier 15, Rare, 0 revives** (at least six modifiers) and use the trade site's **Endgame Filters** (`map_filters`), which aggregate the Waystone's own modifiers.

| Tier | Price filter | Waystone Drop Chance | Item Rarity | Pack Size |
| --- | --- | --- | --- | --- |
| Super cheap · Atlas starter | ≤ 15 ex | 90%+ | 40%+ | 18%+ |
| Regular · Stronger rolls | 5–10 chaos | 100%+ | 45%+ | 20%+ |
| Pumped & juiced · High-roll chase | 20+ chaos | 130%+ | 50%+ | 22%+ |

The first filter is Exalted-Orb-equivalent; the chaos tiers are priced in Chaos Orbs via the trade site's currency-specific price filter.

All three tiers also exclude these map modifiers through a `not` stat group:

- `-(3–10)% maximum Player Resistances`
- `(20–40)% less Recovery Rate of Life and Energy Shield`
- `Players and their Minions deal no damage for 3 out of every 10 seconds`

### Tablet presets

Each card lists the exact stats it requires. The tiers escalate in both roll thresholds and price:

| Tablet | Signature mods the presets look for |
| --- | --- |
| Abyss | Abyss Pits twice as likely to have rewards; extra Abysses; Item Rarity; Monster Effectiveness |
| Breach | Hiveblood quantity; Breach Pack Size; Item Rarity; Monster Effectiveness |
| Delirium | Delirium Pack Size; Monster Rarity; Rare Monsters; Item Rarity |
| Expedition | Logbook quantity; Verisium Runic modifier chance; Item Rarity; Monster Effectiveness |
| Irradiated | Item Rarity; Monster Effectiveness; an additional random modifier (juiced) |
| Overseer | Boss item rarity / quantity; Item Rarity; Monster Effectiveness |
| Ritual | Omen chance; extra favour rerolls (juiced); Item Rarity |
| Temple | Extra crystal chance; extra Vaal packs; Vaal Beacon Pack Size; Item Rarity; Monster Effectiveness |

Price bands use the trade site's **Exalted Orb Equivalent** filter (the `option` key is omitted), so Exalted and Divine listings compete in the same range. At review time 1 Divine was about 298 Exalted.

<!-- BANDS:START -->
Default bands are **Super cheap** ≤ 20 ex, **Regular** 20–240 ex and **Pumped & juiced** 300+ ex (≈ 1+ div). Two tablets override the lower bands because even base tablets of that type cost more:

- **Delirium:** Super cheap ≤ 180 ex, Regular 240–600 ex, Pumped & juiced 300+ ex.
- **Ritual:** Super cheap ≤ 40 ex, Regular 20–600 ex, Pumped & juiced 300+ ex.

All of these use the trade site's Exalted-Orb-equivalent filter. At review time 1 Divine was about 298 Exalted, so the 300+ ex band works out to roughly 1+ div; rebase the numbers if that ratio moves far.
<!-- BANDS:END -->

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Page shell, hero, tabs and footer. |
| `styles.css` | Dark grey theme (near-black surfaces, silver text), Arial typography, chunky mechanic icon tiles, grey hover glow on tier buttons, responsive down to 320 px. |
| `presets.js` | Leagues, price bands, stat IDs, every preset query (3 waystone tiers + 24 tablet tiers) and `tradeUrl()`. |
| `app.js` | Renders the cards, chunky inline SVG icons for the Waystone and 8 mechanics, builds links for the selected league, handles tabs/league/toast. |

## Tuning and maintenance

Everything you would normally edit lives in `presets.js`.

- **New league:** update `LEAGUES` and `DEFAULT_LEAGUE`. The URL path is `https://www.pathofexile.com/trade2/search/poe2/<league>?q=<encoded JSON>`.
- **New stat or changed stat ID:** update `MODS`. IDs come from `https://www.pathofexile.com/api/trade2/data/stats` (groups: `explicit.stat_*` in this project). The official `/api/trade2/data/filters` lists item categories, rarities, Endgame Filters and price currencies.
- **Different roll thresholds:** edit the `mods` array on a tablet tier. `{ key: 'rarity', min: 10 }` becomes `{"id": "...", "value": {"min": 10}}`; omitting `min` makes it a presence-only filter. Presence-only works for stats whose text has no `#` (for example Abyss rewards or extra favour rerolls); stats with a `#` need a value — that is why `randomMod` uses `min: 1`.
- **Price bands:** edit `BANDS`. A band needs `id`, `name`, `short` (label on the button), `long` (screen-reader copy), and `min`/`max` in Exalted-equivalent. To give one tablet its own bands, add a `bands: { cheap: {...}, regular: {...}, juiced: {...} }` object to that tablet entry; it overrides `BANDS` for that tablet only.
- **Waystone tiers:** edit `WAYSTONES[0].tiers` and the `waystoneQuery(price, bonus, iir, pack)` calls in `presets.js`. `price` is the trade price-filter object (omit `option` for Exalted-equivalent, or use `{ option: 'chaos', min, max }`); `bonus` is Waystone Drop Chance (`map_bonus`), `iir` is Waystone item rarity (`map_iir`) and `pack` is Waystone Pack Size (`map_packsize`). All three tiers share Tier 15, Rare, `map_revives: { max: 0 }` and the avoided mods in `WAYSTONE_EXCLUDES` (added as a `type: 'not'` stat group).
- **Prices drift:** after a week or two of a league, rebase the bands against the current Divine/Exalted ratio. The layout reflows automatically when labels get longer.

No code changes are needed in `app.js` when adding a tier or changing thresholds. If you add or remove presets, also update the two initial tab counts in `index.html` (the rendered counts and card grids come from `presets.js`).

## How it was checked

- Every final query in `presets.js` was sent to the live trade2 search endpoint during validation on 22–23 Dec 2026 and returned live listings. Result counts at review time are recorded in the validation table below.
- URLs round-trip: the `q` parameter decodes back to the same query object, including the Endgame Filters and price bands.
- Browser interaction checks passed for tab switching, keyboard tab navigation, league changes, `localStorage` persistence, deep-linking (`#tablets`) and URL round-tripping.
- No horizontal overflow at 320, 390, 768, 1024 or 1440 px.
- An axe-core audit (WCAG 2 A/AA + best practices) on the Tablets view reports 0 violations (43 checks passing).

<!-- RESULTS:START -->
Live listing counts from the validation run (22–23 Dec 2026; these move constantly):

| Preset | Price band | Listings |
| --- | --- | ---: |
| T15 Waystone · Super cheap (≤ 15 ex) | ≤ 15 ex | 793 |
| T15 Waystone · Regular (5–10 chaos) | 5–10 chaos | 581 |
| T15 Waystone · Pumped & juiced (20+ chaos) | 20+ chaos | 35 |
| Abyss Tablet · Super cheap | ≤ 20 ex | 28 |
| Abyss Tablet · Regular | 20–240 ex | 148 |
| Abyss Tablet · Pumped & juiced | 1+ div | 15 |
| Breach Tablet · Super cheap | ≤ 20 ex | 29 |
| Breach Tablet · Regular | 20–240 ex | 34 |
| Breach Tablet · Pumped & juiced | 1+ div | 7 |
| Delirium Tablet · Super cheap | ≤ 180 ex | 10 |
| Delirium Tablet · Regular | 240–600 ex | 81 |
| Delirium Tablet · Pumped & juiced | 1+ div | 19 |
| Expedition Tablet · Super cheap | ≤ 20 ex | 2,053 |
| Expedition Tablet · Regular | 20–240 ex | 133 |
| Expedition Tablet · Pumped & juiced | 1+ div | 8 |
| Irradiated Tablet · Super cheap | ≤ 20 ex | 5 |
| Irradiated Tablet · Regular | 20–240 ex | 665 |
| Irradiated Tablet · Pumped & juiced | 1+ div | 50 |
| Overseer Tablet · Super cheap | ≤ 20 ex | 97 |
| Overseer Tablet · Regular | 20–240 ex | 49 |
| Overseer Tablet · Pumped & juiced | 1+ div | 36 |
| Ritual Tablet · Super cheap | ≤ 40 ex | 4 |
| Ritual Tablet · Regular | 20–600 ex | 1,632 |
| Ritual Tablet · Pumped & juiced | 1+ div | 28 |
| Temple Tablet · Super cheap | ≤ 20 ex | 736 |
| Temple Tablet · Regular | 20–240 ex | 73 |
| Temple Tablet · Pumped & juiced | 1+ div | 8 |

Spot checks on fetched listings confirmed the right modifiers appear: the Irradiated juiced query returns tablets with the extra random modifier (min 1) plus rarity/effectiveness, and Ritual regular and juiced results carried the listed omen chance, rarity and extra favour rerolls (the juiced samples had three rerolls). Waystone exclusions were checked against live counts and by fetching 10 listings per tier: none of the three avoided modifiers appeared (793 / 581 / 35 listings at check time).
<!-- RESULTS:END -->

## Credits and notes

- Trade data and stat IDs come from the official public trade2 data endpoints (`/api/trade2/data/leagues`, `items`, `stats`, `filters`).
- Tablet mod priorities were informed by 1.0 community farming guides from Guides Factory (Abyss, Breach, Delirium, Expedition, Ritual and Temple), cross-checked against the modifier tables and live trade listings.
- Currency and base-tablet price context came from poe.ninja's PoE 2 economy endpoints on 23 Dec 2026.
- This is an unofficial fan tool and is not affiliated with Grinding Gear Games. All searches open the official trade site.
