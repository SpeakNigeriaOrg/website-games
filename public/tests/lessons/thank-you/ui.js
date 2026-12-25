// The small things of engine/pieces/base.js, and what only this page writes: words that a box explains (data-new), and the marks on silent forms.
import { el, text as fill, yo } from '../../engine/pieces/base.js';
export { btn, bump, el, yo } from '../../engine/pieces/base.js';
export const $ = (s, e = document) => e.querySelector(s);
/** English with {Yorùbá} in it. isNew: the words this line explains. */
export const text = (e, s, isNew = '') => { if (isNew) e.dataset.new = isNew; else delete e.dataset.new; return fill(e, s); };
export const mute = () => el('span', { class: 'mute' }, 'not recorded yet');
/** The same mark, naming the form that is silent. */
export const muteOf = (t) => el('span', { class: 'mute' }, yo(t), ' not recorded yet');
