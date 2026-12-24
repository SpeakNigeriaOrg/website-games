// The retirement of a stand-in, played through on a copy: no database, nothing in the repository touched.   node tools/kit/standins.test.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readRegistry, review, retire, problems, fileName } from './standins.mjs';
import { choose, mayStandIn } from '../../dev/games/engine/recording.js';

const KIT = new URL('../../dev/games/content', import.meta.url).pathname, tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'standins-')), games = path.join(tmp, 'games'), kit = path.join(games, 'content');
try {
  fs.mkdirSync(path.join(games, 'page'), { recursive: true }); fs.cpSync(KIT, kit, { recursive: true, mode: fs.constants.COPYFILE_FICLONE });
  const reg = readRegistry(kit), entry = reg.active[0]; if (!entry) { console.log('no stand-in is in use: nothing to rehearse'); process.exit(0); }
  const { id } = entry, words = JSON.parse(fs.readFileSync(path.join(kit, 'content.json'), 'utf8')).words, wrong = () => problems(kit, { script: false }).filter(([l]) => l.length).map(([, t]) => t), check = () => spawnSync(process.execPath, [new URL('check_kit.mjs', import.meta.url).pathname, `--kit=${kit}`], { encoding: 'utf8' });
  const copy = path.join(kit, entry.file), source = path.join(kit, entry.parts[0].file), page = path.join(games, 'page/index.html');
  assert.deepEqual(wrong(), []); assert.equal(check().status, 0, 'the copy passes');

  // the helper
  assert.equal(choose(id, 'hear', words, reg).standIn, true); assert.equal(choose(id, 'tone', words, reg), null, 'a tone game never gets a stand-in');
  assert.equal(choose(id, 'hear', [{ id, display: entry.form, audio: 'audio/real.mp3' }], reg).standIn, false, 'a recording wins'); assert.throws(() => mayStandIn('anything else'));

  // a source clip changes
  const was = fs.readFileSync(source); fs.appendFileSync(source, 'x'); assert.match(wrong().join(), /made from has changed/); assert.equal(check().status, 1); fs.writeFileSync(source, was);

  // recorded, but not in the kit yet: it says why, stays active, keeps its audio and goes on playing
  assert.deepEqual(review(kit, words), { retiring: [], waiting: [] });
  const wait = review(kit, words, () => 'no verdict'); assert.equal(wait.retiring.length, 0); assert.equal(wait.waiting[0].why, 'no verdict'); retire(kit, wait.retiring, { script: false });
  assert.equal(readRegistry(kit).active.some((e) => e.id === id), true); assert.equal(fs.existsSync(copy), true); assert.equal(choose(id, 'hear', words, readRegistry(kit)).standIn, true); assert.equal(check().status, 0);

  // the kit takes the recording: the check wants the stand-in gone, and the same build retires it
  const real = path.join(kit, 'content.json'), kitFile = JSON.parse(fs.readFileSync(real, 'utf8')), row = { ...kitFile.words.find((w) => w.id === entry.model), id, display: entry.form }, withReal = [...words, row];
  fs.writeFileSync(real, JSON.stringify({ ...kitFile, words: withReal })); assert.match(wrong().join(), /has a recording of/);
  const { retiring, waiting } = review(kit, withReal, () => 'not asked once the kit has it'); assert.equal(retiring.length, 1); assert.equal(waiting.length, 0);

  // it retires, and a page that names the file fails the check until it stops
  fs.writeFileSync(page, `<audio src="../content/${fileName(id)}">`); 
  retire(kit, retiring, { script: false }); const after = readRegistry(kit);
  assert.equal(after.active.some((e) => e.id === id), false); assert.equal(after.retired.at(-1).replacedBy, row.audio); assert.equal(fs.existsSync(copy), false); assert.equal(choose(id, 'hear', withReal, after).standIn, false, 'the recording plays now');
  assert.match(problems(kit, { script: false }).flatMap(([l]) => l).join(), /page\/index\.html>standin-/); assert.equal(check().status, 1);
  fs.rmSync(page); assert.deepEqual(wrong(), [], 'and passes once no page names it');
  fs.writeFileSync(page, `recordingOf('no_such_id', 'hear')`); assert.match(wrong().join(), /neither a recording nor a stand-in/);
  console.log(`standins: ${entry.form} retires as it should (rehearsed on a copy)`);
} finally { fs.rmSync(tmp, { recursive: true, force: true }); }
