// Greetings: "the ẹ kú people". One lesson in four parts and a card for the grown-up:
//   day      drag the sun across a city sky; the greeting follows the time of day (whole greetings, nothing taken apart)
//   story    five moments of a family's day stop where something must be said: tap who, then the greeting that fits
//   machine  who + kú + what is happening: the letters slide together, the tune is drawn; hold the word to pull it apart
//   build    three greetings the lesson never showed, built from the blocks (the transfer check)
//   card     for the grown-up: what was met, tonight's greeting, how our family greets, what is still to be recorded
//
// Recordings. clips.json is the list; audio/index.json says which files exist (node dev/games/greetings/clips.mjs
// writes both). A clip with a file speaks. A clip without one shows "recording needed" and plays its tune on three
// notes read from the tone marks: an instrument, never a made-up voice. Six clips already exist in the content kit.
//   ?ch=story|machine|build|card   open there          ?english=on|off     captions for readers (default: they fade)
//   ?posture=dip|kneel|flat|words  how the child greets an elder (default: the family's choice on the card)
//   localhost only:  ?fake=e-aaro:blk-e   treat clip e-aaro as recorded, using another clip's kit recording (tests)
//                    ?probe=1             look for audio/<id>.mp3 directly instead of reading audio/index.json
import { audio, sfx, music, confetti, reducedMotion } from '../engine/engine.js';
import { OCC, occ, TIMES, DAY, bandAt, WHO, PRON, PEER, saysPron, greeting, clipOf, SCENES, BUILDS, CAPTIONS } from './content.js';
import { tones, join } from './tone.js';
import { scene, machineScene, whoGroup, portrait, setSky, ICON } from './art.js';
import { media } from '../engine/media.js';

const Q = new URLSearchParams(location.search), app = document.getElementById('app'), body = document.body;
const DEV = ['localhost', '127.0.0.1'].includes(location.hostname);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const $ = (s, r = app) => r.querySelector(s), $$ = (s, r = app) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const buzz = (p) => { try { navigator.vibrate?.(p); } catch {} };
const press = (node, fn) => node.addEventListener('pointerdown', (e) => { if (e.button) return; fn(e); });
const CHAPTERS = ['day', 'story', 'machine', 'build'];

// ---------------------------------------------------------------- what this device remembers
const STORE = 'yo-greetings-v1';
const S = (() => { try { return JSON.parse(localStorage.getItem(STORE) || '{}'); } catch { return {}; } })();
S.visits ??= 0; S.done ??= {}; S.posture ??= 'dip'; S.english ??= 'auto'; S.results ??= [];
const save = () => { try { localStorage.setItem(STORE, JSON.stringify(S)); } catch {} };
const posture = () => (['dip', 'kneel', 'flat', 'words'].includes(Q.get('posture')) ? Q.get('posture') : S.posture);
/** How much English a reader is shown: 2 everything, 1 only the rules that cannot be drawn, 0 none. It fades with visits. */
const english = () => { const e = Q.get('english') ?? S.english; return e === 'on' ? 2 : e === 'off' ? 0 : S.visits === 0 ? 2 : S.visits === 1 ? 1 : 0; };

const G = window.__game = { phase: 'load', chapter: null, said: [], clips: null, band: null, bands: [], hour: 7, story: null, machine: null, build: null, english: english(), posture: posture(), store: S };

// ---------------------------------------------------------------- clips: a recording, or a tune and an honest chip
const CL = new Map(); let sayToken = 0;
async function loadClips() {
  const list = await fetch('clips.json').then((r) => r.json());
  let have = [];
  if (Q.has('probe')) have = (await Promise.all(list.clips.map((c) => fetch(media(c.audio), { method: 'HEAD' }).then((r) => (r.ok ? c.id : null)).catch(() => null)))).filter(Boolean);
  else have = (await fetch('audio/index.json').then((r) => r.json()).catch(() => ({ have: [] }))).have ?? [];
  for (const c of list.clips) CL.set(c.id, { ...c, url: media(have.includes(c.id) ? c.audio : c.kitAudio ?? null), source: have.includes(c.id) ? 'own' : c.kitAudio ? 'kit' : 'none' });
  if (DEV) for (const pair of (Q.get('fake') ?? '').split(',').filter(Boolean)) { const [id, from] = pair.split(':'), c = CL.get(id), f = CL.get(from); if (c && f?.kitAudio) { c.url = media(f.kitAudio); c.source = 'fake'; c.kitSeconds = f.kitSeconds; } }
  G.clips = { all: CL.size, toRecord: list.toRecord, own: [...CL.values()].filter((c) => c.source === 'own').length, kit: [...CL.values()].filter((c) => c.source === 'kit').length, fake: [...CL.values()].filter((c) => c.source === 'fake').map((c) => c.id) };
  audio.preload([...CL.values()].map((c) => c.url));
}
const clip = (id) => CL.get(id) ?? { id, text: '', url: null, source: 'none' };
const recorded = (id) => !!clip(id).url;
const NOTE = { L: 220, M: 277.2, H: 349.2 };
function note(tone) { sfx._tone(NOTE[tone], 0.24, 'triangle', 0.15); sfx._tone(NOTE[tone] * 2, 0.1, 'sine', 0.045); }
const dotsOf = (el) => (el ? $$('.td', el) : []);
/** Says a clip: its recording, or its tune on three notes while the drawn dots light. Cuts off whatever was speaking.
 *  Resolves true if it was allowed to finish. */
async function say(id, tuneEl) {
  const c = clip(id), tok = ++sayToken, dots = dotsOf(tuneEl), units = tones(c.text);
  audio.stop(); G.said.push({ id, mode: c.url ? 'recording' : 'tune' }); if (G.said.length > 400) G.said.shift();
  for (const d of dots) d.classList.remove('on');
  if (c.url) {
    const total = (c.kitSeconds ?? units.length * 0.22 + 0.25) * 1000, step = total / Math.max(1, dots.length);
    dots.forEach((d, i) => setTimeout(() => { if (tok === sayToken) { d.classList.add('on'); setTimeout(() => d.classList.remove('on'), step + 60); } }, i * step));
    await audio.play(c.url);
  } else {
    for (let i = 0; i < units.length; i++) {
      if (tok !== sayToken) return false;
      if (i && units[i].word !== units[i - 1].word) await wait(70);
      dots[i]?.classList.add('on'); note(units[i].tone); await wait(205); dots[i]?.classList.remove('on');
    }
    await wait(120);
  }
  return tok === sayToken;
}
const hush = () => { sayToken++; audio.stop(); };
/** Several clips one after another (a reply and "ọmọ mi"). */
async function sayAll(ids, tuneEls = []) { for (let i = 0; i < ids.length; i++) { if (!(await say(ids[i], tuneEls[i]))) return false; await wait(140); } return true; }

/** The tune of a written form: one dot per tone-bearing letter, high, mid or low, joined by a line. */
function tune(text, cls = '') {
  const u = tones(text), Y = { H: 6, M: 15, L: 24 }; let x = 8; const pts = [];
  u.forEach((t, i) => { if (i && t.word !== u[i - 1].word) x += 9; pts.push([x, Y[t.tone], t.tone]); x += 15; });
  return `<svg class="tune ${cls}" viewBox="0 0 ${x - 7 + 8} 30" style="--n:${u.length}" aria-hidden="true"><path d="M${pts.map((p) => p[0] + ',' + p[1]).join(' L')}" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" opacity=".35"/>${pts.map((p) => `<circle class="td t${p[2]}" cx="${p[0]}" cy="${p[1]}" r="4.2"/>`).join('')}</svg>`;
}
const chip = (id) => (recorded(id) ? `<span class="chip have" title="recorded">${ICON.sound}</span>` : `<span class="chip need" title="recording needed">${ICON.mic}<small>recording needed</small></span>`);
const tile = (pron) => `<span class="tile t-${pron}" lang="yo">${PRON[pron].text}</span>`;
/** The "who" block of one greeting: the pronoun where it is said, an empty place where the greeting has none (káàárọ̀ to a friend). */
const tileFor = (pron, occId) => ((occId ? saysPron(pron, occId) : pron === 'e' || PEER === 'o') ? tile(pron) : '<span class="tile t-none" aria-hidden="true"></span>');

// ---------------------------------------------------------------- frame
let off = []; // listeners and timers to drop when the screen changes
const later = (fn, ms) => { const t = setTimeout(fn, ms); off.push(() => clearTimeout(t)); return t; };
function frame(ch, sceneHTML, panelHTML) {
  for (const f of off) f(); off = []; hush(); music.stop();
  body.dataset.ch = ch; G.chapter = ch; G.phase = ch; G.english = english(); G.posture = posture();
  app.innerHTML = `<header class="bar"><button class="hub-btn" aria-label="All parts">${ICON.home}</button>
      <ol class="steps" aria-label="Parts">${CHAPTERS.map((c) => `<li class="${c === ch ? 'now' : ''}${S.done[c] ? ' done' : ''}" data-go="${c}"></li>`).join('')}</ol>
      <ol class="stars" aria-hidden="true"></ol>
      <button class="grown" aria-haspopup="dialog">For grown-ups</button></header>
    <section class="view"><div class="scene">${sceneHTML}<p class="cap" hidden></p></div><div class="panel">${panelHTML}</div></section>`;
  press($('.hub-btn'), () => { sfx.tap(); hub(); });
  press($('.grown'), () => { sfx.tap(); card(); });
  for (const li of $$('.steps li')) press(li, () => { if (li.dataset.go !== ch) { sfx.tap(); go(li.dataset.go); } });
}
/** English for the grown-up or the reading child, over the bottom of the picture. kind 'rule' outlives 'guide'. */
function cap(text, kind = 'guide') {
  const p = $('.cap'); if (!p) return; const show = text && english() >= (kind === 'rule' ? 1 : 2);
  p.hidden = !show; if (show) { p.innerHTML = esc(text).replace(/\*(.+?)\*/g, '<b lang="yo">$1</b>'); p.classList.remove('in'); void p.offsetWidth; p.classList.add('in'); }
  G.cap = show ? text.replace(/\*/g, '') : null;
}
function stars(n, filled) { const ol = $('.stars'); if (!ol) return; ol.innerHTML = Array.from({ length: n }, (_, i) => `<li class="${i < filled.length ? (filled[i] ? 'clean' : 'late') : ''}">${ICON.star}</li>`).join(''); }
const people = (id) => $$(`.pp[data-p="${id}"]`);
function pose(nodes, cls, ms = 1500) { for (const n of nodes) { n.classList.remove('wave', 'joy', 'puzzled', 'dip', 'kneel', 'flat'); void n.getBoundingClientRect(); n.classList.add(cls); } if (ms) later(() => { for (const n of nodes) n.classList.remove(cls); }, ms); }
/** The child greets: for an elder, the way this family does it; for a friend, a wave. */
function greetPose(elder, ms = 1900) { const p = posture(); pose(people('me'), elder && p !== 'words' ? p : 'wave', ms); }
const go = (ch) => ({ day, story, machine, build, card }[ch] ?? hub)();
function nextBtn(to, label = 'Next') {
  if ($('.next')) return; const b = document.createElement('button'); b.className = 'next'; b.setAttribute('aria-label', label); b.innerHTML = ICON.next; $('.view').appendChild(b);
  press(b, () => { sfx.whoosh(); go(to); });
}
const finish = (ch) => { S.done[ch] = true; save(); $(`.steps li[data-go="${ch}"]`)?.classList.add('done'); };

// ---------------------------------------------------------------- hub
function hub() {
  for (const f of off) f(); off = []; hush(); music.stop();
  const h = new Date().getHours() + new Date().getMinutes() / 60, now = h < 12 ? 'aaro' : h < 16.5 ? 'osan' : h < 19 ? 'irole' : 'ale', id = clipOf('e', now);
  body.dataset.ch = 'hub'; G.chapter = 'hub'; G.phase = 'hub'; G.title = id;
  const names = { day: 'The day', story: 'A day of greetings', machine: 'The greeting machine', build: 'Build a new one' }, pics = { day: ICON.osan, story: ICON.elders, machine: ICON.speak, build: ICON.odun };
  const nextCh = CHAPTERS.find((c) => !S.done[c]) ?? 'day';
  app.innerHTML = `<div class="hub"><div class="hub-art">${scene('city')}</div>
    <button class="hub-title" aria-label="Hear the greeting for this time of day"><b lang="yo">${esc(clip(id).text)}!</b>${tune(clip(id).text)}${chip(id)}</button>
    <p class="hub-sub">Greetings: the <span lang="yo">ẹ kú</span> people</p>
    <button class="start-btn" aria-label="Play"><span>▶</span></button>
    <nav class="chapters">${CHAPTERS.map((c, i) => `<button class="chapter${S.done[c] ? ' done' : ''}${c === nextCh ? ' up' : ''}" data-go="${c}" aria-label="${names[c]}"><i>${i + 1}</i>${pics[c]}<span>${names[c]}</span></button>`).join('')}</nav>
    <button class="grown wide" aria-haspopup="dialog">For grown-ups</button></div>`;
  setSky($('.hub-art .art'), { aaro: 8, osan: 13, irole: 17.9, ale: 20.6 }[now]);
  press($('.hub-title'), () => { say(id, $('.hub-title .tune')); });
  $('.start-btn').addEventListener('click', () => { audio.ctx.resume?.(); sfx.pop(); go(nextCh); });
  for (const b of $$('.chapter')) b.addEventListener('click', () => { audio.ctx.resume?.(); sfx.pop(); go(b.dataset.go); });
  press($('.grown'), () => { sfx.tap(); card(); });
}

// ---------------------------------------------------------------- 1. the day: drag the sun
function day() {
  frame('day', scene('day'), `<div class="slots">${TIMES.map((o) => `<span class="slot" data-occ="${o.id}">${ICON[o.id]}</span>`).join('')}</div>
    <button class="gcard" aria-label="Hear it again"></button>`);
  const art = $('.scene .art'), seen = new Set(); let band = null, hour = 7, lastTick = 7, dragged = false;
  G.bands = []; G.band = null;
  const hint = document.createElement('i'); hint.className = 'ghost drag'; hint.innerHTML = ICON.hand; $('.scene').appendChild(hint);
  const show = (o, speak) => {
    band = o; G.band = o.id; const id = clipOf('e', o.id), g = $('.gcard');
    g.innerHTML = `<span class="blocks">${tile('e')}<span class="pic">${ICON[o.id]}</span></span><b class="say" lang="yo">${esc(greeting('e', o.id))}</b><span class="meta">${tune(greeting('e', o.id))}${chip(id)}</span>`;
    g.classList.remove('flip'); void g.offsetWidth; g.classList.add('flip');
    for (const s of $$('.slot')) s.classList.toggle('now', s.dataset.occ === o.id);
    if (!seen.has(o.id)) { seen.add(o.id); G.bands = [...seen]; const s = $(`.slot[data-occ="${o.id}"]`); s.classList.add('filled'); if (speak) sfx.step(seen.size - 1); }
    if (speak) { greetPose(true, 1500); later(() => pose(people('elder'), 'wave', 1300), 350); say(id, $('.gcard .tune')); }
    if (seen.size === TIMES.length && !S.done.day) { finish('day'); later(() => { sfx.cheer(); const r = $('.slots').getBoundingClientRect(); confetti(r.left + r.width / 2, r.top + 10, 22); cap(CAPTIONS.day[1]); nextBtn('story'); }, 900); } else if (seen.size === TIMES.length) nextBtn('story');
  };
  const setHour = (h, speak = true) => {
    hour = Math.max(DAY[0], Math.min(DAY[1], h)); G.hour = hour; setSky(art, hour); art.classList.toggle('is-night', hour >= 19);
    if (Math.floor(hour) !== Math.floor(lastTick)) { lastTick = hour; if (speak) sfx.tick(); }
    // soft edges: a new greeting takes over only once the sun is clearly inside its band
    const o = bandAt(hour); if (o !== band && (!band || hour < band.hours[0] - 0.25 || hour >= band.hours[1] + 0.25 || hour <= DAY[0] || hour >= DAY[1])) show(o, speak);
  };
  G.setHour = setHour; // for the keyboard, and for the play script's reading of the sky
  const fromX = (e) => { const m = art.getScreenCTM(); if (!m) return hour; const x = (e.clientX - m.e) / m.a; return DAY[0] + ((x - 52) / 296) * (DAY[1] - DAY[0]); };
  const sc = $('.scene'); let down = false;
  sc.addEventListener('pointerdown', (e) => { if (e.target.closest('.next')) return; down = true; try { sc.setPointerCapture(e.pointerId); } catch {} if (!dragged) { dragged = true; hint.remove(); } sc.classList.add('dragging'); setHour(fromX(e)); });
  sc.addEventListener('pointermove', (e) => { if (down) setHour(fromX(e)); });
  const up = () => { down = false; sc.classList.remove('dragging'); }; sc.addEventListener('pointerup', up); sc.addEventListener('pointercancel', up);
  const key = (e) => { if (e.key === 'ArrowRight') setHour(hour + 0.5); else if (e.key === 'ArrowLeft') setHour(hour - 0.5); else return; if (!dragged) { dragged = true; hint.remove(); } };
  addEventListener('keydown', key); off.push(() => removeEventListener('keydown', key));
  press($('.gcard'), () => { if (band) { greetPose(true, 1400); say(clipOf('e', band.id), $('.gcard .tune')); } });
  setHour(7, false); show(bandAt(7), false); cap(CAPTIONS.day[0]);
  later(() => { if (!dragged) say(clipOf('e', 'aaro'), $('.gcard .tune')); }, 500);
}

// ---------------------------------------------------------------- 2. the story
function story(startAt = 0) {
  const total = SCENES.reduce((n, s) => n + s.turns.length, 0), marks = []; let si = startAt, done, turn = null, streak = 0, token = 0;
  G.story = { scene: null, turn: null, marks, total, pending: [] };
  const open = () => {
    const sc = SCENES[si]; done = new Set(); turn = null; token++;
    frame('story', scene(sc.place), `<div class="ask"></div>`); stars(total, marks);
    const art = $('.scene .art'); setSky(art, sc.hour); art.classList.toggle('is-night', sc.hour >= 19); art.classList.add('enter');
    G.story.scene = sc.id; G.story.turn = null; G.story.pending = sc.turns.map((t) => t.p);
    for (const t of sc.turns) for (const n of people(t.p)) { n.classList.add('waiting'); press(n, () => pickPerson(t)); }
    cap(si === 0 ? sc.en + ' ' + CAPTIONS.who : sc.en); whoRow(sc);
    if (sc.intro) later(() => { pose(people(sc.intro.p), 'wave', 1600); bubble(sc.intro.p, sc.intro.say); }, 500);
    if (si === 0 && !marks.length) later(() => { if (turn) return; const n = people(sc.turns[0].p)[0], r = n.querySelector('.p-hit').getBoundingClientRect(), s = $('.scene').getBoundingClientRect(); const g = document.createElement('i'); g.className = 'ghost tapit'; g.innerHTML = ICON.hand; g.style.left = r.left - s.left + r.width / 2 + 'px'; g.style.top = r.top - s.top + r.height * 0.45 + 'px'; $('.scene').appendChild(g); }, 1400);
  };
  /** The people still to greet, as big buttons under the picture (the people in the picture can be tapped too). */
  const whoRow = (sc) => {
    const left = sc.turns.filter((t) => !done.has(t.p));
    $('.ask').innerHTML = `<div class="who-row">${left.map((t) => `<button class="who-btn" data-person="${t.p}" aria-label="Greet ${WHO.find((w) => w.id === t.who).en}">${portrait(t.p)}</button>`).join('')}</div>`;
    for (const b of $$('.who-btn')) press(b, () => pickPerson(sc.turns.find((t) => t.p === b.dataset.person)));
  };
  const bubble = (p, ids) => {
    $('.reply')?.remove(); const n = people(p)[0]; if (!n) return; const d = document.createElement('div'); d.className = 'reply';
    d.innerHTML = ids.map((id) => `<span class="rline"><b lang="yo">${esc(clip(id).text)}</b>${tune(clip(id).text)}${chip(id)}</span>`).join('');
    $('.scene').appendChild(d); const r = n.querySelector('.p-hit').getBoundingClientRect(), s = $('.scene').getBoundingClientRect();
    d.style.left = Math.max(8, Math.min(s.width - d.offsetWidth - 8, r.left - s.left + r.width / 2 - d.offsetWidth / 2)) + 'px'; d.style.top = Math.max(6, r.top - s.top - d.offsetHeight - 4) + 'px';
    return sayAll(ids, $$('.tune', d));
  };
  const pickPerson = (t) => {
    const sc = SCENES[si]; if (done.has(t.p) || turn === t) return; hush(); turn = t; t.missed = false; const my = ++token; $('.ghost')?.remove(); $('.reply')?.remove();
    sfx.pop(); buzz(10); G.story.turn = t.p;
    for (const n of $$('.pp')) n.classList.toggle('chosen', n.dataset.p === t.p);
    const opts = [[t.pron, t.occ], ...t.foils].map(([pron, o]) => ({ pron, occ: o, id: clipOf(pron, o) })).sort((a, b) => (a.id < b.id ? -1 : 1));
    if ((si + sc.turns.indexOf(t)) % 2) opts.reverse();
    $('.ask').innerHTML = `<div class="balloons n${opts.length}">${opts.map((o) => `<button class="balloon ${recorded(o.id) ? 'heard' : 'silent'}" data-choice data-pron="${o.pron}" data-occ="${o.occ}">
        <span class="blocks">${tileFor(o.pron, o.occ)}<span class="pic">${ICON[o.occ]}</span></span>
        <b class="say" lang="yo">${esc(greeting(o.pron, o.occ))}</b><span class="meta">${tune(greeting(o.pron, o.occ))}${chip(o.id)}</span></button>`).join('')}
      <button class="again" aria-label="Hear them again">${ICON.sound}</button></div>`;
    cap(CAPTIONS.pick);
    const speakAll = async () => { const mine = ++token; for (const b of $$('.balloon')) { if (mine !== token) return; b.classList.add('speaking'); const ok = await say(clipOf(b.dataset.pron, b.dataset.occ), $('.tune', b)); b.classList.remove('speaking'); if (!ok) return; await wait(180); } };
    for (const b of $$('.balloon')) press(b, () => choose(t, b));
    press($('.again'), () => { sfx.tap(); speakAll(); });
    later(() => { if (my === token) speakAll(); }, 260);
  };
  const choose = (t, b) => {
    if (b.classList.contains('no') || done.has(t.p)) return; const sc = SCENES[si]; token++;
    const right = b.dataset.pron === t.pron && b.dataset.occ === t.occ, w = WHO.find((x) => x.id === t.who);
    if (!right) {
      t.missed = true; streak = 0; b.classList.add('no'); sfx.soft(); buzz(30); hush(); pose(people(t.p), 'puzzled', 1300);
      cap(b.dataset.pron !== t.pron ? (t.pron === 'e' ? (w.elder ? CAPTIONS.ruleE : CAPTIONS.rulePlural) : CAPTIONS.ruleO) : CAPTIONS.wrongTime, 'rule');
      G.story.lastWrong = b.dataset.pron + '-' + b.dataset.occ; return;
    }
    done.add(t.p); marks.push(!t.missed); stars(total, marks); G.story.pending = sc.turns.filter((x) => !done.has(x.p)).map((x) => x.p); G.story.turn = null; turn = null;
    sfx.step(streak++); buzz(15); b.classList.add('yes'); for (const o of $$('.balloon')) if (o !== b) o.classList.add('away');
    const r = b.getBoundingClientRect(); if (!t.missed) confetti(r.left + r.width / 2, r.top, 14);
    for (const n of people(t.p)) { n.classList.remove('waiting', 'chosen'); n.classList.add('greeted'); }
    greetPose(w.elder); if (t.pron === 'e') cap(w.elder ? CAPTIONS.ruleE : CAPTIONS.rulePlural, 'rule'); else cap(CAPTIONS.ruleO, 'rule');
    const my = token, last = done.size === sc.turns.length;
    const spoken = (async () => {
      const ok = await say(clipOf(t.pron, t.occ), $('.tune', b)); if (!ok || my !== token) return;
      pose(people(t.p), 'joy', 1500); await bubble(t.p, t.say);
    })();
    if (last) { const end = si === SCENES.length - 1; if (end) { finish('story'); S.results.push({ at: Date.now(), part: 'story', clean: marks.filter(Boolean).length, of: total }); save(); }
      later(() => { if (my !== token) return; if (end) { sfx.cheer(); nextBtn('machine'); } else nextBtn2(spoken); }, 700);
    } else later(() => { if (my === token && !turn) whoRow(sc); }, 750);
  };
  /** The next moment of the day: offered at once, taken by itself a little later. */
  const nextBtn2 = (spoken) => { if ($('.next')) return; const b = document.createElement('button'); b.className = 'next'; b.setAttribute('aria-label', 'Next'); b.innerHTML = ICON.next; $('.view').appendChild(b); const my = token; const on = () => { if (my !== token) return; sfx.whoosh(); si++; open(); }; press(b, on);
    const t0 = performance.now(); spoken.then(() => later(on, Math.max(1200, 4200 - (performance.now() - t0)))); };
  G.story.skip = () => { si = Math.min(SCENES.length - 1, si + 1); open(); };
  open();
}

// ---------------------------------------------------------------- 3 and 4. the machine, free and as the finale
const HOUR_OF = { aaro: 8, osan: 13.5, irole: 17.9, ale: 20.6 };
function machineUI({ blocks, onChange }) {
  const st = { who: null, occ: null, apart: false };
  const html = `<div class="mach">
      <div class="tiles"><button class="mt mt-who empty" aria-label="who"><span class="q">?</span></button><i class="plus">+</i><button class="mt mt-ku" aria-label="kú"><b lang="yo">kú</b>${chip('blk-ku')}</button><i class="plus">+</i><button class="mt mt-occ empty" aria-label="what is happening"><span class="q">?</span></button></div>
      <button class="word" aria-label="Hear the greeting; hold to pull it apart" disabled><span class="letters" lang="yo"></span><span class="meta"></span></button>
      <div class="rail who-rail" role="group" aria-label="Who are you greeting?">${WHO.map((w) => `<button data-who="${w.id}" class="dial d-${w.pron}" aria-label="${w.en}">${ICON[w.id]}<span class="dt">${tileFor(w.pron, null)}</span></button>`).join('')}</div>
      <div class="rail occ-rail" role="group" aria-label="What is happening?">${blocks.map((o) => `<button data-occ="${o.id}" class="dial${o.late ? ' fresh' : ''}" aria-label="${o.en}">${ICON[o.id]}<small lang="yo">${o.block}</small></button>`).join('')}</div>
      <div class="foot"></div></div>`;
  const text = () => (st.who && st.occ ? greeting(WHO.find((w) => w.id === st.who).pron, st.occ) : null);
  const id = () => clipOf(WHO.find((w) => w.id === st.who).pron, st.occ);
  /** Writes the greeting letter by letter, kú and the block apart, then lets them meet. */
  const draw = (animate) => {
    const word = $('.word'), pron = WHO.find((w) => w.id === st.who)?.pron, o = occ(st.occ);
    const said = pron && (o ? saysPron(pron, o.id) : pron === 'e' || PEER === 'o');
    $('.mt-who').className = 'mt mt-who' + (pron ? ' t-' + pron + (said ? '' : ' unsaid') : ' empty'); $('.mt-who').innerHTML = pron ? `${ICON[st.who]}${said ? `<b lang="yo">${PRON[pron].text}</b>` : '<b class="nil" aria-label="no pronoun"></b>'}` : '<span class="q">?</span>';
    for (const b of $$('.who-rail .dial')) $('.dt', b).innerHTML = tileFor(WHO.find((w) => w.id === b.dataset.who).pron, st.occ);
    $('.mt-occ').className = 'mt mt-occ' + (o ? '' : ' empty'); $('.mt-occ').innerHTML = o ? `${ICON[o.id]}<b lang="yo">${o.block}</b>${chip('blk-' + o.id)}` : '<span class="q">?</span>';
    for (const b of $$('.who-rail .dial')) b.classList.toggle('on', b.dataset.who === st.who); for (const b of $$('.occ-rail .dial')) b.classList.toggle('on', b.dataset.occ === st.occ);
    if (!pron || !o) { word.disabled = true; $('.letters').innerHTML = said ? `<span class="lp t-${pron}">${PRON[pron].text}</span>` : ''; $('.word .meta').innerHTML = ''; G.machine = { ...st, text: null }; return; }
    const j = join(o.block, o.fused); word.disabled = false; word.dataset.kind = j.kind;
    $('.letters').innerHTML = `${greeting(pron, o.id).startsWith(PRON[pron].text + ' ') ? `<span class="lp t-${pron}">${PRON[pron].text}</span><span class="sp"></span>` : ''}${j.letters.map((l, i) => `${i === 2 ? `<span class="gap${j.kind === 'none' ? ' stay' : ''}"></span>` : ''}<span class="l ${l.part}${l.changed ? ' ch' : ''}" data-from="${l.from}" data-to="${l.to}">${l.from}</span>`).join('')}`;
    $('.word .meta').innerHTML = tune(greeting(pron, o.id)) + chip(id());
    word.classList.add('apart'); st.apart = true;
    G.machine = { ...st, pron, text: greeting(pron, o.id), kind: j.kind, joined: false };
    const meet = () => { if (!st.apart) return; st.apart = false; word.classList.remove('apart'); for (const l of $$('.l.ch')) { l.textContent = l.dataset.to; l.classList.remove('morph'); void l.offsetWidth; l.classList.add('morph'); } if (j.kind !== 'none') sfx._tone(520, 0.1, 'sine', 0.08, 1.5); G.machine.joined = true; };
    if (animate && !reducedMotion()) later(meet, 330); else meet();
  };
  const pull = () => { if (st.apart || !text()) return; st.apart = true; $('.word').classList.add('apart'); for (const l of $$('.l.ch')) l.textContent = l.dataset.from; G.machine.joined = false; sfx._tone(300, 0.1, 'sine', 0.07, 0.7); return sayAll(['blk-ku', 'blk-' + st.occ]); };
  const meetNow = () => { if (!st.apart) return; st.apart = false; $('.word').classList.remove('apart'); for (const l of $$('.l.ch')) { l.textContent = l.dataset.to; l.classList.add('morph'); } G.machine.joined = true; };
  const sayWho = () => { const pron = WHO.find((w) => w.id === st.who).pron; if (st.occ && !saysPron(pron, st.occ)) say(id(), $('.word .tune')); else say('blk-' + pron); };
  const wire = () => {
    for (const b of $$('.who-rail .dial')) press(b, () => { if (st.who === b.dataset.who) { sayWho(); return; } st.who = b.dataset.who; sfx.tap(); buzz(8); draw(true); onChange(st, 'who'); });
    for (const b of $$('.occ-rail .dial')) press(b, () => { if (st.occ === b.dataset.occ) { say('blk-' + st.occ); return; } st.occ = b.dataset.occ; sfx.tap(); buzz(8); draw(true); onChange(st, 'occ'); });
    press($('.mt-ku'), () => { $('.mt-ku').classList.remove('nudge'); void $('.mt-ku').offsetWidth; $('.mt-ku').classList.add('nudge'); say('blk-ku'); });
    press($('.mt-who'), () => { if (st.who) sayWho(); }); press($('.mt-occ'), () => { if (st.occ) say('blk-' + st.occ); });
    // hold the word: it comes apart and each piece is said; let go: it melts back and is said whole
    const word = $('.word'); let held = null, wasHeld = false;
    word.addEventListener('pointerdown', () => { if (!text()) return; wasHeld = false; held = setTimeout(() => { wasHeld = true; G.machine.pulls = (G.machine.pulls ?? 0) + 1; pull(); }, 280); });
    const up = () => { clearTimeout(held); if (!text()) return; if (wasHeld) meetNow(); say(id(), $('.word .tune')); onChange(st, wasHeld ? 'pull' : 'hear'); wasHeld = false; };
    word.addEventListener('pointerup', up); word.addEventListener('pointerleave', () => { clearTimeout(held); if (wasHeld) { wasHeld = false; meetNow(); } });
    word.addEventListener('contextmenu', (e) => e.preventDefault());
  };
  return { html, st, wire, draw, text, id, set(who, o) { st.who = who; st.occ = o; draw(false); } };
}

function machine() {
  const tried = new Set(), prons = new Set(); let m;
  const blocks = OCC.filter((o) => !o.late);
  m = machineUI({ blocks, onChange: (st, why) => {
    if (why === 'who') { $('.who-slot').innerHTML = whoGroup(st.who); pose(people('who'), 'wave', 1200); }
    if (why === 'occ' && HOUR_OF[st.occ]) { const art = $('.scene .art'); setSky(art, HOUR_OF[st.occ]); art.classList.toggle('is-night', HOUR_OF[st.occ] >= 19); }
    if (!m.text()) return; const w = WHO.find((x) => x.id === st.who);
    if (why !== 'hear' && why !== 'pull') { later(() => say(m.id(), $('.word .tune')), reducedMotion() ? 0 : 420); greetPose(w.elder, 1500); }
    tried.add(st.occ); prons.add(w.pron); $(`.occ-rail [data-occ="${st.occ}"]`).classList.add('tried'); G.machine.tried = [...tried]; G.machine.prons = [...prons];
    if (why === 'occ' && tried.size === 2) cap(CAPTIONS.machine[1]); if (why === 'occ' && tried.size === 4) cap(CAPTIONS.hold);
    if (tried.size === blocks.length && prons.size === 2) { if (!S.done.machine) { finish('machine'); sfx.cheer(); } nextBtn('build'); }
  } });
  frame('machine', machineScene(), m.html); m.wire();
  const art = $('.scene .art'); setSky(art, 8); m.set('elder', 'aaro'); $('.who-slot').innerHTML = whoGroup('elder');
  tried.add('aaro'); prons.add('e'); $('.occ-rail [data-occ="aaro"]').classList.add('tried'); G.machine.tried = [...tried]; G.machine.prons = [...prons];
  cap(CAPTIONS.machine[0]); later(() => say(m.id(), $('.word .tune')), 450);
}

function build() {
  const marks = [], direct = []; let bi = 0, tries = 0, wrongs = 0, m, locked = false;
  G.build = { item: null, marks, tries: 0, result: null };
  const open = () => {
    const it = BUILDS[bi]; tries = 0; wrongs = 0; locked = false; G.build.item = it.id; G.build.tries = 0; G.build.result = null;
    m = machineUI({ blocks: OCC, onChange: (st, why) => { if (why === 'who' || why === 'occ') { $('.greet').disabled = !m.text(); if (m.text()) { $('.greet').classList.add('ready'); later(() => say(m.id(), $('.word .tune')), reducedMotion() ? 0 : 420); } } } });
    frame('build', scene(it.place), m.html); stars(BUILDS.length, marks); m.wire();
    $('.foot').innerHTML = `<button class="greet" data-choice aria-label="Say it" disabled>${ICON.speak}</button>`;
    const art = $('.scene .art'); setSky(art, it.hour); art.classList.toggle('is-night', it.hour >= 19); art.classList.add('enter', 'busy');
    for (const n of people(it.p)) n.classList.add('waiting');
    cap(bi === 0 ? CAPTIONS.build : it.en); m.draw(false);
    press($('.greet'), greet);
  };
  const greet = () => {
    if (!m.text() || locked) return; const it = BUILDS[bi], pron = WHO.find((w) => w.id === m.st.who).pron, w = WHO.find((x) => x.id === it.who);
    const right = pron === it.pron && m.st.occ === it.occ, fine = pron === it.pron && m.st.occ === it.ok;
    G.build.tries = ++tries; G.build.result = right ? 'right' : fine ? 'fine' : 'wrong'; if (!right && !fine) wrongs++;
    if (right) {
      locked = true; $('.greet').hidden = true; cap(''); marks.push(wrongs === 0); direct.push(tries === 1); G.build.direct = direct; stars(BUILDS.length, marks); sfx.step(bi + 2); buzz(20); greetPose(w.elder, 2200);
      for (const n of people(it.p)) { n.classList.remove('waiting'); n.classList.add('greeted'); }
      const r = $('.word').getBoundingClientRect(); confetti(r.left + r.width / 2, r.top, 26); const lastOne = bi === BUILDS.length - 1;
      const spoken = (async () => { await say(m.id(), $('.word .tune')); pose(people(it.p), 'joy', 2200); if (it.say.length) await sayAll(it.say); })();
      if (lastOne) { finish('build'); S.visits++; S.results.push({ at: Date.now(), part: 'build', clean: marks.filter(Boolean).length, direct: direct.filter(Boolean).length, of: BUILDS.length }); save(); later(party, 900); }
      else later(() => { const b = document.createElement('button'); b.className = 'next'; b.setAttribute('aria-label', 'Next'); b.innerHTML = ICON.next; $('.view').appendChild(b); const on = () => { if (!b.isConnected) return; sfx.whoosh(); bi++; open(); }; press(b, on); const t0 = performance.now(); spoken.then(() => later(on, Math.max(1200, 3600 - (performance.now() - t0)))); }, 600);
    } else if (fine) {
      sfx.pop(); greetPose(w.elder, 1400); pose(people(it.p), 'wave', 1400); say(m.id(), $('.word .tune')); cap(CAPTIONS.alsoOk, 'rule');
      for (const b of $$('.occ-rail .fresh')) { b.classList.remove('hint'); void b.offsetWidth; b.classList.add('hint'); }
    } else {
      sfx.soft(); buzz(30); pose(people(it.p), 'puzzled', 1300); const rail = pron !== it.pron ? '.who-rail' : '.occ-rail';
      $(rail).classList.remove('hint'); void $(rail).offsetWidth; $(rail).classList.add('hint');
      cap(pron !== it.pron ? (it.pron === 'e' ? (w.elder && w.n === 1 ? CAPTIONS.ruleE : CAPTIONS.rulePlural) : saysPron('o', it.occ) ? CAPTIONS.ruleOsaid : CAPTIONS.ruleO) : CAPTIONS.build, 'rule');
    }
  };
  /** The ending: the street answers, the sky goes off, and the grown-up's card is one tap away. */
  const party = () => {
    G.phase = 'finale'; sfx.win(); if (!reducedMotion()) music.start({ bpm: 104, root: 220, level: 0.05 });
    $('.scene .art').classList.add('party'); pose($$('.pp'), 'joy', 0);
    for (let i = 0; i < 4; i++) later(() => confetti(innerWidth * (0.2 + 0.2 * i), innerHeight * 0.28, 22), i * 380);
    const clean = marks.filter(Boolean).length, d = document.createElement('div'); d.className = 'finale-row';
    d.innerHTML = `<span class="score" aria-label="${clean} of ${BUILDS.length} new greetings built first try">${marks.map((x) => `<i class="${x ? 'clean' : 'late'}">${ICON.star}</i>`).join('')}</span>
      <button class="again-btn" aria-label="Play again">↻</button><button class="grown wide" aria-haspopup="dialog">For grown-ups</button>`;
    $('.foot').innerHTML = ''; $('.foot').appendChild(d); press($('.again-btn', d), () => { sfx.pop(); hub(); }); press($('.grown', d), () => { sfx.tap(); card(); });
    G.build.finished = { clean, of: BUILDS.length };
  };
  open();
}

// ---------------------------------------------------------------- the grown-up's card
function card() {
  $('.sheet')?.remove(); hush();
  const h = new Date().getHours(), tonight = h < 11 ? 'aaro' : h < 16 ? 'osan' : h < 18 ? 'irole' : 'ale', need = [...CL.values()].filter((c) => !c.url).length;
  const last = (part) => [...S.results].reverse().find((r) => r.part === part);
  const row = (pron, o) => { const id = clipOf(pron, o.id); return `<button class="grow" data-clip="${id}">${ICON[o.id]}<span><b lang="yo">${esc(greeting(pron, o.id))}</b><small>${esc(o.en)}</small></span>${tune(greeting(pron, o.id))}${chip(id)}</button>`; };
  const d = document.createElement('div'); d.className = 'sheet'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'For grown-ups');
  d.innerHTML = `<div class="sheet-card"><button class="sheet-close" aria-label="Close">×</button>
    <h2>For grown-ups</h2>
    <p class="lead">Yorùbá has a greeting for the time of day, for coming home, for working, for a festival. They are all one pattern, and your child has just played with it:</p>
    <p class="pattern"><span class="tile t-e" lang="yo">ẹ</span> or <span class="tile t-o" lang="yo">o</span> <i>+</i> <span class="tile t-ku" lang="yo">kú</span> <i>+</i> <span class="tile t-x">what is happening</span></p>
    <h3>Try it today</h3>
    <p class="mission">Let your child greet one older person with <b lang="yo">${esc(greeting('e', tonight))}</b>. If you speak Yorùbá, answer the way you would; if you don’t, say it together.</p>
    <h3>The greetings</h3>
    <div class="grows">${OCC.map((o) => row('e', o)).join('')}</div>
    <p class="small">Tap one to hear it. ${need ? `<b>${need} of ${CL.size} clips are not recorded yet.</b> Those show a dotted microphone and play their tune on three notes (high, mid, low), read from the tone marks: an instrument, not a voice, and not a measurement of anybody’s speech.` : 'All clips are recorded.'}</p>
    <h3>Who gets <span lang="yo">ẹ</span>?</h3>
    <ul><li><b lang="yo">ẹ</b> for anyone older than you, and for two or more people of any age. The respectful “you” and the plural “you” are the same word.</li>
      <li>${PEER === 'o' ? `<b lang="yo">o</b> for one friend or a younger child. Many people simply leave it out: <span lang="yo">${esc(occ('aaro').fused)}</span>.`
        : `To one friend or a younger child, the greeting is said plain, with no <span lang="yo">ẹ</span>: <b lang="yo">${esc(greeting('o', 'aaro'))}</b>.${PEER === 'mixed' ? ` Where the greeting is written as two words, <b lang="yo">o</b> takes the place of <span lang="yo">ẹ</span>: <b lang="yo">${esc(greeting('o', 'ise'))}</b>.` : ''}`}</li>
      <li>An older person answers a child without <span lang="yo">ẹ</span>: <span lang="yo">${esc(clip('re-aaro').text)}, ${esc(clip('re-omo-mi').text)}</span>.</li></ul>
    <h3>Why <span lang="yo">kú àárọ̀</span> sounds like <span lang="yo">káàárọ̀</span></h3>
    <p>Said at speed, <span lang="yo">kú</span> and the next word meet and their vowels become one long vowel. In <span lang="yo">káàárọ̀, káàsán, káalẹ́, káàbọ̀</span> the <span lang="yo">ú</span> gives way to the <i>a</i>; in <span lang="yo">kúùrọ̀lẹ́</span> and <span lang="yo">kúulé</span> the next word’s <i>i</i> gives way to the <i>u</i>. <span lang="yo">kú ọdún</span> and <span lang="yo">kú iṣẹ́</span> are written apart.</p>
    <p class="small">About <span lang="yo">kú</span>: here it is the greeting word, and it never stands alone. A dictionary will give you a different, unrelated-looking meaning for <span lang="yo">kú</span> by itself; where the greeting word comes from is something scholars describe differently, so this lesson does not teach an origin. “<span lang="yo">ẹ kú</span> …” is close to “greetings for …”.</p>
    <h3>In our family, a child greets an elder by</h3>
    <div class="opts" data-set="posture">${[['dip', 'a small bend'], ['kneel', 'kneeling'], ['flat', 'lying flat'], ['words', 'words only']].map(([v, t]) => `<button data-v="${v}" aria-pressed="${S.posture === v}">${t}</button>`).join('')}</div>
    <p class="small">Many families teach kneeling and lying flat (prostrating) as the way to greet elders; practice differs between families and between Nigeria and homes abroad. The game follows your choice and never decides it by whether the child is a girl or a boy.</p>
    <h3>English on the pictures</h3>
    <div class="opts" data-set="english">${[['auto', 'fades after two plays'], ['on', 'always'], ['off', 'never']].map(([v, t]) => `<button data-v="${v}" aria-pressed="${S.english === v}">${t}</button>`).join('')}</div>
    <h3>On this phone</h3>
    <p class="small results">${last('story') ? `Story: ${last('story').clean} of ${last('story').of} greetings right first time. ` : 'The story has not been finished yet. '}${last('build') ? `New greetings built at the first attempt: ${last('build').direct ?? last('build').clean} of ${last('build').of}.` : ''} Lessons finished: ${S.visits}. Nothing leaves this phone.</p>
    <p class="small warn">A prototype. The Yorùbá here follows a textbook and dictionary sources and has not yet been checked by a fluent speaker.</p>
    <button class="sheet-done">Back to the game</button></div>`;
  body.appendChild(d); G.sheet = true;
  const close = () => { hush(); d.remove(); G.sheet = false; G.english = english(); G.posture = posture(); };
  press($('.sheet-close', d), close); $('.sheet-done', d).addEventListener('click', close); d.addEventListener('pointerdown', (e) => { if (e.target === d) close(); });
  for (const b of $$('.grow', d)) b.addEventListener('click', () => say(b.dataset.clip, $('.tune', b)));
  for (const set of $$('.opts', d)) for (const b of $$('button', set)) b.addEventListener('click', () => { S[set.dataset.set] = b.dataset.v; save(); sfx.tap(); for (const o of $$('button', set)) o.setAttribute('aria-pressed', String(o === b)); });
  if (G.chapter === null) hub();
}

// ---------------------------------------------------------------- start
(async () => {
  try { await loadClips(); } catch (e) { app.innerHTML = '<p class="fail">The greetings could not be loaded. Check the connection and reload.</p>'; throw e; }
  const ch = Q.get('ch');
  if (ch === 'card') { hub(); card(); } else if (CHAPTERS.includes(ch)) { hub(); $('.start-btn').addEventListener('click', (e) => { e.stopImmediatePropagation(); audio.ctx.resume?.(); go(ch); }, { capture: true }); } else hub();
})();
