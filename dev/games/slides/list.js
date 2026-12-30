// The list of live classes: a teacher's screen and two students' screens side by side, and the line that keeps the classes on this device.
import { keeper } from './keep/keep.js';
import { worker } from './keep/start.js';
const old = new URLSearchParams(location.search).get('course') === 'old', more = old ? '&course=old' : '', other = document.querySelector('#other'); if (old) { other.previousSibling.textContent = 'This is the first set of 91 classes. '; other.href = './'; other.textContent = 'Go to the new classes'; }
const room = Math.random().toString(36).slice(2), [t, t2, a, b] = document.querySelectorAll('iframe'), q = new URLSearchParams(location.search); if (q.get('teachers') === '2') { document.querySelector('#two').hidden = false; document.querySelector('main').className = 'pair'; t2.src = 'deck.html?as=teacher&n=2&room=' + room + more; const p = document.querySelector('#pair'); p.href = old ? '?course=old' : './'; p.textContent = 'Back to one teacher'; } t.src = 'deck.html?as=teacher&room=' + room + more; a.src = 'deck.html?mic=1&as=student&n=1&room=' + room + more; b.src = 'deck.html?mic=1&as=student&n=2&room=' + room + more;
if (location.pathname.startsWith('/class-slides/')) document.querySelector('#up').remove(); // the class server has no other pages of ours
worker(); keeper(document.querySelector('#keep'));
