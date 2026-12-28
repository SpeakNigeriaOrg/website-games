// packs/: the list, then every pack's sheet in a frame, compared with the kit letter for letter; then one is touched and heard.
//   node tools/devcheck/check.mjs packs tools/devcheck/plays/packs.js     (also with SIZE=360x640)
// @run packs
// @run packs SIZE=360x640
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), must = (ok, what) => { if (!ok) throw new Error(what); };
const until = async (f, what, ms = 25000) => { for (let t = 0; t < ms; t += 50) { if (f()) return; await wait(50); } throw new Error('never: ' + what); };
await until(() => document.documentElement.dataset.ready, 'the list');
const kit = (await (await fetch('../content/content.json')).json()).words, byForm = new Map(); for (const w of kit) byForm.set(w.display, [...(byForm.get(w.display) ?? []), w]);
const sentences = new Set((await (await fetch('../content/examples.json')).json()).examples.map((e) => e.display));
must(document.documentElement.scrollWidth <= document.documentElement.clientWidth, 'the list is wider than the screen');
const ids = [...document.querySelectorAll('.map h2 a')].map((a) => new URL(a.href).searchParams.get('p')); must(ids.length >= 25, 'only ' + ids.length + ' packs');
window.__shot('list'); await wait(900);
const open = async (id) => { document.querySelector('iframe')?.remove(); const f = document.createElement('iframe'); f.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;border:0;background:#fff;z-index:9'; f.src = '?p=' + id; document.body.append(f); await until(() => f.contentDocument?.documentElement?.dataset.ready, id); return f.contentDocument; };
let words = 0, heard = 0;
for (const id of ids) {
  const d = await open(id), imgs = [...d.images]; await until(() => imgs.every((i) => i.complete), id + ': pictures'); must(imgs.every((i) => i.naturalWidth > 0), id + ': a picture is missing');
  must(d.documentElement.scrollWidth <= innerWidth, `${id} is ${d.documentElement.scrollWidth} px wide`);
  for (const b of d.querySelectorAll('.word b')) { const en = b.nextSibling.textContent, w = byForm.get(b.textContent)?.find((x) => x.gloss === en); must(w, `${id}: "${b.textContent}" is not the kit's`); must((b.parentNode.tagName === 'BUTTON') === (!!w.audio && w.inclusion?.path === 'included'), `${id}: ${w.id}: button and recording disagree`); words++; }
  for (const b of d.querySelectorAll('.sentence b')) must(sentences.has(b.textContent), `${id}: sentence "${b.textContent}" is not the kit's`);
  must(d.querySelectorAll('.away li').length === 3, id + ': not three things to do');
  for (const b of d.querySelectorAll('button')) { const r = b.getBoundingClientRect(); must(r.height >= 44, `${id}: a button ${Math.round(r.height)} px high`); }
}
for (const id of ['yard-animals', 'aunts-and-uncles', 'market']) { const d = await open(id); await until(() => [...d.images].every((i) => i.complete), 'pictures'); await wait(300); window.__shot(id); await wait(900);
  const b = d.querySelector('.word.says'); b.click(); must(b.classList.contains('on'), 'the word does not light'); await until(() => !b.classList.contains('on'), 'the word ends', 8000); heard++;
  d.querySelector('.lower').scrollIntoView(); await wait(200); window.__shot(id + '-lower'); await wait(900); }
return `${ids.length} sheets, ${words} words, ${heard} heard to the end`;
