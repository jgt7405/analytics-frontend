// src/components/layout/Footer.tsx
"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

// Loaded when first opened, so they stay out of every page's first load.
const ContactModal = dynamic(() => import("./ContactModal"), { ssr: false });
const MethodologyModal = dynamic(() => import("./FooterModals").then((m) => m.MethodologyModal), { ssr: false });
const SocialMediaModal = dynamic(() => import("./FooterModals").then((m) => m.SocialMediaModal), { ssr: false });

export default function Footer() {
  const [isMethodologyOpen, setIsMethodologyOpen] = useState(false);
  const [isContactOpen, setIsContactOpen] = useState(false);
  // Stays mounted after the first open so a half-typed message survives closing.
  const [contactLoaded, setContactLoaded] = useState(false);
  if (isContactOpen && !contactLoaded) setContactLoaded(true);
  const [isSocialOpen, setIsSocialOpen] = useState(false);
  const pathname = usePathname();
  const isFootball = pathname?.startsWith("/football") ?? false;

  return (
    <>
      <footer style={{ background: "var(--bg-primary)", marginTop: "-8px", paddingTop: 0 }}>
        <div
          className="container mx-auto px-4"
          style={{
            borderTop: "none",
            backgroundColor: "var(--bg-primary)",
            padding: "2px 0 0 0",
          }}
        >
          <div className="flex justify-center gap-6">
            <button
              onClick={() => setIsMethodologyOpen(true)}
              style={{
                fontFamily: "Roboto Condensed, system-ui, sans-serif",
                fontSize: "12px",
                fontWeight: "400",
                lineHeight: "1.3",
              }}
              className="text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white bg-transparent border-none p-0 cursor-pointer"
            >
              Methodology
            </button>
            <button
              onClick={() => setIsContactOpen(true)}
              style={{
                fontFamily: "Roboto Condensed, system-ui, sans-serif",
                fontSize: "12px",
                fontWeight: "400",
                lineHeight: "1.3",
              }}
              className="text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white bg-transparent border-none p-0 cursor-pointer"
            >
              Contact
            </button>
            <button
              onClick={() => setIsSocialOpen(true)}
              style={{
                fontFamily: "Roboto Condensed, system-ui, sans-serif",
                fontSize: "12px",
                fontWeight: "400",
                lineHeight: "1.3",
              }}
              className="text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white bg-transparent border-none p-0 cursor-pointer"
            >
              Social Media
            </button>
            {/* Not DATADESK_PATH: importing it would put every article in the
                browser's JavaScript. */}
            <Link
              href="/datadesk/"
              prefetch={false}
              style={{
                fontFamily: "Roboto Condensed, system-ui, sans-serif",
                fontSize: "12px",
                fontWeight: "400",
                lineHeight: "1.3",
              }}
              className="text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white no-underline"
            >
              DataDesk
            </Link>
          </div>
        </div>
      </footer>

      {/* Modals */}
      {isMethodologyOpen && (
        <MethodologyModal onClose={() => setIsMethodologyOpen(false)} isFootball={isFootball} />
      )}
      {contactLoaded && (
        <ContactModal isOpen={isContactOpen} onClose={() => setIsContactOpen(false)} />
      )}
      {isSocialOpen && <SocialMediaModal onClose={() => setIsSocialOpen(false)} />}
    </>
  );
}
