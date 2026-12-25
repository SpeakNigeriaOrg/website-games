// What to take away, each with its sound where there is one. Every word can be touched.
import { btn, el } from './ui.js';
import { eseSound } from './ese.js';
import { thanksWords, words } from './words.js';
import { say } from './sound.js';
export default function end(host, { W }) {
  const row = (w, en, hear) => el('div', { class: 'keep' }, w, el('span', { class: 'en' }, en), hear), play = (w, cut) => btn('hear', { onclick: () => say(w.audio, { cut }) }, 'Hear it');
  host.append(el('div', { class: 'keepers' },
    row(thanksWords(W.ose), 'thank you, to one friend or somebody younger', play(W.ose)), row(thanksWords(W.ese), 'thank you, to an elder or to more than one person', eseSound()),
    row(words(W.sitdown.yo), 'please sit down, to an elder or a group', play(W.sitdown)), row(words(W.hello.yo, { as: { 'yín': 'yín:you' } }), 'hello, everyone', play(W.hello)), row(words(W.adupe.yo), 'we give thanks; I’m grateful', play(W.newyear, W.newyear.cuts.adupe))));
  return {};
}
