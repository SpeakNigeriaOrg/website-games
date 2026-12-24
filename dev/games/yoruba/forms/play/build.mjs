// Fills page.tmpl.html and words.json from the kit, so that no Yorùbá is typed here and the page does not load the kit.
//   node dev/games/yoruba/forms/play/build.mjs [--check]
import fs from 'node:fs';
import assert from 'node:assert/strict';
const at = (f) => new URL(f, import.meta.url), kit = JSON.parse(fs.readFileSync(at('../../../content/content.json'), 'utf8')).words, out = {}, fill = {};
for (const [k, id] of Object.entries({ egbon: 'egbon_older_sibling', aburo: 'aburo_younger_sibling' })) {
  const w = kit.find((x) => x.id === id); assert(w?.audio && fs.existsSync(at('../../../content/' + w.audio)), id + ' has no recording'); assert(w.tone.learner.matchesWritten, id);
  out[k] = { id, display: w.display, syls: w.syllables.map((s) => s.text), audio: w.audio, durationS: w.durationS }; fill[k] = w.display; fill[k + '_audio'] = '../../../content/' + w.audio;
}
const html = fs.readFileSync(at('page.tmpl.html'), 'utf8').replace(/\{(\w+)\}/g, (m, k) => { assert(fill[k], m); return fill[k]; });
for (const [f, text] of [['words.json', JSON.stringify(out, null, 1) + '\n'], ['index.html', html]]) if (process.argv.includes('--check')) assert.equal(fs.readFileSync(at(f), 'utf8'), text, f + ' is out of date'); else fs.writeFileSync(at(f), text);
console.log('ok', Object.values(out).map((w) => w.display).join(' '));
