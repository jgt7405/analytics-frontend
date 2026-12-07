import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";

/** A team page's URL; `season` is set on archived-season pages. */
export function teamPagePath(sport: string, season: string | null | undefined, teamName: string): string {
  const base = season ? `/${sport}/${season}` : `/${sport}`;
  return `${base}/team/${encodeURIComponent(teamName)}/`;
}

interface TeamPageLinkProps {
  href: string;
  /**
   * Set where the link replaces a `<button>`: it keeps the browser's button
   * font and padding (see `.team-link-button` in globals.css), so the table
   * looks exactly as it did.
   */
  buttonLike?: boolean;
  className?: string;
  style?: CSSProperties;
  title?: string;
  "aria-label"?: string;
  children: ReactNode;
}

/**
 * A real `<a href>` to a team page, for team names and logos that used to be
 * `onClick` buttons or divs. Search engines only follow real links, and the
 * tables were most of the site's links to team pages. Clicking still opens
 * the page in the app; Ctrl-click and middle-click now open a new tab.
 * Prefetch is off so a table doesn't preload dozens of team pages. A
 * `<TeamLogo>` inside should get `noLink`, or its own click handler takes
 * over the logo (and blocks Ctrl-click there).
 */
export default function TeamPageLink({
  href,
  buttonLike = false,
  className,
  style,
  title,
  "aria-label": ariaLabel,
  children,
}: TeamPageLinkProps) {
  // Tailwind preflight is off on this site, so a bare <a> gets the browser's
  // blue + underline; neutralize both. Callers' own classes still win.
  const base = buttonLike ? "team-link-button" : "no-underline text-inherit";
  return (
    <Link
      href={href}
      prefetch={false}
      className={className ? `${base} ${className}` : base}
      style={style}
      title={title}
      aria-label={ariaLabel}
    >
      {children}
    </Link>
  );
}
