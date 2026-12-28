// Makes the short videos of the page for lecturers (dev/games/lectures/) out of pictures that are already on the lesson pages, and out of the talking drum.
// A picture is shown alone and moves by itself; what only tells a reader what to touch is left out.
//   node tools/film/lectures.mjs [name ...]     (the dev server must be running: node tools/devcheck/serve.mjs dev/games 8000)
//   --jobs N (default 3)
// Every video also gets a still beside it, name.jpg. They are short and small, so unlike other films they are kept with the pages, and go to the media bucket with the recordings.
import { spawn, spawnSync } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { openPage, sleep, BASE } from '../devcheck/measure.mjs';
const HERE = path.dirname(fileURLToPath(import.meta.url)), OUT = path.join(HERE, '../../dev/games/lectures/video'), argv = process.argv.slice(2), J = argv.indexOf('--jobs'), JOBS = J < 0 ? 3 : +argv.splice(J, 2)[1];
const G = { first: 'FIRST', days: 'DAYS', describing: 'DESCRIBING', asking: 'ASKING', 'at-home': 'HOME', 'after-the-verb': 'READ', counting: 'COUNT', eating: 'EAT', 'in-colour': 'COLOURS', doing: 'DOING', greetings: 'GREET', 'family-words': 'KIN', feelings: 'FEELINGS' };
// name: [page, which picture, what happens [second, what], seconds, second of the still]. s is the picture; b(id) touches a thing in it.
const at = (i, n = 0) => `s.box.dataset.scene === '${i}' && --n < 0`.replace('--n < 0', n ? `++k > ${n}` : 'true'), act = (key) => `s.box.dataset.key === '${key}'`, word = (w) => `s.box.dataset.word === '${w}'`;
const steps = (n, gap, first = 1.5) => Array.from({ length: n }, (_, i) => [first + i * gap, 's.next()']);
export const CLIPS = {
  lamp: ['first', at('lamp'), steps(2, 5.5, 1.5), 13.5, 5], sun: ['days', at('sky'), steps(4, 5, 1.2), 21.5, 4],
  cap: ['describing', at('size'), steps(4, 2.4, 1.6), 12, 9.5], dogs: ['describing', at('which'), [[1.4, `pick('kekere')`], [4.4, `pick('funfun')`], [7.6, `pick('kekere')`]], 11, 6.5],
  blinds: ['asking', at('hide'), [[1.6, `b('w-who')`], [5, `b('w-who')`], [6.6, `b('w-what')`], [10, `b('w-what')`], [11.6, `b('w-where')`]], 15.5, 4.4],
  sit: ['at-home', act('sit'), [[1.2, 's.press()']], 9, 8], sweep: ['at-home', act('sweep'), [[1, 's.press()']], 6.5, 5.5], cook: ['eating', act('cook'), [[1, 's.press()']], 6.5, 5.5],
  bring: ['doing', at('bring'), [[1.4, `b('w-wa')`], [6, `b('w-lo')`]], 10.5, 5], table: ['eating', at('table'), [[1.2, `b('h-yam')`], [6, `b('h-water')`]], 11, 5],
  dye: ['in-colour', at('dye'), [[1.4, `b('p-2')`], [4, `b('p-4')`], [6.6, `b('p-6')`], [9.2, `b('p-7')`], [11.8, `b('p-8')`]], 14.5, 5.8],
  children: ['family-words', at('line'), [[1.6, `b('mover')`], [4.6, `b('mover')`], [7.6, `b('mover')`]], 11, 7],
  cowries: ['counting', at('ring'), [[1.6, `b('less')`], [4.4, `b('less')`], [7.2, `b('more')`], [9.8, `b('more')`], [12.4, `b('more')`]], 15.5, 9],
  owner: ['at-home', word('onile'), [[2.2, 's.lift()']], 8, 5], read: ['after-the-verb', word('kawe'), [[1, 's.end(0)'], [5, 's.end(1)']], 9, 3], morning: ['greetings', word('kaaro'), [[1, 's.end(0)'], [5, 's.end(1)']], 9, 8.4],
  ...Object.fromEntries(['fear', 'anger', 'shame'].map((k) => ['turn-' + k, ['feelings', at('turn'), [[.05, `s.pick('${k}')`], [2.4, 's.next()'], [7, 's.next()']], 11.5, 6.2]])),
  // a page of its own: [its address, the second of the still]
  'build-fire': ['/lectures/build/?w=fire', 28.5], 'build-fish': ['/lectures/build/?w=fish', 15.8], 'build-kitchen': ['/lectures/build/?w=kitchen', 27.5], 'build-two': ['/lectures/build/?w=two', 20], 'build-school': ['/lectures/build/?w=school', 3.2], 'build-zebra': ['/lectures/build/?w=zebra', 9.5], 'build-young': ['/lectures/build/?w=young', 7.8], 'build-sing': ['/lectures/build/?w=sing', 8.4], 'build-boat': ['/lectures/build/?w=boat', 16.5], 'turn-hunger': ['/lectures/build/?w=hunger', 7],
  'drum-word': ['/lectures/drum/?w=keke_bicycle'], 'drum-heights': ['/lectures/drum/?w=mu_take,mu_to_drink'], 'drum-sentence': ['/lectures/drum/?line=play'], 'film-car': ['/films/tones/?f=come'], 'film-smile': ['/films/tones/?f=smile'],
};
const PROMPT = /^(Pull|Touch|Turn the|Tell|Let (the|it)|Put|Move|Run|Open|Now take|Take|Lift|Choose|Set|Shut|Cook|Sweep|Sit|Do it|Send|Push|Give|Walk|Start|Light|no recording)/;
const director = ([page, which, todo, seconds]) => `(() => { const wait = setInterval(() => { const D = window.${G[page]}; if (!D?.ready) return; clearInterval(wait); let k = 0; const s = D.scenes.find((s) => ${which}); if (!s) throw new Error('no such picture');
  window.__film_quiet = (t) => ${PROMPT}.test(t); const css = document.createElement('style'); css.textContent = 'html,body{overflow:hidden!important;background:#dfe3d3!important}body *{visibility:hidden!important}.filmed,.filmed *{visibility:visible!important}.filmed{position:fixed!important;left:0!important;top:0!important;width:720px!important;max-width:none!important;margin:0!important;border-radius:0!important;z-index:99999!important}.filmed button{outline:none!important;opacity:0!important}'; document.head.append(css);
  s.box.classList.add('filmed'); s.moved = 1; if (s.fixed) s.box.style.setProperty('width', '720px', 'important'); s.size(); window.__scene_filmed = s; const b = (id) => { const e = s.box.querySelector('[data-id="' + id + '"]'); if (!e) throw new Error('nothing called ' + id); e.click(); }, pick = (a) => s.picks.find((p) => p.dataset.a === a).click();
  window.__film = { start() { ${todo.map(([t, what]) => `setTimeout(() => { ${what}; }, ${t * 1000});`).join(' ')} }, duration: ${seconds} }; }, 50); })()`;
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const names = argv.length ? argv : Object.keys(CLIPS), work = fs.mkdtempSync(path.join(os.tmpdir(), 'lectures-')); fs.mkdirSync(OUT, { recursive: true }); const size = {}, bad = [];
  const p = await openPage({ width: 720, height: 900 }); // how tall each picture is
  for (const n of names) { const c = CLIPS[n]; if (!c) throw new Error('no clip called ' + n); if (c[0][0] === '/') { size[n] = [1280, 720]; continue; } fs.writeFileSync(path.join(work, n + '.js'), director(c));
    await p.send('Page.navigate', { url: `${BASE}/yoruba/${c[0]}/` }); await sleep(400); await p.ev(director(c)); let h = 0; for (let i = 0; i < 100 && !h; i++) { await sleep(100); h = await p.ev('window.__scene_filmed ? __scene_filmed.box.offsetHeight : 0'); } if (!h) { bad.push(n + ': not found'); continue; } size[n] = [1440, Math.floor(h) * 2]; }
  await p.send('Browser.close').catch(() => {});
  let port = 9420; const one = (n) => new Promise((done) => { const c = CLIPS[n], mp4 = path.join(work, n + '.mp4'), own = c[0][0] === '/', url = own ? BASE + c[0] : `${BASE}/yoruba/${c[0]}/`;
    const x = spawn('node', [path.join(HERE, 'export.mjs'), url, '--out', mp4, '--size', size[n].join('x'), '--scale', own ? '1.3333333' : '2', '--fps', '30', '--crf', '23', ...(own ? [] : ['--script', path.join(work, n + '.js')])], { stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, PORT: String(port += 10) } }); let said = ''; for (const o of [x.stdout, x.stderr]) o.on('data', (d) => (said += d));
    x.on('close', (code) => { const warn = said.split('\n').filter((l) => /^warning|^export:/.test(l)); if (code || !fs.existsSync(mp4)) { bad.push(`${n}: ${said.slice(-400)}`); return done(); } fs.copyFileSync(mp4, path.join(OUT, n + '.mp4')); const long = +said.match(/([\d.]+) s, \d+ frames/)[1];
      spawnSync('ffmpeg', ['-v', 'error', '-y', '-ss', String(own ? c[1] ?? long * .55 : c[4]), '-i', mp4, '-frames:v', '1', '-vf', 'scale=960:-2', '-q:v', '4', path.join(OUT, n + '.jpg')]); const log = JSON.parse(fs.readFileSync(path.join(work, n + '.sound.json'))).sounds.length; console.log(`${n}: ${size[n].join('x')}, ${long} s, ${Math.round(fs.statSync(mp4).size / 1024)} KB, ${log} sounds`, warn.join(' / ')); done(); }); });
  const queue = names.filter((n) => size[n]); await Promise.all(Array.from({ length: JOBS }, async () => { while (queue.length) await one(queue.shift()); })); fs.rmSync(work, { recursive: true, force: true });
  const list = {}; for (const n of Object.keys(CLIPS)) { const f = path.join(OUT, n + '.mp4'); if (!fs.existsSync(f)) continue; const q = JSON.parse(spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'stream=codec_type,width,height:format=duration', '-of', 'json', f], { encoding: 'utf8' }).stdout), v = q.streams.find((s) => s.codec_type === 'video'); list[n] = { w: v.width, h: v.height, seconds: +(+q.format.duration).toFixed(1), sound: q.streams.some((s) => s.codec_type === 'audio') }; }
  fs.writeFileSync(path.join(OUT, 'list.json'), JSON.stringify(list, null, 1) + '\n'); if (bad.length) { console.error(bad.join('\n')); process.exit(1); } process.exit(0);
}
