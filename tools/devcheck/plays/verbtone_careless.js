// A careless player: touches anything at random, fast, for 90 seconds. Nothing here can be failed, so reaching the end is allowed; what must
// not happen is an error, a dead end (nothing to touch), a word counted as known, or voices piling up.
const g = window.__game, wait = (ms) => new Promise((r) => setTimeout(r, ms)), secs = 90, t0 = performance.now(), seen = {};
let touches = 0, ends = 0, most = 0, playing = 0;
const start = AudioBufferSourceNode.prototype.start;
AudioBufferSourceNode.prototype.start = function (...a) { if (this.buffer?.duration > 0.25) { playing++; most = Math.max(most, playing); this.addEventListener('ended', () => playing--); } return start.apply(this, a); };
while (performance.now() - t0 < secs * 1000) {
  const f = document.querySelector('.finale .again-btn'); if (f) { ends++; f.click(); await wait(200); continue; }
  const next = document.querySelector('#next:not([hidden])'), back = document.querySelector('#back:not([hidden])'), c = [...document.querySelectorAll('#lesson [data-choice]')], k = g.steps[g.at].kind;
  const n = next && Math.random() < 0.5 ? next : back && Math.random() < 0.06 ? back : c[Math.floor(Math.random() * c.length)]; // back rarely, or it never leaves the first steps
  if (!n) throw new Error('nothing to touch at step ' + g.at); seen[k] = (seen[k] ?? 0) + 1;
  const r = n.getBoundingClientRect(), o = { bubbles: true, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2, pointerId: 3, pointerType: 'touch', isPrimary: true };
  n.dispatchEvent(new PointerEvent('pointerdown', o)); n.dispatchEvent(new PointerEvent('pointerup', o)); touches++;
  await wait(Math.random() < 0.4 ? 3200 : 60 + Math.random() * 300);
}
const mem = JSON.parse(localStorage.getItem('yo-games-memory-v1') || '{}'); for (const k of Object.keys(mem)) if (mem[k].n) throw new Error(k + ' was counted as known');
if (most > 2) throw new Error(most + ' recordings at once'); // two for a moment, while one fades out
const q = g.LOG.filter((x) => x[1] === 'guess');
return `${touches} touches ${JSON.stringify(seen)}, ends reached ${ends}, guesses ${q.filter((x) => x[3]).length} right of ${q.length}, most recordings overlapping ${most}`;
