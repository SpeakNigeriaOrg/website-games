// Where the class relay is: the one line to change when the class goes on the internet (class-relay/README.md), e.g. 'wss://speaknigeria-class-relay.<account>.workers.dev'.
export const RELAY = `ws://${location.hostname}:8123`; // the relay on this machine: node tools/class/relay.mjs

/** On this machine only, ?relay=ws://localhost:9000 tries another one (the checks do), and the link for the children carries it along. */
const tried = ['localhost', '127.0.0.1'].includes(location.hostname) ? new URLSearchParams(location.search).get('relay') : null;
export const relay = tried || RELAY;
export const linkFor = (code) => `${location.origin}${location.pathname}?c=${code}${tried ? '&relay=' + encodeURIComponent(tried) : ''}`;
