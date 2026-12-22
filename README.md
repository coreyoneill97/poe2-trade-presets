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
- **Instant Buyout only** — every one of the 27 queries uses the trade site's `securable` status, so "In Person" listings are excluded everywhere.
- **Waystone tab (3 presets)** — six-mod (zero-revive) Tier 15 Waystones at three budgets: **≤ 15 ex**, **5–10 chaos** and **20+ chaos**. All three exclude the avoided mods below. Each tier also has a **copy-ready stash regex** for bulk buying from a seller's stash.
- **Tablets tab (24 presets)** — every base Precursor Tablet in three price bands: **Super cheap**, **Regular** and **Pumped & juiced**. Cheap tiers accept magic or rare tablets; the other two require rare. All 24 require **10 uses remaining** (a full tablet).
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

#### Stash regex for bulk buying

Each waystone tier has a **Copy** button that copies a PoE 2 stash-search regex (English client, under the 250-character limit). The regex matches the same tier/revive/bonus requirements and hides waystones carrying any of the three avoided mods:

- **Super cheap (192 chars):**
  ```
  "Waystone \(Tier 15\)" "Revives Available: 0" "waystone drop chance:.*([9]\d|[1-9]\d\d)%" "item rarity:.*([4-9]\d|[1-9]\d\d)%" "pack size:.*(1[89]|[2-9]\d|[1-9]\d\d)%" "!imum p|less r|no dama"
  ```
- **Regular (185 chars):**
  ```
  "Waystone \(Tier 15\)" "Revives Available: 0" "waystone drop chance:.*[1-9]\d\d%" "item rarity:.*(4[5-9]|[5-9]\d|[1-9]\d\d)%" "pack size:.*([2-9]\d|[1-9]\d\d)%" "!imum p|less r|no dama"
  ```
- **Pumped & juiced (196 chars):**
  ```
  "Waystone \(Tier 15\)" "Revives Available: 0" "waystone drop chance:.*(1[3-9]\d|[2-9]\d\d)%" "item rarity:.*([5-9]\d|[1-9]\d\d)%" "pack size:.*(2[2-9]|[3-9]\d|[1-9]\d\d)%" "!imum p|less r|no dama"
  ```

How the regex syntax works: space-separated quoted blocks are ANDed; `|` inside quotes is OR; a leading `!` hides the item when it matches; `.*` lets the number sit after the label (for example `Waystone Drop Chance: +185% (augmented)`). The final block hides `maximum Player Resistances`, `less Recovery Rate...` and `no damage for 3 out of every 10 seconds`. Paste any regex into the stash search box (English game client).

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

Every tablet preset adds the pseudo stat `pseudo.pseudo_number_of_uses_remaining` with `min: 10`, so depleted tablets are filtered out. Waystones have no uses counter in PoE 2, so that filter belongs to the tablet searches only.

<!-- BANDS:START -->
Default bands are **Super cheap** ≤ 20 ex, **Regular** 20–240 ex and **Pumped & juiced** 300+ ex (≈ 1+ div). Four tablets adjust a band so the budget option still has supply under Instant Buyout + 10-uses filters:

- **Abyss:** Super cheap ≤ 50 ex.
- **Delirium:** Super cheap ≤ 240 ex, Regular 240–600 ex.
- **Irradiated:** Super cheap ≤ 50 ex.
- **Ritual:** Super cheap ≤ 100 ex, Regular 20–600 ex.

All of these use the trade site's Exalted-Orb-equivalent filter. At review time 1 Divine was about 298 Exalted, so the 300+ ex band works out to roughly 1+ div; rebase the numbers if that ratio moves far.
<!-- BANDS:END -->

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Page shell, hero, tabs and footer. |
| `styles.css` | Dark grey theme (near-black surfaces, silver text), Arial typography, chunky mechanic icon tiles, grey hover glow on tier buttons, responsive down to 320 px. |
| `presets.js` | Leagues, price bands, stat IDs, every preset query (3 waystone tiers + 24 tablet tiers), the waystone stash regex strings and `tradeUrl()`. |
| `app.js` | Renders the cards, chunky inline SVG icons for the Waystone and 8 mechanics, builds links for the selected league, handles tabs/league/toast and the stash-regex Copy buttons. |

## Tuning and maintenance

Everything you would normally edit lives in `presets.js`.

- **New league:** update `LEAGUES` and `DEFAULT_LEAGUE`. The URL path is `https://www.pathofexile.com/trade2/search/poe2/<league>?q=<encoded JSON>`.
- **New stat or changed stat ID:** update `MODS`. IDs come from `https://www.pathofexile.com/api/trade2/data/stats` (groups: `explicit.stat_*` in this project). The official `/api/trade2/data/filters` lists item categories, rarities, Endgame Filters and price currencies.
- **Different roll thresholds:** edit the `mods` array on a tablet tier. `{ key: 'rarity', min: 10 }` becomes `{"id": "...", "value": {"min": 10}}`; omitting `min` makes it a presence-only filter. Presence-only works for stats whose text has no `#` (for example Abyss rewards or extra favour rerolls); stats with a `#` need a value — that is why `randomMod` uses `min: 1`.
- **Price bands:** edit `BANDS`. A band needs `id`, `name`, `short` (label on the button), `long` (screen-reader copy), and `min`/`max` in Exalted-equivalent. To give one tablet its own bands, add a `bands: { cheap: {...}, regular: {...}, juiced: {...} }` object to that tablet entry; it overrides `BANDS` for that tablet only.
- **Waystone tiers:** edit `WAYSTONES[0].tiers` and the `waystoneQuery(price, bonus, iir, pack)` calls in `presets.js`. `price` is the trade price-filter object (omit `option` for Exalted-equivalent, or use `{ option: 'chaos', min, max }`); `bonus` is Waystone Drop Chance (`map_bonus`), `iir` is Waystone item rarity (`map_iir`) and `pack` is Waystone Pack Size (`map_packsize`). All three tiers share Tier 15, Rare, `map_revives: { max: 0 }` and the avoided mods in `WAYSTONE_EXCLUDES` (added as a `type: 'not'` stat group).
- **Sale status:** all searches use `status: { option: 'securable' }` (Instant Buyout only), set in both `waystoneQuery` and `tabletQuery`. Use `available` to include In Person listings again, or `online` for In Person (Online).
- **Tablet uses remaining:** `tabletQuery` appends `{ id: 'pseudo.pseudo_number_of_uses_remaining', value: { min: 10 } }` to every tablet. Change `min` there to require a different number of charges. (Waystones do not have a uses property.)
- **Waystone stash regex:** generated by `waystoneStashRegex(drop, iir, pack)` next to `WAYSTONE_EXCLUDES`; each tier's string is stored as `stashRegex`. If you change a waystone threshold, update the regex number range in the same tier. The three regexes must stay under the in-game 250-character limit (currently 192 / 185 / 196).
- **Prices drift:** after a week or two of a league, rebase the bands against the current Divine/Exalted ratio. The layout reflows automatically when labels get longer.

No code changes are needed in `app.js` when adding a tier or changing thresholds. If you add or remove presets, also update the two initial tab counts in `index.html` (the rendered counts and card grids come from `presets.js`).

## How it was checked

- Every final query in `presets.js` was sent to the live trade2 search endpoint during validation on 22–23 Dec 2026 and returned live listings. Result counts at review time are recorded in the validation table below.
- URLs round-trip: the `q` parameter decodes back to the same query object, including the Endgame Filters, price bands, sale status and (for tablets) the uses-remaining pseudo stat.
- All 27 generated queries use `status.option = 'securable'` (Instant Buyout only) and all 24 tablet queries include `pseudo.pseudo_number_of_uses_remaining` min 10. A live sample of the filtered tablets showed `10 uses remaining` on every item.
- Stash-regex checks: each of the 3 regexes was parsed into quoted AND/OR/negated blocks and tested against synthetic tooltip text at the exact threshold, one below each threshold, wrong tier, wrong revives, high rolls and each avoided modifier (all pass). Each numeric range was exhaustively checked for every value 0–999 (0 mismatches). Each regex also matched **10/10** live listings pulled from its trade search and rendered in 1.0 tooltip format. Lengths are 192 / 185 / 196 characters (250 max).
- Browser interaction checks passed for tabs, keyboard navigation, league changes, `localStorage`, deep-linking (`#tablets`), the 3 stash-regex Copy buttons (exact text copied, button/toast feedback) and URL round-tripping.
- No horizontal overflow at 320, 390, 768, 1024 or 1440 px.
- An axe-core audit (WCAG 2 A/AA + best practices) on the Tablets view reports 0 violations (43 checks passing).

<!-- RESULTS:START -->
Live listing counts for the final queries (22–23 Dec 2026; Instant Buyout only, tablets at 10 uses remaining; these move constantly):

| Preset | Price band | Listings |
| --- | --- | ---: |
| T15 Waystone · Super cheap (≤ 15 ex) | ≤ 15 ex | 786 |
| T15 Waystone · Regular (5–10 chaos) | 5–10 chaos | 570 |
| T15 Waystone · Pumped & juiced (20+ chaos) | 20+ chaos | 37 |
| Abyss Tablet · Super cheap | ≤ 50 ex | 3,315 |
| Abyss Tablet · Regular | 20–240 ex | 147 |
| Abyss Tablet · Pumped & juiced | 1+ div | 18 |
| Breach Tablet · Super cheap | ≤ 20 ex | 5 |
| Breach Tablet · Regular | 20–240 ex | 30 |
| Breach Tablet · Pumped & juiced | 1+ div | 7 |
| Delirium Tablet · Super cheap | ≤ 240 ex | 148 |
| Delirium Tablet · Regular | 240–600 ex | 76 |
| Delirium Tablet · Pumped & juiced | 1+ div | 18 |
| Expedition Tablet · Super cheap | ≤ 20 ex | 1,980 |
| Expedition Tablet · Regular | 20–240 ex | 128 |
| Expedition Tablet · Pumped & juiced | 1+ div | 6 |
| Irradiated Tablet · Super cheap | ≤ 50 ex | 4,962 |
| Irradiated Tablet · Regular | 20–240 ex | 622 |
| Irradiated Tablet · Pumped & juiced | 1+ div | 43 |
| Overseer Tablet · Super cheap | ≤ 20 ex | 64 |
| Overseer Tablet · Regular | 20–240 ex | 46 |
| Overseer Tablet · Pumped & juiced | 1+ div | 34 |
| Ritual Tablet · Super cheap | ≤ 100 ex | 144 |
| Ritual Tablet · Regular | 20–600 ex | 1,648 |
| Ritual Tablet · Pumped & juiced | 1+ div | 30 |
| Temple Tablet · Super cheap | ≤ 20 ex | 690 |
| Temple Tablet · Regular | 20–240 ex | 70 |
| Temple Tablet · Pumped & juiced | 1+ div | 8 |

Spot checks on fetched listings confirmed the right modifiers appear: the Irradiated juiced query returns tablets with the extra random modifier (min 1) plus rarity/effectiveness, and Ritual regular and juiced results carried the listed omen chance, rarity and extra favour rerolls (the juiced samples had three rerolls). Waystone exclusions were checked against live counts and by fetching 10 listings per tier: none of the three avoided modifiers appeared (786 / 570 / 37 listings at check time).
<!-- RESULTS:END -->

## Credits and notes

- Trade data and stat IDs come from the official public trade2 data endpoints (`/api/trade2/data/leagues`, `items`, `stats`, `filters`).
- Tablet mod priorities were informed by 1.0 community farming guides from Guides Factory (Abyss, Breach, Delirium, Expedition, Ritual and Temple), cross-checked against the modifier tables and live trade listings.
- Currency and base-tablet price context came from poe.ninja's PoE 2 economy endpoints on 23 Dec 2026.
- This is an unofficial fan tool and is not affiliated with Grinding Gear Games. All searches open the official trade site.
