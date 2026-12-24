// The sheet: every person, face, pose, animal, thing and cloth in the kit, each with the call that draws it.
import { FACES, HAIRS, PEOPLE, POSES, person, skinOf } from './people.js';
import { ANIMALS, actsOf, animal } from './animals.js';
import { FOODS, PROPS, okada, plate, prop, sign } from './props.js';
import { PRINTS, swatch } from './patterns.js';
import { actor, animalActor, okadaFrame, stage, thing } from './puppet.js';
const $ = (id) => document.getElementById(id), rest = () => new Promise((r) => setTimeout(r)), t0 = performance.now();
const show = (v) => typeof v === 'string' ? `'${v}'` : typeof v === 'object' && v ? `{ ${Object.entries(v).map(([k, q]) => `${k}: ${show(q)}`).join(', ')} }` : String(v), call = (fn, a, o) => `${fn}(${[a !== undefined && show(a), o && Object.keys(o).length && show(o)].filter(Boolean).join(', ')})`;
const fig = (host, html, label) => { const f = document.createElement('figure'); f.innerHTML = html; const c = document.createElement('code'); c.textContent = label; f.append(c); host.append(f); return f; };
const row = (host, title, w) => { const h = document.createElement('h3'), r = document.createElement('div'); h.textContent = title; r.className = 'row'; if (w) r.style.setProperty('--w', w); host.append(h, r); return r; };

// ---- moving
const box = (label, view, opts, build, buttons) => { const f = fig($('movingrow'), '', label), host = document.createElement('div'); f.prepend(host); const s = stage(host, { view, ...opts }), again = build(s); for (const [n, fn] of Object.entries(again || {})) { const b = document.createElement('button'); b.textContent = n; b.onclick = fn; f.append(b); } return s; };
const loop = (a, fn) => { fn(); const id = setInterval(() => { if (!a.t.busy) fn(); }, 900); return id; };
box("actor('beads').wave().hop(2)", [-200, -480, 400, 500], {}, (s) => { const a = s.add(actor('beads', { x: 0, face: 'smile' })); loop(a, () => a.wave().hop(2)); return { Wave: () => a.wave(), Hop: () => a.hop(2), 'Lean in': () => a.leanIn(), Nod: () => a.nod(), Talk: () => a.say(1600) }; });
box("animalActor('goat').act('joy')", [-20, 20, 270, 370], {}, (s) => { s.add(thing('window')); const a = s.add(animalActor('goat')); a.act('ask'); return Object.fromEntries([['Ask', 'ask'], ['Joy', 'joy'], ['Chew', 'chew'], ['Refuse', 'no'], ['Full', 'full']].map(([n, k]) => [n, () => a.act(k)])); });
box("actor('mother').go(1240, 4200); actor('bunches').go(-1240, 2100, 'run')", [-420, -680, 840, 700], {}, (s) => { const m = s.add(actor('mother', { x: 0, facing: 'right', face: 'smile' })), k = s.add(actor('bunches', { x: 0, face: 'joy' })); loop(m, () => { m.t.p.x = -620; m.go(1240, 4200); }); loop(k, () => { k.t.p.x = 620; k.go(-1240, 2100, 'run'); }); });
box("thing(okadaFrame({ rider: 'father', passenger: 'lowcut' }))", [-430, -620, 860, 640], {}, (s) => { const a = s.add(thing(okadaFrame({ rider: 'father', passenger: 'lowcut' }))); loop(a, () => { a.t.p.x = 800; a.joints({ x: -800 }, 3600, 'lin'); }); });
box("animalActor('laneDog').act('run', 2200, -840)", [-260, -280, 520, 300], {}, (s) => { const a = s.add(animalActor('laneDog')); loop(a, () => { a.t.p.x = 420; a.act('run', 2200, -840); }); });
box("stage(host, { view, renderer: 'svg' })", [-200, -480, 400, 500], { renderer: 'svg' }, (s) => { const a = s.add(actor('lowcut', { pose: 'point', face: 'talking' })); loop(a, () => a.nod(2).face('smile').joints({}, 700)); });
await document.fonts.load('700 46px Andika', 'ẸỌ'); await rest();

// ---- people
for (const who of PEOPLE) { const r = row($('peoplerows'), who, '118px'); fig(r, person(who, { height: 210, title: who }), call('person', who)); for (const face of Object.keys(FACES)) fig(r, person(who, { face, crop: 'head', height: 150 }), call('person', who, { face, crop: 'head' })); await rest(); }
for (const who of ['natural', 'lowcut', 'rows', 'mother', 'father', 'grandmother', 'grandfather']) { const r = row($('poserows'), who, '150px'); for (const pose of Object.keys(POSES)) if (pose !== 'ride') { const o = { pose, ...(pose === 'point' ? { face: 'talking' } : {}) }; fig(r, person(who, { ...o, height: pose === 'sleep' ? 90 : 220 }), call('person', who, o)); } await rest(); }
for (const [who, o] of [['rows', { facing: 'right' }], ['beads', { wear: { col: '#ece4d0', low: '#23523a' } }], ['natural', { skin: 'light', wear: { print: 'fans' } }], ['puffs', { hair: 'natural' }], ['tall', { wear: { legs: 'shorts' } }], ['mother', { wear: { print: 'adire', lowPrint: 'adire' } }], ['mother', { skin: 'dark', wear: { col: '#ece4d0', lowPrint: 'wheels' } }], ['father', { wear: { print: 'keys' } }], ['grandmother', { wear: { lowPrint: 'sanyan' } }], ['grandfather', { facing: 'left', pose: 'sit' }]]) fig($('mix'), person(who, { ...o, height: 230 }), call('person', who, o));
for (const o of [{ rider: 'father' }, { rider: 'mother', passenger: 'beads', colour: 'blue' }, { rider: { preset: 'father', helmet: 'blue' }, passenger: { preset: 'grandmother', helmet: 'yellow' }, colour: 'green', facing: 'right' }]) fig($('riderrow'), okada({ ...o, width: 300 }), call('okada', o));
fig($('riderrow'), person('lowcut', { pose: 'ride', height: 200 }), "person('lowcut', { pose: 'ride' })"); await rest();

// ---- animals
for (const a of ANIMALS) { const r = row($('animalrows'), a, '120px'); fig(r, animal(a, { height: 190, title: a }), call('animal', a)); for (const act of actsOf(a)) if (act !== 'rest') { const o = { act, at: { chew: 200, look: 400, chomp: 100, run: 500 }[act] ?? 300 }; fig(r, animal(a, { ...o, height: 160 }), call('animal', a, o)); } await rest(); }

// ---- things
for (const n of PROPS) fig($('proprow'), prop(n, { height: /window|door/.test(n) ? 220 : 120, title: n }), call('prop', n)); await rest();
for (const f of FOODS) { fig($('foodrow'), plate(f, { height: 100 }), call('plate', f)); if (f === FOODS[0]) for (const left of [1, 0]) fig($('foodrow'), plate(f, { left, height: 100 }), call('plate', f, { left })); }
const { words } = await (await fetch('../content/content.json')).json(), list = Array.isArray(words) ? words : Object.values(words), word = (id) => list.find((w) => w.id === id);
for (const [id, o] of [['ounje_food', {}], ['buredi_bread', { ground: '#a33a2a' }], ['iresi_rice', { ground: '#dba02c', letters: '#211c1b' }], ['aso_cloth', { ground: '#23523a' }]]) if (word(id)) fig($('signrow'), sign(word(id), { ...o, height: 90 }), `sign(word('${id}')${Object.keys(o).length ? ', ' + show(o) : ''})`);
for (const p of PRINTS) fig($('clothrow'), swatch(p), `print('${p}') · patternDef('${p}')`);
document.documentElement.dataset.done = Math.round(performance.now() - t0); window.HAIRS = Object.keys(HAIRS); window.SKINS = Object.keys(skinOf); window.kit = { person, animal, okada };
