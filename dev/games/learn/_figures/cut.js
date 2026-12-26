// Where only a stretch of a recording is the word (data-c), the player has to start in the middle of the file. Not every server lets it do that before the whole
// file is there, so the few files concerned are fetched whole, and played from memory. If that fails, the address stays as it was. data-from keeps the address.
const got = new Map();
for (const b of document.querySelectorAll('[data-c]')) {
  const url = b.dataset.a; if (!got.has(url)) got.set(url, fetch(url).then((r) => (r.ok ? r.blob() : null)).then((f) => f && URL.createObjectURL(f)).catch(() => null));
  got.get(url).then((u) => { if (u) { b.dataset.from = url; b.dataset.a = u; } });
}
