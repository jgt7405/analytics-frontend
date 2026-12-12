// src/components/providers/Providers.tsx
"use client";

import { useEffect } from "react";
import { SerwistProvider, useSerwist } from "@serwist/turbopack/react";
import { QueryProvider } from "./QueryProvider";

/** Registers the service worker once per page load, handling a failed
 *  download (src/lib/service-worker.ts). Both modules load on use, which
 *  keeps them out of every page's shared bundle. */
function ServiceWorkerRegistration() {
  const { serwist } = useSerwist();
  useEffect(() => {
    if (!serwist) return;
    void import("@/lib/service-worker")
      .then(({ registerServiceWorker }) =>
        registerServiceWorker(serwist, (label) => {
          void import("@/lib/usage-tracking")
            .then(({ trackError }) => trackError("js_error", label))
            .catch(() => undefined);
        }),
      )
      .catch(() => undefined);
  }, [serwist]);
  return null;
}

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    // Serves the service worker (src/sw.ts, at /sw.js) in production builds
    // only, like next-pwa did. Registration is ours, not Serwist's, so a
    // failed download is retried and handled instead of thrown.
    <SerwistProvider
      swUrl="/sw.js"
      disable={process.env.NODE_ENV !== "production"}
      register={false}
    >
      <ServiceWorkerRegistration />
      <QueryProvider>{children}</QueryProvider>
    </SerwistProvider>
  );
}
