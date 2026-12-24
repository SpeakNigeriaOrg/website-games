// What does a size budget cost in picture quality?
//   node tools/light/budget.mjs <light-dist dir> <cache dir> [--budget 500]
// Reads the build's report and page lists, and the ladders images.py measured, and re-prices every game's pictures at
// each quality target without encoding anything. A game's files are split three ways:
//   shared  held once for every game: engine, fonts, three.js, files at the root (in 5 or more pages' lists)
//   words   the kit: this game's pack, its recordings and word pictures (content/)
//   own     everything else: the game's code, art, clips and its own audio. THIS is what the 500 KB budget is about.
import fs from 'node:fs';
import path from 'node:path';

const DIST = path.resolve(process.argv[2]), CACHE = path.resolve(process.argv[3]);
const BUDGET = (+(process.argv.includes('--budget') ? process.argv[process.argv.indexOf('--budget') + 1] : 500)) * 1024;
const report = JSON.parse(fs.readFileSync(DIST + '-report.json', 'utf8')), lists = JSON.parse(fs.readFileSync(DIST + '-pages.json', 'utf8'));
const ladders = Object.fromEntries(Object.entries(report.images).map(([l, c]) => [l, JSON.parse(fs.readFileSync(path.join(CACHE, 'img', c.key, 'ladder.json'), 'utf8')).rows]));
const TIERS = [['SSIM 0.985', 0.985, 1], ['shipped: 0.98, worst 5% 0.92', 0.98, 1, 0.92], ['0.98', 0.98, 1], ['0.975', 0.975, 1], ['0.97', 0.97, 1], ['0.96', 0.96, 1], ['0.95', 0.95, 1], ['3/4 size', 0, 0.75], ['1/2 size', 0, 0.5]];
/** Smallest encode reaching the target at this scale; for the smaller sizes, the best-scoring WebP and AVIF there are. */
function price(rows, target, scale, fmts, p5 = 0) {
  const c = rows.filter((r) => r.scale === scale && fmts.includes(r.fmt)).sort((a, b) => a.bytes - b.bytes);
  if (scale !== 1) return c.filter((r) => (r.fmt === 'webp' ? r.q === 75 : r.q === 45)).sort((a, b) => a.bytes - b.bytes)[0];
  return c.find((r) => r.ssim >= target && r.p5 >= p5) ?? c.filter((r) => r.ssim >= target).sort((a, b) => b.p5 - a.p5)[0] ?? c.sort((a, b) => b.ssim - a.ssim)[0];
}
const count = {};
for (const list of Object.values(lists)) for (const e of list) count[e.u] = (count[e.u] ?? 0) + 1;
const classOf = (e) => ((e.logical ?? '').startsWith('content/') ? 'words' : count[e.u] >= 5 || /^(engine|fonts)\//.test(e.logical ?? '') ? 'shared' : 'own');
const kb = (n) => Math.round(n / 1024);
const out = {};
for (const [game, list] of Object.entries(lists)) {
  const g = out[game] = { shared: 0, words: 0, ownOther: 0, ownPictures: 0, wordsAudio: 0, ownKinds: {}, tiers: {} };
  const ownImgs = [];
  for (const e of list) {
    const c = classOf(e);
    if (c === 'own' && ladders[e.logical]) { ownImgs.push(e.logical); g.ownPictures++; } else if (c === 'own') { g.ownOther += e.wire; g.ownKinds[e.kind] = (g.ownKinds[e.kind] ?? 0) + e.wire; } else g[c] += e.wire;
    if (c === 'words' && e.kind === 'audio') g.wordsAudio += e.wire;
  }
  for (const [name, t, s, p5] of TIERS) {
    let webp = 0, best = 0, worst = 1, mean = 0;
    for (const l of ownImgs) { const w = price(ladders[l], t, s, ['webp'], p5), b = price(ladders[l], t, s, ['webp', 'avif'], p5); webp += w.bytes; best += b.bytes; worst = Math.min(worst, b.ssim); mean += b.ssim / ownImgs.length; }
    g.tiers[name] = { webp: g.ownOther + webp, avif: g.ownOther + best, worstSsim: ownImgs.length ? +worst.toFixed(3) : null, meanSsim: ownImgs.length ? +mean.toFixed(3) : null };
  }
  g.fits = TIERS.map(([n]) => n).find((n) => g.tiers[n].avif <= BUDGET) ?? 'none';
  g.fitsWebp = TIERS.map(([n]) => n).find((n) => g.tiers[n].webp <= BUDGET) ?? 'none';
}
fs.writeFileSync(DIST + '-budget.json', JSON.stringify(out, null, 1));
console.log(`own = the game's code, art and clips; words = its pack, recordings, word pictures; KB on the wire. Budget ${kb(BUDGET)} KB for "own".`);
console.log('| Game | own, not pictures | pictures | ' + TIERS.map((t) => t[0]).join(' | ') + ' | first tier under budget (AVIF / WebP only) | words | shared | own, not pictures: largest kinds |');
console.log('|---|---|---|' + TIERS.map(() => '---').join('|') + '|---|---|---|---|');
for (const [game, g] of Object.entries(out).sort((a, b) => b[1].tiers['0.98'].avif - a[1].tiers['0.98'].avif)) {
  if (game.startsWith('learn')) continue;
  console.log(`| ${game} | ${kb(g.ownOther)} | ${g.ownPictures} | ${TIERS.map(([n]) => kb(g.tiers[n].avif)).join(' | ')} | ${g.fits} / ${g.fitsWebp} | ${kb(g.words)} | ${kb(g.shared)} | ${Object.entries(g.ownKinds).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k, v]) => k + ' ' + kb(v)).join(', ')} |`);
}
