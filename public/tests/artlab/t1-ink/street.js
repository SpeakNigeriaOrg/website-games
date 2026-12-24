// street.js: Abeokuta, home time, overcast. Two layouts of the same street, one eye level, everything sized from it.
'use strict';
const LAY={
 p:{scrub:[[330,622,150,18],[60,600,120,16],[380,742,150,26],[210,896,190,14],[40,760,90,14]],ruts:[[300,600,460,900,-26],[262,600,392,930,-30]],W:430,H:932,hy:430,eh:1.3,cx:215,b:[[-34,82],[244,60]],gran:[126,330],girl:[250,330],taxi:[186,110],
   back:{x:236,w:220,y:478},stall:[92,84],drum:[22,96],pole:[266,66]},
 l:{scrub:[[640,312,260,22],[210,330,160,16],[470,398,240,22],[840,390,200,24],[90,400,120,14]],ruts:[[540,296,800,425,-40],[610,296,910,410,-30]],W:932,H:430,hy:172,eh:1.18,cx:466,b:[[-30,74],[318,54]],gran:[300,205],girl:[377,205],taxi:[560,102],
   back:{x:300,w:660,y:232},stall:[150,78],drum:[34,84],pole:[352,62]}};
let V; const gy=k=>V.hy+V.eh*k;
const at=(x,k,fn,o={})=>{push(x,gy(k)-k,k/400,o);if(!o.dry){const q='-50,398! 0,386! 70,388! 140,398! 96,412! 10,416!';hatch(q,2,3.2,{w:3.4,trim:.22,col:C.rust,skip:0,abs:0});hatch(q,3,4.6,{w:1.1,trim:.4})}fn(o);pop()};             // person-sized things (400 units = one adult)
// facade: a runs along the wall, b goes up (negative), 100 = one adult; perspective from the two ends
function facade(len){ const[[x0,k0],[x1,k1]]=V.b,X0=(x0-V.cx)/k0,X1=(x1-V.cx)/k1; return(a,b,out=0)=>{const u=a/len,z=1/k0+(1/k1-1/k0)*u-out/100/ (V.fz||330),k=1/z;return[V.cx+(X0+(X1-X0)*u)*k,V.hy+(V.eh+b/100)*k]} }

function goodsStrip(x,y,n,c){for(let i=0;i<n;i++)shape([[x-5,y+i*11,1],[x+5,y+i*11+1,1],[x+5+rr(-1,1),y+i*11+10,1],[x-5+rr(-1,1),y+i*11+10,1]],c,.9,{flat:1,again:0})}
function carton(x,y,w,h,c=C.earth){shape([[x,y,1],[x+w,y-2,1],[x+w+1,y+h,1],[x-1,y+h,1]],c,1.4);ink([[x,y+h*.3,0],[x+w,y+h*.28,0]],.8);hatch([[x+w*.7,y,1],[x+w,y,1],[x+w,y+h,1],[x+w*.7,y+h,1]],84,5)}
function windowL(a,b,w,h,c=C.blue){ // louvre window: glass blades, frame, sill, and the black run below the sill
  shape([[a-6,b-6,1],[a+w+6,b-6,1],[a+w+6,b+h+6,1],[a-6,b+h+6,1]],PAPER,1.4); const p=[[a,b,1],[a+w,b,1],[a+w,b+h,1],[a,b+h,1]];
  shape(p,c,1.2,{flat:1}); const n=Math.round(h/8);for(let i=1;i<n;i++)ink([[a,b+i*h/n,0],[a+w,b+i*h/n,0]],1,{gap:.1}); const m=Math.round(w/34);for(let i=1;i<m;i++)ink([[a+i*w/m,b,0],[a+i*w/m,b+h,0]],1.8,{gap:0});
  if(rnd()<.35){const i=Math.floor(rnd()*m),q=a+i*w/m,r=b+Math.floor(rnd()*(n-3))*h/n;shape([[q+2,r,1],[q+w/m-2,r,1],[q+w/m-2,r+2*h/n,1],[q+2,r+2*h/n,1]],INK,0,{flat:1})} // missing blades
  shape([[a-9,b+h+6,1],[a+w+9,b+h+6,1],[a+w+9,b+h+13,1],[a-9,b+h+13,1]],PAPER,1.2); stain(a-6,b+h+14,w+12,rr(26,60)); }
function stain(a,b,w,h){ for(let i=0;i<w/3.2;i++){const x=a+rnd()*w,e=Math.min(1,Math.min(x-a,a+w-x)/w*4+.25);ink([[x,b,0],[x+rr(-1,1),b+h*rr(.2,1)*e,0]],rr(.6,1.7),{taper:.1,gap:.2,tl:26})} }
function rail(a,b,w,h){ const c={gap:.1,col:PAPER,taper:.8};for(let x=a+5;x<=a+w;x+=10.5)ink([[x,b,0],[x+rr(-.8,.8),b+h-2,0]],1.9,c);ink([[a,b+h*.86,0],[a+w,b+h*.86,0]],2,c);ink([[a,b,0],[a+w,b,0]],3.6,{...c,gap:0});ink([[a,b+4,0],[a+w,b+4,0]],1.2,{gap:0}); }
function cloth(a,b,w,h,c,pat){ const p=[[a,b,1],[a+w*.5,b+2,0],[a+w,b,1],[a+w+rr(-3,2),b+h*.5,0],[a+w+rr(-3,3),b+h,1],[a+w*.5,b+h+rr(-3,4),0],[a+rr(-3,3),b+h*rr(.9,1.05),1],[a+rr(-1,2),b+h*.5,0]]; shape(p,c,1.4,{in:pat}); ink([[a+w*.35,b+3,0],[a+w*.3,b+h*.8,0]],.8);ink([[a+w*.7,b+3,0],[a+w*.74,b+h*.7,0]],.8); }

function goods(x,y){ const c=pick([C.yellow,C.rust,PAPER,C.blue,C.green,C.pink,C.yellow,C.rust]),d=pick([PAPER,C.rust,C.yellow,INK].filter(q=>q!==c)),k=rnd(),o={flat:1,again:0,under:INK};
  if(k<.34){const w=rr(6,8),h=rr(8,11);shape([[x,y-h,1],[x+w,y-h,1],[x+w,y,1],[x,y,1]],c,.7,o);ink([[x,y-h*.5,0],[x+w,y-h*.5,0]],3,{col:d,gap:0,taper:.9});if(rnd()<.5){shape([[x+.5,y-2*h-.5,1],[x+w,y-2*h-.5,1],[x+w,y-h-.5,1],[x+.5,y-h-.5,1]],c,.7,o);ink([[x+.5,y-h*1.5,0],[x+w,y-h*1.5,0]],3,{col:d,gap:0,taper:.9})}return w}
  if(k<.6){const w=rr(4.5,6),h=rr(17,21);shape([[x,y,1],[x,y-h*.62,0],[x+w*.32,y-h*.74,0],[x+w*.32,y-h,1],[x+w*.7,y-h,1],[x+w*.7,y-h*.74,0],[x+w,y-h*.62,0],[x+w,y,1]],c,.8,o);ink([[x+w*.3,y-h,0],[x+w*.7,y-h,0]],2.4,{col:d,gap:0,taper:1});ink([[x+w*.1,y-h*.3,0],[x+w*.9,y-h*.3,0]],3.6,{col:d,gap:0,taper:1});return w}
  if(k<.86){const w=rr(9,13),h=rr(15,21);shape([[x,y-h,1],[x+w,y-h-.6,1],[x+w,y,1],[x,y,1]],c,.8,o);dot(x+w/2,y-h*.38,w*.27,d);ink([[x+w*.15,y-h*.78,0],[x+w*.85,y-h*.78,0]],2,{col:d,gap:0,taper:.9});return w}
  for(let i=0;i<5;i++)shape([[x+i*2.4,y-rr(5,8),1],[x+i*2.4+5,y-rr(6,9),1],[x+i*2.4+5,y,1],[x+i*2.4,y,1]],c,.6,o);return 15; }
function bills(a,b,n){for(let i=0;i<n;i++){const x=a+i*19,q=[[x,b+rr(-1,1),1],[x+16,b+rr(-1,1),1],[x+16+rr(-1,1),b+23,1],[x+rr(-1,1),b+23,1]];if(i===2)q[2]=[x+10,b+23,1];shape(q,PAPER,.9,{flat:1});dot(x+8,b+8,4.4,INK);ink([[x+2,b+16,0],[x+14,b+16,0]],2.2,{col:C.rust,gap:0});ink([[x+3,b+20,0],[x+12,b+20,0]],.8,{gap:0})}}
function building(){ const L=390,M=facade(L),[[,k0],[,k1]]=V.b; pushMap((a,b)=>M(a,b),(k0+k1)/200*1,V.lw||1);
  // walls
  shape([[0,-552,1],[L,-552,1],[L,0,1],[0,0,1]],C.pink,1.8);
  // a second flat: the ground floor was painted green, waist high, a long time ago
  shape([[0,-70,1],[L,-72,1],[L,0,1],[0,0,1]],C.green,1,{dry:30}); for(let i=0;i<26;i++){const x=rr(0,L),y=-70+rr(-3,60);shape(oval(x,y,rr(3,11),rr(2,6),0,.3),C.pink,.5,{flat:1,again:0})}
  // roof: two slopes of rust sheet, a newer one let in
  shape([[-26,-556,1],[L+26,-556,1],[L-24,-622,1],[34,-624,1]],C.rust,1.9); for(let a=-20;a<L+20;a+=8.5){const t=(a+20)/(L+40);ink([[a,-557,0],[36+t*(L-64),-622,0]],rr(.7,1.4),{gap:.4})}
  shape([[210,-588,1],[262,-588,1],[256,-621,1],[208,-621,1]],PAPER,1.3);for(let i=0;i<6;i++)ink([[212+i*9,-588,0],[210+i*8.4,-621,0]],.9); ink([[-10,-588,0],[L+4,-588,0]],1.2);
  shape([[-28,-556,1],[L+28,-556,1],[L+28,-543,1],[-28,-543,1]],PAPER,1.6); hatch([[-20,-543,1],[L+20,-543,1],[L,-524,1],[0,-524,1]],78,4,{w:1.2,t0:0,t1:3});
  // floors
  [-365,-188].forEach((f,i)=>{ shape([[-14,f-2,1],[L+6,f-2,1],[L+6,f+12,1],[-14,f+12,1]],PAPER,1.6); stain(-10,f+12,L+10,i?22:58); });
  [[-540,-367],[-353,-190]].forEach(([t,f],i)=>{ // balcony bay
    black([[8,t+10,1],[178,t+10,1],[178,f,1],[8,f,1]]); shape([[26,t+38,1],[78,t+38,1],[78,f,1],[26,f,1]],i?C.green:C.blue,1.4);ink([[52,t+38,0],[52,f,0]],1.6);ink([[30,t+80,0],[74,t+80,0]],1);
    windowL(100,t+44,58,62,i?C.blue:C.pink); shape([[170,t+4,1],[184,t+4,1],[184,f,1],[170,f,1]],PAPER,1.6);shape([[2,t+4,1],[14,t+4,1],[14,f,1],[2,f,1]],PAPER,1.6);
    if(i===0){push(86,f-122,.36);sitter();pop()} rail(4,f-52,180,52);
    if(i===1){ cloth(20,f-54,36,52,C.yellow);cloth(60,f-54,26,60,PAPER,()=>{for(let q=0;q<7;q++)ink([[56,f-46+q*9,0],[90,f-46+q*9,0]],1.8,{col:C.blue,gap:0})});cloth(90,f-53,44,40,C.rust,()=>{for(let q=0;q<14;q++)dot(rr(90,134),rr(f-50,f-14),3,C.yellow)});cloth(142,f-54,30,56,C.blue) } });
  windowL(214,-500,92,78);windowL(334,-496,34,60);windowL(214,-322,92,78);windowL(334,-318,34,58,C.pink);
  // AC box added later, with its pipe
  shape([[318,-430,1],[366,-430,1],[366,-398,1],[318,-398,1]],PAPER,1.5);ink(oval(336,-414,11,11),1.1,{closed:1});ink(oval(336,-414,5,5),.8,{closed:1});ink([[366,-404,0],[378,-398,0],[377,-300,0],[381,-196,0]],1.6,{gap:0});stain(320,-398,40,42);
  // soil pipe, crack, patch of bare cement
  ink([[199,-540,0],[200,-300,0],[198,-60,0]],3,{gap:0}); const cp=[[306,-240,1],[366,-236,1],[363,-199,1],[309,-203,1]];shape(cp,PAPER,.8);hatch(cp,24,5,{w:.7});hatch(cp,80,7,{w:.6});
  // roughcast: short pen ticks, thicker toward the damp corner
  for(let i=0;i<230;i++){const x=rr(202,384),y=rr(-535,-80);ink([[x,y,0],[x+rr(-.8,.8),y+rr(3,10),0]],rr(.5,.9),{gap:0,taper:.2})} hatch([[352,-540,1],[388,-540,1],[388,-200,1],[372,-200,1]],86,4.6,{w:.8,t0:.2});hatch([[186,-540,1],[197,-540,1],[197,-196,1],[186,-196,1]],84,3,{w:.8});
  ink([[312,-396,0],[306,-372,0],[314,-350,0]],1);ink([[236,-226,0],[250,-214,0],[246,-196,0]],1);
  // ground floor: open shop, closed shop
  black([[14,-172,1],[188,-172,1],[188,0,1],[14,0,1]]);
  for(let r=0;r<3;r++){const y=-138+r*30;ink([[22,y+16,0],[182,y+16,0]],2,{col:C.earth,gap:0});for(let x=26;x<176;)x+=goods(x,y+15)+rr(.5,3)}
  shape([[222,-168,1],[372,-168,1],[372,-4,1],[222,-4,1]],C.blue,1.8,{dry:60});for(let i=0;i<13;i++)ink([[222,-156+i*12,0],[372,-156+i*12,0]],1.1,{gap:.3});ink([[297,-168,0],[297,-4,0]],2.2,{gap:0});shape(oval(297,-74,5,6),C.yellow,1.1,{flat:1});hatch([[330,-166,1],[372,-166,1],[372,-6,1],[340,-6,1]],80,6);stain(222,-168,150,26);
  hatch([[0,-30,1],[14,-40,1],[14,0,1],[0,0,1]],80,3);hatch([[190,-60,1],[220,-54,1],[220,0,1],[190,0,1]],82,3.6,{w:1.1}); stain(222,-30,150,28); bills(228,-120,4);
  pop(); }

function leanto(){ // zinc sheet on crooked poles, fascia plank with the painted board, sachets in ribbons
  const L=390,M=facade(L),q=(a,b,dx,dk)=>{const[x,y]=M(a,b);return[x+dx,y+dk,1]},s=(V.b[0][1]+V.b[1][1])/2/100;
  const A=q(-10,-196,0,0),B=q(206,-196,0,0),D=q(-22,-160,-4*s,16*s),E=q(212,-160,12*s,14*s);
  const base=q(212,0,10*s,26*s),bl=q(0,0,-2*s,30*s);
  pushMap((x,y)=>[x,y],s*1.05,T.w); 
  limb([[E[0]-9*s,E[1],0],[E[0]-5*s,(E[1]+base[1])/2,0],[E[0]-10*s,base[1],0]],[6*s],C.earth); limb([[bl[0]+34*s,D[1],0],[bl[0]+38*s,bl[1],0]],[6*s],C.earth);
  shape([A,B,E,D],C.rust,1.8);const n=30;for(let i=0;i<=n;i++){const t=i/n;ink([[A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t,0],[D[0]+(E[0]-D[0])*t,D[1]+(E[1]-D[1])*t+(i%2)*1.2,0]],rr(.7,1.3),{gap:.3})}
  const m=(t,v)=>[A[0]+(B[0]-A[0])*t+(D[0]-A[0]+(E[0]-B[0]-D[0]+A[0])*t)*v,A[1]+(B[1]-A[1])*t+(D[1]-A[1]+(E[1]-B[1]-D[1]+A[1])*t)*v,1];
  shape([m(.6,.1),m(.78,.1),m(.8,1),m(.61,1)],PAPER,1.2);for(let i=1;i<6;i++)ink([m(.6+i*.031,.1),m(.61+i*.032,1)],.9); [[.2,.5],[.42,.9],[.9,.4]].forEach(([t,v])=>{const p=m(t,v);shape(oval(p[0],p[1],3.4*s*2,2.4*s*1.4),INK,1,{flat:1})}); // stones and a tyre keep it down
  const p=[[D[0]+4*s,D[1],1],[E[0],E[1],1],[E[0]+1,E[1]+9*s,1],[D[0]+4*s,D[1]+10*s,1]];shape(p,C.earth,1.5);ink([[D[0],D[1]+5*s,0],[E[0],E[1]+4*s,0]],.7);
  pop();
  // ribbons hanging from the plank
  const y0=(D[1]+E[1])/2+8*s; push(0,0,s*.72); const u=v=>v/(s*.72); goodsStrip(u(D[0]+60*s),u(y0),5,C.blue);goodsStrip(u(D[0]+72*s),u(y0),7,C.yellow);goodsStrip(u(E[0]-64*s),u(y0-1),6,C.rust);goodsStrip(u(E[0]-51*s),u(y0-1),4,C.green); pop();
  {const x=Math.max(15,D[0]+(E[0]-D[0])*.24);V.board={x,y:D[1]+(E[1]-D[1])*(x-D[0])/(E[0]-D[0]),s}} }
function board(){ const {x,y,s}=V.board; push(x,y,s,{rot:-.035}); // tied to the roof edge with wire; letters squeezed where the painter ran out of board
  ink('8,-52 2,-64',1);ink('112,-50 118,-62',1); shape('0,-50! 124,-53! 125,2! -1,4!',PAPER,2,{in(){ctx.globalAlpha=1}}); shape('4,-46! 120,-49! 121,-2! 3,0!',null,1);
  const w=[['O'],['U',"'"],['N'],['J'],['E','.']]; letters(w,11,-33.6,.52,C.rust,{squeeze:.3,wt:10,sp:11}); letters(w,9,-35,.52,INK,{squeeze:.3,wt:7.4,sp:11});
  ink('107,-36 114,-22 110,-9',.8,{col:C.rust});stain(4,-46,20,14);stain(62,-47,54,14);dot(3,-47,1.6);dot(121,-50,1.6);hatch('0,-8! 20,-6! 18,2! 0,4!',60,4); pop(); }

function stallFront(){ // cartons for plinths, a table, the glass-fronted box
  carton(-150,330,58,66);carton(-140,284,46,46,C.yellow);carton(-88,346,52,52); shape('-34,300! 118,296! 122,310! -36,314!',C.earth,1.5);limb('-26,312 -28,396',[8],C.earth);limb('110,308 114,396',[8],C.earth);ink('-26,380 112,330',2.2);
  for(let i=0;i<7;i++){const x=-24+i*19;shape(oval(x+6,290,8,8),C.rust,1.2,{flat:1});shape(oval(x+14,291,7,7),i%3?C.rust:C.green,1.1,{flat:1});shape(oval(x+9,280,7,7),C.rust,1.1,{flat:1});shape([[x-3,291,1],[x+21,291,1],[x+17,300,1],[x+1,300,1]],pick([C.blue,C.yellow,PAPER]),1.1,{flat:1})}
  hatch('-30,316! 110,312! 108,396! -28,398!',80,7,{w:1.1}); }
function drum(){ shape('-52,196! 0,188 52,196! 60,240 56,300 60,350 50,396! 0,406 -50,396! -60,350 -56,300 -60,240',C.blue,2); [250,318].forEach(y=>{ink([[-58,y,0],[0,y+9,0],[58,y,0]],1.7);ink([[-57,y+7,0],[0,y+16,0],[57,y+7,0]],.9)}); hatch('18,196! 52,198! 58,300! 52,394! 24,402!',85,6,{w:1.3});
  shape(oval(0,194,56,14),INK,1.6,{flat:1}); shape('-62,150! 60,146! 48,190! 0,198 -48,192!',PAPER,1.8);ink('-62,150 0,160 60,146',1.3);hatch('16,152! 58,150! 46,190! 14,196!',80,5);
  push(98,0,1);shape('-30,300! 24,296! 36,308 36,396! -32,398!',C.yellow,1.8);shape('-26,300! -24,286! -8,286! -8,299!',C.rust,1.3,{flat:1});ink('2,297 8,288 24,290 26,300',2.6);ink('-28,340 34,338',1);hatch('10,304! 36,310! 36,394! 12,396!',84,5);pop(); }

function taxi(){ const w=[[172,332],[716,332]]; shape('-10,388 200,376 700,374 930,384 960,402 700,416 200,418 20,410',C.rust,0,{flat:1,under:C.earth});hatch('0,384! 900,378! 950,400! 700,414! 60,414!',1,4.6,{w:1.5,trim:.1,break:220}); black('40,340! 850,338! 838,384 640,396 300,392 60,390');
  // inside first, seen through the glass
  const body='6,322! 4,268 18,236 60,214 226,196! 328,92 372,72 520,62 690,66 742,78! 800,130 846,208! 880,220 892,262 892,330! 800,346! 90,350!';
  shape(body,C.green,2.3,{dry:260});
  const g1='254,196! 340,104 378,88 470,82! 474,192!',g2='490,192! 488,82! 632,80! 654,190!',g3='668,190! 648,82! 716,86 742,100! 792,188!',ws='236,194! 330,96! 322,98 226,190!';
  [g1,g2].forEach(g=>shape(g,INK,3.4,{flat:1})); shape(g3,INK,2,{flat:1});
  // glass is left partly paper: slanted reflections cut through the black
  [['300,186! 372,96! 392,92! 326,190!'],['520,190! 556,82! 584,82! 552,190!'],['600,190! 622,82! 628,82! 612,190!']].forEach(a=>shape(a[0],C.blue,0,{flat:1,under:INK}));
  // the driver, elbow out
  push(392,84,1.12);const s=SKIN[2];limb('26,58 30,96',[26,40],s);shape('-34,112! -20,88 14,78 44,84 66,112!',PAPER,2);shape('44,14 24,8 4,16 2,30 -4,40 -10,46 -4,50 -5,56 -7,62 -2,68 4,78 20,78 36,66 46,44',s,2);shape('48,30! 46,2 24,-10 4,0 0,16! -28,18! -28,24! 2,24!',C.rust,2);eye(8,34,9,5,{look:-.6,lid:2.6,fold:0});ink('-4,60 6,60',2);shape('34,34 42,30 44,44 36,50',s,1.5);pop();
  limb('458,170 426,204 372,196',[26,24,19],SKIN[2]); shape('378,184 362,184 352,192 358,204 378,206',SKIN[2],1.5); shape('474,150! 444,150! 432,190! 474,200!',PAPER,1.8);
  shape('322,100! 336,96! 300,140! 288,140!',C.yellow,1.1,{flat:1});for(let i=0;i<4;i++)ink([[326-i*9,104+i*9,0],[333-i*9,106+i*9,0]],1.6,{col:C.rust,gap:0});
  // window frames painted cream by hand
  ink('482,76 482,196',7,{col:PAPER,gap:0});ink('478,78 477,196',1.3);ink('487,78 487,196',1.3); ink('250,200 480,197 660,195 796,192',2,{gap:0});
  // stripes: two yellow, one white, a rubbing strip. They do not quite meet across the door
  [[226,8],[242,8]].forEach(([y,h])=>{shape([[22,y+10,1],[240,y,1],[478,y-2,1],[478,y+h-2,1],[240,y+h,1],[20,y+h+11,1]],C.yellow,1,{flat:1});shape([[486,y+1,1],[886,y+2,1],[888,y+h+3,1],[486,y+h+1,1]],C.yellow,1,{flat:1})});
  shape('10,284! 240,270! 478,268! 478,279! 240,281! 8,296!',PAPER,1,{flat:1});shape('486,271! 786,272! 786,283! 486,282!',PAPER,1,{flat:1}); black('8,300! 478,286! 478,296! 8,312!');black('486,288! 890,292! 890,302! 486,298!');
  ink('246,200 250,300 262,340',1.7,{gap:0});ink('482,196 484,342',1.8,{gap:0});ink('660,194 664,260 636,300 628,340',1.6,{gap:0}); shape('430,214! 464,213! 464,223! 430,224!',INK,1,{flat:1});shape('604,214! 640,213! 640,223! 604,224!',INK,1,{flat:1});
  // primer patch over a repair; rust bubbling at the sill
  shape('700,300 742,292 790,300 806,330 760,344 704,340',C.pink,1.3,{dry:60}); for(let i=0;i<12;i++)shape(oval(rr(260,620),rr(328,344),rr(3,9),rr(2,4)),C.rust,.6,{flat:1,again:0}); ink('90,232 130,226 160,238',1);
  // wheels do not match
  w.forEach(([x,y],i)=>{black(oval(x,y-2,78,74),{clean:1}); shape(oval(x,y+2,66,66),INK,2,{flat:1});for(let k=0;k<26;k++){const a=k/26*6.283;ink([[x+Math.cos(a)*58,y+2+Math.sin(a)*58,0],[x+Math.cos(a)*64,y+2+Math.sin(a)*64,0]],1.4,{col:PAPER,gap:0})} shape(oval(x,y+2,38,38),i?PAPER:C.earth,1.8,{flat:1});if(i){for(let k=0;k<6;k++){const a=k*1.047+.3;dot(x+Math.cos(a)*24,y+2+Math.sin(a)*24,6)}}else{shape(oval(x,y+2,15,15),INK,1,{flat:1});for(let k=0;k<4;k++)dot(x+Math.cos(k*1.57)*25,y+2+Math.sin(k*1.57)*25,3.6)}});
  // lamps, bumpers, mirror, aerial
  black('-6,300! 60,308! 66,336! 2,340 -8,326');black('838,306! 902,300! 904,328 892,340! 836,342!');ink('0,318 60,324',1.6,{col:PAPER});shape('22,302! 32,303! 34,336! 24,337!',C.green,.8,{flat:1});shape('32,303! 40,304! 42,335! 34,336!',PAPER,.8,{flat:1});shape('40,304! 49,305! 51,335! 42,335!',C.green,.8,{flat:1});shape('14,240! 44,234! 42,262! 12,266!',PAPER,1.5);shape('44,236! 62,232! 60,258! 44,262!',C.earth,1.3,{flat:1});shape('868,212! 886,232! 890,262! 872,258!',C.rust,1.5,{flat:1});black('222,170! 254,166! 258,192! 226,196!');ink('300,110 212,-12',1.8,{gap:0});
  hatch('18,320! 100,322! 96,346! 24,344!',10,5,{w:1.2});hatch('270,306! 620,304! 616,342! 280,344!',3,7,{w:1.1,trim:.3,break:180});black('800,150! 812,146! 838,196! 824,200!');hatch('690,68! 742,80! 800,132! 846,206! 800,190! 744,100!',52,5,{w:1.2});hatch('640,214! 840,212! 880,224! 884,250! 640,250!',4,8,{w:1,trim:.3}); }

function dog(){ // tan and white, nose to the ground
  hatch('-60,92! 60,90! 100,98! -40,102!',2,4,{w:1.2,trim:.35});
  limb('58,34 64,62 60,92',[13,9,7],C.earth);limb('-38,34 -50,60 -42,92',[15,9,7],C.earth);
  shape('-56,6! -40,-6 0,-2 40,-8 62,0 74,14! 72,38 56,46 10,38 -24,40 -46,48 -58,30',C.earth,2);limb('44,34 42,64 46,94',[13,9,7],PAPER);limb('-46,30 -34,62 -36,95',[17,9,7],C.earth);
  shape('10,36 40,30 62,40 52,48 24,42',PAPER,0,{flat:1});shape('56,2! 74,8 92,30 104,46 120,58 122,66 112,68 94,62 80,52 66,38!',C.earth,2);shape('98,44 120,58 122,66 112,68 98,62',PAPER,1,{flat:1});dot(121,60,3.6);shape('78,14! 70,30 78,42 88,30!',C.rust,1.6);dot(98,40,2.4);
  ink('-56,8 -74,-8 -72,-30 -62,-40',4.4,{gap:0});ink('-57,8 -74,-8 -72,-29',2,{col:C.earth,gap:0});hatch('-46,24! 0,30! 40,24! 50,40! -40,40!',8,4.4,{w:1,trim:.35});hatch('-56,2! -34,4! -40,36! -56,28!',70,5,{w:.9});ink('-6,10 -10,26',.9);ink('4,10 1,27',.9);ink('13,9 11,26',.8);[[-36,95],[-42,92],[46,94],[60,92]].forEach(([x,y])=>ink([[x-3,y+2,0],[x+7,y+2,0]],3,{gap:0})); }
function hen(){ limb('-6,30 -8,52',[4],C.yellow);limb('8,30 10,52',[4],C.yellow);ink('-16,54 -8,51 -1,55',1.4,{gap:0});ink('3,55 10,51 18,54',1.4,{gap:0}); shape('-44,-4! -34,-22 -30,-6 -8,0 10,-6 18,-26 26,-32 34,-26 32,-10 28,14 10,32 -14,30 -34,16!',C.rust,1.9);ink('-20,6 -4,18 12,8',1.3);ink('-14,2 -2,12 8,4',1);ink('-34,4 -44,-16',1.4);ink('-30,0 -36,-22',1.2);hatch('-20,18! 14,18! 8,32! -14,30!',30,3.6);shape('20,-32 22,-40 27,-35 31,-40 33,-31',C.rust,1.1,{flat:1});shape('34,-24! 42,-21! 34,-18!',C.yellow,1.1,{flat:1});dot(28,-24,1.8); }
function chick(){ shape(oval(0,0,11,9),C.yellow,1.4,{flat:1});shape(oval(10,-8,6.5,6),C.yellow,1.2,{flat:1});dot(12,-9,1.2);ink('16,-8 20,-7',1.2);ink('-3,9 -4,16',1);ink('3,9 4,16',1); }

function banana(x,y,s){ push(x,y,s);limb('0,0 2,-46',[11,8],C.earth);limb('14,0 18,-26',[8,6],C.earth);
  [['0,-44! -20,-78 -56,-84 -84,-62! -58,-66 -24,-52',-1],['0,-44! 22,-84 58,-92 88,-70! 60,-72 26,-56'],['0,-46! -14,-88 -34,-116 -58,-122! -34,-96 -4,-60'],['2,-46! 8,-96 28,-128 52,-134! 36,-104 14,-62'],['-2,-44! -34,-52 -62,-34 -70,-8! -48,-32 -14,-36'],['16,-24! 44,-48 72,-40 84,-14! 62,-28 32,-20']].forEach(([q])=>{shape(q,C.green,1.8);const a=P(q);ink([[a[0][0],a[0][1],0],[(a[1][0]+a[5][0])/2,(a[1][1]+a[5][1])/2,0],[(a[2][0]+a[4][0])/2,(a[2][1]+a[4][1])/2,0],[a[3][0],a[3][1],0]],1.1);
   for(let i=0;i<5;i++){const f=.25+i*.14,m=(u,v)=>u+(v-u)*f;const x0=m(a[1][0],a[2][0]),y0=m(a[1][1],a[2][1]),x1=m(a[5][0],a[4][0]),y1=m(a[5][1],a[4][1]);ink([[x0,y0,0],[(x0+x1)/2,(y0+y1)/2,0]],i%2?1.8:.8,{col:i%2?PAPER:INK,gap:0})}});pop(); }
function weeds(x,y,w,n){for(let i=0;i<n;i++){const a=x+rnd()*w,h=rr(4,12);pen([[a,y+rr(-1,1)],[a+rr(-2,2),y-h*.6],[a+rr(-5,5),y-h]],rr(1,2),{col:rnd()<.7?C.green:INK,taper:.2,gap:0})}}
function smallHouse(x,y,w,h,wall,o={}){ // far houses: wall, hipped roof in rust sheet, black holes for windows
  push(x,y,1); shape([[0,-h,1],[w,-h*.98,1],[w,0,1],[0,0,1]],wall,1.2); const n=Math.max(2,Math.round(w/16)); for(let f=0;f<(o.f||1);f++)for(let i=0;i<n;i++){const a=(i+.28)*w/n,b=-h*(.8-f*.46);shape([[a,b,1],[a+w/n*.42,b,1],[a+w/n*.42,b+h*.24,1],[a,b+h*.24,1]],(i+f)%3?INK:C.blue,.8,{flat:1,again:0})}
  hatch([[w*.72,-h,1],[w,-h,1],[w,0,1],[w*.8,0,1]],80,3.4); const r=h*(o.r||.5);shape([[-w*.09,-h+2,1],[w*1.08,-h+3,1],[w*.8,-h-r,1],[w*.22,-h-r*1.04,1]],C.rust,1.4);const m=Math.round(w/3.6);for(let i=0;i<=m;i++){const t=i/m;ink([[-w*.09+t*w*1.17,-h+2,0],[w*.22+t*w*.58,-h-r,0]],rr(.45,1),{gap:.4})}
  if(o.patch)shape([[w*.4,-h+1,1],[w*.56,-h+1,1],[w*.53,-h-r*.8,1],[w*.43,-h-r*.8,1]],PAPER,.8,{flat:1}); pop(); }
function boulder(x,y,w,h){ push(x,y,1); const U=(q)=>P(q).map(a=>[a[0]/100*w,-a[1]/100*h,a[2]]);
  // the big rock leans; a long shoulder on the left, a broken face on the right
  const p=U('0,0! 1,16 8,34 13,40 20,62 32,80 44,90 52,97 66,100 78,93 85,80 90,64 97,52 101,30 100,0!');
  shape(p,PAPER,2,{in(){ shape(U('70,100 86,84 92,60 102,46 104,0! 82,0! 84,24 78,48 80,70 74,86'),C.earth,0,{flat:1}); shape(U('4,26 14,44 22,40 26,18 24,0! 0,0!'),C.earth,0,{flat:1});
    const top=a=>{let m=0;for(let i=0;i+1<p.length;i++){const[u,v]=[p[i],p[i+1]];if((u[0]<=a)!==(v[0]<=a))m=-(u[1]+(v[1]-u[1])*(a-u[0])/(v[0]-u[0]))}return m};
    // black runs where the rain comes down, in bands, never evenly
    [[.27,.05,.5],[.4,.035,.34],[.55,.08,.62],[.73,.05,.5],[.15,.04,.4]].forEach(([c,b,len])=>{for(let i=0;i<w*b*1.5;i++){const a=(c+rr(-1,1)*b*rnd())*w,t=top(a),l=t*len*rr(.3,1),st=t*rr(.8,.99),q=[];for(let j=0;j<5;j++)q.push([a+(a/w-.55)*l*.34*(j/4)+rr(-1,1),-(st-l*j/4),0]);ink(q,rr(.6,1.8),{taper:.1,gap:.4,wob:.8})}});
    for(let i=0;i<w*.9;i++){const a=rr(.06,.95)*w,h0=top(a),b=h0*rr(.06,.92),sl=(a/w-.52)*1.5,l=rr(4,15);ink([[a,-b,0],[a+l*.5,-b+l*.5*sl-1,0],[a+l,-b+l*sl,0]],rr(.5,1),{taper:.1,gap:0})}
    hatch(U('80,92 92,60 104,40 104,0! 90,0! 88,40 82,66'),66,4,{w:1}); hatch(U('88,56 104,44 104,0! 92,0!'),20,5,{w:.8}); hatch(U('0,0! 2,20 10,36 20,30 22,0!'),74,4.6,{w:.8});
    for(let i=0;i<w*.5;i++){const a=rr(.05,.95)*w,b=rnd()*top(a);dot(a,-b,rr(.4,1))} }});
  ink(U('13,40 24,46 30,40 33,28'),1.5);ink(U('90,64 82,58 80,44 74,34'),1.4);ink(U('52,97 50,84 55,70'),1.1);ink(U('30,40 38,34 44,18'),1);pop();
  // a smaller one in front, as round as a loaf
  push(x+w*.04,y,1);const s2=p2=>P(p2).map(a=>[a[0]/100*w*.4,-a[1]/100*h*.34,a[2]]);shape(s2('0,0! 0,40 18,82 48,98 80,84 98,46 100,0!'),PAPER,1.8,{in(){shape(s2('60,100 84,80 104,40 100,0! 70,0! 78,40'),C.earth,0,{flat:1});hatch(s2('66,98 84,80 104,40 100,0! 74,0! 80,44'),58,3.8,{w:.9});for(let i=0;i<40;i++){const a=rr(4,90),b=rr(4,80);ink(s2(a+','+b+' '+(a+rr(2,7))+','+(b-rr(1,6))),.7)}}});
  shape(s2('14,78! 30,94 40,99! 46,70! 34,60 20,54!'),C.blue,1.3,{flat:1});ink(s2('28,90 32,62'),.8);shape(s2('46,100! 62,98 72,92! 78,58! 62,66 50,62!'),PAPER,1.3,{flat:1,in(){for(let i=0;i<5;i++)ink(s2((48+i*7)+',100 '+(52+i*7)+',56'),1.4,{col:C.rust,gap:0})}});pop(); }
function bush(x,y,w,h,z){const p=[];const n=11;for(let i=0;i<=n;i++){const t=i/n*Math.PI;p.push([x+w/2-Math.cos(t)*w/2*rr(.92,1.06),y-Math.sin(t)*h*rr(.86,1.08),0])}p.push([x+w*.98,y,1],[x+w*.02,y,1]);foliage(p,{z})}
function tree(x,y,s){ push(x,y,s);limb('0,0 -4,-60 6,-110',[17,12,10],C.earth);limb('0,-60 -26,-96 -34,-120',[8,6,4],C.earth);limb('4,-90 30,-120',[7,4],C.earth);hatch('2,0! 9,0! 8,-90! 2,-90!',86,2.6);
  foliage('-70,-112 -78,-140 -58,-164 -40,-168 -22,-196 10,-204 38,-192 52,-168 76,-154 80,-126 56,-108 30,-114 8,-102 -18,-112 -44,-100',{z:7*Math.max(.8,s)}); pop(); }
function pole(x,k){ const y=gy(k),h=k*4.6; push(0,0,1);limb([[x,y,0],[x+3,y-h*.5,0],[x+2,y-h,0]],[k*.1,k*.085,k*.07],PAPER);hatch([[x+1,y,1],[x+k*.05,y,1],[x+k*.05,y-h,1],[x+2,y-h,1]],88,2.2,{w:.9});
  limb([[x-k*.42,y-h*.93,0],[x+k*.46,y-h*.945,0]],[k*.06],C.earth);limb([[x-k*.3,y-h*.84,0],[x+k*.34,y-h*.85,0]],[k*.05],C.earth);[-.38,-.12,.18,.42].forEach(t=>{shape(oval(x+k*t,y-h*.95-k*.05,k*.03,k*.05),PAPER,1,{flat:1})});
  // meter boxes and the knot of cable everybody has added to
  shape([[x-5,y-h*.42,1],[x+8,y-h*.42,1],[x+8,y-h*.35,1],[x-5,y-h*.35,1]],INK,1,{flat:1});for(let i=0;i<4;i++)ink(oval(x+3,y-h*.72,k*.11+i,k*.15+i*.6,rr(-.3,.3)),.8,{closed:1,gap:0});pop(); return[x,y-h*.95,k]; }

function ground(){ const h=V.back.y-6; const d=[[-5,h,1],[V.W*.4,h-3,0],[V.W+5,h,1],[V.W+5,V.H+5,1],[-5,V.H+5,1]]; push(0,0,1);plate(curve(d,true),C.earth,{dry:150});
  // worn paler where the wheels go: paper left unprinted, in dry streaks
  for(let i=0;i<150;i++){const t=Math.pow(rnd(),.7),y=h+20+(V.H-h-20)*t,x=rr(-20,V.W),l=rr(8,46)*(.3+t);pen([[x,y],[x+l*.5,y+rr(-1,1)],[x+l,y+rr(-1.4,1.4)]],rr(.7,2.8)*(.4+t),{col:PAPER,taper:.1,gap:.3})}
  for(let i=0;i<130;i++){const t=Math.pow(rnd(),.8),y=h+16+(V.H-h-16)*t,x=rr(0,V.W),l=rr(4,26)*(.35+t);pen([[x,y],[x+l*.5,y+rr(-1,1)*1.4],[x+l,y+rr(-1,1)]],rr(.4,1.2)*(.5+t*.7),{taper:.1,gap:.2})}
  // damp and trodden places: a second flat, scrubbed on, with the brush running dry at the ends
  const L2=V.scrub;L2.forEach(([x,y,w,n])=>{for(let i=0;i<n;i++){const v=rr(-1,1),l=w*Math.sqrt(1-v*v)*rr(.4,1),a=x-l/2+rr(-.2,.2)*w,q=[];for(let j=0;j<5;j++)q.push([a+l*j/4,y+v*w*.13+rr(-.8,.8)]);pen(q,rr(.8,2.4)*(.5+w/260),{col:C.rust,taper:.05,gap:.3,wob:1,tl:40})}});
  // a wheel rut, only where it bit: short tread marks and a broken edge
  V.ruts.forEach(([x0,y0,x1,y1,b])=>{for(let i=0;i<46;i++){const t=i/46;if(nz(t*7+x0)<-.15)continue;const x=x0+(x1-x0)*t+b*Math.sin(t*3.1),y=y0+(y1-y0)*t,z=(y-V.hy)/(V.H-V.hy),r=2+z*8;pen([[x,y],[x+r,y+rr(-1,1)]],.5+z*.9,{taper:.2,gap:0});if(i%3===0)pen([[x-2,y],[x-1+rr(-1,1),y+r*1.2]],.8,{taper:.1,gap:0})}});
  // litter: pure-water sachets, a flattened carton
  for(let i=0;i<9;i++){const t=rnd(),y=h+50+(V.H-h-70)*t,x=rr(14,V.W-20),r=(3+t*5);shape([[x,y,1],[x+r*1.5,y-r*.3,1],[x+r*1.8,y+r*.5,1],[x+r*.9,y+r*.4,0],[x+r*.2,y+r*.8,1]],pick([PAPER,PAPER,C.blue,INK]),.9,{flat:1,again:0})}
  const sp=[];for(let i=0;i<9;i++)sp.push([rr(10,V.W-10),rnd()]);for(let i=0;i<54;i++){const c=pick(sp),t=Math.min(1,Math.max(0,c[1]+rr(-.05,.05))),y=h+26+(V.H-h-26)*t,x=c[0]+rr(-1,1)*(18+60*t)*rnd(),r=rr(1,3.4)*(.35+t);shape(oval(x,y,r*1.5,r,0,.2),rnd()<.4?PAPER:C.earth,.8,{flat:1,again:0});pen([[x-r,y+r],[x+r*2.4,y+r*1.1]],.8,{taper:.2,gap:0})}
  pop(); }
function gutter(){ const M=facade(390),b=a=>M(a,0),k=a=>{const[,y]=b(a);return(y-V.hy)/V.eh}; const e=(a,o)=>{const[x,y]=b(a);return[x,y+o*k(a)/80,1]}; const far=V.W+20,yr=o=>gy(V.b[1][1]*.93)+o*.62;
  const lip=(o1,o2)=>[e(-20,o1),e(390,o1),[far,yr(o1),1],[far,yr(o2),1],e(390,o2),e(-20,o2)];
  push(0,0,1); shape(lip(12,20),PAPER,1.3);{const d=curve(lip(19,31),true);ctx.fillStyle=INK;trace(d);ctx.fill()} shape(lip(30,38),PAPER,1.4); hatch(lip(33,38),84,3.4,{w:.8});
  for(let i=0;i<30;i++){const a=rr(-10,390),[x,y]=e(a,rr(23,29));pen([[x,y],[x+rr(3,9),y+rr(-.6,.6)]],.9,{col:pick([PAPER,C.blue,C.green]),gap:0})}
  for(let i=0;i<26;i++){const a=rr(196,470),q=a>390?[rr(e(390,0)[0],V.W),yr(18)]:e(a,13);for(let g=0;g<4;g++)pen([[q[0]+g*1.5,q[1]],[q[0]+g*1.5+rr(-3,3),q[1]-rr(3,8)]],1.2,{col:g%2?C.green:INK,taper:.2,gap:0})}
  [[70,58],[262,40]].forEach(([a,w],i)=>{const A=e(a,9),B=e(a+w,8),c=e(a+w+4,41),d=e(a-3,44);shape([A,B,c,d],PAPER,1.7);shape([d,c,[c[0],c[1]+4,1],[d[0],d[1]+5,1]],INK,1,{flat:1});ink([[A[0]+6,A[1]+4,0],[(A[0]+B[0])/2-3,(A[1]+d[1])/2,0],[(A[0]+B[0])/2+4,d[1]-3,0]],1);hatch([A,B,c,d],8,6,{w:.6,trim:.4})}); pop(); }

function sky(p){ // cloud banks laid in with a dry brush and the side of the pen, thinner as they go up
  push(0,0,1); const B=p?[[330,60,190,26],[300,112,230,18],[372,176,150,22],[330,236,170,14],[60,38,120,10]]:[[560,34,240,12],[760,24,200,10],[660,62,300,9],[420,46,120,8]];
  B.forEach(([x,y,w,h])=>{for(let i=0;i<h*.9;i++){const v=rr(-1,1),l=w*Math.sqrt(1-v*v)*rr(.2,.8),a=x+rr(-.4,.4)*w-l/2,q=[];for(let j=0;j<6;j++)q.push([a+l*j/5,y+v*h+Math.sin(j*1.3+i)*.9,0]);ink(q,rr(.4,1),{taper:.05,gap:.8,wob:.6,tl:40})}});
  (p?[[300,300],[318,288],[196,60],[350,130]]:[[590,96],[612,88],[700,40]]).forEach(([x,y])=>{ink([[x-6,y-2,0],[x-3,y-5,0],[x,y,0],[x+4,y-6,0],[x+8,y-3,0]],1.3,{gap:0})}); pop(); }
function tank(x,y,h){ push(x,y,1);[[-13,-15],[13,15],[-4,-4],[6,7]].forEach(([a,b])=>ink([[a,-h,0],[b,0,0]],1.7,{gap:0}));for(let i=0;i<3;i++){const u=-h*(i+.2)/3;ink([[-15,u,0],[14,u-h/3.4,0]],.9);ink([[14,u,0],[-14,u-h/3.4,0]],.9);ink([[-15,u,0],[15,u,0]],1.1)} shape([[-20,-h,1],[20,-h-1,1],[20,-h+3,1],[-20,-h+3,1]],C.rust,1);
  shape([[-17,-h-1,1],[-18,-h-28,0],[-12,-h-35,0],[-4,-h-37,0],[4,-h-37,0],[13,-h-34,0],[18,-h-27,0],[17,-h-1,1]],INK,1.4,{flat:1});[8,15,22].forEach(q=>ink([[-16,-h-q,0],[0,-h-q+2,0],[16,-h-q,0]],.9,{col:PAPER,gap:.3}));ink([[15,-h-6,0],[22,-h,0],[21,0,0]],1.3,{gap:0});pop(); }
function antenna(x,y,h){push(x,y,1);ink([[0,0,0],[1,-h,0]],1.5,{gap:0});ink([[-15,-h+3,0],[18,-h-2,0]],1.3,{gap:0});[-12,-6,0,6,12,16].forEach((a,i)=>ink([[a,-h+1-a*.15-(8-i),0],[a+.6,-h+1-a*.15+(8-i),0]],1,{gap:0}));pop()}
function scene(L){ V=L; reseed(L.seed||23); const {W,H}=L,m=9; T.w=L.lw||1; ctx.fillStyle=PAPER;ctx.fillRect(0,0,W,H);
  ctx.save();ctx.beginPath();ctx.moveTo(m+1.8,m-1.4);ctx.lineTo(W-m+1.6,m-.4);ctx.lineTo(W-m+2.2,H-m-1.8);ctx.lineTo(m+1,H-m-.6);ctx.closePath();ctx.clip(); const p=W<H;
  // sky: overcast. Bare paper, a few flat pen strokes for cloud
  sky(p);
  L.behind(); ground(); L.mid&&L.mid(); 
  building(); gutter(); leanto(); board(); L.wires(); L.people(); push(0,0,1);for(let i=0;i<150;i++)dot(rr(m,W-m),rr(m,H-m),rr(.25,.7),rnd()<.6?INK:PAPER);pop(); ctx.restore();
  // age: a few rust-brown specks in the margin and near the spine edge
  push(0,0,1);for(let i=0;i<60;i++){const e=rnd(),x=e<.6?rr(1,m+6):rr(0,W),y=e<.6?rr(0,H):(rnd()<.5?rr(1,m+4):rr(H-m-4,H));dot(x,y,rr(.3,1.1),C.earth)}pop();
  // frame ruled by hand, corners run past
  push(0,0,1);[[[m-2,m,0],[W-m+3,m+.6,0]],[[W-m,m-3,0],[W-m-.5,H-m+2,0]],[[W-m+2,H-m,0],[m-3,H-m-.4,0]],[[m,H-m+3,0],[m+.4,m-2,0]]].forEach(q=>ink(q,2.4,{gap:0,taper:.8,wob:.5}));pop(); }

LAY.p.behind=()=>{ push(0,0,1); bush(236,420,120,70,6);bush(330,410,130,84,6); boulder(226,486,176,238); bush(384,440,70,66,6);
  smallHouse(372,444,56,30,C.yellow);smallHouse(330,466,50,26,PAPER,{patch:1});smallHouse(392,480,60,34,C.pink,{f:1});smallHouse(236,482,42,24,C.yellow);smallHouse(286,486,66,32,PAPER); 
   bush(344,492,40,22,5);tree(408,488,.72); antenna(150,125,64); banana(300,492,.36);weeds(290,492,130,60); pop(); push(320,442,.095);shade();pop();push(356,446,.095);shade(0,2);pop(); };
LAY.p.wires=()=>{ const a=pole(...V.pole); const[x,y,k]=a; [[-.38,60,8],[-.12,46,10],[.18,30,14],[.42,20,12]].forEach(([t,e,s],i)=>{wire(x+k*t,y,-5,e+i*26,s+8);wire(x+k*t,y,W2(),y-40+i*17,s)}); wire(x,y+34,W2(),y+70,16,.9);wire(x,y+40,150,238,10,1);wire(x,y+44,206,300,-6,.8);wire(x+4,y+84,340,420,8,.7); };
const W2=()=>V.W+6;
LAY.p.people=()=>{ at(286,62,walker); at(...V.drum,drum,{dry:1}); at(...V.stall,stallFront,{dry:1}); push(156,gy(80)-80*.86,80*.86/400);shopkeeper();pop();
  at(...V.taxi,taxi,{dry:1}); at(372,172,babyBack); at(243,118,fatherTalk);
  push(318,672,.42);dog();pop(); at(...V.girl,girl); at(...V.gran,gran); push(356,812,.74,{});hen();pop();push(396,848,.6);chick();pop();push(326,838,.56,{flip:1});chick();pop();push(342,858,.6);chick();pop(); };
LAY.l.behind=()=>{ push(0,0,1);bush(330,196,170,60,6);boulder(352,236,190,196);bush(520,200,150,64,6);bush(760,196,190,70,6);
  smallHouse(540,192,60,34,PAPER,{f:1});smallHouse(612,186,72,44,C.yellow,{f:2,patch:1});smallHouse(500,218,64,32,C.pink);smallHouse(700,206,64,36,PAPER);smallHouse(578,226,70,30,C.yellow);
 tree(806,232,.96); smallHouse(836,232,130,74,C.yellow,{f:1,patch:1}); smallHouse(680,234,84,40,C.pink); tank(664,232,72); push(846,232,1);windowL(10,-56,26,30);windowL(80,-56,26,30);stain(0,-74,116,18);hatch([[-10,-16,1],[118,-14,1],[118,0,1],[-10,0,1]],84,3,{w:1.1});pop(); wire(778,172,838,168,5,1);cloth(786,173,16,20,PAPER);cloth(805,175,13,17,C.blue);cloth(820,173,15,22,C.pink); antenna(900,130,40); pop(); push(520,196,.095);shade();pop();push(534,196,.095,{flip:1});shade();pop();push(700,196,.1);shade(0,2);pop();push(0,0,1);banana(500,232,.42);weeds(490,234,170,60);weeds(820,234,110,50);pop(); };
LAY.l.wires=()=>{ const[x,y,k]=pole(...V.pole);[[-.38,8],[-.12,10],[.18,14],[.42,12]].forEach(([t,s],i)=>{wire(x+k*t,Math.max(y,-20),-5,-30+i*20,s);wire(x+k*t,Math.max(y,-20),W2(),18+i*11,s+14)});wire(x,40,W2(),92,22,.9);wire(x,60,226,96,8,1); };
LAY.l.people=()=>{ at(416,60,walker);at(...V.drum,drum,{dry:1});at(...V.stall,stallFront,{dry:1});push(218,gy(76)-76*.86,76*.86/400);shopkeeper();pop();
  at(...V.taxi,taxi,{dry:1});at(98,132,kegBoy);at(612,108,fatherTalk);at(452,122,father);at(866,140,babyBack);push(520,332,.32,{flip:1});dog();pop();at(...V.girl,girl);at(...V.gran,gran); at(744,146,boy);push(846,378,.46,{flip:1});hen();pop();push(812,398,.5);chick();pop();push(874,402,.46,{flip:1});chick();pop(); };
