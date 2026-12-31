// node tools/slides/forteachers.mjs : the teachers' pages say what to teach and how. Notes about how the course was made, changed or counted belong in our own files. This stops the publishing when one slips in.
import fs from 'node:fs';
const R = new URL('../../dev/games/teachers/', import.meta.url), read = (f) => fs.readFileSync(new URL(f, R), 'utf8').replace(/<(script|style)[\s\S]*?<\/\1>|<!--[\s\S]*?-->|<[^>]+>/g, ' ');
const NOTE = /\bwhat is new in it|not sure of|we (made|changed|added|removed|moved|hope|think)\b|no longer|used to be|earlier version|previous version|does not come back|slides on which|on average|the chart (shows|counts)|used in (only|at least) |fluent speaker|need a recording|draft|revision|to be decided|our choices/i;
const text = Object.fromEntries(['guide/index.html', 'course/index.html', 'course/patterns/index.html', 'course/why/index.html', 'course/find/index.html', 'course/class/index.html'].map((f) => [f, read(f)]));
text['course/class.js'] = fs.readFileSync(new URL('course/class.js', R), 'utf8').replace(/^\/\/.*$/gm, '');
for (const c of JSON.parse(fs.readFileSync(new URL('course/plan.json', R))).classes) text['class ' + c.n] = [c.can, c.stuck, ...c.slides.flatMap((s) => [s.why, s.tell, s.lead])].filter(Boolean).join('\n');
const bad = Object.entries(text).flatMap(([f, t]) => { const m = NOTE.exec(t); return m ? [`${f}: “${t.slice(Math.max(0, m.index - 50), m.index + 70).replace(/\s+/g, ' ')}”`] : []; });
console.log(bad.length ? 'Our own notes on a teachers’ page:\n' + bad.join('\n') : 'the teachers’ pages hold no notes of ours'); process.exit(bad.length ? 1 : 0);
