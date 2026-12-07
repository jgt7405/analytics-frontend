# Bowl picks entry sheets (`/football/inputbowlpicks/`)

`/football/inputbowlpicks/` lists everyone in the pool. Each person enters
picks at `/football/inputbowlpicks/<Name>/` (Jacob, Newland, Abe, Jeff, Glen,
Ben, Claire, Logan). The people, games, kickoff times, TV and spreads are in
`src/config/bowl-picks-input.ts`. Edit that file to change a matchup or a
line, or to add a person.

- **Winner**: a dropdown of the game's two teams. Later CFP games (games 33
  and 38–40 for the quarterfinals, 45–46 for the semifinals, 47 for the title
  game) list the team that person picked to win the earlier game. Changing an
  earlier pick clears the later picks that depended on it.
- **Points**: entered for bowls and CFP first-round games. Fixed at 40 for the
  quarterfinals, 60 for the semifinals and 80 for the national championship.
- **JThom Win %**: the favorite's probability from `football/all_future_games`,
  matched by team name (`src/lib/bowl-picks-probability.ts`). It shows "—"
  when that list doesn't have the game.
- Picks are kept in the browser (`localStorage`) as they change. **Save
  picks** posts them to the backend. **Download CSV** gives the sheet with
  `<Name> Winner` / `<Name> Points` columns, matching the bowl picks sheet.

## Backend endpoints this needs (not built yet)

Until these exist, Save returns 404, and the page tells the person to use
Download CSV. Both are registered in `src/api/endpoints.ts`. The proxy
validates the POST body against `src/api/schemas.ts`.

### `GET /api/football/bowl-picks/entry/<person>`

The person's saved picks for the current season. Return 404 when they have
none.

```json
{
  "season": "2026-27",
  "person": "Jacob",
  "picks": [
    { "game": 1, "winner": "Tulsa", "points": 12 },
    { "game": 33, "winner": "Utah", "points": 40 }
  ],
  "updated_at": "2026-12-10T18:22:00Z"
}
```

### `POST /api/football/bowl-picks/submit`

Body: `{ "season", "person", "picks": [{ "game", "winner", "points" }] }`.
`picks` holds one row per game. A game with no pick has an empty `winner`.
The fixed CFP points are already filled in. Replace that person's rows for
the season and return `{ "success": true }`.

The backend should accept only the eight names above. The site has no logins,
so anyone who knows the URL can change any sheet. If that matters, add a
per-person code before the games start.

Suggested table:

```sql
CREATE TABLE bowl_pick_entries (
  season      text    NOT NULL,
  person      text    NOT NULL,
  game        integer NOT NULL,
  winner      text    NOT NULL DEFAULT '',
  points      integer,
  updated_at  timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (season, person, game)
);
```

`/football/bowl-picks`, which feeds the standings page, can then build its
`<Name> Winner` / `<Name> Points` columns from this table instead of the
spreadsheet.
