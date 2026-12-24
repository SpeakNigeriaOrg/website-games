# At the Window (`window/`)

Somebody comes to the kitchen window. Who is it (rung 1), and what does it want (rung 2)? The animated successor to You're Hungry!, which stays live
beside it. Drawn in code: no image files.

| File | What |
|---|---|
| `app.js` | the round, what is asked, what counts, the two dials |
| `stage.js` | the three views, plates, shutters, zoom, one drawing routine, the clock |
| `paint/guests.js` | who can be at the window: each animal's layers and acts. The game code names no animal's parts |
| `paint/hen.js`, `tortoise.js`, `dog.js`, `goat.js` | their painted parts · `bits.js` shutters, lid, two-window wall · the rest is copied from `artlab/r3-animated` |
| `sound.js` | its own synthesised effects | 
| `fit.js`, `design.json`, `NOTES.md` | word rules and ladder; the design card; decisions, recordings needed, next animals |

**A round** (8 places, at most 13 turns): open two shutters and hear who is there → the name is called, open the right one → feed that guest → the goat
barges in and is fed twice → another call → feed → both guests at once, four plates → the goat has eaten the leftovers. By path level: 5, 6 or 8 places.

- `?focus=`, `?review=`, `?path=`, `?level=` work as in other games. `?place=2|3` stages the goat somewhere else. On localhost, `?early` credits answers
  made before the word was heard (for measuring what that rule does).
- **Dials** are kept in `yo-window-v1`. Ear: 2, 3, 4 plates, then 4 alike; moved by the last eight first tries. Hand: how far beside a plate a touch still
  counts; moved by touches that land beside one.
- **Test:** `node tools/devcheck/check.mjs window tools/devcheck/plays/window.js [--landscape]`; also `window_careless.js`, `window_idle.js`, `window_muted.js`,
  and `random_touch.mjs window`. `window.__game` has the state, a log of what was said (`LOG`) and frame times (`STAT`).
