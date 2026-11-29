# Football What-If page formats

The football What-If page (`/football/whatif/`, code in
`src/components/features/football/whatif/`) has two layouts, chosen by
`FOOTBALL_WHATIF_FORMAT` in `src/config/football-whatif.ts`.

## `regular-season` (saved format)

Used during the regular season, when picks change conference standings.

- Conference picker defaults to **Big 12**; no All Conferences option.
- Results card, top to bottom:
  1. **What If Results to Play in Conference Championship**: % of simulated
     seasons in which the team finishes top two and plays in the title game.
  2. **What If Results to Make CFP** (conference teams, or all teams with the
     toggle).
- Game Impact board below the card.

This was the only layout until 2026-11-29. The page exactly as it was then is
git tag `football-whatif-regular-season-format` (frontend commit `3447056`).

## `conference-title-games` (title-game week)

Used once every remaining game is a conference title game: standings are
final, so "play in the title game" is 100% or 0% for every team.

- Conference picker defaults to **All Conferences**, and the nav's What If
  link carries no `?conf=` so it opens there (every FBS game listed;
  any title-game pick sets that conference's champion). Choosing a
  conference narrows the tables to it, as before.
- Results card, top to bottom:
  1. **What If Results to Make CFP** (all teams under All Conferences).
  2. **What If Results - CFP Seeding**: % at each seed 1-12 plus average
     seed and CFP %, current vs what-if with the change under each cell.
     Modeled on the basketball What-If's projected seeding table.
  3. **What If Results to Win Conference Championship**: % of seasons the team
     wins its title game.
- Game Impact board below the card (hidden under All Conferences, which has no
  single conference to focus on).

Data: the backend's `/football/whatif` response field `title_and_seeds`
(`app/api/football/whatif_title_seeds.py` in the backend repo) and conference
`"All Conferences"`.

## Switching

Set `FOOTBALL_WHATIF_FORMAT` in `src/config/football-whatif.ts` and deploy. Switch to
`regular-season` when the next season's games are loaded; switch to
`conference-title-games` after the last regular-season week.
