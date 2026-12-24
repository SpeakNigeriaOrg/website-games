# Art lab brief: one visual language for a children's Yorùbá learning app

You are the art director and the only artist. This is not a game-building task. Nothing here needs to be
interactive beyond gentle idle motion. The single goal is that a parent opening this on a phone thinks
"this is beautiful, and it is made with care", at the level of the best children's apps and animated shorts.

Earlier prototype art for this project was judged "not strong" by the owner. It was flat geometric shapes
assembled quickly: blocky figures, generic buildings, no light, no texture, no character appeal, eleven
different styles. Do not repeat that. The causes were: art done as a side effect, one pass, no reference
to craft. You have the opposite conditions: one subject, many rounds.

## Subject

Contemporary urban Nigeria (think Lagos or Ibadan today), seen with affection, for children aged 3 to 9
and their parents. Not a village, not huts, not "tribal" decoration. Flats with balconies and water tanks,
a street with a yellow minibus and a keke (auto-rickshaw) and okada, a tailor's or provisions shop with a
hand-painted sign, a market stall under umbrellas, power lines, satellite dishes, generators, a football,
school uniforms, phones. Ankara and adire cloth may appear, used with taste, as clothes real people wear.
No real brands, logos or trademarks. Do not imitate the look of any specific existing game, show or
studio; make an original style. Any signage text must be one of: ILÉ, ỌJÀ, AṢỌ, OÚNJẸ, Ẹ KÁÀBỌ̀ (keep
the tone marks and dots exactly).

## Deliverables (all inside your own folder, nothing outside it)

1. `scene.html`: the hero scene. A street at a chosen time of day with real lighting mood (direction,
   colour of light and shadow, atmosphere, depth), a child and a grandmother in it, and background life.
   Must fill a phone held upright (430x932) and landscape (932x430) with a composed picture in both, not a
   stretched one. Gentle idle motion (breathing, blinking, laundry, a bird, light flicker) is welcome.
2. `cast.html`: a character sheet. A child (about 6), a grandmother, a father, a market woman. For the
   child: front view, three poses (waving, running, sitting eating) and four expressions (happy, surprised,
   sad, thinking). Characters must have appeal: considered proportions, readable silhouettes, faces with
   life (eyes, brows, mouth shapes), hair with real Nigerian styles drawn with care, hands that look like
   hands, clothes with folds or pattern. Skin tones varied and rendered well (not one flat brown).
3. `interior.html`: one interior (a sitting room or kitchen in a flat) in the same language, to prove the
   style travels.
4. `STYLE.md`: the rules another artist would need to continue: palette (hex), shape language, line or no
   line, how light and shadow are done, texture, character construction, what never to do. Short.
5. `shots/`: your final screenshots: scene-portrait.png, scene-landscape.png, cast.png, interior.png.

## Constraints

- Code only: no image files, no external requests, no fonts beyond the project's own in `../fonts/` (`fonts.css`: Andika and Noto). Everything drawn by your code.
- It must run on a cheap Android phone. State the page weight and what you measured.
- Yorùbá text: only the sign words listed above. No other Yorùbá.
- Do not touch any file outside your folder. No git commands that change anything. Never touch `public/`.

## Process (this is the point)

Work in rounds: render, LOOK at the screenshot with the Read tool, write down the three weakest things
as a harsh critic would (composition, colour, light, appeal, finish, cohesion), fix them, render again.
Do at least ten rounds on the scene and six on the cast before moving on. Compare each round with the
last; if a change made it worse, revert. Spend your effort on finish: edges, gradients, overlap, shadow
contact, colour harmony, small story details. Zoom in: render crops at 2x to check faces and hands.
A late round should ask: "would the owner call this strong, or just competent?" and act on the answer.

Screenshot command (pages are served from the repo's dev server at http://localhost:8000/artlab/<you>/):

    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --disable-gpu \
      --enable-unsafe-swiftshader --hide-scrollbars --window-size=430,932 --virtual-time-budget=4000 \
      --screenshot=/abs/path/shots/x.png "http://localhost:8000/artlab/<you>/scene.html"

Add `--force-device-scale-factor=2` for a 2x render. If the server is down, start it from the repo root:
`node tools/devcheck/serve.mjs dev/games 8000` (in the background), and leave it running.

## Return

Your final message: the four file paths, page weights, how many rounds you ran, and an honest
assessment: what is strong, what is still weak, and what you would do with another day.
