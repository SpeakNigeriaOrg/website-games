// Where the class relay is. Online it is the one on Cloudflare (class-relay/README.md); anywhere else, the one on the machine the page came from: node tools/class/relay.mjs
const ONLINE = 'wss://speaknigeria-class-relay.morning-shadow-71a0.workers.dev';
export const RELAY = location.hostname === 'games.speaknigeria.org' ? ONLINE : `ws://${location.hostname}:8123`;

/** On this machine only, ?relay=ws://localhost:9000 tries another one (the checks do), and the link for the children carries it along. */
const tried = ['localhost', '127.0.0.1'].includes(location.hostname) ? new URLSearchParams(location.search).get('relay') : null;
export const relay = tried || RELAY;
export const linkFor = (code) => `${location.origin}${location.pathname}?c=${code}${tried ? '&relay=' + encodeURIComponent(tried) : ''}`;
