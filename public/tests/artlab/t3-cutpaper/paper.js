// Scissors, paper, paste. Every shape in the picture is one piece laid on the ones before it.
// A piece = polygon cut in short snips + one flat sheet (paper or cloth) + grain + a hard offset shadow.
const INK = '#241c1a';
// The eight sheets on the table. Hot, unmatched, straight off the shelf: chrome yellow, vermilion, cobalt.
// Skin has its own sheets (people.js).
const C = { cream:'#f3e9cf', yellow:'#f0b418', rust:'#bb3a20', earth:'#d2804f', green:'#0e5a40', blue:'#2149a3', stone:'#9c978b', black:'#292220' };

let ctx, DPR = 1, M = [1,0,0,1,0,0], BASE = 1;
function rng(seed){ let a = seed>>>0; return () => { a|=0; a=a+0x6D2B79F5|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
function hash(s){ let h=2166136261; for(let i=0;i<s.length;i++){ h^=s.charCodeAt(i); h=Math.imul(h,16777619);} return h>>>0; }

// ---- placing: x, y, scale, turn (degrees), flip
function at(x,y,s,r,fn,flip){
  if (typeof r==='function'){ flip=fn; fn=r; r=0; }
  const o=M, a=r*Math.PI/180, c=Math.cos(a)*s, n=Math.sin(a)*s, f=flip?-1:1;
  M=[o[0]*c*f+o[2]*n*f, o[1]*c*f+o[3]*n*f, -o[0]*n+o[2]*c, -o[1]*n+o[3]*c, o[0]*x+o[2]*y+o[4], o[1]*x+o[3]*y+o[5]];
  fn(); M=o;
}
const tx=(x,y)=>[M[0]*x+M[2]*y+M[4], M[1]*x+M[3]*y+M[5]];
const scaleNow=()=>Math.hypot(M[0],M[1]);

// ---- path string -> snipped polygons on the page
function snip(d, jag=1){
  const r=rng(hash(d)), t=d.match(/[MLCQZ]|-?[\d.]+/g), out=[]; let i=0,cur=null,cx=0,cy=0,cmd='';
  const n=()=>parseFloat(t[i++]);
  const push=(x,y,j)=>cur.push([x+(r()-.5)*j, y+(r()-.5)*j]);
  while(i<t.length){
    if(/[MLCQZ]/.test(t[i])) cmd=t[i++];
    if(cmd==='Z') continue;
    if(cmd==='M'){ [cx,cy]=tx(n(),n()); cur=[[cx,cy]]; out.push(cur); cmd='L'; continue; }
    if(cmd==='L'){ const [x,y]=tx(n(),n()), L=Math.hypot(x-cx,y-cy);
      const k=Math.floor(L/46); // a long cut wanders where the scissors are re-set
      for(let q=1;q<=k;q++){ const u=(q-.25+r()*.5)/(k+1); push(cx+(x-cx)*u, cy+(y-cy)*u, 2.3*jag); }
      push(x,y,Math.min(1,L*.05)*jag); cx=x;cy=y; continue; }
    let p; if(cmd==='C'){ p=[tx(n(),n()),tx(n(),n()),tx(n(),n())]; }
    else { const q=tx(n(),n()), e=tx(n(),n()); p=[[cx+(q[0]-cx)*2/3,cy+(q[1]-cy)*2/3],[e[0]+(q[0]-e[0])*2/3,e[1]+(q[1]-e[1])*2/3],e]; }
    const L=(Math.hypot(p[0][0]-cx,p[0][1]-cy)+Math.hypot(p[1][0]-p[0][0],p[1][1]-p[0][1])+Math.hypot(p[2][0]-p[1][0],p[2][1]-p[1][1]));
    const step=Math.max(2.4,Math.min(13,L*.21)), k=Math.max(2,Math.round(L/step));
    for(let q=1;q<=k;q++){ let u=(q+(q<k?(r()-.5)*.5:0))/k, v=1-u;
      const x=v*v*v*cx+3*v*v*u*p[0][0]+3*v*u*u*p[1][0]+u*u*u*p[2][0], y=v*v*v*cy+3*v*v*u*p[0][1]+3*v*u*u*p[1][1]+u*u*u*p[2][1];
      push(x,y,Math.min(1.5,step*.14)*jag); }
    cx=p[2][0]; cy=p[2][1];
  }
  return out;
}
function trace(polys,dx=0,dy=0,g=ctx){ g.beginPath(); for(const p of polys){ p.forEach((q,i)=>i?g.lineTo(q[0]+dx,q[1]+dy):g.moveTo(q[0]+dx,q[1]+dy)); g.closePath(); } }

// ---- sheets
const TEX={};
function tile(w,h,k,fn){ const c=document.createElement('canvas'); c.width=Math.round(w*k); c.height=Math.round(h*k); const g=c.getContext('2d'); g.scale(k,k); fn(g,w,h); c.k=k; return c; }
function makeTextures(){
  const r=rng(7);
  TEX.grain=tile(180,180,2,(g,w,h)=>{ // sugar paper: specks and short fibres
    for(let i=0;i<5200;i++){ g.fillStyle=r()<.55?`rgba(30,18,10,${.03+r()*.07})`:`rgba(255,250,235,${.04+r()*.09})`; g.fillRect(r()*w,r()*h,.5+r()*.9,.5+r()*.7); }
    g.lineWidth=.45; for(let i=0;i<150;i++){ const x=r()*w,y=r()*h,a=r()*6.3,l=2+r()*6; g.strokeStyle=r()<.5?'rgba(40,24,14,.13)':'rgba(255,250,235,.16)'; g.beginPath(); g.moveTo(x,y); g.quadraticCurveTo(x+Math.cos(a)*l*.5+r()*2,y+Math.sin(a)*l*.5,x+Math.cos(a)*l,y+Math.sin(a)*l); g.stroke(); } });
  TEX.weave=tile(60,60,3,(g,w,h)=>{ // plain weave, uneven threads
    for(let y=0;y<h;y+=1){ g.fillStyle=`rgba(20,14,20,${.04+r()*.09})`; g.fillRect(0,y,w,.42); }
    for(let x=0;x<w;x+=1){ g.fillStyle=`rgba(255,248,230,${.02+r()*.08})`; g.fillRect(x,0,.4,h); }
    for(let i=0;i<40;i++){ g.fillStyle='rgba(20,14,20,.12)'; g.fillRect(r()*w,Math.floor(r()*h),3+r()*7,.8);} });
  TEX.brush=tile(260,200,2,(g,w,h)=>{ // sheets painted with a dry household brush before cutting
    for(let i=0;i<520;i++){ const y=r()*h,x=r()*w,l=14+r()*70,a=.01+r()*.03; g.fillStyle=r()<.5?`rgba(35,20,12,${a})`:`rgba(255,246,225,${a*1.25})`; for(const ox of [0,-w]) g.fillRect(x+ox,y,l,.5+r()*2.2); }
    for(let i=0;i<1500;i++){ g.fillStyle=r()<.5?'rgba(35,20,12,.07)':'rgba(255,246,225,.09)'; g.fillRect(r()*w,r()*h,1+r()*4,.5); } });
  TEX.grit=tile(220,220,2,(g,w,h)=>{ // ground: sand glued on
    for(let i=0;i<2600;i++){ g.fillStyle=r()<.6?`rgba(80,36,18,${.05+r()*.13})`:`rgba(255,236,205,${.06+r()*.14})`; const s=.5+r()*1.5; g.fillRect(r()*w,r()*h,s,s*.8); } });
}
function patt(can,x,y,s=1,a=0){ const p=can.pat||(can.pat=ctx.createPattern(can,'repeat')); p.setTransform(new DOMMatrix().translateSelf(x,y).rotateSelf(a).scaleSelf(s/can.k)); return p; }

let PIECES=0; const SKINS=new Set();
/* cut a piece and paste it down.
   sheet: colour name / hex, or a cloth name. o: lift (shadow size), tex, ca cloth angle, cs cloth scale, co cloth offset, a opacity (tissue paper) */
function cut(d, sheet, o={}){
  PIECES++;
  const polys=typeof d==='string'?snip(d,o.jag??1):d, h=hash(typeof d==='string'?d:JSON.stringify(d[0][0])), r=rng(h);
  const lift=o.lift??1;
  if(lift){ ctx.fillStyle='rgba(38,20,14,.42)'; trace(polys,1.25*lift*BASE,1.75*lift*BASE); ctx.fill('evenodd'); }
  ctx.globalAlpha=o.a??1; trace(polys);
  const cl=typeof CLOTH!=='undefined'&&CLOTH[sheet];
  if(cl){ const p0=polys[0][0], off=o.co?tx(o.co[0],o.co[1]):[p0[0]+r()*40,p0[1]+r()*40]; ctx.fillStyle=patt(cl,off[0],off[1],(o.cs??1)*BASE,(o.ca??0)+Math.atan2(M[1],M[0])*0); }
  else ctx.fillStyle=C[sheet]||sheet;
  ctx.fill('evenodd');
  const tex=o.tex||(cl?'weave':'grain');
  if(tex!=='none'){ ctx.fillStyle=patt(TEX[tex],r()*200,r()*200,BASE*(tex==='weave'?.8:1),o.ta??(tex==='weave'?(o.ca||0):tex==='brush'?(r()-.5)*8:r()*360)); ctx.fill('evenodd'); }
  ctx.globalAlpha=1;
  if(lift>=.8&&o.a===undefined) cl?fray(polys,r,o.thread):o.core!==0&&!SKINS.has(sheet)&&core(polys,r);
  return polys;
}
// cloth cut with scissors sheds threads; painted paper shows its white core here and there
function fray(polys,r,col){ ctx.lineCap='round'; for(const p of polys) for(let i=0;i<p.length;i++){ const a=p[i],b=p[(i+1)%p.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]); if(L<3*BASE) continue;
  const nx=(b[1]-a[1])/L, ny=-(b[0]-a[0])/L; for(let q=1;q<L;q+=2.1*BASE) if(r()<.3){ const u=q/L,l=(.8+r()*2.1)*BASE,x=a[0]+(b[0]-a[0])*u,y=a[1]+(b[1]-a[1])*u; ctx.strokeStyle=col||(r()<.5?'rgba(236,227,205,.8)':'rgba(38,52,95,.75)'); ctx.lineWidth=.5*BASE; ctx.beginPath(); ctx.moveTo(x-nx,y-ny); ctx.lineTo(x+nx*l+(r()-.5),y+ny*l+(r()-.5)); ctx.stroke(); } } }
function core(polys,r){ ctx.strokeStyle='rgba(243,236,220,.62)'; for(const p of polys) for(let i=0;i<p.length;i++) if(r()<.24){ const a=p[i],b=p[(i+1)%p.length]; ctx.lineWidth=(.4+r()*.7)*BASE; ctx.beginPath(); ctx.moveTo(a[0],a[1]); ctx.lineTo(b[0],b[1]); ctx.stroke(); } }
// a drawn line: pen pressed unevenly
function pen(d,w=1,col=INK){
  const s=scaleNow(); if(w*s<.28*BASE) return;
  const p=snip(d,.55)[0], r=rng(hash(d)); ctx.strokeStyle=col; ctx.lineCap='round'; ctx.lineJoin='round';
  const closed=/Z/.test(d); if(closed) p.push(p[0]);
  for(let i=1;i<p.length;i++){ ctx.lineWidth=w*s*(.75+r()*.5); ctx.beginPath(); ctx.moveTo(...p[i-1]); ctx.lineTo(...p[i]); ctx.stroke(); }
}
// smaller helpers
const rect=(x,y,w,h,k=0)=>{ const r=rng(hash(''+x+y+w+h)), j=()=>((r()-.5)*k).toFixed(2); return `M ${x+ +j()} ${y+ +j()} L ${x+w+ +j()} ${y+ +j()} L ${x+w+ +j()} ${y+h+ +j()} L ${x+ +j()} ${y+h+ +j()} Z`; };
const oval=(x,y,a,b)=>{ const k=.5523; return `M ${x-a} ${y} C ${x-a} ${y-b*k} ${x-a*k} ${y-b} ${x} ${y-b} C ${x+a*k} ${y-b} ${x+a} ${y-b*k} ${x+a} ${y} C ${x+a} ${y+b*k} ${x+a*k} ${y+b} ${x} ${y+b} C ${x-a*k} ${y+b} ${x-a} ${y+b*k} ${x-a} ${y} Z`; };
function limb(x1,y1,x2,y2,a,b){ const L=Math.hypot(x2-x1,y2-y1)||1,u=(x2-x1)/L,v=(y2-y1)/L,p=(x,y)=>x.toFixed(1)+' '+y.toFixed(1);
  return `M ${p(x1-v*a,y1+u*a)} C ${p(x1-v*a-u*a*1.2,y1+u*a-v*a*1.2)} ${p(x1+v*a-u*a*1.2,y1-u*a-v*a*1.2)} ${p(x1+v*a,y1-u*a)} L ${p(x2+v*b,y2-u*b)} C ${p(x2+v*b+u*b*1.2,y2-u*b+v*b*1.2)} ${p(x2-v*b+u*b*1.2,y2+u*b+v*b*1.2)} ${p(x2-v*b,y2+u*b)} Z`; }

function setup(canvas,W,H){ DPR=Math.min(3,window.devicePixelRatio||1); canvas.width=W*DPR; canvas.height=H*DPR; canvas.style.width=W+'px'; canvas.style.height=H+'px'; ctx=canvas.getContext('2d'); ctx.setTransform(DPR,0,0,DPR,0,0); if(!TEX.grain){ makeTextures(); makeCloth(); } for(const k in TEX) TEX[k].pat=null; for(const k in CLOTH) CLOTH[k].pat=null; PIECES=0; }
