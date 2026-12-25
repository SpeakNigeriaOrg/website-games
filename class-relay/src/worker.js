// The class relay on Cloudflare: one Durable Object for each class, asleep whenever nobody speaks (WebSocket Hibernation API).
// Speaks dev/games/class/PROTOCOL.md, "Between a page and the relay", exactly as tools/class/relay.mjs does.
// It passes messages between the members of one class. It stores the teacher's key and when the teacher was last here, and deletes both when the class ends.
import { DurableObject } from 'cloudflare:workers';

const SEATS = 6, SILENT = 75_000, GONE = 600_000, LOOK = 120_000, MOST = { teacher: 16384, child: 512 };

export default {
  async fetch(request, env) {
    const code = new URL(request.url).pathname.match(/^\/c\/([a-z2-9]{8})$/)?.[1];
    if (request.headers.get('Upgrade') !== 'websocket' || !code) return new Response('The class relay is running.\n', { status: code ? 426 : 200 });
    if (!(env.ALLOWED_ORIGINS ?? '').split(',').map((s) => s.trim()).includes(request.headers.get('Origin'))) return new Response('Not from here.\n', { status: 403 });
    return env.CLASSES.get(env.CLASSES.idFromName(code)).fetch(request);
  },
};

const tell = (ws, m) => { try { ws.send(JSON.stringify(m)); } catch { /* it has gone */ } };
const shut = (ws) => { try { ws.close(1000); } catch { /* it has gone */ } };
const of = (ws) => ws.deserializeAttachment() ?? {}; // { role: 'teacher' | 'child' | null, id, last, since, count }

export class ClassRoom extends DurableObject {
  async fetch() { const [page, mine] = Object.values(new WebSocketPair()); this.ctx.acceptWebSocket(mine); mine.serializeAttachment({ role: null, last: Date.now() }); return new Response(null, { status: 101, webSocket: page }); }

  /** Everyone connected now. A socket whose role was taken away is on its way out and no longer counts. */
  members() { const all = this.ctx.getWebSockets().filter((w) => w.readyState === WebSocket.OPEN).map((ws) => ({ ws, ...of(ws) })); return { teacher: all.find((m) => m.role === 'teacher')?.ws ?? null, kids: all.filter((m) => m.role === 'child') }; }
  dismiss(ws, m) { ws.serializeAttachment({ ...of(ws), role: null }); if (m) tell(ws, m); shut(ws); }

  async end() { for (const ws of this.ctx.getWebSockets()) this.dismiss(ws, { r: 'over' }); await this.ctx.storage.deleteAlarm(); await this.ctx.storage.deleteAll(); }

  async lost(ws) {
    const { role, id } = of(ws); if (!role) return; ws.serializeAttachment({ role: null }); const { teacher, kids } = this.members();
    if (role === 'child') { if (teacher) tell(teacher, { r: 'left', from: id }); return; }
    await this.ctx.storage.put('goneAt', Date.now()); for (const k of kids) tell(k.ws, { r: 'teacher', here: false });
  }
  /** Lets go of whoever has been silent too long, and ends a class whose teacher has been gone ten minutes. */
  async sweep() {
    for (const ws of this.ctx.getWebSockets()) { const a = of(ws); if (Date.now() - a.last > SILENT) { await this.lost(ws); shut(ws); } }
    const goneAt = await this.ctx.storage.get('goneAt'); if (goneAt && !this.members().teacher && Date.now() - goneAt > GONE) { await this.end(); return false; } return true;
  }
  async alarm() { if (await this.ctx.storage.get('key') && await this.sweep()) await this.ctx.storage.setAlarm(Date.now() + LOOK); }

  async webSocketMessage(ws, text) {
    if (typeof text !== 'string' || text.length > MOST.teacher) return; let m; try { m = JSON.parse(text); } catch { return; } if (!m || typeof m !== 'object') return;
    const now = Date.now(), me = { ...of(ws), last: now };
    if (m.r === 'ping') { ws.serializeAttachment(me); tell(ws, { r: 'pong', c: m.c, s: now }); return; }

    if (m.r === 'teach' && !me.role && typeof m.key === 'string' && m.key.length >= 16) {
      const key = await this.ctx.storage.get('key'); if (!key && !m.fresh) { this.dismiss(ws, { r: 'over' }); return; } if (key && key !== m.key) { this.dismiss(ws, { r: 'taken' }); return; }
      if (!key) { await this.ctx.storage.put('key', m.key); await this.ctx.storage.setAlarm(now + LOOK); } await this.ctx.storage.delete('goneAt');
      const { teacher, kids } = this.members(); if (teacher) this.dismiss(teacher, { r: 'out' }); ws.serializeAttachment({ ...me, role: 'teacher' }); tell(ws, { r: 'in', kids: kids.map((k) => k.id) }); for (const k of kids) tell(k.ws, { r: 'teacher', here: true }); return;
    }
    if (m.r === 'join' && !me.role && /^[\w-]{8,40}$/.test(m.id)) {
      if (!await this.ctx.storage.get('key') || !await this.sweep()) { this.dismiss(ws, { r: 'over' }); return; }
      for (const k of this.members().kids) if (k.id === m.id) this.dismiss(k.ws); const { teacher, kids } = this.members(); if (kids.length >= SEATS) { this.dismiss(ws, { r: 'full' }); return; }
      ws.serializeAttachment({ ...me, role: 'child', id: m.id }); tell(ws, { r: 'in', teacher: !!teacher }); return;
    }
    const { teacher, kids } = this.members();
    if (me.role === 'child') { // to the teacher and nobody else
      if (now - (me.since ?? 0) > 1000) { me.since = now; me.count = 0; } me.count++; ws.serializeAttachment(me); if (text.length > MOST.child || me.count > 15 || m.r || !teacher) return; tell(teacher, { ...m, from: me.id }); return; }
    if (me.role !== 'teacher') return; ws.serializeAttachment(me);
    if (m.r === 'end') { await this.end(); return; } if (m.r === 'out') { const k = kids.find((x) => x.id === m.to); if (k) this.dismiss(k.ws, { r: 'out' }); return; } if (m.r) return;
    if (m.to) { const { to, ...rest } = m, k = kids.find((x) => x.id === to); if (k) tell(k.ws, rest); } else for (const k of kids) tell(k.ws, m);
  }
  async webSocketClose(ws) { await this.lost(ws); shut(ws); }
  async webSocketError(ws) { await this.lost(ws); }
}
