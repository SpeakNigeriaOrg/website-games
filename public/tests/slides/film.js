// The slides of a class that is being recorded. BigBlueButton records the cameras and the voices; what the slides showed, and when, is written down here by the page of the teacher who leads,
// and kept by the class server (bbb/server/trial.py, film). The replay page draws the slides anew from it, beside the recording. In a class that is not recorded the server says so, and nothing is sent.
export function filmer() {
  let rows = [], last = '', timer = 0, busy = false, off = false;
  const way = () => { try { const w = sessionStorage.getItem('sn-way') ?? ''; return w.startsWith('/trial/') ? w : ''; } catch { return ''; } };
  const parcel = (r) => JSON.stringify(r.map(([at, s]) => [Date.now() - at, s])), where = () => '/trial/film?' + new URLSearchParams({ way: way() }); // how long ago, not when: the clock of the teacher's device may be wrong
  const later = (ms) => { clearTimeout(timer); timer = setTimeout(send, ms); };
  async function send() { if (busy || off || !rows.length) return; if (!way()) { off = true; rows = []; return; } busy = true; const some = rows.slice(0, 150); let a = null; try { a = await fetch(where(), { method: 'POST', body: parcel(some) }); } catch { /* the line is down: again later */ }
    busy = false; if (a?.ok) { if ((await a.text()) === 'no') { off = true; rows = []; return; } rows.splice(0, some.length); } else if (a && a.status < 500) { off = true; rows = []; return; } if (rows.length > 4000) rows.splice(0, rows.length - 4000); if (rows.length) later(a?.ok ? 200 : 10000); }
  addEventListener('pagehide', () => { if (!off && rows.length) navigator.sendBeacon?.(where(), parcel(rows.slice(0, 150))); });
  return (S) => { if (off || !S) return; const now = { c: S.c, i: S.i, z: S.z, n: S.n, run: S.run, s: S.s?.[S.i] }, j = JSON.stringify(now); if (j === last) return; last = j; rows.push([Date.now(), JSON.parse(j)]); if (!busy) later(2500); };
}
