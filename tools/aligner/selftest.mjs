// Opens karaoke.html in headless Chrome, plays the first sentence and one single word, and reports what lit up.
//   CHROME_PATH=... node tools/aligner/selftest.mjs [width height]
import { spawn } from 'node:child_process';
import path from 'node:path';
import os from 'node:os';
import fs from 'node:fs';
const [W = 430, H = 932] = process.argv.slice(2).map(Number);
if (!(W > 0 && H > 0)) { console.error('usage: node selftest.mjs [width height], two separate numbers'); process.exit(2); }
const here = path.dirname(new URL(import.meta.url).pathname), port = 9333 + Math.floor(Math.random() * 500);
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kara-'));
const chrome = spawn(process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${dir}`, '--autoplay-policy=no-user-gesture-required', '--mute-audio', '--allow-file-access-from-files', 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let ws, id = 0; const wait = new Map(), errors = [];
const send = (method, params = {}, sessionId) => new Promise((res) => { const i = ++id; wait.set(i, res); ws.send(JSON.stringify({ id: i, method, params, sessionId })); });
try {
  let v; for (let i = 0; i < 50 && !v; i++) { await sleep(200); v = await fetch(`http://127.0.0.1:${port}/json/version`).then((r) => r.json()).catch(() => null); }
  ws = new WebSocket(v.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
  ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) wait.get(d.id)?.(d.result ?? d); else if (d.method === 'Runtime.exceptionThrown') errors.push(d.params.exceptionDetails.text); else if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') errors.push(d.params.args.map((a) => a.value).join(' ')); };
  const { targetId } = await send('Target.createTarget', { url: 'about:blank' }); const { sessionId: s } = await send('Target.attachToTarget', { targetId, flatten: true });
  await send('Runtime.enable', {}, s); await send('Page.enable', {}, s);
  await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 2, mobile: true }, s);
  await send('Page.navigate', { url: `file://${here}/karaoke.html` }, s); await sleep(1500);
  const ev = async (e) => (await send('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true }, s)).result?.value;
  const shot = async (name) => { const r = await send('Page.captureScreenshot', { format: 'png' }, s); fs.writeFileSync(path.join(process.env.SHOTS || dir, `karaoke-${W}-${name}.png`), Buffer.from(r.data, 'base64')); };
  const out = { size: `${W}x${H}`, cards: await ev('document.querySelectorAll(".card").length'), overflow: await ev('document.documentElement.scrollWidth - innerWidth') };
  await ev('document.querySelector(".play").dispatchEvent(new PointerEvent("pointerdown", {bubbles: true}))');
  for (let i = 0; i < 100 && !(await ev('!document.getElementById("a").paused')); i++) await sleep(50); // a cold or busy machine can take seconds to start the first sound
  const seen = new Set(); let shotDone = false;
  for (let i = 0; i < 40; i++) { await sleep(60); const n = await ev('[...document.querySelectorAll(".card")[0].querySelectorAll(".w")].findIndex((e) => e.classList.contains("now"))'); if (n >= 0) { seen.add(n); if (!shotDone && n >= 1) { shotDone = true; await shot('follow'); } } }
  out.wordsLitInOrder = [...seen]; out.wordsInSentence = await ev('document.querySelectorAll(".card")[0].querySelectorAll(".w").length');
  await ev('document.querySelectorAll(".card")[2].querySelectorAll(".w")[1].click()'); await sleep(900);
  out.afterOneWord = await ev('JSON.stringify({ paused: document.getElementById("a").paused, t: +document.getElementById("a").currentTime.toFixed(2) })');
  await ev('[...document.querySelectorAll(".wild")].find((b) => !b.disabled).dispatchEvent(new PointerEvent("pointerdown", {bubbles: true}))'); await sleep(400);
  out.cleanTakePlaying = await ev('!document.getElementById("b").paused || document.getElementById("b").currentTime > 0'); await shot('wild');
  await ev('document.querySelector("[data-set=home]").click()'); await sleep(300); out.homeCards = await ev('document.querySelectorAll(".card").length'); await shot('home');
  if (await ev('!document.querySelector("[data-set=examples]").hidden')) {
    await ev('document.querySelector("[data-set=examples]").click()'); await sleep(300); out.ownCards = await ev('document.querySelectorAll(".card").length');
    await ev('document.querySelector(".play").dispatchEvent(new PointerEvent("pointerdown", {bubbles: true}))'); const lit = new Set();
    for (let i = 0; i < 45; i++) { await sleep(60); const n = await ev('[...document.querySelectorAll(".card")[0].querySelectorAll(".w")].findIndex((e) => e.classList.contains("now"))'); if (n >= 0) lit.add(n); if (i === 20) await shot('own'); }
    out.ownWordsLit = [...lit]; out.ownWords = await ev('document.querySelectorAll(".card")[0].querySelectorAll(".w").length');
  }
  // ---- awkward paths ----
  await ev('document.querySelector("[data-set=okada]").click()'); await sleep(200);
  const down = (sel) => `${sel}.dispatchEvent(new PointerEvent("pointerdown", {bubbles: true, button: 0}))`;
  // 1. six presses on six cards inside 300 ms: only the last card may be lit, and only its words
  await ev(`(async () => { const c = document.querySelectorAll(".card"); for (let i = 0; i < 6; i++) { ${down('c[i].querySelector(".play")')}; await new Promise((r) => setTimeout(r, 50)); } })()`);
  const lit = new Set(); let onCards = 0;
  for (let i = 0; i < 14; i++) { await sleep(60); const r = JSON.parse(await ev('JSON.stringify([[...document.querySelectorAll(".card")].map((c, i) => c.querySelector(".w.now") ? i : -1).filter((i) => i >= 0), document.querySelectorAll(".card.on").length])')); r[0].forEach((i) => lit.add(i)); onCards = Math.max(onCards, r[1]); }
  out.rapid = { cardsWithALitWord: [...lit], mostCardsOnAtOnce: onCards };
  // 2. the round button again stops it
  await ev(down('document.querySelectorAll(".card")[9].querySelector(".play")')); await sleep(300);
  out.firstPressPlays = await ev('!document.getElementById("a").paused && document.querySelectorAll(".card")[9].classList.contains("on")');
  await ev(down('document.querySelectorAll(".card")[9].querySelector(".play")')); await sleep(150);
  out.secondPressStops = await ev('document.getElementById("a").paused && !document.querySelector(".card.on")');
  // 3. "clean, then wild" and then another card straight away: the first card's sentence must not start later
  await ev(down('[...document.querySelectorAll(".wild")].find((b) => !b.disabled)')); await sleep(120);
  await ev(down('document.querySelectorAll(".card")[7].querySelector(".play")')); await sleep(2600);
  out.wildThenOther = await ev('JSON.stringify({ b: document.getElementById("b").paused, on: document.querySelectorAll(".card.on").length, src: document.getElementById("a").src.split("/").pop() === Object.keys(window.KARAOKE.okada)[7] + ".mp3" })');
  // 4. a keyboard press (a click with no pointer) plays
  await ev('document.querySelectorAll(".card")[1].querySelector(".play").click()'); await sleep(500);
  out.keyboardPlays = await ev('!document.getElementById("a").paused || document.getElementById("a").currentTime > 0.1');
  // 5. a missing sound file shows a visible message, for the sentence and for the kit word
  await ev('(() => { const k = window.KARAOKE.okada; const [a, v] = Object.entries(k)[0]; delete k[a]; window.KARAOKE.okada = { "no-such-file": v, ...k }; document.querySelector("[data-set=okada]").click(); })()'); await sleep(150);
  await ev(down('document.querySelector(".play")')); await sleep(700);
  out.missingSentenceMessage = await ev('document.querySelector(".card .err")?.textContent || ""'); await shot('missing');
  await ev('Object.values(window.KARAOKE.clean).forEach((c) => (c.audio = "audio/no-such-file.mp3"))');
  await ev(down('document.querySelectorAll(".wild:not([disabled])")[1]')); await sleep(900);
  out.missingKitWord = await ev('JSON.stringify({ message: /kit word/.test(document.querySelector(".card .err")?.textContent || ""), sentencePlays: !document.getElementById("a").paused || document.getElementById("a").currentTime > 0.1 })');
  // 6. reduced motion: the lit word must not jump
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] }, s);
  await ev('document.querySelector(".w").classList.add("now")'); out.reducedMotionTransform = await ev('getComputedStyle(document.querySelector(".w.now")).transform');
  out.firstCardTop = await ev('(() => { document.querySelector("[data-set=okada]").click(); scrollTo(0, 0); return Math.round(document.querySelector(".card").getBoundingClientRect().top); })()');
  out.errors = errors.filter((e) => !/no-such-file/.test(e));
  const bad = [];
  if (out.overflow > 0) bad.push('sideways scroll');
  if (out.wordsLitInOrder.join() !== [...Array(out.wordsInSentence).keys()].join()) bad.push('words did not light in order');
  if (!JSON.parse(out.afterOneWord).paused) bad.push('single word did not stop');
  if (out.rapid.cardsWithALitWord.some((i) => i !== 5) || out.rapid.mostCardsOnAtOnce > 1) bad.push('rapid presses lit more than the last card');
  if (!out.firstPressPlays || !out.secondPressStops) bad.push('second press did not stop');
  if (!JSON.parse(out.wildThenOther).src || JSON.parse(out.wildThenOther).on > 1) bad.push('clean-then-wild came back after another card was pressed');
  if (!out.keyboardPlays) bad.push('keyboard press did not play');
  if (!out.missingSentenceMessage) bad.push('no message for a missing sentence file');
  if (!JSON.parse(out.missingKitWord).message || !JSON.parse(out.missingKitWord).sentencePlays) bad.push('missing kit word not handled');
  if (out.reducedMotionTransform !== 'none') bad.push('lit word moves under reduced motion');
  if (out.errors.length) bad.push('page errors');
  out.failed = bad; console.log(JSON.stringify(out)); console.log('screenshots in', process.env.SHOTS || dir); process.exitCode = bad.length ? 1 : 0;
} finally { chrome.kill(); }
