// People. Local units: a grown man is about 400 high, feet at 0,0, up is minus.
// Each limb is its own piece with its pivot at the joint, so any figure here can be pinned and moved like a card puppet.
const SK={ // sheet, darker sheet, lips
  coffee:['#5b3826','#452819','#7c4038'], bark:['#71462c','#56321f','#8b4a3e'], clay:['#8a5936','#6b4227','#9a5647'], night:['#513730','#38241f','#7d4642'], tan:['#9f6d46','#7e5232','#a7604f'] };
for(const k in SK) SK[k].forEach(c=>SKINS.add(c));
const HAIR='#251d1c', GREY='#b9b2a6';

const OUT={
  q:'M -38 -60 C -41 -92 -12 -103 12 -101 C 32 -99 42 -85 42 -69 C 42 -60 39 -56 41 -48 C 43 -34 38 -18 28 -7 C 21 0 8 2 -2 -3 C -14 -9 -24 -20 -27 -34 C -36 -40 -38 -50 -38 -60 Z',
  kid:'M -41 -56 C -45 -92 -14 -106 10 -103 C 35 -101 46 -84 45 -63 C 45 -55 42 -51 44 -42 C 46 -28 38 -12 27 -5 C 18 1 6 1 -4 -5 C -16 -11 -26 -21 -29 -33 C -38 -38 -41 -46 -41 -56 Z',
  broad:'M -40 -60 C -43 -92 -14 -103 12 -101 C 34 -99 45 -84 44 -66 C 44 -57 42 -53 46 -42 C 49 -27 41 -8 28 0 C 18 5 4 5 -8 -1 C -22 -9 -30 -20 -31 -34 C -38 -40 -40 -50 -40 -60 Z',
  long:'M -36 -62 C -39 -92 -12 -104 11 -102 C 30 -100 39 -86 39 -71 C 39 -62 36 -57 38 -48 C 39 -32 35 -12 27 -1 C 21 6 9 7 0 1 C -12 -7 -22 -20 -25 -35 C -34 -41 -36 -52 -36 -62 Z',
  prof:'M -41 -60 C -45 -92 -14 -104 10 -100 C 27 -97 35 -85 33 -71 C 32 -65 30 -62 32 -57 C 35 -50 38 -46 43 -40 C 46 -35 42 -32 36 -31 C 35 -29 42 -28 42 -23 C 42 -20 38 -19 37 -18 C 42 -17 41 -10 35 -9 C 36 -5 36 1 27 3 C 13 5 -2 -3 -9 -14 C -13 -24 -20 -30 -25 -35 C -36 -42 -40 -50 -41 -60 Z' };
const NOSE={
  round:'M 14 -57 C 16 -48 19 -43 22 -40 C 30 -38 30 -29 24 -28 C 19 -26 13 -26 9 -28 C 4 -30 5 -37 11 -40 C 13 -45 13 -51 14 -57 Z',
  wide:'M 13 -56 C 17 -48 19 -44 23 -41 C 33 -39 33 -28 26 -27 C 20 -24 12 -24 7 -27 C 0 -29 1 -38 9 -41 C 12 -45 12 -50 13 -56 Z',
  small:'M 14 -48 C 16 -42 19 -38 21 -36 C 28 -34 27 -27 22 -26 C 18 -25 13 -25 10 -26 C 5 -28 6 -34 11 -36 C 13 -39 13 -43 14 -48 Z',
  strong:'M 13 -60 C 18 -52 21 -45 25 -40 C 31 -37 30 -28 25 -27 C 19 -25 13 -25 9 -27 C 4 -29 5 -37 10 -40 C 12 -46 12 -54 13 -60 Z' };

function ear(x,y,sk,k=1){ at(x,y,k,0,()=>{ cut('M 3 -9 C -4 -13 -10 -8 -8 0 C -7 7 -3 12 3 9 C 6 4 6 -4 3 -9 Z',sk[0],{lift:.4}); pen('M 1 -5 C -5 -7 -6 0 -2 4',1.1,sk[1]); }); }
// one eye: a sliver of cream, a flat dark disc cut off by the lid, one thick lid line. No shine.
function eye(x,y,w,h,look=0,sk,o={}){
  if(o.shut){ pen(`M ${x-w/2} ${y-1} C ${x-w/4} ${y+h*.6} ${x+w/4} ${y+h*.6} ${x+w/2} ${y-1}`,1.9); return; }
  cut(`M ${x-w/2} ${y+.6} C ${x-w/4} ${y-h*.85} ${x+w/4} ${y-h*.85} ${x+w/2} ${y} C ${x+w/4} ${y+h*.62} ${x-w/4} ${y+h*.62} ${x-w/2} ${y+.6} Z`,'#e6dac4',{lift:0,tex:'none',jag:.5});
  const r=h*.56; cut(`M ${x+look-r} ${y-h*.42} C ${x+look-r*.4} ${y-h*.66} ${x+look+r*.4} ${y-h*.66} ${x+look+r} ${y-h*.42} C ${x+look+r*1.15} ${y+h*.1} ${x+look+r*.6} ${y+h*.5} ${x+look} ${y+h*.5} C ${x+look-r*.6} ${y+h*.5} ${x+look-r*1.15} ${y+h*.1} ${x+look-r} ${y-h*.42} Z`,'#1f1513',{lift:0,tex:'none',jag:.4});
  pen(`M ${x-w/2-.8} ${y+.4} C ${x-w/4} ${y-h*.95} ${x+w/4} ${y-h*.95} ${x+w/2+.8} ${y-.6}`,o.lid||1.7);
  if(o.old) pen(`M ${x-w/2} ${y+h*.9} C ${x-w/5} ${y+h*1.5} ${x+w/5} ${y+h*1.5} ${x+w/2} ${y+h*.8}`,.9,sk[1]);
}
function mouth(kind,sk,y=-17,x=17){
  const l=sk[2], d=sk[1]; at(x,y,1,0,()=>{
    if(kind==='set'){ cut('M -13 0 C -8 -4 -4 -6 -1 -4 C 2 -6 7 -4 11 -1 C 4 1 -6 1 -13 0 Z',d,{lift:0}); cut('M -13 0 C -6 1 4 1 11 -1 C 8 6 3 8 -1 8 C -6 8 -10 5 -13 0 Z',l,{lift:0}); pen('M -14 0 C -6 1.6 4 1.4 12 -1',1.2); }
    if(kind==='smile'){ cut('M -15 -2 C -8 -4 -4 -5 -1 -3.5 C 2 -5 8 -5 13 -4 C 6 1 -7 2 -15 -2 Z',d,{lift:0}); cut('M -15 -2 C -7 2 6 1 13 -4 C 10 5 4 7.5 -1 7.5 C -7 7 -12 3 -15 -2 Z',l,{lift:0}); pen('M -16 -3 C -8 2 6 1.6 14 -5',1.2); }
    if(kind==='talk'){ cut('M -11 -3 C -5 -8 5 -8 10 -4 C 10 5 5 10 -1 10 C -7 10 -11 4 -11 -3 Z',l,{lift:0}); cut('M -7.5 -2 C -3 -4.5 3 -4.5 7 -2.5 C 7 3 3 6 -1 6 C -5 6 -8 2 -7.5 -2 Z','#2a1614',{lift:0}); cut('M -6.5 -2.6 C -3 -4 3 -4 6 -3 L 5.4 -.8 L -6 -.4 Z','#e6dac4',{lift:0,tex:'none'}); }
    if(kind==='grin'){ cut('M -16 -4 C -6 -7 6 -7 14 -6 C 12 6 5 10 -1 10 C -8 9 -14 4 -16 -4 Z',l,{lift:0}); cut('M -12.5 -2.8 C -5 -4 5 -4 11 -3.6 C 9 3 4 5 -1 5 C -6 5 -11 2 -12.5 -2.8 Z','#e9dfca',{lift:0,tex:'none'}); cut('M -2 -3.6 L 1 -3.6 L .6 1.4 L -1.6 1.4 Z','#2a1614',{lift:0,tex:'none'}); }
  });
}
/* o: sk skin, shape, nose, eyes{w,h,y,look}, brow, mouth, back(), hair(), extra() */
function headQ(o){ const sk=SK[o.sk], e=Object.assign({w:12,h:5.6,y:-50,look:1,lid:1.7},o.eyes); o.back&&o.back();
  ear(-29,-44,sk,o.ear||1); cut(OUT[o.shape||'q'],sk[0],{lift:.8});
  o.under&&o.under(sk);
  cut(NOSE[o.nose||'round'],sk[1],{lift:0,a:.72}); pen('M 8 -31 C 9 -28 11 -28 13 -29',1.3); pen('M 19 -29 C 21 -28 23 -28 24.5 -31',1.3);
  eye(-3,e.y,e.w,e.h,e.look,sk,e); eye(30.5,e.y,e.w*.82,e.h,e.look*.9,sk,e);
  const b=o.brow||{}, y=e.y-(b.up??10), t=b.tilt||0, bw=b.w||2.6, bc=b.c||HAIR;
  cut(`M ${-13} ${y+2+t} C -8 ${y-3+t*.5} 0 ${y-3.4} 5 ${y-t*.6} L 5 ${y+bw-t*.6} C 0 ${y-3.4+bw} -8 ${y-2.6+bw+t*.5} -13 ${y+2+t} Z`,bc,{lift:0});
  cut(`M 24 ${y-t*.6} C 29 ${y-3.4} 34 ${y-2.6+t*.4} 38 ${y+2+t} C 34 ${y-2.6+bw+t*.4} 29 ${y-3+bw} 24 ${y+bw-t*.6} Z`,bc,{lift:0});
  mouth(o.mouth||'set',sk,o.my??-17); o.hair&&o.hair(sk); o.extra&&o.extra(sk); }
function headP(o){ const sk=SK[o.sk], y=o.ey??-54; o.back&&o.back(); cut(OUT.prof,sk[0],{lift:.8}); o.under&&o.under(sk);
  cut('M 33 -44 C 27 -42 26 -34 30 -31 C 34 -30 38 -31 41 -32 C 38 -36 36 -40 33 -44 Z',sk[1],{lift:0,a:.7}); pen('M 33 -32.5 C 35 -34 37 -34 38 -33',1.2);
  if(o.shut) pen(`M 15 ${y} C 19 ${y+3} 24 ${y+3} 27 ${y+1}`,1.9); else { cut(`M 16 ${y+1} L 27 ${y-3.6} C 28.4 ${y-1} 28 ${y+1.6} 26 ${y+3} Z`,'#e6dac4',{lift:0,tex:'none',jag:.5}); cut(oval(25,y,2.1,2.9),'#1f1513',{lift:0,tex:'none',jag:.4}); pen(`M 14.5 ${y+1} C 19 ${y-3} 24 ${y-4.6} 28.4 ${y-4.4}`,1.8); }
  cut(`M 11 ${y-8} C 17 ${y-13} 24 ${y-13} 30 ${y-11} L 30 ${y-8.4} C 24 ${y-10} 17 ${y-10} 11 ${y-8} Z`,o.bc||HAIR,{lift:0});
  if(o.open){ cut('M 26 -23 C 32 -27 39 -28 42 -23 L 37 -19 L 40 -13 C 36 -10 30 -13 26 -18 Z',sk[2],{lift:0}); cut('M 28 -20 L 38 -21 L 37 -16 C 33 -15 30 -17 28 -20 Z','#2a1614',{lift:0}); }
  else { cut('M 25 -18 C 30 -23 38 -26 42 -23 C 42 -20 38 -18.6 37 -18 Z',sk[1],{lift:0}); cut('M 25 -18 L 37 -18 C 42 -17 41 -11 36 -11 C 31 -11 27 -14 25 -18 Z',sk[2],{lift:0}); pen('M 24 -18 L 37.5 -18',1.1); }
  o.hair&&o.hair(sk); ear(-8,-43,sk,1.05); o.extra&&o.extra(sk); }

// ---- hands and feet
const hand=(x,y,a,sk,k=1,kind='rest')=>at(x,y,k,a,()=>{ const s=SK[sk];
  if(kind==='rest'){ cut('M -5 -3 C -8 6 -9 14 -7 21 C -6 27 -3 31 1 30 C 5 29 6 24 6 18 L 7 12 C 10 17 13 15 12 10 C 11 4 8 0 5 -3 Z',s[0],{lift:.5}); pen('M -3 17 L -2 27',1,s[1]); pen('M 1 17 L 2 27',1,s[1]); }
  if(kind==='grip'){ cut('M -6 -3 C -10 4 -10 12 -5 16 C 0 19 7 17 9 11 C 10 6 8 0 5 -3 Z',s[0],{lift:.5}); pen('M -6 9 L 1 11',1,s[1]); pen('M -4 13 L 3 14',1,s[1]); }
  if(kind==='point'){ cut('M -5 -3 C -8 5 -8 12 -5 15 L -4 32 C -2 35 1 34 1 31 L 2 16 C 6 16 9 12 9 7 C 9 3 7 -1 5 -3 Z',s[0],{lift:.5}); } });
const slipper=(x,y,sk,col,a=0,k=1)=>at(x,y,k,a,()=>{ const s=SK[sk]; cut('M -13 -2 L 27 -3 C 31 -2 31 3 27 4 L -12 4 C -15 3 -15 0 -13 -2 Z',col,{lift:.7}); cut('M -10 -2 C -11 -9 -7 -16 -3 -17 L 6 -15 C 12 -10 20 -9 25 -6 C 27 -4 26 -2 24 -2 Z',s[0],{lift:.4}); cut('M 5 -13 C 10 -12 14 -8 17 -3 L 11 -2 C 9 -6 6 -9 2 -10 Z',col,{lift:.4}); pen('M 22 -6 L 22 -3',.8,s[1]); });
const shoe=(x,y,a=0,k=1,straps=true)=>at(x,y,k,a,()=>{ cut('M -11 -3 C -12 -9 -8 -13 -4 -13 L 6 -12 C 12 -9 21 -9 23 -3 L 23 2 L -11 2 Z',C.cream,{lift:.4}); cut('M -12 0 L 24 0 C 26 2 25 5 23 5 L -11 5 C -13 4 -13 1 -12 0 Z',C.black,{lift:.6});
  if(straps){ cut('M -11 -8 L -5 -10 L 0 2 L -11 1 Z',C.black,{lift:.3}); cut('M 4 -13 L 10 -11 L 9 1 L 3 1 Z',C.black,{lift:.3}); cut('M 14 -10 L 19 -8 L 18 1 L 13 1 Z',C.black,{lift:.3}); } });

// ================= the six =================
// 1. Girl of six or so. Primary uniform of checked shirt, lemon collar and lemon skirt; rows plaited back to short loose ends; bag as long as her back.
function girl(o={}){ const s=SK.bark, S='bark';
  // bag
  cut('M -20 -206 C -46 -210 -58 -190 -58 -160 L -56 -112 C -50 -102 -26 -100 -14 -106 L -8 -200 Z',C.black,{lift:1.2}); cut('M -57 -152 L -30 -149 L -31 -110 C -42 -106 -52 -108 -55 -113 Z','#3a3231',{lift:.6}); pen('M -54 -146 L -33 -144',1,C.stone); pen('M -50 -190 C -42 -200 -30 -202 -22 -200',1.2,C.stone);
  // legs: back one pushing off, front one landing
  at(-10,-84,1,o.stand?-14:9,()=>{ cut(limb(0,0,-13,46,10,7.5),s[0],{lift:.5}); at(-13,46,1,0,()=>{ cut(limb(0,0,-17,32,8,5),s[0],{lift:.5}); cut('M -21 9 L -5 14 L -11 36 L -23 33 Z',C.cream,{lift:.5}); shoe(-17,37,24,.86); }); });
  at(12,-84,1,0,()=>{ cut(limb(0,0,9,42,10.5,8),s[0],{lift:.5}); at(9,42,1,0,()=>{ cut(limb(0,0,5,32,8,5.4),s[0],{lift:.5}); cut('M -5 12 L 13 11 L 12 37 L -2 37 Z',C.cream,{lift:.5}); pen('M -4 16 L 12 15',.8,C.stone); shoe(4,37,-3,.9); }); });
  // far arm, up to grandmother
  const lead=o.lead; if(lead){ cut(limb(20,-188,48,-172,8.5,7),s[0],{lift:.6}); cut(limb(48,-172,66,-176,7,5),s[0],{lift:.6}); }
  // skirt
  cut('M -25 -154 L 24 -155 C 30 -124 40 -96 46 -78 C 30 -72 18 -73 8 -70 C -6 -74 -24 -70 -44 -78 C -38 -100 -30 -130 -25 -154 Z',C.yellow,{lift:1}); pen('M -13 -146 C -16 -120 -20 -98 -23 -76',1.1,'#9a7420'); pen('M 1 -146 C 1 -120 3 -96 4 -74',1.1,'#9a7420'); pen('M 14 -146 C 18 -120 23 -98 27 -77',1.1,'#9a7420');
  // shirt
  cut('M -24 -199 C -8 -206 10 -206 23 -200 C 29 -182 27 -166 26 -150 L -27 -149 C -28 -168 -31 -184 -24 -199 Z','school',{lift:.8,ca:4}); cut('M -28 -156 L 27 -158 L 27 -148 L -28 -147 Z',C.yellow,{lift:.6});
  cut('M -21 -203 L -14 -205 L -13 -157 L -21 -156 Z',C.black,{lift:.6}); cut('M 14 -204 L 20 -203 L 21 -176 C 21 -168 18 -160 14 -157 L 13 -160 C 15 -170 16 -190 14 -204 Z',C.black,{lift:.6});
  if(lead) cut('M 12 -203 C 22 -205 28 -199 38 -186 L 33 -168 L 14 -178 Z','school',{lift:.8,ca:-28});
  else { cut(limb(25,-188,36,-158,8,6.6),s[0],{lift:.6}); cut(limb(36,-158,38,-134,6.6,5),s[0],{lift:.6}); hand(38,-132,6,S,.62); cut('M 13 -203 C 24 -205 32 -198 42 -178 L 24 -166 L 15 -182 Z','school',{lift:.8,ca:-22}); }
  // near arm with the food bag
  cut(limb(-26,-188,-42,-158,8.5,7),s[0],{lift:.6}); cut(limb(-42,-158,-38,-128,7,5),s[0],{lift:.6}); pen('M -48 -106 L -40 -121 L -30 -107',2,C.black); cut('M -56 -108 L -26 -110 L -24 -78 L -55 -75 Z',C.blue,{lift:.8}); cut('M -56 -99 L -25 -101 L -25 -95 L -56 -93 Z',C.cream,{lift:0}); hand(-39,-128,4,S,.62,'grip');
  cut('M -16 -204 C -28 -205 -34 -196 -44 -176 L -25 -165 L -16 -182 Z','school',{lift:.8,ca:24});
  // neck, collar, tie
  cut('M -9 -214 L 9 -214 L 11 -198 L 0 -190 L -11 -198 Z',s[1],{lift:0}); cut('M -10 -206 C -20 -204 -24 -198 -24 -190 C -14 -186 -4 -189 0 -192 L -4 -198 Z',C.yellow,{lift:.6}); cut('M 10 -207 C 18 -204 22 -199 23 -191 C 14 -186 6 -188 0 -192 L 4 -198 Z',C.yellow,{lift:.6}); cut('M -3 -194 L 4 -194 L 8 -176 L 1 -170 L -6 -177 Z',C.yellow,{lift:.6});
  // head
  at(o.lookBack?-1:0,-207,.56,o.lookBack?-4:4,()=>headQ({ sk:S, shape:'kid', nose:'small', eyes:{w:12.5,h:6.8,y:-43,look:o.lookBack?2:1}, brow:{up:10,w:2.4}, mouth:o.lookBack?'talk':'smile', my:-15,
    back(){ for(const [x,y,a] of [[-40,-46,18],[-45,-56,30],[-36,-36,8]]) at(x,y,1,a,()=>{ cut('M -4 -8 L 5 -8 C 7 4 5 16 1 22 C -4 18 -6 4 -4 -8 Z',HAIR,{lift:.5}); cut(oval(0,20,4,4),C.yellow,{lift:.4}); }); },
    hair(sk){ cut('M -40 -52 C -47 -96 -14 -112 12 -109 C 38 -107 49 -88 46 -68 C 38 -80 28 -87 14 -88 C -4 -88 -18 -80 -24 -62 C -26 -54 -27 -48 -30 -42 C -36 -42 -39 -46 -40 -52 Z',HAIR,{lift:.6});
      for(const d of ['M 34 -82 C 22 -98 -2 -104 -20 -98','M 20 -88 C 6 -97 -14 -97 -32 -84','M 2 -87 C -10 -90 -26 -84 -38 -68','M -14 -79 C -22 -78 -32 -68 -40 -56']) pen(d,1.7,sk[0]); } }),o.lookBack);
  
}

// 2. Grandmother. Small tight head cloth, reading glasses, short of neck, heavy at the hip; Abeokuta adire for the wrapper, plain blouse with cut-work, aso oke over one shoulder.
function granny(o={}){ const S='coffee', s=SK[S];
  // far arm carries the bag
  slipper(44,-1,S,C.black,-3,1.05); at(-40,-6,1,0,()=>slipper(0,0,S,C.black,17,1.05));
  cut('M -52 -206 L 46 -208 C 66 -176 66 -120 58 -66 L 62 -20 C 38 -12 12 -16 -8 -14 C -26 -20 -52 -22 -72 -32 C -70 -86 -74 -150 -52 -206 Z','adire',{lift:1.3,ca:3,co:[-60,-206],cs:.92});
  cut('M -72 -42 C -50 -31 -28 -30 -8 -25 L -8 -13 C -26 -19 -52 -21 -72 -31 Z','#1d2f6b',{lift:0,tex:'weave'});
  cut('M -6 -204 C 24 -206 44 -204 54 -198 C 72 -160 68 -116 64 -76 L 88 -28 C 66 -14 42 -10 18 -15 C 12 -80 6 -140 -6 -204 Z','adire',{lift:1.2,ca:-7,co:[0,-204],cs:.92}); cut('M 17 -27 C 40 -22 64 -25 86 -39 L 88 -28 C 66 -14 42 -10 18 -15 Z','#1d2f6b',{lift:0,tex:'weave'});
  at(0,-200,1,o.lean??0,()=>at(0,200,1,0,()=>{
  // far arm
  cut(limb(34,-272,58,-236,14,11),s[0],{lift:.6}); cut(limb(58,-236,40,-206,11,8),s[0],{lift:.6});
  // blouse
  cut('M -48 -300 C -28 -316 18 -318 38 -304 C 56 -272 60 -232 64 -192 C 26 -180 -36 -178 -70 -188 C -68 -232 -64 -272 -48 -300 Z',C.rust,{lift:1.1});
  const holes=(ps)=>ps.forEach(([x,y])=>{ for(let k=0;k<5;k++){ const a=k*1.257; cut(oval(x+Math.cos(a)*4.4,y+Math.sin(a)*4.4,1.9,1.6),'#6f1f12',{lift:0,tex:'none',jag:.4}); } });
  holes([[-34,-272],[-12,-250],[-44,-240],[14,-282],[24,-248],[-22,-216],[8,-216],[40,-214],[46,-252]]);
  for(const d of ['M 40 -262 C 32 -254 26 -250 18 -248','M 56 -214 C 40 -208 28 -210 16 -204','M -60 -206 C -50 -200 -40 -202 -30 -196','M 22 -302 C 12 -290 -6 -290 -14 -300']) pen(d,1.4,'#6f1f12');
  // sleeve far, bag
  cut('M 26 -306 C 46 -306 58 -286 78 -244 C 66 -232 52 -230 42 -234 Z',C.rust,{lift:.9}); holes([[56,-256]]);
  pen('M 44 -232 C 40 -214 40 -204 44 -190',3.4,C.black); pen('M 62 -234 C 70 -214 70 -202 66 -190',3.4,C.black); cut('M 34 -194 C 48 -198 66 -198 76 -193 L 82 -142 C 64 -136 44 -136 30 -142 Z',C.black,{lift:1.1}); cut('M 33 -178 C 48 -174 64 -174 78 -178 L 77 -186 L 34 -186 Z','#3a3231',{lift:.4}); cut(rect(52,-181,8,7,1),C.yellow,{lift:.3}); hand(42,-208,40,S,.95,'grip');
  // aso oke over the near shoulder
  cut('M -50 -298 C -40 -312 -26 -314 -16 -310 C -14 -276 -8 -240 0 -206 L -32 -198 C -44 -230 -52 -264 -50 -298 Z','sanyan',{lift:1,ca:-9,cs:.95,co:[-44,-300]}); for(let k=0;k<6;k++) pen(`M ${-30+k*5.4} ${-198-k*1.4} L ${-31+k*5.6} ${-187-k*1.3}`,1.3,C.cream);
  // near arm
  if(o.lead){ cut(limb(-66,-248,-80,-226,12,11),s[0],{lift:.7}); cut(limb(-78,-226,-98,-184,11,7.5),s[0],{lift:.7}); hand(-99,-184,24,S,.92,'grip'); cut('M -34 -308 C -58 -306 -70 -280 -96 -236 C -84 -222 -66 -218 -54 -222 Z',C.rust,{lift:1}); holes([[-70,-244],[-52,-274]]); }
  else { cut(limb(-66,-250,-74,-230,12,11),s[0],{lift:.7}); cut(limb(-74,-230,-52,-196,11,8),s[0],{lift:.7}); hand(-52,-196,-58,S,.92); cut('M -34 -308 C -58 -306 -72 -282 -92 -238 C -80 -224 -64 -220 -52 -224 Z',C.rust,{lift:1}); holes([[-68,-246],[-54,-276]]); }
  for(const d of ['M -62 -282 C -66 -266 -74 -252 -84 -242','M -48 -290 C -50 -272 -56 -250 -62 -232']) pen(d,1.3,'#6f1f12');
  // neck and beads
  cut('M -3 -338 L 20 -326 C 20 -314 24 -308 28 -304 C 14 -292 -8 -292 -24 -304 C -14 -310 -8 -318 -3 -338 Z',s[1],{lift:0}); pen('M -10 -312 C 0 -308 12 -308 20 -312',1.1,'#2f1a10'); for(let k=0;k<9;k++) cut(oval(-19+k*5.4,-300+Math.sin((k)/8*3.14)*9,2.9,3.2),'#e58a5c',{lift:.35,jag:.4});
  at(12,-318,.57,o.tilt??5,()=>headQ({ sk:S, shape:'broad', nose:'wide', eyes:{w:11.5,h:4.8,y:-49,look:1.5,old:true,lid:2.1}, brow:{up:14,w:2,tilt:2,c:GREY}, mouth:'set', my:-15,
    hair(){ cut('M -40 -50 C -42 -66 -36 -78 -28 -84 L -20 -72 C -26 -64 -27 -54 -28 -44 C -34 -42 -38 -44 -40 -50 Z',GREY,{lift:.3}); pen('M -36 -52 C -36 -62 -32 -70 -26 -76',1,'#8c857a'); },
    extra(sk){ pen('M 2 -30 C -4 -24 -5 -18 -3 -13',1.3,sk[1]); pen('M 33 -29 C 37 -24 37 -18 34 -13',1.2,sk[1]); pen('M -4 -72 C 6 -76 22 -76 32 -72',1,sk[1]); pen('M 8 2 C 14 -1 20 -1 25 1',1.1,sk[1]);
      // glasses, low on the nose
      const f='M -13 -52 L 9 -53 C 11 -46 8 -39 0 -38 C -8 -38 -13 -43 -13 -52 Z M 22 -53 L 40 -52 C 40 -43 37 -38 31 -38 C 25 -39 22 -45 22 -53 Z'; for(const g of f.split(/(?=M)/)) pen(g.trim(),2,'#1f1816'); pen('M 9 -50 C 13 -53 18 -53 22 -50',2,'#1f1816'); pen('M -13 -51 L -29 -48',2,'#1f1816'); cut(oval(-28,-31,3.4,4),C.yellow,{lift:.4});
      // head cloth: three turns and a knot
      cut('M -43 -66 C -52 -104 -24 -128 8 -126 C 38 -124 52 -104 46 -78 C 30 -92 -8 -92 -28 -74 C -32 -70 -36 -66 -43 -66 Z','oniko',{lift:.9,ca:14,cs:.8}); cut('M -44 -72 C -30 -98 16 -104 46 -84 L 46 -72 C 22 -88 -18 -84 -36 -58 C -42 -60 -45 -66 -44 -72 Z','oniko',{lift:.8,ca:-22,cs:.8}); cut('M -46 -84 C -36 -116 6 -128 34 -112 L 30 -102 C 2 -112 -28 -100 -42 -74 Z','oniko',{lift:.7,ca:40,cs:.8});
      cut('M -38 -88 C -56 -104 -72 -100 -78 -88 C -68 -84 -56 -78 -44 -76 Z','oniko',{lift:.9,ca:60,cs:.8}); cut('M -42 -82 C -58 -78 -66 -64 -64 -50 C -54 -52 -44 -62 -36 -72 Z','oniko',{lift:.9,ca:-40,cs:.8}); cut(oval(-41,-82,8,8.5),'#1d2f6b',{lift:.7,tex:'weave'}); } }));
  }));
}

// 3. Father. Long and narrow; cream tunic to the thigh, slim trousers, one aso oke cap folded away to the side; phone.
function father(){ const S='night', s=SK[S];
  slipper(44,-1,S,C.rust,6,1.02); at(-12,-2,1,0,()=>slipper(0,0,S,C.rust,0,1.02),true);
  cut('M -2 -190 L 34 -190 C 46 -140 44 -100 46 -84 C 52 -60 56 -36 58 -15 L 36 -12 C 30 -40 22 -66 18 -90 C 12 -120 4 -150 -2 -190 Z','#ddd2b8',{lift:.9}); pen('M 24 -150 C 34 -110 30 -80 44 -24',1,C.stone); pen('M 20 -88 L 34 -84',1,C.stone);
  cut('M -32 -190 L 6 -190 C 4 -120 2 -60 -4 -14 L -27 -14 C -26 -70 -34 -130 -32 -190 Z','#ddd2b8',{lift:.9}); pen('M -17 -140 C -16 -100 -14 -60 -15 -20',1,C.stone);
  at(0,-170,1,-4,()=>at(-4,170,1,0,()=>{
  // far arm in pocket side
  cut('M 28 -316 C 44 -316 52 -300 66 -266 L 72 -240 L 44 -200 L 32 -212 L 48 -240 L 34 -270 Z','#ddd2b8',{lift:.9}); hand(40,-206,62,S,.9,'grip');
  cut('M -36 -318 C -16 -330 18 -330 38 -318 C 42 -280 40 -230 44 -160 C 30 -152 20 -156 6 -152 C -8 -148 -24 -154 -46 -154 C -38 -220 -42 -280 -36 -318 Z',C.cream,{lift:1.1}); pen('M 28 -196 L 34 -172',1.2,C.stone); pen('M -30 -160 L -29 -180',1.2,C.stone);
  cut('M -4 -326 L 12 -326 L 11 -256 L 4 -250 L -2 -256 Z','#ddd2b8',{lift:.4}); for(const y of [-306,-288,-270]) cut(oval(4,y,2,2),C.stone,{lift:.3}); 
  for(const d of ['M -40 -166 C -34 -190 -36 -210 -30 -226','M -10 -158 C -6 -182 -10 -200 -4 -214','M 36 -250 C 28 -238 22 -232 12 -230','M -34 -262 C -26 -254 -20 -252 -10 -254']) pen(d,1.2,'#b8ad98'); for(const y of [-318,-300,-282,-264]) pen(`M -9 ${y} L -5 ${y+5} L -9 ${y+10}`,1.3,C.stone), pen(`M 17 ${y} L 13 ${y+5} L 17 ${y+10}`,1.3,C.stone);
  // near arm bent with phone
  cut('M -34 -318 C -52 -312 -56 -288 -62 -262 L -60 -236 L -44 -234 L -34 -262 Z','#ddd2b8',{lift:1}); cut('M -61 -246 C -52 -232 -40 -234 -30 -248 L -10 -272 L -20 -282 L -44 -256 Z','#ddd2b8',{lift:.9}); at(-14,-277,1,-140,()=>{ hand(0,0,0,S,.95,'grip'); }); cut('M -14 -312 L 0 -308 L -6 -284 L -20 -288 Z',C.black,{lift:.6});
  cut('M -9 -344 L 15 -361 L 18 -324 C 8 -316 -4 -316 -12 -324 Z',s[1],{lift:0});
  at(2,-340,.56,10,()=>headQ({ sk:S, shape:'long', nose:'strong', eyes:{w:11.5,h:4.8,y:-52,look:1,lid:2.2}, brow:{up:9,w:3.6,tilt:-1}, mouth:'set', my:-15,
    under(){ cut('M -24 -36 C -18 -16 -6 0 10 5 C 20 6 30 0 35 -18 C 30 -9 24 -6 18 -5 C 4 -4 -14 -18 -24 -36 Z',HAIR,{lift:0,a:.8}); },
    hair(){ cut('M -37 -56 C -40 -72 -34 -82 -28 -86 L 38 -88 L 40 -80 C 20 -82 -10 -80 -22 -72 C -27 -64 -28 -54 -29 -46 Z',HAIR,{lift:.3}); },
    extra(){ cut('M 6 -23 C 12 -27 24 -27 29 -22 C 24 -22 12 -21 6 -23 Z',HAIR,{lift:0}); cut('M -38 -80 C -42 -108 -36 -134 -24 -140 C 4 -146 34 -136 42 -116 L 42 -84 C 16 -90 -14 -90 -38 -80 Z','etu',{lift:.9,ca:92,cs:.7}); cut('M -26 -138 C -4 -148 34 -136 44 -112 C 58 -104 64 -92 60 -84 C 40 -92 0 -116 -26 -138 Z','etu',{lift:1,ca:40,cs:.7}); } }),true); }));
}

// 4. Shopkeeper, seated. Football-yellow T-shirt that has nothing to do with her wrapper; scarf knotted in front; working, not posing.
function chair(col=C.cream){ cut('M 34 -150 C 38 -196 44 -226 52 -230 C 62 -232 70 -226 68 -206 L 62 -112 L 30 -112 Z',col,{lift:1.1}); cut('M 47 -210 L 58 -210 L 56 -140 L 43 -140 Z',C.stone,{lift:0}); cut('M 50 -120 L 64 -120 L 74 -2 L 63 -2 Z',col,{lift:1}); cut('M -34 -108 L -22 -108 L -30 -2 L -42 -2 Z',col,{lift:1}); cut('M -44 -120 C -10 -126 40 -126 68 -120 L 66 -102 L -42 -102 Z',col,{lift:1}); }
function keeper(o={}){ const S='clay', s=SK[S]; at(24,0,1.04,0,()=>chair());
  at(-56,-2,1,0,()=>slipper(0,0,S,C.blue,0,1.02),true); at(-8,-1,1,0,()=>slipper(0,0,S,C.blue,0,1.02),true);
  cut(limb(-56,-60,-62,-14,13,8.5),s[0],{lift:.5}); cut(limb(-8,-58,-12,-12,13,8.5),s[0],{lift:.5});
  cut('M 58 -150 C 40 -166 -10 -162 -44 -146 C -70 -138 -84 -122 -80 -98 C -76 -72 -78 -48 -80 -34 C -58 -26 -36 -28 -20 -36 C -6 -28 12 -30 20 -36 C 20 -60 18 -78 22 -92 C 40 -88 58 -96 62 -110 Z','lozenge',{lift:1.3,ca:-10,cs:.95}); cut('M -42 -140 C -30 -120 -26 -80 -22 -38 L 2 -34 C 4 -74 2 -110 -6 -140 Z','lozenge',{lift:1,ca:12,cs:.95});
  // far arm
  cut('M -26 -272 C 0 -290 38 -288 56 -268 C 70 -230 72 -180 62 -146 C 30 -132 -10 -132 -36 -146 C -42 -190 -44 -240 -26 -272 Z',C.yellow,{lift:1.1}); pen('M -34 -176 C -14 -168 8 -168 26 -174',1.3,'#9a7420'); pen('M -36 -196 C -20 -188 -4 -188 8 -192',1.2,'#9a7420'); for(const d of ['M 30 -262 C 28 -244 32 -232 38 -222','M 60 -180 C 48 -172 40 -170 30 -172','M -18 -262 C -22 -244 -26 -236 -32 -228','M -2 -268 C 8 -262 24 -262 32 -268']) pen(d,1.2,'#9a7420');
  cut(limb(-48,-226,-62,-206,10,10),s[0],{lift:.6}); cut(limb(-62,-206,-66,-166,10,7),s[0],{lift:.6}); cut('M -14 -278 C -34 -276 -46 -260 -62 -232 C -56 -220 -44 -214 -34 -216 Z',C.yellow,{lift:.8});
  // sachets on her lap, string in her hand
  for(let k=0;k<4;k++) cut(`M ${-86+k*3} ${-160+k*17} L ${-64+k*3} ${-163+k*17} L ${-62+k*3} ${-147+k*17} L ${-85+k*3} ${-144+k*17} Z`,k%2?C.green:C.cream,{lift:.6}), cut(`M ${-82+k*3} ${-156+k*17} L ${-69+k*3} ${-158+k*17} L ${-68+k*3} ${-151+k*17} L ${-81+k*3} ${-149+k*17} Z`,k%2?C.cream:C.rust,{lift:0});
  hand(-66,-166,8,S,.95,'grip');
  cut(limb(50,-248,54,-196,14,11),s[0],{lift:.7}); cut(limb(54,-196,-2,-168,11,7.5),s[0],{lift:.7}); hand(-2,-168,66,S,.95); cut('M 34 -282 C 60 -280 70 -256 74 -216 C 62 -206 46 -206 36 -212 Z',C.yellow,{lift:1});
  cut('M 0 -292 L 25 -310 C 28 -290 34 -280 38 -276 C 24 -266 4 -266 -8 -276 C -2 -282 0 -290 0 -300 Z',s[1],{lift:0});
  at(12,-288,.58,o.tilt??-9,()=>headP({ sk:S, shut:!!o.down, open:o.talk,
    hair(sk){ cut('M -41 -60 C -45 -84 -30 -100 -10 -102 L 30 -90 C 20 -86 6 -80 -4 -66 C -8 -58 -10 -52 -20 -40 C -34 -44 -40 -50 -41 -60 Z',HAIR,{lift:.3}); },
    extra(){ cut(oval(-6,-28,4,5),C.yellow,{lift:.4}); cut('M -46 -56 C -54 -98 -20 -118 10 -114 C 30 -112 40 -98 34 -82 C 12 -90 -10 -78 -24 -44 C -34 -42 -44 -46 -46 -56 Z','gingred',{lift:.9,ca:20,cs:.9}); cut('M 22 -108 C 22 -128 40 -136 48 -124 C 46 -112 38 -104 28 -100 Z','gingred',{lift:.8,ca:60,cs:.9}); cut('M 26 -104 C 44 -108 58 -98 56 -86 C 44 -88 34 -92 26 -98 Z','gingred',{lift:.8,ca:-30,cs:.9}); cut(oval(28,-103,6.5,6.5),C.rust,{lift:.6}); } }),true);
}

// 5. Taxi driver. Stomach forward, plaid shirt open on a vest, flat cap, face towel, one slipper heel trodden down.
function driver(){ const S='bark', s=SK[S];
  slipper(18,-3,S,C.green,0,1.05); slipper(-34,-1,S,C.green,0,1.05);
  cut('M -40 -176 L 8 -176 C 2 -120 -8 -66 -12 -14 L -40 -14 C -44 -70 -50 -126 -40 -176 Z',C.blue,{lift:.9}); cut('M -6 -176 L 40 -176 C 44 -122 40 -66 36 -16 L 8 -15 C 4 -70 -2 -120 -6 -176 Z',C.blue,{lift:.9}); cut('M -42 -26 L -11 -24 L -12 -13 L -42 -13 Z','#8fa3c4',{lift:.4}); cut('M 8 -27 L 37 -27 L 36 -15 L 7 -15 Z','#8fa3c4',{lift:.4}); pen('M 26 -150 C 28 -110 26 -70 24 -34',1.2,'#1c2c58'); pen('M -30 -92 C -24 -88 -16 -88 -10 -92',1.1,'#1c2c58'); pen('M 10 -86 C 18 -82 28 -84 34 -90',1.1,'#1c2c58'); pen('M -30 -160 L -18 -148 L -4 -150',1.1,'#1c2c58');
  cut(limb(-34,-290,-66,-244,14,11),s[0],{lift:.6}); cut(limb(-66,-244,-46,-206,11,8),s[0],{lift:.6}); hand(-46,-206,-70,S,1,'grip'); cut('M -22 -318 C -46 -316 -58 -290 -80 -256 C -70 -240 -56 -236 -44 -240 Z','plaid',{lift:.9,ca:32,cs:.8});
  // vest and stomach
  cut('M -20 -316 L 26 -316 C 44 -280 66 -240 58 -198 C 52 -180 30 -172 -10 -174 C -30 -220 -28 -270 -20 -316 Z','#e3d8be',{lift:.8}); for(const x of [0,12,24,36]) pen(`M ${x} -290 C ${x+8} -250 ${x+10} -220 ${x+5} -186`,.8,C.stone);
  cut('M -26 -318 C -14 -326 -4 -326 4 -322 C -6 -290 -2 -240 6 -166 C -14 -156 -36 -156 -50 -162 C -46 -220 -44 -280 -26 -318 Z','plaid',{lift:1.2,ca:5,cs:.8}); cut('M 18 -324 C 34 -322 42 -312 48 -290 C 62 -250 72 -210 66 -170 L 54 -166 C 62 -216 44 -260 18 -324 Z','plaid',{lift:1,ca:-14,cs:.8});
  cut('M -6 -326 L 4 -322 L 2 -298 L -14 -312 Z','plaid',{lift:.6,ca:44,cs:.8}); cut('M 22 -326 L 34 -314 L 28 -300 L 16 -320 Z','plaid',{lift:.6,ca:60,cs:.8});
  cut(limb(56,-272,74,-242,10,10),s[0],{lift:.7}); cut(limb(72,-242,96,-282,10,7),s[0],{lift:.7}); hand(96,-282,200,S,.98,'point'); cut('M 30 -318 C 52 -316 66 -290 86 -262 C 82 -244 70 -238 58 -240 Z','plaid',{lift:.9,ca:-36,cs:.8});
  cut('M -30 -320 C -22 -330 -12 -332 -4 -330 C -8 -300 -10 -262 -14 -236 L -38 -238 C -38 -270 -36 -300 -30 -320 Z','gingred',{lift:.9,ca:4,cs:1.1});
  cut('M -5 -357 L 24 -338 L 28 -318 C 14 -308 0 -310 -12 -322 Z',s[1],{lift:0});
  at(8,-334,.58,2,()=>headP({ sk:S, open:true, under(){ cut('M -8 -36 C 0 -14 14 -6 30 -10 L 35 -2 C 28 6 4 4 -8 -12 C -12 -20 -14 -28 -16 -34 Z',HAIR,{lift:0,a:.55}); }, hair(){ cut('M -40 -56 C -43 -70 -40 -78 -34 -84 L 6 -86 C 2 -74 -6 -62 -12 -50 L -22 -38 C -34 -44 -39 -50 -40 -56 Z',HAIR,{lift:.2}); cut('M 26 -29 C 32 -30 38 -29 42 -27 L 40 -24.5 C 34 -27 30 -26 26 -25 Z',HAIR,{lift:0}); },
    extra(){ cut('M -44 -70 C -50 -102 -18 -116 10 -110 C 34 -108 46 -98 52 -86 C 30 -86 -10 -80 -44 -70 Z',C.green,{lift:.9}); cut('M 28 -90 C 44 -92 56 -88 60 -80 C 48 -82 36 -80 24 -80 Z',C.green,{lift:.6}); for(let k=0;k<7;k++) pen(`M ${-38+k*12} ${-78-k*1.6} L ${-30+k*12} ${-104+k*.6}`,.9,'#0f3327'); } }));
}

// 6. Boy of nine or ten. Maroon uniform with the wide cream collar, sock down, ball that has lost its skin.
function boy(o={}){ const S='night', s=SK[S], R='#85291f';
  cut(limb(-12,-100,-18,-54,10.5,7.6),s[0],{lift:.5}); cut(limb(-18,-54,-20,-12,7.4,5),s[0],{lift:.5}); cut('M -27 -34 L -12 -34 L -14 -6 L -26 -6 Z',C.cream,{lift:.5}); shoe(-20,-5,0,.98,false); cut('M -31 -9 L -14 -18 L 1 -9 L 1 -4 L -31 -4 Z',C.black,{lift:.3});
  cut(limb(14,-100,24,-54,10.5,7.6),s[0],{lift:.5}); cut(limb(24,-54,30,-12,7.4,5),s[0],{lift:.5}); cut('M 22 -17 L 38 -18 L 36 -6 L 24 -6 Z',C.cream,{lift:.5}); shoe(30,-5,0,.98,false); cut('M 19 -9 L 36 -18 L 51 -9 L 51 -4 L 19 -4 Z',C.black,{lift:.3});
  cut('M -28 -168 L 28 -168 C 34 -140 38 -112 40 -88 L 8 -86 L 1 -122 L -6 -86 L -36 -88 C -36 -112 -32 -140 -28 -168 Z',R,{lift:1}); cut('M -36 -95 L -6 -93 L -6 -86 L -36 -88 Z',C.cream,{lift:0}); cut('M 9 -93 L 39 -95 L 40 -88 L 8 -86 Z',C.cream,{lift:0});
  at(0,-150,1,5,()=>at(0,150,1,0,()=>{ cut(limb(28,-218,48,-186,8.6,7),s[0],{lift:.6}); cut(limb(48,-186,40,-236,7,5),s[0],{lift:.6}); cut('M 32 -262 L 52 -266 L 56 -243 L 36 -240 Z',C.cream,{lift:.6}); cut('M 36 -256 L 50 -259 L 52 -250 L 38 -247 Z',C.blue,{lift:0}); hand(42,-240,176,S,.72,'grip');
  cut('M -28 -236 C -10 -244 12 -244 28 -236 C 36 -212 34 -184 34 -156 C 14 -150 -14 -150 -36 -156 C -34 -186 -36 -212 -28 -236 Z',R,{lift:1}); pen('M 1 -214 L 2 -158',1,'#4c1f17'); for(const y of [-204,-188,-172]) cut(oval(-3,y,1.6,1.6),C.cream,{lift:.3}); pen('M -34 -178 C -26 -172 -18 -172 -12 -174',1.1,'#4c1f17'); pen('M 30 -200 C 26 -190 28 -184 24 -178',1.1,'#4c1f17'); cut(rect(12,-206,14,15,2),'#9c3a2c',{lift:.4}); cut(rect(14,-206,9,4,1),C.yellow,{lift:0});
  cut('M 16 -240 C 34 -240 42 -222 52 -196 L 32 -186 L 20 -206 Z',R,{lift:.8}); cut('M 53 -198 L 50 -191 L 32 -181 L 31 -188 Z',C.cream,{lift:.3});
  // ball under the near arm
  cut(oval(-50,-168,23,23),'#ddd2b8',{lift:1.1}); cut('M -58 -176 L -48 -182 L -41 -174 L -46 -164 L -56 -166 Z','#6d665c',{lift:0}); pen('M -58 -176 L -70 -178',1.1,'#6d665c'); pen('M -46 -164 L -40 -152',1.1,'#6d665c'); pen('M -48 -182 L -46 -190',1.1,'#6d665c'); 
  cut(limb(-32,-218,-60,-192,8.6,7),s[0],{lift:.6}); cut(limb(-60,-192,-48,-152,7,5),s[0],{lift:.6}); hand(-48,-153,-46,S,.72); cut('M -18 -240 C -36 -240 -46 -226 -58 -206 L -44 -190 L -24 -204 Z',R,{lift:.8}); cut('M -61 -206 L -56 -210 L -41 -192 L -45 -187 Z',C.cream,{lift:.3});
  cut('M -10 -252 L 10 -252 L 12 -236 L 0 -222 L -12 -236 Z',s[1],{lift:0}); cut('M -10 -246 C -26 -246 -34 -238 -36 -226 C -22 -216 -8 -218 -2 -224 L -8 -236 Z',C.cream,{lift:.6}); cut('M 10 -246 C 26 -246 34 -238 36 -226 C 22 -216 8 -218 2 -224 L 8 -236 Z',C.cream,{lift:.6});
  at(0,-246,.56,o.tilt??-6,()=>headQ({ sk:S, shape:'kid', nose:'round', ear:1.2, eyes:{w:12,h:5.8,y:-46,look:o.look??-1.5}, brow:{up:10,w:2.8,tilt:1}, mouth:o.mouth||'grin', my:-14,
    hair(){ cut('M -41 -56 C -46 -94 -14 -109 10 -106 C 36 -104 48 -86 45 -70 C 40 -80 34 -85 26 -86 C 8 -88 -8 -84 -18 -76 C -24 -68 -26 -56 -28 -47 L -34 -42 C -38 -46 -40 -50 -41 -56 Z',HAIR,{lift:.4}); } })); }));
}
