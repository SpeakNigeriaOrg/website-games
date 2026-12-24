// The two requests publish.mjs makes of the bucket (put a file, list what is there), signed as Amazon's S3 asks (Signature Version 4), which Cloudflare R2
// also speaks. Written out here so that publishing needs nothing installed. There is no delete, on purpose.
import { createHash, createHmac } from 'node:crypto';
const sha = (x) => createHash('sha256').update(x).digest('hex'), mac = (k, x) => createHmac('sha256', k).update(x).digest();
const esc = (s) => encodeURIComponent(s).replace(/[!'()*]/g, (c) => '%' + c.charCodeAt(0).toString(16).toUpperCase());

/** The headers to send. query: [[name, value]]; region 'auto' is R2's. Exported for its test (Amazon's own worked example). */
export function sign({ method, host, path, query = [], headers = {}, body = '', id, secret, region = 'auto', now = new Date() }) {
  const at = now.toISOString().replace(/[-:]|\.\d+/g, ''), day = at.slice(0, 8), hash = sha(body);
  const all = Object.fromEntries(Object.entries({ ...headers, host, 'x-amz-content-sha256': hash, 'x-amz-date': at }).map(([k, v]) => [k.toLowerCase(), String(v).trim()]).sort(([a], [b]) => (a < b ? -1 : 1)));
  const names = Object.keys(all).join(';'), q = query.map(([k, v]) => `${esc(k)}=${esc(v)}`).sort().join('&');
  const asked = [method, path.split('/').map(esc).join('/'), q, ...Object.entries(all).map(([k, v]) => `${k}:${v}`), '', names, hash].join('\n'), scope = `${day}/${region}/s3/aws4_request`;
  const key = ['aws4_request'].reduce(mac, mac(mac(mac('AWS4' + secret, day), region), 's3'));
  const { host: _, ...send } = all;
  return { url: `https://${host}${path.split('/').map(esc).join('/')}${q ? '?' + q : ''}`, headers: { ...send, authorization: `AWS4-HMAC-SHA256 Credential=${id}/${scope}, SignedHeaders=${names}, Signature=${mac(key, ['AWS4-HMAC-SHA256', at, scope, sha(asked)].join('\n')).toString('hex')}` } };
}

/** account, bucket, id, secret: from the environment (publish.mjs). */
export function bucketOf({ account, bucket, id, secret }) {
  const host = `${account}.r2.cloudflarestorage.com`;
  const ask = async (method, key, { query, headers, body } = {}) => {
    for (let go = 1; ; go++) {
      const s = sign({ method, host, path: `/${bucket}${key ? '/' + key : ''}`, query, headers, body, id, secret });
      let r; try { r = await fetch(s.url, { method, headers: s.headers, body }); } catch (e) { if (go === 4) throw new Error(`${method} ${key}: ${e.cause?.code ?? e.message}`); }
      if (r?.ok) return r; if (r && r.status < 500 && r.status !== 429) throw new Error(`${method} ${key ?? bucket}: ${r.status} ${(await r.text()).match(/<Message>(.*?)<\/Message>/)?.[1] ?? ''}`);
      if (go === 4) throw new Error(`${method} ${key}: ${r?.status}`); await new Promise((done) => setTimeout(done, 500 * 2 ** go));
    }
  };
  const plain = (s) => s.replace(/&(amp|lt|gt|quot|#39);/g, (_, n) => ({ amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'" })[n]);
  return {
    /** Every key under a prefix -> its size. */
    async list(prefix) {
      const out = new Map(); let next;
      do { const x = await (await ask('GET', '', { query: [['list-type', '2'], ['prefix', prefix], ...(next ? [['continuation-token', next]] : [])] })).text();
        for (const [, c] of x.matchAll(/<Contents>(.*?)<\/Contents>/gs)) out.set(plain(c.match(/<Key>(.*?)<\/Key>/s)[1]), +c.match(/<Size>(\d+)/)[1]);
        next = /<IsTruncated>true/.test(x) ? plain(x.match(/<NextContinuationToken>(.*?)</)[1]) : null; } while (next);
      return out;
    },
    /** Sends one file and checks that what arrived is what was sent (R2 answers with its MD5). */
    async put(key, body, headers) {
      const r = await ask('PUT', key, { headers, body }), got = (r.headers.get('etag') ?? '').replace(/"/g, ''), want = createHash('md5').update(body).digest('hex');
      if (got !== want) throw new Error(`${key}: the bucket holds something else than what was sent (${got})`);
    },
  };
}
