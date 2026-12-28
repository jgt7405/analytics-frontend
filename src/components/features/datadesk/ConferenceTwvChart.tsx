import Image from "next/image";
import type { ConferenceTwvRange } from "@/types/basketball";

// One box and whisker per conference, best .500 median first. Whiskers: every
// conference game lost (left) and won (right). Box: all the conference's teams
// at .500, with the median marked. Positions are percentages of the row, so it
// needs no script in the browser.

type Row = ConferenceTwvRange & { logo: string };
interface Scale {
  low: number;
  high: number;
}

/** Axis limits, to the next multiple of 5, that fit every row given. */
export function conferenceTwvScale(rows: readonly ConferenceTwvRange[]): Scale {
  return {
    low: Math.floor(Math.min(...rows.map((row) => row.lose_all)) / 5) * 5,
    high: Math.ceil(Math.max(...rows.map((row) => row.win_all)) / 5) * 5,
  };
}

/** Rounded, with a real minus sign and no "-0.0". */
function signed(value: number, digits = 1): string {
  const text = Math.abs(value).toFixed(digits);
  return value < 0 && Number(text) !== 0 ? `\u2212${text}` : text;
}

const gamesText = (row: ConferenceTwvRange) =>
  row.games_low === row.games_high ? `${row.games_low}` : `${row.games_low}\u2013${row.games_high}`;

const columns =
  "grid grid-cols-[6.5rem_minmax(0,1fr)_2.5rem] items-center gap-x-2 md:grid-cols-[11rem_3.5rem_minmax(0,1fr)_4rem] md:gap-x-4";

export default function ConferenceTwvChart({ rows, scale }: { rows: readonly Row[]; scale: Scale }) {
  const x = (value: number) => ((value - scale.low) / (scale.high - scale.low)) * 100;
  const ticks: number[] = [];
  for (let tick = scale.low; tick <= scale.high; tick += 5) ticks.push(tick);

  const axis = (
    <div aria-hidden="true" className={`${columns} text-xs text-slate-500 dark:text-slate-400`}>
      <span className="hidden md:block" />
      <span />
      <div className="relative h-5">
        {ticks.map((tick, i) => (
          // Phones label every other line.
          <span
            key={tick}
            className={`absolute -translate-x-1/2 tabular-nums ${tick % 10 === 0 ? "" : "hidden md:block"} ${
              i === 0 ? "hidden md:block" : ""
            }`}
            style={{ left: `${x(tick)}%` }}
          >
            {signed(tick, 0)}
          </span>
        ))}
      </div>
      <span />
    </div>
  );

  return (
    <div className="font-sans">
      <ul className="m-0 flex list-none flex-wrap gap-x-6 gap-y-2 p-0 text-sm text-slate-700 dark:text-slate-200">
        <li className="flex items-center gap-2">
          <span aria-hidden="true" className="relative h-3 w-8">
            <span className="absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 bg-slate-400" />
            <span className="absolute inset-y-0 left-0 w-0.5 bg-slate-400" />
            <span className="absolute inset-y-0 right-0 w-0.5 bg-slate-400" />
          </span>
          Lose all to win all
        </li>
        <li className="flex items-center gap-2">
          <span aria-hidden="true" className="h-4 w-5 rounded-sm bg-[#41B8D5]" />
          All teams at .500
        </li>
        <li className="flex items-center gap-2">
          <span aria-hidden="true" className="h-5 w-[3px] bg-[#071D43] dark:bg-white" />
          Median at .500
        </li>
      </ul>

      <div className={`${columns} mt-5 text-xs font-semibold text-slate-600 dark:text-slate-300`}>
        <span>
          Conference<span className="md:hidden"> (games)</span>
        </span>
        <span className="hidden text-right md:block">Games</span>
        <span className="text-center">TWV from conference games</span>
        <span className="text-right">.500</span>
      </div>
      {axis}
      <ol className="m-0 list-none p-0">
        {rows.map((row) => (
          <li
            key={row.conference}
            className={`${columns} h-9 border-0 border-t border-solid border-slate-100 dark:border-slate-800`}
            title={`${row.conference}: lose all ${signed(row.lose_all)}, .500 ${signed(row.even_low)} to ${signed(row.even_high)} (median ${signed(row.even_median)}), win all ${signed(row.win_all)}`}
          >
            <span className="flex min-w-0 items-center gap-1.5 text-xs font-semibold leading-tight text-[#071D43] md:gap-2 md:text-sm dark:text-white">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded bg-white p-0.5">
                <Image src={row.logo} alt="" width={24} height={24} className="h-full w-full object-contain" />
              </span>
              <span className="min-w-0">
                {row.conference}{" "}
                <span className="font-normal text-slate-500 md:hidden dark:text-slate-400">({gamesText(row)})</span>
              </span>
            </span>
            <span className="hidden text-right text-sm tabular-nums text-slate-600 md:block dark:text-slate-300">
              {gamesText(row)}
            </span>
            <span aria-hidden="true" className="relative h-full">
              {ticks.map((tick) => (
                <span
                  key={tick}
                  className={`absolute inset-y-0 w-px ${tick === 0 ? "bg-slate-400 dark:bg-slate-500" : "bg-slate-200 dark:bg-slate-700"}`}
                  style={{ left: `${x(tick)}%` }}
                />
              ))}
              <span
                className="absolute top-1/2 h-3 -translate-y-1/2 border-0 border-x-2 border-solid border-slate-400"
                style={{ left: `${x(row.lose_all)}%`, width: `${x(row.win_all) - x(row.lose_all)}%` }}
              >
                <span className="absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 bg-slate-400" />
              </span>
              <span
                className="absolute top-1/2 h-5 min-w-[6px] -translate-y-1/2 rounded-sm bg-[#41B8D5]"
                style={{ left: `${x(row.even_low)}%`, width: `${x(row.even_high) - x(row.even_low)}%` }}
              />
              <span
                className="absolute top-1/2 h-6 w-0.5 -translate-x-1/2 md:w-[3px] -translate-y-1/2 bg-[#071D43] dark:bg-white"
                style={{ left: `${x(row.even_median)}%` }}
              />
            </span>
            <strong className="text-right text-sm tabular-nums text-[#071D43] dark:text-white">
              {signed(row.even_median)}
            </strong>
          </li>
        ))}
      </ol>
      {axis}

      <details className="mt-3">
        <summary className="cursor-pointer text-sm font-semibold text-[#007F98] dark:text-[#41B8D5]">
          Show the numbers in a table
        </summary>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <thead className="text-slate-600 dark:text-slate-300">
              <tr className="border-0 border-b border-solid border-slate-300 dark:border-slate-600">
                <th scope="col" className="py-2 pr-2 text-left">Conference</th>
                <th scope="col" className="px-2 py-2 text-right">Games</th>
                <th scope="col" className="px-2 py-2 text-right">Lose all</th>
                <th scope="col" className="px-2 py-2 text-right">.500 low</th>
                <th scope="col" className="px-2 py-2 text-right">.500 median</th>
                <th scope="col" className="px-2 py-2 text-right">.500 high</th>
                <th scope="col" className="py-2 pl-2 text-right">Win all</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.conference} className="border-0 border-b border-solid border-slate-100 dark:border-slate-800">
                  <th scope="row" className="py-1.5 pr-2 text-left font-medium">{row.conference}</th>
                  <td className="px-2 py-1.5 text-right tabular-nums">{gamesText(row)}</td>
                  {[row.lose_all, row.even_low, row.even_median, row.even_high, row.win_all].map((value, i) => (
                    <td key={i} className="px-2 py-1.5 text-right tabular-nums">{signed(value)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}
