// The learning path's stones a game is tried on: for each game (and mode), its first and its last stone, with the script that plays it.
import fs from 'node:fs';
export function stoneRuns() {
  const plan = JSON.parse(fs.readFileSync('dev/games/path/path.json', 'utf8')), byGame = {}, runs = [];
  for (const s of plan.units.flatMap((u) => u.meetings.flatMap((m) => m.stones))) (byGame[s.job === 'tone' ? `${s.game}_tone` : s.mode ? `${s.game}~${s.mode}` : s.game] ??= []).push(s);
  for (const [key, list] of Object.entries(byGame)) {
    const game = key.split(/[_~]/)[0], mode = key.split('~')[1];
    // a mode's own path script if there is one (rally_pictures_path.js), else the game's
    const own = mode && fs.existsSync(`tools/devcheck/plays/${game}_${mode}_path.js`) ? `${game}_${mode}_path` : null;
    const script = key.endsWith('_tone') ? `${game}_tone` : own ?? `${game}_path`;
    for (const s of [...new Set([list[0], list[list.length - 1]])]) {
      const query = new URLSearchParams({ path: s.id, focus: s.focus.join(','), review: s.review.join(','), level: s.level, ...(s.mode ? { mode: s.mode } : {}), ...(s.pairs ? { pairs: s.pairs.map((p) => p.join('~')).join(',') } : {}) }).toString();
      runs.push({ game, script, query, stone: s });
    }
  }
  return runs;
}
