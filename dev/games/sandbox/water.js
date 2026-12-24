// Water: a row of columns, each with a depth, that push on their neighbours (so it runs downhill, fills the hollow and makes waves), and loose
// drops in the air, each carrying a little of it.
export class Water {
  constructor(W, ground, pond) { // ground(x): the height of the earth at x, y down. pond: [x0, x1], where water stays
    this.dx = 5; this.n = Math.ceil(W / this.dx) + 1; this.W = W; this.pond = pond; this.b = new Float32Array(this.n); for (let i = 0; i < this.n; i++) this.b[i] = ground(i * this.dx);
    this.d = new Float32Array(this.n); this.f = new Float32Array(this.n); this.drops = []; this.room = 0; const lip = Math.max(ground(pond[0]), ground(pond[1])); this.lip = lip;
    for (let i = 0; i < this.n; i++) if (this.in(i * this.dx)) this.room += Math.max(0, this.b[i] - lip) * this.dx;
  }
  in(x) { return x > this.pond[0] && x < this.pond[1]; }
  at(x) { return Math.max(0, Math.min(this.n - 1, Math.round(x / this.dx))); }
  depth(x) { return this.d[this.at(x)]; }
  /** How high the surface is at x (y down). */
  top(x) { const i = this.at(x); return this.b[i] - this.d[i]; }
  get volume() { let v = 0; for (let i = 0; i < this.n; i++) if (this.in(i * this.dx)) v += this.d[i] * this.dx; return v; }
  get full() { return this.volume / this.room; }
  add(x, v) { const i = this.at(x); for (const [k, q] of [[-1, .25], [0, .5], [1, .25]]) { const j = Math.max(0, Math.min(this.n - 1, i + k)); this.d[j] += v * q / this.dx; } }
  drop(x, y, vx, vy, v = 18, r = 0) { if (this.drops.length > 340) this.drops.shift(); this.drops.push({ x, y, vx, vy, v, r: r || 2.6 + Math.sqrt(v) * .62, age: 0 }); }
  /** Something of width w goes in at speed v. */
  push(x, w, v) { const i = this.at(x), n = Math.max(1, Math.round(w / this.dx / 2)); for (let k = -n - 2; k <= n + 2; k++) { const j = i + k; if (j < 1 || j >= this.n - 1 || this.d[j] < 1) continue; this.f[j] += Math.sign(k || .5) * Math.min(9, Math.abs(v)) * 9 * (1 - Math.abs(k) / (n + 3)); } }
  splash(x, y, n, v) { for (let i = 0; i < n; i++) { const a = -1.571 + (Math.random() - .5) * 1.7; this.drop(x + (Math.random() - .5) * 26, y - 3, Math.cos(a) * v * Math.random() * .8, Math.sin(a) * v * (.35 + Math.random() * .65), 5, 2 + Math.random() * 2.6); } for (let k = -4; k < 5; k++) { const j = this.at(x) + k; if (j >= 0 && j < this.n) this.d[j] = Math.max(0, this.d[j] - n * 5 / 9 / this.dx); } }
  drain() { this.d.fill(0); this.f.fill(0); this.drops.length = 0; }
  /** hit(drop): true when something was in the way. land(x, v): it reached dry ground. */
  step(g, hit, land) {
    const { b, d, f, n, dx } = this;
    for (let s = 0; s < 3; s++) {
      for (let i = 0; i < n - 1; i++) { const h = (b[i + 1] - d[i + 1]) - (b[i] - d[i]); f[i] = (f[i] + h * 2.1) * .991; if ((f[i] > 0 && d[i] <= 0) || (f[i] < 0 && d[i + 1] <= 0)) f[i] = 0; }
      for (let i = 0; i < n - 1; i++) { const v = f[i] * .055, src = v > 0 ? i : i + 1, m = Math.min(Math.abs(v), d[src] * dx * .3) * Math.sign(v); d[i] -= m / dx; d[i + 1] += m / dx; if (Math.abs(m) < Math.abs(v)) f[i] = m / .055; }
    }
    for (let i = 0; i < n; i++) if (!this.in(i * dx)) d[i] = Math.max(0, d[i] * .9985 - .012); else if (b[i] - d[i] < this.lip - 2) d[i] = Math.max(0, d[i] - .06);
    for (let i = this.drops.length - 1; i >= 0; i--) {
      const p = this.drops[i]; p.vy += .42 * g; p.vx *= .995; p.x += p.vx; p.y += p.vy; p.age++;
      if (p.x < 2) { p.x = 2; p.vx *= -.4; } if (p.x > this.W - 2) { p.x = this.W - 2; p.vx *= -.4; }
      if (hit(p) || p.age > 900) { if (p.dead || p.age > 900) { this.drops.splice(i, 1); continue; } }
      const top = this.top(p.x); if (p.y >= top) { const deep = this.depth(p.x) > 3; this.add(p.x, p.v); if (deep) this.f[this.at(p.x)] += (Math.random() - .5) * 14; else land(p.x, p.v); if (p.vy > 5 && p.v > 9 && Math.random() < .3 && this.drops.length < 260) this.drop(p.x, top - 2, (Math.random() - .5) * 3, -p.vy * .28 * Math.random() - 1, 2, 1.8); this.drops.splice(i, 1); }
    }
  }
  paint(c, bottom) {
    const { b, d, n, dx } = this; let open = -1;
    const run = (i0, i1) => {
      const deep = this.in(((i0 + i1) / 2) * dx); c.beginPath(); c.moveTo(i0 * dx, b[i0] + 1); for (let i = i0; i <= i1; i++) c.lineTo(i * dx, b[i] - d[i]); c.lineTo(i1 * dx, b[i1] + 1); for (let i = i1; i >= i0; i--) c.lineTo(i * dx, b[i] + 2); c.closePath(); c.fillStyle = 'rgba(39,96,156,.62)'; c.fill();
      if (deep) { c.save(); c.clip(); c.fillStyle = 'rgba(20,52,98,.3)'; c.beginPath(); c.moveTo(i0 * dx, bottom); for (let i = i0; i <= i1; i++) c.lineTo(i * dx, b[i] - d[i] + 24 + Math.sin(i * .5) * 3); c.lineTo(i1 * dx, bottom); c.fill(); c.restore(); }
      c.beginPath(); for (let i = i0; i <= i1; i++) i === i0 ? c.moveTo(i * dx, b[i] - d[i]) : c.lineTo(i * dx, b[i] - d[i]); c.strokeStyle = '#bfe0ea'; c.lineWidth = deep ? 3 : 2; c.lineCap = 'round'; c.stroke();
    };
    for (let i = 0; i < n; i++) { const wet = d[i] > .7; if (wet && open < 0) open = i; if ((!wet || i === n - 1) && open >= 0) { if (i - open > 1) run(open, wet ? i : i - 1); open = -1; } }
    c.fillStyle = '#27609c'; c.beginPath(); for (const p of this.drops) { const sp = Math.min(15, Math.hypot(p.vx, p.vy) * .85), a = Math.atan2(p.vy, p.vx); c.moveTo(p.x + p.r + sp, p.y); c.ellipse(p.x, p.y, p.r + sp, p.r + 1.1, a, 0, 6.284); } c.fill();
    c.fillStyle = '#6fb0d6'; c.beginPath(); for (const p of this.drops) { const sp = Math.min(15, Math.hypot(p.vx, p.vy) * .85), a = Math.atan2(p.vy, p.vx); c.moveTo(p.x + p.r + sp, p.y); c.ellipse(p.x, p.y, p.r * .86 + sp, p.r * .86, a, 0, 6.284); } c.fill();
    c.fillStyle = '#e4f4f6'; c.beginPath(); for (const p of this.drops) if (p.r > 3) { c.moveTo(p.x, p.y); c.arc(p.x - 1, p.y - 1.4, p.r * .3, 0, 6.284); } c.fill();
  }
}
