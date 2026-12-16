# Bowl picks entry sheets (`/football/inputbowlpicks/`)

`/football/inputbowlpicks/` lists everyone in the pool. Each person enters
picks at `/football/inputbowlpicks/<Name>/` (Jacob, Newland, Abe, Jeff, Glen,
Ben, Claire, Logan, Dallas). The people, games, kickoff times, TV and spreads are in
`src/config/bowl-picks-input.ts`. Edit that file to change a matchup or a
line, or to add a person.

- **Teams** show as logos; hover for the name. A logo in Team 1 or
  Team 2 opens that team's page in a new tab. Every column heading sorts
  the table (click again to reverse).
- **Winner**: click one of the game's two logos (click it again to clear).
  The pick gets a thick teal ring, the what-if page's color. Later CFP games (games 33
  and 38–40 for the quarterfinals, 45–46 for the semifinals, 47 for the title
  game) list the team that person picked to win the earlier game. Changing an
  earlier pick clears the later picks that depended on it.
- **Points**: the 40 bowls and CFP first-round games each get a different
  number from 1 to 40; a number in use drops out of the other games' lists.
  Fixed at 40 for the quarterfinals, 60 for the semifinals and 80 for the
  national championship.
- **Notes**: free text per game, up to 500 characters.
- **JThom Win %**: the favorite's probability from the teams' postseason
  schedules (`team_win_prob`, what the team page shows), read in one backend
  call, `GET /football/bowl-picks/probabilities`, by
  `getBowlWinProbabilitiesServer` and matched by team name
  (`src/lib/bowl-picks-probability.ts`). Later CFP rounds show "—" until their
  opponents are set.
- **Reset** throws away unsaved changes and puts the sheet back to the last
  saved picks (a blank sheet if nothing was saved), after a confirmation
  prompt. It sends nothing to the server and is disabled when there are no
  unsaved changes.
- **Locked**: once the games start the picks are final. With
  `BOWL_PICKS_LOCKED` true (in `src/config/bowl-picks-input.ts`), or the
  backend's `"locked": true` on the saved sheet, each person's page shows
  their saved picks read-only: no pickers, Save or Reset, and browser drafts
  are ignored. The backend refuses saves with 423 on its own
  (`PICKS_LOCKED` in `bowl_pick_entries.py`). To reopen entry, set both to
  false.
- Picks are kept in the browser (`localStorage`) as they change. **Save
  picks** posts them to the backend. **Download CSV** gives the sheet with
  `<Name> Winner` / `<Name> Points` / `<Name> Notes` columns.

## Backend endpoints

Built in `jthom_prod_backend` (`app/api/football/bowl_pick_entries.py`).
Both are registered in `src/api/endpoints.ts`. The proxy validates the
POST body against `src/api/schemas.ts`. If the backend is unreachable,
Save says so, and the picks stay in the browser.

### `GET /api/football/bowl-picks/entry/<person>`

The person's saved picks for the current season; 404 when they have none.

```json
{
  "season": "2026-27",
  "person": "Jacob",
  "picks": [
    { "game": 1, "winner": "Tulsa", "points": 12, "notes": "" },
    { "game": 33, "winner": "Utah", "points": 40, "notes": "Home crowd" }
  ],
  "updated_at": "2026-12-10T18:22:00Z"
}
```

### `POST /api/football/bowl-picks/submit`

Body: `{ "season", "person", "picks": [{ "game", "winner", "points", "notes" }] }`.
`picks` holds one row per game. A game with no pick has an empty `winner`.
The fixed CFP points are already filled in. Replaces that person's rows for
the season and returns `{ "success": true, "person", "games" }`. Once the
picks are locked it changes nothing and answers 423
`{ "error": "Bowl picks are locked and can no longer be changed" }`; the
GET above then includes `"locked": true`.

The backend accepts only the nine names, the current season, games 1-47,
points 1-40 each used once (the CFP games are forced to 40/60/80), winners
up to 80 characters and notes up to 500. Anything else is a 400. The site
has no logins, so until the picks are locked anyone who knows the URL can
change any sheet.

Table (created on first use):

```sql
CREATE TABLE football_bowl_pick_entries (
  season      text        NOT NULL,
  person      text        NOT NULL,
  game        integer     NOT NULL,
  winner      text        NOT NULL DEFAULT '',
  points      integer,
  notes       text        NOT NULL DEFAULT '',
  updated_at  timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (season, person, game)
);
```

## Results page (`/football/26-27bowlpickresults/`)

`/football/bowlpicks/` keeps last season's results (the spreadsheet in
`football_bowl_picks`, via `/football/bowl-picks`). This season's results
page shows the same scoreboard, projection chart and table, built from
`GET /api/football/bowl-picks/results`: everyone's saved picks
(`{ person, game, winner, points }`) and each finished postseason game
(`{ winner, loser }`, from `football_team_postseason_schedule` rows with
status `W`). `src/lib/bowl-picks-results.ts` lays these out as last
season's sheet (one row per game, `<Name> Winner` / `<Name> Points` per
person who saved picks), matching finals to the game list here by team name
(`teamKey`), and the CFP games' teams from earlier winners. The components
take `entries` to read it; a full sheet is worth 1,180 points (1,140 last
season). A game's winner shows once the pipeline writes its result. Until
then a winner can be entered by hand in `BOWL_PICK_MANUAL_WINNERS`
(`src/config/bowl-picks-input.ts`, by game number, in that file's team
spelling); the pipeline's result takes over once it arrives.
