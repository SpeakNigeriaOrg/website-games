// Every room of the House of Words is stood up in turn. Each must hold its whole family, letter nothing the kit does not spell, let a finger reach every thing and every door
// (turning the stage where needed), and have only doors that lead to a room where that part stands. In every wing one door is walked through for real.
const g = window.__game, pause = (ms) => new Promise((r) => setTimeout(r, ms)), until = async (f, ms, why) => { const t = Date.now(); while (!f()) { if (Date.now() - t > ms) throw new Error('timeout ' + why); await pause(20); } };
await until(() => g.started && !g.busy, 30000, 'start'); const H = g.house, ids = H.wings.flat(), bad = []; let doors = 0, things = 0, walked = 0, turned = 0, blank = 0;
if (new Set(ids).size !== Object.keys(H.rooms).length) bad.push('a room is not on the map');
const kit = await (await fetch('../content/parts.json')).json(), spelt = new Map([...Object.values(kit.parts), ...kit.pieces, ...kit.words].map((w) => [w.id, w.display])); for (const [id, n] of Object.entries(H.nodes)) if (spelt.get(id) !== n.d) bad.push('spelling ' + id);
const sees = (k) => { if (g.stage.reach(k)) return true; for (const y of [-.4, .4, -.8, .8, -1, 1]) { g.stage.STAT.at(y); if (g.stage.reach(k)) { turned++; g.stage.STAT.at(0); return true; } } g.stage.STAT.at(0); return false; };
const calls = [], tris = [];
for (const id of ids) {
  if (g.room.id !== id) { g.go(id); await until(() => g.room.id === id && !g.busy, 12000, 'room ' + id); } await pause(60); const r = H.rooms[id], want = [...r.blocks.map((x) => 'b:' + x), ...r.members.map((x) => 'm:' + x), ...r.doors.map((x) => 'd:' + x)], have = g.stage.keys();
  if (want.sort().join() !== [...have].sort().join()) bad.push(`${id}: stands ${have}`); g.stage.STAT.at(0); for (const k of want) { if (!sees(k)) bad.push(`${id}: no touch reaches ${k}`); }
  for (const d of r.doors) { doors++; const t = H.rooms[H.home[d]]; if (!t || !t.blocks.includes(d)) bad.push(`${id}: the door ${d} leads nowhere`); } things += r.members.length; if (!r.members.length) blank++; const i = g.STAT.info().render; calls.push(i.calls); tris.push(i.triangles); if (['ile_home', 'omo_child', 'owo_hand', 'okunrin_man', 'pa_tight', 'wo_to_look'].some((x) => r.blocks[0] === x)) { await pause(500); window.__shot(id); await pause(300); }
}
for (const w of H.wings.filter((w) => w.length > 1)) { g.go(w[0]); await until(() => g.room.id === w[0] && !g.busy, 12000, 'wing ' + w[0]); const d = g.room.doors[0]; g.touch('d:' + d); await until(() => g.room.blocks.includes(d) && !g.busy, 12000, 'through ' + d); walked++; }
if (bad.length) throw new Error(bad.length + ' faults: ' + bad.slice(0, 12).join(' | '));
return `${ids.length} rooms, ${things} things, ${doors} doors, every one leads to its part's room; ${turned} reached only by turning; ${walked} doors walked through, one in each wing; most draws ${Math.max(...calls)}, most triangles ${Math.max(...tris)}; room built in median ${g.STAT.build.sort((a, b) => a - b)[g.STAT.build.length >> 1].toFixed(0)} ms, longest ${Math.max(...g.STAT.build).toFixed(0)} ms`;
