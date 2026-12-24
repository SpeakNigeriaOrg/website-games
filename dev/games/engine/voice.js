// The child's voice as a pitch, live. Nothing is recorded, kept or sent: each moment of sound becomes one number and is gone.
// Needs a tap to start (the browser asks permission). Without a microphone or permission, start() returns false and the
// game simply goes on without it.
import { audio } from './engine.js';
let an = null, stream = null, chain = null, buf = null, floor = 0.004;

export const voice = {
  get on() { return !!an; },
  async start() {
    if (an) return true;
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: false, autoGainControl: true } }); } catch { return false; }
    const src = audio.ctx.createMediaStreamSource(stream), hp = audio.ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 75;
    an = audio.ctx.createAnalyser(); an.fftSize = 2048; buf = new Float32Array(2048); 
    // through a silent gain to the speakers, or Safari never runs the chain; kept in `chain`, or the browser collects it
    const mute = audio.ctx.createGain(); mute.gain.value = 0; src.connect(hp).connect(an).connect(mute).connect(audio.ctx.destination); chain = [src, hp, mute]; return true;
  },
  stop() { stream?.getTracks().forEach((t) => t.stop()); chain?.forEach((n) => n.disconnect()); an = stream = chain = null; },
  /** { hz, loud }: hz is null when nobody is singing or speaking a vowel. Call once a frame. */
  read() {
    if (!an) return { hz: null, loud: 0 };
    an.getFloatTimeDomainData(buf); let e = 0; for (const v of buf) e += v * v; const loud = Math.sqrt(e / buf.length);
    // the room's own noise, learned slowly upwards and quickly downwards
    floor = loud < floor ? floor * 0.9 + loud * 0.1 : Math.min(0.02, floor * 1.002);
    return { hz: loud > Math.max(0.006, floor * 2.5) ? pitchOf(buf, audio.ctx.sampleRate) : null, loud };
  },
};

/** McLeod's normalised difference: the first strong repeat of the wave, so a voice is not heard an octave down. 80-650 Hz. */
export function pitchOf(x, rate) {
  const step = rate > 30000 ? 2 : 1, r = rate / step, n = Math.floor(x.length / step), lo = Math.floor(r / 650), hi = Math.min(Math.ceil(r / 80), n - 200), d = new Float32Array(hi + 2);
  let best = 0;
  for (let k = lo - 1; k <= hi + 1; k++) { let ac = 0, m = 0; for (let i = 0; i + k < n; i++) { const a = x[i * step], b = x[(i + k) * step]; ac += a * b; m += a * a + b * b; } d[k] = m ? 2 * ac / m : 0; if (k >= lo && k <= hi && d[k] > best) best = d[k]; }
  if (best < 0.75) return null;
  let k = lo, was = false; // skip the slope that falls away from zero shift
  for (; k <= hi; k++) { if (d[k] < 0.3) was = true; if ((was || k > lo + 2) && d[k] > best * 0.9 && d[k] >= d[k - 1] && d[k] >= d[k + 1]) break; }
  if (k > hi) return null; const den = d[k - 1] - 2 * d[k] + d[k + 1], off = den ? 0.5 * (d[k - 1] - d[k + 1]) / den : 0; return r / (k + off);
}
