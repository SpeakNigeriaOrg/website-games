# tools/render: a scene made in code, turned into a video

`render.mjs` opens a page in headless Chrome, steps it one frame at a time, photographs each frame, and encodes the
frames with ffmpeg, using the scene's own recordings as the sound track. No new dependency: Chrome, ffmpeg, Node.

```sh
node tools/devcheck/serve.mjs dev/games 8000        # once, from the repo root
CHROME_PATH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" node tools/render/render.mjs
#   -> tools/render/out/actor-scene.mp4, .webm, -sheet.png (twelve stills), .json (every number)
```

- `--measure` also runs the scene live for ten seconds (software WebGL, then the graphics card) and plays each video
  for ten seconds, and reports the processor time of the whole Chrome process tree for each.
- `--watch="actor/?n=6&all&goal=99" --slow=6 --size=360x640` does no capture: it reports the frame rate of a live
  page on the graphics card with the processor slowed (add `--software` for software WebGL). The devcheck harness
  always draws WebGL in software, so this is the only number here that says anything about a real device.
- `--size=540x960 --page="actor/?scene&capture" --name=actor-scene --crf=26 --out=tools/render/out`

## What a page must offer

```js
window.__scene = { fps, frames, ready /* Promise */, step() /* advance one frame, draw it, resolve when shown */,
                   cues() /* [{ t: seconds, url: recording }] */ };
```

The scene must be deterministic: no `Math.random`, no clock. `dev/games/actor/scene.js` is the example.

`out/` holds generated files with the teacher's recordings mixed in. Nothing there is committed by this tool; whether
to publish a rendered video is the owner's decision, like any other recording.
