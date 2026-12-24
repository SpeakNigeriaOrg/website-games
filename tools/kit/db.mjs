// The one way the kit tools open the dictionary: read-only. The session starts with default_transaction_read_only=on, that is
// checked before the first query, and only a SELECT is accepted. The address comes from the platform's own settings file and is
// never printed, logged or written.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';

const HOME = os.homedir(), DEFAULT = path.join(HOME, 'Dev/yoruba_student_dict_platform');
export const platformDir = (given) => path.resolve(given ?? process.env.PLATFORM ?? DEFAULT);
/** An error's text with any database address taken out. */
export const scrub = (e) => String(e?.message ?? e).replace(/postgres(ql)?:\/\/\S+/g, '<database>');

/** { q(sql, params) -> rows, end() }. platform: a checkout with node_modules (pg); settings: its api/local.settings.json. */
export async function openDictionary({ platform = platformDir(), settings = process.env.SETTINGS ?? path.join(DEFAULT, 'api/local.settings.json') } = {}) {
  const pg = createRequire(path.join(platform, 'package.json'))('pg');
  const url = JSON.parse(fs.readFileSync(settings, 'utf8')).Values.DATABASE_URL.replace(/([?&])sslmode=[^&]*&?/, '$1').replace(/[?&]$/, '');
  const db = new pg.Client({ connectionString: url, ssl: { rejectUnauthorized: false }, options: '-c default_transaction_read_only=on' });
  try { await db.connect(); } catch (e) { throw new Error(`could not reach the database: ${scrub(e)}`); }
  if ((await db.query('show transaction_read_only')).rows[0].transaction_read_only !== 'on') { await db.end(); throw new Error('the session is not read-only; stopping'); }
  return { q: async (sql, params) => { if (!/^\s*select\b/i.test(sql)) throw new Error('SELECT only'); return (await db.query(sql, params)).rows; }, end: () => db.end() };
}
