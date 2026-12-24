const ROOF='#97432a';
// The street. Everything measured in page pixels at scale 1. Origins sit on the ground.
const dirt=(d,a=.2,c=C.black)=>cut(d,c,{lift:0,a,tex:'none',jag:1.6}); // tissue paper: stains, streaks, damp
function streak(x,y,w,l,a=.2){ dirt(`M ${x} ${y} L ${x+w} ${y} L ${x+w*.86} ${y+l*.55} L ${x+w*.62} ${y+l} L ${x+w*.5} ${y+l*.6} L ${x+w*.28} ${y+l*.82} L ${x+w*.12} ${y+l*.4} Z`,a); }
// corrugated sheets laid side by side, no two the same age; edges ragged
function zinc(x,y,w,h,o={}){ const r=rng(hash('z'+x+y+w)); let cx=x, sl=o.slope||0, lean=o.lean||0; while(cx<x+w-2){ const sw=Math.min(x+w-cx,(o.sheet||20)*(.75+r()*.6)), p=(cx-x)/w, drop=(r()-.4)*4, a=cx-lean*(p-.5), b=cx+sw-lean*((cx+sw-x)/w-.5);
    const t=r(), slip=r()<.22?3+r()*4:0, sheet=t<.58?ROOF:t<.76?'#b8633a':t<.9?'#7e3a27':'#b9b0a1'; cut(`M ${a} ${y+sl*p} L ${b+1.4} ${y+sl*(p+sw/w)} L ${cx+sw+1.4} ${y+h+drop+slip+sl*(p+sw/w)} L ${cx} ${y+h+drop*.6+slip*.5+sl*p} Z`,sheet,{lift:.6,tex:'brush',ta:90});
    for(let q=3.4;q<sw;q+=(o.rib||4.4)){ const u=q/sw; pen(`M ${a+(b-a)*u} ${y+1+sl*(p+q/w)} L ${cx+q} ${y+h+drop-1+sl*(p+q/w)}`,.7,'rgba(36,20,16,.42)'); } if(r()<.45) dirt(`M ${cx+1} ${y+h*(.5+r()*.2)+sl*p} L ${cx+sw*.5} ${y+h*(.3+r()*.3)+sl*p} L ${cx+sw} ${y+h*(.55+r()*.2)+sl*p} L ${cx+sw} ${y+h+drop} L ${cx} ${y+h+drop*.6} Z`,.2,r()<.5?C.black:'#d08a5a'); cx+=sw; } }
function louvre(x,y,w,h,o={}){ cut(rect(x-3,y-3,w+6,h+6,1),o.frame||C.cream,{lift:.7}); cut(rect(x,y,w,h,.6),C.black,{lift:0}); const n=Math.round(h/5.2); for(let i=0;i<n;i++) cut(rect(x+.8,y+i*h/n+.8,w-1.6,h/n-1.7,.7),(i*7+Math.round(x))%11===3?'#6d665c':'#a9b3b5',{lift:0,tex:'grain'});
  if(o.split!==0) cut(rect(x+w/2-1.3,y,2.6,h,.4),o.frame||C.cream,{lift:.3}); if(o.bars) for(let i=1;i<5;i++) pen(`M ${x+i*w/5} ${y-2} L ${x+i*w/5} ${y+h+2}`,1,C.black);
  cut(rect(x-6,y+h+3,w+12,4,1),C.stone,{lift:.7}); if(o.damp!==0){ streak(x-3,y+h+7,w*.3,26+w*.3,.2); streak(x+w*.62,y+h+7,w*.4,34+w*.2,.16);} if(o.curtain) cut(`M ${x+1} ${y+1} L ${x+w*.42} ${y+1} L ${x+w*.3} ${y+h-1} L ${x+1} ${y+h-1} Z`,o.curtain,{lift:.3,cs:.6}); }
function shutter(x,y,w,h,c){ cut(rect(x-3,y-4,w+6,h+8,1.4),'#5c3526',{lift:.7}); cut(rect(x,y,w/2-.6,h,1.2),c||'#7d6a55',{lift:.5,tex:'brush',ta:90}); cut(rect(x+w/2+.6,y,w/2-.6,h,1.2),'#8b7660',{lift:.5,tex:'brush',ta:90}); for(const q of [.3,.72]) { pen(`M ${x+1} ${y+h*q} L ${x+w-1} ${y+h*q}`,1.1,'#4a3328'); } }

function washing(x1,y1,x2,y2,list,sc=1){ pen(`M ${x1} ${y1} Q ${(x1+x2)/2} ${(y1+y2)/2+7} ${x2} ${y2}`,1.1); const n=list.length; list.forEach((t,i)=>{ const u=(i+.5)/n, x=x1+(x2-x1)*u, y=y1+(y2-y1)*u+7*4*u*(1-u)*.5; at(x,y,sc,(i%3-1)*2,()=>{ const [k,c]=t;
    if(k==='cloth') cut('M -17 -1 L 15 0 L 17 38 L -14 42 Z',c,{lift:.9,cs:.6});
    if(k==='shirt') cut('M -8 -1 L 8 -1 L 18 9 L 12 15 L 9 11 L 10 30 L -10 31 L -9 11 L -13 15 L -18 8 Z',c,{lift:.9,cs:.7});
    if(k==='shorts') cut('M -9 -1 L 9 -1 L 12 19 L 2 20 L 0 8 L -3 20 L -12 18 Z',c,{lift:.9});
    if(k==='skirt') cut('M -7 -1 L 7 -1 L 15 24 L -14 25 Z',c,{lift:.9}); }); }); }

function farRoof(x,y,w,h,wall,o={}){ at(x,y,1,0,()=>{ cut(rect(-w/2,-h,w,h,1.5),wall,{lift:.7}); const n=Math.max(1,Math.round(w/19)); const q=Math.abs(Math.round(x*3+w))%3; for(let i=0;i<n;i++){ const X=-w/2+6+i*(w-8)/n; if(q===0) cut(rect(X,-h*.72,5.5,h*.36,.6),C.black,{lift:0}); if(q===1){ cut(rect(X-1,-h*.7,10,h*.34,.8),'#7d6a55',{lift:.4}); pen(`M ${X+4} ${-h*.7} L ${X+4} ${-h*.37}`,.9); } if(q===2){ if(i===1) cut(rect(X,-h*.7,7,h*.7,.8),'#5c3526',{lift:0}); else { cut(rect(X-1,-h*.68,9,h*.28,.8),C.cream,{lift:.4}); cut(rect(X+.5,-h*.64,6,h*.21,.5),C.black,{lift:0}); } } } if(o.stain) dirt(`M ${-w/2} ${-h*.3} L ${w/2} ${-h*.22} L ${w/2} 0 L ${-w/2} 0 Z`,.2);
    const e=6, rh=o.rh||h*.62, c=o.c||ROOF; cut(`M ${-w/2-e} ${-h+3} L ${-w*.2} ${-h-rh} L ${w*.22} ${-h-rh-1} L ${w/2+e} ${-h+2} Z`,c,{lift:.8,tex:'brush',ta:90}); if(o.patch) cut(`M ${w*.02} ${-h-rh+1} L ${w*.14} ${-h-rh} L ${w*.24} ${-h+1} L ${w*.06} ${-h+2} Z`,o.patch,{lift:.4,tex:'brush',ta:90}); for(let i=1;i<w/7;i++){ const u=i/(w/7); pen(`M ${-w*.2+w*.42*u} ${-h-rh+1} L ${-w/2-e+(w+2*e)*u} ${-h+1}`,.6,'rgba(36,20,16,.45)'); } }); }
function tree(w,h,seed,trunk=1){ // canopy laid leaf-clump by leaf-clump; origin at the foot
  const r=rng(seed); if(trunk){ cut(`M ${-w*.05} 0 L ${-w*.035} ${-h*.36} L ${-w*.24} ${-h*.6} L ${-w*.19} ${-h*.62} L 0 ${-h*.44} L ${w*.16} ${-h*.66} L ${w*.21} ${-h*.62} L ${w*.05} ${-h*.34} L ${w*.06} 0 Z`,'#5c4a3a',{lift:.8,tex:'brush',ta:90}); }
  const cl=[]; for(let i=0;i<9;i++) cl.push([(r()-.5)*w*.78,-h*(.52+r()*.4),w*(.15+r()*.1)]); cl.sort((a,b)=>a[1]-b[1]);
  cl.forEach(([x,y,R],q)=>{ let d=''; const n=13; for(let i=0;i<n;i++){ const t=i/n*6.283,k=(i%2?.74:1.06)+r()*.22; d+=(i?'L ':'M ')+(x+Math.cos(t)*R*1.25*k).toFixed(1)+' '+(y+Math.sin(t)*R*.78*k).toFixed(1)+' '; } cut(d+'Z',[C.green,'#2f6a50','#3b5a44'][q%3],{lift:1,tex:'brush'});
    for(let i=0;i<4;i++) at(x+(r()-.5)*R*2.2,y+(r()-.5)*R*1.5,w/150*(.8+r()*.5),r()*360,()=>cut('M -8 0 C -3 -4.6 4 -4 8 0 C 3 4 -3 4.6 -8 0 Z',r()<.14?C.yellow:r()<.5?'#5f8f5a':'#2f6a50',{lift:.45})); }); }
// Olumo is a heap, not a hill: slabs lying on slabs, black where the rain runs
function olumo(){ const st=(d,c,a)=>cut(d,c,{lift:1.3,tex:'brush',ta:a});
  st('M -150 10 C -156 -34 -120 -66 -70 -74 C -10 -84 70 -82 122 -58 C 150 -42 156 -14 152 10 Z','#a89a84',10);
  st('M -10 -120 C -14 -160 0 -190 34 -196 C 74 -200 106 -176 108 -138 C 108 -120 100 -104 84 -98 L 10 -98 Z','#b0a083',76); dirt('M 22 -194 L 46 -197 C 52 -168 48 -140 56 -112 L 44 -124 C 32 -146 24 -168 22 -194 Z',.26); at(60,-183,1,()=>tree(58,46,71));
  st('M -96 -58 C -104 -112 -78 -160 -38 -176 C 6 -190 36 -168 44 -126 C 48 -96 44 -70 36 -52 C 0 -42 -64 -44 -96 -58 Z',C.stone,72); dirt('M -70 -152 C -56 -168 -44 -174 -32 -177 C -40 -140 -44 -110 -42 -70 L -52 -92 L -60 -52 C -74 -80 -78 -120 -70 -152 Z',.32); dirt('M -4 -182 L 14 -176 C 14 -140 22 -110 18 -66 L 8 -96 C 0 -120 -4 -150 -4 -182 Z',.28);
  st('M 24 -62 C 22 -104 48 -134 86 -134 C 122 -132 140 -98 134 -58 C 104 -42 50 -44 24 -62 Z','#857a6d',84); dirt('M 60 -128 C 76 -136 88 -134 98 -131 C 90 -104 92 -80 88 -56 L 78 -74 C 66 -90 60 -110 60 -128 Z',.3);
  cut('M -58 -112 C -44 -122 -26 -116 -26 -100 C -34 -88 -56 -92 -58 -112 Z','#c0a67c',{lift:0,a:.7,tex:'brush'}); pen('M -140 -20 C -90 -40 20 -44 90 -30',1.5,'#574c42'); pen('M 90 -30 C 110 -36 130 -34 146 -22',1.2,'#574c42'); }
// the storey house every old quarter has: plum-brown wash, arched windows picked out in yellow
function archHouse(w,o={}){ const h=66; cut(rect(-w/2,-h,w,h,1.6),o.wall||'#9a5f4a',{lift:1,tex:'brush',ta:90}); dirt(`M ${-w/2} -20 L ${-w*.2} -30 L ${w*.1} -16 L ${w/2} -26 L ${w/2} 0 L ${-w/2} 0 Z`,.26); cut(rect(-w/2-3,-h,w+6,6,1),C.yellow,{lift:.7}); cut(rect(-w/2-2,-9,w+4,4,1),C.yellow,{lift:.5}); cut(rect(w/2-8,-h+4,8,h-6,1),C.yellow,{lift:.4});
  const n=Math.floor((w-14)/21); for(let i=0;i<n;i++){ const x=-w/2+6+i*21; cut(`M ${x} -14 L ${x} -40 C ${x+1} -54 ${x+15} -54 ${x+16} -40 L ${x+16} -14 Z`,C.yellow,{lift:.6}); cut(`M ${x+3} -16 L ${x+3} -39 C ${x+4} -49 ${x+12} -49 ${x+13} -39 L ${x+13} -16 Z`,'#4a3a33',{lift:0}); for(const y of [-22,-28,-34]) pen(`M ${x+3.4} ${y} L ${x+12.6} ${y+.4}`,1,'#8d8172'); if(i===2) cut(`M ${x+3} -16 L ${x+3} -40 L ${x+8} -46 L ${x+8} -16 Z`,C.green,{lift:.3}); }
  cut(`M ${-w/2-11} ${-h+2} L ${-w*.24} ${-h-40} L ${w*.2} ${-h-42} L ${w/2+12} ${-h+1} Z`,ROOF,{lift:1.1,tex:'brush',ta:90}); for(let i=1;i<w/6;i++){ const u=i/(w/6); pen(`M ${-w*.24+w*.44*u} ${-h-40} L ${-w/2-11+(w+23)*u} ${-h}`,.7,'rgba(36,20,16,.45)'); } cut(`M ${w*.04} ${-h-41} L ${w*.13} ${-h-41} L ${w*.27} ${-h+1} L ${w*.12} ${-h+1} Z`,'#b0623f',{lift:.4,tex:'brush',ta:90}); dirt(`M ${-w*.3} ${-h} L ${-w*.2} ${-h-24} L ${-w*.12} ${-h} Z`,.24);
  cut(rect(-12,-h-28,22,18,1),'#7d6a55',{lift:.7}); pen(`M -1 ${-h-28} L -1 ${-h-10}`,1,'#3a2a22'); cut(`M -17 ${-h-26} L -1 ${-h-38} L 15 ${-h-27} Z`,'#7e3a27',{lift:.8}); }
// market umbrella over a plank table; faded, patched
function umbrella(o={}){ pen('M 0 0 L 2 -96',2.6,'#8d8172'); cut('M -40 -26 L 40 -28 L 40 -22 L -40 -20 Z','#8b6a4a',{lift:.9}); cut(limb(-34,-22,-38,0,2,2),'#6b5646',{lift:.5}); cut(limb(33,-22,37,1,2,2),'#6b5646',{lift:.5});
  for(let i=0;i<4;i++){ const x=-28+i*18; cut(`M ${x-8} -27 L ${x+8} -28 L ${x+6} -33 L ${x-6} -33 Z`,C.blue,{lift:.5}); for(const [a,b] of [[-4,-34],[2,-35],[-1,-39]]) cut(oval(x+a,b,3.4,3.2),i%2?C.rust:'#d08a2c',{lift:.4}); }
  const seg=[[-56,-34],[-34,-10],[-10,16],[16,40],[40,58]]; seg.forEach(([a,b],i)=>cut(`M ${a} ${-76+(i-2)*2} L ${1} ${-104} L ${b} ${-76+(i-1.6)*2} L ${(a+b)/2} ${-71+(i-2)*2} Z`,i%2?C.cream:C.rust,{lift:.9})); cut('M 22 -86 L 32 -88 L 34 -80 L 25 -78 Z','#b9b0a1',{lift:.4}); }
function tank(){ for(const [a,b] of [[-20,-24],[20,24],[-7,-8],[8,10]]) pen(`M ${a} -84 L ${b} 0`,2.6,'#4f463e'); pen('M -23 -30 L 21 -70',1.4,'#4f463e'); pen('M 23 -30 L -21 -70',1.4,'#4f463e'); pen('M -22 -44 L 22 -44',1.6,'#4f463e'); cut('M -28 -90 L 28 -90 L 28 -84 L -28 -84 Z','#5c4a3a',{lift:.6}); cut('M -23 -90 L -24 -130 C -18 -140 18 -140 24 -130 L 23 -90 Z',C.black,{lift:1}); for(const y of [-100,-111,-122]) pen(`M -23 ${y} L 23 ${y+.5}`,1.2,'#57504b'); cut('M -9 -138 L 9 -138 L 8 -143 L -8 -143 Z',C.black,{lift:.6}); pen('M 24 -96 C 34 -92 30 -60 31 0',1.4,C.stone); }
function pole(h=300){ cut(`M -5 0 L 5 0 L 4 ${-h} L -3 ${-h} Z`,'#6b5646',{lift:1.1,tex:'brush',ta:90}); cut(`M -30 ${-h+16} L 31 ${-h+13} L 31 ${-h+18} L -30 ${-h+21} Z`,'#5c4a3a',{lift:.9}); for(const x of [-26,-12,12,27]) cut(rect(x-2,-h+8,4,8,.6),C.cream,{lift:.5}); cut(rect(-9,-h+54,13,17,1),C.stone,{lift:.7}); pen(`M 2 ${-h+60} C 18 ${-h+70} 12 ${-h+96} 4 ${-h+110}`,1.3,C.black); }
const wire=(x1,y1,x2,y2,sag,w=1)=>pen(`M ${x1} ${y1} Q ${(x1+x2)/2} ${(y1+y2)/2+sag} ${x2} ${y2}`,w,'#2b2422');

// ---- two flats over a shop
function plaiting(){ // up on the balcony: one stands and plaits, one sits lower with her head tipped
  cut('M 6 0 L 8 -46 L 26 -46 L 27 0 Z',C.cream,{lift:.5}); cut('M 0 -44 C 6 -58 24 -58 30 -46 L 32 -10 L -2 -10 Z',C.green,{lift:.6}); at(12,-54,.155,-16,()=>headP({sk:'clay',shut:true,hair(){ cut('M -41 -58 C -45 -96 -10 -110 14 -106 C 36 -102 40 -86 32 -76 C 12 -84 -8 -70 -14 -44 L -26 -36 C -36 -42 -40 -50 -41 -58 Z',HAIR,{lift:.3}); cut(oval(0,-112,20,16),HAIR,{lift:.3}); }}));
  cut('M 28 0 C 26 -40 28 -58 32 -66 L 54 -66 C 60 -46 60 -20 58 0 Z','wheels',{lift:.7,cs:.42,ca:8}); cut('M 32 -100 C 40 -106 50 -104 54 -96 L 55 -62 L 30 -62 Z',C.blue,{lift:.6}); cut(limb(36,-94,24,-80,4,3.2),SK.coffee[0],{lift:.4}); cut(limb(24,-80,12,-72,3.2,2.6),SK.coffee[0],{lift:.4}); at(40,-104,.155,8,()=>headP({sk:'coffee',extra(){ cut('M -46 -56 C -54 -98 -20 -118 10 -114 C 30 -112 40 -98 34 -80 C 12 -88 -10 -78 -24 -44 C -34 -42 -44 -46 -46 -56 Z',C.yellow,{lift:.5}); }}),true); }
function flats(o={}){ const W=o.w||236;
  cut('M -26 2 L 2 4 L 2 -412 L -26 -400 Z','#a56d4c',{lift:1.2,tex:'brush',ta:90}); streak(-24,-398,22,120,.26);
  cut(rect(0,-412,W,414,2),C.cream,{lift:1.2,tex:'brush',ta:90});
  dirt(`M 0 -410 L ${W} -410 L ${W} -396 L ${W*.8} -384 L ${W*.72} -398 L ${W*.4} -390 L ${W*.3} -370 L ${W*.22} -396 L 0 -388 Z`,.17); dirt(`M 126 -270 L 150 -274 L 148 -220 L 140 -196 L 128 -214 Z`,.1);
  // roof: low hip, big eaves
  cut(`M -40 -410 L ${W+10} -414 L ${W+10} -404 L -38 -400 Z`,'#5c3526',{lift:1}); zinc(-42,-452,W+60,42,{sheet:26,lean:-44});
  for(const [f,b] of [[0,-276],[1,-146]]){ // f0 = top flat
    // balcony recess
    cut(rect(10,b-108,112,110,1.4),'#8b5c42',{lift:0,tex:'brush'}); dirt(rect(10,b-108,112,34,2),.4); dirt(rect(10,b-108,20,110,2),.3);
    if(f===0){ cut(rect(34,b-78,28,80,1),C.green,{lift:.5}); pen(`M 48 ${b-76} L 48 ${b}`,1,'#123528'); louvre(78,b-76,34,36,{damp:0,curtain:'gingham'}); }
    else { cut(rect(80,b-78,27,80,1),C.rust,{lift:.5}); cut(rect(84,b-72,19,26,.7),'#6d2f20',{lift:0}); louvre(24,b-74,36,34,{damp:0}); }
    if(f===0) at(66,b+2,.82,()=>plaiting()); if(f===1){ washing(8,b-84,126,b-80,[['cloth','lattice'],['shirt','school'],['skirt',C.yellow],['cloth','comb'],['shorts',C.blue]],.8); }
    // floor slab and rails: welded pipe above, cast block wall below
    cut(rect(-6,b,W+8,9,1.6),C.stone,{lift:1.1}); streak(20,b+9,14,38,.2); streak(96,b+9,20,52,.16);
    if(f===0){ for(const y of [-40,-27,-14]) cut(rect(6,b+y,120,2.6,.8),C.blue,{lift:.7}); for(const x of [6,44,84,123]) cut(rect(x,b-42,3,43,.6),C.blue,{lift:.7}); }
    else { cut(rect(6,b-38,120,38,1.4),'#e3d1a6',{lift:1}); for(let i=0;i<8;i++) for(let q=0;q<2;q++) cut(`M ${17+i*14} ${b-33+q*16} L ${22+i*14} ${b-26+q*16} L ${17+i*14} ${b-19+q*16} L ${12+i*14} ${b-26+q*16} Z`,'#5a3a2c',{lift:0}); cut(rect(3,b-42,126,5,1),C.stone,{lift:.7}); streak(40,b-36,16,30,.18);}
    louvre(148,b-84,56,46,{bars:f===1}); if(f===0){ cut(rect(212,b-52,40,24,1),'#ddd2b8',{lift:.9}); cut(oval(224,b-40,8,8),'#6d665c',{lift:0}); pen(`M 222 ${b-28} C 220 ${b-10} 228 ${b} 224 ${b+40}`,1.2,C.black);} }
  // years of rain: mould from the roof down and off every slab
  dirt(`M 122 -404 L 146 -404 L 142 -340 L 146 -300 L 136 -282 L 128 -330 Z`,.2); dirt(`M 206 -404 L ${W} -404 L ${W} -330 L ${W-10} -352 L 214 -366 Z`,.2); dirt('M 126 -268 L 236 -268 L 236 -256 L 214 -246 L 206 -258 L 170 -250 L 150 -238 L 140 -254 L 126 -250 Z',.22); dirt('M 0 -268 L 10 -268 L 9 -190 L 5 -160 L 0 -176 Z',.24);
  cut('M 128 -300 L 142 -306 L 146 -290 L 138 -278 L 129 -284 Z',C.earth,{lift:0,tex:'brush'}); cut('M 216 -196 L 236 -204 L 236 -170 L 222 -172 Z','#b3a07f',{lift:0,tex:'brush'});
  pen('M 208 -404 C 206 -340 210 -290 207 -230 C 206 -200 214 -180 212 -160',1.1); pen('M 128 -404 C 130 -360 126 -330 129 -276',.9);
  // repairs
  cut('M 158 -166 L 206 -172 L 212 -158 L 196 -148 L 164 -150 Z',C.stone,{lift:0,a:.85,tex:'brush'});
}
function goods(x,y,w,seed,h=13){ const r=rng(seed); let cx=x; const cs=[C.yellow,C.green,C.rust,C.cream,C.blue,'#b0623f']; while(cx<x+w-4){ const gw=5+r()*8, gh=h*(.6+r()*.5), c=cs[Math.floor(r()*6)]; cut(rect(cx,y-gh,gw,gh,.8),c,{lift:.35}); cut(rect(cx+1,y-gh*.66,gw-2,gh*.26,.5),cs[Math.floor(r()*6)],{lift:0}); cx+=gw+.8; } }
function sachets(x,y,n,a,b){ for(let i=0;i<n;i++){ cut(rect(x+(i%2)*.8,y+i*7.6,10,7.8,.9),a,{lift:.6}); cut(rect(x+2+(i%2)*.8,y+2.2+i*7.6,6,3,.5),b,{lift:0}); } }
function carton(x,y,w,h,mark,open){ cut(rect(x,y-h,w,h,1.6),'#b98a5c',{lift:.9}); pen(`M ${x+1} ${y-h*.55} L ${x+w-1} ${y-h*.55}`,.7,'#7b5636'); cut(rect(x+w*.24,y-h*.72,w*.5,h*.38,1),mark,{lift:0,a:.85}); if(open){ cut(`M ${x} ${y-h} L ${x-8} ${y-h-9} L ${x+w*.3} ${y-h-8} L ${x+w*.4} ${y-h} Z`,'#c79a6c',{lift:.6}); cut(`M ${x+w*.6} ${y-h} L ${x+w*.72} ${y-h-9} L ${x+w+8} ${y-h-6} L ${x+w} ${y-h} Z`,'#c79a6c',{lift:.6}); } }
function shop(o={}){ // provisions under the flats, zinc lean-to on poles that were trees
  cut(rect(14,-122,214,122,1),C.black,{lift:0}); cut(rect(14,-122,214,122,1),'#5a3a2c',{lift:0,a:.4,tex:'none'});
  for(const y of [-86,-60,-34]){ goods(24,y,92,100+y,16); goods(124,y,98,200+y,16); cut(rect(20,y,204,4,1),'#8b6a4a',{lift:.5}); }
  
  // counter with bread and bottles
  cut(rect(120,-34,96,36,1.4),'#7d5a3f',{lift:1.1,tex:'brush',ta:90}); cut(rect(114,-40,108,7,1.4),'#9a7450',{lift:.8,tex:'brush',ta:0}); for(let i=0;i<4;i++) cut(`M ${124+i*13} -40 C ${123+i*13} -53 ${135+i*13} -53 ${135+i*13} -40 Z`,'#cf9444',{lift:.6}); for(let i=0;i<4;i++){ const x=184+i*9; cut(`M ${x} -40 L ${x} -53 L ${x+2.4} -57 L ${x+2.4} -61 L ${x+4.6} -61 L ${x+4.6} -57 L ${x+7} -53 L ${x+7} -40 Z`,i%2?C.rust:'#cf7a34',{lift:.5}); }
  if(!o.noKeeper) at(o.kx??88,4,.25,()=>keeper({talk:true,tilt:-4})); carton(20,2,34,26,C.green,true); carton(24,-24,28,20,C.blue,false); carton(196,4,38,28,C.yellow,true);
  // lean-to
  cut('M 6 4 L 11 4 L 12 -120 L 5 -120 Z','#6b5646',{lift:1,tex:'brush',ta:90}); cut('M 128 6 L 133 6 L 129 -118 L 124 -118 Z','#6b5646',{lift:1,tex:'brush',ta:90});
  for(const [x,n,a,b] of [[30,6,C.yellow,C.rust],[44,7,C.blue,C.cream],[62,5,C.green,C.yellow],[142,6,C.rust,C.cream],[158,7,C.cream,C.green],[176,5,C.blue,C.yellow]]) sachets(x,-118,n,a,b);
  cut('M -12 -126 L 244 -132 L 244 -118 L -12 -112 Z','#8b6a4a',{lift:1.2,tex:'brush',ta:0}); zinc(-18,-154,268,30,{sheet:30,slope:-6});
  // the board: OÚNJẸ, brushed on tin
  at(18,-120,1,-1.6,()=>{ cut(rect(0,-46,104,42,1.6),C.cream,{lift:1.3}); cut('M 0 -46 L 104 -46 L 104 -42 L 0 -42 Z',C.rust,{lift:0}); cut('M 0 -8 L 104 -8 L 104 -4 L 0 -4 Z',C.rust,{lift:0}); lettering(['O',"U'",'N','J','E.'],13,-14,19,{col:C.blue,drop:C.yellow,gap:13,squeeze:1}); dirt('M 2 -20 L 12 -6 L 2 -5 Z',.3,C.rust); streak(84,-42,10,30,.2); }); }

// ---- the old one-storey house, tailor's room at the front
function tailor(){ const S='coffee', s=SK[S]; cut('M -15 0 C -20 -34 -14 -54 -6 -60 L 12 -60 C 20 -50 22 -30 20 0 Z','keys',{lift:.7,cs:.5}); cut('M -2 -66 L 7 -68 L 9 -56 L -3 -56 Z',s[1],{lift:0}); at(1,-61,.19,14,()=>headP({sk:S,shut:true,hair(){ cut('M -41 -58 C -45 -94 -12 -108 12 -102 C 24 -99 30 -92 32 -84 C 14 -84 0 -74 -6 -58 L -14 -44 L -26 -36 C -36 -42 -40 -50 -41 -58 Z',HAIR,{lift:.3}); }})); pen('M -6 -56 C -8 -44 -6 -34 -7 -22',1.8,C.yellow); pen('M 9 -56 C 13 -46 10 -36 12 -26',1.8,C.yellow); cut(limb(12,-46,26,-28,5.4,4),'keys',{lift:.5,cs:.5}); cut(limb(26,-28,40,-27,3.4,2.8),s[0],{lift:.4}); }
function oldHouse(o={}){ const W=o.w||216;
  cut(`M -4 0 L ${W} 2 L ${W+2} 18 L -6 18 Z`,C.stone,{lift:.9,tex:'brush'}); for(let i=0;i<9;i++) cut(oval(8+i*W/9,10,8+(i%3)*2,5),i%2?'#857a6d':'#c0ab8c',{lift:.3});
  cut(rect(0,-124,W,126,1.6),o.wall||C.yellow,{lift:1.1,tex:'brush',ta:90});
  // damp to knee height, fallen render
  dirt(`M 0 -34 L ${W*.12} -46 L ${W*.24} -30 L ${W*.4} -42 L ${W*.52} -26 L ${W*.7} -44 L ${W*.86} -30 L ${W} -40 L ${W} 0 L 0 0 Z`,.34); dirt(`M 0 -18 L ${W*.3} -24 L ${W*.62} -14 L ${W} -22 L ${W} 0 L 0 0 Z`,.26);
  cut('M 4 -104 L 26 -110 L 34 -92 L 22 -76 L 8 -82 Z',C.earth,{lift:0,tex:'brush'}); cut(`M ${W-26} -70 L ${W-4} -78 L ${W-2} -52 L ${W-18} -46 Z`,C.earth,{lift:0,tex:'brush'}); streak(60,-122,18,34,.22); streak(W*.7,-122,14,46,.18);
  // door with the tailor at his machine
  cut(rect(98,-92,52,93,1),'#5c3526',{lift:.7}); cut(rect(103,-87,42,88,1),C.black,{lift:0}); if(!o.plain) washing(103,-80,146,-81,[['shirt','keys'],['shirt',C.cream],['shirt',C.green]],.62);
  if(!o.plain) at(116,2,.95,()=>tailor()); if(!o.plain) at(134,2,1,()=>{ cut('M -10 -26 L 34 -27 L 34 -22 L -10 -21 Z','#8b6a4a',{lift:.8}); pen('M -6 -22 L -4 0',2,C.black); pen('M 30 -22 L 28 0',2,C.black); pen('M -4 -6 L 28 -7',1.4,C.black); cut('M 4 -27 L 4 -36 L 8 -40 L 26 -40 L 28 -27 L 23 -27 L 22 -34 L 10 -34 L 10 -27 Z',C.black,{lift:.6}); cut(oval(29,-34,5.6,5.6),C.black,{lift:.5}); cut(oval(29,-34,2.6,2.6),C.stone,{lift:0}); cut('M -8 -27 L 6 -28 L 4 -8 L -12 -4 Z','fans',{lift:.8,cs:.45}); });
  if(o.plain){ cut('M 103 -86 L 145 -86 L 143 -30 L 138 -6 L 122 -10 L 104 -4 Z','comb',{lift:.6,cs:.6}); pen('M 118 -84 C 117 -60 120 -40 118 -12',1,'#0f3327'); pen('M 131 -84 C 132 -60 128 -40 130 -10',1,'#0f3327'); cut('M 150 -12 L 196 -13 L 196 -8 L 150 -7 Z','#8b6a4a',{lift:.8}); pen('M 156 -8 L 154 2',2.2,'#5c4a3a'); pen('M 190 -8 L 192 2',2.2,'#5c4a3a'); cut('M 160 -12 L 158 -26 L 184 -27 L 181 -12 Z',C.green,{lift:.7}); }
  shutter(40,-88,40,46,o.plain?'#7e3a27':C.green); if(W>190) shutter(166,-88,34,44);
  if(o.plain) lettering(['E.',' ','K',"A'",'A`','B','O.`'],14,-101,11,{col:C.blue,gap:14,a:.9}); else lettering(['A','S.','O.'],W>190?160:42,-97,15,{col:C.black,gap:11,stencil:C.yellow,a:.9}); if(!o.plain) pen(W>190?'M 158 -92 L 206 -93':'M 42 -92 L 86 -93',1.2,C.rust);
  // roof
  cut(`M -16 -126 L ${W+14} -122 L ${W+14} -116 L -16 -119 Z`,'#5c3526',{lift:1}); zinc(-20,-166,W+38,42,{sheet:23,lean:-30,slope:3});
  if(!o.plain) for(const [x,y] of [[52,-150],[70,-148]]) { cut(oval(x,y,12,5.4),C.black,{lift:.9}); cut(oval(x,y-.6,6,2.2),'#7e3a27',{lift:0}); }
}
function drums(){ for(const [x,h,lid] of [[0,60,0],[36,56,1]]){ cut(`M ${x} -2 C ${x-3} ${-h*.5} ${x-2} ${-h*.8} ${x+2} ${-h} L ${x+28} ${-h} C ${x+33} ${-h*.8} ${x+33} ${-h*.5} ${x+30} -2 Z`,x?'#1a3a84':C.blue,{lift:1.1}); for(const q of [.33,.66]) pen(`M ${x-1} ${-h*q} L ${x+31} ${-h*q-1}`,1.3,'#1a2a52'); cut(rect(x,-h-4,30,5,1),lid?'#7d5a3f':C.black,{lift:.7}); } cut('M 34 -61 L 32 -74 L 72 -75 L 68 -61 Z',C.black,{lift:.9}); cut(rect(30,-77,44,4,1),'#3f3735',{lift:.4});
  for(const [x,y] of [[-30,2],[-52,5]]) at(x,y,1,x<-40?-3:2,()=>{ cut('M 0 0 L 0 -26 L 5 -33 L 10 -33 L 12 -30 L 19 -30 L 20 0 Z',C.yellow,{lift:1}); cut('M 5 -33 L 10 -33 L 10 -37 L 5 -37 Z',C.rust,{lift:.4}); cut('M 12 -26 L 17 -26 L 17 -21 L 12 -21 Z','#8a6417',{lift:0}); pen('M 3 -14 L 17 -14',1,'#9a7420'); }); }

// ---- Abeokuta taxi: dark green, two yellow lines, one cream; tailgate borrowed from a blue one
function taxi(o={}){
  dirt('M -10 -4 L 268 -6 L 280 4 L 0 7 Z',.38);
  // cabin
  cut('M 4 -48 L 22 -84 C 28 -96 36 -99 50 -99 L 160 -101 C 172 -100 180 -96 188 -88 L 216 -54 Z',C.green,{lift:1.1});
  cut('M 48 -55 L 56 -88 L 118 -91 L 118 -55 Z',C.cream,{lift:.4}); cut('M 122 -90 L 160 -91 C 168 -91 174 -87 180 -80 L 200 -55 L 122 -55 Z',C.cream,{lift:.4});
  cut('M 53 -56 L 60 -84 L 115 -87 L 115 -56 Z','#3a3231',{lift:0}); cut('M 14 -56 L 28 -84 L 44 -87 L 36 -56 Z',C.black,{lift:.3}); for(const y of [-62,-66,-70,-74]) pen(`M 22 ${y} L 37 ${y-.6}`,.9,'#57504b'); pen('M 72 -86 L 70 -56',1.6,C.cream); cut('M 125 -86 L 159 -87 C 166 -87 171 -83 176 -77 L 194 -56 L 125 -56 Z','#3a3231',{lift:0}); cut('M 74 -62 L 96 -86 L 106 -86 L 84 -58 Z',C.stone,{lift:0,a:.32,tex:'none'});
  // the man inside, elbow out
  if(!o.empty){ cut('M 132 -56 C 130 -68 136 -74 146 -74 C 158 -74 162 -66 162 -56 Z','plaid',{lift:.4,cs:.5}); at(148,-71,.155,4,()=>headP({sk:'bark',under(){ cut('M -8 -36 C 0 -14 14 -6 30 -10 L 35 -2 C 28 6 4 4 -8 -12 Z',HAIR,{lift:0,a:.55}); },extra(){ cut('M -44 -66 C -50 -102 -18 -116 10 -110 C 34 -108 46 -98 60 -80 C 30 -84 -10 -78 -44 -66 Z',C.stone,{lift:.5}); }})); cut(rect(84,-74,14,19,2),'#6d665c',{lift:.3}); }
  cut(rect(116,-91,6,38,.8),C.green,{lift:.5});
  // body
  cut('M 6 -14 L 4 -46 C 6 -54 16 -56 44 -57 L 216 -58 C 240 -56 256 -50 262 -40 L 266 -16 L 262 -10 L 10 -10 Z',C.green,{lift:1.3,tex:'brush',ta:0}); cut('M 3 -46 L 9 -57 L 20 -57 L 19 -30 L 4 -28 Z',C.blue,{lift:.4});
  for(const y of [-46,-41]) cut(`M 21 ${y+.6} L 252 ${y-1.6} L 254 ${y+.8} L 21 ${y+3} Z`,C.yellow,{lift:0}); cut('M 8 -33 L 262 -35 L 262 -31 L 8 -28.6 Z',C.cream,{lift:0}); cut('M 8 -26 L 263 -28 L 263 -23 L 8 -21 Z',C.black,{lift:.4});
  pen('M 119 -56 C 118 -40 120 -24 119 -12',1.1,'#0e2c22'); pen('M 200 -56 C 206 -40 204 -26 198 -12',1.1,'#0e2c22'); pen('M 62 -56 C 56 -44 60 -30 66 -20',1.1,'#0e2c22'); cut(rect(96,-52,13,3.6,.5),C.black,{lift:.4}); cut(rect(176,-52,13,3.6,.5),C.black,{lift:.4});
  cut('M 206 -20 L 232 -24 L 236 -14 L 212 -11 Z','#2f6a50',{lift:0}); dirt('M 10 -16 L 120 -18 L 262 -18 L 262 -10 L 10 -10 Z',.5,C.earth);
  // ends: patched bumper, lamps, flag strip
  cut('M 252 -24 L 270 -24 L 271 -12 L 250 -9 Z',C.black,{lift:.8}); cut('M -2 -26 L 12 -26 L 14 -10 L 0 -12 Z','#6d665c',{lift:.8}); for(const [i,c] of [C.green,C.cream,C.green].entries()) cut(rect(256+i*3,-23,3.2,12,.4),c,{lift:0}); cut('M 250 -45 L 262 -41 L 264 -31 L 252 -32 Z','#e9dfca',{lift:.4}); cut('M 252 -31 L 264 -30 L 264 -26 L 252 -26 Z','#cf7a34',{lift:.3}); cut(rect(3,-46,6,15,1),C.rust,{lift:.4});
  cut('M 188 -62 L 199 -63 L 200 -54 L 190 -54 Z',C.black,{lift:.6}); pen('M 190 -88 L 226 -124',1.2,C.black);
  for(const [x,c] of [[58,C.cream],[220,'#8fb59f']]){ cut(`M ${x-24} -12 C ${x-24} -44 ${x+24} -44 ${x+24} -12 Z`,'#1c1716',{lift:0}); cut(oval(x,-13,18,18),C.black,{lift:.8}); cut(oval(x,-13,10.4,10.4),c,{lift:.4}); for(let k=0;k<5;k++) cut(oval(x+Math.cos(k*1.257)*6.4,-13+Math.sin(k*1.257)*6.4,1.8,1.8),'#3a3231',{lift:0,jag:.4}); }
}
function hawker(){ // from behind: tray of oranges on her head, baby tied low, wrapper and T-shirt nothing alike
  const S='coffee', s=SK[S]; at(0,0,1,0,()=>{ slipper(-20,-2,S,C.rust,0,.95); slipper(14,0,S,C.rust,0,.95); cut(limb(-16,-60,-18,-14,13,8),s[0],{lift:.4}); cut(limb(18,-60,20,-14,13,8),s[0],{lift:.4});
    cut('M -42 -196 L 40 -198 C 56 -150 54 -90 46 -36 L 10 -30 L -44 -34 C -58 -90 -60 -150 -42 -196 Z','feather',{lift:1.1,ca:6,cs:.9}); cut('M 6 -196 L 24 -197 C 34 -140 34 -90 30 -32 L 10 -30 C 14 -90 14 -140 6 -196 Z','feather',{lift:.9,ca:-10,cs:.9});
    cut(limb(40,-280,66,-330,12,9),s[0],{lift:.6}); cut(limb(66,-330,44,-388,9,7),s[0],{lift:.6}); cut(limb(-42,-276,-62,-224,12,9),s[0],{lift:.6}); cut(limb(-62,-224,-56,-180,9,6),s[0],{lift:.6}); hand(-56,-180,4,S,.9);
    cut('M -44 -298 C -20 -312 20 -312 42 -298 C 46 -262 46 -230 42 -192 L -44 -190 C -48 -230 -48 -262 -44 -298 Z',C.green,{lift:1}); cut('M -34 -300 C -50 -298 -60 -280 -72 -250 L -46 -240 Z',C.green,{lift:.8}); cut('M 30 -302 C 48 -304 62 -314 74 -322 L 64 -346 L 44 -334 Z',C.green,{lift:.8});
    cut('M -48 -268 C -20 -276 22 -276 46 -266 C 52 -240 50 -214 44 -196 C 20 -184 -20 -184 -46 -196 C -52 -220 -52 -246 -48 -268 Z','fans',{lift:1.2,ca:-4,cs:.8}); cut(limb(-44,-212,-66,-196,8,6),SK.clay[0],{lift:.5}); cut(limb(42,-212,64,-198,8,6),SK.clay[0],{lift:.5}); at(6,-262,.46,8,()=>{ cut(oval(0,-34,34,36),SK.clay[0],{lift:.6}); cut('M -34 -34 C -38 -74 34 -78 34 -36 C 26 -20 -24 -18 -34 -34 Z',HAIR,{lift:.3}); ear(34,-30,SK.clay,-1); });
    cut('M -10 -330 L 14 -330 L 16 -304 L -12 -304 Z',s[1],{lift:0}); at(2,-322,.56,0,()=>{ cut('M -30 -20 C -44 -50 -38 -96 0 -100 C 38 -96 44 -50 30 -20 C 18 -4 -18 -4 -30 -20 Z',s[0],{lift:.6}); cut('M -38 -36 C -50 -100 50 -100 38 -36 C 20 -26 -20 -26 -38 -36 Z',C.blue,{lift:.8}); cut('M -8 -44 C 8 -52 20 -42 18 -30 C 10 -16 0 -10 -10 -14 C -16 -26 -16 -38 -8 -44 Z',C.blue,{lift:.8}); ear(-36,-34,s); });
    cut(oval(2,-383,26,7),'gingred',{lift:.7,cs:.6}); for(const [x,y] of [[-46,-398],[-24,-400],[0,-399],[24,-400],[46,-398],[-34,-412],[-11,-414],[12,-414],[35,-412],[-20,-426],[2,-428],[24,-426]]) cut(oval(x,y,12.5,12),(x*7+y)%3?'#d08a2c':'#8a9a3f',{lift:.6}); cut('M -72 -400 C -40 -392 44 -392 76 -400 L 66 -386 C 30 -380 -30 -380 -62 -386 Z',C.stone,{lift:1}); hand(45,-384,170,S,.8,'grip'); }); }
function pupil(shirt,low,sk,hair,bag,girlie){ const s=SK[sk]; // walking away
  cut(limb(-9,-80,-10,-12,8,5.4),s[0],{lift:.4}); cut(limb(10,-80,14,-22,8,5.4),s[0],{lift:.4}); cut(rect(-16,-30,12,20,1),C.cream,{lift:.4}); cut(rect(8,-38,12,18,1),C.cream,{lift:.4}); cut(rect(-18,-11,16,9,1),C.black,{lift:.6}); cut('M 7 -20 L 21 -22 L 20 -8 L 9 -8 Z',C.black,{lift:.6});
  cut(girlie?'M -24 -142 L 24 -142 L 36 -70 L -36 -69 Z':'M -26 -142 L 26 -142 L 31 -82 L 4 -80 L 0 -104 L -4 -80 L -31 -82 Z',low,{lift:.9}); cut(limb(-28,-186,-38,-128,8,5),s[0],{lift:.5}); cut(limb(28,-186,40,-132,8,5),s[0],{lift:.5}); cut('M -26 -200 C -8 -208 10 -208 26 -200 L 46 -168 L 30 -158 L 29 -138 L -29 -138 L -30 -158 L -45 -166 Z',shirt,{lift:.9,cs:.7}); cut('M -24 -196 C -8 -204 10 -204 24 -196 L 28 -118 C 12 -108 -12 -108 -27 -118 Z',bag,{lift:1.2}); cut('M -20 -152 L 21 -153 L 23 -122 C 10 -115 -10 -115 -22 -122 Z','#3f3735',{lift:.5}); pen('M -18 -158 L 18 -159',1.4,C.stone);
  cut(rect(-8,-216,16,16,1),s[1],{lift:0}); at(0,-208,.5,girlie?6:-8,()=>{ cut('M -32 -20 C -46 -50 -40 -100 0 -103 C 40 -100 46 -50 32 -20 C 18 -4 -18 -4 -32 -20 Z',s[0],{lift:.6}); ear(-38,-40,s); at(38,-40,1,0,()=>ear(0,0,s),true); hair(s); }); }
const lowcut=()=>cut('M -36 -34 C -48 -104 48 -104 37 -34 C 22 -22 -22 -22 -36 -34 Z',HAIR,{lift:.4});
const rows=s=>{ cut('M -36 -30 C -50 -106 50 -106 37 -30 C 22 -14 -22 -14 -36 -30 Z',HAIR,{lift:.4}); for(const x of [-24,-12,0,12,24]) pen(`M ${x*1.2} -84 C ${x*1.4} -60 ${x} -40 ${x*.7} -20`,1.8,s[0]); for(const x of [-14,-4,6,15]) cut(limb(x,-20,x*1.3,6,4,2.4),HAIR,{lift:.4}); };
function dog(){ // sitting, thin, minding its own business
  const w='#e3d4b4', t='#b0623f'; cut('M 20 -6 C 34 -8 46 -2 50 6 L 46 7 C 38 2 28 0 18 2 Z',t,{lift:.5}); cut('M -8 -58 C 6 -60 14 -48 20 -34 C 28 -26 32 -10 26 2 L 4 3 C -6 -8 -12 -30 -14 -46 Z',w,{lift:.9}); cut('M 0 -58 C 10 -56 16 -46 20 -34 L 12 -22 C 4 -28 -2 -44 0 -58 Z',t,{lift:0});
  cut('M 6 -14 C 14 -24 28 -20 28 -6 C 28 0 24 4 16 4 L -2 4 L 0 0 L 10 -1 Z',w,{lift:.6}); cut('M -12 -46 L -2 -44 L -1 -20 L -3 2 L -12 3 L -12 0 L -8 -2 L -9 -20 Z',w,{lift:.6}); cut('M -17 -42 L -9 -40 L -10 -18 L -13 2 L -22 3 L -21 0 L -17 -2 L -17 -20 Z',w,{lift:.5});
  cut('M -16 -46 C -20 -60 -16 -74 -6 -76 C 4 -78 10 -70 8 -60 C 6 -52 0 -46 -6 -42 Z',w,{lift:.8}); cut('M -10 -76 C -18 -78 -24 -72 -26 -68 L -40 -64 C -42 -61 -41 -58 -38 -58 L -24 -56 C -18 -54 -12 -56 -8 -62 Z',w,{lift:.7}); cut('M -14 -77 C -6 -80 6 -76 9 -66 L 4 -58 C -2 -66 -8 -68 -14 -66 Z',t,{lift:0}); cut('M -4 -76 C 4 -76 14 -70 14 -60 C 8 -58 2 -62 -4 -68 Z','#8a4a30',{lift:.6}); cut('M -42 -65 L -37 -66 L -37 -61 L -41 -60 Z',C.black,{lift:0}); cut(oval(-21,-69,1.5,1.6),C.black,{lift:0,jag:.4}); pen('M -39 -58.6 L -27 -60',.8,'#5a4a3a'); }
function mast(h){ for(const d of [`M -9 0 L -2 ${-h}`,`M 9 0 L 2 ${-h}`]) pen(d,1.8,C.rust); const n=Math.round(h/16); for(let i=0;i<n;i++){ const a=9-7*i/n,b=9-7*(i+1)/n,y=-h*i/n,z=-h*(i+1)/n; pen(`M ${-a} ${y} L ${b} ${z}`,.9,i%4<2?C.cream:C.rust); pen(`M ${a} ${y} L ${-b} ${z}`,.9,i%4<2?C.cream:C.rust); } for(const [x,y] of [[-6,.9],[5,.86],[-5,.76]]) cut(oval(x,-h*y,4,5),C.cream,{lift:.6}); pen(`M 0 ${-h} L 0 ${-h-16}`,1.2,C.black); }
function stones(seed,x,y,w,h,n){ const r=rng(seed); let X=x,Y=y; for(let i=0;i<n;i++){ if(i%6===0){ X=x+r()*w; Y=y+r()*h; } const g=()=>(r()+r()+r()-1.5); at(X+g()*46,Math.min(y+h,Math.max(y,Y+g()*13)),.4+r()*r()*1.6,r()*180,()=>cut('M -2 -1 L 1 -1.6 L 2.4 .4 L .6 1.6 L -1.8 1.2 Z',['#b98a5c','#7e3a27','#dcc39c','#8f8274','#a9684a'][Math.floor(r()*5)],{lift:.35,tex:'none'})); } }
const nylon=(x,y,k,a)=>at(x,y,k,a,()=>{ cut('M -9 2 L -6 -5 L 0 -3 L 4 -7 L 9 -2 L 7 4 L 0 3 L -4 6 Z',C.black,{lift:.6}); pen('M -4 -1 L 4 0',.8,'#6d665c'); });
function bush(x,y,w,h,seed,c){ const r=rng(seed); let d=`M ${x} ${y} `; const n=Math.round(w/9); for(let i=0;i<=n;i++) d+=`L ${(x+w*i/n+(r()-.5)*5).toFixed(1)} ${(y-h*(.45+.55*Math.sin(3.14*i/n))*(.7+r()*.5)).toFixed(1)} `; cut(d+`L ${x+w} ${y} Z`,c||C.green,{lift:.8}); }
function okada(){ // rider and passenger; the helmet rides on the mirror
  dirt('M -58 0 L 62 -2 L 66 4 L -56 5 Z',.36); for(const x of [-42,44]){ cut(oval(x,-19,19,19),C.black,{lift:.7}); cut(oval(x,-19,13.5,13.5),'#b98a68',{lift:0}); for(let k=0;k<4;k++) pen(`M ${x-Math.cos(k*.785)*13} ${-19-Math.sin(k*.785)*13} L ${x+Math.cos(k*.785)*13} ${-19+Math.sin(k*.785)*13}`,.7,C.cream); cut(oval(x,-19,4,4),C.stone,{lift:.3}); }
  cut('M -44 -20 L -10 -30 L 14 -28 L 18 -14 L -8 -12 Z','#57504b',{lift:.5}); cut(limb(-8,-10,-60,-14,2.4,3.4),C.stone,{lift:.5}); cut(limb(44,-20,28,-62,2.8,2.4),C.stone,{lift:.5}); cut('M -52 -50 L 2 -52 L 4 -44 L -50 -42 Z',C.black,{lift:.6}); cut('M 0 -50 C 6 -60 24 -60 32 -50 L 28 -38 L 2 -38 Z',C.rust,{lift:.7}); cut('M -56 -40 L -30 -42 L -24 -36 C -36 -36 -50 -34 -60 -28 Z',C.rust,{lift:.5}); cut('M 36 -44 C 48 -46 60 -40 64 -30 C 54 -36 46 -36 36 -36 Z',C.rust,{lift:.5}); cut(oval(34,-58,6,6),C.cream,{lift:.6}); pen('M 26 -64 L 16 -70',2.2,C.black);
  // passenger in a long green hijab, sitting across
  cut('M -44 -50 L -20 -52 L -14 -12 L -36 -10 Z','wheels',{lift:.6,cs:.5}); cut('M -34 -10 L -20 -11 L -14 -4 L -32 -4 Z',SK.clay[0],{lift:.4}); cut('M -50 -52 C -54 -80 -48 -104 -36 -122 C -30 -128 -20 -124 -18 -112 C -12 -92 -12 -70 -10 -52 C -22 -44 -40 -46 -50 -52 Z',C.green,{lift:.8}); at(-29,-103,.16,4,()=>{ cut(OUT.prof,SK.clay[0],{lift:.3}); pen('M 15 -53 L 27 -56',2.4); pen('M 27 -18 L 37 -18',2); cut('M -46 -20 C -54 -92 -20 -114 14 -108 C 28 -104 34 -92 32 -82 C 12 -84 6 -60 8 -30 C 10 -16 20 -4 30 4 L -20 6 Z',C.green,{lift:.4}); });
  // rider
  cut(limb(-2,-52,20,-40,7,6),C.blue,{lift:.6}); cut(limb(20,-40,8,-14,5.6,4.4),C.blue,{lift:.6}); cut('M 2 -14 L 12 -14 L 20 -7 L 2 -7 Z',SK.night[0],{lift:.4}); cut('M -12 -52 C -14 -76 -8 -92 0 -98 L 12 -96 C 18 -84 16 -66 10 -50 Z',C.yellow,{lift:.8}); cut(limb(6,-90,20,-74,5,4),C.yellow,{lift:.6}); cut(limb(20,-74,26,-68,3.4,2.6),SK.night[0],{lift:.4}); cut('M 0 -104 L 9 -102 L 10 -94 L 0 -95 Z',SK.night[1],{lift:0}); at(5,-98,.165,2,()=>headP({sk:'night',hair(){ cut('M -41 -58 C -45 -94 -12 -108 12 -102 C 24 -99 30 -92 32 -84 C 14 -84 0 -74 -6 -58 L -14 -44 L -26 -36 C -36 -42 -40 -50 -41 -58 Z',HAIR,{lift:.3}); }})); cut('M 14 -82 C 14 -94 30 -94 31 -82 L 32 -80 L 13 -80 Z',C.cream,{lift:.7}); }
function litter(list){ for(const [x,y,c,a] of list) at(x,y,1,a,()=>cut('M -4 -2 L 3 -3 L 5 2 L -2 3 Z',c,{lift:.5})); }

// open drain with cast slabs over it where people cross. (x1,y1)-(x2,y2) is the near lip
function gutter(x1,y1,x2,y2,w,slabs){ const sl=(y2-y1)/(x2-x1), Y=x=>y1+(x-x1)*sl;
  cut(`M ${x1} ${y1-w-8} L ${(x1+x2)/2} ${Y((x1+x2)/2)-w-10} L ${x2} ${y2-w-8} L ${x2} ${y2-w} L ${x1} ${y1-w} Z`,C.stone,{lift:.6,tex:'brush'}); cut(`M ${x1} ${y1-w} L ${x2} ${y2-w} L ${x2} ${y2} L ${x1} ${y1} Z`,C.black,{lift:0});
  cut(`M ${x1} ${y1-w} L ${x2} ${y2-w} L ${x2} ${y2-w+7} L ${x1} ${y1-w+6} Z`,'#6d665c',{lift:0,tex:'brush'}); dirt(`M ${x1} ${y1-7} L ${x1+(x2-x1)*.4} ${Y(x1+(x2-x1)*.4)-9} L ${x2} ${y2-6} L ${x2} ${y2} L ${x1} ${y1} Z`,.5,C.green);
  for(const [u,c,a] of [[.08,C.cream,20],[.21,C.blue,-30],[.33,C.cream,50],[.52,C.rust,0],[.58,C.cream,-15],[.9,C.cream,12]]){ const x=x1+(x2-x1)*u; litter([[x,Y(x)-7,c,a]]); }
  cut(`M ${x1} ${y1} L ${x1+(x2-x1)*.3} ${Y(x1+(x2-x1)*.3)-2} L ${x1+(x2-x1)*.62} ${Y(x1+(x2-x1)*.62)+1} L ${x2} ${y2} L ${x2} ${y2+9} L ${x1+(x2-x1)*.5} ${Y(x1+(x2-x1)*.5)+11} L ${x1} ${y1+9} Z`,C.stone,{lift:1,tex:'brush'});
  for(const [x,sw] of slabs){ cut(`M ${x} ${Y(x)-w-13} L ${x+sw} ${Y(x+sw)-w-11} L ${x+sw+5} ${Y(x+sw)+12} L ${x-4} ${Y(x)+11} Z`,'#b3a999',{lift:1.5,tex:'brush'}); cut(`M ${x-4} ${Y(x)+11} L ${x+sw+5} ${Y(x+sw)+12} L ${x+sw+4} ${Y(x+sw)+18} L ${x-3} ${Y(x)+16} Z`,'#7a7064',{lift:.7}); pen(`M ${x+sw*.3} ${Y(x)-w-12} L ${x+sw*.42} ${Y(x)-w*.4} L ${x+sw*.36} ${Y(x)+10}`,1.1,'#574c42'); dirt(`M ${x+sw*.6} ${Y(x)-w-10} L ${x+sw*.9} ${Y(x)-w-8} L ${x+sw*.8} ${Y(x)-4} L ${x+sw*.62} ${Y(x)-10} Z`,.2); } }
// what is left of the tar
function tar(d){ cut(d,'#8f8274',{lift:0,tex:'grit',jag:2.4}); }
function weeds(x,y,k=1){ at(x,y,k,()=>{ for(const [a,l] of [[-50,13],[-24,18],[4,21],[26,15],[52,12]]) at(0,0,1,a,()=>cut(`M -2 0 C -3 ${-l*.5} -1 ${-l*.8} 0 ${-l} C 2 ${-l*.7} 3 ${-l*.4} 2 0 Z`,a%4?'#2f6a50':'#5f8f5a',{lift:.4})); }); }

// table of pepper and tomatoes cut off by the edge of the page; small heaps, one heap one sale
function table(w=170){ const r=rng(12); cut(rect(-4,-46,w,60,2),'#6b4c36',{lift:1.4,tex:'brush',ta:0}); cut(`M -6 -62 L ${w-6} -64 L ${w+4} -44 L -6 -42 Z`,'#9a7450',{lift:1.2,tex:'brush',ta:0}); pen(`M -4 -54 L ${w} -56`,1,'#5c3f2b'); cut(`M 2 -61 L ${w-22} -63 L ${w-14} -46 L 4 -45 Z`,'#c9ab80',{lift:.4});
  const pep=(x,y,c)=>at(x,y,1,r()*360,()=>{ cut('M -5 0 C -5 -5 4 -5.5 6 -1 C 7 2 3 5 -1 4.6 C -4 4 -5 2 -5 0 Z',c,{lift:.5}); pen('M 5.5 -1 L 8 -2.4',1.1,'#2f6a50'); });
  for(let i=0;i<4;i++){ const x=20+i*37,y=-58+(i%2)*3; cut(`M ${x-17} ${y} L ${x+17} ${y-1} L ${x+13} ${y+11} C ${x+5} ${y+14} ${x-6} ${y+14} ${x-13} ${y+11} Z`,i%2?C.blue:C.cream,{lift:.9}); cut(`M ${x-18} ${y-1} L ${x+18} ${y-2} L ${x+18} ${y+1} L ${x-18} ${y+2} Z`,i%2?C.cream:C.blue,{lift:.4}); const col=[['#a8361f','#b8482a','#96452d'],['#cf7a34','#dfae36','#a8361f'],['#a8361f','#8f2e1c','#b8482a'],['#5f8f5a','#8a9a3f','#cf7a34']][i];
    for(const [row,n] of [[0,5],[1,4],[2,2]]) for(let k=0;k<n;k++) pep(x+(k-(n-1)/2)*7.4+r()*2,y-4-row*6.4,col[Math.floor(r()*3)]); } }

// the young man every queue has: hood up at midday, khaki shorts, rubber slides, a customer in no hurry
function youth(){ const S='night', s=SK[S]; slipper(16,-2,S,C.black,0,.98); slipper(-22,0,S,C.black,0,.98);
  cut(limb(18,-120,22,-16,12,7.5),s[0],{lift:.5}); cut(limb(-16,-120,-18,-14,12.5,7.5),s[0],{lift:.6});
  cut('M -36 -210 L 36 -210 C 42 -170 42 -130 38 -100 L 6 -98 L 2 -140 L -4 -96 L -38 -100 C -44 -140 -42 -180 -36 -210 Z','#b39a6c',{lift:1}); cut('M -36 -166 L -14 -164 L -16 -134 L -37 -136 Z','#a58c5e',{lift:.6}); 
  cut('M -36 -312 C -14 -326 18 -326 36 -312 C 48 -280 50 -240 44 -196 C 16 -186 -22 -186 -48 -196 C -52 -240 -50 -284 -36 -312 Z',C.rust,{lift:1.1}); cut('M 10 -240 C 30 -244 42 -238 46 -230 L 44 -204 L 14 -202 Z','#86392a',{lift:.5});
  cut('M -32 -312 C -52 -300 -60 -266 -58 -240 C -46 -222 -20 -214 14 -216 L 18 -234 C -6 -238 -26 -244 -34 -258 Z',C.rust,{lift:1}); for(const d of ['M -50 -262 C -42 -254 -36 -250 -30 -250','M -46 -204 C -20 -198 20 -198 42 -204','M -6 -238 C 2 -232 8 -230 14 -230']) pen(d,1.6,'#5e2a1d');
  at(8,-318,.56,8,()=>headP({sk:S,extra(){ cut('M 6 -100 C 26 -108 38 -92 36 -74 C 24 -82 16 -72 14 -56 C 12 -34 18 -14 34 2 C 10 20 -34 14 -46 -8 C -62 -50 -48 -104 6 -100 Z',C.rust,{lift:.9}); cut('M 10 -92 C 22 -94 30 -86 30 -78 C 18 -80 10 -64 10 -48 C 10 -28 16 -12 28 2 L 14 4 C 0 -20 -4 -70 10 -92 Z','#6d2f20',{lift:0}); }})); }
const bag=(x,y,k,a)=>at(x,y,k,a,()=>{ cut('M -14 3 L -11 -7 L -3 -5 L 3 -10 L 9 -4 L 15 -5 L 13 5 L 3 7 L -5 5 Z','#dcd6c8',{lift:.8}); pen('M -7 -2 L 0 0 L 6 -4',.8,C.stone); pen('M 2 3 L 9 1',.8,C.stone); });
