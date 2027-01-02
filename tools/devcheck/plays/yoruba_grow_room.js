// Every growing word of a lesson, at six moments: no ink on the top, left or right edge, so no tone mark and no letter is cut off. Run it on any lesson that uses looks/grow.js:
//   node tools/devcheck/check.mjs yoruba/cooking tools/devcheck/plays/yoruba_grow_room.js
// @run yoruba/after-the-verb
// @run yoruba/at-home
// @run yoruba/body
// @run yoruba/cooking
// @run yoruba/telling-time
// @run yoruba/describing
// @run yoruba/eating
// @run yoruba/family-words
// @run yoruba/feelings
// @run yoruba/first
// @run yoruba/greetings
// @run yoruba/joining
// @realtime
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), K = () => Object.values(window).find((v) => v && typeof v === 'object' && Array.isArray(v.scenes) && v.ready); while (!K()) await wait(50); if (K().demo) K().demo.off = true; await wait(600);
const d = document.createElement('div'), bad = []; d.style.cssText = 'position:fixed;inset:0;background:#dcb766;z-index:99999;display:flex;flex-wrap:wrap;gap:3px;align-content:flex-start';
for (const s of K().scenes.filter((s) => s.box.dataset.scene === 'grow')) { s.box.scrollIntoView({ block: 'center', behavior: 'instant' }); await wait(60); s.anim.t = 0; for (const t of [0, .3, .5, .65, .75, 1]) { s.t = t; s.go(); await wait(90); const c = s.box.querySelector('canvas'), x = c.getContext('2d'), n = Math.max(2, Math.round(c.height / 120)), px = (X, Y, W, H) => { const a = x.getImageData(X, Y, W, H).data; let k = 0; for (let i = 0; i < a.length; i += 4) { const l = a[i] + a[i + 1] + a[i + 2]; if (a[i + 3] > 200 && l < 480) k++; } return k; };
  const top = px(0, 0, c.width, n), L = px(0, 0, n, c.height), R = px(c.width - n, 0, n, c.height); if (top + L + R) bad.push(`${s.box.dataset.word}@${t}: top ${top} left ${L} right ${R}`);
  if (t === 0 || t === 1) { const i = new Image(); i.src = c.toDataURL(); await i.decode(); i.style.width = '205px'; d.append(i); } } }
document.body.append(d); await wait(200); window.__shot('grow'); await wait(500); if (bad.length) throw new Error('cut off: ' + bad.join(' | ')); return 'nothing cut off';
