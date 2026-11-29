"use client";

import type { ReactNode } from "react";
import { LanguageSwitch } from "@/components/LanguageSwitch";

// Participant pages: the wordmark as plain text and nothing else. No link, nav,
// skip link or account, so nothing points at a Host page (FR-1, UX-DR27). The language
// switch posts to the current page and links nowhere.
export function ParticipantChrome({ children }: { children: ReactNode }) {
  return (
    <>
      <header className="border-b border-line px-4 py-2">
        <div className="mx-auto flex max-w-140 items-center justify-between gap-4">
          <p className="flex min-h-11 items-center font-display text-heading">
            Toppsvar
          </p>
          <LanguageSwitch />
        </div>
      </header>
      <main id="innhold" tabIndex={-1} className="px-4 py-8 wrap-break-word">
        <div className="mx-auto max-w-140">{children}</div>
      </main>
    </>
  );
}
