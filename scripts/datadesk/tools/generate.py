"""Builds one conference snapshot from a spec (the README describes the spec).

  DATADESK_DATE=2026-12-27 python3 generate.py <spec.py> config    # capture config, before capture.mjs
  DATADESK_DATE=2026-12-27 python3 generate.py <spec.py> article   # article .tsx, after capture.mjs

"article" also lists every number in the prose that isn't in the fact sheet, and
every tier whose teams differ between projected wins and projected finish. A new
article is a draft; regenerating one keeps the draft setting it already has.
"""
import sys,re,runpy,subprocess,json
from lib import *
R=REPO; LONG=long(DATA_DATE)  # DATE names the article; everything measured is as of DATA_DATE
NAVY,TEAL,GRAY='#071D43','#007F98','#6B7280'
NUM=['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen']
WORDS=lambda n: NUM[n] if n<len(NUM) else str(n)
sp=runpy.run_path(sys.argv[1]); c=sp['conf']; n=C(c); slug=sp['slug']; us=c.replace(' ','_'); logo=re.sub(r'[\s-]','_',c)
league=sp.get('league','the '+n); multi=sp.get('multi',False)
st=sorted(g(f"standings/{c}")['data'],key=lambda r:-r['avg_projected_conf_wins']); teams=[T(r['team_name']) for r in st]
tiers=sp['tiers']; assert sum(t[1] for t in tiers)==len(teams)-sp.get('untiered',0),'tier counts'
cont=sp['contenders']; cwv=sp.get('cwv')
ident=re.sub(r'-(\w)',lambda m:m[1].upper(),slug)+DATE.replace('-','')
firstgame=sp['starts']
# ---- config
figs=["wins","finishTiers","first","progression","schedule"]+(["cwv"] if cwv else [])+["twv","tourney","seed"]+(["ceiling"] if multi else [])+["lanes"]+(["bids"] if multi else [])+["nonconf","games"]
if sys.argv[2]=='config':
    o=[f"// Figures for State of {league}, {long(DATE)}, {DATE[:4]} (see capture.mjs)."]
    if not cwv: o.append(f"// No CWV figure: {firstgame}.")
    if not multi: o.append("// No bid-trend or ceiling/floor figure: this is a one-bid league in nearly every simulation.")
    o+=["export default {",f'  conference: "{n}",',f'  conferenceSlug: "{slug}",',f'  conferenceLogo: "{logo}.png",',f'  date: "{DATE}",',f'  dataDate: "{DATA_DATE}",',f'  figures: {json.dumps(figs)},',f'  contenders: {json.dumps(cont,ensure_ascii=False)},']
    if multi: o+=[f'  bidConferences: ["{n}"],',"  // The other conferences' end logos and bid counts stay on the chart, grayed out.","  grayOtherBidConferences: true,"]
    if not multi or sp.get('allconf'): o+=["  // Outside the conference-data page's default top 12.","  allConferences: true,","  // Win-probability lanes: the 12 conferences closest in order of median.","  laneWindow: 12,"]
    o+=["  // Wins chart: each tier box sits the same distance above its highest whisker.","  stepTiers: true,","  // Two-word team names wrap inside their tier box.","  wrapNames: true,","  // Rankings-history tier names all start at one x, bracketed or not.","  alignFinishLabels: true,","  // Neighboring tiers' end points can nearly touch: keep their brackets apart.","  trimFinishBrackets: true,",f"  // In projected-win order; the counts add up to the {len(teams)} teams.","  tiers: ["]
    for t in tiers:
        x=t[3] if len(t)>3 else {}
        extra=''.join(f', {k}: {json.dumps(v)}' for k,v in x.items())
        o.append(f'    {{ label: "{t[0]}", count: {t[1]}, color: "{dict(n=NAVY,t=TEAL,g=GRAY)[t[2]]}"{extra} }},')
    o+=["  ],","};",""]
    open(f"{R}/scripts/datadesk/{slug}-{DATE}.mjs",'w').write('\n'.join(o)); sys.exit()
# ---- prose
_a={T(r['team_name']):r['avg_standing'] for r in st}; _f=sorted(teams,key=_a.get); _i=0
for t in tiers:
    if set(teams[_i:_i+t[1]])!=set(_f[_i:_i+t[1]]): print('TIER MISMATCH wins vs finish order:',t[0],teams[_i:_i+t[1]],_f[_i:_i+t[1]])
    _i+=t[1]
allT=sorted({T(x['team_name']) for x in g("basketball/composite_ratings")['teams']}|{'Ohio State','Miami','Georgia Southern'},key=len,reverse=True)
own=set(teams); nick=sp.get('nick',[])
names=[(re.escape(x),x in own) for x in allT]+[(re.escape(x),True) for x in nick]
names.sort(key=lambda z:-len(z[0]))
NR=re.compile(r"(?<![\w&])(~[^~]+~|"+'|'.join(a for a,_ in names)+r")((?:['’]s?)?)(?![\w&])"); OWN=own|set(nick)
def esc(t): return t.replace('&','&amp;').replace("'",'&apos;').replace('"','&quot;').replace('{','&#123;')
def jsx(t,ind,strong=True):
    t=re.sub(r'\s+',' ',t.strip()); toks=[]; i=0; buf=''
    out=''
    for m in NR.finditer(t):
        out+=esc(t[i:m.start()]); w=m[1]
        if w[0]=='~': out+=esc(w[1:-1]+m[2])
        elif w in OWN: out+='\x01'+esc(w+m[2]).replace(' ','\x03')+'\x02'
        else: out+=esc(w+m[2])
        i=m.end()
    out+=esc(t[i:])
    words=out.split(' '); lines=[]; cur=''
    W=lambda s:s.replace('\x01','<strong>').replace('\x02','</strong>').replace('\x03',' ')
    for w in words:
        cand=(cur+' '+w) if cur else w
        if cur and len(W(cand))+ind>84:
            brk=cur.endswith('\x02') or w.startswith('\x01')
            lines.append(cur+('{" "}' if brk else '')); cur=w
        else: cand and None; cur=cand
    lines.append(cur)
    return '\n'.join(' '*ind+W(l) for l in lines)
def body(t,ind):
    o=[' '*ind+'<>']
    for para in re.split(r'\n\s*\n',t.strip()):
        ls=[l.strip() for l in para.strip().split('\n')]
        if ls[0].startswith('- '):
            o.append(' '*(ind+2)+'<ul>')
            for l in ls: o+= [' '*(ind+4)+'<li>',jsx(l[2:],ind+6),' '*(ind+4)+'</li>']
            o.append(' '*(ind+2)+'</ul>')
        else: o+=[' '*(ind+2)+'<p>',jsx(para,ind+4),' '*(ind+2)+'</p>']
    o.append(' '*ind+'</>'); return '\n'.join(o)
q=lambda s:json.dumps(re.sub(r'\s+',' ',s.strip()),ensure_ascii=False)
IMGD=f"{R}/public/datadesk/basketball/conference-snapshot/{slug}/{DATE}/"
DIM=json.loads(subprocess.run(['node','-e',"const s=require('sharp'),fs=require('fs');const d=process.argv[1];Promise.all(fs.readdirSync(d).map(async f=>{const m=await s(d+f).metadata();return [f,[m.width,m.height]]})).then(r=>console.log(JSON.stringify(Object.fromEntries(r))))",IMGD],cwd=R,capture_output=True,text=True).stdout)
def fig(f,alt,cap,live,opts=None,comm=None,capj=None,ind=8):
    w,h=DIM[f]; p=' '*ind; o=[p+'fig(',f'{p}  "{f}", {w}, {h},',f'{p}  {q(alt)},']
    if capj: o+=[p+'  <>',jsx(capj,ind+4),p+'  </>,']
    else: o.append(f'{p}  {q(cap)},')
    o.append(f'{p}  {live},')
    opts=opts or {}
    if comm:
        o+=[p+'  {']+[f'{p}    {k}: {json.dumps(v)},' for k,v in opts.items()]+[f'{p}    commentary: (',p+'      <p>',jsx(comm,ind+8),p+'      </p>',p+'    ),',p+'  },']
    elif opts: o.append(p+'  { '+', '.join(f'{k}: {json.dumps(v)}' for k,v in opts.items())+' },')
    return '\n'.join(o+[p+'),'])
H=g(f"standings/{us}/history"); fp=hist(H['first_place_data'],'first_place_pct'); tl=hist(H['timeline_data'],'avg_standing')
ch=hist(g(f"conf_tourney/{us}/history")['champion_data'],'champion_pct'); ds=sorted(next(iter(fp.values())))
L=long
tl_alt=[]; i=0
for t in tiers: tl_alt.append(f"{t[0]} ({', '.join(teams[i:i+t[1]])})"); i+=t[1]
TA=', '.join(tl_alt[:-1])+' and '+tl_alt[-1]
andl=lambda x: x[0] if len(x)==1 else ', '.join(x[:-1])+' and '+x[-1]
def hl(h,t):
    v=h[t]; pk=max(ds,key=lambda d:v.get(d,0)); return f"{t} opens at {v[ds[0]]:.0f}%, peaks at {v[pk]:.0f}% on {L(pk)} and is at {v[ds[-1]]:.1f}% now."
pts=progression_dates(ds); pos=[sorted((t for t in tl if d in tl[t]),key=lambda t:tl[t][d]) for d in pts]
mv={t:pos[0].index(t)-pos[-1].index(t) for t in teams if t in pos[0]}; O=lambda k:f"{k}{'th' if 10<=k%100<=20 else {1:'st',2:'nd',3:'rd'}.get(k%10,'th')}"
up=max(mv,key=lambda t:mv[t]); dn=min(mv,key=lambda t:mv[t])
sm={T(k):v['expected_wins'] for k,v in g(f"conf_schedule/{c}")['summary'].items()}; es=max(sm,key=sm.get); hs=min(sm,key=sm.get)
tw=sorted(g(f"twv/{c}")['data'],key=lambda r:r['rank']); sg=lambda v:f"{v:+.1f}".replace('-','−')
tws=lambda r:f"{T(r['team_name'])} {O(r['rank'])} nationally at {sg(r['twv_50'])}"
U=g("unified_conference_data")['data']; u=[x for x in U if x['conference_name']==c][0]; wps=sorted(((x['win_prob_rk100'],T(x['team_name'])) for x in u['team_winprobs']),reverse=True)
N=[x for x in g(f"basketball/nonconf_analysis/{c}")['data'] if x['team_conf']==c][0]
seeds=sorted(g(f"seed/{c}")['data'],key=lambda r:-r['tournament_bid_pct'])
HL=g("basketball/season_highlights"); top=lambda k:[r for r in HL[k] if r['team_conf']==c][:10]
loc=lambda r:{'Home':'home','Away':'road','Neutral':'neutral-site'}[r['location']]
def ga(r,w): return f"{T(r['team'])}'s {max(r['team_points'],r['opp_points'])}-{min(r['team_points'],r['opp_points'])} {loc(r)} {w} {'over' if w=='win' else 'to'} {T(r['opponent'])}"
S=sp['s']; secs=[]
def sec(id,k,head,bd,figs,after=False):
    o=['    {',f'      id: "{id}",',f'      kicker: "{k}",',f'      heading: {q(head)},']
    if bd: o+=['      body: (',body(bd,8),'      ),']
    o+=['      figures: [']+figs+['      ],','    },']; secs.append('\n'.join(o))
wide=DIM['01-wins-tiers.webp'][0]>1750
sec('wins','Projected conference wins',S['wins'][0],S['wins'][1],[fig('01-wins-tiers.webp',f"Box-and-whisker chart of projected {n} conference wins, with teams boxed into {WORDS(len(tiers))} tiers: {TA}. Projected wins run from {st[0]['avg_projected_conf_wins']:.1f} for {teams[0]} to {st[-1]['avg_projected_conf_wins']:.1f} for {teams[-1]}.","Each box covers the middle half of 1,000 simulated seasons; the whiskers reach the 5th and 95th percentiles.",'live("wins")',{'wide':True} if wide else {'displayWidth':max(760,DIM['01-wins-tiers.webp'][0]//2)})])
m1,m2=DIM['02-first-place-history-mobile.webp'],DIM['06-conf-tourney-history-mobile.webp']
sec('rankings-history','Projected finish over time',S['hist'][0],S['hist'][1],[
 fig('02-rankings-tiers.webp',f"Line chart of each {n} team's projected average finish from late October to {LONG}, with the same {WORDS(len(tiers))} tiers labeled at the right: {TA}","Projected average finish over time.",'live("standings")',{'wide':True}),
 fig('02-first-place-history.webp',f"Line chart of each {n} team's chance to finish first, from late October to {LONG}, with {andl(cont)} highlighted. "+' '.join(hl(fp,t) for t in cont),f"Chance to finish first, ties included, from late October to today. The gray lines are the other {WORDS(len(teams)-len(cont))} teams.",'live("standings")',{'mobile':['02-first-place-history-mobile.webp',*m1]})])
mvtxt=f"{up} rises from {O(pos[0].index(up)+1)} to {O(pos[-1].index(up)+1)}; {dn} falls from {O(pos[0].index(dn)+1)} to {O(pos[-1].index(dn)+1)}."
sec('standings-progression','Projected standings',S['prog'][0],S['prog'][1],[fig('03-standings-progression.webp',f"Grid of team logos showing the projected {n} order on {WORDS(len(pts))} dates from November 1 to {LONG}. {pos[-1][0]} is 1st now. {mvtxt}",f"Projected order of finish on each date, best (1) to worst ({len(teams)}).",'live("standings")',{'displayWidth':640})])
art='an' if n[0] in 'A' or n in('MAC','MEAC','NEC','OVC') and n[0] in 'MNO' and n!='MAC' else 'a'
sec('schedule','Schedule difficulty',S['sched'][0],S['sched'][1],[fig('04-schedule-difficulty.webp',f"Table of {n} schedule difficulty: expected wins for an average conference team and games by win-probability bucket. {es} has the easiest schedule at {sm[es]:.1f} expected wins and {hs} the hardest at {sm[hs]:.1f}.",f"Expected wins for an average {n} team playing each schedule, and how many games fall in each win-probability range.",'live("schedule")',{'wide':True,'displayWidth':760})])
if cwv:
    cw=sorted(g(f"cwv/{c}")['data']['teams'],key=lambda r:-r['cwv']); a,z=cw[0],cw[-1]
    sec('cwv','Conference Win Value',S['cwv'][0],S['cwv'][1],[fig('05b-cwv.webp',f"Table of {n} teams by Conference Win Value, with every league game colored by difficulty. {T(a['team_name'])} leads at {a['cwv']:+.2f} ({a['current_record']}) and {T(z['team_name'])} is last at {z['cwv']:+.2f} ({z['current_record']}).".replace('at -','at −'),f"CWV: league wins above (or below) what a .500 {n} team would be expected to have against the same games so far.",'live("cwv")',{'wide':True})])
sec('twv','True Win Value',S['twv'][0],S['twv'][1],[fig('05-twv.webp',f"Table of {n} teams ranked by True Win Value with actual and expected records. {tws(tw[0])}, {tws(tw[1])} and {tws(tw[2])} lead. {tws(tw[-1])} is last.","TWV: wins above (or below) what the 50th-rated team would be expected to have against the same schedule. Rank is national.",'live("twv")',{'wide':True,'displayWidth':700})])
now=sorted(((ch[t][ds[-1]],t) for t in teams if t not in cont),reverse=True); z=[t for v,t in now if v<.05]; nz=[f"{t} {v:.1f}%" for v,t in now if v>=.05]
oth=andl(nz)+'.'+('' if not z else f" {z[0]} is at 0.0%." if len(z)==1 else f" {andl(z)} are at 0.0%.")
tn=sp.get('tourney',n+' tournament')
sec('conf-tourney',tn,S['tour'][0],S['tour'][1],[fig('06-conf-tourney-history.webp',f"Line chart of each {n} team's chance to win the conference tournament over time, with {andl(cont)} highlighted. "+' '.join(f"{t} is at {ch[t][ds[-1]]:.1f}%." for t in cont),None,'live("conf-tourney")',{'mobile':['06-conf-tourney-history-mobile.webp',*m2]},capj=f"Chance to win the {tn}, from late October to today. Other teams as of {LONG}: {oth}")])
sb=[r for r in seeds if r['tournament_bid_pct']>=.005]
sec('seeds','NCAA tournament seeds',S['seeds'][0],S['seeds'][1],[fig('07-seed.webp',f"Table of {n} NCAA tournament seed probabilities, bid chances and bid type for each team. Chance to make the field: "+andl([f"{T(r['team_name'])} {100*r['tournament_bid_pct']:.0f}%" for r in sb[:5]])+'.',"Chance of each seed line, chance to make the field, and how the bid comes (automatic or at-large).",'live("seed")',{'wide':True})])
if multi:
    f4=lambda v:{'Out':'outside the field','First Four Out':'First Four Out','Next Four Out':'Next Four Out'}.get(v,f"{v}-seed")
    cel=[r for r in seeds if str(r['seed_min']).isdigit()]
    sec('seed-ceiling-floor','Tournament seeding ceiling/floor',S['ceil'][0],S['ceil'][1],[fig('07b-ceiling-floor.webp',f"{n} NCAA seeding ceilings and floors. "+' '.join(f"{T(r['team_name'])}: ceiling {f4(r['seed_min'])}, floor {f4(r['seed_max'])}." for r in cel)+" Every other team is outside the field even at its ceiling.","The ceiling is the best seed or tournament status a team achieves or betters in at least 5% of simulations. The floor uses the same definition at 95%. F4O means First Four Out. N4O means Next Four Out.",'live("seed")',{'displayWidth':560})])
sec('vs-100','Depth vs. the nation',S['depth'][0],"Looking at conference strength and distribution, this chart outlines the percent of time each team would be expected to beat the 100th-rated team on a neutral floor.\n\n"+S['depth'][1],[fig('08-winprob-lanes.webp',f"Chart of each team's chance to beat the 100th-rated team, {n} highlighted next to {'the other top conferences' if multi else 'the 11 conferences closest to it'}. {league[0].upper()+league[1:]} runs from {wps[0][1]} at {wps[0][0]:.0f}% to {wps[-1][1]} at {wps[-1][0]:.0f}%, with a median of {u['winprob']['rk100']['median']:.0f}%.","Each logo is one team. The dashed line is the conference median. "+(f"{n} highlighted, next to the other top 12 conferences by projected NCAA bids." if multi else f"{n} highlighted, next to the 11 conferences closest to it in order of median."),'"/basketball/conf-data/"',{'wide':True,'displayWidth':1020})])
if multi:
    bh=sorted((x['date'],x['avg_bids']) for x in g("unified_conference_data/history")['timeline_data'] if x['conference']==c and x['date']>=SEASON)
    sec('bids','NCAA bids over time',S['bids'][0],S['bids'][1],[fig('09-bid-trends.webp',f"Line chart of projected NCAA tournament bids by conference over time, with {league} highlighted and every other conference in gray. {league[0].upper()+league[1:]} goes from {bh[0][1]:.1f} bids to {bh[-1][1]:.1f}.",None,'"/basketball/conf-data/"',{'mobile':['09-bid-trends-mobile.webp',*DIM['09-bid-trends-mobile.webp']]},capj=f"Projected NCAA bids by conference since late October, {n} highlighted. Other conferences are in gray, labeled with their projected bids on {LONG}.")])
sec('non-conference','Non-conference results',S['nonconf'][0],S['nonconf'][1],[fig('10-nonconf.webp',f"Table of non-conference results by conference, expanded to show each {n} team. {league[0].upper()+league[1:]} is {N['power_record']} against power conferences and {N['nonpower_record']} ({N['nonpower_win_pct']:.0f}%) against everyone else, with an average TWV of {sg(0)[:0]}{N['total_twv_50']/len(teams):+.2f}.".replace('of -','of −'),f"Non-conference results against power and non-power opponents, {n} expanded by team. Games against other {n} teams excluded.",'"/basketball/conf-data/"',{'wide':True})])
bw,up_,wl=top('best_wins'),top('upsets'),top('worst_losses'); cn=lambda x:WORDS(len(x)); G='"/basketball/season-info/"'; o8={'wide':True,'displayWidth':820}
poss=sp.get('poss',league+("'" if league.endswith('s') else "'s"))
sec('season-info','Best wins, upsets and worst losses',S['games'][0],None,[
 fig('11a-best-wins.webp',f"Table of {poss} {cn(bw)} best wins this season, led by {ga(bw[0],'win')}","Wins where the 50th-rated team would have had the lowest chance of winning.",G,o8,S['games'][1]),
 fig('11b-upsets.webp',f"Table of {poss} {cn(up_)} biggest upsets this season, led by {ga(up_[0],'win')}","Wins where the team itself had the lowest chance of winning.",G,o8,S['games'][2]),
 fig('11c-worst-losses.webp',f"Table of {poss} {cn(wl)} worst losses this season, led by {ga(wl[0],'loss')}","Losses where the 50th-rated team would have had the best chance of winning.",G,o8,S['games'][3])])
UG={(x['date_sort'],T(x['away_team']),T(x['home_team'])):x for x in g('basketball/upcoming_games')['games']}
W=[]; LG={}; MO={'01':'Jan','02':'Feb','03':'Mar','11':'Nov','12':'Dec'}
for d,a,h,t in sp['watch']:
    x=UG[(d,a,h)]; LG[a]=x['away_team_logo'].split('/')[-1]; LG[h]=x['home_team_logo'].split('/')[-1]
    W.append('\n'.join(['    {',f'      date: "{MO[d[5:7]]} {int(d[8:])}",',f'      matchups: [matchup({q(a)}, {q(h)})],','      text: (','        <>',jsx(t,10),'        </>','      ),','    },']))
stats='\n'.join(f'    {{\n      value: {q(a)},\n      label: {q(b)},\n      note: {q(d)},\n    }},' for a,b,d in sp['stats']); assert len(sp['stats'])==4
tl_=[]; line='   '
for t in sorted(teams,key=lambda s:s.lower()):
    a=f' {q(t)},'; 
    if len(line+a)>86: tl_.append(line); line='   '
    line+=a
tl_.append(line)
desc=f"Where every {n} basketball team stands on {LONG}, {DATE[:4]}, {sp['when']}, and where 1,000 simulated seasons say they're headed: projected wins, standings, schedule difficulty, TWV, conference tournament odds, NCAA seeds, and the season's best wins and worst losses."
why=[] if cwv else [f"No CWV section: {firstgame}."]
if not multi: why.append("No bids-over-time or ceiling/floor section: it is a one-bid league in nearly every simulation.")
import textwrap
hdr='\n'.join('// '+l for l in textwrap.wrap(f"State of {league}, {long(DATE)}, {DATE[:4]}. Numbers and images are from the {LONG} projections (1,000 simulated seasons); figures come from scripts/datadesk/capture.mjs with scripts/datadesk/{slug}-{DATE}.mjs. {' '.join(why)} If the data refreshes before publishing, recapture every figure and update every number here.",76))
lgs=', '.join(f'{k if re.fullmatch(r"[A-Za-z]+",k) else q(k)}: "{v}"' for k,v in LG.items())
dest=R/f"src/content/datadesk/conference-snapshots/{slug}-{DATE}.tsx"
datadate='' if DATA_DATE==DATE else f'\n  dataDate: "{DATA_DATE}",'
draft='false' if dest.exists() and re.search(r'^  draft: false,',dest.read_text(),re.M) else 'true'
out=f'''{hdr}

import {{ conferencePagePath }} from "@/lib/conference-pages";
import type {{ ConferenceSnapshot }} from "../types";
import {{ figureBuilder, matchupBuilder }} from "./helpers";

const IMG = "/datadesk/basketball/conference-snapshot/{slug}/{DATE}";
const live = (slug: string) => conferencePagePath("basketball", slug, "{n}");

const matchup = matchupBuilder(
  {{ {lgs} }},
  live("schedule"),
);

const fig = figureBuilder(IMG);

const {ident}: ConferenceSnapshot = {{
  draft: {draft},
  sport: "basketball",
  conference: "{n}",
  conferenceSlug: "{slug}",
  date: "{DATE}",{datadate}
  title: {q(sp['title'])},
  dek: {q(sp['dek'])},
  description:
    {q(desc)},
  teams: [
{chr(10).join(tl_)}
  ],
  stats: [
{stats}
  ],
  sections: [
{chr(10).join(secs)}
  ],
  watch: [
{chr(10).join(W)}
  ],
  outro: (
    <p>
{jsx(f"We'll check back on {league} later in the season. Until then, the live pages linked under each chart update every day.",6)}
    </p>
  ),
}};

export default {ident};
'''
dest.write_text(out)
ix=f"{R}/src/content/datadesk/conference-snapshots/index.ts"; s=open(ix).read()
if ident not in s:
    imp=re.findall(r'^import \w+ from "\./.*$',s,re.M); new=f'import {ident} from "./{slug}-{DATE}";'; allv=sorted(imp+[new],key=lambda l:l.split('"')[1])
    s=s.replace('\n'.join(imp),'\n'.join(allv)); s=re.sub(r'(CONFERENCE_SNAPSHOTS: readonly ConferenceSnapshot\[\] = \[\n(?:  \w+,\n)*)',lambda m:m[1]+f'  {ident},\n',s); open(ix,'w').write(s)
# ---- number check: every number in the prose should be in the fact sheet
facts=(WORK/"facts"/f"{c}.txt").read_text().replace('−','-')
F=[float(x) for x in re.findall(r'\d+(?:\.\d+)?',facts)]; ok=set()
for x in F: ok|={f"{x:.0f}",f"{x:.1f}",f"{x:g}",f"{x:.2f}"}
prose=' '.join([sp['title'],sp['dek']]+[' '.join(s) for s in sp['stats']]+[' '.join(v) for v in S.values()]+[w[3] for w in sp['watch']])
bad=[ (m[0],prose[max(0,m.start()-45):m.end()+25].replace('\n',' ')) for m in re.finditer(r'\d+(?:\.\d+)?',prose) if m[0] not in ok]
print("numbers to double-check:"); [print('  ',b[0],'|',re.sub(r'\s+',' ',b[1])) for b in bad]
