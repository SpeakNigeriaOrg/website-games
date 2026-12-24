"""Candidate pictures for words that have none, from Noto Emoji (Google, Apache 2.0). Nothing here is used by a game until approved."""
import urllib.request,json,concurrent.futures as cf,os
D='1f3fe'; C={'iya_mother':['1f469_'+D],'okunrin_man':['1f468_'+D],'jo_dance':['1f483_'+D],'korin_sing':['1f469_'+D+'_200d_1f3a4'],'orin_song':['1f3b6'],'ge_cut':['2702'],'ife_love':['2764'],'ko_write':['270d_'+D],'ka_read':['1f4d6'],
'erin_smile':['1f604'],'rin_laugh':['1f602'],'dimo_hug':['1fac2','1f917'],'fe_blow':['1f32c'],'ri_see':['1f440'],'fo_wash':['1f9fc'],'mo_clean':['2728'],'oro_word':['1f4ac'],'agogo_bell':['1f514'],'wa_drive':['1f697'],'ran_lowo_help':['1f91d_'+D,'1f91d'],
'fo_jump':['1f938_'+D],'subu_to_fall':['1f4a5'],'bo_feed':['1f37c','1f468_'+D+'_200d_1f37c'],'lale_at_night':['1f319'],'ran_shine':['1f31e'],'fowokan_touch':['1f446_'+D],'yara_hurry':['1f4a8'],'na_spend':['1f4b8'],'odun_year':['1f4c5'],'yi_swing':['1f504'],'woran_watch':['1f4fa'],'eni_person':['1f9cd_'+D],'ya_draw':['1f58d'],'ranti_remember':['1f4ad'],'mo_know':['1f4a1'],'to_urinate':['1f6bd'],'si_open':['1f513'],'ti_push':['1faf8_'+D],'gbe_put':['1f3cb_'+D],'ara_body':['1f9cd_'+D]}
def get(j):
    w,opts=j
    for o in opts:
        try: b=urllib.request.urlopen(f'https://raw.githubusercontent.com/googlefonts/noto-emoji/main/2D/png/512/emoji_u{o}.png',timeout=20).read(); open(w+'.png','wb').write(b); return w,o
        except Exception: pass
    return w,None
with cf.ThreadPoolExecutor(8) as P: r=dict(P.map(get,C.items()))
json.dump(r,open('source.json','w'),indent=1); print('missing',[k for k,v in r.items() if not v],'got',sum(bool(v) for v in r.values()))
