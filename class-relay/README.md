# The class relay on Cloudflare

Class mode (`dev/games/class/`) needs one small thing on the internet: something that passes messages between a teacher's page and up to six children's pages. This is it. It knows nothing about rooms, words or children. **It was put online on 28 December 2026**, at the address in `dev/games/class/config.js`. On this machine `node tools/class/relay.mjs` does the same job.

## To put it on the internet

You need the Cloudflare account the games site is on. No card and no paid plan.

1. In `wrangler.toml`, check that `ALLOWED_ORIGINS` has the address the class page will be opened from.
2. `cd class-relay`, then `npx wrangler login` (a browser window asks you to allow it), then `npx wrangler deploy`. It prints an address like `https://speaknigeria-class-relay.<account>.workers.dev`.
3. In `dev/games/class/config.js`, `ONLINE` is that address with `wss://` in place of `https://`. It changes only if the account or the name does.
4. Put the class page on the site with the other trial games (`node tools/assemble_site.mjs --tests`, commit `public/`).

**The password:** pages under `/tests/` ask for the trial password (`functions/tests/_middleware.js`), but a class link (`/tests/class/?c=CODE`) opens without it. The teacher who starts a class still needs the password.

To take it away again: `npx wrangler delete`.

## What it costs

Nothing, on the free plan. The free plan includes this kind of Durable Object (SQLite-backed) and, each day (Cloudflare's pricing page, read 25 December 2026):

| | Free each day | One class of an hour, about |
|---|---|---|
| Requests (20 incoming messages count as one) | 100,000 | 1,000 at most |
| Time awake | 13,000 GB-seconds | 460 |
| Rows written | 100,000 | 40 |

Time awake is the limit that would come first: about 28 class-hours a day. The class figures are my arithmetic, not a measurement: an object of 128 MB that never gets to sleep, and seven pages sending all they reasonably can. Past a limit, classes fail until midnight UTC; nothing is charged.

## To try it on this machine

`cd class-relay && npx wrangler dev`, then `node tools/class/check.mjs --relay=ws://localhost:8787` from the top of the repo.
