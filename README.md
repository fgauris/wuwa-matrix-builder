# Wuthering Waves — Endstate Matrix Team Builder

A team-planning tool for Wuthering Waves. Lay out up to 30 teams at once, see real DPR numbers pulled straight from a community damage-calc spreadsheet, and keep track of how many copies of your limited supports (Shorekeeper, Verina, Mornye, Baizhi, Buling, Rebecca, Suisui, Lily, Lucielle) you have left to hand out.

**Live site:** https://rmr2121.github.io/wuwa-matrix-builder/

---

## Features

### Team Builder
- **30 team slots**, 3 characters each (Main DPS / Sub DPS / Support)
- **Drag & drop** on desktop, **tap-to-assign** on mobile
- **Auto-scroll while dragging** — drag a character near the top/bottom edge of the teams panel and it scrolls automatically, so filling out teams further down the list doesn't require letting go mid-drag
- **Support usage tracker** in the header — shows at a glance how many of your 2×-usable supports (SK, Verina, Mornye, Baizhi, Buling, Rebecca, Suisui, Lily, Lucielle) are still free
- **Enemy panel** — the current Endstate Matrix bosses in order, with their resistances and mechanics
- **Team reordering** — drag a team by its number (desktop) or use the arrows (mobile)
- **Zoom controls** (70%–160%) for fitting more on screen
- Progress is saved automatically to your browser (`localStorage`) — refresh and your teams are still there

### DPR — sheet data only
- When a team's exact 3-character combination exists in the source spreadsheet, the **DPR is shown directly** — no estimates, no simulation, just the number from the sheet.
- If a team isn't in the sheet, no fake number is shown. Instead, a **"Simulate on phro.love"** button appears: one click copies the team's internal character names to your clipboard and opens phro.love's team simulator in a new tab, so you can drop them in and get a result from the real calculator.

### Best Teams tab
- One entry per **Main DPS** character in the game, listed in release order
- Ranked list of their best known team compositions, sourced from the sheet, with DPR and % relative to their best setup
- Characters without sheet data yet show a plain "no data" message rather than a guess

### Roster filters
- Search by name
- Filter by role: Main DPS / Sub DPS / Support
- **Owned Only** — mark which characters you actually own (small toggle badge on each portrait) and filter the roster down to just those, so it's obvious who's actually available to fill your 3 slots
- Filter by rarity (5★ / 4★) and element

---

## Tech

- React 18 + Vite
- No backend — character portraits and element icons are embedded as base64, all data (DPR table, character roster, weapon lists) lives in the bundle
- Deployed as a static site to GitHub Pages

## Updating character/team data

Everything you'd normally edit is in `src/data/`:

| File | Contents |
|---|---|
| `dprData.js` | Team DPR, keyed by the three character names sorted alphabetically and joined with `\|` (e.g. `"Chisa\|Hiyuki\|Lucilla"`) |
| `bestTeams.js` | Best Teams tab, keyed by Main DPS name |
| `enemies.js` | Endstate Matrix version and bosses, in order |
| `roster.js` | Characters, roles, roster order, 2×-usable list, phro.love names |
| `portraits.js` | Character portraits (data URIs) |

DPR numbers and Best Teams rankings come from the community [DPR Calc Results](https://docs.google.com/spreadsheets/d/1eoCTrwYIsRpacvL3KrcQpR5rwY3pbJ6gEljZdBj_DHs) sheet, "Team damage with different setups" tables. For each team the app uses the best setup in the Main DPS's own tab (or in the other tabs if it isn't listed there), leaving out sequence, S1+ limited 5★ and multi-boss rows.

## Adding a new character

1. Add an entry to `CHARACTERS_BASE` in `roster.js` (`name`, `element`, `stars`)
2. Add the name to `MAIN_DPS` or `SUB_DPS` (anything in neither list counts as `support`)
3. Add the name to `ROSTER_ORDER` (newest first)
4. If they can be used in two teams, add them to `DOUBLE_USABLE`
5. Add their portrait to `PORTRAITS` in `portraits.js` — until then they show as colored initials
6. If their phro.love name isn't just their lowercased name, add it to `PHRO_NAMES`

---

## Developing and deploying

```
npm install
npm run dev
npm run build
```

The app starts from `src/index.html`. `npm run build` writes to `dist/`. GitHub Pages serves the root of `main`, so to deploy, copy `dist/index.html` to `index.html` and `404.html` (a copy is needed for refreshes), copy the new file from `dist/assets/` to `assets/`, then commit and push. Don't edit the files in `assets/` by hand: the next build would lose the change.
