import { sportPageMetadata } from "@/app/metadata";

// Not indexed (src/config/sports.ts: indexed: false), so sportPageMetadata
// sets robots noindex, follow.
export const metadata = sportPageMetadata("football", "26-27bowlpickresults");

export default function BowlPickResultsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
