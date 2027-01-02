// Which words a game shows that are not of the topic it was opened from: the pictures the page has loaded ten seconds after the start, by word and kind.
//   node tools/devcheck/check.mjs <game> tools/devcheck/plays/topic_words.js --query="<the address a topic gives it>"     it reports; it does not judge
const wait = (ms) => new Promise((r) => setTimeout(r, ms)); await wait(10000);
const kit = await (await fetch('../content/content.json')).json(), more = await (await fetch('../content/more.json')).json(), all = [...kit.words, ...more.words], focus = (new URLSearchParams(location.search).get('focus') ?? '').split(','), kinds = new Set(all.filter((w) => focus.includes(w.id)).map((w) => w.category));
const shown = new Set([...document.images].map((i) => i.currentSrc || i.src).concat(performance.getEntriesByType('resource').map((e) => e.name)).map((u) => decodeURIComponent(u).split('?')[0].split('/').pop())), seen = all.filter((w) => w.image && shown.has(w.image.split('/').pop())), other = seen.filter((w) => !kinds.has(w.category) && !focus.includes(w.id));
return 'OTHER ' + other.length + '/' + seen.length + ' ' + other.map((w) => w.id).slice(0, 14).join(' ');
