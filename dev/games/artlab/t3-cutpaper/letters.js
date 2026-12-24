// Sign-writer's capitals, drawn as shapes on a 100-high body. Marks and under-dots are part of the letter.
const GL={
 I:[24,'M 1 -100 L 22 -101 L 23 0 L 0 1 Z'], L:[54,'M 0 -100 L 21 -101 L 20 -20 L 52 -22 L 54 0 L 0 1 Z'],
 E:[55,'M 0 -100 L 52 -102 L 51 -81 L 20 -81 L 21 -61 L 45 -62 L 44 -42 L 20 -41 L 20 -20 L 53 -21 L 54 0 L 0 1 Z'],
 O:[68,'M 0 -50 C 0 -82 13 -102 34 -102 C 56 -102 68 -82 68 -50 C 68 -18 56 2 34 2 C 12 2 0 -18 0 -50 Z M 22 -50 C 22 -26 27 -17 34 -17 C 42 -17 47 -26 47 -50 C 47 -74 42 -83 34 -83 C 27 -83 22 -74 22 -50 Z'],
 J:[48,'M 24 -100 L 47 -101 L 47 -28 C 47 -7 35 3 19 3 C 4 3 -4 -8 -4 -27 L 16 -29 C 16 -20 18 -17 21 -17 C 25 -17 26 -21 26 -29 Z'],
 A:[70,'M 0 0 L 24 -101 L 46 -100 L 71 0 L 49 1 L 45 -20 L 26 -20 L 22 1 Z M 30 -39 L 41 -39 L 35 -70 Z'],
 S:[56,'M 54 -70 L 34 -68 C 34 -80 31 -84 27 -84 C 22 -84 20 -80 20 -76 C 20 -68 26 -64 36 -58 C 48 -51 56 -43 56 -28 C 56 -8 44 2 28 2 C 10 2 0 -9 0 -29 L 20 -31 C 20 -20 23 -15 28 -15 C 33 -15 36 -19 36 -25 C 36 -34 30 -38 20 -44 C 8 -51 0 -60 0 -74 C 0 -92 11 -102 28 -102 C 45 -102 54 -91 54 -70 Z'],
 N:[62,'M 0 1 L 0 -100 L 21 -101 L 42 -46 L 41 -100 L 61 -101 L 62 0 L 42 1 L 20 -55 L 20 0 Z'],
 U:[62,'M 0 -100 L 21 -101 L 21 -30 C 21 -21 25 -17 31 -17 C 38 -17 41 -21 41 -30 L 41 -100 L 61 -101 L 62 -29 C 62 -8 50 3 31 3 C 11 3 0 -8 0 -29 Z'],
 K:[65,'M 0 1 L 0 -100 L 21 -100 L 21 -60 L 41 -101 L 64 -100 L 39 -56 L 66 0 L 42 1 L 26 -36 L 21 -27 L 21 0 Z'],
 B:[60,'M 0 0 L 0 -100 L 30 -101 C 47 -101 56 -92 56 -76 C 56 -65 52 -57 45 -53 C 55 -49 60 -41 60 -28 C 60 -9 49 0 31 0 Z M 21 -60 L 28 -60 C 34 -60 36 -65 36 -71 C 36 -78 34 -83 28 -83 L 21 -83 Z M 21 -18 L 29 -18 C 36 -18 39 -23 39 -31 C 39 -39 36 -43 29 -43 L 21 -43 Z'] };
/* lettering(['O.','J','A`'],x,y,size,{col,drop,gap}) — '.' under-dot, '`' low, "'" high */
function lettering(list,x,y,size,o={}){ const k=size/100, r=rng(hash(list.join('')+x)); at(x,y,k,o.rot||0,()=>{ let cx=0; list.forEach((t,i)=>{ if(t===' '){ cx+=30; return; }
    const [w,d]=GL[t[0]], sq=o.squeeze?1-o.squeeze*Math.max(0,i-list.length+3)*.08:1; const parts=[d];
    if(t.includes('.')) parts.push(oval(w/2-1,17,8.5,8)); if(t.includes('`')) parts.push(`M ${w/2-20} -131 L ${w/2-5} -137 L ${w/2+9} -112 L ${w/2-1} -109 Z`); if(t.includes("'")) parts.push(`M ${w/2+19} -132 L ${w/2+4} -138 L ${w/2-8} -112 L ${w/2+2} -109 Z`);
    at(cx,(r()-.5)*5,1,(r()-.5)*3,()=>{ const s0=M.slice(); M=[M[0]*sq,M[1]*sq,M[2],M[3],M[4],M[5]];
      if(o.drop) at(6,6,1,0,()=>parts.forEach(p=>cut(p,o.drop,{lift:0,jag:.6}))); parts.forEach(p=>cut(p,o.col||C.black,{lift:o.lift||0,jag:.6,a:o.a,tex:o.tex}));
      if(o.stencil) cut(`M ${w/2-1.6} -108 L ${w/2+1.8} -108 L ${w/2+1.6} 6 L ${w/2-2} 6 Z`,o.stencil,{lift:0,jag:.4}); M=s0; }); cx+=w*sq+(o.gap??10)+(r()-.5)*5; }); }); }
