// Fast mode for the play scripts (SPEED=25 node tools/devcheck/check.mjs ...). check.mjs puts this in the page before any of its own scripts.
// It takes the page's clocks away and moves them itself, one 60th of a second at a time, as fast as the machine can (at most `speed` times real
// time). So the page never sees a long or a skipped frame: every timer, animation frame and sound still comes in its order and at its page time,
// and a wait or a limit written in a play script means the same page time as before. Work that really takes time (loading, decoding) is given
// real time: while something is loading the page's clock runs at the speed of the wall clock.
//   clocks held: performance.now, Date, event.timeStamp, setTimeout, setInterval, requestAnimationFrame, requestIdleCallback, CSS animations and
//                transitions, element.animate(), SVG animation, Web Audio (currentTime, "ended"), <audio> and <video>. Frames inside the page too.
//   not here:    nothing sounds (a level meter or a microphone hears silence), and frame times say nothing about speed. A script that measures
//                those carries a line `// @realtime` (README, "Test").
// The same idea, one picture at a time and with the sound mixed: tools/film/inject.js.
((cfg) => {
  let boss = null; try { if (window.top !== window) boss = window.top.__fast ?? null; } catch {} // a frame of the same site is moved by the page it is in
  const realTimeout = window.setTimeout.bind(window), realRAF = window.requestAnimationFrame.bind(window), realNow = performance.now.bind(performance), RealDate = Date;
  const GRAIN = 1000 / 60, epoch = RealDate.now(), born = boss ? boss.V() : 0;
  let V = 0, now = 0, creep = 0, told = 0, holds = 0, slowly = 0, pinged = null, net = 0, pending = 0; // V: where the clock has got to; now: what the page is told (a timer sees the moment it was due)
  const clock = () => (told = Math.max(told, now + (creep += 0.0005))); // a loop that waits for the clock must end, so every look moves it a little
  const getter = (o, k, get, set) => Object.defineProperty(o, k, { configurable: true, get, ...(set ? { set } : {}) });

  // ---- clocks
  performance.now = clock;
  const date = () => epoch + Math.floor(clock());
  window.Date = new Proxy(RealDate, { construct: (T, a, N) => Reflect.construct(T, a.length ? a : [date()], N === window.Date ? T : N), apply: () => new RealDate(date()).toString(), get: (T, k) => (k === 'now' ? date : Reflect.get(T, k)) });
  const seen = new WeakMap(); getter(Event.prototype, 'timeStamp', function () { if (!seen.has(this)) seen.set(this, clock()); return seen.get(this); });
  let ids = 1, depth = 0; const timers = new Map(), frames = new Map();
  const later = (fn, ms, args, every) => { const id = ids++, level = depth + 1, d = Math.max(level > 5 ? 4 : 0, +ms || 0); timers.set(id, { id, due: now + d, fn, args, level, every: every ? Math.max(4, d) : 0 }); return id; };
  window.setTimeout = (fn, ms, ...a) => later(fn, ms, a, false); window.setInterval = (fn, ms, ...a) => later(fn, ms, a, true);
  window.clearTimeout = window.clearInterval = (id) => { timers.delete(id); };
  window.requestAnimationFrame = (fn) => { const id = ids++; frames.set(id, fn); return id; }; window.cancelAnimationFrame = (id) => { frames.delete(id); };
  window.requestIdleCallback = (fn) => later(() => fn({ didTimeout: false, timeRemaining: () => 10 }), 1, [], false); window.cancelIdleCallback = window.clearTimeout;
  const call = (fn, ...a) => { try { typeof fn === 'function' ? fn(...a) : (0, eval)(fn); } catch (e) { reportError(e); } };

  // ---- waiting for real work
  const lane = new MessageChannel(), queue = []; lane.port1.onmessage = () => queue.shift()?.(); const breath = () => new Promise((r) => { queue.push(r); lane.port2.postMessage(0); });
  const nap = (ms) => new Promise((r) => realTimeout(r, ms)), painted = (ms) => new Promise((r) => { realRAF(r); realTimeout(r, ms); });
  const busy = (p) => { pending++; const off = () => { pending--; }; p.then(off, off); return p; };
  const wrap = (o, k) => { const f = o?.[k]; if (f) o[k] = function (...a) { return busy(Promise.resolve(f.apply(this, a))); }; };
  wrap(window, 'fetch'); for (const k of ['arrayBuffer', 'blob', 'json', 'text']) wrap(Response.prototype, k); wrap(HTMLImageElement.prototype, 'decode'); wrap(window, 'createImageBitmap');
  wrap(BaseAudioContext.prototype, 'decodeAudioData'); for (const k of ['resume', 'suspend']) wrap(AudioContext.prototype, k); wrap(OfflineAudioContext.prototype, 'startRendering');
  const loading = () => pending > 0 || document.readyState !== 'complete' || document.fonts.status === 'loading';

  // ---- Web Audio: nothing is really played; a recording "ends" when the page's clock says it has
  const stateOf = Object.getOwnPropertyDescriptor(BaseAudioContext.prototype, 'state').get, timeOf = Object.getOwnPropertyDescriptor(BaseAudioContext.prototype, 'currentTime').get, live = new WeakMap(), playing = new WeakMap();
  const desk = (c) => { if (!(c instanceof AudioContext)) return null; let m = live.get(c); if (m) return m;
    live.set(c, m = { t: 0, last: now, on: stateOf.call(c) === 'running', sounds: new Set() });
    m.time = () => { if (m.on) m.t += (now - m.last) / 1000; m.last = now; return m.t; };
    m.arm = (s) => { timers.delete(s.timer); if (m.on && s.end < Infinity) s.timer = later(() => { m.sounds.delete(s); s.over = true; s.node.dispatchEvent(new Event('ended')); }, (s.end - m.time()) * 1000, [], false); };
    c.addEventListener('statechange', () => { m.time(); m.on = stateOf.call(c) === 'running'; for (const s of m.sounds) m.arm(s); }); return m; };
  const RealAC = window.AudioContext; window.AudioContext = new Proxy(RealAC, { construct: (T, a, N) => { const c = Reflect.construct(T, a, N === window.AudioContext ? T : N); desk(c); return c; } }); if (window.webkitAudioContext) window.webkitAudioContext = window.AudioContext;
  getter(BaseAudioContext.prototype, 'currentTime', function () { const m = this instanceof RealAC ? desk(this) : null; return m ? m.time() : timeOf.call(this); });
  getter(RealAC.prototype, 'outputLatency', () => 0); getter(RealAC.prototype, 'baseLatency', () => 0); RealAC.prototype.getOutputTimestamp = function () { return { contextTime: this.currentTime, performanceTime: now }; };
  const starts = (proto, lengthOf) => { const real = proto.start; proto.start = function (...a) { const m = desk(this.context); if (!m) return real.apply(this, a); if (playing.has(this)) throw new DOMException("cannot call start more than once.", 'InvalidStateError');
    if (a.some((x) => x !== undefined && !(x >= 0))) return real.apply(this, a); // the browser's own complaint
    const t = Math.max(a[0] ?? 0, m.time()), s = { node: this, m, at: t, end: t + lengthOf(this, a) }; playing.set(this, s); m.sounds.add(s); m.arm(s); }; };
  starts(AudioBufferSourceNode.prototype, (n, [, from = 0, dur]) => { const rate = Math.abs(n.playbackRate.value * 2 ** (n.detune.value / 1200)) || 1e-9, whole = n.loop ? Infinity : Math.max(0, (n.buffer?.duration ?? 0) - from); return Math.min(whole, dur ?? Infinity) / rate; });
  starts(AudioScheduledSourceNode.prototype, () => Infinity);
  const realStop = AudioScheduledSourceNode.prototype.stop; AudioScheduledSourceNode.prototype.stop = function (when = 0) { const s = playing.get(this); if (!s) return realStop.call(this, when); if (s.over) return; s.end = Math.min(s.whole ??= s.end, Math.max(when, s.m.time())); s.m.arm(s); };

  // ---- <audio>, <video>: never really played; events and currentTime follow the clock
  const media = new WeakMap(), M = HTMLMediaElement.prototype, spot = Object.getOwnPropertyDescriptor(M, 'currentTime'), overOf = Object.getOwnPropertyDescriptor(M, 'ended').get, tell = (e, k) => e.dispatchEvent(new Event(k));
  const place = (e, s) => { const d = e.duration || Infinity, t = s.from + (now - s.t0) / 1000 * s.rate; return e.loop ? t % d : Math.min(d, t); };
  const halt = (e) => { const s = media.get(e); if (!s?.on) return; s.from = place(e, s); s.on = false; timers.delete(s.timer); };
  addEventListener('emptied', (ev) => { if (media.has(ev.target)) { halt(ev.target); media.delete(ev.target); } }, true); // another file was put in it
  M.play = function () { const e = this, turn = {}; let s = media.get(e); if (s?.on) return Promise.resolve();
    const has = e.readyState >= 1 ? Promise.resolve() : busy(new Promise((r, no) => { const bad = () => no(new DOMException('no sound', 'NotSupportedError')); e.addEventListener('loadedmetadata', r, { once: true }); e.addEventListener('error', bad, { once: true }); e.addEventListener('abort', bad, { once: true }); for (const c of e.querySelectorAll('source')) c.addEventListener('error', () => { if (e.networkState === 3) bad(); }, { once: true }); e.preload = 'auto'; if (e.networkState === 3 || e.networkState === 0 || e.error) e.load(); }));
    e.__turn = turn; tell(e, 'play');
    return has.then(() => { if (e.__turn !== turn) throw new DOMException('interrupted by pause()', 'AbortError'); s = media.get(e); if (!s) media.set(e, s = { from: spot.get.call(e) || 0 }); if (s.from >= e.duration) s.from = 0; Object.assign(s, { on: true, over: false, t0: now, rate: e.playbackRate || 1 }); tell(e, 'playing');
      const tick = () => { if (!s.on) return; tell(e, 'timeupdate'); if (!s.on) return; if (!e.loop && place(e, s) >= e.duration - 1e-4) { s.on = false; s.over = true; s.from = e.duration; tell(e, 'pause'); tell(e, 'ended'); return; } s.timer = later(tick, Math.min(100, e.loop ? 100 : (e.duration - place(e, s)) * 1000 / s.rate + 0.01), [], false); }; s.timer = later(tick, 0, [], false); }); };
  M.pause = function () { this.__turn = null; if (media.get(this)?.on) { halt(this); later(() => tell(this, 'pause'), 0, [], false); } };
  getter(M, 'paused', function () { return !media.get(this)?.on && !this.__turn || !!media.get(this)?.over; }); getter(M, 'ended', function () { const s = media.get(this); return s ? !!s.over : overOf.call(this); });
  getter(M, 'currentTime', function () { const s = media.get(this); return s ? (s.on ? place(this, s) : s.from) : spot.get.call(this); }, function (t) { const s = media.get(this); if (!s) { spot.set.call(this, t); return; } s.from = Math.max(0, Math.min(this.duration || Infinity, +t)); s.t0 = now; s.over = false; later(() => tell(this, 'seeked'), 0, [], false); });

  // ---- CSS animations, transitions, element.animate(): check.mjs has stopped the browser's own animation clock, so each is moved here
  const held = new WeakMap(), svgs = new WeakMap();
  /** True when one of them came to its end: its events are sent by the browser with the next picture, so the clock waits for that. */
  function moveAnimations() { let ended = false;
    for (const a of document.getAnimations()) { const h = held.get(a) ?? { last: V }; held.set(a, h); const by = V - h.last; h.last = V; if (a.playState !== 'running' || typeof (a.currentTime ?? 0) !== 'number' || !by) continue;
      const timing = a.effect?.getComputedTiming(), end = timing?.endTime ?? Infinity, was = a.currentTime ?? 0, t = Math.max(0, Math.min(end, was + by * a.playbackRate)); a.currentTime = t; ended ||= t >= end || t <= 0 || (was < timing?.delay && t >= timing.delay); }
    for (const s of document.querySelectorAll('svg')) if (!s.ownerSVGElement && s.querySelector('animate,animateTransform,animateMotion,set')) { if (!svgs.has(s)) { svgs.set(s, V); s.pauseAnimations(); } s.setCurrentTime((V - svgs.get(s)) / 1000); }
    return ended; }

  // ---- one step: 1/60 s of page time
  const inside = new Set();
  async function step(to) { V = to;
    for (;;) { let t = null; for (const x of timers.values()) if (x.due <= V + 0.001 && (!t || x.due < t.due)) t = x; if (!t) break; if (t.due > now) { now = t.due; creep = 0; } if (t.every) t.due = Math.max(now, t.due) + t.every; else timers.delete(t.id); depth = t.level; call(t.fn, ...t.args); depth = 0; await breath(); }
    now = V; creep = 0; const ended = moveAnimations(); const due = [...frames]; for (const [id, f] of due) if (frames.delete(id)) call(f, now); await breath(); return ended; }
  /** A frame that is closed or sent to another page in the middle of a step never finishes it: the page does not wait for that. */
  const unlessGone = (f, p) => { let over = false; const look = async () => { while (!over && !f.gone()) await nap(50); return false; }; return Promise.race([p.then((x) => { over = true; return x; }), look()]); };
  const all = async (to) => { let ended = await step(to); for (const f of inside) { if (f.gone()) { inside.delete(f); continue; } ended = await unlessGone(f, f.step(to - f.born)) || ended; } return ended; };
  const api = window.__fast = { V: () => V, inside, stats: { steps: 0, loading: 0, ended: 0, work: 0, paint: 0, ping: 0, held: 0 }, hold: () => { holds++; }, go: () => { holds = Math.max(0, holds - 1); }, pong: (n) => { net = n; pinged?.(); }, real: (on) => { slowly = Math.max(0, slowly + (on ? 1 : -1)); },
    /** The clock runs on for this long, then stops until the harness says go. */ rest: (ms) => new Promise((r) => { holds = 0; later(() => { holds = 1; r(); }, ms, [], false); }) };
  if (boss) { const me = { born, step, busy: loading, gone: () => { try { return !document.defaultView || window.closed; } catch { return true; } } }; boss.inside.add(me); return; }
  (async () => { let lag = 0, opened = false; for (;;) {
    if (!opened && V >= cfg.first && !loading()) { opened = true; holds++; api.open?.(); api.isOpen = true; } // the page has been up a while: wait for the harness
    if (holds) { const h = realNow(); await nap(3); api.stats.held += realNow() - h; continue; }
    // What the page asks of the network (an import() too, which nothing in the page can see) is known to the harness: it is asked every fourth step.
    if (api.stats.steps % 4 === 0 && window.__ping) { const h = realNow(); await new Promise((r) => { pinged = r; realTimeout(r, 500); window.__ping(''); }); api.stats.ping += realNow() - h; }
    const t = realNow(), slow = slowly > 0 || net > 0 || loading() || [...inside].some((f) => !f.gone() && f.busy()), ended = await all(V + GRAIN); api.stats.steps++; if (slow) api.stats.loading++;
    const p = realNow(); api.stats.work += p - t; if (ended) { api.stats.ended++; await painted(60); } else if (api.stats.steps % 4 === 0) await painted(8); api.stats.paint += realNow() - p;
    const spent = realNow() - t, want = GRAIN / (slow ? 1 : cfg.speed); lag = Math.max(-want, Math.min(slow ? 250 : 0, lag + spent - want)); if (lag < -2) await nap(-lag); // while loading, a long task (reading a big file) moves the clock on, as it would
  } })();
})(__CFG__);
