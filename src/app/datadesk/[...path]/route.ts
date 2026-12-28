// Any address under /datadesk/ without a page of its own: the folders above an
// article, a conference without a date, a sport with no articles yet. A wrong
// conference or date in a full article address is handled by the article page.
import { redirect } from "next/navigation";
import { DATADESK_PATH } from "@/content/datadesk/conference-snapshots";
import { datadeskFallbackPath } from "@/content/datadesk/redirects";

export async function GET(_request: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const [sport, kind, conference] = (await params).path;
  // Temporary (307): the newest article changes.
  redirect(kind === "conference-snapshot" && conference ? datadeskFallbackPath(sport, conference) : DATADESK_PATH);
}
