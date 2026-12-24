// Four cloths from t3-cutpaper's cloth box, printed flat: adire squares, ankara wheels, small keys, shop plaid.
'use strict';
const CLOTH = {};
{ const C={cream:'#efe6cf',yellow:'#e3a92b',rust:'#b4412c',earth:'#c9764a',green:'#23523a',blue:'#27609c',stone:'#aaa595',black:'#211c1b'};
  const {cream,yellow,rust,earth,green,blue,stone,black}=C, NAVY='#1d2f6b';
  const r=(()=>{let a=31;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}})(), j=(a=.5)=>(r()-.5)*a;
  const tile=(w,h,k,fn)=>{const c=document.createElement('canvas');c.width=Math.round(w*k);c.height=Math.round(h*k);const g=c.getContext('2d');g.scale(k,k);fn(g,w,h);c.k=k;return c};
  const H=g=>({ // hand-drawn marks
    poly(p,c){ g.fillStyle=c; g.beginPath(); p.forEach(([x,y],i)=>g[i?'lineTo':'moveTo'](x+j(.35),y+j(.35))); g.closePath(); g.fill(); },
    line(p,w,c){ g.strokeStyle=c; g.lineCap='round'; g.lineJoin='round'; for(let i=1;i<p.length;i++){ g.lineWidth=w*(.75+r()*.5); g.beginPath(); g.moveTo(p[i-1][0]+j(.2),p[i-1][1]+j(.2)); g.lineTo(p[i][0]+j(.2),p[i][1]+j(.2)); g.stroke(); } },
    dot(x,y,a,c,b=a){ g.fillStyle=c; g.beginPath(); g.ellipse(x+j(.3),y+j(.3),a*(.85+r()*.3),b*(.85+r()*.3),r()*3,0,7); g.fill(); },
    leaf(x,y,a,l,w,c){ g.save(); g.translate(x,y); g.rotate(a); g.fillStyle=c; g.beginPath(); g.moveTo(0,0); g.quadraticCurveTo(l*.45,-w*(1+j(.2)),l,0); g.quadraticCurveTo(l*.5,w*(1+j(.2)),0,0); g.fill(); g.restore(); },
    arc(x,y,R,a0,a1,w,c){ g.strokeStyle=c; g.lineWidth=w*(.85+r()*.3); g.beginPath(); g.arc(x+j(.3),y+j(.3),R,a0,a1); g.stroke(); },
    fill(c,w,h){ g.fillStyle=c; g.fillRect(0,0,w,h); } });
  const K=3, PI=Math.PI;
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

  CLOTH.wheels=tile(84,84,K,(g,w,h)=>{ const p=H(g); p.fill(cream,w,h); for(let i=0;i<150;i++){ const x=r()*w,y=r()*h; p.line([[x,y],[x+3,y+2.4]],.7,blue); }
    const wh=(x,y,R)=>{ p.dot(x,y,R,blue); for(let k=0;k<26;k++){ const a=k/26*2*PI; g.save(); g.translate(x,y); g.rotate(a); g.fillStyle=k%2?cream:yellow; g.beginPath(); g.moveTo(R*.62,-.4); g.lineTo(R*.94,-R*.085); g.lineTo(R*.94,R*.085); g.lineTo(R*.62,.4); g.fill(); g.restore(); } p.dot(x,y,R*.56,yellow); p.dot(x,y,R*.46,rust); for(let k=0;k<12;k++){ const a=k/12*2*PI; p.dot(x+Math.cos(a)*R*.36,y+Math.sin(a)*R*.36,R*.055,cream); } p.dot(x,y,R*.22,blue); p.dot(x,y,R*.1,cream); };
    wh(24,24,21); for(const [x,y] of [[66,66]]) wh(x,y,16); p.dot(66,22,6,rust); p.dot(66,22,3.6,yellow); p.dot(66,22,1.4,blue); p.dot(24,66,6,rust); p.dot(24,66,3.6,yellow); p.dot(24,66,1.4,blue); });

  CLOTH.keys=tile(22,22,K,(g,w,h)=>{ const p=H(g); p.fill(blue,w,h); for(const [x,y] of [[5.5,5.5],[16.5,16.5]]){ p.line([[x-3.4,y+3.4],[x-3.4,y-3.4],[x+3.4,y-3.4],[x+3.4,y+1.4],[x-.6,y+1.4],[x-.6,y-.8]],1.15,yellow);} for(const [x,y] of [[16.5,5.5],[5.5,16.5]]){ p.leaf(x-3,y,0,6,1.5,cream); p.leaf(x,y-3,PI/2,6,1.5,cream);} });
  CLOTH.plaid=tile(46,46,K,(g,w,h)=>{ const p=H(g); p.fill(cream,w,h); g.globalAlpha=.75; g.fillStyle=blue; g.fillRect(3,0,13,h); g.fillRect(0,3,w,13); g.globalAlpha=.55; g.fillStyle=earth; g.fillRect(23,0,7,h); g.fillRect(0,23,w,7); g.globalAlpha=.8; g.fillStyle=blue; g.fillRect(38,0,1.4,h); g.fillRect(0,38,w,1.4); });
}
// lay a cloth inside the current clip, at its own angle and print size
function lay(name, size, turn) { const c = CLOTH[name], p = g.createPattern(c, 'repeat'); g.save(); g.rotate(turn * Math.PI / 180); g.scale(size / c.k, size / c.k); g.fillStyle = p; const R = 1200 * c.k / size; g.fillRect(-R, -R, 2 * R, 2 * R); g.restore(); }
