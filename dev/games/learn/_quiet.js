// The answer pages load no analytics. engine/engine.js imports ./analytics.js, which on the deployed host adds the
// consent and tracking scripts; each page's import map points that import here instead, so the engine runs untouched
// and nothing is loaded or sent. (A browser without import maps would load the real module: see plan/prototypes/answer-pages.md.)
// Any call the engine makes, including ones added to it later, does nothing here.
export const analytics = new Proxy({ init: () => Promise.resolve(false) }, { get: (t, k) => t[k] ?? (typeof k === 'string' && k !== 'then' ? () => {} : undefined) });
