// In class, somebody whom nobody can hear: BigBlueButton has them down as only listening. One button asks for the microphone. What comes next depends on what the browser answers:
//   it works             the plugin puts it into the class (link.heal), and the button becomes the one to speak
//   closed, no answer    the button stays: a press asks again. Only once: some browsers say that they have not asked yet, and refuse all the same. A refusal faster than anybody can answer means that nobody was asked
//   blocked              the browser will not ask again: the steps for this phone or computer. They need the address bar, so the whole screen is given up for them (link.steps)
//   none found, or busy  what to do about that
import { el, button } from './ui.js';
import { inApp, ios, settings, permission } from './device.js';
const HELP = {
  app: ['Open the class in your browser', [`You are inside another app, and it does not let us use the microphone. Touch the menu (the dots or the share sign) and choose “Open in ${ios ? 'Safari' : 'Chrome'}”.`]],
  no: ['The microphone is turned off for this page', [...settings('Microphone'), 'Come back and touch “Try again”.']],
  none: ['We cannot find a microphone', ['If it has a cable, check that it is plugged in. Then touch “Try again”.', 'Or come into the class with another phone, tablet or computer.']],
  busy: ['The microphone does not answer', ['Close other apps that use it, such as a phone or video call.', 'Then touch “Try again”.']],
};
let box = null;
export const helping = () => !!box;
export function close(link) { if (!box) return; box.remove(); box = null; link.steps(false); }
function help(why, link, again, tries) {
  const old = box, [title, steps] = HELP[why]; box = el('section', { id: 'nomic' }); box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', title);
  const reload = why === 'no' && tries > 1; /* some browsers look at the switch only when the page is new */
  box.append(el('h2', { textContent: title }), el('ol', {}, steps.map((t) => el('li', { textContent: t }))), el('div', {}, button('Try again', again, 'go'), reload ? button('Load the class again', () => (parent === window ? location : parent.location).reload()) : null, button('Go on without a microphone', () => close(link))));
  old?.remove(); document.body.append(box); if (!old) link.steps(true); box.querySelector('.go').focus({ preventScroll: true });
}
let busy = false, tries = 0;
/** say(text): what stands on the button meanwhile, or null for its own words */
export async function turnOn(link, say) {
  if (busy) return; busy = true; say('One moment …'); let why = null; const at = performance.now();
  try {
    if (!navigator.mediaDevices?.getUserMedia) why = inApp ? 'app' : 'none';
    else { const s = await navigator.mediaDevices.getUserMedia({ audio: true }); s.getTracks().forEach((t) => t.stop()); }
  } catch (e) { const refused = e.name === 'NotAllowedError' || e.name === 'SecurityError'; why = refused ? (inApp ? 'app' : performance.now() - at > 400 && !tries && await permission('microphone') === 'prompt' ? 'asked' : 'no') : e.name === 'NotFoundError' || e.name === 'OverconstrainedError' ? 'none' : 'busy'; }
  tries++; if (!why) { close(link); if (!await link.heal()) why = 'busy'; else tries = 0; }
  busy = false; say(null); if (why === 'asked') { close(link); say('Press again, then “Allow”'); } else if (why) help(why, link, () => turnOn(link, say), tries);
}
