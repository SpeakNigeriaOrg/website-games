import { sculptPerson } from './people.js';
onmessage = e => { const d = sculptPerson(e.data), t = []; for (const r of [d.head, ...Object.values(d.raw), ...Object.values(d.hraw)]) for (const k in r) if (r[k]) t.push(r[k].buffer); postMessage(d, [...new Set(t)]); };
