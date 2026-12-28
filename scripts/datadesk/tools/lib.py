"""Shared by facts.py and generate.py: cached API reads, display names and snapshot dates."""
import functools, json, os, pathlib, urllib.parse, urllib.request

REPO = pathlib.Path(__file__).resolve().parents[3]
WORK = pathlib.Path(os.environ.get("DATADESK_WORK", REPO / ".datadesk"))
DATE = os.environ.get("DATADESK_DATE", "")
if len(DATE) != 10: raise SystemExit("Set DATADESK_DATE to the snapshot date, e.g. DATADESK_DATE=2026-12-27")
DATA_DATE = os.environ.get("DATADESK_DATA_DATE") or DATE  # the projections' date, when the article is dated later
if len(DATA_DATE) != 10 or DATA_DATE > DATE: raise SystemExit("DATADESK_DATA_DATE must be a date no later than DATADESK_DATE")
YEAR = int(DATE[:4]) - (DATE[5:7] < "07")  # the season runs from this fall into the next year
MONTHS = "January February March April May June July August September October November December".split()
long = lambda d: f"{MONTHS[int(d[5:7]) - 1]} {int(d[8:])}"

def progression_dates(dates):
    """The 1st and 15th of each month since November, then the newest date (as on the standings page)."""
    return [d for d in dates if d >= f"{YEAR}-11-01" and d[8:] in ("01", "15") and d != dates[-1]] + [dates[-1]]

B=os.environ.get("BACKEND_API_URL","http://localhost:5055/api").rstrip("/")+"/"
@functools.lru_cache(None)
def g(p): return json.load(urllib.request.urlopen(B+urllib.parse.quote(p),timeout=200))
CONF={'Atlantic Coast':'ACC','American Athletic':'American','Atlantic Sun':'ASUN','Coastal Athletic Association':'CAA','Metro Atlantic Athletic':'Metro','Mid-American':'MAC','Mid-Eastern':'MEAC','Northeast':'NEC','Ohio Valley':'OVC','Southeastern':'SEC','Southern':'SoCon','Summit':'Summit League','Southwestern Athletic':'SWAC','Western Athletic':'UAC','West Coast':'WCC'}
TEAM={'New Orleans':'LSU New Orleans','Bakersfield':'Cal State Bakersfield','Boston':'Boston University','California-San Diego':'UC San Diego','Citadel':'The Citadel','Connecticut':'UConn','Detroit':'Detroit Mercy','Hawaii':"Hawai'i",'Louisiana-Lafayette':'Louisiana','Louisiana-Monroe':'UL Monroe','Massachusetts':'UMass','Massachusetts-Lowell':'UMass Lowell','McNeese State':'McNeese','Merrimack College':'Merrimack','North Carolina State':'NC State','San Jose State':'San José State','Texas-Rio Grande Valley':'UTRGV'}
T=lambda t:TEAM.get(t,t)
C=lambda c:CONF.get(c,c)
SEASON=f'{YEAR}-10-01'
def hist(rows,key):
    d={}
    for r in rows:
        if r['date']>=SEASON: d.setdefault(T(r['team_name']),{})[r['date']]=r[key]
    return d
