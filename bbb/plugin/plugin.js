// The BigBlueButton plugin: shows dev/games/slides/deck.html where the slides normally are, and carries its messages over the meeting's data channels.
//   state   pushed by the teacher who leads, the newest one counts: { deck, open, lead, n } (dev/games/slides/lead.js)
//   wish    pushed by anybody, sent only to the teachers: what a student touched. The leading teacher clears them away once they are old
// Every moderator of the meeting is a teacher. One of them leads; the others see the same strip and can take the lead. Who is BigBlueButton's presenter matters only until somebody has led.
// It knows nothing about the slides. BigBlueButton says who pushed an entry (createdBy), so nobody can answer in another's name.
import * as React from 'react';
import * as ReactDOM from 'react-dom/client';
import { BbbPluginSdk, DataChannelTypes, DataChannelPushEntryFunctionUserRole, GenericContentMainArea, MediaAreaOption } from 'bigbluebutton-html-plugin-sdk';
import { leader, newer } from '../../dev/games/slides/lead.js';
const { useEffect, useRef } = React, script = document.currentScript, uuid = script?.getAttribute('uuid') || 'root', DECK = new URL('../slides/deck.html', script.src).href;
const when = (e) => Date.parse(e.createdAt), KEEP = 60; // so many wishes stay on the server before the old ones are cleared away

/** are the slides in view? Not if they are gone, folded away, or something lies over most of them */
function seen(f) { if (!f?.isConnected) return false; const r = f.getBoundingClientRect(); if (r.width < 40 || r.height < 40) return false; return [[.5, .5], [.2, .3], [.8, .3], [.2, .8], [.8, .8]].filter(([a, b]) => { const e = document.elementFromPoint(r.x + r.width * a, r.y + r.height * b); return e && e !== f && !e.closest('#sn-back'); }).length < 3; }
const sharing = () => !!document.querySelector('[data-test="stopScreenShare"]');
/** closes what lies over the slides, as a person would: its cross, a touch beside it, the Escape key, or for a side panel the button that opened it */
function shut() { const cross = [...document.querySelectorAll('[data-test="closeModal"]')].find((b) => b.offsetWidth); if (cross) { cross.click(); return; } const over = document.elementFromPoint(innerWidth / 2, innerHeight / 2); if (over?.classList.contains('MuiBackdrop-root')) { over.click(); return; }
  if (over?.closest('.bbb-sidebar-content')) { const b = [...document.querySelectorAll('[data-test$="SidebarButton"]')].find((e) => e.getAttribute('aria-expanded') === 'true' || e.getAttribute('aria-pressed') === 'true' || e.getAttribute('aria-selected') === 'true' || /active|selected/i.test(e.className)); if (b) { b.click(); return; } }
  (over ?? document.body).dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', keyCode: 27, which: 27, bubbles: true, cancelable: true })); }
function sign(text, go) { let b = document.getElementById('sn-back'); if (!text) { b?.remove(); return; } if (!b) { b = Object.assign(document.createElement('button'), { id: 'sn-back', type: 'button' }); b.style.cssText = 'position:fixed;left:50%;bottom:96px;transform:translateX(-50%);z-index:100000;padding:14px 22px;border:3px solid #fff;border-radius:999px;background:#c2410c;color:#fff;font:700 18px/1.2 system-ui,sans-serif;box-shadow:0 4px 18px #0008;cursor:pointer;max-width:92vw'; document.body.append(b); } if (b.textContent !== text) b.textContent = text; b.onclick = go; }

/** Is the slides' own button to speak on this screen now? Then a child does not need BigBlueButton's microphone and raised hand as well. Whenever it is not (no slides, something over them, a page that did not load, no microphone in the class), BigBlueButton's come back */
const OURS = 'sn-one-mic'; document.head.append(Object.assign(document.createElement('style'), { textContent: [`html.${OURS} [data-test="unmuteMicButton"]`, `html.${OURS} [data-test="muteMicButton"]`, `html.${OURS}:not(.sn-ears) [data-test="raiseHandBtn"]`].join() /* who has no microphone keeps the raised hand */ + '{display:none!important}'
  // on a computer the small arrow for choosing a microphone and a loudspeaker hung on the button that is gone: now it is a button itself, with a loudspeaker on it
  + `html.${OURS} div:has(>[data-test="unmuteMicButton"],>[data-test="muteMicButton"],>*>[data-test="unmuteMicButton"],>*>[data-test="muteMicButton"]):not(:has([data-test="leaveListenOnly"])) [data-test="audioDropdownMenu"]{position:static!important;inset:auto!important;transform:none!important;margin:0!important;padding:0!important;vertical-align:middle;box-shadow:none!important;border:0!important;width:42px!important;height:42px!important;border-radius:50%!important;background:#fff url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%234e5a66'%3E%3Cpath d='M3 9v6h4l5 5V4L7 9H3zm13.5 3a4.5 4.5 0 0 0-2.5-4v8a4.5 4.5 0 0 0 2.5-4zM14 3.2v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6z'/%3E%3C/svg%3E") center/24px no-repeat!important}html.${OURS} div:has(>*>[data-test="unmuteMicButton"],>*>[data-test="muteMicButton"]):not(:has([data-test="leaveListenOnly"])) [data-test="audioDropdownMenu"] *{opacity:0!important}html.${OURS} div:has(+[data-test="audioDropdownMenu"]):not(:has(*)){visibility:hidden}` }));
function oneMic(R) { if (document.elementFromPoint(innerWidth / 2, innerHeight / 2)?.closest('.MuiPopover-root,.MuiMenu-root')) return; /* a small menu is open: nothing jumps under it */ let ours = false; try { ours = !!R.me && !R.teacher && R.open && R.ready && seen(R.frame) && !!R.frame.contentDocument.querySelector('#mic:not([hidden]) button')?.offsetWidth; } catch { /* the frame shows something else */ } R.gone = ours ? 0 : (R.gone ?? 9) + 1; document.documentElement.classList.toggle(OURS, R.gone < 5); document.documentElement.classList.toggle('sn-ears', !!R.ears); } // while somebody joins, the slides may jump for a moment: only after one second BigBlueButton's come back

/** Somebody who only listens has a microphone now: BigBlueButton takes it up when it is chosen in its menu. If that does not help, out of the sound and in again */
async function heal(R) { const q = (t) => document.querySelector(`[data-test="${t}"]`), till = async (f, ms) => { for (const t = Date.now(); Date.now() - t < ms;) { if (f()) return true; await new Promise((r) => setTimeout(r, 100)); } return false; }, there = () => R.muted !== null && (setTimeout(() => { if (document.activeElement?.closest?.('#ActionsBar')) document.activeElement.blur(); }, 400), true); /* the menu's button keeps a label over the slides as long as it has the focus */
  if (there()) return true; if (!q('audioinput-1')) { q('audioDropdownMenu')?.click(); await till(() => q('audioinput-1'), 1500); }
  if (q('audioinput-1')) { q('audioinput-1').click(); if (await till(there, 5000)) return true; }
  if (!q('leaveAudio')) q('audioDropdownMenu')?.click(); if (await till(() => q('leaveAudio'), 1500)) { q('leaveAudio').click(); await till(() => q('joinAudio'), 4000); } q('joinAudio')?.click(); return till(there, 8000); }

/** The whole screen for the class. A browser allows it only in answer to a touch, so the first touch anywhere does it, on the slides too; a line at the top asks for it. A child who falls out of it comes back with the next touch, but not for ever: whoever leaves it four times wants to. A teacher who leaves it has a reason, and is left alone. An iPhone does not allow it at all, and is not asked */
const root = document.documentElement, full = () => document.fullscreenElement ?? document.webkitFullscreenElement, can = !!(document.fullscreenEnabled ?? document.webkitFullscreenEnabled) && !!(root.requestFullscreen ?? root.webkitRequestFullscreen);
const F = { left: 0, was: false, teacher: false, me: false, hold: false, ears: false }, wants = () => can && F.me && !F.hold && !full() && !matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches && F.left < (F.teacher ? 1 : 4);
function fill(e) { if (!e.isTrusted || !wants() || (F.ears && e.target?.closest?.('#mic'))) return; try { Promise.resolve(root.requestFullscreen ? root.requestFullscreen({ navigationUI: 'hide' }) : root.webkitRequestFullscreen()).catch(() => { /* not this time */ }); } catch { /* not this time */ } }
const listen = (d) => { if (!d || d.snFull) return; d.snFull = true; for (const t of ['pointerup', 'click']) d.addEventListener(t, fill, true); }; listen(document);
function ask() { let b = document.getElementById('sn-full'); if (!wants()) { b?.remove(); return; } if (b) return; b = Object.assign(document.createElement('button'), { id: 'sn-full', type: 'button', textContent: 'Touch for full screen' }); b.style.cssText = 'position:fixed;left:50%;top:10px;transform:translateX(-50%);z-index:99999;padding:9px 18px;border:2px solid #fff;border-radius:999px;background:#1c6b45;color:#fff;font:700 16px/1.2 system-ui,sans-serif;white-space:nowrap;cursor:pointer'; document.body.append(b); }
for (const t of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(t, () => { const now = !!full(); if (F.was && !now && !F.hold) F.left++; F.was = now; ask(); });

function Slides() {
  BbbPluginSdk.initialize(uuid); const api = BbbPluginSdk.getPluginApi(uuid);
  const me = api.useCurrentUser().data, people = api.useUsersBasicInfo().data?.user, states = api.useDataChannel('state', DataChannelTypes.LATEST_ITEM), wishes = api.useDataChannel('wish', DataChannelTypes.ALL_ITEMS);
  const [[muted, ears], setMine] = React.useState([null, false]);
  const [setMuted] = api.useCustomMutation('mutation MyMute($userId: String, $muted: Boolean!) { userSetMuted(userId: $userId, muted: $muted) }'), [setPinned] = api.useCustomMutation('mutation MyPin($userId: String!, $pinned: Boolean!) { userSetCameraPinned(userId: $userId, pinned: $pinned) }');
  const R = useRef({ frame: null, ready: false, seen: new Set(), away: 0, told: null, best: null, was: false }).current;
  const entry = states.data?.data?.[0], came = entry?.payloadJson, stale = !!came && newer(R.best, came) !== came; if (came && !stale) R.best = came;
  const now = R.best, open = now?.open !== false, teachers = (people ?? []).filter((u) => u.isModerator && !u.bot).map((u) => ({ id: u.userId, name: u.name, presenter: u.presenter })), first = leader(now, teachers), lead = !!me && first === me.userId, teacher = teachers.some((t) => t.id === me?.userId);
  Object.assign(R, { lead, now, teacher, open: open && !!me && !!people, push: states.pushEntry, wish: wishes.pushEntry, clear: wishes.deleteEntry, mute: (off) => setMuted?.({ variables: { userId: me?.userId, muted: off } }) });
  R.muted = muted; R.ears = F.ears = ears; R.me = me?.userId; F.me = !!me && !!people; F.teacher = teacher;
  const post = (m) => R.frame?.contentWindow?.postMessage({ slides: 1, ...m }, location.origin), loaded = !!me && !!people && !states.data?.loading, put = (o) => R.push?.({ deck: R.now?.deck ?? null, open: R.now?.open !== false, lead: me.userId, n: R.now?.n ?? 0, ...o }); R.put = put;
  const who = () => post({ t: 'who', me: { id: me.userId, lead, teacher }, users: people.filter((u) => !u.isModerator && u.userId !== me.userId && !u.bot).map((u) => ({ id: u.userId, name: u.name, ext: R.ids?.[u.userId] })), teachers: teachers.map((t) => ({ id: t.id, name: t.name, lead: t.id === first })) });
  R.who = who; R.hello = () => { if (!loaded) return; who(); post({ t: 'state', state: now?.deck ?? null, first: true }); R.told = entry?.entryId ?? null; post({ t: 'mic', muted, ears }); R.pass(); };

  useEffect(() => { const hear = ({ data: m, source, origin }) => { if (origin !== location.origin || !R.frame || source !== R.frame.contentWindow || !m?.slides) return;
    if (m.t === 'ready') { R.ready = true; R.hello(); } if (m.t === 'state' && R.lead) R.put({ deck: m.state, open: true }); if (m.t === 'lead') R.put({ n: (R.now?.n ?? 0) + 1 }); if (m.t === 'mic') R.mute(!m.on); if (m.t === 'heal') heal(R).then((ok) => post({ t: 'healed', ok })); if (m.t === 'steps') { F.hold = m.on; if (m.on && full()) (document.exitFullscreen ?? document.webkitExitFullscreen)?.call(document); ask(); } if (m.t === 'wish' && !R.lead) R.wish?.(m.a, { receivers: [{ role: DataChannelPushEntryFunctionUserRole.MODERATOR }] }); };
    addEventListener('message', hear); return () => removeEventListener('message', hear); }, []);
  useEffect(() => { const t = setInterval(() => { oneMic(R); ask(); try { listen(R.frame?.contentDocument); } catch { /* not ours */ } }, 200); return () => clearInterval(t); }, []);
  // a page that never started (the connection was lost while it was coming) is fetched again
  useEffect(() => { const t = setInterval(() => { if (!R.frame || R.ready) { R.idle = 0; return; } if ((R.idle = (R.idle ?? 0) + 1) >= 4) { R.idle = 0; R.frame.src = DECK; } }, 10000); return () => clearInterval(t); }, []);
  // BigBlueButton can fold the main area away: now and then it does so while somebody joins, and there is a small button for it that a child presses by accident. A student's slides come back after two seconds; a teacher's too, until they have been seen once
  useEffect(() => { const t = setInterval(() => { const f = R.frame; if (!R.open || (f && f.offsetWidth > 40)) { R.away = 0; if (f && f.offsetWidth > 40) R.shown = true; return; } if (++R.away < 2 || (R.teacher && R.shown)) return; R.away = -2; api.uiCommands?.presentationArea?.open(); }, 1000); return () => clearInterval(t); }, []);
  // Whoever wanders off (a side panel, a settings window, a shared screen, slides that were closed) finds one button that leads back, whatever the place is called
  R.bring = () => { const ui = api.uiCommands, tidy = (n) => { if (n > 6 || seen(R.frame)) return; shut(); if (n === 1) for (const place of [ui?.sidekickArea, ui?.sidekickOptionsContainer]) try { place?.close(); } catch { /* it was not open */ } if (n > 1 && (R.frame?.offsetWidth ?? 0) < 40) ui?.presentationArea?.open(); setTimeout(() => tidy(n + 1), 350); }; R.lost = 0; sign(null); if (sharing()) ui?.screenshare?.stop(); if (!R.open && R.teacher) R.put(R.lead ? { open: true } : { open: true, n: (R.now?.n ?? 0) + 1 }); tidy(0); };
  useEffect(() => { const t = setInterval(() => {
    // the microphone was refused, or there is none: BigBlueButton explains it in small print, over the slides. One button leads on, with the sound of the class
    const ears = document.querySelector('[data-test="helpListenOnlyBtn"]'); if (ears?.offsetWidth) { sign('Go on without a microphone', () => { sign(null); ears.click(); }); return; }
    // no camera, or it was refused: the window goes on looking for one
    const cam = document.querySelector('[data-test="webcamSettingsModal"]'), go = cam?.querySelector('[data-test="startSharingWebcam"]'); R.blind = cam && (!go || go.disabled || go.getAttribute('aria-disabled') === 'true') ? (R.blind ?? 0) + 1 : 0; if (R.blind > 5) { sign('Go on without a camera', () => { R.blind = 0; sign(null); shut(); }); return; }
    if (!R.ever) { if (seen(R.frame)) R.ever = true; return; } if (R.teacher) R.taught = true; if (document.querySelector('[data-test="meetingEndedModal"],[data-test="redirectButton"]')) { /* left or ended: a teacher may have meant neither */ let way = null; try { way = sessionStorage.getItem('sn-way'); } catch { /* none kept */ } sign(R.taught && way?.startsWith('/trial/') ? 'Go back into the class' : null, () => location.replace(way)); return; } const mine = sharing(), away = R.open ? !seen(R.frame) && (!document.querySelector('[data-test="screenshareConnecting"],#screenshareVideo') || mine) : R.teacher; R.lost = away ? (R.lost ?? 0) + 1 : 0; sign(R.lost > 2 ? mine ? 'Stop sharing, back to the slides' : R.open ? 'Back to the slides' : 'Open the slides for everybody' : null, () => R.bring()); }, 1000); return () => { clearInterval(t); sign(null); }; }, []);
  const names = people?.map((u) => u.userId + u.name + u.isModerator).join('|');
  useEffect(() => { if (R.ready && loaded) { if (!R.greeted) { R.greeted = true; R.hello(); } else who(); } }, [loaded, names, me?.userId, first]);
  useEffect(() => { if (!R.ready || !loaded || !entry || entry.entryId === R.told) return; R.told = entry.entryId; if (!stale) post({ t: 'state', state: now.deck, first: false }); else if (lead) put(); }, [entry?.entryId]);
  // everybody comes in muted; the slides have a button for whose turn it is. It is always the person's own press that opens a microphone, and only their own
  useEffect(() => { if (R.ready) post({ t: 'mic', muted, ears }); }, [muted, ears, loaded]);
  // a phone shows three cameras of a whole class: a teacher's is pinned, so that it is always one of them
  useEffect(() => { if (teacher && me && setPinned && !R.pinned) { R.pinned = true; setPinned({ variables: { userId: me.userId, pinned: true } }); } }, [teacher, me?.userId, !!setPinned]);
  // the teacher who led has gone: whoever is next says so, and stays the leader when the other one comes back
  useEffect(() => { if (loaded && lead && now?.deck && now.lead !== me.userId) put({ n: (now.n ?? 0) + 1 }); }, [loaded, lead, now?.lead]);
  R.pass = () => { if (!teacher || !R.ready || !loaded || wishes.data?.loading) return; const all = [...(wishes.data?.data ?? [])].sort((a, b) => when(a) - when(b)); for (const e of all) { if (R.seen.has(e.entryId)) continue; R.seen.add(e.entryId); post({ t: 'wish', from: e.createdBy, a: e.payloadJson, old: !R.live }); } R.live = true;
    if (lead && all.length > KEEP) { const gone = all.slice(0, all.length - KEEP / 2).map((e) => e.entryId).filter((id) => !R.gone?.has(id)); if (gone.length) { R.gone = new Set(gone); R.clear?.(gone); } } };
  useEffect(() => { R.pass(); });

  useEffect(() => { // the slides stand in the main area for as long as they are open
    if (!loaded) return; if (!open) { R.frame = null; R.ready = R.greeted = R.live = false; api.setGenericContentItems([]); return; }
    api.setGenericContentItems([new GenericContentMainArea({ id: 'class-slides', dataTest: 'classSlides', contentFunction: (box) => { box.style.height = '100%'; const root = ReactDOM.createRoot(box); R.ready = R.greeted = R.live = false; R.seen.clear(); root.render(React.createElement('iframe', { ref: (f) => { if (f) R.frame = f; }, src: DECK, title: 'Class slides', allow: 'autoplay', style: { display: 'block', width: '100%', height: '100%', border: 0, borderRadius: 12, background: '#fff8ec' } })); return root; } })]);
  }, [loaded, open]);
  useEffect(() => { api.setMediaAreaItems(lead ? [new MediaAreaOption({ label: open ? 'Close the interactive slides' : 'Open the interactive slides', icon: { iconName: 'presentation' }, tooltip: 'Interactive slides', dataTest: 'toggleClassSlides', allowed: true, onClick: () => R.put?.({ open: !(R.now?.open !== false) }) })] : []); }, [lead, open]);
  return me ? React.createElement(React.Fragment, null, React.createElement(Voice, { key: me.userId, api, id: me.userId, on: setMine }), teacher ? React.createElement(Ids, { api, on: (ids) => { R.ids = ids; if (R.greeted) R.who(); } }) : null) : null;
}
/** this person's own microphone: true while it is off, false while others hear it, null while there is none in the class (somebody who only listens). (A component of its own: the kit loses the answer if the id comes later than the question.) */
function Voice({ api, id, on }) {
  const v = api.useCustomSubscription('subscription MyVoice($me: String!) { user_voice(where: { userId: { _eq: $me } }) { joined muted listenOnly listenOnlyInputDevice } }', { variables: { me: id } }).data?.user_voice?.[0], muted = v?.joined && !v.listenOnly && !v.listenOnlyInputDevice ? !!v.muted : null;
  const ears = !!v?.joined && muted === null; useEffect(() => { on([muted, ears]); }, [muted, ears]); return null;
}
/** the numbers by which the learning site knows its students (only those who came in from there have one); asked for by a teacher's page only, for the record of the answers (dev/games/slides/log.js) */
function Ids({ api, on }) {
  const l = api.useCustomSubscription('subscription ClassIds { user { userId extId } }').data?.user, ids = Object.fromEntries((l ?? []).filter((u) => u.extId?.startsWith('lms-')).map((u) => [u.userId, u.extId.slice(4)])), key = JSON.stringify(ids);
  useEffect(() => { on(ids); }, [key]); return null;
}
ReactDOM.createRoot(document.getElementById(uuid)).render(React.createElement(Slides));
