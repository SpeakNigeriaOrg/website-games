// Cut-paper cloth. The sixteen cloths of artlab/r3-kit/cloth.js, their drawing unchanged, each as an SVG <pattern> or a canvas pattern.
// A print never bends or shades with the body. A repeat under 8 px on screen is noise: raise the scale for small people.
import { seed, T, g, box, at, line, rect, own, wear, R, leaf, on, as, Pen, markup, svg } from './core.js';
const CLOTH = {}, MADE = new Map();
const rng = seed => { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
// a tile keeps its painter; it is cut only when first asked for, to a canvas or to SVG
const tile = (w, h, k, fn) => ({ w, h, k: Math.max(k, 3), fn });
{
  const { white: cream, yellow, red: rust, earth, green, blue, grey: stone, black } = T, NAVY = '#1d2f5e';
  const r=rng(31), j=(a=.5)=>(r()-.5)*a;
  const H=g=>({ // hand-drawn marks
    poly(p,c){ g.fillStyle=c; g.beginPath(); p.forEach(([x,y],i)=>g[i?'lineTo':'moveTo'](x+j(.35),y+j(.35))); g.closePath(); g.fill(); },
    line(p,w,c){ g.strokeStyle=c; g.lineCap='round'; g.lineJoin='round'; for(let i=1;i<p.length;i++){ g.lineWidth=w*(.75+r()*.5); g.beginPath(); g.moveTo(p[i-1][0]+j(.2),p[i-1][1]+j(.2)); g.lineTo(p[i][0]+j(.2),p[i][1]+j(.2)); g.stroke(); } },
    dot(x,y,a,c,b=a){ g.fillStyle=c; g.beginPath(); g.ellipse(x+j(.3),y+j(.3),a*(.85+r()*.3),b*(.85+r()*.3),r()*3,0,7); g.fill(); },
    leaf(x,y,a,l,w,c){ g.save(); g.translate(x,y); g.rotate(a); g.fillStyle=c; g.beginPath(); g.moveTo(0,0); g.quadraticCurveTo(l*.45,-w*(1+j(.2)),l,0); g.quadraticCurveTo(l*.5,w*(1+j(.2)),0,0); g.fill(); g.restore(); },
    arc(x,y,R,a0,a1,w,c){ g.strokeStyle=c; g.lineWidth=w*(.85+r()*.3); g.beginPath(); g.arc(x+j(.3),y+j(.3),R,a0,a1); g.stroke(); },
    fill(c,w,h){ g.fillStyle=c; g.fillRect(0,0,w,h); } });
  const K=3, PI=Math.PI;

  // 1. Adire eleko: starch painted with a feather in ruled squares, every square its own motif
  CLOTH.adire=tile(132,132,K,(g,w,h)=>{ const p=H(g), L='#aebfd8', W='#c9d3dc'; p.fill(NAVY,w,h); for(let i=0;i<46;i++) p.dot(6+r()*(w-12),6+r()*(h-12),4+r()*8,r()<.6?'rgba(24,28,62,.28)':'rgba(66,88,140,.22)');
    const S=33; const box=(cx,cy)=>{ const X=cx*S,Y=cy*S; p.line([[X+1.4,Y+1.4],[X+S/2,Y+1.4+j(.8)],[X+S-1.4,Y+1.4]],.95,L); p.line([[X+1.4,Y+1.4],[X+1.4+j(.8),Y+S/2],[X+1.4,Y+S-1.4]],.95,L); p.line([[X+S-1.4,Y+1.4],[X+S-1.4+j(.8),Y+S/2],[X+S-1.4,Y+S-1.4]],.95,L); p.line([[X+1.4,Y+S-1.4],[X+S/2,Y+S-1.4+j(.8)],[X+S-1.4,Y+S-1.4]],.95,L); };
    const kinds=[ (x,y)=>{ // lattice pyramid
        p.line([[x+4,y+29],[x+16.5,y+4],[x+29,y+29],[x+4,y+29]],1.5,L); for(let a=0;a<4;a++)for(let b=0;b<=a;b++)p.poly([[x+15-a*2.9+b*5.8,y+9+a*5],[x+18-a*2.9+b*5.8,y+9+a*5],[x+18-a*2.9+b*5.8,y+12+a*5],[x+15-a*2.9+b*5.8,y+12+a*5]],L); p.dot(x+6,y+7,1.2,L); p.dot(x+27,y+7,1.2,L); },
      (x,y)=>{ for(let k=0;k<7;k++){ const q=[]; for(let a=0;a<=8;a++) q.push([x+4+a*3.1,y+5+k*3.9+(a%2?2.2:0)]); p.line(q,1.15,k%2?L:W);} },
      (x,y)=>{ for(let k=0;k<4;k++) p.leaf(x+16.5,y+16.5,PI/4+k*PI/2,17,7.5,k%2?W:L); for(let k=0;k<4;k++){ p.leaf(x+16.5+Math.cos(k*PI/2)*4,y+16.5+Math.sin(k*PI/2)*4,k*PI/2,8,2.2,L);} g.strokeStyle=NAVY; g.lineWidth=.8; for(let k=0;k<4;k++){ g.beginPath(); g.moveTo(x+16.5,y+16.5); g.lineTo(x+16.5+Math.cos(PI/4+k*PI/2)*14,y+16.5+Math.sin(PI/4+k*PI/2)*14); g.stroke(); } p.dot(x+16.5,y+16.5,2,NAVY); },
      (x,y)=>{ for(let k=1;k<5;k++) p.arc(x+16.5,y+28,k*3.4,PI,2*PI,1.3,k%2?L:W); for(let k=0;k<9;k++) p.dot(x+16.5-Math.cos(PI*k/8)*17*.82,y+27-Math.sin(PI*k/8)*20,.95,L); p.dot(x+16.5,y+27,1.6,L); },
      (x,y)=>{ // spiral pair
        for(const s of [0,1]){ const q=[]; for(let a=0;a<15;a++){ const R=7.2-a*.45; q.push([x+(s?23.5:9.5)+Math.cos(a*.75+s*3)*R,y+16.5+Math.sin(a*.75+s*3)*R*1.35]); } p.line(q,1.4,L);} for(let k=0;k<4;k++){ p.dot(x+16.5,y+6+k*7,.9,W);} },
      (x,y)=>{ for(let k=0;k<6;k++){ p.poly([[x+4,y+4.5+k*4.4],[x+29,y+4.5+k*4.4],[x+29,y+6.3+k*4.4],[x+4,y+6.3+k*4.4]],k%2?L:W); if(k<5) for(let a=0;a<7;a++) p.dot(x+6+a*3.5,y+7.7+k*4.4,.55,L);} },
      (x,y)=>{ // fish
        for(const s of [0,1]){ const yy=y+10+s*13, f=s?-1:1, cx=x+16.5; g.fillStyle=L; g.beginPath(); g.moveTo(cx-10*f,yy); g.quadraticCurveTo(cx-1*f,yy-7.5,cx+6*f,yy); g.lineTo(cx+12*f,yy-4.5); g.lineTo(cx+11*f,yy+4.5); g.lineTo(cx+6*f,yy); g.quadraticCurveTo(cx-1*f,yy+7.5,cx-10*f,yy); g.fill(); for(let k=0;k<4;k++) p.line([[cx+(-3+k*2.4)*f,yy-3],[cx+(-3+k*2.4)*f,yy+3]],.7,NAVY); p.dot(cx-6.5*f,yy-.6,.8,NAVY);} },
      (x,y)=>{ for(let k=-3;k<=3;k++){ p.line([[x+Math.max(4,4+k*7),y+Math.max(4,4-k*7)],[x+Math.min(29,29+k*7),y+Math.min(29,29-k*7)]],1.1,L); p.line([[x+Math.max(4,4+k*7),y+Math.min(29,29+k*7)],[x+Math.min(29,29+k*7),y+Math.max(4,4+k*7)]],1.1,L);} } ];
    const lay=[[0,1,2,5],[3,7,4,1],[2,5,0,6],[6,4,3,7]];
    for(let a=0;a<4;a++)for(let b=0;b<4;b++){ box(b,a); g.save(); g.beginPath(); g.rect(b*S+2,a*S+2,S-4,S-4); g.clip(); kinds[lay[a][b]](b*S,a*S); g.restore(); } });

  // 2. Adire oniko: raffia-tied rings
  CLOTH.oniko=tile(44,44,K,(g,w,h)=>{ const p=H(g); p.fill(NAVY,w,h); const ring=(x,y,R)=>{ for(let q=R;q>1.5;q-=3){ const n=Math.max(5,Math.round(q*2.6)); for(let k=0;k<n;k++){ const a=k/n*2*PI; g.save(); g.translate(x+Math.cos(a)*q,y+Math.sin(a)*q); g.rotate(a+PI/2); g.fillStyle=k%3?'#aebfd8':'#c9d3dc'; g.fillRect(-.9,-.55,1.8+r()*.6,1.1+r()*.4); g.restore(); } } p.dot(x,y,1.1,'#c9d3dc'); }; ring(11,11,9.5); ring(33,33,9.5); ring(33,11,4.5); ring(11,33,4.5); });

  // 3. Ankara, fans of ribs packed like roof tiles
  CLOTH.fans=tile(60,52,K,(g,w,h)=>{ const p=H(g); p.fill(yellow,w,h); const fan=(x,y,a)=>{ g.save(); g.beginPath(); g.moveTo(x-30,y); g.quadraticCurveTo(x-28,y-26,x,y-30); g.quadraticCurveTo(x+28,y-26,x+30,y); g.quadraticCurveTo(x+14,y-6,x,y+4); g.quadraticCurveTo(x-14,y-6,x-30,y); g.closePath(); g.fillStyle=a?cream:yellow; g.fill(); g.clip(); g.strokeStyle=blue; for(let k=-7;k<=7;k++){ g.lineWidth=1.2+Math.abs(k)*.08+r()*.3; g.beginPath(); g.moveTo(x+k*.7,y+4); g.quadraticCurveTo(x+k*1.4,y-16,x+k*5.4,y-31); g.stroke(); } g.restore(); g.strokeStyle=blue; g.lineWidth=1.7; g.stroke(); };
    for(let row=-3;row<8;row++) for(let c=-1;c<3;c++) fan(c*60+(row%2?30:0),row*13+4,((row+8)%4)<2); });

  // 4. Ankara wheels
  CLOTH.wheels=tile(84,84,K,(g,w,h)=>{ const p=H(g); p.fill(cream,w,h); for(let i=0;i<150;i++){ const x=r()*w,y=r()*h; p.line([[x,y],[x+3,y+2.4]],.7,blue); }
    const wh=(x,y,R)=>{ p.dot(x,y,R,blue); for(let k=0;k<26;k++){ const a=k/26*2*PI; g.save(); g.translate(x,y); g.rotate(a); g.fillStyle=k%2?cream:yellow; g.beginPath(); g.moveTo(R*.62,-.4); g.lineTo(R*.94,-R*.085); g.lineTo(R*.94,R*.085); g.lineTo(R*.62,.4); g.fill(); g.restore(); } p.dot(x,y,R*.56,yellow); p.dot(x,y,R*.46,rust); for(let k=0;k<12;k++){ const a=k/12*2*PI; p.dot(x+Math.cos(a)*R*.36,y+Math.sin(a)*R*.36,R*.055,cream); } p.dot(x,y,R*.22,blue); p.dot(x,y,R*.1,cream); };
    wh(24,24,21); for(const [x,y] of [[66,66]]) wh(x,y,16); p.dot(66,22,6,rust); p.dot(66,22,3.6,yellow); p.dot(66,22,1.4,blue); p.dot(24,66,6,rust); p.dot(24,66,3.6,yellow); p.dot(24,66,1.4,blue); });

  // 5. Ankara lozenges: rows of dots that grow, with a burning eye
  CLOTH.lozenge=tile(48,76,K,(g,w,h)=>{ const p=H(g); p.fill(NAVY,w,h); const loz=(cx,cy,c,eye)=>{ for(let v=-9;v<=9;v++){ const n=9-Math.abs(v); for(let u=-n;u<=n;u+=2) p.dot(cx+u*2.45,cy+v*3.9,.55+(1-Math.abs(v)/9)*.85,c); } if(eye){ g.fillStyle=NAVY; g.beginPath(); g.ellipse(cx,cy,11.5,8.2,0,0,7); g.fill(); g.fillStyle=yellow; g.beginPath(); g.ellipse(cx,cy,10,6.6,0,0,7); g.fill(); for(let k=-3;k<=3;k++) p.line([[cx+k*2.7,cy-5+Math.abs(k)*.8],[cx+k*2.7,cy+5-Math.abs(k)*.8]],1.1,rust); } };
    for(const ox of [0,48]) for(const oy of [0,76]) loz(ox,oy,cream,true); loz(24,38,'#6f9a86',false); });

  // 6. Aso oke: narrow strips sewn edge to edge; the woven blocks never quite line up
  const oke=(gr,st,bl,name,W=15,Hh=96)=>{ CLOTH[name]=tile(W*6,Hh,K,(g,w,h)=>{ const p=H(g); p.fill(gr,w,h); for(let s=0;s<6;s++){ const x=s*W, o=[0,3,-2,5,-4,1][s]; g.fillStyle=st; g.fillRect(x+W*.24,0,W*.12,h); g.fillRect(x+W*.64,0,W*.12,h); g.globalAlpha=.6; g.fillRect(x+W*.47,0,.7,h); g.globalAlpha=1;
      for(const by of [16,64]){ for(const yy of [by-h,by,by+h]){ g.fillStyle=bl; g.fillRect(x+.6,yy+o,W-1.2,17); g.fillStyle=gr; for(let k=0;k<3;k++){ const cx=x+2.6+k*(W-5.2)/2; for(const [dy,ww] of [[1.4,3.4],[2.7,2.2],[4,1]]){ g.fillRect(cx-ww/2,yy+o+dy,ww,1.2); g.fillRect(cx-ww/2,yy+o+16-dy,ww,1.2);} } g.fillStyle=st; g.fillRect(x+.6,yy+o+8,W-1.2,1.1); g.fillStyle=bl; g.fillRect(x+.6,yy+o-3.6,W-1.2,1.2); g.fillRect(x+.6,yy+o+19.4,W-1.2,1.2);} }
      g.fillStyle='rgba(20,10,8,.42)'; g.fillRect(x-.25,0,.6,h); } }); };
  oke(cream,stone,rust,'sanyan'); oke(rust,yellow,cream,'alaari'); oke(blue,cream,'#8fa3c4','etu');

  // 7. School checks
  CLOTH.school=tile(20,20,4,(g,w,h)=>{ const p=H(g); p.fill(cream,w,h); g.fillStyle=blue; g.globalAlpha=.8; for(const a of [2,5.2]){ g.fillRect(a,0,1.05,h); g.fillRect(0,a,w,1.05);} g.fillStyle=yellow; g.globalAlpha=.75; g.fillRect(11,0,3.2,h); g.fillRect(0,11,w,3.2); });
  CLOTH.gingham=tile(12,12,4,(g,w,h)=>{ const p=H(g); p.fill(cream,w,h); g.fillStyle=blue; g.globalAlpha=.5; g.fillRect(0,0,6,h); g.fillRect(0,0,w,6); });
  CLOTH.gingred=tile(11,11,4,(g,w,h)=>{ const p=H(g); p.fill(cream,w,h); g.fillStyle=rust; g.globalAlpha=.55; g.fillRect(0,0,5.5,h); g.fillRect(0,0,w,5.5); });
  // 8. Shop-bought plaid shirt
  CLOTH.plaid=tile(46,46,K,(g,w,h)=>{ const p=H(g); p.fill(cream,w,h); g.globalAlpha=.75; g.fillStyle=blue; g.fillRect(3,0,13,h); g.fillRect(0,3,w,13); g.globalAlpha=.55; g.fillStyle=earth; g.fillRect(23,0,7,h); g.fillRect(0,23,w,7); g.globalAlpha=.8; g.fillStyle=blue; g.fillRect(38,0,1.4,h); g.fillRect(0,38,w,1.4); });
  // 9. Combed adire: scallops scraped through wet starch
  CLOTH.comb=tile(36,30,K,(g,w,h)=>{ const p=H(g); p.fill(green,w,h); for(let row=7;row>=-3;row--)for(let c=-1;c<4;c++){ const x=c*18+(row%2?9:0),y=row*7.5+2; g.fillStyle=green; g.beginPath(); g.arc(x,y,9,0,PI); g.fill(); for(let k=0;k<4;k++) p.arc(x,y,8.4-k*2,.1,PI-.1,1.05,cream);} });
  // 10. Lattice adire, dipped orange
  CLOTH.lattice=tile(26,26,K,(g,w,h)=>{ const p=H(g); p.fill(rust,w,h); for(let i=0;i<60;i++) p.dot(r()*w,r()*h,1+r()*3.2,r()<.5?'#c24a2a':'#a03220'); for(let k=0;k<13;k++){ const a=k*2+.4; g.fillStyle=yellow; for(const [x,y,s] of [[a,a,1],[26-a,a,-1]]){ g.save(); g.translate(x,y); g.rotate(s*PI/4); g.fillRect(-.9,-.6,1.9,1.2); g.restore(); } } });
  // 11. Men's all-over print: small keys
  CLOTH.keys=tile(22,22,K,(g,w,h)=>{ const p=H(g); p.fill(blue,w,h); for(const [x,y] of [[5.5,5.5],[16.5,16.5]]){ p.line([[x-3.4,y+3.4],[x-3.4,y-3.4],[x+3.4,y-3.4],[x+3.4,y+1.4],[x-.6,y+1.4],[x-.6,y-.8]],1.15,yellow);} for(const [x,y] of [[16.5,5.5],[5.5,16.5]]){ p.leaf(x-3,y,0,6,1.5,cream); p.leaf(x,y-3,PI/2,6,1.5,cream);} });
  // 12. Feathers on fine combing (yellow ground)
  CLOTH.feather=tile(64,70,K,(g,w,h)=>{ const p=H(g); p.fill(yellow,w,h); g.strokeStyle='#8f7b2f'; g.lineWidth=.7; for(let row=0;row<8;row++)for(let c=-1;c<5;c++)for(let k=1;k<4;k++){ g.beginPath(); g.arc(c*16+(row%2?8:0),row*8.75+8,k*2.7,PI,2*PI); g.stroke(); }
    const f=(x,y,a)=>{ g.save(); g.translate(x,y); g.rotate(a); g.fillStyle=blue; g.beginPath(); g.moveTo(-19,0); g.quadraticCurveTo(0,-9.5,19,0); g.quadraticCurveTo(0,9.5,-19,0); g.fill(); for(let k=-5;k<=5;k++){ g.strokeStyle=cream; g.lineWidth=1.15; const e=5.4*(1-(k*k)/36); g.beginPath(); g.moveTo(k*2.7,0); g.lineTo(k*2.7+2.4,-e); g.moveTo(k*2.7,0); g.lineTo(k*2.7+2.4,e); g.stroke(); } g.strokeStyle=cream; g.lineWidth=1; g.beginPath(); g.moveTo(-16,0); g.lineTo(16,0); g.stroke(); g.restore(); };
    f(18,20,1.15); f(48,52,1.9); });
}
const PRINTS = Object.keys(CLOTH), need = (name) => { if (!CLOTH[name]) throw new Error(`artkit: no cloth "${name}". There are: ${PRINTS.join(', ')}`); return CLOTH[name]; };
function tileMarkup(name) { const id = 's:' + name; if (!MADE.has(id)) { const q = need(name), p = new Pen('cloth' + name); q.fn(p, q.w, q.h); MADE.set(id, p.done()); } return MADE.get(id); }
function tileCanvas(name) { const id = 'c:' + name; if (!MADE.has(id)) { const q = need(name), c = document.createElement('canvas'); c.width = Math.round(q.w * q.k); c.height = Math.round(q.h * q.k); const x = c.getContext('2d'); x.scale(q.k, q.k); q.fn(x, q.w, q.h); MADE.set(id, c); } return MADE.get(id); }
/** For wear(..., { print }): fills the garment with cloth `name`. s: size of the print; turn: degrees. */
const print = (name, s = 1, turn = 0) => { const q = need(name); return () => { const a = turn * Math.PI / 180, c = Math.cos(a) * s, d = Math.sin(a) * s; if (g instanceof Pen) g.fillStyle = { w: q.w, h: q.h, m: [c, d, -d, c, 0, 0], markup: tileMarkup(name) }; else { const p = g.createPattern(tileCanvas(name), 'repeat'); p.setTransform(new DOMMatrix().rotate(turn).scale(s / q.k)); g.fillStyle = p; } g.fillRect(-900, -900, 1800, 1800); }; };
/** <pattern id="..."> for your own <defs>. */
const patternDef = (name, id = 'cloth-' + name, s = 1, turn = 0) => { const q = need(name); return `<pattern id="${id}" patternUnits="userSpaceOnUse" width="${q.w}" height="${q.h}" patternTransform="rotate(${turn}) scale(${s})">${tileMarkup(name)}</pattern>`; };
/** A piece of the cloth as an <svg>, to look at. */
const swatch = (name, w = 150, h = 110, s = 1) => { const id = `sw-${name}-${w}`; return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true"><defs>${patternDef(name, id, s)}</defs><rect width="${w}" height="${h}" fill="url(#${id})"/></svg>`; };
export { CLOTH, MADE, rng, tile, PRINTS, need, tileMarkup, tileCanvas, print, patternDef, swatch };
