// The learner's own voice, for the speaking turn: held in this page's memory and nowhere else. Nothing here sends, stores or names it.
// The microphone is on only while the button is held: every take opens it and closes it again.
import { audio } from '../engine/engine.js';
const { ctx, bus } = audio;

export const canRecord = () => !!(navigator.mediaDevices?.getUserMedia && window.MediaRecorder);
/** The browser has already been told no: then there is nothing to ask for. Not every browser can say. */
export const refused = () => (navigator.permissions?.query ? navigator.permissions.query({ name: 'microphone' }).then((p) => p.state === 'denied').catch(() => false) : Promise.resolve(false));

/** Opens the microphone and starts. wanted(): false when the finger has gone meanwhile (the browser's question takes it away).
 * Returns null then, else { stop() -> AudioBuffer or null when there was no sound to speak of, drop() }. Throws when there is no microphone to be had. */
export async function begin(wanted, onLevel) {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: true } }), off = () => stream.getTracks().forEach((t) => t.stop());
  if (!wanted()) { off(); return null; }
  let rec, chunks = [], timer, nodes = [];
  try {
    rec = new MediaRecorder(stream); rec.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); }; rec.start();
    // how loud it is now, for the ring round the button; through a silent gain, or Safari never runs the chain
    const src = ctx.createMediaStreamSource(stream), an = ctx.createAnalyser(), mute = ctx.createGain(), x = new Float32Array(1024); an.fftSize = 1024; mute.gain.value = 0; src.connect(an).connect(mute).connect(ctx.destination); nodes = [src, an, mute];
    timer = setInterval(() => { an.getFloatTimeDomainData(x); let e = 0; for (const v of x) e += v * v; onLevel?.(Math.min(1, Math.sqrt(e / x.length) * 7)); }, 50);
  } catch (e) { clearInterval(timer); off(); throw e; }
  const close = () => { clearInterval(timer); nodes.forEach((n) => n.disconnect()); off(); onLevel?.(0); };
  return {
    async stop() {
      const over = new Promise((r) => { rec.onstop = r; }); if (rec.state === 'inactive') { close(); return null; } rec.stop(); await over; close();
      const all = new Blob(chunks, { type: rec.mimeType }); chunks = []; if (!all.size) return null;
      return spoken(await ctx.decodeAudioData(await all.arrayBuffer()).catch(() => null));
    },
    drop() { rec.ondataavailable = rec.onstop = null; if (rec.state !== 'inactive') rec.stop(); chunks = []; close(); },
  };
}

/** The part with sound in it, so that one voice follows the other without a hole: { buffer, from, to, gain } or null. The gain only makes
 * a quiet voice loud enough to hear. This is not a judgment of anything that was said. */
function spoken(buffer) {
  if (!buffer) return null; const x = buffer.getChannelData(0), step = Math.round(buffer.sampleRate / 50), loud = [];
  for (let i = 0; i + step <= x.length; i += step) { let e = 0; for (let k = i; k < i + step; k++) e += x[k] * x[k]; loud.push(Math.sqrt(e / step)); }
  const top = Math.max(0, ...loud); if (top < 0.004) return null; const on = loud.map((v) => v > top * 0.08), a = on.indexOf(true), b = on.lastIndexOf(true);
  return { buffer, from: Math.max(0, a / 50 - 0.15), to: Math.min(buffer.duration, (b + 1) / 50 + 0.25), gain: Math.max(0.5, Math.min(6, 0.22 / top)) };
}

let playing = null;
export function stopVoice() { playing?.(false); }
/** Plays a take. Resolves true at its end, false when something cut it off. */
export function playVoice({ buffer, from, to, gain }) {
  stopVoice(); return new Promise((done) => {
    const src = ctx.createBufferSource(), g = ctx.createGain(); src.buffer = buffer; g.gain.value = gain; src.connect(g).connect(bus.speech);
    const end = (playing = (ok) => { if (playing !== end) return; playing = null; src.onended = null; try { src.stop(); } catch {} done(ok); }); src.onended = () => end(true); src.start(0, from, to - from);
  });
}
