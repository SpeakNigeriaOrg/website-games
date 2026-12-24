// Six people on two sheets of sugar paper. Phone: two rows of three. Wide: one row.
const SW=[['school',C.yellow],['adire','oniko','sanyan'],['etu',C.cream],['lozenge','gingred'],['plaid',C.blue],['#85291f',C.cream]]; // the scraps each one is cut from
function drawCast(){ const W=innerWidth,H=innerHeight,wide=W>H; setup(document.getElementById('c'),W,H); M=[1,0,0,1,0,0];
  ctx.fillStyle=C.stone; ctx.fillRect(0,0,W,H);
  const who=[girl,granny,father,keeper,driver,boy], rows=wide?1:2, n=6/rows, k=wide?Math.min(W/930,H/430)*.8:Math.min(W/430,H/932)*.88; BASE=Math.max(1,k);
  for(let r=0;r<rows;r++){ const y0=r*H/rows, h=H/rows; cut(rect(-6,y0-4,W+12,h*.74+4,3),C.stone,{lift:0}); cut(rect(-6,y0+h*.74,W+12,h*.26+6,3),C.earth,{lift:1,tex:'grit'});
    for(let i=0;i<n;i++) (SW[r*n+i]).forEach((c,q)=>at(W*(i+.5)/n+(q-(SW[r*n+i].length-1)/2)*(wide?39:48)*k,y0+(wide?6:24)*k,wide?k*.8:k,(q*3+i)%5-2,()=>cut(rect(-20,0,40,34,3),c,{lift:1,cs:.7})));
    for(let i=0;i<n;i++){ const x=W*(i+.5)/n+[0,4,6,18,-2,0][r*n+i]*k; at(x,y0+h*.93+[0,-6,3,0,-4,4][r*n+i]*k,k,()=>who[r*n+i]()); } } }
addEventListener('resize',drawCast); drawCast();
