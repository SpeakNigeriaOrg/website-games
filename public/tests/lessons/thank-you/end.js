// What to take away, each with its sound where there is one. Every word can be touched.
import { btn, el } from './ui.js';
import { eseSound } from './ese.js';
import { thanksWords, words } from './words.js';
import { say } from './sound.js';
export default function end(host, { W }) {
  const row = (w, en, hear) => el('div', { class: 'keep' }, w, el('span', { class: 'en' }, en), hear), play = (w, cut) => btn('hear quiet', { 'aria-label': 'Hear it', onclick: () => say(w.audio, { cut }) }, 'Hear');
  host.append(el('div', { class: 'keepers' },
    row(thanksWords(W.ose), 'thank you, to one friend', play(W.ose)), row(thanksWords(W.ese), 'to an elder or a group', eseSound()),
    row(words(W.sitdown.yo), 'please sit down', play(W.sitdown)), row(words(W.enle.yo), 'hello, to an elder or a group', play(W.enle)), row(words(W.adupe.yo), 'we give thanks', play(W.newyear, W.newyear.cuts.adupe))));
  return {};
}
