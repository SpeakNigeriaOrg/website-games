// ink.js: a pen, a hatching hand and a badly registered press. Canvas 2D, no images.
'use strict';
const PAPER='#efe5cd', INK='#1b1715';
const C={rust:'#ad4a2c',earth:'#d9955f',yellow:'#e2b038',green:'#2f6646',blue:'#3f7fa3',pink:'#dfa294'};
const SKIN=['#6f452b','#8b5b38','#623b27','#9c6a42','#7a4c33'];
// every ink is its own plate, and every plate landed somewhere slightly different
const REG={}; REG[C.rust]=[2.1,-1.4]; REG[C.earth]=[-1.6,1.5]; REG[C.yellow]=[-2.2,-1.4]; REG[C.green]=[1.9,1.6];
REG[C.blue]=[2.5,.9]; REG[C.pink]=[-1.9,1.8]; SKIN.forEach(s=>REG[s]=[1.0,.8]);
let ctx, K=1;                                    // K: design px to device px
let seed=7; const reseed=n=>{seed=n>>>0};
const rnd=()=>{seed=(seed+0x6D2B79F5)>>>0;let t=seed;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296};
const rr=(a,b)=>a+(b-a)*rnd(), pick=a=>a[Math.floor(rnd()*a.length)];
// ---- transform stack: x,y,s,flip,rot or a free mapping function
let T={f:(x,y)=>[x,y],s:1,w:1}; const TS=[];
function push(x,y,s,o={}){ const p=T,fx=o.flip?-1:1,c=Math.cos(o.rot||0),n=Math.sin(o.rot||0);
  TS.push(p); T={s:p.s*s,w:o.w||p.w,f:(a,b)=>{a*=fx*s;b*=s;return p.f(x+a*c-b*n,y+a*n+b*c)}}; }
function pushMap(f,s,w){TS.push(T);T={f,s,w:w||T.w}}
function pop(){T=TS.pop()}
// ---- points. "x,y x,y! x,y"  (! marks a corner)
const cache={};
function P(p){ if(typeof p!=='string')return p; return cache[p]||(cache[p]=p.trim().split(/\s+/).map(t=>{const c=t.endsWith('!');const[a,b]=t.replace('!','').split(',').map(Number);return[a,b,c?1:0]})); }
function curve(p,closed){ // screen polyline; also the indexes where corners fall
  const q=P(p).map(a=>{const[x,y]=T.f(a[0],a[1]);return[x,y,a[2]||0]}),n=q.length,out=[],cor=[];
  const m=closed?n:n-1;
  for(let i=0;i<m;i++){ const a=q[i],b=q[(i+1)%n],z=closed?q[(i-1+n)%n]:q[i-1],e=closed?q[(i+2)%n]:q[i+2];
    const L=Math.hypot(b[0]-a[0],b[1]-a[1])||.001; if(a[2]||(!closed&&!i))cor.push(out.length);
    const tan=(u,v,k)=>{const d=Math.hypot(v[0]-u[0],v[1]-u[1])||1;return[(v[0]-u[0])/d*L*k,(v[1]-u[1])/d*L*k]};
    const ta=(a[2]||!z)?null:tan(z,b,.95), tb=(b[2]||!e)?null:tan(a,e,.95);
    const A=ta||(tb?[1.5*(b[0]-a[0])-.5*tb[0],1.5*(b[1]-a[1])-.5*tb[1]]:[b[0]-a[0],b[1]-a[1]]);
    const B=tb||(ta?[1.5*(b[0]-a[0])-.5*ta[0],1.5*(b[1]-a[1])-.5*ta[1]]:[b[0]-a[0],b[1]-a[1]]);
    const st=(ta||tb)?Math.max(3,Math.ceil(L/4)):Math.max(1,Math.ceil(L/14));
    for(let j=0;j<st;j++){const t=j/st,t2=t*t,t3=t2*t,h1=2*t3-3*t2+1,h2=t3-2*t2+t,h3=-2*t3+3*t2,h4=t3-t2;
      out.push([h1*a[0]+h2*A[0]+h3*b[0]+h4*B[0],h1*a[1]+h2*A[1]+h3*b[1]+h4*B[1]]);} }
  if(!closed)out.push([q[n-1][0],q[n-1][1]]);
  out.cor=cor; return out; }
const trace=(d,dx=0,dy=0)=>{ctx.beginPath();d.forEach((p,i)=>i?ctx.lineTo(p[0]+dx,p[1]+dy):ctx.moveTo(p[0]+dx,p[1]+dy));ctx.closePath()};
const nz=(()=>{const g=[];for(let i=0;i<512;i++)g.push(Math.abs(Math.sin(i*127.1+3.7)*43758.5453)%1*2-1);return t=>{const i=Math.floor(t),f=t-i,u=f*f*(3-2*f);return g[i&511]*(1-u)+g[(i+1)&511]*u}})();
const lw=()=>T.w*Math.min(1.35,Math.max(.42,Math.pow(T.s*1.25,.45)));
// ---- one pen stroke along a dense polyline: pressure, tremor, taper, a dry skip now and then
function pen(d,w,o={}){ if(d.length<2)return; const pts=[];let L=0;
  for(let i=0;i<d.length;i++){ if(i){const a=d[i-1],b=d[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(l/2.6));for(let j=1;j<=n;j++)pts.push([a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n,L+l*j/n]);L+=l}else pts.push([d[0][0],d[0][1],0]); }
  if(L<.8)return; const s=rnd()*400,am=(o.wob??.55)*Math.min(1,L/30),tp=o.taper??.3,tl=Math.min(L*.45,o.tl||16),N=pts.length;
  let gap=(o.gap??.35)&&L>46&&rnd()<(o.gap??.35)?rr(.2,.8)*L:-99, gl=rr(1.5,5);
  let A=[],B=[]; const flush=()=>{ if(A.length>1){ctx.beginPath();A.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));for(let i=B.length-1;i>=0;i--)ctx.lineTo(B[i][0],B[i][1]);ctx.closePath();ctx.fill()}A=[];B=[]};
  ctx.fillStyle=o.col||INK;
  for(let i=0;i<N;i++){ const p=pts[i],a=pts[Math.max(0,i-1)],b=pts[Math.min(N-1,i+1)];let tx=b[0]-a[0],ty=b[1]-a[1];const m=Math.hypot(tx,ty)||1;tx/=m;ty/=m;
    if(Math.abs(p[2]-gap)<gl){flush();continue}
    const u=p[2], off=am*(nz(s+u/34)*1.1+nz(s+90+u/9)*.38);
    let pr=1+nz(s+200+u/26)*.42+nz(s+300+u/5)*.13;
    if(o.side){ pr*=1+(o.side*(-ty*.45+tx*.85))*.42 }             // heavier under and to the right
    const e=Math.min(u,L-u); if(e<tl)pr*=tp+(1-tp)*(e/tl);
    const h=Math.max(.16,w*pr/2),x=p[0]-ty*off,y=p[1]+tx*off;
    A.push([x-ty*h,y+tx*h]);B.push([x+ty*h,y-tx*h]); }
  flush(); }
let FACE=0; const far=()=>FACE&&T.s<.3;             // a small face gets fewer, lighter marks
function ink(p,w=1.6,o={}){ if(far()){if(w<1)return;w*=.68} const d=curve(p,o.closed); w*=lw(); if(o.closed){outline(d,w,o)}else pen(d,w,o); }
function area2(d){let a=0;for(let i=0;i<d.length;i++){const p=d[i],q=d[(i+1)%d.length];a+=p[0]*q[1]-q[0]*p[1]}return a}
function outline(d,w,o={}){ // drawn as several strokes, lifted at the corners
  const n=d.length,side=area2(d)>0?-1:1,c=d.cor.length?d.cor:[Math.floor(rnd()*n)];
  for(let i=0;i<c.length;i++){let a=c[i],b=c.length>1?c[(i+1)%c.length]:a+n; if(b<=a)b+=n; const s=[];for(let j=a;j<=b;j++)s.push(d[j%n]);
    if(c.length===1)for(let j=1;j<3;j++)s.push(d[(b+j)%n]);
    else if(s.length>1){const e=s[s.length-1],f=s[s.length-2],m=Math.hypot(e[0]-f[0],e[1]-f[1])||1,k=rr(-.6,1.6);s.push([e[0]+(e[0]-f[0])/m*k,e[1]+(e[1]-f[1])/m*k])}
    pen(s,w,{side,taper:.45,tl:12,...o});
    if(s.length>7&&rnd()<(o.again??.5)){const k=Math.floor(rnd()*s.length*.5),e=k+Math.floor(s.length*rr(.3,.6)),dx=rr(-1.5,1.5),dy=rr(-1.3,1.3);pen(s.slice(k,e).map(q=>[q[0]+dx,q[1]+dy]),w*.42,{taper:.2,gap:.4,wob:.8})} } }
// ---- a flat of colour: knocked out of the paper, printed off-register, with pinholes where the ink did not take
function plate(d,col,o={}){ if(!col)return; ctx.fillStyle=o.under||PAPER; trace(d);ctx.fill(); if(col===PAPER)return;
  const r=REG[col]||[0,0],k=(o.reg??1)*Math.min(1,.45+T.s); ctx.fillStyle=col; trace(d,r[0]*k,r[1]*k);ctx.fill();
  if(o.flat)return; let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const p of d){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])}
  const n=Math.min(700,Math.abs(area2(d))/2/(o.dry||190)); if(n<1)return; ctx.save();trace(d,r[0]*k,r[1]*k);ctx.clip();ctx.fillStyle=PAPER;
  for(let i=0;i<n;i++){const x=rr(x0,x1),y=rr(y0,y1),q=rr(.25,.75);ctx.beginPath();ctx.moveTo(x-q,y);ctx.lineTo(x+rr(-.3,.6),y-q);ctx.lineTo(x+q*rr(.8,2.2),y+rr(-.3,.4));ctx.lineTo(x,y+q);ctx.fill()} ctx.restore(); }
function shape(p,col,w=1.6,o={}){ if(far())w*=.72; const d=curve(p,true); plate(d,col,o); if(o.in){ctx.save();trace(d);ctx.clip();o.in();ctx.restore()} if(w)outline(d,w*lw(),o); return d; }
function clip(p,fn){const d=curve(p,true);ctx.save();trace(d);ctx.clip();fn();ctx.restore()}
// solid black, brushed: edge is a little ragged and a few dry streaks stay open
function black(p,o={}){ const d=curve(p,true); ctx.fillStyle=INK;trace(d);ctx.fill(); if(!o.clean)outline(d,1.5*lw(),{gap:0,wob:.9}); }
// ---- hatching: every mark is a separate stroke with its own start, stop and lean
function hatch(p,ang,gap,o={}){ if(far())return; const d=curve(p,true),k=o.abs?1:1,a=ang*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
  gap=Math.max(1.5,gap*(o.abs?1:Math.pow(T.s*1.25,.5)));
  const r=d.map(q=>[q[0]*c+q[1]*s,-q[0]*s+q[1]*c]);let y0=1e9,y1=-1e9;r.forEach(q=>{y0=Math.min(y0,q[1]);y1=Math.max(y1,q[1])});
  const w=(o.w||.8)*lw(),tr=o.trim??.16,sk=o.skip??.05;
  for(let y=y0+gap*rnd();y<y1;y+=gap*rr(.72,1.3)){ const X=[];for(let i=0;i<r.length;i++){const u=r[i],v=r[(i+1)%r.length];if((u[1]<=y)!==(v[1]<=y))X.push(u[0]+(y-u[1])/(v[1]-u[1])*(v[0]-u[0]))}
    X.sort((m,n)=>m-n); for(let i=0;i+1<X.length;i+=2){ let a0=X[i],b0=X[i+1],L=b0-a0; if(L<1.5||rnd()<sk)continue; a0+=L*tr*rnd()*(o.t0??1);b0-=L*tr*rnd()*(o.t1??1.6);
      const segs=o.break&&L>o.break?Math.ceil(L/o.break):1; for(let g=0;g<segs;g++){let u=a0+(b0-a0)*g/segs,v=a0+(b0-a0)*(g+1)/segs;if(segs>1){u+=rr(0,3);v-=rr(0,5)} if(v-u<1)continue;
        const j=rr(-.5,.5)*gap*.45,j2=rr(-.5,.5)*gap*.45,mid=rr(-.5,.5)*Math.min(1.6,L*.03)+(o.bow||0)*L;
        const W=(x,yy)=>[x*c-yy*s,x*s+yy*c]; pen([W(u,y+j),W((u+v)/2,y+(j+j2)/2+mid),W(v,y+j2)],w*rr(.75,1.25),{taper:.25,wob:.3,gap:0,tl:9,col:o.col}); } } } }
// a limb: centre line with widths, sides inked, ends left open
function limb(pts,ws,col,o={}){ const q=P(pts),n=q.length,l=[],r=[]; for(let i=0;i<n;i++){const a=q[Math.max(0,i-1)],b=q[Math.min(n-1,i+1)];let x=b[0]-a[0],y=b[1]-a[1];const m=Math.hypot(x,y)||1;x/=m;y/=m;const h=ws[Math.min(i,ws.length-1)]/2;l.push([q[i][0]-y*h,q[i][1]+x*h,0]);r.push([q[i][0]+y*h,q[i][1]-x*h,0])}
  const loop=[...l,...r.slice().reverse()]; loop[0][2]=loop[n-1][2]=loop[n][2]=loop[2*n-1][2]=1; const d=curve(loop,true); plate(d,col,o);
  if(o.in){ctx.save();trace(d);ctx.clip();o.in();ctx.restore()}
  const wd=(o.w||1.5)*lw(); pen(curve(l),wd,{taper:.6,gap:.2});pen(curve(r),wd*.85,{taper:.6,gap:.3}); return loop; }
const oval=(x,y,a,b,r=0,j=.05)=>{const o=[],c=Math.cos(r),s=Math.sin(r);for(let i=0;i<8;i++){const t=i/8*6.283,q=1+rr(-j,j),u=Math.cos(t)*a*q,v=Math.sin(t)*b*q;o.push([x+u*c-v*s,y+u*s+v*c,0])}return o};
function dot(x,y,r,col=INK){const[a,b]=T.f(x,y),q=Math.max(.35,r*T.s);ctx.fillStyle=col;ctx.beginPath();for(let i=0;i<7;i++){const t=i/7*6.283,k=q*rr(.8,1.15);ctx.lineTo(a+Math.cos(t)*k,b+Math.sin(t)*k)}ctx.fill()}
// foliage: flat green, then loops of scribble the way a cartoonist fills a bush
function foliage(p,o={}){ const d=curve(p,true); plate(d,o.col||C.green,{dry:120,under:PAPER}); let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const q of d){x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);y0=Math.min(y0,q[1]);y1=Math.max(y1,q[1])}
  const z=(o.z||6),n=Math.abs(area2(d))/2/(z*z)*(o.den||.85); ctx.save();trace(d);ctx.clip();
  for(let i=0;i<n;i++){let x=rr(x0,x1),y=rr(y0,y1);const low=(y-y0)/(y1-y0)+(x-x0)/(x1-x0)*.5,m=low>rr(.35,1.5)?2:1;for(let k=0;k<m;k++){const s=[[x,y]],a0=rr(3,3.8),dir=rnd()<.5?1:-1;for(let j=1;j<6;j++){const a=a0+dir*j*.75;x+=Math.cos(a)*z*.36;y+=Math.sin(a)*z*.36;s.push([x,y])}pen(s,(o.w||.85)*rr(.7,1.5)*Math.min(1.1,T.w),{taper:.4,gap:0,wob:.2})}}
  ctx.restore(); // scalloped edge
  let L=0,s=[];for(let i=0;i<=d.length;i++){const a=d[i%d.length],b=d[(i+1)%d.length];L+=Math.hypot(b[0]-a[0],b[1]-a[1]);s.push([a[0]+rr(-1,1)*z*.22,a[1]+rr(-1,1)*z*.22]);if(L>z*rr(.7,1.7)){const f=s[0],e=s[s.length-1],mx=(f[0]+e[0])/2,my=(f[1]+e[1])/2,nx=(e[1]-f[1]),ny=-(e[0]-f[0]),sg=area2(d)>0?1:-1;if(rnd()>.12){const arc=[],bu=rr(.3,.6)*sg;for(let k=0;k<=8;k++){const t=k/8,h=4*t*(1-t);arc.push([f[0]+(e[0]-f[0])*t+nx*bu*h,f[1]+(e[1]-f[1])*t+ny*bu*h])}pen(arc,1.1*(o.w||1)*rr(.7,1.4),{taper:.4,gap:0,wob:.3})}L=0;s=[e]}} }
const wire=(x0,y0,x1,y1,sag,w=.8)=>{const d=[];for(let i=0;i<=24;i++){const t=i/24;d.push([x0+(x1-x0)*t,y0+(y1-y0)*t+sag*4*t*(1-t)])}pen(d,w,{taper:.8,gap:.5,wob:.35})};
// ---- sign-writer's capitals: flat brush strokes, thick down, thinner across, small spurs
const G={O:['1,18 8,3 24,3 31,18 24,45 8,45@'],N:['4,46! 4,2!','4,2! 27,46!t','27,46! 27,2!'],J:['19,2! 19,33 13,45 2,40'],E:['4,46! 4,2!','4,3! 24,3!t','4,24! 19,24!t','4,45! 25,45!t'],U:['4,2! 4,30 8,43 15,46 23,43 27,30 27,2!'],I:['5,2! 5,46!'],L:['5,2! 5,46!','5,45! 24,45!t'],A:['14,2! 1,46!t','14,2! 28,46!','6,31! 23,31!t'],S:['25,8 14,1 3,11 14,23 25,35 14,47 1,39'],K:['4,2! 4,46!','24,2! 5,26!t','9,22! 26,46!'],B:['4,2! 4,46!','4,3! 21,5 21,20 5,23!t','5,23! 25,26 25,43 4,45!t']};
const GW={O:32,N:31,U:31,J:23,E:27,I:10,L:26,A:29,S:27,K:27,B:27,' ':14};
function letters(txt,x,y,s,col,o={}){ let i=0;txt.forEach(t=>{ const g=t[0],sq=1-(o.squeeze||0)*i/txt.length; if(G[g]){ G[g].forEach(q=>{const loop=q.endsWith('@'),th=q.endsWith('t');const p=P(q.replace(/[@t]$/,'')).map(a=>[x+a[0]*s*sq,y+a[1]*s,a[2]]);const wd=(o.wt||8)*s*(th?.62:1)*T.s;
      pen(curve(p,loop).concat(loop?[curve(p,true)[0]]:[]),wd,{taper:.92,gap:0,wob:.35,tl:4,col})});
    if(t.includes('.'))dot(x+GW[g]*s*sq/2,y+57*s,6.4*s,col); const m=x+GW[g]*s*sq/2;
    if(t.includes('`'))pen(curve([[m-8*s,y-15*s,1],[m+4*s,y-6*s,1]]),5.5*s*T.s,{taper:.8,gap:0,col}); if(t.includes("'"))pen(curve([[m+8*s,y-15*s,1],[m-4*s,y-6*s,1]]),5.5*s*T.s,{taper:.8,gap:0,col}); }
    x+=(GW[g]+(o.sp||9))*s*sq; i++; }); return x; }
