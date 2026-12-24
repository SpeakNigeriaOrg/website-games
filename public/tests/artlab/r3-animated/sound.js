// The word is heard, never shown. Recordings and their lengths come from the kit (dev/games/content/content.json, read only).
'use strict';
const KIT = '../../content/', WORD = {}, BUF = {}; let AC = null, playing = null;
const kitReady = Promise.all([fetch(KIT + 'content.json').then(r => r.json()), new Promise(r => document.readyState === 'complete' ? r() : addEventListener('DOMContentLoaded', r)).then(() => import('../../engine/media.js'))]).then(([k, { media }]) => { for (const w of k.words) if (FOOD[w.id]) WORD[w.id] = { url: media(KIT + w.audio), ms: w.durationS * 1000 }; const gone = FOODS.filter(f => !WORD[f]); if (gone.length) console.log('no recording in the kit for', gone.join(' ')); return Promise.all(FOODS.filter(f => WORD[f]).map(f => fetch(WORD[f].url).then(r => r.arrayBuffer()).then(b => { WORD[f].data = b; }))); }).then(() => window.KITOK = 1, e => console.log('kit', String(e)));
const wordMs = f => WORD[f]?.ms || 900, SAID = []; // SAID: what was played and when, for the tests
function wake() { if (new URLSearchParams(location.search).has('mute')) return; AC ||= new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); }
async function say(f) {
  SAID.push([f, Math.round(clock)]); talking = clock + wordMs(f); if (!AC) return; await kitReady; const w = WORD[f]; if (!w?.data && !BUF[f]) return;
  BUF[f] ||= await AC.decodeAudioData(w.data.slice(0)); if (playing) try { playing.stop(); } catch {} playing = AC.createBufferSource(); playing.buffer = BUF[f]; playing.connect(AC.destination); playing.start();
}
let talking = 0;
