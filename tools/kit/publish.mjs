// Puts the games' recordings and pictures in the media bucket, under suite/. What to do in Cloudflare first: plan/media-bucket.md.
//
//   node tools/kit/publish.mjs --dry-run            says what it would send, sends nothing
//   node tools/kit/publish.mjs                      sends new and changed files, then the list (so a half-finished publish is never in use)
//   node tools/kit/publish.mjs --only content/img   only this folder of dev/games; everything else stays as it was last published
//   node tools/kit/publish.mjs --to <folder>        makes the same thing in a folder of this computer instead (tools/kit/media_server.mjs serves it)
//   node tools/kit/publish.mjs --check [address]    asks the public address for a file the way the games do, and says what is wrong
//
// The keys come from the environment and nowhere else (the same four names the dictionary platform's publisher uses):
//   R2_ACCOUNT_ID  R2_ACCESS_KEY_ID  R2_SECRET_ACCESS_KEY  and R2_BUCKET_NAME (if set, it must be speak-nigeria-game-media).
// Without them it is a dry run, and says so. It only ever adds, and only under suite/: it cannot delete, and it never touches story/ or what the platform wrote.
//
// A file's address holds the fingerprint of its bytes (media_lib.mjs), so a reprocessed recording gets a new address and the old one stays for sites
// already out there. Last of all it writes dev/games/media-map.json, the list of what is published: commit it. tools/assemble_site.mjs goes by it.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { BUCKET, GAMES, MOST_BYTES, PREFIX, RECORD, headersFor, keyOf, packed, readConfig, readRecord, survey } from './media_lib.mjs';
import { bucketOf } from './r2.mjs';

const args = process.argv.slice(2), known = ['--dry-run', '--only', '--to', '--check'];
const after = (f) => { const i = args.indexOf(f); if (i < 0) return null; const v = args[i + 1]; return v && !v.startsWith('--') ? v : ''; };
for (const [i, a] of args.entries()) if (!known.includes(a) && !['--only', '--to', '--check'].includes(args[i - 1])) { console.error(`I do not know "${a}". I know ${known.join(' ')}.`); process.exit(2); }
const mb = (n) => (n / 1e6).toFixed(1) + ' MB', count = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;

if (args.includes('--check')) process.exit(await check((after('--check') || readConfig().address).replace(/\/$/, '')) ? 0 : 1);

const to = after('--to'), only = after('--only')?.replace(/^dev\/games\/|\/$/g, '') ?? null;
if (to === '' || only === '') { console.error(`${to === '' ? '--to' : '--only'} needs a folder`); process.exit(2); }
// The keys may sit in .env.r2 at the top of the repository (git ignores .env*). What is already in the environment wins.
try { process.loadEnvFile(new URL('../../.env.r2', import.meta.url)); } catch {}
const { R2_ACCOUNT_ID: account, R2_ACCESS_KEY_ID: id, R2_SECRET_ACCESS_KEY: secret, R2_BUCKET_NAME: asked } = process.env, keys = account && id && secret;
if (asked && asked !== BUCKET) { console.error(`R2_BUCKET_NAME is ${asked}. The games' media goes to ${BUCKET} and nowhere else; nothing was sent.`); process.exit(2); }
const dry = args.includes('--dry-run') || (!to && !keys), recordAt = to ? path.join(to, PREFIX, 'maps', 'latest.json') : path.join(GAMES, RECORD);

// ---- what there is, and what is already there
const all = survey(), mine = all.filter((f) => !only || f.file === only || f.file.startsWith(only + '/')), held = mine.filter((f) => f.held), good = mine.filter((f) => !f.held), last = readRecord(recordAt);
if (!mine.length) { console.error(`no recordings or pictures under ${only}`); process.exit(2); }
const before = last ? last.list ?? {} : {}, store = to ? folder(to) : keys ? bucketOf({ account, bucket: BUCKET, id, secret }) : null;
const there = store ? await store.list(PREFIX + '/') : new Map(Object.entries(before).map(([f, p]) => [keyOf(f, p), null]));
const send = good.filter((f) => { const size = there.get(keyOf(f.file, f.print)); return size === undefined || (size !== null && size !== f.bytes); });
const list = Object.fromEntries(Object.entries(before).filter(([f]) => !mine.some((m) => m.file === f) && all.some((a) => a.file === f && !a.held))); for (const f of good) list[f.file] = f.print; // --only leaves the rest as it was published
const sorted = Object.fromEntries(Object.entries(list).sort(([a], [b]) => (a < b ? -1 : 1))), version = createHash('sha256').update(JSON.stringify(sorted)).digest('hex').slice(0, 12);

console.log(`${count(mine.length, 'file')} of recordings and pictures${only ? ` under ${only}` : ''}, ${mb(mine.reduce((n, f) => n + f.bytes, 0))}.`);
const kinds = {}; for (const f of send) { const k = f.file.startsWith('content/') ? f.file.split('/').slice(0, 2).join('/') : f.file.split('/')[0]; (kinds[k] ??= [0, 0, 0])[0]++; kinds[k][1] += f.bytes; if (before[f.file]) kinds[k][2]++; }
console.log(send.length ? `To send: ${count(send.length, 'file')}, ${mb(send.reduce((n, f) => n + f.bytes, 0))}${!store && !last ? ' (nothing has been published from this copy yet)' : ''}` : 'Nothing to send: every file is already there.');
for (const [k, [n, b, c]] of Object.entries(kinds).sort((a, b) => b[1][1] - a[1][1])) console.log(`  ${mb(b).padStart(9)}  ${String(n).padStart(5)}  ${k}${c ? ` (${c} changed)` : ''}`);
if (held.length) { console.log(`Not sent, and never will be as things stand: ${count(held.length, 'file')}. They stay beside the pages.`); const why = {}; for (const f of held) (why[f.held.replace(/ this take of .*/, ' the take out').replace(/ \([\w ]+\)$/, '')] ??= []).push(f); for (const [w, l] of Object.entries(why)) console.log(`  ${l.length}  ${w}: ${l.slice(0, 4).map((f) => f.held.match(/rules this take of .* \((\S+)\)$/)?.[1] ?? path.basename(f.file)).join(', ')}${l.length > 4 ? ' ...' : ''}`); }

if (dry) { console.log(keys || to ? '\nDry run: nothing was sent.' : '\nThis was a dry run: nothing was sent, because the keys are not set (R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY; see plan/media-bucket.md).'); process.exit(0); }

// ---- the files first, the list last
let done = 0; const queue = [...send], fail = [];
await Promise.all(Array.from({ length: 8 }, async () => { while (queue.length && !fail.length) { const f = queue.shift(); try { const body = fs.readFileSync(path.join(GAMES, f.file)); if (body.length > MOST_BYTES) throw new Error('too big'); await store.put(keyOf(f.file, f.print), body, headersFor(keyOf(f.file, f.print))); if (++done % 200 === 0) console.log(`  ${done} of ${send.length}`); } catch (e) { fail.push(e.message); } } }));
if (fail.length) { console.error(`\nSTOPPED after ${count(done, 'file')}: ${fail[0]}\nThe list was not written, so nothing uses what was sent. Run it again: it carries on from where it stopped.`); process.exit(1); }
if (last?.version === version && (to || there.has(`${PREFIX}/maps/${version}.json`))) { console.log(`\nThe list is unchanged (version ${version}).`); if (!to) process.exit(0); }
const map = JSON.stringify({ v: version, files: packed(sorted) }), put = (key, body) => store.put(key, Buffer.from(body), headersFor(key));
await put(`${PREFIX}/maps/${version}.json`, map); await put(`${PREFIX}/maps/latest.json`, to ? JSON.stringify({ ...JSON.parse(map), version, list: sorted }) : map);
if (!to) fs.writeFileSync(recordAt, JSON.stringify({ about: 'What is in the media bucket: path -> fingerprint. Written by tools/kit/publish.mjs, read by tools/assemble_site.mjs. Do not edit; commit it.', version, list: sorted }, null, 1) + '\n');
console.log(`\nPublished version ${version}: ${done} sent, ${good.length - send.length} already there.${to ? ` Laid out in ${path.resolve(to)}.` : ` Written down in dev/games/${RECORD}; commit it, then run node tools/assemble_site.mjs.`}`);

function folder(dir) { // the bucket's stand-in
  const at = (key) => path.join(dir, key);
  return { async list(prefix) { const out = new Map(), go = (d) => { if (fs.existsSync(at(d))) for (const e of fs.readdirSync(at(d), { withFileTypes: true })) e.isDirectory() ? go(`${d}/${e.name}`) : out.set(`${d}/${e.name}`, fs.statSync(at(`${d}/${e.name}`)).size); }; go(prefix.replace(/\/$/, '')); return out; },
    async put(key, body) { fs.mkdirSync(path.dirname(at(key)), { recursive: true }); fs.writeFileSync(at(key), body); } };
}

/** Asks the public address as a page does: once plainly (an <img>), once as a script on the games' site (a game's fetch). */
async function check(address) {
  const list = readRecord()?.list, bad = [], ok = (yes, text) => { console.log(`${yes ? 'ok  ' : 'NO  '} ${text}`); if (!yes) bad.push(text); };
  let file, print; if (list) [file, print] = Object.entries(list).find(([f]) => f.endsWith('.mp3')) ?? [];
  if (!file) { console.log(`Nothing has been published yet (no dev/games/${RECORD}), so there is no file to ask ${address} for.`); return false; }
  const url = `${address}/${print}/${file}`; console.log(url);
  for (const [who, headers] of [['a picture or a play button', {}], ['a game (it reads the file itself)', { origin: 'https://games.speaknigeria.org' }]]) {
    const r = await fetch(url, { headers }).catch((e) => ({ status: e.message, headers: new Headers(), arrayBuffer: async () => [] })); const allow = r.headers.get('access-control-allow-origin'); await r.arrayBuffer();
    ok(r.status === 200, `${who}: the file is there (${r.status})`); if (r.status !== 200) continue;
    ok(allow === '*' || (allow === headers.origin && allow), `${who}: other sites may read it (access-control-allow-origin: ${allow ?? 'missing'})${allow ? '' : headers.origin ? ' -> step 1 of plan/media-bucket.md' : ' -> step 2 of plan/media-bucket.md'}`);
    ok(/immutable/.test(r.headers.get('cache-control') ?? ''), `${who}: browsers may keep it (cache-control: ${r.headers.get('cache-control') ?? 'missing'})`);
  }
  console.log(bad.length ? `\n${count(bad.length, 'thing')} to put right before switching over.` : '\nAll well.'); return !bad.length;
}
