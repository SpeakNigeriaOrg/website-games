// The windows, from windows/ (its house and its window frames). Somebody stands in each window; a recording is heard; touch the window it is said to. A window touched by mistake
// says what would have been said to it, the right one glows, and the recording is heard again. Nothing is written until it is answered: this one is for the ears.
//   asks   [{ line: { audio, cut }, right: <pane id>, panes: [{ id, people: ['gran'], en, own: { audio, cut } }], yes: text, no: text, after: () => node }]
//          own: what would have been said to them instead (optional). after: what is shown once it is answered, such as the sentence written out
//          art: () => node, in place of people: anything that fits the window, a picture of a thing or an animal
//   lead   the line above, before the first touch      ask: the line above, for the asks after the first
import { btn, begin, bump, el, rules, text } from './base.js';
import { media } from '../media.js';
import { group } from './people.js';
const art = (f) => media(new URL('../../art/' + f, import.meta.url).href); // the hole in the frame (.pw-pane) is measured in windows/app.js
rules('windows', `
.pw-wall{background:#fbeac5;padding:52px 10px 20px;display:grid;grid-template-columns:repeat(var(--n,2),minmax(0,300px));justify-content:center;gap:12px clamp(6px,4%,60px)}
.pw-wall::before{content:"";position:absolute;left:0;right:0;top:0;height:38px;background:repeating-linear-gradient(90deg,#c92f2f 0 34px,#a92323 34px 37px);border-bottom:7px solid #4a1a14}
.pw-win{color:var(--pi);border:0;background:none;padding:0;display:block;min-width:0;transform-origin:50% 100%}.pw-frame{position:relative;display:block;aspect-ratio:823/622}.pw-frame>img{position:absolute;inset:0;width:100%;height:100%;filter:drop-shadow(0 6px 4px rgba(0,0,0,.2))}
.pw-pane{position:absolute;left:18%;top:8.2%;width:64%;height:84.3%;overflow:hidden;background:#bfe3f2}.pw-pane canvas{position:absolute;left:0;bottom:0;width:100%;height:100%}
.pw-art{position:absolute;inset:0;display:grid;place-items:center}.pw-art>*{width:100%;height:100%}.pw-win.yes .pw-art{animation:pw-joy .45s 3}
.pw-win b{display:block;font-size:16px;line-height:1.25;text-align:center;margin-top:4px}
.pw-win.no{animation:pw-no .45s}@keyframes pw-no{20%{transform:rotate(-3deg)}50%{transform:rotate(3deg)}80%{transform:rotate(-2deg)}}
.pw-win.glow .pw-frame{filter:drop-shadow(0 0 4px #fff) drop-shadow(0 0 10px #ffd23f) drop-shadow(0 0 18px #ffb000)}.pw-win.yes .pw-pane canvas{animation:pw-joy .45s 3}@keyframes pw-joy{40%{transform:translateY(-9%) scale(1.05)}}
.pw-win.yes .pw-frame{filter:drop-shadow(0 0 10px #c6f5a8) drop-shadow(0 0 12px #29a36a)}.pw-win.shut .pw-pane::after{content:"";position:absolute;inset:0;background:#1a82cf}
.pw .pc-row>.pc-tell{flex:1 1 130px}.pw-stars{margin-left:auto;font-weight:700}.pw-out{margin:8px 0}.pw-out:empty{display:none}`);
export function mount(container, o) {
  const P = begin(container, 'pw', o), { sound } = P, wall = el('div', { class: 'pc-pic pw-wall' }), hear = btn('pc-hear', { onclick: () => listen() }, 'Listen'), count = el('span', { class: 'pw-stars' }), tell = el('p', { class: 'pc-tell' }), out = el('div', { class: 'pw-out' }), next = btn('pc-go', { hidden: true, onclick: () => { n = (n + 1) % o.asks.length; ask(true); } }, 'Next');
  P.root.append(wall, el('div', { class: 'pc-box', 'aria-live': 'polite' }, el('div', { class: 'pc-row', style: 'margin-top:0' }, hear, tell, count), out, el('div', { class: 'pc-row' }, next)));
  let n = 0, heard = false, over = false, turn = 0, wins = [];
  const listen = async () => { const mine = ++turn; heard = true; hear.classList.add('on'); await sound.say(o.asks[n].line); if (mine === turn || !P.alive) hear.classList.remove('on'); };
  function ask(play) {
    const q = o.asks[n]; heard = over = false; next.hidden = true; out.replaceChildren(); count.textContent = `${n + 1} of ${o.asks.length}`; text(tell, n || play ? (o.ask ?? 'Who is being spoken to this time?') : o.lead ?? 'Press Listen, then touch the window of whoever is being spoken to.'); wall.style.setProperty('--n', q.panes.length);
    wins = q.panes.map((p) => { const b = btn('pw-win', { 'data-id': p.id, 'aria-label': 'window: ' + p.en, onclick: () => touch(p, b) }, el('span', { class: 'pw-frame' }, el('span', { class: 'pw-pane' }, p.art ? el('span', { class: 'pw-art' }, p.art()) : group(p.people, { w: 190, h: 189 })), el('img', { src: art('window_frame.png'), alt: '' })), el('b', {}, p.en)); return b; }); wall.replaceChildren(...wins); if (play) { for (const w of wins) bump(w); listen(); }
  }
  async function touch(p, b) {
    const q = o.asks[n]; if (over) { bump(b); return; } if (!heard) { text(tell, 'Listen first, and then choose. Here it is.'); listen(); return; }
    if (p.id !== q.right) { const mine = ++turn; hear.classList.remove('on'); b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); sound.boing(); text(tell, q.no); const g = wins.find((w) => w.dataset.id === q.right); g.classList.add('glow'); if (p.own) { await sound.wait(400); if (mine !== turn || !P.alive || !(await sound.say(p.own))) return; await sound.wait(450); } else await sound.wait(500); if (mine === turn && P.alive && !over) listen(); return; }
    over = true; turn++; hear.classList.remove('on'); for (const w of wins) w.classList.remove('glow'); b.classList.add('yes'); sound.hush(); sound.chime(); text(tell, q.yes); out.replaceChildren(q.after?.() ?? ''); next.hidden = false; next.textContent = n === o.asks.length - 1 ? 'Start again' : 'Next'; if (n === o.asks.length - 1) P.done();
  }
  ask(false);
  return { touch: (id) => wins.find((w) => w.dataset.id === id).click(), listen, get n() { return n; }, get over() { return over; }, destroy: () => P.destroy() };
}
