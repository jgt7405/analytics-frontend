"use client";

// A slot between a page's content and its footer. The footer is drawn by
// PageLayoutWrapper, inside each page's client content component, so a
// server-rendered page (page.tsx) can't place anything above it directly.
// The page wraps its content in <BeforeFooterProvider content={...}> and
// PageLayoutWrapper renders that content just before <Footer />. Used for the
// server-rendered conference links below conference pages
// (src/components/seo/ConferencePageLinks.tsx).

import { createContext, useContext, type ReactNode } from "react";

const BeforeFooterContext = createContext<ReactNode>(null);

export function BeforeFooterProvider({
  content,
  children,
}: {
  content: ReactNode;
  children: ReactNode;
}) {
  return <BeforeFooterContext.Provider value={content}>{children}</BeforeFooterContext.Provider>;
}

/** What the page put above its footer, or nothing. */
export function BeforeFooterSlot() {
  return <>{useContext(BeforeFooterContext)}</>;
}
