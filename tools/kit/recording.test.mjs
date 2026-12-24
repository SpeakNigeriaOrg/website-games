// Which recordings a page may play (dev/games/engine/recording.js): node tools/kit/recording.test.mjs. No database, no browser.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { choose, usable } from '../../dev/games/engine/recording.js';
const kit = JSON.parse(fs.readFileSync(new URL('../../dev/games/content/content.json', import.meta.url), 'utf8')).words, by = (id) => kit.find((w) => w.id === id);
const row = (more) => ({ id: 'x', display: 'x', audio: 'audio/x.mp3', ...more }), all = (v) => ({ words: v, tone: v, path: v, pathTone: v }), standins = { active: [{ id: 'x', form: 'x', file: 'audio/standin_x.mp3' }] };
// the helper
assert.equal(usable(row({ inclusion: all('included') })), true); assert.equal(usable(row({ inclusion: all('excluded') })), false);
assert.equal(usable(row({})), true, 'a row without verdicts is played, as loadContent does'); assert.equal(usable(null), false); assert.equal(usable(row({ audio: null })), false);
assert.equal(usable(row({ inclusion: { ...all('included'), words: 'excluded', tone: 'excluded' } })), true, 'the strict profiles do not forbid a take');
assert.equal(usable(row({ inclusion: { ...all('included'), pathTone: 'excluded' } }), 'hear'), true); assert.equal(usable(row({ inclusion: { ...all('included'), pathTone: 'excluded' } }), 'tone'), false);
// the choice: a take ruled out is like none at all
const bad = [row({ inclusion: all('excluded') })], good = [row({ inclusion: all('included') })];
assert.equal(choose('x', 'hear', bad, null), null); assert.equal(choose('x', 'hear', bad, standins).standIn, true); assert.equal(choose('x', 'tone', bad, standins), null);
assert.deepEqual(Object.keys(choose('x', 'hear', good, standins)).sort(), ['display', 'id', 'standIn', 'url']); assert.equal(choose('x', 'hear', good, standins).standIn, false);
assert.throws(() => choose('x', 'singing', good, null));
// the kit as it is: every take ruled out gives null, every other gives its own file
let out = 0; for (const w of kit) { const r = choose(w.id, 'hear', kit, null); if (w.inclusion?.path === 'excluded') { out++; assert.equal(r, null, w.id); } else if (w.audio) assert.ok(r.url.endsWith(w.audio), w.id); }
for (const id of ['baba_father', 'omo_child', 'omi_water', 'daadaa_good', 'gbona_hot', 'ohun_thing']) if (by(id)?.inclusion?.path === 'excluded') assert.equal(choose(id, 'meaning', kit, null), null, id);
console.log(`recording: ${kit.length} words, ${out} takes ruled out and never returned; all checks passed`);
