// The checks a play script cannot make for yoruba/brother-sister: node tools/devcheck/brother_sister_checks.mjs [robot] [silent] [keys] [plain] [weight] [shots]
//   robot   touches at random among Grandma's three, and the two ways of cheating without listening: always the same face, always the same side
//   silent  the phone gives no sound at all: every beat still happens, and nothing is recorded as chosen
//   keys    the whole page by keyboard, with reduced motion, and what a screen reader is given in order
//   plain   scripts off: the answer is on the first screen at 360x640
//   weight  what arrives before the wall, before the first sound and in all; paint times, and again with the processor six times slower
//   shots   the pictures in the page's own shots/ folder
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { BASE, openPage, sleep } from './measure.mjs';
const URL_ = `${BASE}/yoruba/brother-sister/`, want = process.argv.slice(2), all = !want.length, does = (n) => all || want.includes(n); let bad = 0;
const SHOTS = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../dev/games/yoruba/brother-sister/shots'); fs.mkdirSync(SHOTS, { recursive: true });
const jpg = async (p, n) => fs.writeFileSync(path.join(SHOTS, n + '.jpg'), Buffer.from((await p.send('Page.captureScreenshot', { format: 'jpeg', quality: 82 })).data, 'base64'));
const note = (ok, s) => { if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${s}`); };
async function visit(o, fn) { const p = await openPage(o); try { if (o.before) await o.before(p); if (o.inject) await p.send('Page.addScriptToEvaluateOnNewDocument', { source: o.inject }); await p.send('Page.navigate', { url: URL_ }); await sleep(o.wait ?? 2500); await fn(p); if (p.errors.length) note(false, 'errors: ' + p.errors.join(' | ')); } catch (e) { note(false, e.message); } finally { await p.close(); } }
const HELP = `const w = (ms) => new Promise((r) => setTimeout(r, ms)), st = PAGE.st, b = (n) => document.querySelector('.wall [data-n="' + n + '"]'), until = async (f, m = 60000) => { for (let t = 0; t < m; t += 20) { if (f()) return true; await w(20); } throw new Error('stuck in beat ' + st.beat + ': ' + f); };
  const key = (n, k) => { const e = b(n); e.focus(); if (e.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true })) && (k === 'Enter')) e.click(); };
  const walk = async () => { for (const n of ['a', 'b', 'd']) { b(n).click(); await w(150); } for (const k of ['ArrowLeft', 'ArrowLeft', 'ArrowRight', 'ArrowRight']) { key('you', k); await w(150); } };`;

if (does('robot')) await visit({ inject: 'const later = window.setTimeout; window.setTimeout = (f, ms, ...a) => later(f, (ms || 0) / 12, ...a);' }, async (p) => { // the page's clock runs twelve times faster; its choices do not change
  const r = await p.ev(`(async () => { ${HELP} await until(() => PAGE.kit); await walk(); const out = {};
    const how = { random: (c) => c[Math.random() * c.length | 0], 'the short girl, else either': (c) => c.includes('a') ? 'a' : c[Math.random() * 2 | 0], 'always the left': (c) => c[0] };
    for (const k in how) { let n = 0, ok = 0; const L = localStorage; for (let round = 0; round < 60; round++) { if (st.beat !== 3) { b('gran').click(); } await until(() => st.beat === 3);
        for (let i = 0; i < 4; i++) { await until(() => st.open && st.sent === i); const c = [...document.querySelectorAll('[data-choice]')].filter((e) => !e.hidden).sort((x, y) => x.offsetLeft - y.offsetLeft).map((e) => e.dataset.n); b(how[k](c)).click(); while (st.sent === i) { await until(() => st.open || st.sent > i); if (st.sent > i) break; b(st.order[st.want === 'egbon' ? 0 : 2]).click(); } }
        n += st.calls.length; ok += st.calls.filter((c) => c.ok).length; await until(() => st.beat !== 3); if (st.beat === 4) { b('piece').click(); } await until(() => st.beat === 5); }
      out[k] = [ok, n]; } return out; })()`);
  for (const k in r) { const [ok, n] = r[k], sd = Math.sqrt(n) / 2; note(Math.abs(ok - n / 2) < 3 * sd, `robot, ${k}: ${ok} of ${n} first touches right (${Math.round(100 * ok / n)}%; chance is 50%)`); }
});

if (does('silent')) await visit({ inject: `AudioContext.prototype.resume = async () => {}; Object.defineProperty(BaseAudioContext.prototype, 'state', { get: () => 'suspended' }); AudioBufferSourceNode.prototype.start = () => {};` }, async (p) => {
  const r = await p.ev(`(async () => { ${HELP} await until(() => PAGE.kit); await walk(); const m0 = JSON.parse(localStorage.getItem('yo-games-memory-v1')); await until(() => st.beat === 3); let read = 0;
    for (let i = 0; i < 4; i++) { await until(() => st.open && st.sent === i); if (!b('word').hidden && b('word').textContent === PAGE.FORM[st.want].text && document.querySelector('.live').textContent.includes(PAGE.FORM[st.want].text)) read++; b(st.order[st.want === 'egbon' ? 0 : 2]).click(); }
    await until(() => st.beat === 4); key('piece', 'Enter'); await until(() => st.beat === 5); const m = JSON.parse(localStorage.getItem('yo-games-memory-v1')); return { read, shown: st.calls.every((c) => c.shown), asked: Object.values(m).reduce((s, e) => s + e.n, 0), met: Object.values(m).every((e) => e.met) }; })()`);
  note(r.read === 4 && r.shown && r.asked === 0 && r.met, 'no sound: her word is written up in all four calls, every beat is reached, nothing counts as chosen ' + JSON.stringify(r));
});

if (does('keys')) await visit({ width: 360, height: 640, before: (p) => p.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] }) }, async (p) => {
  const press = async (key, code, text) => { for (const type of ['keyDown', 'keyUp']) await p.send('Input.dispatchKeyEvent', { type, key, code, windowsVirtualKeyCode: { Tab: 9, Enter: 13, ArrowLeft: 37, ArrowRight: 39 }[key], ...(text && type === 'keyDown' ? { text } : {}) }); await sleep(60); };
  const on = () => p.ev(`document.activeElement?.dataset?.n || document.activeElement?.dataset?.k || document.activeElement?.tagName`), to = async (n) => { for (let i = 0; i < 40; i++) { if (await on() === n) return; await press('Tab', 'Tab'); } throw new Error('Tab never reaches ' + n); };
  const order = []; for (let i = 0; i < 14; i++) { await press('Tab', 'Tab'); order.push(await on()); } console.log('     Tab goes: ' + order.join(' '));
  await p.ev('window.scrollTo(0, 0)'); for (const n of ['a', 'b', 'd']) { await to(n); await press('Enter', 'Enter', '\r'); await sleep(900); } await to('you'); for (const k of ['ArrowLeft', 'ArrowLeft', 'ArrowRight', 'ArrowRight', 'ArrowRight']) { await press(k, k); await sleep(700); }
  note(await p.ev(`PAGE.st.order.at(-1) === 'you' && document.querySelector('[data-n=you]').getAttribute('aria-valuetext') === 'last in the line'`), 'arrow keys walk you to the back');
  await p.ev(`(async () => { ${HELP} await until(() => st.beat === 3 && st.open); })()`); for (let i = 0; i < 4; i++) { await p.ev(`(async () => { ${HELP} await until(() => st.open && st.sent === ${i}); })()`); await to(await p.ev(`PAGE.st.order[PAGE.st.want === 'egbon' ? 0 : 2]`)); await press('Enter', 'Enter', '\r'); }
  await p.ev(`(async () => { ${HELP} await until(() => st.beat === 4); })()`); await to('piece'); await press('Enter', 'Enter', '\r'); await p.ev(`(async () => { ${HELP} await until(() => st.beat === 5); })()`); note(true, 'keyboard, reduced motion: every beat to the photograph');
  await to('paper'); await press('Enter', 'Enter', '\r'); note(/dinner/.test(await p.ev(`document.querySelector('.live').textContent`)), 'the paper by key'); await to('mum'); note(await p.ev(`document.activeElement.href.includes('/family/')`), 'your mother is a link to the game');
  const { nodes } = await p.send('Accessibility.getFullAXTree'), by = new Map(nodes.map((n) => [n.nodeId, n])), deep = (n) => [n, ...(n.childIds ?? []).flatMap((i) => by.has(i) ? deep(by.get(i)) : [])], say = deep(nodes[0]).filter((n) => !n.ignored && ['heading', 'button', 'slider', 'link', 'group'].includes(n.role?.value)).map((n) => `${n.role.value}: ${n.name?.value}${n.value?.value !== undefined ? ' = ' + n.value.value : ''}`); console.log('     ' + say.join('\n     '));
  note(say[0]?.startsWith('heading') && say.findIndex((s) => s.startsWith('link')) < say.findIndex((s) => s.startsWith('group')) && say.every((s) => !/: (undefined)?$/.test(s)), 'screen reader: heading, answer, then the wall, everything named');
});

if (does('plain')) await visit({ width: 360, height: 640, before: (p) => p.send('Emulation.setScriptExecutionDisabled', { value: true }) }, async (p) => {
  await jpg(p, 'scripts-off-360x640'); await p.send('Emulation.setScriptExecutionDisabled', { value: false }); // read the page as it stands; its scripts have not run
  const r = await p.ev(`(() => { const q = (s) => document.querySelector(s).getBoundingClientRect(); return { ran: !!window.PAGE, h1: q('h1').bottom, egbon: q('[data-k=egbon]').bottom, aburo: q('[data-k=aburo]').bottom, wall: getComputedStyle(document.querySelector('.wall')).display, wide: document.documentElement.scrollWidth }; })()`);
  note(!r.ran && r.aburo < 640 && r.egbon < 640 && r.wall === 'none' && r.wide <= 360, 'scripts off: both words on the first screen ' + JSON.stringify(r));
});

if (does('weight')) for (const slow of [1, 6]) {
  const got = []; await visit({ width: 360, height: 640, wait: 0, before: async (p) => { await p.send('Emulation.setDeviceMetricsOverride', { width: 360, height: 640, deviceScaleFactor: 2, mobile: true }); await p.send('Network.enable'); await p.send('Network.setCacheDisabled', { cacheDisabled: true }); if (slow > 1) await p.send('Emulation.setCPUThrottlingRate', { rate: slow }); } }, async (p) => {
    for (let i = 0; i < 200 && !(await p.ev('!!window.PAGE?.kit').catch(() => false)); i++) await sleep(50); await sleep(1200);
    const r = await p.ev(`(async () => { const fcp = performance.getEntriesByName('first-contentful-paint')[0]?.startTime, res = performance.getEntriesByType('resource').map((e) => ({ n: e.name.split('/').pop(), b: e.decodedBodySize, t: e.startTime })), html = performance.getEntriesByType('navigation')[0].decodedBodySize, gz = {}; for (const e of performance.getEntriesByType('resource').filter((e) => /\\.(js|css|json)$/.test(e.name))) { const s = (await fetch(e.name)).body.pipeThrough(new CompressionStream('gzip')); gz[e.name.split('/').pop()] = (await new Response(s).arrayBuffer()).byteLength; } const h = (await fetch(location.href)).body.pipeThrough(new CompressionStream('gzip')); return { fcp: Math.round(fcp), painted: PAGE.painted, html, hz: (await new Response(h).arrayBuffer()).byteLength, res, gz }; })()`);
    const kb = (x) => (x / 1024).toFixed(0) + ' KB', wall = r.res.filter((e) => e.t < r.painted), rest = r.res.filter((e) => e.t >= r.painted), z = (l) => l.reduce((s, e) => s + (r.gz[e.n] ?? e.b), 0), sum = (l) => l.reduce((s, e) => s + e.b, 0);
    console.log(`     processor x${slow}: words of the answer at ${r.fcp} ms, wall painted at ${r.painted} ms`); if (slow === 1) { console.log(`     to the painted wall: ${kb(r.html + sum(wall))} as files, ${kb(r.hz + z(wall))} compressed (${wall.map((e) => e.n + ' ' + kb(e.b)).join(', ')})`); console.log(`     then, to be ready to sound: ${kb(sum(rest))} as files, ${kb(z(rest))} compressed (${rest.map((e) => e.n + ' ' + kb(e.b)).join(', ')})`); }
    note(r.fcp < 1000, 'the answer is readable within a second'); if (r.painted >= 1000) console.log('     the wall itself takes longer than a second here');
  });
}

if (does('shots')) for (const [w, h] of [[360, 640], [430, 932], [932, 430]]) await visit({ width: w, height: h, before: (p) => p.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 2, mobile: true }) }, async (p) => {
  const go = (js) => p.ev(`(async () => { ${HELP} ${js} })()`), shot = (n) => jpg(p, `${n}-${w}x${h}`);
  await go('await until(() => PAGE.kit)'); await shot('1-start'); await go(`b('a').click(); await w(1500)`); await shot('2-born-first'); await go(`b('a').click(); await until(() => st.tall?.i === 0); await w(150)`); await shot('3-you-call-her-tall'); await go(`b('b').click(); await w(1000); b('d').click(); await w(1300)`); await shot('4-born-after'); await go(`key('you', 'ArrowLeft'); await w(1300)`); await shot('5-you-passed-him');
  await go(`key('you', 'ArrowLeft'); await w(900); key('you', 'ArrowRight'); await until(() => st.beat === 3 && st.asks === 1 && !st.open); await w(250)`); await shot('6-grandma-calls'); await go(`for (let i = 0; i < 4; i++) { await until(() => st.open && st.sent === i); b(st.order[st.want === 'egbon' ? 0 : 2]).click(); } await until(() => st.beat === 4); await w(900)`); await shot('7-which-is-a-brother');
  await go(`b('piece').click(); await w(2200)`); await shot('8-a-boy'); await go(`await until(() => st.beat === 5); await w(1000)`); await shot('9-photograph'); note(true, `shots ${w}x${h}`);
});
process.exit(bad ? 1 : 0);
