// Server component (no "use client"; it reads every article's content): the
// published DataDesk articles, below basketball home's projected field.
import Link from "next/link";
import {
  DATADESK_PATH,
  conferenceSnapshotPath,
  publishedSnapshots,
  snapshotLinkLabel,
} from "@/content/datadesk/conference-snapshots";

const LINK = "text-inherit underline";
const SHOWN = 4;

export default function DataDeskLinks() {
  const snapshots = publishedSnapshots().filter((s) => s.sport === "basketball").slice(0, SHOWN);
  if (snapshots.length === 0) return null;
  return (
    <section aria-label="DataDesk" className="pb-8">
      <div className="max-w-3xl text-sm leading-relaxed text-gray-600 dark:text-gray-300">
        <h2 className="mb-2 text-base font-bold text-slate-700 dark:text-slate-300">
          From the DataDesk
        </h2>
        <ul className="mb-2">
          {snapshots.map((snapshot) => (
            <li key={conferenceSnapshotPath(snapshot)}>
              <Link href={conferenceSnapshotPath(snapshot)} className={LINK}>
                {snapshotLinkLabel(snapshot)}
              </Link>
            </li>
          ))}
        </ul>
        <p>
          <Link href={DATADESK_PATH} className={LINK}>
            All DataDesk articles
          </Link>
        </p>
      </div>
    </section>
  );
}
