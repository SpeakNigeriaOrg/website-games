// Paints the pictures that only a topic page uses into dev/games/topics/art/, with the brushes and the people of the live classes (dev/games/slides/paint/).
//   node tools/topics/pictures.mjs [name,name…]      Needs Google Chrome, cwebp, and dev/games served at SITE (default http://localhost:8051/)
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import { execFileSync, spawn } from 'node:child_process';
const only = process.argv[2]?.split(','), SITE = process.env.SITE ?? 'http://localhost:8051/', ART = path.join(import.meta.dirname, '../../dev/games/topics/art'), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'topic-paint-')), sleep = (ms) => new Promise((r) => setTimeout(r, ms));
/** runs in the page */
async function shop() {
  const { painted } = await import('/slides/paint/brush.js'), { draw } = await import('/slides/draw.js'), { measures, still } = await import('/slides/paint/acts.js');
  const INK = 'stroke="#2b1a10" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"', svg = (w, h, s) => `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">${s}</svg>`;
  const sheet = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; return [c, g]; };
  /** a person on the sheet: x of the middle, y of the soles, how tall; facing the other way with turn */
  const person = (g, who, fr, x, y, tall, turn) => { const H = measures(who).H, k = tall / H, v = [-H, -H * 1.5, H * 2, H * 1.7], p = still(who, typeof fr === 'string' ? fr : { fr }, 0, v, k); g.save(); g.translate(x, y); if (turn) g.scale(-1, 1); g.drawImage(p, v[0] * k, v[1] * k, v[2] * k, v[3] * k); g.restore(); };
  const thing = (g, n, x, y, s) => g.drawImage(painted('t-' + n, draw(n), [0, 0, 200, 200], s / 100), x - s / 2, y - s / 2, s, s), own = (g, n, w, h, s, x, y, W) => g.drawImage(painted('t-' + n, svg(w, h, s), [0, 0, w, h], 2 * W / w), x, y, W, W * h / w);
  return {
    // everybody here gives, takes and beckons with their own right hand: it is on the left of the picture unless they are turned
    // a mother at her food calls to a boy who is coming in at the door
    callin() { const [c, g] = sheet(600, 450);
      own(g, 'doorway', 200, 300, `<path d="M20 292V12H180V292Z" fill="#b9cdd6" ${INK}/><path d="M20 210Q100 190 180 212V292H20Z" fill="#8fb878"/><path d="M8 296V4H192V296H168V28H32V296Z" fill="#8a5633" ${INK}/>`, 368, 62, 226);
      { const { w, h, L } = measures('friend'); person(g, 'friend', { face: 'smile', j: { fx: -w - L * .55, fy: h - L * .75, hF: 'open', bend: 1, nx: w + 6, ny: h + L * .95, hN: 'flat' }, props: [] }, 486, 408, 280); }
      { const { w, h, L, leg, p } = measures('mum'); person(g, 'mum', { face: 'joy', j: { ...p('sit'), nx: -w - L * .5, ny: h - L * .05, hN: 'open', rN: -160, bendN: -1, fx: -w * .9, fy: h + L * .8, hF: 'flat' }, props: [{ what: 'k:stool', s: leg[1] * 1.18, at: [w * .35, -leg[1] * .56, 'g'], under: 1 }] }, 122, 420, 400, true); }
      own(g, 'lowtable', 200, 90, `<path d="M32 30L24 86M168 30L176 86" stroke="#2b1a10" stroke-width="15" stroke-linecap="round"/><path d="M32 30L24 86M168 30L176 86" stroke="#8a5633" stroke-width="8" stroke-linecap="round"/><path d="M8 18H192V36H8Z" fill="#a9713f" ${INK}/>`, 216, 338, 180); thing(g, 'iyanplate', 306, 300, 142); return c; },
    // gàrí and hot water in a bowl, pressed with a flat stick until it holds together
    press() { const [c, g] = sheet(480, 480), { w, h, L } = measures('mum');
      person(g, 'mum', { face: 'smile', j: { fx: -w * .42, fy: h + L * .2, hF: 'fist', bend: 1, nx: -w * .1, ny: h + L * .42, hN: 'fist', bendN: -1, gy: 1, hr: -6 }, props: [] }, 240, 905, 880);
      own(g, 'stick', 60, 260, `<path d="M24 6Q30 0 36 6V170Q58 184 52 250H8Q2 184 24 170Z" fill="#b98149" ${INK}/>`, 196, 222, 46); own(g, 'fists', 90, 110, [[6, 4], [14, 54]].map(([x, y]) => `<path d="M${x + 8} ${y}H${x + 60}Q${x + 72} ${y + 22} ${x + 60} ${y + 44}H${x + 8}Q${x - 4} ${y + 22} ${x + 8} ${y}Z" fill="#8d5636" ${INK}/><path d="M${x + 30} ${y + 13}H${x + 62}M${x + 30} ${y + 23}H${x + 64}M${x + 30} ${y + 33}H${x + 62}" fill="none" stroke="#3c2113" stroke-width="3"/>`).join(''), 190, 262, 58);
      own(g, 'ebabowl', 300, 210, `<ellipse cx="150" cy="62" rx="138" ry="40" fill="#1f4f7d" ${INK}/><path d="M40 62Q46 16 110 20Q150 0 196 22Q256 18 260 64Q200 98 150 96Q84 96 40 62Z" fill="#f3cf58" ${INK}/><path d="M72 52Q92 36 118 42M190 44Q214 40 232 56" fill="none" stroke="#fff3b8" stroke-width="7" stroke-linecap="round"/><path d="M12 62Q14 172 92 200H208Q286 172 288 62Q282 104 150 104Q18 104 12 62Z" fill="#2f6fa8" ${INK}/><path d="M40 140q18-16 36 0t36 0t36 0t36 0t36 0t36 0" fill="none" stroke="#ffe08a" stroke-width="7" stroke-linecap="round"/>`, 82, 318, 316);
      return c; },
    // the oldest and two children round one bowl
    onebowl() { const [c, g] = sheet(600, 400), sit = (who, turned) => { const { w, h, L, leg, p } = measures(who); return { face: 'smile', j: { ...p('sit'), ...(turned ? { nx: -w - L * .45, ny: h + L * .4, hN: 'fist', bendN: -1, fx: -w * .9, fy: h + L * .8, hF: 'flat' } : { fx: -w - L * .75, fy: h + L * .35, hF: 'fist', bend: -1, nx: -w * .5, ny: h + L * .78, hN: 'flat' }) }, props: [{ what: 'k:stool', s: leg[1] * 1.18, at: [w * .35, -leg[1] * .56, 'g'], under: 1 }] }; };
      person(g, 'grandpa', sit('grandpa'), 478, 392, 392); person(g, 'child', sit('child', true), 66, 388, 300, true); person(g, 'friend', sit('friend', true), 168, 392, 270, true);
      own(g, 'bigbowl', 300, 150, `<ellipse cx="150" cy="52" rx="138" ry="36" fill="#5d3518" ${INK}/><path d="M34 56Q54 4 118 16Q160 -4 196 18Q262 14 268 58Q200 86 150 84Q84 84 34 56Z" fill="#f6efdc" ${INK}/><path d="M70 42Q90 28 114 32M196 34Q220 32 236 46" fill="none" stroke="#fffdf4" stroke-width="7" stroke-linecap="round"/><path d="M12 52Q20 128 96 142H204Q280 128 288 52Q282 88 150 88Q18 88 12 52Z" fill="#8a5633" ${INK}/>`, 226, 262, 176);
      own(g, 'mat', 300, 40, `<path d="M20 6H280L296 34H4Z" fill="#c9a45c" ${INK}/>`, 200, 346, 230); return c; },
    // the house is behind them, and the trays go out to the neighbours
    trays() { const [c, g] = sheet(600, 450); thing(g, 'house', 458, 200, 330);
      const carry = (who) => { const { w, h, L, M, p } = measures(who); return { face: 'joy', j: { ...p('walk'), ph: .6 + Math.PI / 2, fx: -w - 6, fy: h - L * .9, hF: 'flat', rF: -90, bend: -1, nx: w + 4, ny: h - L * .9, hN: 'flat', rN: -90, bendN: 1 }, props: [{ what: 'akarapic', s: L * 1.95, at: [-2, M.y - 128, 'n'] }] }; };
      person(g, 'friend', carry('friend'), 300, 432, 280); person(g, 'child', carry('child'), 112, 440, 300); return c; },
  };
}
const chrome = spawn(process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + dir, '--no-first-run', SITE + 'slides/paint/'], { stdio: 'ignore' }), end = (n) => { chrome.kill(); setTimeout(() => { try { fs.rmSync(dir, { recursive: true, force: true }); } catch { /* Chrome is still closing */ } process.exit(n); }, 500); };
let port; while (!port) { await sleep(100); try { port = fs.readFileSync(dir + '/DevToolsActivePort', 'utf8').split('\n')[0]; } catch { /* not yet */ } } let tab; while (!tab) { tab = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.url.includes('/paint/')); await sleep(50); }
const ws = new WebSocket(tab.webSocketDebuggerUrl); await new Promise((r) => { ws.onopen = r; }); let id = 0; const wait = {}; ws.onmessage = (e) => { const m = JSON.parse(e.data); wait[m.id]?.(m.result); };
const ev = (expression) => new Promise((r) => { wait[++id] = r; ws.send(JSON.stringify({ id, method: 'Runtime.evaluate', params: { expression, returnByValue: true, awaitPromise: true } })); }).then((r) => { if (r.exceptionDetails) { console.error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text); end(1); throw new Error('stopped'); } return r.result.value; });
for (let i = 0; !await ev('!!window.shop?.ready'); i++) { if (i > 400) { console.error('the paint shop did not open'); end(1); break; } await sleep(100); }
await ev(`(${shop})().then((s) => { window.topicShop = s; })`); fs.mkdirSync(ART, { recursive: true });
for (const n of only ?? await ev('Object.keys(topicShop)')) { const png = path.join(dir, n + '.png'), to = path.join(ART, n + '.webp'); fs.writeFileSync(png, Buffer.from((await ev(`topicShop.${n}().toDataURL('image/png')`)).split(',')[1], 'base64')); execFileSync('cwebp', ['-quiet', '-q', '80', '-m', '6', '-alpha_q', '60', png, '-o', to]); console.log(n, Math.round(fs.statSync(to).size / 1024) + ' KB'); }
end(0);
