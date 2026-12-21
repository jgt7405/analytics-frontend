/** @jest-environment node */
// Checks every snapshot against the files it points at: a wrong name or size
// builds fine and only shows up as a broken or stretched figure.
import { existsSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";
import { CONFERENCE_SNAPSHOTS, conferenceSnapshotPath } from "../conference-snapshots";

const file = (src: string) => join(process.cwd(), "public", src);

describe.each(CONFERENCE_SNAPSHOTS.map((s) => [conferenceSnapshotPath(s), s] as const))("%s", (_path, snapshot) => {
  it("has figures that exist at the size it states", async () => {
    const images = snapshot.sections.flatMap((s) => s.figures).flatMap((f) => (f.mobile ? [f, f.mobile] : [f]));
    const stated = images.map(({ src, width, height }) => ({ src, width, height }));
    const actual = await Promise.all(
      images.map(async ({ src }) => {
        const { width, height } = await sharp(file(src)).metadata();
        return { src, width, height };
      }),
    );
    expect(actual).toEqual(stated);
  });

  it("has a logo for every team to watch", () => {
    const logos = snapshot.watch.flatMap((w) => w.matchups).flatMap((m) => [m.away.logo, m.home.logo]);
    expect(logos.filter((logo) => !existsSync(file(logo)))).toEqual([]);
  });

  it("has unique section ids", () => {
    const ids = snapshot.sections.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
