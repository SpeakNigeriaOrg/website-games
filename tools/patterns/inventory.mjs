// Which contrasts between small words our recordings can carry, counted from the data. Prints Markdown tables; plan/patterns-inventory.md
// holds them with the reading of them.   node tools/patterns/inventory.mjs > /tmp/tables.md      --check: only test what the lessons use
// Small words and holds come from content/sentence-links.json (its links are proposals; no fluent speaker has read them).
import fs from 'node:fs';
import { LESSONS, EX, actionOf, isKit } from '../../dev/games/patterns/lessons.js';
const C = new URL('../../dev/games/content/', import.meta.url), read = (f) => JSON.parse(fs.readFileSync(new URL(f, C), 'utf8'));
const kit = read('content.json').words, ex = read('examples.json').examples, links = read('sentence-links.json').sentences, timings = read('timings.json').sentences, byId = Object.fromEntries(kit.map((w) => [w.id, w]));
const norm = (t) => t.normalize('NFC').toLowerCase().split(/[\s,.;!?]+/).filter(Boolean), MAIN = 'femi.o';
const all = [...ex.map((e, i) => ({ n: 'ex' + i, id: e.id, text: e.display, en: e.gloss, k: norm(e.display), voice: e.voice, held: !!links[e.id]?.hold, bad: e.checks.length > 0 || !!e.captureFault, small: (links[e.id]?.tokens ?? []).map((t) => t.kind === 'small') })),
  ...kit.map((w) => ({ n: w.id, id: w.id, text: w.display, en: w.gloss, k: norm(w.display), voice: w.voice, held: false, bad: false, kit: true, small: null }))];
const smallWords = new Set(ex.flatMap((e) => (links[e.id]?.tokens ?? []).flatMap((t, i) => (t.kind === 'small' ? [norm(e.display)[i]] : [])))), usable = (s) => s.voice === MAIN && !s.held && !s.bad;

// ---- what the lessons use must be in the data, letter for letter
const wrong = [], known = new Set(all.flatMap((s) => s.k));
for (const [k, id] of Object.entries(EX)) { const s = all.find((x) => x.id === id); if (!s) wrong.push(`${k}: no such sentence`); else if (!usable(s)) wrong.push(`${k}: ${s.text}: held, flagged or another voice`); else if (!timings[id]) wrong.push(`${k}: no timings`); }
for (const L of Object.values(LESSONS)) { for (const a of [L.toy, ...L.actions]) { const w = byId[actionOf(a).id]; if (!w?.audio || w.voice !== MAIN) wrong.push(`${L.id}: ${a}: no main-voice recording`); }
  for (const S of L.sides) { if (S.small && !known.has(S.small)) wrong.push(`${S.small}: not a form in the data`); for (const id of [...Object.values(S.real).flat(), ...S.models]) { const s = all.find((x) => x.id === id.replace('kit:', '')); if (!s) wrong.push(`${L.id}: ${id} is not in the data`); else if (S.small && !s.k.includes(S.small)) wrong.push(`${s.text} has no ${S.small}`); } } }
if (wrong.length) { console.error(wrong.join('\n')); process.exit(1); } if (process.argv.includes('--check')) { console.log('every form and recording the lessons use is in the data, in the main voice, unflagged and not held'); process.exit(0); }

// ---- 1. pairs that differ in exactly one word, where that word is small on both sides (or is simply not there on one)
const diff = (a, b) => { if (a.length === b.length) { const d = a.flatMap((x, i) => (x !== b[i] ? [i] : [])); return d.length === 1 && a.length > 1 ? [a[d[0]], b[d[0]]] : null; } const [s, l] = a.length < b.length ? [a, b] : [b, a]; if (l.length !== s.length + 1) return null; const i = l.findIndex((_, k) => l.slice(0, k).concat(l.slice(k + 1)).join(' ') === s.join(' ')); return i < 0 ? null : s === a ? ['', l[i]] : [l[i], '']; };
const pairs = []; all.forEach((a, i) => all.slice(i + 1).forEach((b) => { const d = diff(a.k, b.k); if (d && d.every((x) => !x || smallWords.has(x)) && usable(a) && usable(b)) pairs.push([d, a, b]); }));
console.log('| Small words | One recording | The other |\n|---|---|---|'); for (const [d, a, b] of pairs) console.log(`| ${d.map((x) => (x ? '`' + x + '`' : 'nothing')).join(' / ')} | ${a.n} \`${a.text}\` | ${b.n} \`${b.text}\` |`);

// ---- 2. each candidate side: how many sentences open with it, and the actions held on both sides
const opens = (re) => all.filter((s) => !s.kit && re.test(s.k.join(' '))), row = (name, re) => { const l = opens(re), c = l.filter(usable); return { name, l, c, rest: new Set(c.map((s) => s.k.join(' ').replace(re, '').trim())) }; };
const N = '(?:\\S+ )*?', SIDES = {
  want: row('I want to: `mo fẹ́` …', /^mo fẹ́ /), done: row('I have: `mo ti` …', /^(o )?mo ti /), doingI: row('I am: `mò ń` …', /^mò ń /), doing: row('somebody is: … `ń` …', new RegExp(`^(?!mò |ó |o )${N}ń `)), doneX: row('something has: … `ti` …, not `mo` or `a`', /^(?!mo |a |èmi |tí |o |ó |owó )(?:\S+ )+?ti /),
  dont: row('don’t: `má` …', /^(ẹ )?má /), my: row('my: … `mi` as the owner', /^\S+ mi /), the: row('the: … `náà` …', /^(\S+ )?\S+ náà /), many: row('several: `àwọn` … first', /^(gbogbo )?àwọn /), not: row('not: `kò`, `mi ò`', /^(a )?kò |^mi ò /), will: row('will: `máa`, `màá`', /^(mo|a) máa (?!ń)|^màá /) };
console.log('\n| Side | Held | Clean, main voice, not held back | Which |\n|---|---:|---:|---|'); for (const s of Object.values(SIDES)) console.log(`| ${s.name} | ${s.l.length} | ${s.c.length} | ${s.c.slice(0, 40).map((x) => x.n).join(', ')} |`);
const both = (a, b) => [...SIDES[a].rest].filter((x) => SIDES[b].rest.has(x)); console.log('\n| Contrast | Endings recorded whole on both sides |\n|---|---|'); for (const [a, b] of [['want', 'done'], ['doingI', 'done'], ['doing', 'doneX'], ['my', 'the'], ['the', 'many'], ['doing', 'not'], ['dont', 'not']]) console.log(`| ${SIDES[a].name} / ${SIDES[b].name} | ${both(a, b).map((x) => '`' + x + '`').join(', ') || 'none'} |`);
