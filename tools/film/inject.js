// Runs in the page before any of its own scripts (export.mjs puts it there). It takes the page's clocks away and hands them to the exporter:
// time stands still until __export.step(ms) moves it. fetch, image loading and decoding still happen in real time, and film time waits for them.
//   clocks held: performance.now, Date, setTimeout, setInterval, requestAnimationFrame, requestIdleCallback, document.timeline.currentTime,
//                CSS animations and transitions, element.animate(), SVG animation, Web Audio's currentTime, <audio>
//   sound:       every AudioContext is really an OfflineAudioContext, moved on in step with the film, so what comes out at the end is the page's
//                own mix, sample by sample: recordings, oscillators, gains, compressor. <audio> elements are logged and mixed in by ffmpeg.
((cfg) => {
  if (window.top !== window) return; // a frame inside the page keeps its own real clock; export.mjs warns
  const realSetTimeout = window.setTimeout.bind(window), realRAF = window.requestAnimationFrame.bind(window), realNow = performance.now.bind(performance), RealDate = Date;
  const epoch = RealDate.now(), warnings = new Set(), warn = (m) => warnings.add(m);
  let V = 0, now = 0, creep = 0, told = 0; // V: where the exporter has got to. now: what the page is told (a timer sees the moment it was due)
  // A loop that waits for the clock ("work for 5 ms") must end, so every look at the clock moves it by half a microsecond.
  const clock = () => (told = Math.max(told, now + (creep += 0.0005)));
  const hold = (o, k, get) => Object.defineProperty(o, k, { configurable: true, get });

  // ---- clocks
  performance.now = clock;
  window.Date = class Date extends RealDate { constructor(...a) { if (a.length) super(...a); else super(epoch + Math.floor(clock())); } static now() { return epoch + Math.floor(clock()); } };
  let seed = 20261223; Math.random = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; // the same film every time
  let ids = 1; const timers = new Map(), frames = new Map();
  const later = (fn, ms, args, every) => { const id = ids++, d = Math.max(0, +ms || 0); timers.set(id, { id, due: now + d, fn, args, every: every ? Math.max(1, d) : 0 }); return id; };
  window.setTimeout = (fn, ms, ...a) => later(fn, ms, a, false); window.setInterval = (fn, ms, ...a) => later(fn, ms, a, true);
  window.clearTimeout = window.clearInterval = (id) => { timers.delete(id); };
  window.requestAnimationFrame = (fn) => { const id = ids++; frames.set(id, fn); return id; }; window.cancelAnimationFrame = (id) => { frames.delete(id); };
  window.requestIdleCallback = (fn) => later(() => fn({ didTimeout: false, timeRemaining: () => 10 }), 1, [], false); window.cancelIdleCallback = window.clearTimeout;
  hold(document.timeline, 'currentTime', () => now);
  const call = (fn, ...a) => { try { typeof fn === 'function' ? fn(...a) : (0, eval)(fn); } catch (e) { reportError(e); } };

  // ---- waiting for real work
  const lane = new MessageChannel(), queue = []; lane.port1.onmessage = () => queue.shift()?.(); const wake = () => new Promise((r) => { queue.push(r); lane.port2.postMessage(0); });
  // On a machine short of memory Chrome has once, in 250 frames, never answered. Nothing here waits for one signal alone.
  const lost = {}, orLook = (p, name, arrived) => new Promise((r, no) => { let over = false; const end = () => { over = true; r(); }; p.then(end, (e) => { over = true; no(e); }); const look = () => { if (over) return; if (arrived()) { lost[name] = (lost[name] ?? 0) + 1; end(); } else realSetTimeout(look, 500); }; realSetTimeout(look, 3000); });
  const breath = () => orLook(wake(), 'message', () => true);
  let pending = 0; const busy = (p) => { pending++; const off = () => { pending--; }; p.then(off, off); return p; };
  const ignored = new WeakSet(), urlOf = new WeakMap();
  const realFetch = window.fetch; window.fetch = function (...a) { return busy(realFetch.apply(this, a)); };
  for (const k of ['arrayBuffer', 'blob', 'json', 'text']) { const f = Response.prototype[k]; Response.prototype[k] = function () { const p = busy(f.call(this)); if (k === 'arrayBuffer') p.then((b) => urlOf.set(b, this.url), () => {}); return p; }; }
  const imgDecode = HTMLImageElement.prototype.decode; HTMLImageElement.prototype.decode = function () { return busy(imgDecode.call(this)); };
  if (window.createImageBitmap) { const f = window.createImageBitmap; window.createImageBitmap = (...a) => busy(f.apply(window, a)); }
  const loading = () => pending > 0 || document.fonts.status === 'loading' || [...document.images].some((i) => !i.complete && i.loading !== 'lazy' && !ignored.has(i));
  async function settle() {
    const from = realNow(); await breath(); await breath();
    while (loading()) { await new Promise((r) => realSetTimeout(r, 2)); if (realNow() - from > cfg.patience) { warn('gave up waiting for something to load'); for (const i of document.images) if (!i.complete) ignored.add(i); pending = 0; break; } }
    await breath();
  }

  // ---- Web Audio
  const OAC = window.OfflineAudioContext, base = OAC?.prototype, stateOf = Object.getOwnPropertyDescriptor(BaseAudioContext.prototype, 'state').get, SR = 48000, contexts = [], log = [], fileOf = new WeakMap(), entryOf = new WeakMap(), out = new WeakMap();
  if (OAC) {
    const make = function AudioContext() {
      const c = new OAC(2, Math.ceil(cfg.maxSeconds * SR / 128) * 128, SR), me = { c, born: now, at: 0, n: contexts.length }; contexts.push(me);
      const stopped = base.suspend.call(c, 0); me.done = base.startRendering.call(c); busy(stopped);
      hold(c, 'state', () => 'running'); hold(c, 'baseLatency', () => 0); hold(c, 'outputLatency', () => 0);
      c.resume = async () => {}; c.close = async () => {}; c.suspend = async () => { warn('the page suspended its AudioContext; the exporter kept it running'); };
      c.getOutputTimestamp = () => ({ contextTime: c.currentTime, performanceTime: now });
      c.createMediaElementSource = () => { warn('createMediaElementSource: the element is mixed in directly, without the page\'s filters'); return c.createGain(); };
      return c;
    };
    make.prototype = base; window.AudioContext = window.webkitAudioContext = make;
    const dec = BaseAudioContext.prototype.decodeAudioData; BaseAudioContext.prototype.decodeAudioData = function (b, ok, no) { const url = urlOf.get(b), p = busy(dec.call(this, b)); p.then((x) => { fileOf.set(x, url ?? null); ok?.(x); }, (e) => no?.(e)); return p; };
    const con = AudioNode.prototype.connect; AudioNode.prototype.connect = function (to, ...a) { if (!out.has(this)) out.set(this, to); return con.call(this, to, ...a); };
    const chainGain = (n) => { let v = 1; for (let i = 0; n && i < 30; i++, n = out.get(n)) if (n instanceof GainNode) v *= n.gain.value; return v; };
    const note = (node, kind, when, offset, dur) => { const me = contexts.find((m) => m.c === node.context); if (!me) return; const t = me.born + Math.max(when || 0, node.context.currentTime) * 1000, b = node.buffer, url = b && fileOf.get(b);
      const x = { kind: url ? 'file' : kind, url: url ?? undefined, at: t, asked: now, offset: offset || 0, duration: b ? Math.min(dur ?? Infinity, b.duration - (offset || 0)) / (node.playbackRate?.value || 1) : undefined, rate: node.playbackRate?.value, loop: node.loop || undefined, gain: chainGain(node) }; log.push(x); entryOf.set(node, { x, me }); };
    const s1 = AudioBufferSourceNode.prototype.start; AudioBufferSourceNode.prototype.start = function (...a) { note(this, 'made in code (samples)', ...a); return s1.apply(this, a); };
    const s2 = OscillatorNode.prototype.start; OscillatorNode.prototype.start = function (...a) { note(this, 'made in code (oscillator)', a[0]); return s2.apply(this, a); };
    const stop = AudioScheduledSourceNode.prototype.stop; AudioScheduledSourceNode.prototype.stop = function (w) { const e = entryOf.get(this); if (e) e.x.duration = Math.min(e.x.duration ?? Infinity, Math.max(0, (e.me.born + Math.max(w || 0, this.context.currentTime) * 1000 - e.x.at) / 1000)); return stop.call(this, w ?? 0); };
  }
  async function moveSound() {
    for (const m of contexts) {
      const q = Math.ceil((V - m.born) / 1000 * SR / 128 - 1e-6) * 128; if (q <= m.at) continue; if (q >= m.c.length) { warn('longer than --max-seconds: the sound stops there'); continue; }
      const there = base.suspend.call(m.c, (q - 1) / SR); base.resume.call(m.c).catch(() => {}); await orLook(there, 'suspend', () => m.c.currentTime >= (q - 1) / SR && stateOf.call(m.c) === 'suspended'); m.at = q; // sound moves in blocks of 128 samples, 2.7 ms: never further from the picture than that
    }
  }

  // ---- <audio> (and the sound of <video>): never really played; its events and currentTime follow the film
  const media = new WeakMap(), M = HTMLMediaElement.prototype, real = Object.getOwnPropertyDescriptor(M, 'currentTime');
  const place = (e, s) => { const d = e.duration || Infinity, t = s.from + (now - s.t0) / 1000 * s.rate; return e.loop ? t % d : Math.min(d, t); };
  const halt = (e) => { const s = media.get(e); if (!s?.on) return; s.from = place(e, s); s.on = false; timers.delete(s.timer); s.entry.duration = (now - s.t0) / 1000; };
  M.play = function () {
    const e = this; if (e.tagName === 'VIDEO') warn('a <video> is on the page: its picture is not moved with the film');
    const has = e.readyState >= 1 ? Promise.resolve() : new Promise((r, no) => { e.addEventListener('loadedmetadata', r, { once: true }); e.addEventListener('error', () => no(new DOMException('no sound', 'NotSupportedError')), { once: true }); e.preload = 'auto'; e.load(); });
    return busy(has.then(() => { let s = media.get(e); if (s?.on) return; if (!s) media.set(e, s = { from: real.get.call(e) || 0 }); if (s.from >= e.duration) s.from = 0; Object.assign(s, { on: true, t0: now, rate: e.playbackRate || 1 });
      s.entry = { kind: 'element', url: e.currentSrc || e.src, at: now, asked: now, offset: s.from, duration: e.loop ? undefined : (e.duration - s.from) / s.rate, rate: s.rate, loop: e.loop || undefined, gain: e.muted ? 0 : e.volume }; log.push(s.entry);
      e.dispatchEvent(new Event('play')); e.dispatchEvent(new Event('playing')); const tick = () => { if (!s.on) return; e.dispatchEvent(new Event('timeupdate')); if (!e.loop && place(e, s) >= e.duration - 1e-4) { s.on = false; s.from = e.duration; e.dispatchEvent(new Event('ended')); return; } s.timer = later(tick, Math.min(100, e.loop ? 100 : (e.duration - place(e, s)) * 1000 / s.rate + 0.01), [], false); }; tick(); }));
  };
  M.pause = function () { if (media.get(this)?.on) { halt(this); this.dispatchEvent(new Event('pause')); } };
  Object.defineProperty(M, 'paused', { configurable: true, get() { return !media.get(this)?.on; } });
  Object.defineProperty(M, 'currentTime', { configurable: true, get() { const s = media.get(this); return s ? (s.on ? place(this, s) : s.from) : real.get.call(this); }, set(t) { const s = media.get(this), on = s?.on; if (on) halt(this); if (s) s.from = t; else media.set(this, { from: t }); if (on) this.play(); } });
  addEventListener('volumechange', (ev) => { if (media.get(ev.target)?.on) warn('an <audio> changed volume while playing: the mix keeps the volume it began with'); }, true);

  // ---- CSS animations, transitions, element.animate(), SVG
  const held = new WeakMap(), svgs = new WeakMap();
  function moveAnimations() {
    for (const a of document.getAnimations()) {
      let h = held.get(a); if (!h && a.playState === 'paused') continue; // paused by the page itself
      if (!h || a.playState === 'running') { const t = h ? +a.currentTime || 0 : a.playbackRate < 0 ? +a.currentTime || 0 : 0; h = { from: t, t0: h ? h.last : V }; held.set(a, h); a.pause(); }
      h.last = V; const t = h.from + (V - h.t0) * a.playbackRate, end = a.effect?.getComputedTiming().endTime ?? Infinity;
      if (a.playbackRate > 0 ? t >= end : t <= 0) { a.currentTime = a.playbackRate > 0 ? end : 0; a.finish(); } else a.currentTime = t; // finish(): its end events are sent
    }
    for (const s of document.querySelectorAll('svg')) if (!s.ownerSVGElement && s.querySelector('animate,animateTransform,animateMotion,set')) { if (!svgs.has(s)) { svgs.set(s, V); s.pauseAnimations(); } s.setCurrentTime((V - svgs.get(s)) / 1000); }
  }

  async function step(to) {
    while (V < to - 1e-6) {
      V = Math.min(to, V + cfg.grain); await moveSound(); await breath(); await breath(); // "ended" events of sounds that finished
      for (;;) { let t = null; for (const x of timers.values()) if (x.due <= V + 0.02 && (!t || x.due < t.due)) t = x; if (!t) break; now = Math.max(now, t.due); creep = 0; if (t.every) t.due += t.every; else timers.delete(t.id); call(t.fn, ...t.args); await breath(); if (loading()) await settle(); }
      now = V; creep = 0; if (loading()) await settle(); moveAnimations(); // one that began just now is held from now
    }
    const due = [...frames.values()]; frames.clear(); for (const f of due) call(f, now); await breath(); moveAnimations(); await settle(); moveAnimations(); return V;
  }
  const painted = () => new Promise((r) => { let n = 0; const go = () => { if (++n > 1) r(); }; realRAF(() => { go(); realRAF(go); }); realSetTimeout(r, 1000); });
  /** The page's own mix between two film times, as base64 of 32-bit floats, two channels. */
  async function sound(i, from, to) {
    const m = contexts[i]; m.buf ??= (base.resume.call(m.c), await m.done); const a = Math.max(0, Math.round((from - m.born) / 1000 * SR)), b = Math.min(m.buf.length, Math.round((to - m.born) / 1000 * SR)), n = Math.max(0, b - a), L = m.buf.getChannelData(0), R = m.buf.getChannelData(1), f = new Float32Array(n * 2);
    for (let k = 0; k < n; k++) { f[2 * k] = L[a + k]; f[2 * k + 1] = R[a + k]; } const u = new Uint8Array(f.buffer); let s = ''; for (let k = 0; k < u.length; k += 32768) s += String.fromCharCode.apply(null, u.subarray(k, k + 32768)); return btoa(s);
  }
  window.__export = { step, settle: async () => { await settle(); moveAnimations(); }, painted, sound, log, warnings: () => [...warnings, ...Object.entries(lost).map(([k, n]) => `Chrome lost ${n} "${k}" signal(s); the exporter looked for itself and went on`)], contexts: () => contexts.map((m) => ({ born: m.born, end: m.born + m.c.length / SR * 1000 })), get now() { return V; }, frames: () => document.querySelectorAll('iframe').length };
})(__CFG__);
