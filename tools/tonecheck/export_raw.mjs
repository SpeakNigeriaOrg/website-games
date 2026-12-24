// Copies recordings, exactly as they were captured, from the dictionary database to the folder outside git that the tone checker reads.
//
//   node tools/tonecheck/export_raw.mjs [--platform=<dir>] [--settings=<file>] [--out=<dir>]
//
// Writes <out>/recordings.json and <out>/files/<sha256>.bin (default out: $TONECHECK_HOME/audio/raw, or ~/Dev/tonecheck-models/audio/raw).
//   word takes   take 1 (normal) and take 2 (slow), the raw capture where one is stored
//   slow clips   only for slow takes whose whole recording was not kept
//   sentences    the recordings behind dev/games/content/examples.json
// The connection is the one tools/kit/export_unused.mjs uses: address read from <settings>, never printed or written, session read-only
// (checked before the first query), every statement a SELECT. Files are named by content, so running it again only adds.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const arg = (k, d) => process.argv.find((a) => a.startsWith(`--${k}=`))?.slice(k.length + 3) ?? d;
const HOME = os.homedir(), REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const PLATFORM = path.resolve(arg('platform', process.env.PLATFORM ?? path.join(HOME, 'Dev/yoruba_student_dict_platform')));
const SETTINGS = arg('settings', process.env.SETTINGS ?? path.join(PLATFORM, 'api/local.settings.json'));
const OUT = path.resolve(arg('out', path.join(process.env.TONECHECK_HOME ?? path.join(HOME, 'Dev/tonecheck-models'), 'audio/raw')));
if (OUT === REPO || OUT.startsWith(REPO + path.sep)) throw new Error('raw recordings never go inside the repository');
const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));

const pg = createRequire(path.join(PLATFORM, 'package.json'))('pg');
const url = read(SETTINGS).Values.DATABASE_URL.replace(/([?&])sslmode=[^&]*&?/, '$1').replace(/[?&]$/, '');
const scrub = (e) => String(e?.message ?? e).replace(/postgres(ql)?:\/\/\S+/g, '<database>');
const db = new pg.Client({ connectionString: url, ssl: { rejectUnauthorized: false }, options: '-c default_transaction_read_only=on' });
try { await db.connect(); } catch (e) { console.error(`could not reach the database: ${scrub(e)}`); process.exit(2); }
if ((await db.query('show transaction_read_only')).rows[0].transaction_read_only !== 'on') { await db.end(); throw new Error('the session is not read-only; stopping'); }
const q = async (sql, params) => { if (!/^\s*select\b/i.test(sql)) throw new Error('SELECT only'); return (await db.query(sql, params)).rows; };

fs.mkdirSync(path.join(OUT, 'files'), { recursive: true });
let bytes = 0, added = 0;
const save = (data) => {
  if (!data) return null;
  const sha = crypto.createHash('sha256').update(data).digest('hex'), rel = `files/${sha}.bin`, to = path.join(OUT, rel);
  bytes += data.length; if (!fs.existsSync(to)) { fs.writeFileSync(to, data); added++; } return rel;
};
try {
  const takes = [];
  const list = await q(`select u.utterance_id::text id, u.word_id "wordId", u.take_number take, u.recorded_syllables syllables, u.recorded_at at, s.display_name voice,
      u.raw_audio_data is not null "hasRaw" from utterances u join speakers s using (speaker_id) where u.take_number in (1, 2) order by u.utterance_id`);
  for (const t of list) {
    const file = save((await q('select coalesce(raw_audio_data, audio_data) a from utterances where utterance_id = $1', [t.id]))[0].a), row = { ...t, file };
    if (!file && t.take === 2) row.clips = (await q('select syllable_position pos, raw_audio_data a from syllable_observations where utterance_id = $1 order by syllable_position', [t.id])).map((c) => save(c.a));
    takes.push(row);
  }
  const kit = read(path.join(REPO, 'dev/games/content/examples.json')).examples, sentences = [];
  for (const e of kit) {
    const r = (await q('select example_text text, submitted_at at, audio_data a from word_examples where example_id = $1', [e.id]))[0];
    if (!r) { console.log('no longer in the database:', e.id); continue; }
    sentences.push({ id: e.id, voice: e.voice, text: r.text.normalize('NFC'), at: r.at, file: save(r.a), kitAudio: e.audio, repair: e.repair });
  }
  fs.writeFileSync(path.join(OUT, 'recordings.json'), JSON.stringify({ exportedAt: new Date().toISOString(), takes, sentences }, null, 1));
  console.log(`${takes.length} word takes (${takes.filter((t) => !t.file).length} without a whole recording), ${sentences.length} sentences; ${added} new files, ${(bytes / 1e6).toFixed(0)} MB read; ${OUT}`);
} catch (e) { console.error(scrub(e)); process.exitCode = 1; } finally { await db.end(); }
