// What kind of phone or computer is this, and what helps when its camera or microphone does not work. Used before class (ready.js) and in class (nomic.js).
const ua = navigator.userAgent;
export const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1), android = /Android/.test(ua);
/** a page opened inside another app (WhatsApp, Facebook, Instagram …) often may not use the camera at all */
export const inApp = /FBAN|FBAV|Instagram|WhatsApp|Line\/|MicroMessenger|; wv\)/.test(ua);
export const browser = /Edg/.test(ua) ? 'Edge' : /SamsungBrowser/.test(ua) ? 'Samsung Internet' : /CriOS|Chrome/.test(ua) ? 'Chrome' : /FxiOS|Firefox/.test(ua) ? 'Firefox' : /Safari/.test(ua) ? 'Safari' : 'another browser';
/** the way to the switches of this page. what: 'Camera and Microphone' or 'Microphone' */
export const settings = (what) => ios ? [browser === 'Safari' ? `Touch the small button at the left end of the address bar, then “Website Settings”. Set ${what} to “Allow”.` : `Open the phone’s Settings, find ${browser}, and turn on ${what}.`]
  : android ? [`Touch the small sign at the left of the web address, then “Permissions”. Turn on ${what}.`, `If ${what === 'Microphone' ? 'it is' : 'they are'} not there, open the phone’s Settings, then Apps, ${browser}, Permissions.`]
  : [`Click the small sign at the left of the web address. Set ${what} to “Allow”.`];
export const permission = async (name) => { try { return (await navigator.permissions.query({ name })).state; } catch { return 'not told'; } };
