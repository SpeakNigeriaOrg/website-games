// The two families of the page about family words: one man and one woman, painted in the way of ../thank-you-2/folk.js, dressed ten ways. They are put into that wall's lists (ALL, ROOM).
'use strict';
{
  const cap = (col, dots) => { const H = S([[-66, -146, 1], [-70, -196], [-34, -222], [30, -230], [80, -214], [90, -170], [76, -128, 1], [40, -152], [-20, -158]]); paint(H, col, { dir: 10 }); inside(H, () => { for (let i = 0; i < 9; i++) dab(-60 + i * 18, -178 - (i % 2) * 18, 5, 5, dots); }); line(H, T.black, 3.4, { closed: 1, t0: .7, t1: .7 }); };
  const man = ({ skin, c, legs = '#39465a', old, hat, trim, beard, smile = 4 }) => {
    const k = SK[skin]; shoe(-44, 0, 0); shoe(44, -2, 4); trousers(0, -326, legs);
    limb(along([[-66, -510], [-94, -410], [-84, -306]], [34, 30, 24]), k); hand(-84, -310, -4, .95, k, 'hang');
    if (trim) wear('-34,-556 -66,-540 -88,-486 -96,-300 -100,-206! 0,-192 104,-206! 100,-300 92,-486 72,-542 34,-558', c, { sh: '26,-566! 20,-460 40,-330 24,-180! 160,-180! 160,-566!', folds: ['-58,-350 -62,-230', '40,-330 44,-220'] });
    else wear('-34,-556 -64,-540 -84,-486! -70,-310! 0,-300 74,-310! 88,-486 70,-542 34,-558', c, { sh: '26,-566! 20,-460 36,-380 24,-290! 140,-290! 140,-566!', folds: ['-48,-350 -18,-360', '44,-360 38,-330'] });
    if (trim) { line([[-36, -552], [-26, -500], [-4, -470], [22, -500], [36, -554]], trim, 8, { even: 1 }); line([[-4, -470], [-3, -390]], trim, 7, { even: 1 }); } else for (let i = 0; i < 5; i++) dab(-4, -520 + i * 42, 4, 4, T.white); sleeve([[-56, -532], [-86, -452]], [48, 46], c);
    neck(0, -556, k); at(-2, -566, .57, -2, () => { face34({ skin: k, jaw: old ? 7 : 3, cheek: old ? 3 : 1, nose: 3, mouth: 2, smile, lid: 3, browW: 7, fold: old ? 2.4 : .8, look: -4, old: old ? 1 : 0, ...(old ? { browcol: T.grey } : {}) }); if (hat) cap(hat, T.yellow); else crop34({ h: 0 }); if (beard) beard34(old ? T.grey : mix(T.black, k[1], .2)); });
    limb(along([[76, -516], [108, -420], [94, -312]], [35, 31, 24]), k); hand(94, -316, 6, .95, k, 'hang'); sleeve([[64, -540], [100, -456]], [48, 46], c, { sh: '88,-556! 92,-440! 160,-440! 160,-556!' });
  };
  const woman = ({ skin, c, skirt = T.blue, prints = 'keys', tie, dots = T.yellow, old, bun, specs }) => {
    const k = SK[skin]; slipper(-34, 0, 0, k, T.yellow); slipper(50, -2, 5, k, T.yellow); limb('-46,-80! -46,-30 -28,-20! -14,-22! -12,-80!', k); limb('26,-80! 32,-26 50,-22! 62,-26! 62,-80!', k);
    wear('-56,-330! -74,-200 -70,-52! 6,-42 86,-56! 94,-200 78,-330!', skirt, { print: print(prints, 1.6, 8), sh: '28,-340! 24,-200 38,-30! 140,-30! 140,-340!', mul: '#a39c98' });
    wear('-30,-508 -58,-492 -78,-440 -66,-318! 4,-306 84,-318! 90,-440 68,-494 34,-510', c, { sh: '30,-516! 22,-420 40,-350 26,-296! 140,-296! 140,-516!' });
    neck(2, -506, k); at(-2, -514, .56, -4, () => { if (bun) { dab(14, -238, 44, 38, T.black); } face34({ skin: k, jaw: -2, cheek: 5, nose: 1, mouth: 3, smile: 6, lid: 3, down: 0, look: -5, fold: old ? 2.2 : .6, old: old ? 1 : 0, ...(old ? { browcol: T.grey } : {}) }); if (bun) crop34({ h: 8 }); else tie34(tie, { kr: -24, print: () => { for (let i = 0; i < 24; i++) dab(rr(-60, 90), rr(-220, -130), 4, 4, dots); } }); if (specs) specs34(); }); earring(38, -554);
    limb(along([[-54, -462], [-96, -372], [-20, -330]], [32, 28, 22]), k); hand(-20, -330, 268, .9, k, 'hang'); sleeve([[-48, -482], [-84, -410]], [46, 46], c); limb(along([[72, -466], [104, -376], [16, -322]], [34, 30, 22]), k); hand(18, -322, 88, .9, k, 'hang'); sleeve([[60, -488], [94, -416]], [48, 48], c, { sh: '80,-500! 84,-390! 150,-390! 150,-500!' });
  };
  // f: father's side, m: mother's side; e: older, y: younger; m, w: a man, a woman. The two families can be told apart by their cloth: blue and white, green and yellow
  const WHO = {
    father: [man, { skin: 'warm', c: '#c9764a' }], mother: [woman, { skin: 'deep', c: '#d98a7a', tie: T.red }],
    fem: [man, { skin: 'deep', c: '#2f6a93', trim: '#e6d8a8', hat: T.blue, old: 1, beard: 1, legs: '#2f6a93' }], few: [woman, { skin: 'warm', c: T.white, skirt: T.blue, prints: 'wheels', tie: T.blue, dots: T.white, old: 1, specs: 1 }],
    fyw: [woman, { skin: 'ochre', c: '#7fb0cc', skirt: '#2f6a93', bun: 1 }], fym: [man, { skin: 'red', c: '#7fb0cc', legs: '#2c3f5c', beard: 1, smile: 7 }],
    mem: [man, { skin: 'red', c: '#2f6b4a', trim: '#e2c05a', hat: T.green, old: 1, legs: '#2f6b4a' }], mew: [woman, { skin: 'dark', c: '#e2b23a', skirt: T.green, prints: 'keys', tie: T.green, old: 1 }],
    myw: [woman, { skin: 'deep', c: '#5f9a6a', skirt: '#e2b23a', prints: 'wheels', tie: T.yellow, dots: T.green }], mym: [man, { skin: 'ochre', c: '#e2b23a', legs: '#3d5a4a', smile: 8 }],
    grandpa: [man, { skin: 'dark', c: T.white, trim: '#c9a45c', hat: T.red, old: 1, beard: 1, legs: '#e6dcc0' }], grandma: [woman, { skin: 'red', c: '#7a4f7c', skirt: '#7a4f7c', prints: 'keys', tie: '#e6dcc0', dots: '#7a4f7c', old: 1 }],
    bride: [woman, { skin: 'warm', c: T.white, skirt: T.red, prints: 'wheels', tie: T.red, dots: T.white }]
  };
  for (const [id, [make, o]] of Object.entries(WHO)) { ALL['k_' + id] = () => make(o); ROOM['k_' + id] = make === man ? [-150, 150, 800] : [-150, 150, 750]; }
}
