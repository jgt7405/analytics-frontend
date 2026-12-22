import type { ReactNode } from "react";

/**
 * A page's h1 and a short description of what is on it. For pages whose
 * content loads in the browser: drawn the same while loading and after, so it
 * is in the server HTML (these pages had no text there) and nothing moves when
 * the data arrives. Left out of screenshots, which have their own header.
 */
export default function PageIntro({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="mb-4" data-screenshot-hide="true">
      <h1 className="text-[clamp(1.25rem,2.2vw,1.75rem)] font-bold leading-[1.1] tracking-[-0.035em] text-slate-700 dark:text-slate-300">
        {title}
      </h1>
      <p className="mt-2 max-w-3xl text-sm text-gray-600 dark:text-gray-300">{children}</p>
    </div>
  );
}
