// What the checks beside this file share: the standards of plan/spec/game-design.md section 8, a small Chrome driver, and
// two instruments that are put into the page (what can be touched now and how big it is; what the hand has to do).
// Used by check.mjs (TARGETS=1, FEEL=1), random_touch.mjs and round_measures.mjs. Reads the page only: no game or engine code.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

export const OUT = path.join(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), 'out');
export const BASE = (process.env.BASE || 'http://localhost:8000').replace(/\/$/, '');
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** Every game in the audit (section 6). Left out: eq-listen, numbers and actor (not games), city, village, path and learn (pages). */
export const GAMES = ['river', 'hungry', 'where', 'train', 'theatre', 'helper', 'say', 'yard', 'visit', 'together', 'windows', 'sort', 'errand', 'giant', 'parrot', 'pond', 'drum', 'doit',
  'rally', 'fish', 'flyer', 'gangan', 'okada', 'cook', 'magic', 'baby', 'home', 'family', 'studio', 'blocks', 'colours', 'greetings', 'forehead', 'house', 'stretchy'];
/** Drawn on one canvas: the page cannot say what is touchable or how big it is, unless the game does (shell.decision({ targets })). */
export const CANVAS = new Set(['fish', 'flyer', 'gangan', 'okada', 'cook', 'magic', 'baby', 'home', 'family', 'studio']);

/** Pixels per millimetre. Section 8.2: a 6.5-inch phone that reports 360 px is about 68 mm wide, 5.3 px a millimetre; an iPhone needs
 * about 120 px for 2 cm, 6.0 a millimetre (a 430 px iPhone: 460 pixels an inch at 3 to 1 is 6.04). PX_PER_MM=5.3 forces one value. */
export const pxPerMm = (width) => +process.env.PX_PER_MM || (width >= 390 ? 6.0 : 5.3);
/** Section 8.2, in millimetres, on the shorter side. */
export const SIZES = { answer3to5: 20, answer6to9: 15, scene: 15, shell: 10, gap: 2 };

/** Section 2.2 rule 1: a random robot fills under this share of the strip in 100 s. */
export const RANDOM_LIMIT = 40;

/** Touchable things that carry neither data-choice nor an onTap handler, by game (they listen for pointerdown themselves). */
export const EXTRA = { drum: '#drum', doit: '.thing', sort: '.parcel', where: '.kid', forehead: 'button:not(.home-btn):not(.replay-btn)', greetings: 'button:not(.home-btn):not(.replay-btn)' };

/** Progress for games that have no strip of their own, read from the page's window.__game or the saved word memory: [filled, total]. Marked
 * "own count". Flyer and Gángan let every word through, clean or not, so what counts there is the words they saved as clean. */
const CLEAN = "Object.values(JSON.parse(localStorage.getItem('yo-games-memory-v1') || '{}')).filter((m) => !m.missed).length";
export const OWN_COUNT = { drum: '[g.joined, 6]', colours: '[g.score, g.total]', gangan: `[${CLEAN}, g.total]`, flyer: `[${CLEAN}, g.total]` };

/** window.__live(): what a finger could touch now, as { e, kind, choice, r }. `choice` is an answer (data-choice). Hidden, faded, off-screen
 * and covered things are left out. The shell's own buttons are listed with kind 'home' and 'replay'. */
export const liveSource = (game) => `(() => {
  const extra = ${JSON.stringify(EXTRA[game] ?? '')}; let taps = [], at = -1e9;
  const seen = (e) => { if (!e.isConnected || e.disabled) return null; const r = e.getBoundingClientRect(); if (r.width < 6 || r.height < 6) return null;
    const x = r.left + r.width / 2, y = r.top + r.height / 2; if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) return null;
    if (e.checkVisibility && !e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return null; if (+getComputedStyle(e).opacity < 0.05) return null;
    const hit = document.elementFromPoint(x, y); return hit && (e.contains(hit) || hit.contains(e)) && hit !== document.body && hit !== document.documentElement ? r : null; };
  const kindOf = (e) => (typeof e.className === 'string' ? e.className : e.className?.baseVal ?? '').split(/\\s+/).filter(Boolean)[0] || e.id || e.tagName.toLowerCase();
  // a canvas game says where its answers are: shell.decision({ targets }), while the question is open
  window.__targetsNow = () => { const d = window.__feelLocks?.decisions?.at(-1); return d && d.at === null && typeof d.targets === 'function' ? d.targets().filter((b) => b && b.w > 0 && b.h > 0) : []; };
  window.__live = () => { const n = performance.now(); if (n - at > 500) { at = n; taps = [...document.querySelectorAll('body *')].filter((e) => e.__tap); if (extra) taps.push(...document.querySelectorAll(extra)); }
    const out = [], had = new Set(); if (document.querySelector('.start-overlay')) return out;
    for (const e of document.querySelectorAll('[data-choice]')) { const r = seen(e); if (r) { had.add(e); out.push({ e, kind: kindOf(e), choice: true, r }); } }
    for (const e of taps) if (!had.has(e) && !e.closest('.finale')) { const r = seen(e); if (r) { had.add(e); out.push({ e, kind: kindOf(e), choice: false, r }); } }
    for (const [sel, kind] of [['.home-btn', 'home'], ['.replay-btn', 'replay']]) { const e = document.querySelector(sel), r = e && !had.has(e) && seen(e); if (r) out.push({ e, kind, shell: true, choice: false, r }); }
    return out; };
  return true; })()`;

/** window.__targets: for each kind of touchable thing, the smallest and largest size it was seen at while input was open and it stood still
 * (same box in two looks 120 ms apart), and the smallest gap between two answers. */
export const TARGETS_SRC = `(() => { const T = window.__targets = { kinds: {}, gap: null, looks: 0 }; let last = new Map(), boxes = [];
  setInterval(() => { if (document.querySelector('.start-overlay, .finale')) return; const locked = document.body.classList.contains('locked'), now = new Map(), still = []; T.looks++;
    for (const t of window.__live()) { const r = t.r, was = last.get(t.e); now.set(t.e, r); if (locked || !was || Math.abs(was.width - r.width) > 1 || Math.abs(was.height - r.height) > 1 || Math.abs(was.left - r.left) > 1 || Math.abs(was.top - r.top) > 1) continue; still.push(t);
      const w = r.width, h = r.height, key = (t.shell ? 'shell:' : t.choice ? 'choice:' : 'other:') + t.kind, k = T.kinds[key] ??= { kind: t.kind, role: t.shell ? 'shell' : t.choice ? 'choice' : 'other', looks: 0, small: null, large: null, most: 0, label: null };
      k.looks++; const s = Math.min(w, h), box = [Math.round(w), Math.round(h)];
      if (!k.small || s < Math.min(...k.small) - 0.5) { k.small = box; k.label = t.e.dataset.choice || t.e.getAttribute('aria-label') || null; } if (!k.large || s > Math.min(...k.large) + 0.5) k.large = box; }
    // canvas answers may swim about: their size counts at any moment, the gap between them only while both stand still
    if (!locked) { const b = window.__targetsNow(), key = 'choice:canvas'; b.forEach((t, i) => { const k = T.kinds[key] ??= { kind: 'canvas', role: 'choice', looks: 0, small: null, large: null, most: 0, label: null }, s = Math.min(t.w, t.h), box = [Math.round(t.w), Math.round(t.h)]; k.looks++; k.most = Math.max(k.most, b.length);
        if (!k.small || s < Math.min(...k.small) - 0.5) k.small = box; if (!k.large || s > Math.min(...k.large) + 0.5) k.large = box; const was = boxes[i]; t.still = was && Math.abs(was.x - t.x) < 1 && Math.abs(was.y - t.y) < 1; });
      for (let i = 0; i < b.length; i++) for (let j = i + 1; j < b.length; j++) if (b[i].still && b[j].still) { const p = b[i], q = b[j], g = Math.round(Math.max(p.x - q.x - q.w, q.x - p.x - p.w, p.y - q.y - q.h, q.y - p.y - p.h)); if (T.gap === null || g < T.gap) T.gap = g; }
      boxes = b; }
    const c = still.filter((t) => t.choice && !t.e.classList.contains('key-zone')); for (const t of c) { const k = T.kinds['choice:' + t.kind]; k.most = Math.max(k.most, c.filter((q) => q.kind === t.kind).length); }
    for (let i = 0; i < c.length; i++) for (let j = i + 1; j < c.length; j++) { if (c[i].e.contains(c[j].e) || c[j].e.contains(c[i].e)) continue; const a = c[i].r, b = c[j].r, dx = Math.max(a.left - b.right, b.left - a.right), dy = Math.max(a.top - b.bottom, b.top - a.bottom), g = Math.max(dx, dy); if (T.gap === null || g < T.gap) T.gap = Math.round(g); }
    last = now; }, 120); return true; })()`;

export const ACT_S = 1;
/** window.__hand: from the start tap to the finale, how long the hand had nothing to do, and how many answers were given with at least two
 * live options. What the page can tell us:
 * - nothing to do = input is locked, or not yet open, or (in a game built from page elements) nothing touchable is on the screen.
 *   A canvas game, or a real-time game that keeps moving after the answer, looks busy to this: for those the share is a FLOOR
 *   (for canvas games only locked time is counted).
 * - the play scripts answer the instant they may, which would leave no time at all for playing. So every answer is given ACT_S seconds of
 *   open time if it had less (section 1: a word takes "a second or more to act on"). `nothingRobot` is the raw share without that.
 * - an answer = a lock that begins while input was open; its options are the answers that were live just before.
 * In a game that calls shell.decision() (window.__feelLocks.decisions) the counts are exact instead:
 * - a real decision = one that was answered, with two or more options, not marked by: 'none';
 * - nothing to do = every stretch with no decision open and no busy hand (shell.hand()). A decision nobody answered closes when the next one opens.
 * A game that only notes its answers afterwards (entries with no `at`: The Hungry Window) gets the exact count and the estimated idle time. */
export const handSource = (game) => `(() => { const canvas = ${CANVAS.has(game)}, now = () => performance.now(), H = window.__hand = { t0: now(), last: now(), nothing: 0, lockedMs: 0, emptyMs: 0, beforeMs: 0, opened: false, sawChoice: false, answers: [], end: null }; let live = 0, choices = 0;
  const lockedNow = () => document.body.classList.contains('locked'); let was = lockedNow();
  const look = () => { if (H.end !== null) return; const n = now(), d = n - H.last; H.last = n; if (document.querySelector('.finale')) { H.end = n; return; }
    const l = lockedNow(); if (!l) { const v = window.__live().filter((t) => !t.shell); live = v.length; choices = v.some((t) => t.choice) ? v.filter((t) => t.choice).length : v.length; if (choices) H.sawChoice = true; if (live || document.querySelector('.ear.listening')) H.opened = true; }
    if (l) { H.lockedMs += d; H.nothing += d; } else if (!H.opened && !canvas) { H.beforeMs += d; H.nothing += d; } else if (!canvas && H.sawChoice && !live) { H.emptyMs += d; H.nothing += d; } };
  setInterval(look, 60);
  new MutationObserver(() => { const l = lockedNow(); if (l === was) return; if (l && H.end === null) H.answers.push({ t: Math.round(now() - H.t0), options: canvas ? null : choices }); look(); was = l; }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  return true; })()`;
export const HAND_READ = `(() => { const H = window.__hand, stop = H.end ?? performance.now(), raw = stop - H.t0, turns = window.__feel?.turns ?? 0;
  const D = window.__feelLocks?.decisions ?? [], list = D.length ? D.filter((d) => d.at !== null && (Array.isArray(d.options) ? d.options.length : d.options) >= 2 && d.by !== 'none') : null;
  const timed = D.filter((d) => 'at' in d), hands = window.__feelLocks?.hand ?? [], given = timed.filter((d) => d.at !== null).length; let nothing = H.nothing;
  if (timed.length) { // exact: what is left when every open decision and every busy stretch of the hand is taken out
    const busy = [...timed.map((d, i) => [d.t, d.at ?? timed[i + 1]?.t ?? stop]), ...hands.map((h, i) => [h.t, h.busy ? hands[i + 1]?.t ?? stop : h.t])].map(([a, b]) => [Math.max(a, H.t0), Math.min(b, stop)]).filter(([a, b]) => b > a).sort((a, b) => a[0] - b[0]);
    let upTo = H.t0, open = 0; for (const [a, b] of busy) { if (b > upTo) { open += b - Math.max(a, upTo); upTo = b; } } nothing = raw - open; }
  const end = nothing + Math.max(raw - nothing, ${ACT_S * 1000} * (timed.length ? given : Math.max(H.answers.length, turns))), min = end / 60000, r1 = (x) => Math.round(x * 10) / 10, pc = (x) => Math.round(100 * x / end);
  const answers = H.answers.filter((a) => a.options === null || a.options >= 2).length, guess = [answers, turns].filter((n) => n > 0);
  return { nothingShare: pc(nothing), nothingExact: timed.length > 0, nothingLocked: pc(H.lockedMs), nothingEmpty: pc(H.emptyMs), nothingBefore: pc(H.beforeMs), nothingRobot: Math.round(100 * nothing / raw), nothingSecs: r1(nothing / 1000), lengthSecs: r1(end / 1000),
    answersWithOptions: answers, answers: H.answers.length, finishedTurns: turns, realDecisions: list ? list.length : null, realDecisionsPerMin: list ? r1(list.length / min) : null,
    decisionsLow: guess.length ? r1(Math.min(...guess) / min) : null, decisionsHigh: guess.length ? r1(Math.max(...guess) / min) : null }; })()`;

/** One headless Chrome with one page, driven over its debugging port. */
export async function openPage({ width = 430, height = 932, args = process.env.CHROME_ARGS ? process.env.CHROME_ARGS.split('|') : process.platform === 'darwin' ? ['--use-angle=metal', '--enable-gpu'] : ['--enable-unsafe-swiftshader'] } = {}) {
  const port = 20000 + Math.floor(Math.random() * 20000), profile = fs.mkdtempSync(path.join(os.tmpdir(), 'devcheck-'));
  const chrome = spawn(process.env.CHROME_PATH || (process.platform === 'darwin' ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' : 'C:/Program Files/Google/Chrome/Application/chrome.exe'),
    ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, '--no-first-run', '--no-default-browser-check', '--mute-audio', '--autoplay-policy=no-user-gesture-required', `--window-size=${width},${height}`, ...args, 'about:blank'], { stdio: 'ignore' });
  const gone = new Promise((r) => chrome.once('exit', r));
  const close = async () => { chrome.kill(); await Promise.race([gone, sleep(4000)]); try { fs.rmSync(profile, { recursive: true, force: true, maxRetries: 3 }); } catch {} };
  let url; for (let i = 0; i < 80 && !url; i++) { try { url = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((t) => t.type === 'page')?.webSocketDebuggerUrl; } catch {} if (!url) await sleep(250); }
  if (!url) { await close(); throw new Error('Chrome did not expose a debug target'); }
  const ws = new WebSocket(url); await new Promise((r) => ws.addEventListener('open', r, { once: true }));
  let seq = 0; const pending = new Map(), errors = [];
  ws.addEventListener('message', (e) => { const m = JSON.parse(e.data); if (m.id) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p?.reject(new Error(m.error.message)) : p?.resolve(m.result); } else if (m.method === 'Runtime.exceptionThrown') errors.push((m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text).slice(0, 200)); });
  ws.addEventListener('close', () => { for (const p of pending.values()) p.reject(new Error('Chrome went away')); pending.clear(); });
  const send = (method, params = {}) => new Promise((resolve, reject) => { const id = ++seq; pending.set(id, { resolve, reject }); ws.send(JSON.stringify({ id, method, params })); });
  const ev = async (expression) => { const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
  await send('Page.enable'); await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: true }); await send('Emulation.setTouchEmulationEnabled', { enabled: true });
  return { send, ev, errors, close: async () => { ws.close(); await close(); }, shot: async (file) => fs.writeFileSync(file, Buffer.from((await send('Page.captureScreenshot', { format: 'png' })).data, 'base64')) };
}
