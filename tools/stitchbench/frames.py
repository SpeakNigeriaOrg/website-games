"""The ten frames, the kit words that can fill each slot, and which fillings make sense.

Every Yorùbá form here is a kit display form (checked against content.json at start-up; a form the kit lacks stops the run).
"Makes sense" is a non-speaker's world knowledge (a dog barks, a person claps), written down so it can be corrected.
It is not a fluent speaker's judgement of what is natural to say."""

S = lambda s: [x.strip() for x in s.split(',') if x.strip()]

HUMANS = S('ọmọ, bàbá, màmá, ìyá, ẹ̀gbọ́n, àbúrò, àgbà, àlejò, ọba, akẹrù, ọkùnrin, ọkọ, ọmọ mi')
ANIMALS = S('ehoro, ẹlẹ́dẹ̀, ológbò, ọ̀dọ́ àgùtàn, kẹ́tẹ́kẹ́tẹ́, ajá, aláǹgbá, pẹ́pẹ́yẹ, ẹyẹ, ejò, ẹṣin, àgùnfon, eṣinṣin, adìyẹ, màlúù, '
            'ọmọ ehoro, erin, ọmọ ológbò, kìnìún, kẹ́tẹ́kẹ́tẹ́ abìlà, ọ̀kẹ́rẹ́, ẹkùn, àmọ̀tẹ́kùn, ìjàpá, ìjàpá inú omi, tòlótòló')
LEGGED = [a for a in ANIMALS if a not in ('ejò', 'eṣinṣin')]
ANIMATE = HUMANS + ANIMALS

# verb -> who can sensibly do it
VERBS = {
    'sùn': ANIMATE, 'jẹun': ANIMATE, 'wá': ANIMATE, 'lọ': ANIMATE, 'yára': ANIMATE, 'ṣeré': HUMANS + S('ajá, ológbò, ọmọ ológbò, ọmọ ehoro, ọ̀dọ́ àgùtàn'),
    'rìn': HUMANS + LEGGED, 'sáré': HUMANS + LEGGED, 'dìde': HUMANS + LEGGED, 'jókòó': HUMANS + S('ajá, ológbò, ọmọ ológbò, kìnìún, ẹkùn, àmọ̀tẹ́kùn'),
    'fò': HUMANS + S('ehoro, ọmọ ehoro, ajá, ológbò, ọmọ ológbò, ẹṣin, ọ̀kẹ́rẹ́, ẹkùn, àmọ̀tẹ́kùn, kìnìún, ọ̀dọ́ àgùtàn'),
    'ṣubú': HUMANS + LEGGED, 'tọ̀': S('ọmọ, ajá, ológbò'),
    'lùwẹ̀': HUMANS + S('pẹ́pẹ́yẹ, ìjàpá inú omi, ajá, erin'), 'wẹ̀': HUMANS + S('erin, pẹ́pẹ́yẹ'),
    'gbó': S('ajá'), 'kùn': S('ajá, kìnìún, ẹkùn, àmọ̀tẹ́kùn, ológbò, àgbà, bàbá'),
    'rá': S('ọmọ, aláǹgbá, ejò, ìjàpá, ọmọ mi'), 'kọrin': HUMANS + S('ẹyẹ'),
    'sunkún': HUMANS, 'sọ̀rọ̀': HUMANS, 'rẹ́rìn-ín': HUMANS, 'pàtẹ́wọ́': HUMANS, 'jó': HUMANS, 'rín': HUMANS, 'wòran': HUMANS,
    'pẹja': S('bàbá, màmá, ìyá, ẹ̀gbọ́n, àbúrò, àgbà, ọkùnrin, ọkọ, ọba, àlejò'), 'dáná': S('bàbá, màmá, ìyá, ẹ̀gbọ́n, àgbà, ọkùnrin, ọkọ'),
    'kẹ́rù': S('bàbá, màmá, ìyá, ẹ̀gbọ́n, àgbà, ọkùnrin, ọkọ, akẹrù, kẹ́tẹ́kẹ́tẹ́, ẹṣin'),
}
CHILD_VERBS = [v for v in VERBS if 'ọmọ' in VERBS[v]]            # things one can tell a child to do or not do
I_VERBS = [v for v in VERBS if 'bàbá' in VERBS[v] or 'ọmọ' in VERBS[v]]  # things "I" can want to do

FOOD = S('àkàrà òyìnbó, ọ̀gẹ̀dẹ̀ àgbagbà, wàrà, iyán, ọkà, ata, èwà, ọ̀gẹ̀dè, kaṣú, ìbẹ́pẹ, ọsàn, gúáfà, gọ́ọ̀mù, omi, àlùbọ́sà, ògì, oúnjẹ, iṣu, '
         'ewúro, àmàlà, elégédé, ìrẹsì, búrẹ́dì')
DRINK = S('omi, wàrà, ògì')
PORTABLE = S('gègé, ṣòkòtò, àwo, ìkòkò, ọṣẹ, rédíò, òkúta, ìfọyín, ìnura, ọ̀bẹ, aṣọ, dígí, kálàmú, ṣíbí, àga, ìṣeré, bọ́ọ̀lù, abọ́, ìlẹ̀kẹ̀, bàtà, '
             'fìlà, póò, àwòrán, òyìyà, owó, òòyà, ife, kọ́kọ́rọ́, oògùn, ìrọ̀rí, ìkólẹ̀, aago, agogo')
BIG = S('alùpùpù, ọkọ̀ panápaná, ibùsùn, mọ́tò, kẹ̀kẹ́, ọkọ̀ ayọ́kẹ́lẹ́, ẹ̀rọ asọ̀rọ̀mágbèsì, ilẹ̀kùn, ẹ̀rọ, ẹ̀rọ amóhùnmáwòrán, fèrèsé, tábìlì')
THINGS = PORTABLE + BIG
CLOTHES = S('ṣòkòtò, aṣọ, bàtà, fìlà, ìlẹ̀kẹ̀')
BODY = S('èjìká, àtẹ́lẹsẹ̀, ìka ọwọ́, orúnkún, etí, imú, ojú, orí, ikùn, ẹnu, ọrùn, ọwọ́, idodo, itan, àyà, ètè, ẹ̀yìn, èékánná, ẹsẹ̀, àtẹ́lẹwọ́, irun, eyín')
PLACES = S('balùwẹ̀, igbó, ilé, ọjà, ilé-ìwé, ilé ìdáná, yàrá, yàrá ìgbàlejò')
PETS = S('ajá, ológbò, ọmọ ológbò, ehoro, ọmọ ehoro, adìyẹ, ẹyẹ, ẹṣin, màlúù, ọ̀dọ́ àgùtàn, kẹ́tẹ́kẹ́tẹ́, pẹ́pẹ́yẹ, ìjàpá')
KIN = S('ọmọ, bàbá, màmá, ìyá, ẹ̀gbọ́n, àbúrò, ọkọ, àlejò')

# verb + object pairs. LOW verbs are said mid before an object noun, so the kit's low take is the wrong form there.
VO_HIGH_MID = {
    'mu': DRINK, 'mú': PORTABLE + FOOD, 'gbé': PORTABLE + S('ọmọ'), 'rí': THINGS + ANIMALS + KIN + FOOD,
    'gé': S('iṣu, búrẹ́dì, àkàrà òyìnbó, ọ̀gẹ̀dè, ọ̀gẹ̀dẹ̀ àgbagbà, àlùbọ́sà, elégédé, ìbẹ́pẹ, ọsàn, ewé, irun, èékánná, aṣọ'),
    'ṣí': S('ilẹ̀kùn, fèrèsé, ìkòkò'), 'gbá': S('bọ́ọ̀lù, ilẹ̀, yàrá'), 'dé': S('fìlà'), 'bọ́': S('ọmọ, ajá, ológbò, adìyẹ, ẹyẹ, ẹṣin, màlúù, ehoro'),
    'já': S('ewé, ọsàn, ìbẹ́pẹ, gúáfà, kaṣú, ọ̀gẹ̀dè, ata, ewúro'), 'fẹ́': FOOD + S('ìṣeré, bọ́ọ̀lù, bàtà, fìlà, aṣọ, owó, kẹ̀kẹ́'),
}
VO_LOW = {
    'rà': PORTABLE + FOOD + S('alùpùpù, mọ́tò, kẹ̀kẹ́, ọkọ̀ ayọ́kẹ́lẹ́, ibùsùn, tábìlì'), 'fọ̀': S('aṣọ, àwo, abọ́, ife, ṣíbí, ìkòkò, ṣòkòtò, ojú, ọwọ́, eyín, irun, ẹsẹ̀, póò'),
    'wọ̀': S('ṣòkòtò, aṣọ, bàtà'), 'kà': S('owó'), 'yà#ya_draw': S('àwòrán'), 'yà#ya_comb': S('irun'),
    'nù': S('tábìlì, ojú, ẹnu, ọwọ́, imú, àwo, fèrèsé, dígí, àga'), 'fà': S('kẹ̀kẹ́, ilẹ̀kùn, àga, aṣọ'), 'tì': S('ilẹ̀kùn, kẹ̀kẹ́, àga, tábìlì, mọ́tò'),
    'kàn': THINGS + BODY, 'wò': THINGS + ANIMALS + KIN, 'gbà': PORTABLE + FOOD, 'rù': S('ìkòkò, omi, iṣu, àga'), 'dì': S('aṣọ, irun, bàtà'), 'tẹ̀': S('agogo, ẹ̀rọ, rédíò'),
}

def frames():
    """-> [(key, title, pattern, combos)] where a combo is a list of kit display forms (optionally form#id)"""
    sv = [(s, v) for v, who in VERBS.items() for s in who]
    return [
        ('1_S_n_V', 'S ń V', 'who + ń + action', [[s, 'ń', v] for s, v in sv]),
        ('2_S_ti_V', 'S ti V', 'who + ti + action', [[s, 'ti#ti_have', v] for s, v in sv]),
        ('3_Ma_V', 'Má V', 'má + action (and ẹ má + action)', [p + ['má', v] for v in CHILD_VERBS for p in ([], ['ẹ'])]),
        ('4_Mo_fe_X', 'Mo fẹ́ X', 'mo / a + fẹ́ + action or thing',
         [[p, 'fẹ́#fe_want', x] for p in ('mo', 'a#a_we') for x in I_VERBS + VO_HIGH_MID['fẹ́']]),
        ('5_Lo_mu_X_wa', 'Lọ mú X wá', '(lọ) + mú / gbé + thing + wá',
         [l + [v, x, 'wá'] for l in ([], ['lọ']) for v in ('mú', 'gbé') for x in PORTABLE + S('omi, wàrà, oúnjẹ, búrẹ́dì, iṣu, ọsàn')]),
        ('6_X_mi', 'X mi', 'thing / kin / body part / pet + mi', [[x, 'mi'] for x in THINGS + KIN + BODY + PETS + S('oúnjẹ, omi, ilé, yàrá')]),
        ('7_S_ko_V', 'S kò V', 'who + kò + action (kò exists only as the citation verb "to meet")', [[s, 'kò', v] for s, v in sv]),
        ('8a_V_obj_highmid', 'V + object, high or mid verb', 'verb + thing', [[v, o] for v, os in VO_HIGH_MID.items() if v != 'fẹ́' for o in os]),
        ('8b_V_obj_low', 'V + object, low verb', 'low verb + thing (the verb should be mid here)', [[v, o] for v, os in VO_LOW.items() for o in os]),
        ('9_ni_place', 'S wà ní P', 'who + wà + ní + place (wà exists only as the citation verb "to drive")',
         [[s, 'wà', 'ní', p] for s in HUMANS + PETS + ['mo', 'a#a_we'] for p in PLACES]),
        ('10_N_mod', 'N + modifier', 'thing / animal + kékeré / yìí / yẹn', [[n, m] for n in THINGS + ANIMALS + S('ọmọ') for m in ('kékeré', 'yìí', 'yẹn')]),
    ]

# three to five to hear per frame; `nat` names a whole natural recording of the same or the nearest sentence
# (an example's display text, or kit:<display> for a kit phrase recorded whole)
RENDER = {
    '1_S_n_V': [('ajá ń sùn', 'Ajá náà ń sùn'), ('ọmọ ń ṣeré', 'Ọmọ náà ń ṣeré.'), ('bàbá ń sọ̀rọ̀', 'Bàbá ń sọ̀rọ̀ lórí fóònù.')],
    '2_S_ti_V': [('mo ti#ti_have jẹun', 'mo ti jẹun'), ('ọmọ ti#ti_have sùn', None), ('màmá ti#ti_have dìde', None)],
    '3_Ma_V': [('má sunkún', 'kit:má sunkún'), ('má ṣe bẹ́ẹ̀', 'Má ṣe bẹ́ẹ̀.'), ('má sọ̀rọ̀', None)],
    '4_Mo_fe_X': [('mo fẹ́#fe_want jẹun', 'Mo fẹ́ jẹun.'), ('mo fẹ́#fe_want ṣeré', 'Mo fẹ́ ṣeré.'), ('mo fẹ́#fe_want mu omi', 'Mo fẹ́ mu omi.')],
    '5_Lo_mu_X_wa': [('mú omi wá', 'Mú omi wá fún mi.'), ('lọ mú omi wá', None), ('mú bàtà wá', 'Mú bàtà rẹ wá.'), ('lọ mú bọ́ọ̀lù wá', None)],
    '6_X_mi': [('ọmọ mi', 'kit:ọmọ mi'), ('bàbá mi', 'Bàbá mi wà ní ilé.'), ('yàrá mi', 'Yàrá mi tóbi.')],
    '7_S_ko_V': [('ajá kò sùn', None), ('ọmọ kò jẹun', None), ('a#a_we kò lọ', 'Kò lọ sí ilé-ẹ̀kọ́ lónìí.')],
    '8a_V_obj_highmid': [('mu omi', 'kit:mu omi'), ('mo rí ehoro', 'Mo rí ehoro kan nínú igbó.'), ('mo gbé ìrọ̀rí', 'Bàbá gbé ìrọ̀rí sí orí ibùsùn.')],
    '8b_V_obj_low': [('mo rà bàtà', 'Mo ra bàtà tuntun.'), ('mo rà ṣòkòtò', 'Mo ra ṣòkòtò tuntun.'), ('màmá rà wàrà', 'Màmá ra wàrà fún mi.'), ('mo fọ̀ ojú mi', 'Mo fọ ojú mi')],
    '9_ni_place': [('màmá wà ní ilé_ìdáná', 'Màmá wà ní ilé ìdáná.'), ('mo wà ní ilé', 'Mo wà ní ilé.'), ('bàbá mi wà ní ilé', 'Bàbá mi wà ní ilé.')],
    '10_N_mod': [('ajá kékeré', 'Mo ní ajá kékeré kan.'), ('ọmọ dáadáa', 'kit:ọmọ dáadáa'), ('ẹ̀rọ yìí', 'Ẹ̀rọ yìí ṣiṣẹ́ dáadáa.')],
}
