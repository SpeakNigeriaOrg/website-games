// One pack's sheet on its own (packs/?p=<id>): it is ready, its pictures load, and it is no wider than the screen. Any pack: --query=p=<id>.
// Not for the list of packs, whose pictures wait to be scrolled to; packs.js covers that and every sheet.
// @query p=market
const t0 = Date.now(), waiting = () => [...document.images].filter((i) => !i.complete).length;
while (!document.documentElement.dataset.ready || waiting()) { if (Date.now() - t0 > 15000) throw new Error(document.querySelector('main.map') ? 'this is the list of packs, not a sheet: open with p=<id>' : `not ready: ${waiting()} pictures still loading`); await new Promise((r) => setTimeout(r, 50)); }
if (!document.querySelector('main.sheet')) throw new Error('no sheet');
if (document.documentElement.scrollWidth > document.documentElement.clientWidth) throw new Error("too wide");
return document.querySelectorAll(".says").length + " things to hear";
