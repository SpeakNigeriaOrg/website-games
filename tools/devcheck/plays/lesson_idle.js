// Left alone: open a page on a question, touch nothing for 45 s, and count what it says. It may ask again twice, and then it must wait in peace.
//   node tools/devcheck/check.mjs tonelesson tools/devcheck/plays/lesson_idle.js --query=at=which
// also: soundslesson --query=at=mix · patterns --query=at=which · sentences "--query=mode=ask&as=100"
// The page's own start is not awaited: the first question is counted too when it is heard after this begins.
// @run tonelesson --query=at=which
// @run soundslesson --query=at=mix
// @run patterns --query=at=which
// @run sentences --query=mode=ask&as=100
let said = [], last = -1e9; const start = AudioBufferSourceNode.prototype.start, t0 = performance.now();
AudioBufferSourceNode.prototype.start = function (...a) { const n = performance.now(); if ((this.buffer?.duration ?? 0) > 0.25 && n - last > 2500) said.push(Math.round((n - t0) / 1000)); if ((this.buffer?.duration ?? 0) > 0.25) last = n; return start.apply(this, a); };
await new Promise((r) => setTimeout(r, 45000));
if (said.length > 3) throw new Error(`left alone, it spoke ${said.length} times in 45 s (at ${said.join(', ')} s)`);
const on = performance.now(), before = said.length; document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: 5, clientY: 400, pointerId: 3, pointerType: 'touch', isPrimary: true }));
await new Promise((r) => setTimeout(r, 14000)); if (said.length === before) throw new Error('a touch after the silence must bring the help back');
return `spoke ${before} times in 45 s (at ${said.slice(0, before).join(', ')} s), and again after a touch`;
