// node tools/kit/publish.test.mjs      no network, no keys
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { sign } from './r2.mjs';
import { heldBack, isMedia, packed, rewrite, headersFor, GAMES } from './media_lib.mjs';
import { media, shortName } from '../../dev/games/engine/media.js';

// Amazon's worked example "GET Object" (docs: Signature Calculations for the Authorization Header), with their example keys
const s = sign({ method: 'GET', host: 'examplebucket.s3.amazonaws.com', path: '/test.txt', headers: { Range: 'bytes=0-9' }, id: 'AKIAIOSFODNN7EXAMPLE', secret: 'wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY', region: 'us-east-1', now: new Date('2013-05-24T00:00:00Z') });
assert.match(s.headers.authorization, /SignedHeaders=host;range;x-amz-content-sha256;x-amz-date, Signature=f0e8bdb87c964420e857bd35b5d6ed310bd44f0170aba48dd91039c6036bdb41$/);
const l = sign({ method: 'GET', host: 'examplebucket.s3.amazonaws.com', path: '/', query: [['prefix', 'J'], ['max-keys', '2']], id: 'AKIAIOSFODNN7EXAMPLE', secret: 'wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY', region: 'us-east-1', now: new Date('2013-05-24T00:00:00Z') });
assert.match(l.headers.authorization, /Signature=34b48302e7b5fa45bde8084f4b7868a86f0a534bc59db6670ed5711ef69dc6f7$/);

assert.equal(media('../art/goat.png'), '../art/goat.png', 'with no bucket nothing changes');
assert.equal(shortName('ex-39a8fa75-b221-4f95-ab97-700fa15298c0.mp3'), 'ex-39a8fa75'); assert.equal(shortName('goat.png'), 'goat.png');
assert.deepEqual(packed({ 'content/audio/39a8fa75-b221-4f95-ab97-700fa15298c0.mp3': 'aaaaaaaa', 'art/goat.png': 'bbbbbbbb' }), { 'art/': { 'goat.png': 'bbbbbbbb' }, 'content/audio/': { '39a8fa75': 'aaaaaaaa' } });
assert.ok(isMedia('a/b.mp3') && !isMedia('a/b.woff2') && !isMedia('a/b.svg') && !isMedia('content/content.json'));
assert.match(headersFor('suite/aaaaaaaa/art/goat.png')['cache-control'], /immutable/); assert.equal(headersFor('suite/maps/latest.json')['cache-control'], 'no-cache');

const B = 'https://gamemedia.speaknigeria.org/suite', map = { 'art/goat.png': 'bbbbbbbb', 'content/audio/a.mp3': 'aaaaaaaa' }, find = (f) => (map[f] ? `${B}/${map[f]}/${f}` : null), R = (t, at) => rewrite(t, at, find, { bucket: B });
const page = `<img src="../art/goat.png"><a data-seq="../content/audio/a.mp3|../content/audio/b.mp3"><meta content="https://games.speaknigeria.org/art/goat.png"><i style="background:url(../art/goat.png)">`;
const out = R(page, 'river/index.html'); assert.equal(out.split(`${B}/bbbbbbbb/art/goat.png`).length, 4); assert.ok(out.includes(`${B}/aaaaaaaa/content/audio/a.mp3|../content/audio/b.mp3`), 'what is not published keeps its address');
assert.equal(R(out, 'river/index.html'), out, 'twice is the same as once');
const json = '{"audioUrl":"/content/audio/a.mp3"}', on = R(json, 'phonics/vocab.json'); assert.ok(on.includes('/aaaaaaaa/')); assert.equal(rewrite(on, 'phonics/vocab.json', () => null, { bucket: B }), json, 'switching off puts it back');

const held = heldBack(), kit = JSON.parse(fs.readFileSync(path.join(GAMES, 'content/content.json'), 'utf8')).words, out27 = kit.filter((w) => w.audio && w.inclusion?.path === 'excluded');
for (const w of out27) assert.ok(held[`content/${w.audio}`], `${w.id} must not be published`); for (const w of kit.filter((x) => x.audio && x.inclusion?.path !== 'excluded')) assert.ok(!held[`content/${w.audio}`], w.id);
console.log(`publish: signatures match Amazon's examples; ${out27.length} takes the kit rules out are held back, ${Object.keys(held).length} recordings in all; all checks passed`);
