// One word opened to pull apart (--query=word=<id>): a long kin term, to see that it fits a small phone.
// @run blocks --query=word=egbon_iya_okunrin_older_maternal_uncle SIZE=360x640
const g = window.__game, pause = (ms) => new Promise((r) => setTimeout(r, ms));
const wait = async (c, ms = 15000) => { const t = Date.now(); while (!c()) { if (Date.now() - t > ms) throw new Error('timeout'); await pause(60); } };
await wait(() => g.turn?.type === 'explore'); await pause(600); const t = g.turn; window.__shot('whole'); await pause(300);
for (let k = 0; k < t.parts.length; k++) { t.pull(k); await pause(400); }
window.__shot('pieces'); await pause(300);
const w = document.getElementById('word').getBoundingClientRect(); if (w.left < 0 || w.right > innerWidth) throw new Error(`word runs off the screen: ${w.left} to ${w.right} of ${innerWidth}`);
const last = [...document.querySelectorAll('.piece')].at(-1).getBoundingClientRect(); if (last.bottom > innerHeight - 80) throw new Error('pieces run under the buttons: ' + last.bottom);
return `word ${Math.round(w.width)} px of ${innerWidth}; pieces end at ${Math.round(last.bottom)} of ${innerHeight}`;
