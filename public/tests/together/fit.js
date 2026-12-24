// What Put It Together can play with, for the learning path (dev/games/path/SPEC.md). Pure module: app.js and
// Node both import it, so this is the one rule for which compounds reach the pot.
//
// A compound is a kit word with `components` (curriculum: "building blocks first": the whole comes after its
// parts). It is playable when it has a picture and a clean take, and every component is a word in the loaded kit
// with a picture and a clean take: the child hears and sees both parts before guessing the whole. So canUse needs the
// rest of the kit, and takes it as a second argument:
//
//   fit.canUse(w, kit)   kit: the kit's words by id, either loadContent()'s `content.byId` (a plain object) or a
//                        Map (the path builder's `byId`). Without a kit it answers false: a compound whose parts
//                        cannot be checked is never played.

import { may } from '../engine/roles.js';

// The take must be one clean utterance (the whole word plays as the reward; the parts play as the prompt).
const BAD = /clip|no_speech|more_than_one|repair_rejected|unexpectedly_long/;
export const clean = (w) => !!(w && w.audio && w.image && !w.flags?.some((f) => BAD.test(f)));

// Compounds whose pictures do not show the meaning link: dìde nlẹ̀ "get up" (nlẹ̀'s picture is a crawling baby,
// the whole's a man falling).
// paná: never built from pa here; pa is the root verb "kill" (a swatted fly), a different word from pa + iná (owner).
// The last three gained a breakdown in the dictionary on 22 December 2026 and nobody has yet ruled whether it should
// be taught (teach, mention or hold: plan/spec/words-and-curriculum.md 2.5). Held until that ruling.
const NOT_TOGETHER = new Set(['dide_nle_get_up', 'pana_extinguish_fire', 'kelekele_gently', 'sere_play', 'luwe_swim']);

// Foils: clear, everyday pictures from categories far from any compound's meaning. A turn takes its foil from the
// first category that neither the compound nor its parts belong to, so the wrong answer is absurd, never close.
export const FOILS = {
  animal: ['aja_dog', 'adiye_chicken', 'maluu_cow', 'erin_elephant', 'agunfon_giraffe', 'ijapa_tortoise', 'pepeye_duck', 'kiniun_lion'],
  food: ['ogede_banana', 'osan_orange', 'ibepe_papaya', 'buredi_bread', 'isu_yam', 'iresi_rice'],
  body: ['eti_ear', 'oju_eye', 'ese_leg', 'irun_hair'],
};

// A part is heard on its own, so its recording must have passed the kit's checks, and it must be a word that may be asked
// (not a grammar word such as má). loadContent drops both kinds from the kit this game plays with, and a compound that
// has lost a part cannot be played; the planner reads the whole kit, so the rule is said here for both.
const passed = (w) => !w.inclusion || w.inclusion.path === 'included';

const get = (kit, id) => (kit instanceof Map ? kit.get(id) : kit?.[id]);

/** The compound's parts, or null when any word part is missing from the kit, lacks a picture or a clean take, failed its checks, or may not be asked.
 *  A bound piece (the ì- of ìgbálẹ̀) has no picture and is never said alone: it comes as a text part
 *  { id, display, text: true } from the kit's boundParts, floating in as a written bubble (owner, 2026-11-22).
 *  At least one part must be a word with a picture. */
export function partsOf(w, kit, gaps = null) {
  if (!w?.components?.length || w.components.length < 2 || !kit) return null; if (gaps) return partsWithGaps(w, kit, gaps);
  const bound = new Map((w.boundParts ?? []).map((b) => [b.id, b]));
  const parts = w.components.map((id) => (bound.has(id) ? { ...bound.get(id), text: true } : get(kit, id)));
  const words = parts.filter((p) => p && !p.text);
  return words.length && parts.every(Boolean) && words.every((p) => clean(p) && passed(p) && may(p, 'prompt').ok) ? parts : null;
}

/** The same where the page was opened with ?gaps: a piece without a picture is written in a bubble, a piece without a recording that may be played is marked and
 *  silent (mute). gaps: { raw: every kit row by id, forms: written form by id, en: English for an id }. */
function partsWithGaps(w, kit, { raw, forms, en }) {
  const bound = new Map((w.boundParts ?? []).map((b) => [b.id, b]));
  const parts = w.components.map((id) => { const k = raw[id], ok = clean(k) && passed(k) && may(k, 'prompt').ok ? k : null, name = bound.get(id)?.display ?? k?.display ?? forms[id]; if (!name) return null; if (ok) return { ...ok, en: en(id) };
    return { id, display: name, en: en(id), mute: !bound.has(id), ...(k?.image ? { image: k.image, category: k.category } : { text: true }) }; });
  return parts.every(Boolean) ? parts : null;
}

export const fit = {
  game: 'together',
  job: 'teach',
  voices: 'any',
  minFocus: 1,
  roundSize: 3,
  canUse(w, kit, gaps = null) {
    return clean(w) && !NOT_TOGETHER.has(w.id) && !!partsOf(w, kit, gaps);
  },
};

/** Why canUse says no, for the registry (engine/fits.js); null when it is the registry's own words that fit. */
export function why(w, kit) {
  if (NOT_TOGETHER.has(w.id)) return 'held back from this game: its parts do not explain it, or nobody has ruled on it yet';
  if (!w.components?.length || w.components.length < 2) return 'this game only plays words built from two or more parts';
  if (!clean(w)) return null;
  const bound = new Set((w.boundParts ?? []).map((b) => b.id)), ids = w.components.filter((id) => !bound.has(id));
  for (const id of ids) {
    const p = get(kit, id);
    if (!p) return `one of its parts is not in the kit (${id})`;
    if (!passed(p)) return `the recording of one of its parts did not pass its checks (${id})`;
    const role = may(p, 'prompt');
    if (!role.ok) return `one of its parts cannot be asked on its own (${id}, ${role.why})`;
    if (!clean(p)) return `one of its parts has no picture or no clean recording (${id})`;
  }
  return 'none of its parts is a word with a picture';
}
