import Link from "next/link";
import { sportPageMetadata } from "@/app/metadata";
import PageLayoutWrapper from "@/components/layout/PageLayoutWrapper";
import {
  BOWL_PICKS_INPUT_SEASON,
  BOWL_PICKS_LOCKED,
  BOWL_PICKS_PARTICIPANTS,
  BOWL_PICK_GAMES,
} from "@/config/bowl-picks-input";

// Not indexed (src/config/sports.ts: indexed: false).
export const metadata = sportPageMetadata("football", "inputbowlpicks");

export default function InputBowlPicksPage() {
  return (
    <PageLayoutWrapper title="Enter Bowl Picks" isLoading={false}>
      <div className="max-w-xl space-y-4">
        <p className="text-sm text-gray-700">
          {BOWL_PICKS_INPUT_SEASON} postseason: {BOWL_PICK_GAMES.length} games.{" "}
          {BOWL_PICKS_LOCKED
            ? "Picks are locked and can no longer be changed. Choose a name to see that person's picks."
            : "Choose your name to enter your picks."}
        </p>
        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {BOWL_PICKS_PARTICIPANTS.map((person) => (
            <li key={person}>
              <Link
                href={`/football/inputbowlpicks/${person}/`}
                className="block rounded-lg border border-gray-200 bg-white px-3 py-2 text-center font-medium text-blue-700 hover:bg-blue-50"
              >
                {person}
              </Link>
            </li>
          ))}
        </ul>
        <p className="space-x-4 text-sm">
          <Link href="/football/26-27bowlpickresults/" className="text-blue-700 hover:underline">
            See the {BOWL_PICKS_INPUT_SEASON} results
          </Link>
          <Link href="/football/bowlpicks/" className="text-blue-700 hover:underline">
            Last season&apos;s results
          </Link>
        </p>
      </div>
    </PageLayoutWrapper>
  );
}
