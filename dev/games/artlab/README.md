# Art lab

Trials for the games' visual language. Nothing here is a game, and nothing here is used by one yet.

| Folder | What it is | Status |
|---|---|---|
| `a2d`, `a3d`, `b2d`, `b3d` | Round one: one street scene by two models in 2D and 3D | **Superseded.** Judged to carry a generic machine-made look. Kept for comparison only; do not build on them. Known faults left in: bareheaded motorbike riders in `a3d` and `b2d`; in `b2d` and `b3d` the welcome sign falls back to a system font, which misplaces the low-tone mark on the last letter (the project's Andika would not) |
| `t1-ink`, `t2-signpaint`, `t3-cutpaper` | Round two: three styles drawn from the reference library | The agreed base is `t2-signpaint`, with `t3-cutpaper`'s cloth and `t1-ink`'s line for small things. `t3-cutpaper` still has bareheaded riders |
| `r3-animated`, `r3-3d`, `r3-ideas`, `r3-kit` | Round three: the language in motion, in 3D, on a teaching page, and as a small-size kit | Current |
| `r4-roads` | Branching-road sketches for driving games | Current |

Rules that bind every folder, set by the owner:

- Every Yorùbá word is spelled exactly as `dev/games/content/content.json` spells it, with full tone marks
  and under-dots, even on painted signs. Never by ear, never from memory.
- Typeset Yorùbá uses the project's own fonts in `dev/games/fonts/` (`fonts.css`): Andika in the games, Noto
  on the landing page. They were chosen because they place stacked tone marks and under-dots correctly.
  Never fall back to a device's system font for Yorùbá: that is what misplaced the mark in `b2d` and `b3d`,
  whose brief wrongly forbade web fonts. Painted sign lettering drawn as shapes is a style choice, not a
  workaround.
- Everyone on a motorbike wears a helmet.
- No bared teeth on small dark faces.
- Places are lived-in and cared for, not rundown.
- Nothing from the reference library is copied into this repository.

Briefs: `BRIEF.md` (round one), `BRIEF2.md` (round two), `BRIEF3.md` (round three).
