// What pack_sweep.mjs is made of: which games to open for a pack and with what (cellsOf), the instruments put into the page (HOOKS, LOOK),
// and one private Chrome per job (openChrome). Reads dev/games; changes nothing there.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { plan, layOut } from '../../dev/games/engine/learner.js';
import { loadFits, clash } from '../../dev/games/engine/fits.js';
import { PACKS, FIRST } from '../../dev/games/curriculum/packs.js';
import { sleep } from './measure.mjs';

const DAY = 864e5, read = (f) => JSON.parse(fs.readFileSync(new URL('../../dev/games/' + f, import.meta.url)));
export const content = read('content/content.json'), byId = Object.fromEntries(content.words.map((w) => [w.id, w]));
export const nodes = Object.fromEntries(read('curriculum/nodes.json').nodes.map((n) => [n.id, n]));
export const openPacks = PACKS.filter((p) => !['waiting', 'hidden'].includes(p.state));
export const keyOf = (f) => (f.mode ? `${f.game}:${f.mode}` : f.game);
const rng = (s) => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

// ---------------------------------------------------------------- the learner
const days = (now, l) => l.map((n) => Math.floor((now - n * DAY) / DAY));
/** Known well: not due, not shaky. */
const firm = (now) => ({ n: 6, clean: 6, missed: false, t: now - DAY, s: 10, jobs: { teach: 2, practice: 4 }, days: days(now, [5, 3, 1]), games: ['pond', 'fish'] });
/** Met twice, and slipping: the planner wants it back. */
const loose = (now) => ({ n: 2, clean: 2, missed: false, t: now - DAY, s: 0.8, jobs: { teach: 2 }, days: days(now, [2, 1]) });

/** Every open pack with every game that can take one of its words or patterns, opened as the pack planner would: { pack, game (rally:pictures),
 * dir, mode, via, kind, focus, review, level, job, nodes, memory, allowed, left }. Everything of the packs before this one is known. `via`:
 *   planner    plan() itself made this offer, with this game as the only one it could choose, for a learner in the middle of this pack
 *   planner(later)  the planner's own rule for the games kept for known words (the story, What People Say)
 *   registry   the planner would not send anyone here for this pack, but the game's rules take the words */
export async function cellsOf({ now = Date.now(), seed = 1 } = {}) {
  const fits = (await loadFits(byId, { more: true })).filter((f) => f.steered !== false), out = [], before = [];
  for (const p of openPacks) {
    const known = {}; for (const id of before) known[id] = firm(now);
    // what the layout puts first from elsewhere (parts of a compound, the words that open the pack)
    const pulls = layOut(p, nodes, known).items.filter((id) => !p.live.includes(id)); for (const id of pulls) known[id] = firm(now);
    for (const f of fits) {
      const mine = p.live.filter((id) => (byId[id] ? f.usable(byId[id]) : f.teaches.includes(id))), words = mine.filter((id) => byId[id]); if (!mine.length) continue;
      // only the packs so far: with later ones in the list the planner would go on to them when this one has nothing new
      const args = { nodes, packs: PACKS.slice(0, PACKS.indexOf(p) + 1), first: FIRST, byId, fits: [f], recent: [{ game: 'none', mode: null, kind: 'again', pack: p.id, strand: p.strand, fresh: [], at: now - 6e4 }], now, clash };
      const ask = (memory) => plan({ ...args, memory, rand: rng(seed) }).find((o) => o.pack === p.id && [...o.focus, ...o.nodes].some((id) => p.live.includes(id)));
      const rest = Object.fromEntries(p.live.filter((id) => !mine.includes(id)).map((id) => [id, firm(now)]));
      let memory, offer, via = 'planner';
      if (f.later) { memory = { ...known, ...Object.fromEntries(p.live.map((id) => [id, firm(now)])) };
        const l = f.now(memory, now).filter((id) => byId[id] && f.usable(byId[id])).sort((a, b) => words.includes(b) - words.includes(a)).slice(0, f.maxFocus);
        if (l.length < f.minFocus || !l.some((id) => words.includes(id))) continue; via = 'planner(later)'; offer = { kind: 'deep', job: f.job, level: 3, focus: l, review: [], nodes: [], fresh: [] };
      } else {
        memory = { ...known, ...rest }; offer = ask(memory); // a first meeting, once the pack's other words are behind
        if (!offer) { memory = { ...memory, ...Object.fromEntries(mine.map((id) => [id, loose(now)])) }; offer = ask(memory); } // else coming back to them
        if (!offer) { if (!words.length) continue; via = 'registry'; const focus = []; for (const id of words) if (focus.length < Math.min(4, f.maxFocus ?? 4) && !focus.some((q) => clash(q, id, f))) focus.push(id); offer = { kind: 'again', job: f.job, level: 1, focus, review: [], nodes: [], fresh: [] }; }
      }
      out.push({ pack: p.id, strand: p.strand, game: keyOf(f), dir: f.game, mode: f.mode, via, kind: offer.kind, focus: offer.focus, review: offer.review, level: offer.level, job: offer.job, nodes: offer.nodes, fresh: offer.fresh, memory,
        allowed: [...new Set([...before, ...pulls, ...p.items, ...offer.focus, ...offer.review])].filter((id) => byId[id]) });
    }
    for (const id of [...pulls, ...p.live]) if (!before.includes(id)) before.push(id);
  }
  return out;
}

// ---------------------------------------------------------------- in the page
/** Put in before any of the page's own code: the learner's memory, and a record of what is really played and drawn. */
export const hooks = ({ memory, village }) => `(() => { if (window.__sweep) return;
  try { if (!sessionStorage.getItem('__swept')) { sessionStorage.setItem('__swept', '1'); ${memory ? `localStorage.setItem('yo-games-memory-v1', ${JSON.stringify(JSON.stringify(memory))}); localStorage.setItem('yo-village-v1', ${JSON.stringify(JSON.stringify(village))});` : ''} } } catch {}
  const S = window.__sweep = { played: [], drawn: new Set(), seen: new Set(), decode: [], writes: 0, turns: 0, opened: 0, most: 0, sounds: 0, on: false };
  window.__shot = () => {}; window.__burst = () => {};
  const from = new WeakMap(), clip = new WeakMap(), ab = Response.prototype.arrayBuffer;
  Response.prototype.arrayBuffer = async function () { const b = await ab.call(this); from.set(b, this.url); return b; };
  const dec = BaseAudioContext.prototype.decodeAudioData;
  BaseAudioContext.prototype.decodeAudioData = function (b, ok, no) { const url = from.get(b); const p = dec.call(this, b); p.then((r) => { if (url) clip.set(r, url); }, (e) => S.decode.push((url ?? 'unknown clip') + ': ' + e.message)); if (ok || no) p.then(ok, no); return p; };
  const start = AudioBufferSourceNode.prototype.start; AudioBufferSourceNode.prototype.start = function (...a) { const u = this.buffer && clip.get(this.buffer); if (S.on && u) S.played.push(u); return start.apply(this, a); };
  const play = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { if (S.on && this.currentSrc + this.src) S.played.push(this.currentSrc || this.src); return play.call(this); };
  const draw = CanvasRenderingContext2D.prototype.drawImage; CanvasRenderingContext2D.prototype.drawImage = function (i, ...a) { if (S.on && i instanceof HTMLImageElement && i.src.includes('/content/img/') && this.canvas.isConnected && this.globalAlpha > 0.05) S.drawn.add(i.src); return draw.call(this, i, ...a); };
  const set = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (S.on && k === 'yo-games-memory-v1') S.writes++; return set.call(this, k, v); };
})();`;
/** After liveSource(game): looks at the screen four times a second. most: the most things that could be touched at once while input was open. */
export const LOOK = `(() => { const S = window.__sweep; S.on = true; const PIC = /content\\/img\\/[^"')]+/;
  S.look = () => { if (document.querySelector('.start-overlay')) return; if (document.querySelector('.finale')) { S.finale = true; return; }
    if (!document.body.classList.contains('locked')) { S.opened++; const l = window.__live().filter((t) => !t.shell); S.most = Math.max(S.most, l.length, window.__targetsNow().length); }
    for (const e of document.querySelectorAll('body *')) { const src = e.tagName === 'IMG' ? e.src : e.tagName === 'image' ? e.getAttribute('href') : e.style?.backgroundImage; const m = src && src.match(PIC); if (!m || S.seen.has(m[0])) continue;
      const r = e.getBoundingClientRect(); if (r.width > 8 && r.height > 8 && r.right > 0 && r.bottom > 0 && r.left < innerWidth && r.top < innerHeight && e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) S.seen.add(m[0]); } };
  setInterval(S.look, 250); return true; })()`;
/** What there is to judge. words: the round's own list, where the game says it. */
export const READ = `(() => { const S = window.__sweep, g = window.__game; let words = null, phase = null; S.look?.(); try { const w = g?.words; if (Array.isArray(w)) words = w.map((x) => (typeof x === 'string' ? x : x?.id)).filter(Boolean); } catch {} try { phase = g?.phase ?? g?.state?.phase ?? null; } catch {}
  const c = [...document.querySelectorAll('canvas')].some((e) => { const r = e.getBoundingClientRect(); return r.width > 200 && r.height > 200; });
  return { startShowing: !!document.querySelector('.start-overlay'), game: !!g, words, phase: typeof phase === 'object' ? null : phase, played: [...new Set(S.played)], seen: [...S.seen], drawn: [...S.drawn], decode: S.decode, writes: S.writes, opened: S.opened, most: S.most, canvas: c,
    strip: document.querySelectorAll('.progress-strip .slot, #slots > .slot').length, filled: document.querySelectorAll('.progress-strip .slot.filled, #slots > .slot.filled').length, finale: !!S.finale || !!document.querySelector('.finale'), locked: document.body.classList.contains('locked'), path: location.pathname }; })()`;

// ---------------------------------------------------------------- Chrome
/** One Chrome of our own on this port, with an empty profile; a port that already answers is somebody else's and is passed over. */
export async function openChrome(port, step = 20) {
  const free = async (p) => { try { await fetch(`http://127.0.0.1:${p}/json/version`, { signal: AbortSignal.timeout(1500) }); return false; } catch (e) { return e.cause?.code === 'ECONNREFUSED'; } };
  while (!(await free(port))) port += step;
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'packsweep-')), args = process.env.CHROME_ARGS ? process.env.CHROME_ARGS.split('|') : ['--enable-unsafe-swiftshader'];
  const chrome = spawn(process.env.CHROME_PATH || (process.platform === 'darwin' ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' : 'C:/Program Files/Google/Chrome/Application/chrome.exe'),
    ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, '--no-first-run', '--no-default-browser-check', '--disable-gpu', '--mute-audio', '--autoplay-policy=no-user-gesture-required',
      '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows', '--window-size=430,932', ...args, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  let dead = false; const gone = new Promise((r) => chrome.once('exit', () => { dead = true; r(); })), kill = () => { try { chrome.kill('SIGKILL'); } catch {} }; process.on('exit', kill);
  const close = async () => { kill(); await Promise.race([gone, sleep(4000)]); process.off('exit', kill); try { fs.rmSync(profile, { recursive: true, force: true, maxRetries: 3 }); } catch {} };
  // the address is read from what our own child process prints, so it cannot be another browser's
  let at = null, said = ''; chrome.stderr.on('data', (d) => { if (!at) { said += d; at = said.match(/DevTools listening on (ws:\/\/\S+)/)?.[1] ?? null; } }); for (let i = 0; i < 240 && !at && !dead; i++) await sleep(125);
  if (!at) { await close(); throw new Error('Chrome did not expose a debug target'); }
  const ws = new WebSocket(at); await new Promise((r, no) => { ws.addEventListener('open', r, { once: true }); ws.addEventListener('error', () => no(new Error('no debugging socket')), { once: true }); });
  let seq = 0; const pending = new Map(), heard = new Map(), rejectAll = () => { dead = true; for (const p of pending.values()) p.reject(new Error('Chrome went away')); pending.clear(); };
  ws.addEventListener('close', rejectAll);
  ws.addEventListener('message', (e) => { const m = JSON.parse(e.data); if (m.id) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p?.reject(new Error(m.error.message)) : p?.resolve(m.result); } else heard.get(m.sessionId)?.(m); });
  const raw = (method, params = {}, sessionId) => new Promise((resolve, reject) => { if (dead) return reject(new Error('Chrome went away')); const id = ++seq; pending.set(id, { resolve, reject }); ws.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) })); });
  /** A page with storage of its own. on(message): every event of the page. */
  const page = async (on) => { const { browserContextId } = await raw('Target.createBrowserContext'), { targetId } = await raw('Target.createTarget', { url: 'about:blank', browserContextId, width: 430, height: 932 }), { sessionId } = await raw('Target.attachToTarget', { targetId, flatten: true });
    heard.set(sessionId, on); const send = (m, p) => raw(m, p, sessionId);
    const ev = async (expression, ms = 20000) => { const r = await Promise.race([send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }), sleep(ms).then(() => { throw new Error(`no answer from the page in ${ms / 1000} s`); })]); if (r.exceptionDetails) throw new Error((r.exceptionDetails.exception?.description || r.exceptionDetails.text).split('\n    at ')[0]); return r.result.value; };
    return { send, ev, close: async () => { heard.delete(sessionId); await raw('Target.disposeBrowserContext', { browserContextId }).catch(() => {}); } }; };
  return { page, close, port, get dead() { return dead; } };
}
