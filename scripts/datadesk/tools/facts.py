"""Fact sheet for one or more conferences: every number an article can use.

  DATADESK_DATE=2026-12-27 python3 facts.py "Southwestern Athletic" ...

Names are the database's (see CONF in lib.py). Prints each sheet and saves it to
.datadesk/facts/<conference>.txt, where generate.py checks the article's numbers.
"""
import contextlib, io, sys
from lib import *
def one(c):
    n=C(c); us=c.replace(' ','_')
    st=g(f"standings/{c}")['data']; tw={T(x['team_name']):x for x in g(f"twv/{c}")['data']}
    seed={T(x['team_name']):x for x in g(f"seed/{c}")['data']}; ct={T(x['team_name']):x for x in g(f"conf_tourney/{c}")['data']}
    U=g("unified_conference_data")['data']; u=[x for x in U if x['conference_name']==c][0]
    wp={T(x['team_name']):x['win_prob_rk100'] for x in u['team_winprobs']}
    rk={T(x['team_name']):x['rank'] for x in g("basketball/composite_ratings")['teams']}
    sm={T(k):v for k,v in g(f"conf_schedule/{c}")['summary'].items()}
    N=[x for x in g(f"basketball/nonconf_analysis/{c}")['data'] if x['team_conf']==c][0]; nt={T(x['team_name']):x for x in N['teams']}
    H=g(f"standings/{us}/history"); fp=hist(H['first_place_data'],'first_place_pct'); tl=hist(H['timeline_data'],'avg_standing'); bid=hist(H['tournament_bid_data'],'tournament_bid_pct')
    ch=hist(g(f"conf_tourney/{us}/history")['champion_data'],'champion_pct')
    st.sort(key=lambda r:-r['avg_projected_conf_wins'])
    ds=sorted({d for v in fp.values() for d in v}); last=ds[-1]
    print(f"##### {n} ({c}) {len(st)} teams; dates {ds[0]}..{last}")
    print("team|conf|all|projW|p5-p95|1st%|avgfin|tour%|bid%(atl%)|avgseed|TWV rk|natl rating rk|beat100|sched|nonconf(pow)|")
    for r in st:
        t=T(r['team_name']); s=seed[t]; x=nt[t]; p=r['wins_conf_percentiles']
        print(f"{t}|{r['conference_record']}|{r['overall_record']}|{r['avg_projected_conf_wins']:.1f}|{p['p5']:.0f}-{p['p95']:.0f}|{r['standings_distribution'].get('1',0):.1f}|{r['avg_standing']:.1f}|{ct[t]['Champion']:.1f}|{r['tournament_bid_pct']*100:.1f}({r['at_large_bids']/10:.1f})|{(s['average_seed'] or 0):.1f}|{tw[t]['twv_50']:+.1f} #{tw[t]['rank']}|{rk[t]}|{wp[t]:.0f}|{sm[t]['expected_wins']}({sm[t]['top_quartile']}/{sm[t]['bottom_quartile']})|{x['total_record']}({x['power_record']})")
    agg={}
    for r in st:
        for k,v in r['seed_distribution'].items(): agg[k]=agg.get(k,0)+v
    print("seed mix (sum of team %):",{k:round(v,1) for k,v in sorted(agg.items(),key=lambda z:(len(str(z[0])),str(z[0])))}, "best seeds:",{t:(s['seed_min'],s['seed_median'],s['seed_max']) for t,s in seed.items() if s['seed_min'] not in('Out',None)})
    med=sorted(U,key=lambda x:-x['winprob']['rk100']['median']); top=sorted(U,key=lambda x:-x['winprob']['rk100']['max']); mn=sorted(U,key=lambda x:-x['winprob']['rk100']['min'])
    i=[x['conference_name'] for x in med].index(c)
    print(f"bids {u['average_bids']:.2f} dist {u['bid_distribution']} | median100 {u['winprob']['rk100']['median']:.1f} rank {i+1}/32 (above {[C(x['conference_name'])+' %.1f'%x['winprob']['rk100']['median'] for x in med[max(0,i-2):i]]} below {[C(x['conference_name'])+' %.1f'%x['winprob']['rk100']['median'] for x in med[i+1:i+3]]}) | best team rank {[x['conference_name'] for x in top].index(c)+1}/32 | weakest-team rank {[x['conference_name'] for x in mn].index(c)+1}/32")
    A=[]
    for x in U:
        y=[z for z in g(f"basketball/nonconf_analysis/{x['conference_name']}")['data'] if z['team_conf']==x['conference_name']][0]; A.append((C(y['team_conf']),y['total_win_pct'],y['total_twv_50']/len(y['teams']),y['power_record'],y['power_win_pct']))
    a1=[a[0] for a in sorted(A,key=lambda a:-a[1])]; a2=[a[0] for a in sorted(A,key=lambda a:-a[2])]
    a3=[a[0] for a in sorted(A,key=lambda a:-a[4])]
    me=[a for a in A if a[0]==n][0]
    print(f"NONCONF total {N['total_record']} {N['total_win_pct']}% (#{a1.index(n)+1}) power {N['power_record']} {N['power_win_pct']}% (#{a3.index(n)+1}) nonpower {N['nonpower_record']} {N['nonpower_win_pct']}% avgTWV {me[2]:+.2f} (#{a2.index(n)+1}) vs {[(C(v['opp_conf']),v['record']) for v in N['vs_power']]}; next to {[(a,round([z for z in A if z[0]==a][0][2],2)) for a in a2[max(0,a2.index(n)-1):a2.index(n)+2]]}")
    S=g("basketball/season_highlights"); games={}
    nd=[0,0]
    allc={T(z) for x in U for z in x['teams']}
    seen=set()
    for k in('best_wins','worst_losses'):
        for r in S[k]:
            games.setdefault(T(r['team']),[]).append((r['date_iso'],'W' if r['team_points']>r['opp_points'] else 'L',r['team_points'],r['opp_points'],T(r['opponent']),r['location']))
            if r['team_conf']==c and T(r['opponent']) not in allc: nd[0 if k=='best_wins' else 1]+=1
    print("non-D1 games W-L:",nd)
    for nm,h in(('FIRST',fp),('CHAMP',ch)):
        cur=sorted(h,key=lambda t:-h[t].get(last,0))
        for t in cur:
            v=h[t]; pk=max(v,key=v.get); lo=min(v,key=v.get)
            if v[pk]<8 : continue
            print(f"{nm} {t}: open {v[ds[0]]:.0f} peak {v[pk]:.0f} {pk[5:]} low {v[lo]:.0f} {lo[5:]} now {v[last]:.1f}")
        lead=[];
        for d in ds:
            l=max(h,key=lambda t:h[t].get(d,0))
            if not lead or lead[-1][1]!=l: lead.append((d[5:],l))
        print(nm,"leader changes",lead)
    AT=dict(Home='vs',Away='at',Neutral='(N)')
    for r in st[:5]:
        t=T(r['team_name']); sc=[x for x in g(f"team/{r['team_name']}")['schedule'] if x['status'] in('W','L')]
        yr=lambda d:(f'{YEAR}-' if d[:2]>'09' else f'{YEAR+1}-')+d.replace('/','-')
        games[t]=[(yr(x['date']),x['status'],x['team_points'],x['opp_points'],T(x['opponent']),x['location']) for x in sc]
        f=lambda x:f"{x[0][5:]} {x[2]}-{x[3]} {AT[x[5]]} {x[4]}"
        print("LOSSES",t,'; '.join(f(x) for x in sorted(games[t]) if x[1]=='L'),"| wins since 12/1:",'; '.join(f(x) for x in sorted(games[t]) if x[1]=='W' and x[0]>=f'{YEAR}-12-01'))
    for t in fp:
        v=fp[t]
        for a,b in zip(ds,ds[1:]):
            if abs(v.get(b,0)-v.get(a,0))>=9:
                gs=[x for x in games.get(t,[]) if x[0]==a]
                print(f"  jump {t} {a[5:]}→{b[5:]}: {v[a]:.0f}→{v[b]:.0f}; own games {[(x[0][5:],)+x[1:] for x in gs]}")
    print("4-day moves/bids:",{t:(round(100*b[ds[0]]),round(100*max(b.values())),round(100*b[last])) for t,b in bid.items() if max(b.values())-b[last]>.1 or b[last]>.1})
    pts=progression_dates(ds)
    pos={d:sorted(tl,key=lambda t:tl[t].get(d,99)) for d in pts}
    print("PROG",' '.join(f"{t}:{'-'.join(str(pos[d].index(t)+1) for d in pts)}" for t in pos[last]))
    hv=[x for x in g("unified_conference_data/history")['timeline_data'] if x['conference']==c and x['date']>=SEASON]
    b=sorted((x['date'],x['avg_bids']) for x in hv); print("bids hist open %.2f max %s min %s now %.2f"%(b[0][1],max(b,key=lambda z:z[1]),min(b,key=lambda z:z[1]),b[-1][1]))
    hard=sorted(g(f"conf_schedule/{c}")['data'],key=lambda r:r['Win_Pct_Raw'])
    print("hardest spots (avg conf team win%):",[(T(r['Team']),r['Loc'],r['Win_Pct']) for r in hard[:4]])
    gm={}
    for r in g(f"conf_schedule/{c}")['data']:
        gm.setdefault(T(r['Team']),{}); 
        for o,v in r['games'].items():
            if v: 
                for z in str(v).split(','): gm[T(r['Team'])].setdefault(T(o),0); gm[T(r['Team'])][T(o)]+=1
    tms=list(gm); cnt={t:(sorted(o for o in tms if gm[t].get(o,0)>=2),sorted(o for o in tms if o!=t and not gm[t].get(o,0))) for t in tms}
    if all(len(v[0])==len(tms)-1 for v in cnt.values()): print("SCHED: full double round robin")
    else:
        for t,v in cnt.items(): print(f"  sched {t}: twice {len(v[0])} {v[0] if len(v[0])<7 else ''} none {v[1]}")
    cw=g(f"cwv/{c}")['data']
    if not any(x['current_record']!='0-0' for x in cw['teams']): cw={'teams':[],'games':[]}
    print("CWV",[(T(x['team_name']),x['current_record'],round(x['cwv'],2),x['est_avg_record']) for x in cw['teams']])
    print("conf results:",[(x['date'][5:],T(x['team']),'beat',T(x['opponent']),x['location']) for x in cw['games'] if x['status']=='W'])
    for k in('best_wins','upsets','worst_losses'):
        x=[r for r in S[k] if r['team_conf']==c][:10]
        print(k.upper()); 
        for r in x: print(f"  {r['date'][:-5]} {T(r['team'])} {r['team_points']}-{r['opp_points']} {({'Home':'vs','Away':'at','Neutral':'(N)'})[r['location']]} {T(r['opponent'])} {100*r['win_prob']:.1f}")
    kk=lambda r:(r['date'],r['team'],r['opponent']); L10={k:[r for r in S[k] if r['team_conf']==c][:10] for k in('best_wins','upsets','worst_losses')}
    bs={kk(r) for r in L10['best_wins']}; print("OVERLAP upsets also in best wins:",sum(kk(r) in bs for r in L10['upsets']),"not:",[(T(r['team']),T(r['opponent'])) for r in L10['upsets'] if kk(r) not in bs])
    import collections
    for k,v in L10.items(): print("COUNT",k,dict(collections.Counter(T(r['team']) for r in v)),dict(collections.Counter(r['location'] for r in v)))
    topn={T(r['team_name']) for r in st[:5]}
    print("GAMES among top5 (home win%):",'; '.join(f"{x['date_sort'][2:]} {T(x['away_team'])}@{T(x['home_team'])} {100*x['home_win_prob']:.0f}{' '+x['location'] if x['location'] else ''}" for x in sorted(g('basketball/upcoming_games')['games'],key=lambda x:x['date_sort']) if x['is_conference_game'] and T(x['away_team']) in topn and T(x['home_team']) in topn))
    ncg=[f"{x['date_sort'][5:]} {T(x['away_team'])}@{T(x['home_team'])}" for x in sorted(g('basketball/upcoming_games')['games'],key=lambda x:x['date_sort']) if x['is_conference_game'] and x['home_team_conference']==c][:1]
    print("next league game",ncg, "remaining nonconf:",len([1 for x in g('basketball/upcoming_games')['games'] if not x['is_conference_game'] and c in(x['home_team_conference'],x['away_team_conference'])]))
if __name__=="__main__":
    (WORK/"facts").mkdir(parents=True,exist_ok=True)
    for c in sys.argv[1:]:
        out=io.StringIO()
        with contextlib.redirect_stdout(out): one(c)
        (WORK/"facts"/f"{c}.txt").write_text(out.getvalue()); print(out.getvalue())
