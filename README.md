# ⚔️ Wheel of Champions

A mobile-friendly medieval fantasy character generator + boss gauntlet game.

## How to Run

1. **Locally:** Open `index.html` in any browser (Chrome, Safari, Firefox).
2. **On Phone:** Save all files in the same folder structure, then open `index.html`.
3. **Online:** Deploy the folder to GitHub Pages, Netlify, or any static host.

## Project Structure

```
.
├── index.html
├── css/
│   └── style.css
└── js/
    ├── combat.js
    ├── data.js
    ├── hero-builder.js
    ├── main.js
    ├── state.js
    ├── ui.js
    └── wheel.js
```

## Gameplay

1. Spin once for each character category.
2. Review the generated hero stats, special ability, and passive.
3. Visit Stonebridge Village to spend gold, recruit mercenaries, rest, upgrade weapons, and choose a route.
4. Accept optional contracts for bonus rewards.
5. Fight the boss gauntlet with attacks, defense, specials, potions, and mercenary abilities.
6. Return to the village between bosses to prepare for the next path.
7. Clear Stonebridge to unlock Ashenpeak Dominion and its stronger Emberfall Bastion gauntlet.
8. Defeat every regional boss to win, or forge a new hero after falling.

## Developer Mode

Use the small `Dev` button under the phase badge to open trainer controls:

- Add gold
- Full heal
- Fill potions
- Boost stats
- Kill the current boss
- Toggle infinite HP

## Saves and Hall of Champions

Progress is saved locally in your browser with `localStorage`.

- Auto-save tracks the current run as you play.
- Three manual save slots can save and restore different runs.
- Hall of Champions records recent victories and defeats with run summaries.

Local saves stay on the same browser/device unless you clear site data.

## Notes

- The game is dependency-free and can run directly from the file system.
- Combat balance is data-driven in `js/data.js`.
- Region, boss, economy, route, shop, contract, and mercenary data live in `js/data.js`.
- Runtime state is centralized in `js/state.js`.
- Save/load and Hall of Champions logic lives in `js/save.js`.
