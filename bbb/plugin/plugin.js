// The BigBlueButton plugin: shows dev/games/slides/deck.html where the slides normally are, and carries its messages over the meeting's data channels.
//   state   pushed by the presenter, the newest one counts: what every screen shows
//   wish    pushed by anybody, sent only to the presenter: what a student touched
// It knows nothing about the slides. BigBlueButton says who pushed an entry (createdBy), so nobody can answer in another's name.
import * as React from 'react';
import * as ReactDOM from 'react-dom/client';
import { BbbPluginSdk, DataChannelTypes, DataChannelPushEntryFunctionUserRole, GenericContentMainArea, MediaAreaOption } from 'bigbluebutton-html-plugin-sdk';
const { useEffect, useRef } = React, script = document.currentScript, uuid = script?.getAttribute('uuid') || 'root', DECK = new URL('../slides/deck.html', script.src).href;
const when = (e) => Date.parse(e.createdAt);

function Slides() {
  BbbPluginSdk.initialize(uuid); const api = BbbPluginSdk.getPluginApi(uuid);
  const me = api.useCurrentUser().data, people = api.useUsersBasicInfo().data?.user, states = api.useDataChannel('state', DataChannelTypes.LATEST_ITEM), wishes = api.useDataChannel('wish', DataChannelTypes.ALL_ITEMS);
  const lead = !!me?.presenter, entry = states.data?.data?.[0], now = entry?.payloadJson, open = now?.open !== false;
  const R = useRef({ frame: null, ready: false, seen: new Set(), told: null, first: true, since: Date.now() }).current; Object.assign(R, { lead, now, push: states.pushEntry, wish: wishes.pushEntry });
  const post = (m) => R.frame?.contentWindow?.postMessage({ slides: 1, ...m }, location.origin), loaded = !!me && !!people && !states.data?.loading;
  const who = () => post({ t: 'who', me: { id: me.userId, lead }, users: people.filter((u) => !u.presenter && u.userId !== me.userId && !u.bot).map((u) => ({ id: u.userId, name: u.name })) });
  R.hello = () => { if (!loaded) return; who(); post({ t: 'state', state: now?.deck ?? null, first: true }); R.told = entry?.entryId ?? null; R.pass(); };

  useEffect(() => { const hear = ({ data: m, source, origin }) => { if (origin !== location.origin || !R.frame || source !== R.frame.contentWindow || !m?.slides) return;
    if (m.t === 'ready') { R.ready = true; R.hello(); } if (m.t === 'state' && R.lead) R.push?.({ deck: m.state, open: true }); if (m.t === 'wish' && !R.lead) R.wish?.(m.a, { receivers: [{ role: DataChannelPushEntryFunctionUserRole.PRESENTER }] }); };
    addEventListener('message', hear); return () => removeEventListener('message', hear); }, []);
  const names = people?.map((u) => u.userId + u.name + u.presenter).join('|');
  useEffect(() => { if (R.ready && loaded) { if (!R.greeted) { R.greeted = true; R.hello(); } else who(); } }, [loaded, names, me?.userId, lead]);
  useEffect(() => { if (R.ready && loaded && entry && entry.entryId !== R.told) { R.told = entry.entryId; post({ t: 'state', state: now.deck, first: false }); } }, [entry?.entryId]);
  R.pass = () => { if (!lead || !R.ready || !loaded || wishes.data?.loading) return; for (const e of [...(wishes.data?.data ?? [])].sort((a, b) => when(a) - when(b))) { if (R.seen.has(e.entryId)) continue; R.seen.add(e.entryId); post({ t: 'wish', from: e.createdBy, a: e.payloadJson, old: !R.live }); } R.live = true; };
  useEffect(() => { R.pass(); });

  useEffect(() => { // the slides stand in the main area for as long as they are open
    if (!loaded) return; if (!open) { R.frame = null; R.ready = R.greeted = R.live = false; api.setGenericContentItems([]); return; }
    api.setGenericContentItems([new GenericContentMainArea({ id: 'class-slides', dataTest: 'classSlides', contentFunction: (box) => { box.style.height = '100%'; const root = ReactDOM.createRoot(box); R.ready = R.greeted = R.live = false; R.seen.clear(); root.render(React.createElement('iframe', { ref: (f) => { if (f) R.frame = f; }, src: DECK, title: 'Class slides', allow: 'autoplay', style: { display: 'block', width: '100%', height: '100%', border: 0, borderRadius: 12, background: '#fff8ec' } })); return root; } })]);
  }, [loaded, open]);
  useEffect(() => { api.setMediaAreaItems(lead ? [new MediaAreaOption({ label: open ? 'Close the interactive slides' : 'Open the interactive slides', icon: { iconName: 'presentation' }, tooltip: 'Interactive slides', dataTest: 'toggleClassSlides', allowed: true, onClick: () => R.push?.({ deck: R.now?.deck ?? null, open: !open }) })] : []); }, [lead, open]);
  return null;
}
ReactDOM.createRoot(document.getElementById(uuid)).render(React.createElement(Slides));
