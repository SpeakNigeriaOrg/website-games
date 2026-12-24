// Home time on a street in Abeokuta. Two layouts, one box of pieces.
const torn=(d,c='#e6e1d3',a=.75)=>cut(d,c,{lift:0,a,tex:'grain',jag:3.2}); // overcast: tissue, torn not cut
function pair(x,y,k){ at(x-164*k,y+3*k,k,()=>girl({lead:true,lookBack:true})); at(x,y,k,()=>granny({lead:true,tilt:3,lean:3})); }
function town(){ // back to front, every roof overlapping the next
  at(204,300,1,()=>mast(196)); at(150,372,1,()=>tree(120,150,6)); at(92,356,1.12,()=>olumo()); at(10,300,1,()=>tree(110,120,21)); at(196,384,1,()=>tree(86,110,14)); bush(-20,352,130,40,31,'#3b5a44');
  farRoof(166,372,70,34,C.cream,{c:'#7e3a27'}); farRoof(20,372,74,34,C.earth,{patch:'#b9b0a1',stain:1}); bush(96,384,90,30,17,'#2f6a50');
  farRoof(118,408,84,38,'#c0ab8c',{c:'#b0623f',stain:1,patch:'#b8633a'}); farRoof(-2,410,70,36,C.cream,{stain:1}); at(172,450,.86,()=>archHouse(112)); at(28,446,.88,()=>tank()); farRoof(82,446,86,42,C.earth,{c:'#7e3a27',patch:'#b9b0a1'}); }
function portrait(){
  cut(rect(-8,-600,446,1160,1),'#cdd3d2',{lift:0});
  torn('M -10 40 L 60 24 L 130 46 L 210 30 L 300 52 L 440 28 L 440 96 L 330 118 L 250 98 L 150 128 L 60 104 L -10 130 Z'); torn('M -10 180 L 70 158 L 150 176 L 230 160 L 240 214 L 120 236 L 40 216 L -10 240 Z'); torn('M 120 -10 L 440 -10 L 440 16 L 300 34 L 190 14 Z','#c3c0b6',.7);
  town();
  bush(-10,470,470,34,4,'#3b5a44'); cut(rect(168,440,50,150,1),'#5a3a2c',{lift:0}); dirt(rect(168,440,50,150,1),.4);
  cut('M -8 566 L 140 560 L 440 570 L 440 950 L -8 950 Z',C.earth,{lift:0,tex:'grit'});
  tar('M -8 634 L 60 640 L 150 630 L 250 638 L 340 630 L 440 636 L 440 742 L 350 748 L 270 738 L 160 744 L 70 732 L -8 736 Z');
  stones(9,0,606,430,24,36); nylon(262,618,.6,0);
  at(-34,578,1,()=>oldHouse({w:206})); at(212,590,1,()=>{ flats(); shop(); }); at(196,604,1,-1.6,()=>pole(372));
  wire(161,242,-10,190,14); wire(175,241,-10,204,16); wire(199,240,440,96,34); wire(213,240,440,112,38); wire(161,243,-10,262,20,.8); wire(213,241,300,322,18,.8); wire(199,300,440,330,30,1.3);
  at(158,602,.8,()=>drums());
  at(128,626,.26,()=>pupil(C.cream,C.blue,'clay',lowcut,C.black,false)); at(152,632,.235,()=>pupil(C.cream,C.blue,'bark',rows,'#7e3a27',true));
  at(24,664,.35,()=>father());
  at(398,618,.8,2,()=>umbrella()); at(346,617,.262,()=>youth(),true);
  at(500,712,1.02,()=>taxi(),true);
  gutter(-10,762,442,802,18,[[352,70]]);
  at(398,790,.4,()=>hawker()); weeds(20,776,1); weeds(300,804,.8);
  stones(3,0,815,430,112,110); nylon(306,914,1,10); bag(182,922,.9,-8); bag(300,836,.6,20); nylon(30,828,.8,-20);  dirt('M -8 842 C 90 826 180 836 440 852 L 440 860 C 200 846 100 838 -8 854 Z',.14,C.rust); dirt('M -8 868 C 90 850 240 862 440 878 L 440 887 C 240 872 100 862 -8 880 Z',.14,C.rust); dirt('M 170 893 L 300 890 L 322 902 L 240 906 L 168 903 Z',.32); dirt('M 14 905 L 120 897 L 130 906 L 40 916 Z',.32);
  pair(222,898,.92); at(372,884,.92,()=>dog(),true);
  litter([[40,860,C.cream,20],[336,840,C.cream,70],[120,925,C.blue,10],[400,916,C.cream,-20],[210,922,'#b98a5c',40]]);
}
function landscape(){
  cut(rect(-8,-600,948,900,1),'#cdd3d2',{lift:0}); torn('M -10 20 L 160 8 L 300 28 L 480 10 L 700 30 L 940 14 L 940 70 L 740 92 L 560 66 L 330 90 L 140 70 L -10 96 Z'); torn('M 300 -10 L 940 -10 L 940 6 L 640 16 L 440 4 Z','#c3c0b6',.7);
  at(20,230,1,()=>tree(150,160,33)); at(330,-116,1,()=>town()); at(780,240,1,()=>tree(150,190,44)); at(906,230,1,()=>tree(130,150,52)); farRoof(40,206,100,40,C.earth,{stain:1}); farRoof(-4,232,84,42,'#c0ab8c',{c:'#7e3a27'}); farRoof(742,226,96,44,C.earth,{patch:'#b9b0a1',stain:1}); farRoof(850,206,90,40,C.cream,{c:'#b0623f',stain:1}); farRoof(300,240,90,46,C.cream,{stain:1}); farRoof(404,250,104,52,'#c0ab8c',{c:'#7e3a27',patch:'#b9b0a1',stain:1}); at(500,252,.95,()=>archHouse(128)); farRoof(724,250,70,40,C.cream,{stain:1}); 
  bush(-10,262,300,50,8,'#3b5a44'); bush(700,262,250,56,12,'#3b5a44');
  cut('M -8 238 L 300 232 L 600 240 L 940 234 L 940 270 L -8 270 Z','#b0714f',{lift:.4,tex:'brush'}); cut('M -8 258 L 300 252 L 600 260 L 940 254 L 940 440 L -8 440 Z',C.earth,{lift:0,tex:'grit'}); tar('M -8 304 L 150 310 L 420 300 L 640 308 L 940 300 L 940 366 L 700 374 L 420 364 L 180 372 L -8 366 Z');
  stones(5,0,280,930,18,44); nylon(470,290,.8,10); bag(500,286,.7,0);
  at(66,268,.92,()=>oldHouse({w:214})); at(764,266,.9,()=>oldHouse({w:196,plain:true,wall:'#c0ab8c'})); at(552,272,.72,()=>{ flats(); shop({kx:88}); }); at(738,300,.86,()=>umbrella()); at(700,286,.6,-3,()=>umbrella()); at(536,284,.86,-1.6,()=>pole(330));
  wire(512,14,-10,-30,20); wire(524,14,-10,-10,30); wire(548,14,940,20,34); wire(560,14,940,40,34); wire(560,15,790,150,24,.8);
  at(276,284,.76,()=>drums()); at(234,300,.24,()=>pupil(C.cream,C.blue,'clay',lowcut,C.black,false)); at(256,304,.22,()=>pupil(C.cream,C.blue,'bark',rows,'#7e3a27',true));
  at(122,304,.27,()=>youth(),true); at(96,320,.31,()=>father()); at(160,366,.8,()=>okada(),true); at(800,356,.92,()=>taxi(),true); nylon(330,384,.7,0); bag(560,422,.8,10);
  gutter(-10,388,942,398,13,[[640,64]]); at(690,392,.34,()=>hawker()); stones(3,0,404,930,24,90);
  dirt('M 320 420 L 460 416 L 470 424 L 330 428 Z',.32); dirt('M 200 424 L 290 418 L 300 424 L 210 430 Z',.32);  weeds(600,414,.8);
  pair(392,420,.745); at(866,426,.66,()=>boy({mouth:'talk',look:2.5,tilt:-2}),true); at(-8,440,1.05,()=>table(170)); at(520,420,.7,()=>dog());
  litter([[250,414,C.cream,20],[470,412,C.cream,70],[740,418,C.blue,10],[600,408,C.cream,-20]]);
}
// The page is cut to the window: feet always at the bottom edge, spare height becomes sky, short windows lose sky first.
function draw(){ const W=innerWidth,H=innerHeight,wide=W>H,bw=wide?932:430,bh=wide?430:932, k=Math.min(W/bw,H/(bh*(wide?.9:.8))); setup(document.getElementById('c'),W,H); BASE=k; ctx.fillStyle=C.black; ctx.fillRect(0,0,W,H); ctx.save(); ctx.beginPath(); ctx.rect((W-bw*k)/2,0,bw*k,H); ctx.clip(); M=[k,0,0,k,(W-bw*k)/2,H-bh*k]; (wide?landscape:portrait)(); ctx.restore(); }
let late; addEventListener('resize',()=>{ clearTimeout(late); late=setTimeout(draw,120); }); draw();
