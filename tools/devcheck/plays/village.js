// My Village. A new child must see exactly one door and no lit lantern. With ?seed=<n words> (localhost only, village/app.js) an invented
// history is laid down first (with ?packs=1, the planner on packs, a new child sees three doors): three doors, a lit sky, a lantern that can be tapped, the grown-ups' panel.
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), v = window.__village, seed = Number(new URLSearchParams(location.search).get('seed') ?? 0), o = v.offers;
if (!o.length) throw new Error('no doors'); for (const x of o) if (!x.focus.length) throw new Error('empty door ' + x.game);
if (new Set(o.map((x) => x.game)).size !== o.length) throw new Error('two doors to one game');
const first = v.packs ? 3 : 1; if (!seed && o.length !== first) throw new Error(`a new child should see ${first} door(s), not ${o.length}`);
if (seed) { if (o.length < 2) throw new Error('only one door'); await wait(700); window.__shot('sky');  await wait(500);
  const p = v.spots().filter((q) => v.memory[q.id])[4]; document.getElementById('sky').dispatchEvent(new MouseEvent('click', { clientX: p.x, clientY: p.y, bubbles: true })); await wait(500); window.__shot('word'); await wait(500); if (document.getElementById('word').hidden) throw new Error('lantern did not open'); document.getElementById('word').click();
  document.getElementById('grown').click(); await wait(300); if (v.packs) { const pin = document.getElementById('pin'); pin.value = 'aunts-and-uncles'; pin.dispatchEvent(new Event('change')); if (!document.getElementById('pinsays').textContent.includes('First come these') && !v.memory.egbon_older_sibling) throw new Error('a pin that pulls a word in does not say so'); } window.__shot('grown'); await wait(400); }
return (v.packs ? 'packs: ' : '') + o.map((x) => `${x.door ? x.door + '/' : ''}${x.kind}:${x.game}${x.mode ? '/' + x.mode : ''} L${x.level} [${x.focus}] +${x.review.length}`).join(' | ');
