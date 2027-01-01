// Talking Drum. The voice says a word, the drum plays its tune, and you answer on your drum, in time.
// Rules: play.js. Words: words.js. Painting: scene.js, dancers.js. Sound: sound.js.
//   ?piece=1..6 or ?piece=dance   straight to it      ?still   the song moves only when window.__game.go(ms) says so
import { createShell, first as showMe } from '../engine/engine.js';
import { load, PIECES, FIRST, MORE } from './words.js';
import { Play, planPiece, planDance, starsFor, knownOf, windows, GAP, NIGHT } from './play.js';
import { makeScene, COL, LANE } from './scene.js';
import * as sound from './sound.js';

const $ = (id) => document.getElementById(id), Q = new URLSearchParams(location.search), STILL = Q.has('still'), yo = (s) => `<span lang="yo">${s}</span>`;
const scene = makeScene($('c')), S = scene.S, SAVE = 'dundun-v1', kept = (() => { try { return JSON.parse(localStorage.getItem(SAVE)) ?? {}; } catch { return {}; } })(); kept.stars ??= {}; kept.met ??= [];
const keep = () => { try { localStorage.setItem(SAVE, JSON.stringify(kept)); } catch { /* private window */ } };
let data = null, play = null, piece = 0, dance = false, t0 = 0, now = 0, tracks = [], moments = [], hops = [], lag = 0, told = new Set(), lastStroke = null, yard = 2, first = false;
const offs = [], images = new Map();
/** A word's picture, made small once and early: a big one unpacked in the middle of a bar would hold up the beat. */
const image = (w) => { if (!w?.image) return null; if (!images.has(w.id)) { const c = document.createElement('canvas'), i = new Image(); images.set(w.id, c); c.width = 0; i.crossOrigin = 'anonymous'; i.src = w.image; i.decode().then(() => { const k = Math.min(1, 340 / Math.max(i.naturalWidth, i.naturalHeight)); c.width = Math.round(i.naturalWidth * k); c.height = Math.round(i.naturalHeight * k); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); c.url = c.toDataURL(); }).catch(() => {}); } return images.get(w.id); };

// ------------------------------------------------------------------ what they are playing on
/** 'keys', 'pointer' or 'touch': how the last stroke was made. Each has its own pace, because each is a different instrument. */
let hand = matchMedia('(any-hover: hover) and (any-pointer: fine)').matches ? 'keys' : 'touch'; const laptop = hand === 'keys'; S.laptop = laptop;
/** The keys, left to right for low to high, where the left hand rests (so the right can stay on a trackpad). J K L, 1 2 3 and the arrows play too. Named as this keyboard names them. */
const CAPS = { low: 'A', mid: 'S', high: 'D' }; if (laptop) { S.caps = CAPS; navigator.keyboard?.getLayoutMap?.().then((m) => { for (const [t, k] of [['low', 'KeyA'], ['mid', 'KeyS'], ['high', 'KeyD']]) CAPS[t] = (m.get(k) ?? CAPS[t]).toUpperCase(); if ($('page').className === 'title') $('how').innerHTML = how(); }).catch(() => {}); }
const key = (t) => (laptop ? ` <kbd>${CAPS[t]}</kbd>` : ''), how = () => (laptop ? `Three keys play the drum: <kbd>${CAPS.low}</kbd> low, <kbd>${CAPS.mid}</kbd> middle, <kbd>${CAPS.high}</kbd> high.<br><small>No keys to hand? Point high, middle or low, and click.</small>` : 'Tap the three drums with your thumbs: high, middle, low.');

// ------------------------------------------------------------------ what is said in English
const HOW = { low: (s) => `The mark on ${yo(s)} leans down: strike it low.${key('low')}`, high: (s) => `The mark on ${yo(s)} leans up: strike it high.${key('high')}`, mid: (s) => `No mark on ${yo(s)}: strike the middle.${key('mid')}` };
/** By ear there was no mark to see: now there is. */
const WAS = { low: (s) => `${yo(s)} is a low one: see its mark lean down? Try again.${key('low')}`, high: (s) => `${yo(s)} is a high one: see its mark lean up? Try again.${key('high')}`, mid: (s) => `${yo(s)} is in the middle: no mark. Try again.${key('mid')}` };
const TOUCH = { low: (w) => `The mark on ${yo(w)} leans down, and so does the voice. Strike it <b>low</b>.${key('low')}`, high: (w) => `Now up, for ${yo(w)}. Strike it <b>high</b>.${key('high')}`, mid: (w) => `No mark on ${yo(w)}: the voice rests in the <b>middle</b>.${key('mid')}<br>Same letters as ${yo(data.words.get('mu_take').display)}, but another word.` };
const NEW = { which: 'The drum is saying one of these. Try its tune on your drum, then choose.', same: 'Which word is the drum saying now?', count: 'Here comes the beat…', solo: 'The drum is yours. Play a word you know, and see if they hear it!', rest: 'Strike the drum when you are ready.', ear: 'How did its tune go? Take your time.', pair: 'Play them both. Take your time.', marks: 'Which way do the marks lean? Take your time.', see: 'Find the tune. Take your time.', empty: 'Everybody has gone home.', dawn: 'Morning! You kept them dancing all night.' };
/** What is new, said over a bar or two of the band before it is asked for. */
const TELL = { see: 'Here comes the beat. Hear the word, then find its tune. The band waits for you.', marks: 'Now read the marks on top: down is low, up is high, none is middle. (The dots underneath are not part of the tune.)', ear: 'Next, only the voice. You know these words: how do their tunes go?', pair: 'Now two words in one breath.' };
/** What stands under the word while the player answers: the latest thing that is true of their playing. */
function note(u, html, s) { u.note = s; say(html); }
function say(html, you = false) { const e = $('say'); if (e.dataset.html === html) return; e.dataset.html = html; e.innerHTML = html; e.classList.toggle('you', you); }
const pic = (w) => image(w)?.url ?? w.image;
function card(w, { sound: only = false } = {}) {
  const c = $('card'); c.hidden = !w || only; if (c.hidden) return; c.className = w.line ? 'line' : w.pair ? 'pair' : ''; const one = (q) => `${q.image ? `<img src="${pic(q)}" alt="">` : ''}<div><b class="word" lang="yo">${q.display}</b><span class="gloss">${q.gloss}</span></div>`;
  c.innerHTML = w.pair ? w.parts.map((q) => `<div class="part">${one(q)}</div>`).join('') : one(w);
}

// ------------------------------------------------------------------ the song: sounds are laid down a little ahead, pictures come when they are heard
/** A turn is settled: its sounds and its moments on screen. */
function ready(u) { if (asks(u)) u.options.forEach(image); tracks.push({ u, step: 0, v: 0, d: 0 }); }
function layDown() { // sound, 0.14 s ahead of the speaker
  if (STILL) return; const until = sound.ctx.currentTime - t0 + 0.14;
  for (const k of tracks) { const { u } = k, b = u.beat, late = (t) => t0 + t;
    if (!/touch|rest|empty/.test(u.kind)) for (;;) { const t = u.start + k.step * b / 4 + (k.step % 2 ? b * 0.03 : 0); if (t >= until || t >= u.end - 0.001) break; const beat = k.step / 4, timed = u.timedAt !== undefined, open = u.kind === 'word' && t >= u.openAt; if (!u.asleep) sound.groove(late(t), k.step % 16, S.level = play.level, open || /which|same|solo/.test(u.kind), timed && t >= u.timedAt - b && t < u.timedAt - 0.01, open && !timed); k.step++; }
    while (k.v < u.layout.voice.length && u.start + u.layout.voice[k.v].at * b < until) { const v = u.layout.voice[k.v++]; sound.voice(v.item, late(u.start + v.at * b)); }
    if (!asks(u)) while (k.d < u.layout.drum.length && u.start + u.layout.drum[k.d].at * b < until) { const d = u.layout.drum[k.d++]; sound.call(d.tone, u.layout.drum[k.d - 2]?.tone ?? null, late(u.start + d.at * b)); }
    else { k.bar ??= 0; const w = barWord(u, k.bar), n = w ? w.tones.length : 0; if (u.done) continue; k.i ??= 0; const t = u.start + (k.bar * u.layout.bar + k.i * u.unit) * b; if (t < until) { if (n && k.i < n) { sound.call(w.tones[k.i], w.tones[k.i - 1] ?? null, late(t), 0.95); k.i++; } if (!n || k.i >= n) { k.bar++; k.i = 0; } } }
  }
  tracks = tracks.filter((k) => k.u.end > now - 0.5);
}
const asks = (u) => /which|same/.test(u?.kind);
/** What an ear gets of a recording: which one it is, where it starts and how far each step goes, in semitones as measured. Never its spelling. */
const voiceLog = (w) => ({ voice: (w.audio.match(/([0-9a-f]{6})[0-9a-f-]*\.mp3$/) ?? [])[1], starts: +w.st[0].toFixed(1), steps: w.st.slice(1).map((s, i) => +(s - w.st[i]).toFixed(1)) }), pitch = (tones) => tones.map((q) => sound.SEMIS[q]);
/** While the drum asks: the word it says in each bar. After a wrong guess it plays that word's own tune once, so the two can be heard side by side. */
const barWord = (u, bar) => u.says?.[bar] ?? u.item;

/** Show me first: a ring round the next drum to strike (or the card to choose), the first time a word comes up. What is shown is not counted (play.js, ringed), and the word comes back without it. */
function show(u) {
  const ids = (u.item.parts ?? [u.item]).map((w) => w.id), pad = (tone) => { const [a, top, w] = scene.L.pads[0], h = scene.L.padH; return { x: a, y: top + ['high', 'mid', 'low'].indexOf(tone) * h + 3, w, h: h - 6 }; };
  return showMe.ask(ids, () => { if (play?.turn !== u || u.done) return null; if (u.kind === 'which') { const i = S.cards?.findIndex((c) => c.item === u.item) ?? -1; if (i < 0 || now < u.start + u.item.tones.length * u.unit * u.beat) return null; const [X, Y, w, h] = scene.cardBox(i, S.cards.length); return { x: X - w / 2, y: Y - h / 2, w, h }; }
    const s = play.finding(u) && now >= u.openAt - 0.1 && u.strokes.find((q) => q.state === 'ahead'); return s ? pad(s.tone) : null; });
}
const lantern = (w, open, lane) => w.syl.map((text, i) => ({ text, tone: w.tones[i], at: lane === null ? LANE[w.tones[i]] : lane, open, state: 'ahead' }));
/** A turn begins: what hangs in the air, and everything that will happen in it, as [time, what to do]. */
function turn(u) {
  const b = u.beat, at = (q) => u.start + q * b, w = u.item; showMe.end(false); u.ringed = /^(word|which)$/.test(u.kind) && show(u); moments = []; hops = []; S.want = null; S.quiet = u.kind === 'touch'; S.yours = /touch|which|same|solo|rest/.test(u.kind); $('run').hidden = !($('done').hidden = u.kind !== 'solo'); S.cards = null; S.tint = u.help === 'see'; S.ball = null; for (const q of w?.parts ?? (w ? [w] : [])) { image(q); if (!STILL) sound.fetchVoice(q.audio); }
  $('bar').hidden = dance; $('bar').firstChild.style.width = `${Math.round((play.plan.progress ?? 0) * 100)}%`;
  if (u.kind === 'count') { scene.clear(); card(null); if (u.topic) kept.told = [...new Set([...(kept.told ?? []), u.topic])], keep(); if (first && !kept.begun) { kept.begun = true; keep(); } say(dance ? 'Keep them dancing till morning! Get a tune wrong and somebody goes home.' : TELL[u.topic] ?? NEW.count); return; }
  S.dawn = dance ? Math.min(1, play.turns.length / NIGHT) : 0;
  if (u.kind === 'dawn') { scene.clear(); card(null); S.yours = true; S.joy = 4.5; if (!STILL) sound.cheer(true); say(NEW.dawn, true); return; }
  if (u.kind === 'empty') { scene.clear(); card(null); $('run').hidden = false; say(NEW.empty); return; }
  if (u.kind === 'solo' || u.kind === 'rest') { scene.clear(); card(null); S.quiet = u.kind === 'rest'; say(NEW[u.kind], true); return; }
  const topic = w.pair ? 'pair' : u.help;
  if (asks(u)) { scene.clear(); card(null); S.cards = u.options.map((o) => ({ item: o, word: o.display, gloss: o.gloss, img: image(o) })); say(NEW[u.kind]); u.logged = -1; return; }
  scene.clear(); S.lanterns = lantern(w, u.shown, u.help === 'see' ? null : 0); card(w, { sound: u.help === 'ear' });
  const pulse = () => { const c = $('card'); c.classList.remove('pulse'); void c.offsetWidth; c.classList.add('pulse'); };
  u.layout.voice.forEach((v, i) => { moments.push([at(v.at), () => { sound.say({ t: now, ...voiceLog(v.item) }); pulse(); }]); if (u.help !== 'ear' && w.when) w.when.forEach((s, j) => moments.push([at(v.at) + s, () => { const l = S.lanterns[j]; if (l && l.state === 'ahead') l.flash = 0.8; }])); });
  if (u.kind === 'touch') { say(TOUCH[w.tones[0]](w.display)); moments.push([at(u.layout.voice[0].at) + 0.35, () => { S.want = w.tones[0]; }]); return; }
  u.layout.drum.forEach((d, i) => { hops.push([at(d.at), d.i, false]); moments.push([at(d.at), () => { if (!i) sound.say({ t: now, drum: pitch(w.tones) }); const l = S.lanterns[d.i]; if (l.state === 'ahead') { l.flash = 1; l.pop = 0.8; } scene.hit(d.tone); S.press = { tone: d.tone, a: 0.9 }; }]); });
  say(u.last ? 'One last time, all by ear.' : w.line && u.help === 'see' ? 'A whole sentence now.' : w.pair ? 'Two words. Listen…' : u.help === 'ear' ? 'Listen: only the voice.' : 'Listen…');
  moments.push([u.openAt - 0.1, () => { if (!play.finding(u) || u.note) return; S.yours = true; S.flash = 1; if (!u.taps) say(u.ringed ? 'Strike the drum with the ring round it. Take your time.' : NEW[topic], true); }]);
  if (first && u.help === 'see' && !w.line) moments.push([u.openAt + 1.2, () => { u.showMe = true; hint(u); }]);
  moments.sort((p, q) => p[0] - q[0]);
}
/** Light the drum that is wanted next: at the very start, and for somebody who has missed the same stroke twice. */
function hint(u) { const s = play.finding(u) && u.strokes.find((q) => q.state === 'ahead'); S.want = s && !showMe.showing && (u.showMe || s.tries > 1) ? s.tone : null; }
/** The tune is found: now the lanterns hang at their heights, and the ball counts two beats in and lands on each on the beat. */
function inTime(u) {
  const b = u.beat; hops = [[u.timedAt - 2 * b, -1, true], [u.timedAt - b, -1, true], ...u.strokes.filter((s) => s.rep === 1).map((s) => [s.at, s.i, true])]; moments.push([Math.max(now + 0.45, u.timedAt - 2 * b), () => { u.note = null; S.want = null; S.flash = 1; S.lanterns.forEach((l) => { l.state = 'ahead'; }); say('Now in time, with the ball!', true); }]); moments.sort((p, q) => p[0] - q[0]);
}
function ball() { // it lands on each lantern on the beat, and is on its way to the next in between; while the tune is being found it waits over the next one
  const u = play.turn, wait = play.finding(u) && now >= u.openAt - 0.3 && u.strokes.find((s) => s.state === 'ahead'); if (wait && S.lanterns[wait.i]) { const l = S.lanterns[wait.i], X = scene.spot(wait.i, S.lanterns.length)[0], y = (l.y ?? scene.laneY(l.at)) - scene.L.lh / 2 - 17 - Math.abs(Math.sin(S.beat * Math.PI)) * 9, o = S.ball ?? { x: X, y }; S.ball = { x: o.x + (X - o.x) * 0.2, y: o.y + (y - o.y) * 0.35, mine: true }; return; }
  if (!hops.length || !S.lanterns.length) { S.ball = null; return; } let i = hops.findIndex((h) => h[0] > now); if (i < 0) { if (now > hops.at(-1)[0] + 0.12) S.ball = null; return; }
  const n = S.lanterns.length, place = (h) => { const [px, w] = scene.spot(Math.max(0, h[1]), n), l = S.lanterns[Math.max(0, h[1])]; return h[1] < 0 ? [px - w * 0.62 - (scene.L.wide ? 20 : 6), scene.laneY(0) - 8] : [px, Math.min(l.y ?? 1e4, scene.laneY(l.at)) - scene.L.lh / 2 - 13]; };
  const z = hops[i], a = hops[i - 1]; if (!a) { if (z[0] - now > 0.5) { S.ball = null; return; } const [x, y] = place(z), q = (z[0] - now) / 0.5; S.ball = { x: x - q * 40, y: y - 90 * Math.sin(q * Math.PI * 0.5), mine: z[2] }; return; }
  const [x0, y0] = place(a), [x1, y1] = place(z), d = z[0] - a[0], q = (now - a[0]) / d; S.ball = { x: x0 + (x1 - x0) * q, y: y0 + (y1 - y0) * q - Math.min(64, 26 + 60 * d) * 4 * q * (1 - q) * 0.8, mine: z[2] }; S.ball.y = Math.max(S.ball.y, Math.min(y0, y1, scene.L.wide ? 74 : 178)); // clear of the words above
}
const words = (n) => `${n} word${n === 1 ? '' : 's'}`;
const tick = (text, x, y, cls = '') => { const e = document.body.appendChild(document.createElement('b')); e.className = 'tick ' + cls; e.textContent = text; e.style.left = x + 'px'; e.style.top = y + 'px'; setTimeout(() => e.remove(), 1150); };
function streak() { const e = $('streak'), n = play?.streak ?? 0; const text = dance ? words(play.right) : n >= 4 ? `${n} in a row` : ''; if (e.textContent !== text) { e.textContent = text; e.classList.remove('pop'); void e.offsetWidth; e.classList.add('pop'); } }

/** Too far from its beat to count, but it was struck, and that is what is said. */
const strayed = (u, s) => note(u, `Too ${s.stray < 0 ? 'early' : 'late'} for ${yo(S.lanterns[s.i].text)}. Wait for the ball, and strike as it lands.`, s);
const HAPPENS = {
  ready, turn,
  struck(s) {
    if (s.rep === 0) { const u = play.turn, l = S.lanterns[s.i], x = scene.spot(s.i, S.lanterns.length)[0], y = scene.laneY(LANE[s.tone]); l.open = true; l.at = LANE[s.tone]; l.pop = 1; l.state = 'right'; S.want = null; scene.spark(x, y, s.state === 'found' ? '#ffe08a' : COL[s.tone], s.state === 'found' ? 14 : 6); if (u.kind === 'word' && u.note && u.note.i === s.i) { u.note = null; say(u.strokes.every((q) => q.state !== 'ahead') ? 'That is it!' : 'Yes…', true); } hint(u); streak(); return; }
    const u = play.turn, l = S.lanterns[s.i], n = S.lanterns.length, [x] = scene.spot(s.i, n), y = scene.laneY(LANE[s.tone]), off = s.off * 1000, side = off < 0 ? 'early' : 'late', under = y + scene.L.lh / 2 + 6; S.want = null; l.open = true; l.at = LANE[s.tone]; l.pop = 1; l.state = s.state === 'wrong' ? 'wrong' : s.state === 'loose' ? 'off' : 'right'; streak();
    if (s.state === 'wrong') { l.shake = 1; scene.ghost(s.i, s.played, s.tone); note(u, HOW[s.tone](l.text), s); return; }
    if (s.state === 'loose') { tick(side, x, under, 'much'); note(u, `Right height, a little ${side}. Strike as the ball lands.`, s); return; }
    scene.spark(x, y, s.state === 'spot' ? '#ffe08a' : COL[s.tone], s.state === 'spot' ? 16 : 7); if (s.state === 'spot') { if (!STILL) sound.jingle(); scene.ring(x, y, '#ffe08a', 0.7); } else if (Math.abs(off) > 700 * windows(u.gap).good) tick(`a bit ${side}`, x, under);
    // what was said about an earlier try is over as soon as it is put right
    const mine = u.strokes.filter((q) => q.rep === s.rep); if (u.note && u.note.rep < s.rep && mine.every((q) => /spot|good/.test(q.state))) { u.note = null; say('That is it!', true); } else if (u.note && u.note.rep < s.rep && u.note.i <= s.i) { u.note = null; say('Yes…', true); }
  },
  missed(s) { const u = play.turn, l = S.lanterns[s.i]; if (!l) return; S.want = null; l.open = true; l.state = 'miss'; l.at = LANE[s.tone]; streak(); if (s.stray !== undefined) strayed(u, s); else if (u.taps) note(u, `No stroke for ${yo(l.text)}. Strike as the ball lands.`, s); },
  stray(s) { if (s.state === 'miss') strayed(play.turn, s); else { const [x] = scene.spot(s.i, S.lanterns.length); tick('too early', x, scene.laneY(S.lanterns[s.i].at) + scene.L.lh / 2 + 6, 'much'); } },
/** A wrong height while the tune is being found: it shows where it should have been, and waits to be tried again. */
  astray(s, tone) { const u = play.turn, l = S.lanterns[s.i]; scene.ghost(s.i, tone, s.tone); l.shake = 1; if (u.kind === 'touch') { S.want = s.tone; return; } const hid = !l.open; l.open = true; l.at = LANE[s.tone]; l.state = 'ahead'; note(u, (hid ? WAS : HOW)[s.tone](l.text), s); hint(u); streak(); },
  again(u) { sound.hush(); const v = u.layout.voice, t0_ = sound.ctx.currentTime + 0.05; v.forEach((q) => { if (!STILL) sound.voice(q.item, t0_ + (q.at - v[0].at) * u.beat); sound.say({ t: +(now + (q.at - v[0].at) * u.beat).toFixed(2), ...voiceLog(q.item) }); }); if (u.saidAgain > 1 && !u.note) { u.showMe ||= u.help === 'see'; hint(u); } },
  asleep(u) { S.quiet = true; say(NEW.rest, true); }, awake(u) { S.quiet = false; say(''); }, bored(u) { S.people = play.people; S.joy = 0; S.still = 1.6; if (!u.note) say('Somebody got tired of waiting.'); },
  found(u) { if (u.ringed) showMe.end(); card(u.item); if (S.people !== play.people) { S.people = play.people; S.joy = 0; S.still = 1.2; } if (u.known) { S.joy = Math.max(S.joy, 0.35); say(u.ringed ? 'That is its tune!' : u.help === 'see' ? 'You found it!' : 'You knew it!', true); } inTime(u); },
  answered(u, item, ok) {
    if (u.ringed) { showMe.end(ok); if (!ok) show(u); }
    const c = S.cards.find((q) => q.item === item), box = (q) => scene.cardBox(S.cards.indexOf(q), S.cards.length); S.people = play.people;
    if (u.kind === 'same') { S.joy = 0.8; u.logged = 1e9; S.cards.forEach((q) => { q.right = true; const [x, y] = box(q); scene.spark(x, y, '#ffe08a', 16, 260); }); say(`${u.options.map((o) => yo(o.display)).join(' or ')}? Either! They share one tune, and the tune is all a drum can say.`); if (!STILL) { sound.cheer(true); u.options.forEach((o, i) => sound.voice(o, sound.ctx.currentTime + 0.5 + i * 1.3)); } u.options.forEach((o, i) => sound.say({ t: +(now + 0.5 + i * 1.3).toFixed(2), ...voiceLog(o) })); streak(); return; }
    if (ok) { c.right = true; if (!u.gaveUp) { S.joy = 0.8; sound.cheer(true); const [x, y] = box(c); scene.spark(x, y, '#ffe08a', 30, 320); } say(`${yo(item.display)}, ${item.gloss}. That is what it said.`); if (!STILL) sound.voice(item, sound.ctx.currentTime + 0.1); sound.say({ t: now, ...voiceLog(item) }); }
    else { c.shake = 1; S.joy = 0; S.still = 2; const bar = Math.floor((now - u.start) / (u.layout.bar * u.beat)); u.says = { ...u.says, [bar + 1]: item }; say(`${yo(item.display)} goes like this…`); u.after = bar + 2; u.lastOne = S.cards.length - u.out.length < 2; } streak(); },
  /** A new thing is being said on the drum: what was said before is put away. */
  begun(u) { if (u.kind === 'solo') { S.cards = null; card(null); if (!u.ask) say(''); } },
  /** Something was said on the drum. Did anybody know it? gaps: seconds between its strokes. */
  phrase(tones, gaps) {
    const u = play.turn, key = tones.join(), is = (w) => w.tones.join() === key;
    if (u.kind !== 'solo') { const m = S.cards.filter((c) => !c.out && is(c.item)); if (u.after) return; for (const c of m) c.shake = 0.4; if (tones.length > 1) say(m.length ? `You played ${m.map((c) => yo(c.item.display)).join(' or ')}. Is that what the drum says?` : 'None of these goes like that. Listen again…'); return; }
    const known = vocabulary(), lines = PIECES.filter((_, i) => i === piece || kept.stars[i]).map((p) => data.lines[p.line]).filter(is), whole = known.filter(is), run = lines.length || whole.length ? null : apart(tones, gaps, known), show = lines.length ? [lines[0]] : run ?? whole.slice(0, 3); u.quietFrom = now;
    if (!show.length) { S.joy = 0; say('Nobody knows that one. Try another!', true); return; }
    u.said = [...(u.said ?? []), ...(lines.length ? lines : run ?? whole)]; u.ask = null; S.joy = lines.length || run ? 1.4 : 1;
    if (lines.length) say(`${yo(show[0].display)}<br>They heard every word!`, true);
    else { S.cards = show.map((o) => ({ item: o, word: o.display, gloss: o.gloss, img: image(o) })); say(run ? `They heard ${show.map((o) => yo(o.display)).join(', then ')}!` : show.length > 1 ? `Is it ${show.map((o) => yo(o.display)).join(' or ')}? They have the same tune.` : `They heard ${yo(show[0].display)}: ${show[0].gloss}!`, true); }
    if (!STILL) sound.cheer(true); (run ?? [show[0]]).forEach((w, i) => { if (!STILL) sound.voice(w, sound.ctx.currentTime + 0.35 + i * 1.1); sound.say({ t: +(now + 0.35 + i * 1.1).toFixed(2), ...voiceLog(w) }); });
  },
  end(u) { S.people = play.people; const l = u.strokes.filter((s) => s.rep === 1), n = l.filter((s) => /spot|good|loose/.test(s.state)).length; if (n === l.length) { S.joy = 0.7; if (!STILL) sound.cheer(u.item.line); } else if (n * 2 < l.length) { S.joy = 0; S.still = 1.4; } for (const w of u.item.parts ?? [u.item]) if (!w.line && u.known && !u.ringed && !kept.met.includes(w.id)) kept.met.push(w.id); streak(); },
  over() { showMe.end(false); S.people = play.people; S.still = 0; finish(); },
};
/** Every word they have met, this piece's first; and the first three. */
const vocabulary = () => [...new Set([...PIECES[piece].words, ...FIRST, ...kept.met])].map((id) => data.words.get(id)).filter(Boolean);
/** Two or three words run together: taken apart where the hand breathed most, if it did, and into words of this piece if it can be. */
function apart(tones, gaps, known) {
  const longer = known.filter((w) => w.tones.length > 1), find = (from) => { if (from === tones.length) return [[]]; return longer.filter((w) => w.tones.every((t, i) => t === tones[from + i])).flatMap((w) => find(from + w.tones.length).map((r) => [w, ...r])); };
  const all = find(0).filter((r) => r.length > 1 && r.length < 4), worth = (r) => { let at = 0, v = -r.length; for (const w of r) { if (at) v += gaps[at - 1] * 4; v += PIECES[piece].words.includes(w.id) ? 1 : 0; at += w.tones.length; } return v; }; return all.sort((p, q) => worth(q) - worth(p))[0] ?? null;
}
/** Nobody has played for a moment: somebody in the yard asks for a word, by its picture and its English. */
function request(u) {
  const said = u.said ?? [], line = data.lines[PIECES[piece].line], w = [...PIECES[piece].words.map((id) => data.words.get(id)), line].find((q) => !said.includes(q) && !(u.asked ?? []).includes(q)); S.cards = null;
  if (w) { u.asked = [...(u.asked ?? []), w]; u.ask = w; card(w.line ? null : { ...w, display: '?' }); say(w.line ? `Can you play the whole sentence? “${w.gloss}”` : `They are asking for <b>${w.gloss}</b>. Can you play it?`, true); } else { u.ask = 1; card(null); say('Play what you like. Slide a finger, and the note bends!', true); }
}
const tell = (what, ...a) => HAPPENS[what]?.(...a);

// ------------------------------------------------------------------ every frame
function advance(t) { // t: the song's time
  if (!play || play.over) return; now = t; play.to(t); if (play.over) return; const u = play.turn;
  while (moments.length && moments[0][0] <= now) moments.shift()[1]();
  if (asks(u) && !u.done) { const b = (now - u.start) / u.beat, bar = Math.floor(b / u.layout.bar), w = barWord(u, bar), i = w.tones.findIndex((_, j) => bar * u.layout.bar + j * u.unit > b), key = bar * 10 + (i < 0 ? w.tones.length : i); if (key > u.logged) { const j = (key % 10) - 1; if (j >= 0) { if (!j) sound.say({ t: now, drum: pitch(w.tones) }); scene.hit(null); S.to = 0.5; if (w !== u.item) { const c = S.cards.find((q) => q.item === w); if (c) c.shake = 0.35; } } u.logged = key; } if (bar === u.after) { u.after = null; u.phrase = []; say(u.lastOne ? '…and this is what the drum says.' : '…and this is what the drum says. Which one?'); u.reveal = u.lastOne ? bar + 1 : null; } if (u.reveal && bar === u.reveal) { u.gaveUp = true; play.answer(u.item, now); }  }
  if (u.kind === 'solo' && !u.phrase.length && u.end === Infinity && now - Math.max(u.quietFrom ?? u.start + 1.5, u.lastTap) > (u.ask ? 9 : 4)) { u.quietFrom = now; request(u); }
  $('again').hidden = !(play.finding(u) && now > u.openAt - 0.1);
  S.beat = (now - u.start) / u.beat; S.people = play.people; S.level = play.level; ball();
}
let last = performance.now();
function frame(t) { const dt = Math.min(0.05, Math.max(0, (t - last) / 1000)); last = t; if (!STILL && play && !play.over) advance(sound.outAt(t) - t0); if (!play || play.over) S.beat += dt * 1.6; if (!STILL || !play || play.over) scene.age(dt); scene.draw(dt); requestAnimationFrame(frame); }

// ------------------------------------------------------------------ hands
const held = new Map();
function strike(tone, stamp, x, y, id = null, how = 'touch') {
  if (how !== hand) { hand = how; if (play && kept.pace?.[how]) play.gap = Math.max(play.gap, kept.pace[how]); }
  const song = STILL ? now : sound.outAt(stamp) - t0 - lag, near = lastStroke && song - lastStroke.t < 0.7 ? lastStroke.tone : null;
  let h = null; if (!STILL || sound.ctx.state === 'running') { if (sound.ctx.state !== 'running') sound.ctx.resume(); h = sound.strike(tone, near); measured.push(performance.now() - stamp); if (measured.length > 200) measured.shift(); }
  lastStroke = { t: song, tone }; scene.hit(tone); S.press = { tone, a: 1, held: id !== null }; if (id !== null) held.set(id, { h, y, tone }); scene.ring(x, y, COL[tone]); if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(8);
  if (!play || play.over) return; if (play.turn?.kind === 'solo') { S.joy = Math.min(1.4, S.joy + 0.25); scene.spark(x, y, COL[tone], 9, 260); } const line = { t: +song.toFixed(2), you: sound.SEMIS[tone] }; sound.say(line); const s = play.strike(tone, song); if (s && play.turn?.kind === 'word') line.off = Math.round(s.off * 1000); if (s && s.off !== undefined && ['spot', 'good', 'loose'].includes(s.state) && play.turn?.kind === 'word' && !STILL) { offs.push(s.off + lag); if (offs.length > 16) offs.shift(); if (offs.length >= 8) lag += (Math.max(-0.08, Math.min(0.08, [...offs].sort((a, b) => a - b)[offs.length >> 1])) - lag) * 0.25; } // a slow screen, or a hand that leans a little ahead of the beat, is not the player's mistake
}
const measured = [];
function choose(i) { const c = S.cards?.[i]; if (!c || !asks(play?.turn) || play.turn.done || c.out) return; const ok = play.answer(c.item, now); if (ok === false) c.out = true; }
$('c').addEventListener('pointerdown', (e) => {
  const { clientX: x, clientY: y } = e; if (asks(play?.turn)) { const i = S.cards.findIndex((_, j) => { const [cx, cy, w, h] = scene.cardBox(j, S.cards.length); return Math.abs(x - cx) < w / 2 + 5 && Math.abs(y - cy) < h / 2 + 10; }); if (i >= 0) { choose(i); return; } }
  const mouse = e.pointerType === 'mouse', tone = mouse && !(asks(play?.turn) && y < scene.L.pads[0][1]) ? scene.bandAt(y) : scene.padAt(x, y); if (!tone) return; e.preventDefault(); try { $('c').setPointerCapture(e.pointerId); } catch { /* a made-up pointer */ } strike(tone, e.timeStamp || performance.now(), x, y, e.pointerId, mouse ? 'pointer' : 'touch');
});
$('c').addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { S.aim = scene.bandAt(e.clientY); } const q = held.get(e.pointerId); if (!q?.h) return; const by = Math.max(-1, Math.min(1, (q.y - e.clientY) / scene.L.padH)); if (Math.abs(by) < 0.12) return; const s = Math.max(-7, Math.min(8, sound.SEMIS[q.tone] + by * 5)); q.h.bend(s); S.to = (s + 5) / 10; }); // squeeze: the note follows the thumb
for (const n of ['pointerup', 'pointercancel']) $('c').addEventListener(n, (e) => { if (held.delete(e.pointerId) && S.press) S.press.held = false; if (sound.ctx.state !== 'running') sound.ctx.resume(); });
const KEYS = { KeyA: 'low', KeyS: 'mid', KeyD: 'high', KeyJ: 'low', KeyK: 'mid', KeyL: 'high', Digit1: 'low', Digit2: 'mid', Digit3: 'high', ArrowDown: 'low', ArrowRight: 'mid', ArrowUp: 'high' };
addEventListener('keydown', (e) => {
  if (e.repeat || $('page').classList.contains('end')) return; if (e.code === 'KeyR' && !e.metaKey && !e.ctrlKey) { sayAgain(); return; } const n = asks(play?.turn) && S.cards?.length; if (n) { const i = { ArrowLeft: 0, ArrowRight: n - 1, Digit1: 0, Digit2: 1, Digit3: 2 }[e.code]; if (i !== undefined) { e.preventDefault(); choose(i); return; } }
  const space = e.code === 'Space', tone = space ? S.aim ?? 'mid' : KEYS[e.code]; if (!tone || e.metaKey || e.ctrlKey || e.altKey || (e.code === 'Space' && document.activeElement?.tagName === 'BUTTON')) return; e.preventDefault(); if (!space) S.aim = null; const [x, y] = scene.padMid(tone); strike(tone, e.timeStamp || performance.now(), x, y, null, space ? 'pointer' : 'keys');
});
document.addEventListener('visibilitychange', () => { if (STILL || !play || play.over) return; if (document.hidden) sound.ctx.suspend(); else sound.ctx.resume(); });

// ------------------------------------------------------------------ pieces
function begin(which) {
  dance = which === 'dance'; piece = dance ? -1 : which; $('page').className = ''; $('page').innerHTML = ''; S.dawn = 0; $('run').hidden = false; tracks = []; moments = []; hops = []; lastStroke = null; scene.clear(); S.joy = 0; S.still = 0; const p = PIECES[piece];
  const met = [...new Set([...PIECES[0].words, ...kept.met])]; first = !dance && !kept.stars[0] && piece === 0;
  const plan = dance ? planDance(met, MORE, data) : planPiece(p, data, { first: first && !kept.begun ? FIRST : null, told: new Set(kept.told ?? []), met: kept.met, again: (kept.stars[piece] ?? 0) > 0, twins: piece > 0 });
  if (!STILL) for (const w of dance ? met.map((id) => data.words.get(id)) : [...(first ? FIRST : []), ...p.words].map((id) => data.words.get(id)).concat(data.lines[p.line])) { sound.fetchVoice(w.audio); image(w); }
  now = 0; t0 = STILL ? 0 : sound.ctx.currentTime + 0.35; const lock = +Q.get('gap'); play = new Play({ plan, feel: dance ? [0, 0.5, 1] : p.feel, dance, on: tell, people: dance ? Math.max(5, yard) : yard, gap: lock || Math.max(GAP.fastest, (kept.pace?.[hand] ?? GAP.first) * 1.08), locked: !!lock }); window.__game.play = play; play.begins(); streak();
}
const row = (here) => `<div class="pieces">${PIECES.map((_, i) => `<button data-go="${i}" class="${i === here ? 'here' : ''}" aria-label="Piece ${i + 1}">${i + 1}<small>${'★'.repeat(kept.stars[i] ?? 0)}</small></button>`).join('')}<button data-go="dance" class="${here === 'dance' ? 'here' : ''}" aria-label="Keep them dancing till morning"><i>Night</i><small>${kept.dance ?? ''}</small></button></div>`;
/** The numbers are pieces, and each ends in something to say. */
const coming = (i) => (i === 'dance' ? 'Night: keep them dancing till morning.' : `${i + 1} ends in a sentence: “${data.lines[PIECES[i].line].gloss.replace(/\.$/, '')}”`);
const icon = (w) => (w.image ? `<img src="${w.image}" alt="">` : '');
function finish() {
  if (!play?.over || $('page').classList.contains('end')) return; const n = starsFor(play.score), line = dance ? null : data.lines[PIECES[piece].line], [knew, asks_] = knownOf(play.turns), known = new Set(play.turns.filter((u) => u.known && !u.ringed && u.help !== 'see' && u.item).flatMap((u) => (u.item.parts ?? [u.item]).map((w) => w.id))); let best = false;
  if (dance) { best = play.right > (kept.dance ?? 0); kept.dance = Math.max(kept.dance ?? 0, play.right); } else kept.stars[piece] = Math.max(kept.stars[piece] ?? 0, n); keep(); scene.clear(); card(null); say(''); $('run').hidden = true; $('bar').hidden = true; $('again').hidden = $('done').hidden = true; S.yours = false; S.want = null; S.joy = dance ? 0 : 1.6; yard = dance ? 2 : play.people; if (!play.locked) kept.pace = { ...kept.pace, [hand]: +play.gap.toFixed(3) }; keep(); S.ball = null; if (!STILL && !dance) sound.cheer(true);
  const list = dance ? [...new Set(play.turns.filter((u) => u.item).flatMap((u) => u.item.parts ?? [u.item]))].slice(-8) : [line, ...PIECES[piece].words, ...(first ? FIRST : [])].map((w) => (w.line ? w : data.words.get(w))), next = dance ? null : PIECES[piece + 1] ? piece + 1 : null, P = $('page');
  P.className = 'end fresh'; setTimeout(() => P.classList.remove('fresh'), 1100); // a hand still drumming must not press what has just appeared under it
  P.innerHTML = `<section><div>${dance ? `<p class="big"><b>${words(play.right)}</b></p><p>${play.turns.at(-1)?.kind === 'dawn' ? 'You kept them dancing till morning!' : `They went home before morning. ${best ? 'That is your longest yet.' : `Your longest is ${words(kept.dance)}.`}`}</p>` : `<div class="stars" aria-label="${n} of 3 stars">${[1, 2, 3].map((i) => `<span class="${i <= n ? 'on' : ''}">★</span>`).join('')}</div><p class="big">${yo(line.display)}<br>${line.gloss}</p><p>${knew} of ${asks_} tunes known the first time.</p>`}<div class="go"><button data-go="${dance ? 'dance' : piece}">Again</button>${next !== null ? `<button class="main" data-go="${next}">Next</button>` : dance ? '' : '<button class="main" data-go="dance">Dance till morning</button>'}</div>${row(dance ? 'dance' : piece)}${next !== null ? `<p class="hint">${coming(next)}</p>` : ''}</div>
    <div class="list"><p class="hint">${known.size ? '<b class="gold">Gold</b>: you knew its tune. ' : ''}Touch any word to hear it, then its drum.</p><div class="tiles">${list.map((w, i) => `<button data-hear="${i}" class="${w.line ? 'wide' : ''} ${known.has(w.id) ? 'known' : ''}">${icon(w)}<span><b lang="yo">${w.display}</b><small>${w.gloss}</small></span></button>`).join('')}</div>
    </div></section>`;
  P.onclick = (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.go) { sound.hush(); begin(b.dataset.go === 'dance' ? 'dance' : +b.dataset.go); return; } const w = list[+b.dataset.hear], t = sound.ctx.currentTime + 0.05, gap = w.to - w.from + 0.25; sound.hush(); sound.voice(w, t); w.tones.forEach((q, i) => sound.call(q, w.tones[i - 1] ?? null, t + gap + i * 0.3)); w.tones.forEach((q, i) => setTimeout(() => scene.hit(q), (gap + i * 0.3) * 1000)); sound.say({ ...voiceLog(w) }); sound.say({ drum: pitch(w.tones) }); P.querySelectorAll('.on').forEach((q) => q.tagName === 'BUTTON' && q.classList.remove('on')); b.classList.add('on'); setTimeout(() => b.classList.remove('on'), (gap + w.tones.length * 0.3) * 1000); };
}

const asked = Q.get('piece'), fresh = PIECES.findIndex((_, i) => !kept.stars[i]); let from = asked === 'dance' ? 'dance' : asked ? Math.max(0, Math.min(5, asked - 1)) : fresh < 0 ? 'dance' : fresh; // Play goes on from where they left off
const shell = createShell({ kit: false, first: true, onStart: async () => { await loading; shell.unlock(); begin(from); } }); shell.clearIdle();
const P = $('page'); P.className = 'title'; P.innerHTML = `<h1>Talking Drum</h1><p>Every ${yo('Yorùbá')} word has a tune: low, middle, high. A drummer plays the tune, and people hear the word.</p><p id="how">${how()}</p>${Object.keys(kept.stars).length || kept.begun ? `<div class="row">${row(from)}<p class="hint"></p></div>` : ''}`;
P.onclick = (e) => { const b = e.target.closest('[data-go]'); if (!b) return; from = b.dataset.go === 'dance' ? 'dance' : +b.dataset.go; document.querySelector('.start-btn').click(); };
shell.homeEl.addEventListener('click', () => { if (play && !play.over && shell.homeEl.classList.contains('armed')) say('Touch the house once more to leave.'); });
/** Say it again, whenever they like, while they are finding its tune. */
const sayAgain = () => { const u = play?.turn; if (play && !play.over && play.finding(u) && now > u.openAt - 0.2) { u.lastTap = now; HAPPENS.again(u); } }; $('again').onclick = () => { sayAgain(); $('again').blur(); };
$('done').onclick = () => play?.enough();
const get = (f) => fetch('../content/' + f).then((r) => r.json());
// Straight from the kit: the engine's loader leaves out one of any two words that mean the same, and a piece needs all of its words.
const loading = Promise.all([get('content.json'), get('melodies.json'), get('examples.json')]).then(([c, m, e]) => { data = load(c.words, m.words, e.examples); window.__game.data = data; const h = P.querySelector('.row .hint'); if (h) h.textContent = coming(from); });
document.fonts.load('700 30px Andika', 'ẹ́ọ̀').catch(() => {});
S.quiet = true; S.people = 2; scene.layout(); addEventListener('resize', scene.layout); requestAnimationFrame(frame);
setInterval(() => { if (play && !play.over) layDown(); }, 25);

window.__game = { play: null, data: null, heard: sound.heard, scene,
  get t() { return now; }, get kind() { return play?.turn?.kind; }, get help() { return play?.turn?.help; }, get over() { return !!play?.over; },
  /** ?still: move the song on, in small steps so that nothing is jumped over. */
  go(ms) { for (let left = ms / 1000; left > 1e-6 && play && !play.over; left -= 0.01) { advance(now + Math.min(left, 0.01)); scene.age(0.01); } return this.what; },
  /** ?still: move the song on to the next moment you are asked to strike (or to choose). */
  aim: (tone) => [innerWidth / 2, scene.padMid(tone)[1]], get gap() { return play?.gap; },
  toNext() { for (let i = 0; i < 6000 && play && !play.over; i++) { const u = play.turn, s = u.strokes.find((q) => q.state === 'ahead'); if (asks(u) && !u.done && now > u.start + u.beat * u.layout.bar) break; if (/solo|rest/.test(u.kind) && now > u.start + 0.5) break; if (s && (s.at == null ? now > (u.kind === 'touch' ? u.start + 1 : u.openAt) : now >= s.at - 0.004)) break; advance(now + 0.01); scene.age(0.01); } return this.what; },
  tap: (name) => { const tone = name === 'middle' ? 'mid' : name; const [x, y] = scene.padMid(tone); strike(tone, performance.now(), x, y, null, laptop ? 'keys' : 'touch'); }, choose,
  get what() { const u = play?.turn; return play?.over ? 'over' : u && { t: +now.toFixed(2), kind: u.kind, help: u.help, says: $('say').textContent, heard: sound.heard.slice(-3) }; },
  /** Milliseconds from the hand to the speaker, part by part. */
  get latency() { const m = [...measured].sort((a, b) => a - b), c = sound.ctx; return { handToGraph: m[m.length >> 1], worst: m.at(-1), graphToSpeaker: (c.currentTime - sound.outAt(performance.now())) * 1000, base: c.baseLatency * 1000, output: (c.outputLatency || 0) * 1000, compressorLookahead: 6 }; } };
