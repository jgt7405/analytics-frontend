"use client";

// The 12-team CFP bracket, left to right: every team in the first column
// (each quarter's bye seed above the first-round game that feeds it), then
// quarterfinals, semifinals, championship and champion as blanks to fill
// in. (Tailwind preflight is off here: borders need border-solid.)
// Quarter order top to bottom: 1 (8 v 9), 4 (5 v 12) | 3 (6 v 11),
// 2 (7 v 10); the semifinals are 1/4 and 3/2.

import TeamLogo from "@/components/ui/TeamLogo";
import { FIRST_ROUND } from "@/lib/cfp-seeding";
import { cn } from "@/lib/utils";

const DEFAULT_LOGO = "/images/team_logos/default.png";
const SLOT = "flex h-8 w-40 items-center gap-1.5 px-2 text-xs";

function TeamSlot({ seed, team, logo }: { seed: number; team: string | undefined; logo: string | undefined }) {
  return (
    <div className={cn(SLOT, "bg-white dark:bg-slate-900")}>
      <span className="w-4 text-right text-[10px] font-semibold text-gray-500">{seed}</span>
      {team ? (
        <>
          <TeamLogo logoUrl={logo ?? DEFAULT_LOGO} teamName={team} size={16} noLink showTooltip={false} />
          <span className="truncate font-medium">{team}</span>
        </>
      ) : (
        <span className="text-gray-400">–</span>
      )}
    </div>
  );
}

function Blank({ label }: { label: string }) {
  return (
    <div className={cn(SLOT, "bg-white dark:bg-slate-900")}>
      <span className="flex-1 border-0 border-b border-dashed border-gray-300 pb-0.5 text-[10px] text-gray-400 dark:border-gray-600">
        {label}
      </span>
    </div>
  );
}

/** Two slots in a box, with a line from its middle to the next round. */
function Game({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative">
      <div className="divide-y divide-solid divide-gray-200 rounded-l border border-solid border-gray-300 dark:divide-gray-700 dark:border-gray-600">
        {children}
      </div>
      <span aria-hidden className="absolute top-1/2 -right-8 w-8 border-0 border-t border-solid border-gray-400 dark:border-gray-500" />
    </div>
  );
}

function Column({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col">
      <div className="mb-1 h-4 text-[11px] font-semibold text-gray-500 dark:text-gray-400">{title}</div>
      <div className="flex flex-1 flex-col">{children}</div>
    </div>
  );
}

/** One equal-height cell in a column, its content centered vertically. */
function Cell({ children }: { children: React.ReactNode }) {
  return <div className="flex flex-1 items-center">{children}</div>;
}

export default function CfpBracket({
  field,
  logoOf,
}: {
  /** Teams by seed (index 0 = seed 1). */
  field: readonly string[];
  logoOf: ReadonlyMap<string, string>;
}) {
  const slot = (seed: number) => <TeamSlot seed={seed} team={field[seed - 1]} logo={logoOf.get(field[seed - 1] ?? "")} />;

  return (
    <div className="overflow-x-auto pb-2">
      <div className="flex h-[30rem] min-w-[52rem] gap-8">
        <Column title="First round">
          {FIRST_ROUND.map((r) => (
            <Cell key={r.plays}>
              <div className="space-y-1">
                <div className="flex items-center gap-1">
                  <div className="rounded border border-solid border-gray-300 dark:border-gray-600">{slot(r.plays)}</div>
                  <span className="text-[10px] text-gray-400">bye</span>
                </div>
                <Game>
                  {slot(r.hi)}
                  {slot(r.lo)}
                </Game>
              </div>
            </Cell>
          ))}
        </Column>

        <Column title="Quarterfinals">
          {FIRST_ROUND.map((r) => (
            <Cell key={r.plays}>
              <Game>
                {slot(r.plays)}
                <Blank label={`Winner ${r.hi} v ${r.lo}`} />
              </Game>
            </Cell>
          ))}
        </Column>

        <Column title="Semifinals">
          {[
            [FIRST_ROUND[0], FIRST_ROUND[1]],
            [FIRST_ROUND[2], FIRST_ROUND[3]],
          ].map(([a, b]) => (
            <Cell key={a.plays}>
              <Game>
                <Blank label={`Quarterfinal winner (${a.plays})`} />
                <Blank label={`Quarterfinal winner (${b.plays})`} />
              </Game>
            </Cell>
          ))}
        </Column>

        <Column title="Championship">
          <Cell>
            <Game>
              <Blank label="Semifinal winner" />
              <Blank label="Semifinal winner" />
            </Game>
          </Cell>
        </Column>

        <Column title="Champion">
          <Cell>
            <div className="rounded border-2 border-solid border-amber-400 dark:border-amber-600">
              <Blank label="Champion" />
            </div>
          </Cell>
        </Column>
      </div>
    </div>
  );
}
