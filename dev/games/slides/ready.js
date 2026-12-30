import { worker } from './keep/start.js';
import { keeper } from './keep/keep.js';
// Before class: does this phone's camera and microphone work? Both are asked for in one question. Nothing is recorded or sent anywhere.
const $ = (id) => document.getElementById(id), ua = navigator.userAgent, facts = [];
const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1), android = /Android/.test(ua);
/** a page opened inside another app (WhatsApp, Facebook, Instagram …) often may not use the camera at all */
const inApp = /FBAN|FBAV|Instagram|WhatsApp|Line\/|MicroMessenger|; wv\)/.test(ua);
const browser = /Edg/.test(ua) ? 'Edge' : /SamsungBrowser/.test(ua) ? 'Samsung Internet' : /CriOS|Chrome/.test(ua) ? 'Chrome' : /FxiOS|Firefox/.test(ua) ? 'Firefox' : /Safari/.test(ua) ? 'Safari' : 'another browser';
const site = location.hostname, note = (t) => { facts.push(t); $('facts').textContent = facts.join('\n'); };
const show = (id) => { for (const s of ['start', 'live', 'well', 'stuck']) $(s).hidden = s !== id; };
const kind = ios ? 'iPhone or iPad' : android ? 'Android' : 'computer';
$('told').textContent = `This ${ios || android ? 'phone or tablet' : 'computer'} will ask a question. It looks something like this:`;
const choices = browser === 'Chrome' && !ios ? (android ? ['While visiting the site', 'Only this time', 'Don’t allow'] : ['Allow while visiting the site', 'Allow this time', 'Never allow']) : ios ? ['Allow', 'Don’t Allow'] : ['Allow', 'Block'];
$('ask').replaceChildren(Object.assign(document.createElement('b'), { textContent: `“${site}” would like to use your camera and microphone` }), ...choices.map((t, i) => Object.assign(document.createElement('span'), { textContent: t, className: i ? '' : 'yes' })));
note(`${kind}, ${browser}${inApp ? ', inside another app' : ''}`);
const state = async (name) => { try { return (await navigator.permissions.query({ name })).state; } catch { return 'not told'; } };
note(`Before: camera ${await state('camera')}, microphone ${await state('microphone')}`);

const settings = ios ? [browser === 'Safari' ? 'Touch the small button at the left end of the address bar, then “Website Settings”. Set Camera and Microphone to “Allow”.' : `Open the phone’s Settings, find ${browser}, and turn on Camera and Microphone.`]
  : android ? ['Touch the small sign at the left of the web address, then “Permissions”. Turn on Camera and Microphone.', `If they are not there, open the phone’s Settings, then Apps, ${browser}, Permissions.`]
  : ['Click the small sign at the left of the web address. Set Camera and Microphone to “Allow”.'];
const TROUBLE = {
  app: ['Open this page in your browser', ['You are inside another app, and it does not let us use the camera.', `Touch the menu (the dots or the share sign) and choose “Open in ${ios ? 'Safari' : 'Chrome'}”.`]],
  no: ['The camera and microphone are turned off for this page', [...settings, 'Then come back and touch “Try again”.']],
  none: ['We cannot find a camera or a microphone', ['If it has a cable, check that it is plugged in.', 'Or use another phone, tablet or computer.']],
  busy: ['Something else is using the camera', ['Close other apps that use it, such as a video call.', 'Then touch “Try again”.']],
  wrong: ['Let’s look again', ['Is anything covering the camera?', 'Close other apps that use the camera or microphone, such as a video call.', ...settings]],
};
let stream = null, sound = null, tick = 0;
const stop = () => { cancelAnimationFrame(tick); stream?.getTracks().forEach((t) => t.stop()); sound?.close(); stream = sound = null; };
function stuck(k) { stop(); const [t, steps] = TROUBLE[k]; $('why').textContent = t; $('steps').replaceChildren(...steps.map((s) => Object.assign(document.createElement('li'), { textContent: s }))); $('listen').hidden = true; $('anyway').hidden = false; show('stuck'); }

async function begin() {
  stop(); $('go').disabled = $('again').disabled = true; const at = performance.now();
  try {
    if (!navigator.mediaDevices?.getUserMedia) { note('No camera is offered here'); return stuck(inApp ? 'app' : 'none'); }
    const ask = (video) => navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true }, video });
    try { stream = await ask({ facingMode: 'user', width: { ideal: 640 } }); }
    catch (e) { if (!['NotFoundError', 'OverconstrainedError'].includes(e.name)) throw e; note('No camera found; asking for the microphone alone'); stream = await ask(false); }
    // an answer in under half a second means that nobody was asked: the phone remembered
    const took = Math.round(performance.now() - at), cam = stream.getVideoTracks()[0], mic = stream.getAudioTracks()[0];
    note(`Works: camera ${cam ? 'yes' : 'no'}, microphone ${mic ? 'yes' : 'no'}; answered after ${(took / 1000).toFixed(1)} s${took < 500 ? ' (it did not ask)' : ''}`); note(`After: camera ${await state('camera')}, microphone ${await state('microphone')}`);
    $('v').hidden = !cam; $('cam').hidden = !!cam; $('v').srcObject = stream; $('heard').hidden = true; show('live'); listen();
  } catch (e) { note(`Stopped: ${e.name}`); stuck(e.name === 'NotAllowedError' || e.name === 'SecurityError' ? (inApp ? 'app' : 'no') : e.name === 'NotFoundError' ? 'none' : 'busy'); }
  finally { $('go').disabled = $('again').disabled = false; }
}
function listen() {
  sound = new (window.AudioContext ?? window.webkitAudioContext)(); sound.resume(); const a = sound.createAnalyser(); a.fftSize = 1024; sound.createMediaStreamSource(stream).connect(a); const b = new Uint8Array(a.fftSize); let loud = 0, seen = 0;
  const step = () => { a.getByteTimeDomainData(b); const v = Math.min(1, Math.max(...b.map((x) => Math.abs(x - 128))) / 50); seen += (v - seen) * .35; $('level').style.transform = `scaleX(${seen})`; if (v > .3 && ++loud === 12) { $('heard').hidden = false; note('The microphone hears a voice'); } tick = requestAnimationFrame(step); };
  step();
}
$('go').onclick = $('again').onclick = begin; $('again1').onclick = () => { note('The person said something is wrong'); stuck('wrong'); };
$('done').onclick = () => { stop(); show('well'); };
$('anyway').onclick = () => { $('listen').hidden = false; $('anyway').hidden = true; };
// on the class server: while a parent tries the phone out, it already fetches what the first class needs
if (location.pathname.startsWith('/class-slides/')) addEventListener('load', () => fetch('/trial/ahead').then((r) => r.json()).then(async (l) => { for (const f of l) await fetch(f).then((r) => r.blob()).catch(() => 0); }).catch(() => 0));
worker();
keeper($('keep'), 'Best on Wi-Fi. Then class opens faster, and the pictures are there even when the connection is weak.');
