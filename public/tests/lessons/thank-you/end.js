// What to take away, each with its sound where there is one.
import { btn, el, thanks, yo } from './ui.js';
import { eseSound } from './ese.js';
import { say } from './sound.js';
export default function end(host, { W }) {
  const row = (w, en, hear) => el('div', { class: 'keep' }, w, el('span', { class: 'en' }, en), hear);
  host.append(el('div', { class: 'keepers' },
    row(thanks(W.ose), 'thank you, to one friend or somebody younger', btn('hear', { onclick: () => say(W.ose.audio) }, 'Hear it')), row(thanks(W.ese), 'thank you, to an elder or to more than one person', eseSound()),
    row(yo(W.please.yo), 'please, to an elder or a group', btn('hear', { onclick: () => say(W.please.audio) }, 'Hear it')), row(yo(W.sitdown.yo), 'please sit down, to an elder or a group', btn('hear', { onclick: () => say(W.sitdown.audio) }, 'Hear it')), row(yo(W.adupe.yo), 'we give thanks; I’m grateful', btn('hear', { onclick: () => say(W.newyear.audio, { cut: W.newyear.cuts.adupe }) }, 'Hear it'))));
  return {};
}
