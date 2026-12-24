// node shot.mjs <page> <w> <h> <out.png> [dpr] [x,y,w,h crop] — exact viewport through DevTools protocol
import {spawn} from 'node:child_process'; import {writeFileSync,mkdtempSync,readFileSync} from 'node:fs'; import {tmpdir} from 'node:os'; import {join} from 'node:path';
const [page,w,h,out,dpr='2',crop]=process.argv.slice(2), dir=mkdtempSync(join(tmpdir(),'t3-'));
const ch=spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',['--headless=new','--disable-gpu','--hide-scrollbars','--remote-debugging-port=0',`--user-data-dir=${dir}`,'about:blank'],{stdio:'ignore'});
let t; for(let i=0;i<60&&!t;i++){ await new Promise(r=>setTimeout(r,150)); try{ const port=readFileSync(join(dir,'DevToolsActivePort'),'utf8').split('\n')[0]; t=(await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(x=>x.type==='page'); }catch{} }
const ws=new WebSocket(t.webSocketDebuggerUrl); await new Promise(r=>ws.onopen=r); let id=0; const wait={};
ws.onmessage=e=>{ const m=JSON.parse(e.data); if(m.id) wait[m.id]?.(m.result||m.error); else if(m.method==='Runtime.exceptionThrown') console.log('ERR',m.params.exceptionDetails.exception?.description); else if(m.method==='Runtime.consoleAPICalled') console.log(...m.params.args.map(a=>a.value)); };
const send=(method,params={})=>new Promise(r=>{ wait[++id]=r; ws.send(JSON.stringify({id,method,params})); });
await send('Runtime.enable'); await send('Page.enable'); await send('Network.enable'); await send('Network.setCacheDisabled',{cacheDisabled:true});
await send('Emulation.setDeviceMetricsOverride',{width:+w,height:+h,deviceScaleFactor:+dpr,mobile:true});
await send('Page.navigate',{url:`http://localhost:8000/artlab/t3-cutpaper/${page}`}); await new Promise(r=>setTimeout(r,2200));
const o={format:'png'}; if(crop){ const [x,y,W,H]=crop.split(',').map(Number); o.clip={x,y,width:W,height:H,scale:1}; o.captureBeyondViewport=true; }
writeFileSync(out,Buffer.from((await send('Page.captureScreenshot',o)).data,'base64')); ws.close(); ch.kill();
