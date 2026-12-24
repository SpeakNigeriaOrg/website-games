// node shot.mjs <out.png> <page> <w> <h> [scale] [clip x,y,w,h]   exact viewport through the DevTools protocol
import {spawn} from 'node:child_process';import {writeFileSync,mkdtempSync,rmSync} from 'node:fs';import {tmpdir} from 'node:os';import {join} from 'node:path';
const [,,out,page,w,h,sc='1',clip]=process.argv,dir=mkdtempSync(join(tmpdir(),'ink')),here=new URL('.',import.meta.url).pathname;
const c=spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',['--headless=new','--disable-gpu','--hide-scrollbars','--remote-debugging-port=0','--user-data-dir='+dir,'about:blank']);
const base=await new Promise(r=>{let b='';c.stderr.on('data',d=>{b+=d;const m=b.match(/ws:\/\/([^/]+)\//);if(m)r('http://'+m[1])})});
const t=(await(await fetch(base+'/json')).json()).find(x=>x.type==='page'),ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
let id=0;const wait={};ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id)wait[m.id]?.(m.result);if(m.method==='Runtime.exceptionThrown')console.log('ERR',m.params.exceptionDetails.exception?.description);if(m.method==='Runtime.consoleAPICalled')console.log(...m.params.args.map(a=>a.value))};
const send=(method,params={})=>new Promise(r=>{wait[++id]=r;ws.send(JSON.stringify({id,method,params}))});
await send('Runtime.enable');await send('Page.enable');await send('Network.enable');await send('Network.setCacheDisabled',{cacheDisabled:true});await send('Emulation.setDeviceMetricsOverride',{width:+w,height:+h,deviceScaleFactor:+sc,mobile:false});
await send('Page.navigate',{url:'http://localhost:8000/artlab/t1-ink/'+page});await new Promise(r=>setTimeout(r,2500));
const p={format:'png'};if(clip){const[x,y,cw,ch]=clip.split(',').map(Number);p.clip={x,y,width:cw,height:ch,scale:1}}
const s=await send('Page.captureScreenshot',p);writeFileSync(join(here,'shots',out),Buffer.from(s.data,'base64'));ws.close();c.on('exit',()=>{try{rmSync(dir,{recursive:true,force:true})}catch{}process.exit()});c.kill();
