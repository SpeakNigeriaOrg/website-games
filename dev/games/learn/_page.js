// Speak Nigeria answer pages: sound for the buttons, the moving tune, the family builder and the one-minute game.
// The page works without this file (every recording has a native audio control). The game loads the shared engine
// only when it is tapped. No cookies, no trackers; the game tells the on-device learner model which words were met.
const D = JSON.parse(document.getElementById('pg')?.textContent || '{}'), $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
document.documentElement.classList.add('js');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, wait = (ms) => new Promise((r) => setTimeout(r, ms));
const M = (window.__page = { audioReadyMs: null, firstAudioMs: null, lastAudioMs: null, plays: 0 });

// ---------------------------------------------------------------- one player for the page
const P = new Audio(); let token = 0, lit = null;
/** Play url (optionally only [from, to] seconds of it). onTime(t, dur) runs every frame. Resolves when it ends or is cut. */
function play(url, clip, onTime) {
  const mine = ++token, t0 = performance.now(), abs = new URL(url, location.href).href;
  return new Promise((done) => {
    let started = false;
    const end = () => { if (mine === token) P.pause(); done(mine === token); };
    const tick = () => {
      if (mine !== token) return done(false);
      if (!P.paused && P.currentTime > 0 && !started) { started = true; M.lastAudioMs = Math.round(performance.now() - t0); M.firstAudioMs ??= M.lastAudioMs; M.plays++; }
      const t = P.currentTime - (clip ? clip[0] : 0), dur = clip ? clip[1] - clip[0] : P.duration || 1;
      onTime?.(t, dur);
      if (P.ended || (clip && P.currentTime >= clip[1]) || (started && P.paused)) return end();
      requestAnimationFrame(tick);
    };
    if (P.src !== abs) P.src = abs;
    const go = () => { if (mine !== token) return done(false); try { P.currentTime = clip ? clip[0] : 0; } catch {} P.play().then(tick, () => done(false)); };
    P.readyState >= 1 ? go() : (P.addEventListener('loadedmetadata', go, { once: true }), P.addEventListener('error', () => done(false), { once: true }), P.load());
  });
}
const stop = () => { token++; P.pause(); };
/** A button's recording: its own data-a, or the native audio control beside it (the HTML names each file once). */
function srcOf(b) {
  if (b.dataset.a) return [b.dataset.a, b.dataset.c?.split(',').map(Number)];
  let n = b, au = null; for (let i = 0; i < 4 && n && !au; i++) { n = n.parentElement; au = n?.querySelector('audio'); }
  const [url, frag] = (au?.getAttribute('src') || '').split('#t='); return [url, frag ? frag.split(',').map(Number) : undefined];
}
const first = $('.answer [data-p]'); if (first) { P.addEventListener('canplaythrough', () => (M.audioReadyMs ??= Math.round(performance.now())), { once: true }); P.preload = 'auto'; P.src = new URL(srcOf(first)[0], location.href).href; } // the headline is ready before the first tap

/** The drawn tune follows the voice: bars light and a dot travels. */
function follow(svg) {
  if (!svg) return null;
  const segs = (svg.dataset.seg || '').split(';').filter(Boolean).map((s) => s.split(',').map(Number)), bars = $$('.sb', svg), dot = $('.dot', svg), timed = svg.dataset.timed === '1';
  return (t, dur) => {
    svg.classList.add('run');
    const n = segs.length, at = (i) => (timed ? [segs[i][0], segs[i][1]] : [dur * i / n, dur * (i + 1) / n]);
    let k = -1; for (let i = 0; i < n; i++) if (t >= at(i)[0]) k = i;
    bars.forEach((b, i) => b.classList.toggle('lit', i === k));
    if (dot && k >= 0) { const [a, b] = at(k), f = Math.min(1, Math.max(0, (t - a) / (b - a || 1))); dot.setAttribute('cx', segs[k][2] + (segs[k][3] - segs[k][2]) * f); dot.setAttribute('cy', segs[k][4]); }
  };
}
let presses = 0;
async function press(b) {
  if (b.dataset.seq && b.classList.contains('on')) { stop(); return; } // the slow sequence stops on a second tap; a single recording starts again
  const mine = ++presses; $$('.on').forEach((e) => e.classList.remove('on'));
  const host = b.closest('.it') || b; host.classList.add('on'); b.classList.add('on');
  if (b.dataset.seq) { // slowly: the syllable clips, one after another
    const urls = b.dataset.seq.split('|'), chips = $$('.syl', b.closest('section'));
    for (let i = 0; i < urls.length; i++) { chips.forEach((c, j) => c.classList.toggle('on', i === j)); if (!(await play(urls[i]))) break; if (!(await quiet(140))) break; }
    chips.forEach((c) => c.classList.remove('on'));
  } else {
    const svg = b.dataset.m ? document.getElementById(b.dataset.m) : null;
    const [url, clip] = srcOf(b); if (url) await play(url, clip, follow(svg));
    svg?.classList.remove('run');
  }
  if (mine === presses) { host.classList.remove('on'); b.classList.remove('on'); }
}
const quiet = async (ms) => { const mine = token; await wait(ms); return mine === token; };
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-p],[data-a],[data-seq]'); if (!b || b.closest('.game')) return;
  e.preventDefault(); press(b);
});

// ---------------------------------------------------------------- the family builder
const kin = $('.kin');
if (kin && D.kin) {
  const out = $('.kin-out', kin), draw = (sound) => {
    const key = ['age', 'side', 'sex'].map((n) => $(`input[name=${n}]:checked`, kin).value).join('|'), k = D.kin[key]; if (!k) return;
    out.innerHTML = `<img src="${k.i}" alt="" width="84" height="84"><div><b class="yo" lang="yo">${k.d}</b><span>${k.g}</span>${k.a ? `<button class="play sm" data-a="${k.a}">Hear it</button>` : `<span class="need">Recording needed</span>`}${k.x ? `<button class="play sm alt" data-a="${k.x.a}" style="margin-top:8px">In a sentence</button><span lang="yo" class="yo" style="margin-top:6px">${k.x.d}</span><span>${k.x.g}</span>` : ''}</div>`;
    if (sound && k.a) press($('[data-a]', out));
  };
  kin.addEventListener('change', () => draw(true)); draw(false);
}

// ---------------------------------------------------------------- the game: hear it, find it; then drum it and say it
const box = $('.game'), G = D.game;
if (box && G) {
  const go = $('.go', box), items = D.items;
  let E = null, loading = null, round = 0, starting = false;
  const load = () => (loading ??= import(new URL(G.engine, location.href).href).then((m) => { E = m; E.setPace(1); return m; }));
  go.addEventListener('pointerenter', load, { once: true }); // a head start where there is a mouse
  const begin = async () => { if (starting) return; starting = true; box.querySelector('.go')?.classList.add('on'); stop(); try { await load(); await E.audio.ctx.resume(); run(); } finally { starting = false; } };
  box.addEventListener('pointerdown', (e) => { if (e.target.closest('.go')) begin(); });
  box.addEventListener('click', (e) => { if (e.target.closest('.go') && !e.detail) begin(); }); // keyboard

  const el = (tag, cls, html = '') => { const n = document.createElement(tag); if (cls) n.className = cls; n.innerHTML = html; return n; };
  const say = (id) => { const it = items[id]; return (it.c ? play(it.a, it.c) : E.audio.play(it.a)).catch(() => {}); }; // a take that holds the word twice is played through its clean stretch
  const hush = () => { stop(); E.audio.stop(); };
  const burst = (node, n = 22) => { if (calm) return; const r = node.getBoundingClientRect(); E.confetti(r.left + r.width / 2, r.top + r.height / 2, n); };

  async function run() {
    const me = ++round, S = (window.__game = { phase: 'find', want: null, turn: 0, clean: 0, missed: 0, idx: 0, n: 0, done: false });
    const find = E.shuffle(G.find), turns = Math.min(5, find.length), q = new E.Queue(find.slice(0, turns)), says = G.say.slice(0, 3);
    E.audio.preload([...find, ...says].filter((id) => !items[id].c).map((id) => items[id].a));
    box.innerHTML = ''; box.classList.add('live');
    const beads = box.appendChild(el('div', 'beads', '<i></i>'.repeat(turns + says.length))), stage = box.appendChild(el('div', 'stage')), ear = box.appendChild(el('button', 'ear'));
    ear.setAttribute('aria-label', 'Hear it again');
    let bead = 0, idle = 0, nags = 0, again = () => {}; const back = new Set();
    const onScreen = () => { const r = box.getBoundingClientRect(); return r.bottom > 80 && r.top < innerHeight - 80 && !document.hidden; };
    const fill = () => beads.children[bead++]?.classList.add('f'), arm = () => { clearTimeout(idle); idle = setTimeout(() => { if (me !== round) return; if (!onScreen()) return arm(); if (nags++ < 3) again(); }, 6000); };
    ear.addEventListener('pointerdown', () => { E.sfx.tap(); again(); });
    box.scrollIntoView({ block: 'start', behavior: calm ? 'auto' : 'smooth' });

    // 1. hear it, find it: the choices are pictures only; a miss is gentle and the word comes back two turns later
    for (let id; (id = q.next()) != null; S.turn++) {
      const twin = (a, b) => (G.alike || []).some((g) => g.includes(a) && g.includes(b)), others = [];
      for (const x of E.shuffle(G.find.filter((x) => x !== id && !twin(x, id)))) if (!others.some((o) => twin(o, x))) others.push(x);
      const n = Math.min(others.length + 1, S.turn < 1 ? 2 : S.turn < 3 ? 3 : 4), choice = E.shuffle([id, ...others.slice(0, n - 1)]);
      S.want = id; S.n = n; nags = 0; stage.innerHTML = '';
      const grid = stage.appendChild(el('div', 'cards n' + n));
      again = () => { if (me !== round) return; hush(); ear.classList.add('on'); say(id).then(() => ear.classList.remove('on')); arm(); };
      await new Promise((next) => {
        let misses = 0, over = false;
        for (const c of choice) {
          const card = grid.appendChild(el('button', 'cd', `<img src="${items[c].i}" alt="" draggable="false"><b class="yo" lang="yo">${items[c].d}</b>`)); card.dataset.id = c;
          card.addEventListener('pointerdown', async () => {
            if (over || me !== round || card.classList.contains('no')) return; nags = 0; arm();
            if (c !== id) { // gentle: this picture says its own name quietly by fading, and the word is said again
              E.sfx.soft(); card.classList.add('no', 'shake'); if (!misses && !back.has(id)) { back.add(id); q.miss(); } if (++misses > 1) $(`[data-id="${id}"]`, grid).classList.add('shake'); again(); return;
            }
            over = true; hush(); E.sfx.pop(); setTimeout(() => E.sfx.cheer(), 90); card.classList.add('yes'); $$('.cd', grid).forEach((o) => o !== card && o.classList.add('dim'));
            burst(card); const clean = q.done() && !misses; if (clean) S.clean++; else S.missed++; fill(); E.memory.seen(id, clean, { kind: 'chosen', choices: n });
            const t = performance.now(); await Promise.race([wait(120).then(() => say(id)), wait(900)]); await wait(Math.max(0, 480 - (performance.now() - t))); next();
          });
        }
        again();
      });
      if (me !== round) return; // a newer round owns the box
    }

    // 2. drum it and say it: the voice shows the tune, then every touch of the drum is the next syllable at its height
    S.phase = 'say'; ear.remove();
    for (const id of says) {
      const it = items[id], syl = it.s, total = syl.at(-1)[3] ?? syl.length, pitch = { low: 0.8, mid: 1.05, high: 1.4 };
      S.want = id; S.idx = 0; S.n = syl.length; stage.innerHTML = '';
      stage.append(el('img', 'say-pic'), el('div', 'say-word yo', it.d)); $('.say-pic', stage).src = it.i; $('.say-word', stage).lang = 'yo';
      const pads = stage.appendChild(el('div', 'pads')), from = syl[0][2] ?? 0;
      const nodes = syl.map((s, i) => { const a = s[2] ?? i, b = s[3] ?? i + 1, p = pads.appendChild(el('div', 'pad yo t-' + s[1], s[0])); p.style.left = 100 * (a - from) / (total - from) + '%'; p.style.width = `calc(${100 * (b - a) / (total - from)}% - 4px)`; return p; });
      const drum = stage.appendChild(el('button', 'drum')), hint = stage.appendChild(el('p', 'hint', 'Listen to the tune'));
      drum.setAttribute('aria-label', 'Drum the next syllable');
      const light = (k) => nodes.forEach((p, i) => p.classList.toggle('lit', i === k));
      /** The recording, with each pad lit while its syllable sounds (measured times where we have them, even beats where not). */
      let gen = 0;
      const model = async () => {
        const live = ++gen, t0 = performance.now(), len = (it.c ? it.c[1] - it.c[0] : it.t) || 1, p = say(id); let on = true; p.then(() => (on = false));
        while (on && live === gen) { const t = (performance.now() - t0) / 1000; let k = -1; syl.forEach((s, i) => { if (t >= (s[2] ?? len * i / syl.length)) k = i; }); light(k); await wait(30); }
        if (live === gen) light(-1);
      };
      await new Promise((next) => {
        let mine = false, over = false;
        const turn = () => { mine = true; hint.textContent = 'Your turn: drum it and say it'; drum.classList.add('next'); nodes[S.idx]?.classList.add('next'); };
        again = () => {}; clearTimeout(idle);
        const hit = async (e) => {
          e.preventDefault(); if (me !== round) return;
          if (over) { E.sfx.drum(1.05); drum.classList.add('hit'); setTimeout(() => drum.classList.remove('hit'), 90); return; } // the drum always answers a touch, even while the voice is finishing
          if (!mine) { gen++; hush(); turn(); }
          const s = syl[S.idx]; E.sfx.drum(pitch[s[1]]); drum.classList.add('hit'); setTimeout(() => drum.classList.remove('hit'), 90);
          nodes.forEach((p) => p.classList.remove('next', 'lit')); nodes[S.idx].classList.add('lit'); nodes[S.idx].style.opacity = 1; S.idx++;
          if (S.idx < syl.length) { nodes[S.idx].classList.add('next'); return; }
          over = true; drum.classList.remove('next'); hint.textContent = ''; fill(); burst(drum, 16); E.memory.seen(id, true, { kind: 'shown' }); // any touch would do: nothing was asked
          await wait(260); await Promise.race([model(), wait(1500)]); next();
        };
        drum.addEventListener('pointerdown', hit); pads.addEventListener('pointerdown', hit);
        model().then(() => { if (!mine && !over) turn(); });
      });
      if (me !== round) return;
    }

    // 3. the ending
    S.phase = 'done'; S.done = true; clearTimeout(idle); stage.innerHTML = ''; E.sfx.win(); burst(beads, 50);
    const fin = stage.appendChild(el('div', 'fin', `<div class="stars">${'<i></i>'.repeat(3)}</div><div class="row"><button class="play go">Play again</button>${G.more ? `<a class="play" href="${G.more.href}">${G.more.name}</a>` : ''}${G.next ? `<a class="play" href="${G.next.href}">Next: ${G.next.name}</a>` : ''}</div>`));
    const lit = S.missed === 0 ? 3 : S.missed <= 2 ? 2 : 1; // three stars are for finding every word first time; nobody leaves with none
    $$('.stars i', fin).forEach((s, i) => { s.style.animationDelay = i * 0.15 + 's'; if (i >= lit) s.classList.add('dim'); });
  }
}
