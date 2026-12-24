// What People Say, the speaking turn when the microphone is refused: it goes on aloud, with no error. Run with --query="mode=say&as=100"
// and CHROME_ARGS="--deny-permission-prompts".
// @query mode=say&as=100
// @chrome --deny-permission-prompts
const g = window.__game, pause = (ms) => new Promise((r) => setTimeout(r, ms)), one = (q) => document.querySelector(q);
const wait = async (c, what, ms = 20000) => { const t = Date.now(); while (!c()) { if (Date.now() - t > ms) throw new Error('timeout: ' + what + ' (state ' + g.speaking?.state + ')'); await pause(15); } };
const ptr = (t) => one('.hold').dispatchEvent(new PointerEvent(t, { bubbles: true, pointerId: 1, pointerType: 'touch' }));
let asked = 0; const gum = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices); navigator.mediaDevices.getUserMedia = (c) => { asked++; return gum(c).catch((e) => { g.refusal = e.name; throw e; }); };
await wait(() => g.speaking, 'the turn'); await wait(() => g.speaking.state === 'ready', 'the model over'); const early = g.speaking.silent;
if (!early) { ptr('pointerdown'); await wait(() => g.speaking.silent, 'the refusal taken'); ptr('pointerup'); if (!g.refusal) throw new Error('it was not refused'); }
await pause(200); if (!one('.promise').hidden || !one('.both').hidden) throw new Error('still talks of a recording'); if (document.querySelector('dialog, [role=alert]')) throw new Error('an error wall'); window.__shot('refused-ready'); await pause(1000);
ptr('pointerdown'); ptr('pointerup'); await wait(() => g.speaking.state === 'aloud', 'their turn'); await pause(900); window.__shot('refused-aloud');
await wait(() => g.speaking.state === 'model', 'the speaker again'); await wait(() => g.speaking.state === 'ready', 'over'); const n = asked, id = g.speaking.id;
const b = one('#speak .next'); b.__tap({ currentTarget: b, target: b, clientX: 0, clientY: 0 }); if (g.speaking.id === id || !g.speaking.silent) throw new Error('next'); ptr('pointerdown'); await pause(200); if (asked !== n) throw new Error('asked again after a refusal');
return `${early ? 'already refused' : 'refused at the touch (' + g.refusal + ')'}, asked ${n} time(s); heard, said aloud, heard again; no error shown`;
