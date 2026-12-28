// An answer page as a browser with scripts off would show it: the "js" class is taken away, so every recording shows its
// native audio control. Checks that each play button has such a control beside it, that every recording and picture the
// HTML names is really on the server, and that the page still fits a phone. (Scripts are not truly off here: the harness
// needs them. What is tested is the HTML and CSS a script-less browser would get.)
//   node tools/devcheck/check.mjs learn/yoruba/thank-you tools/devcheck/plays/learn_nojs.js --tag=nojs
// @run learn/yoruba/thank-you
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), $$ = (s, r = document) => [...r.querySelectorAll(s)];
document.documentElement.classList.remove('js'); await wait(300);
const audios = $$('audio'), buttons = $$('[data-p]');
for (const a of audios) { if (!a.controls) throw new Error('an audio element has no controls'); if (getComputedStyle(a).display === 'none') throw new Error('audio controls are hidden with scripts off'); }
for (const b of buttons) { let n = b, au = null; for (let i = 0; i < 4 && n && !au; i++) { n = n.parentElement; au = n?.querySelector('audio'); } if (!au) throw new Error('a play button has no audio control near it: ' + b.outerHTML.slice(0, 80)); }
const first = document.querySelector('.answer audio'); if (!first) throw new Error('the answer has no audio control');
const urls = [...new Set([...audios.map((a) => a.getAttribute('src').split('#')[0]), ...$$('a.syl').map((a) => a.getAttribute('href')), ...$$('img').map((i) => i.getAttribute('src'))])];
let missing = []; for (const u of urls) { const r = await fetch(u, { method: 'HEAD' }).catch(() => null); if (!r || !r.ok) missing.push(u); }
if (missing.length) throw new Error(missing.length + ' files named in the HTML are missing: ' + missing.slice(0, 3).join(', '));
if (document.documentElement.scrollWidth - document.documentElement.clientWidth > 1) throw new Error('page scrolls sideways with audio controls showing');
window.__shot('top'); await wait(450);
const ld = JSON.parse(document.querySelector('script[type="application/ld+json"]').textContent)['@graph'], canon = document.querySelector('link[rel=canonical]')?.href, desc = document.querySelector('meta[name=description]')?.content || '';
if (!canon || !desc || !document.querySelector('meta[property="og:title"]')) throw new Error('canonical, description or Open Graph title missing');
const yo = $$('[lang=yo]').map((e) => e.textContent), notNfc = yo.filter((t) => t !== t.normalize('NFC')); if (notNfc.length) throw new Error('Yorùbá text not in NFC: ' + notNfc[0]);
return `${audios.length} audio controls for ${buttons.length} play buttons; ${urls.length} files checked, all present; structured data: ${ld.map((g) => [].concat(g['@type']).join('+')).join(', ')}; title ${document.title.length} chars, description ${desc.length} chars; ${yo.length} Yorùbá strings, all NFC`;
