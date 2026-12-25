// One page with two faces: the teacher's (class/) and a child's (class/?c=CODE). PROTOCOL.md says how they talk.
import { load } from './sound.js';
const code = new URLSearchParams(location.search).get('c'), ready = load();
document.body.classList.add(code === null ? 'teacher' : 'child');
// a screen that goes dark in the middle of a class is a lost child: ask for it to stay on, where the browser can
let lock = null; const stayLit = async () => { try { if (!document.hidden && navigator.wakeLock) lock = await navigator.wakeLock.request('screen'); } catch { lock = null; } };
addEventListener('pointerup', () => { if (!lock || lock.released) stayLit(); }); document.addEventListener('visibilitychange', stayLit);
const { open } = await import(code === null ? './teacher.js' : './child.js'); await ready; open(code);
