/* light build: runs first on every page (written inline by tools/light/build.mjs). Four small jobs. */
(function () {
  var T = __TABLE__, UP = __UP__, PACK = __PACK__, DIR = __DIR__, keys = Object.keys(T);
  try { performance.setResourceTimingBufferSize(1500); } catch (e) {}

  /* 1. Paths built at run time (`../art/dancer${i}.png`) -> the hashed file. Only the file name changes. */
  window.__A = function (p) {
    var s = String(p), q = s.search(/[?#]/), tail = q < 0 ? '' : s.slice(q);
    if (q >= 0) s = s.slice(0, q);
    var c = s.replace(/^[a-z]+:\/\/[^/]+\//, '').replace(/^(\.\.?\/)+/, '').replace(/^\//, '');
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      if (k === c || k.endsWith('/' + c) || c.endsWith('/' + k)) return s.slice(0, s.lastIndexOf('/') + 1) + T[k] + tail;
    }
    return p;
  };

  /* 2. This game's own slice of the kit, unless the page was opened from the learning path or with ?gates
        (those need words and fields a free-play pack leaves out, so they get the whole kit). */
  if (PACK && !/[?&](path|gates)(=|&|$)/.test(location.search)) {
    window.__PACK = 'content/' + PACK;
    var l = document.createElement('link');
    l.rel = 'preload'; l.as = 'fetch'; l.crossOrigin = 'anonymous'; l.href = UP + 'content/' + PACK;
    document.head.appendChild(l);
  }

  /* 3. Speech is Opus in WebM; the same clip is there as MP3 under the same name. Whether THIS browser's Web Audio
        decoder takes Opus is found by decoding a 0.1 s clip once (Safari's answer has changed by version and differs
        between <audio> and decodeAudioData, so asking canPlayType is not enough). Remembered in localStorage. */
  var KEY = 'light.opus.v1', known = null, QUIET = __QUIET__;
  /* A page that names MP3 itself (lessons: native <audio> controls, and a promise to store nothing) asks nothing. */
  if (QUIET) known = '0'; else try { known = localStorage.getItem(KEY); } catch (e) {}
  var opus = known !== null ? Promise.resolve(known === '1') : new Promise(function (done) {
    var finish = function (y) { try { localStorage.setItem(KEY, y ? '1' : '0'); } catch (e) {} done(y); };
    try {
      var C = window.OfflineAudioContext || window.webkitOfflineAudioContext, ctx = new C(1, 4800, 48000);
      var bin = atob('__PROBE__'), buf = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
      var p = ctx.decodeAudioData(buf.buffer, function (b) { finish(b.length > 0); }, function () { finish(false); });
      if (p && p.catch) p.catch(function () { finish(false); });
      setTimeout(function () { done(false); }, 1500); /* a decoder that never answers: MP3 this visit, ask again next time */
    } catch (e) { finish(false); }
  });
  var realFetch = window.fetch, CLIP = /\.[0-9a-f]{10}\.webm(?=$|[?#])/;
  window.fetch = function (u, o) {
    var s = typeof u === 'string' ? u : u instanceof URL ? u.href : null;
    if (s && CLIP.test(s)) return opus.then(function (y) { return realFetch.call(window, y ? s : s.replace(CLIP, function (m) { return m.slice(0, -4) + 'mp3'; }), o); });
    return realFetch.call(window, u, o);
  };

  /* 4. Offline. The worker is told which game this is a little after the first touch (so it does not compete with
        the first round for a slow connection), with the list of files the page has already fetched: those cost
        nothing to keep. With Data Saver on, or on 2G, it keeps only those. */
  window.__light = { opus: opus, offline: null, states: {} };
  if (!('serviceWorker' in navigator)) return;
  navigator.serviceWorker.addEventListener('message', function (e) {
    if (e.data && e.data.type === 'offline') { window.__light.offline = e.data; window.__light.states[e.data.state] = Date.now(); document.documentElement.setAttribute('data-offline', e.data.state); }
  });
  addEventListener('load', function () {
    navigator.serviceWorker.register(UP + 'sw.js').then(function () { return navigator.serviceWorker.ready; }).then(function (reg) {
      var sent = false;
      var send = window.__light.hold = function () {
        if (sent) return; sent = true;
        opus.then(function (y) {
          var c = navigator.connection || {};
          reg.active.postMessage({ type: 'game', dir: DIR, opus: y, lite: !!c.saveData || /(^|-)2g$/.test(c.effectiveType || ''),
            used: performance.getEntriesByType('resource').map(function (r) { return r.name; }) });
        });
      };
      /* only after a touch: a page left open and never touched downloads nothing */
      addEventListener('pointerdown', function () { setTimeout(send, 6000); }, { once: true, capture: true });
    }).catch(function () {});
  });
})();
