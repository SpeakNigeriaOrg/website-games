// Two checks from one scripted round per game (plan/spec/game-design.md sections 4, 8.1 and 8.2), one browser at a time:
// - target sizes: every touchable thing at 360x640 and at 430x932, in millimetres, against section 8.2;
// - the hand: the share of the round with nothing to do, and real decisions a minute (from the 430x932 round).
//
//   node tools/devcheck/round_measures.mjs together river     these games
//   node tools/devcheck/round_measures.mjs --all              every game with a play script (about an hour)
//   --tag=<name>  --resume  --report  as in random_touch.mjs    --only=360x640   one size
//   Writes out/round-measures[-<name>].json and .md. BASE, CHROME_PATH and CHROME_ARGS pass through to check.mjs.
//
// The hand: definitions, and why most decision counts are a range, are in measure.mjs (handSource).
// Sizes are the element's own box, held still, while input was open. "Under 15 mm" is too small at any age (ages 6 to 9 need 15);
// "under 20 mm" is too small for ages 3 to 5. Canvas games draw their own answers: their size is known only if they pass `targets` to shell.decision().
import fs from 'node:fs';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { CANVAS, GAMES, OUT, SIZES, pxPerMm } from './measure.mjs';

const args = process.argv.slice(2), flag = (n) => args.find((a) => a.startsWith(`--${n}=`))?.slice(n.length + 3), has = (n) => args.includes(`--${n}`);
const games = has('all') ? GAMES : args.filter((a) => !a.startsWith('--')), TAG = flag('tag') ?? '', SCREENS = flag('only') ? [flag('only')] : ['430x932', '360x640'];
const here = path.dirname(OUT), file = (ext) => path.join(OUT, `round-measures${TAG ? '-' + TAG : ''}.${ext}`);
fs.mkdirSync(OUT, { recursive: true });
const data = (has('resume') || has('report')) && fs.existsSync(file('json')) ? JSON.parse(fs.readFileSync(file('json'), 'utf8')) : { startedAt: new Date().toISOString(), rows: {} };

const run = (game, size) => new Promise((done) => execFile('node', [path.join(here, 'check.mjs'), game, path.join(here, 'plays', game + '.js'), `--tag=sizes-${size}`],
  { encoding: 'utf8', timeout: 400000, maxBuffer: 1 << 26, env: { ...process.env, SIZE: size, TARGETS: '1', FEEL: '1' } }, (e, stdout, stderr) => { const get = (n) => { const m = stdout.match(new RegExp(`  ${n} (\\{.*)`))?.[1]; return m ? JSON.parse(m) : null; };
    done({ ok: !e, targets: get('targetsjson'), hand: get('handjson'), why: e ? (stdout + stderr).trim().split('\n').slice(-2).join(' | ').slice(0, 220) : undefined }); }));

export function sizeTable(rows, screen) {
  const px = pxPerMm(+screen.split('x')[0]), out = [`| Game | Answer | Smallest | In mm | Largest | Side by side or together | Smallest gap | Under the standard |`, '|---|---|---|---|---|---|---|---|'];
  for (const [game, r] of Object.entries(rows)) { const t = r[screen]?.targets; if (!t) { out.push(`| \`${game}\` | not measured${r[screen]?.why ? ': the play script stopped' : ''} | | | | | | |`); continue; }
    const q = t.kinds.filter((k) => k.role !== 'shell').sort((a, b) => a.mm - b.mm); if (!q.length) { out.push(`| \`${game}\` | ${CANVAS.has(game) ? 'drawn on a canvas: size unknown to the page' : 'none seen standing still'} | | | | | | |`); continue; }
    q.forEach((k, i) => { const gap = k.role === 'choice' && t.gapMm !== null ? `${t.gapPx} px, ${t.gapMm} mm` : ''; const bad = [k.mm < SIZES.answer6to9 ? 'under 15 mm: too small at any age' : k.mm < SIZES.answer3to5 ? 'under 20 mm: too small for ages 3 to 5' : ''].filter(Boolean).join('; ');
      out.push(`| ${i ? '' : `\`${game}\``} | \`.${k.kind}\`${k.role === 'other' ? ' (not marked as an answer)' : ''} | ${k.small.join(' x ')} px${k.kind === 'key-zone' ? ` (${k.label})` : ''} | ${k.mm} | ${k.large.join(' x ')} px | ${k.role === 'choice' ? k.most || '' : ''} | ${gap} | ${bad || 'meets it'} |`); }); }
  return `At ${screen}, ${px} px a millimetre\n\n` + out.join('\n');
}
export function handTable(rows) {
  return '| Game | Nothing for the hand to do | of which locked | nothing touchable | before input opened | Real decisions a minute | Round measured |\n|---|---|---|---|---|---|---|\n' + Object.entries(rows).map(([game, r]) => { const h = r['430x932']?.hand; if (!h) return `| \`${game}\` | not measured | | | | | |`;
    return `| \`${game}\` | ${h.nothingExact ? '' : CANVAS.has(game) || ['rally', 'blocks'].includes(game) ? 'at least ' : ''}${h.nothingShare}%${h.nothingExact ? ' (exact)' : ''} | ${h.nothingLocked}% | ${h.nothingEmpty}% | ${h.nothingBefore}% | ${h.realDecisionsPerMin ?? (h.decisionsLow === null ? 'unknown' : h.decisionsLow === h.decisionsHigh ? `about ${h.decisionsLow}` : `${h.decisionsLow} to ${h.decisionsHigh}`)} | ${Math.round(h.measured)} s${h.finished ? '' : ', no finale'} |`; }).join('\n');
}
const save = () => { fs.writeFileSync(file('json'), JSON.stringify(data, null, 1)); fs.writeFileSync(file('md'), [...SCREENS.map((s) => sizeTable(data.rows, s)), handTable(data.rows)].join('\n\n') + '\n'); };
if (!has('report')) for (const game of games) { data.rows[game] ??= {};
  for (const size of SCREENS) { if (has('resume') && data.rows[game][size]?.targets) continue; data.rows[game][size] = await run(game, size); save(); const r = data.rows[game][size];
    console.log(`${game} ${size}: ${r.ok ? 'ok' : 'SCRIPT FAILED ' + r.why}${r.targets ? ', kinds ' + r.targets.kinds.map((k) => `${k.kind} ${k.mm}mm`).join(', ') : ''}${r.hand ? `, nothing to do ${r.hand.nothingShare}%, decisions ${r.hand.decisionsLow}-${r.hand.decisionsHigh}` : ''}`); } }
save(); console.log('\n' + fs.readFileSync(file('md'), 'utf8'));
