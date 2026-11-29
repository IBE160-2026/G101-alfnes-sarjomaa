"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/Button";
import { useT } from "@/components/LocaleProvider";
import { Notice } from "@/components/Notice";

const COPIED_MS = 2000;
const asked = new WeakSet<Event>();

// The only place the full links ever appear (FR-5, FR-12): they live in this
// component's props and are never re-fetched or stored.
export function OnceLinkList({
  links,
  shared = false,
  onDone,
}: {
  links: string[];
  shared?: boolean;
  onDone: () => void;
}) {
  const t = useT();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  // Index of the link whose button reads "Copied", or "all".
  const [copied, setCopied] = useState<number | "all" | null>(null);
  const [status, setStatus] = useState("");
  // A shared link and a revoke give one link; the copy follows the number.
  const one = links.length === 1;

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  // Until "I've copied the link(s)" unmounts this list, leaving the page asks first:
  // beforeunload for reload, closing the tab and a typed URL; a confirm for in-app
  // links and forms, since Next navigates those without unloading.
  // shortcut: browser Back/Forward inside the app is not covered (popstate cannot be cancelled), intercept the router if Hosts lose links that way.
  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      // Older Safari and Chromium show the prompt only with returnValue set.
      event.returnValue = "";
    };
    const confirmLeave = (event: Event) => {
      // Both panels can show a list at once; ask once per event.
      if (event.defaultPrevented || asked.has(event)) return;
      asked.add(event);
      if (!window.confirm(t(one ? "collect.leaveOne" : "collect.leaveMany")))
        event.preventDefault();
    };
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest?.("a[href]");
      if (
        !(link instanceof HTMLAnchorElement) ||
        link.origin !== location.origin ||
        link.target === "_blank" ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey ||
        // An in-page anchor such as the skip link stays on the page.
        (link.pathname === location.pathname && link.hash)
      )
        return;
      confirmLeave(event);
    };
    window.addEventListener("beforeunload", warn);
    document.addEventListener("click", onClick, true);
    document.addEventListener("submit", confirmLeave, true);
    return () => {
      window.removeEventListener("beforeunload", warn);
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("submit", confirmLeave, true);
      clearTimeout(timer.current);
    };
  }, [one, t]);

  // Selects the text for a manual copy, e.g. on plain http://<LAN-IP>, where
  // navigator.clipboard is undefined.
  function selectForManualCopy(node: Node) {
    const range = document.createRange();
    range.selectNodeContents(node);
    const selection = window.getSelection();
    selection?.removeAllRanges();
    selection?.addRange(range);
  }

  async function copy(which: number | "all") {
    const text = which === "all" ? links.join("\n") : links[which];
    clearTimeout(timer.current);
    setCopied(null);
    // Cleared first, so a repeated message is announced again.
    setStatus("");
    try {
      await navigator.clipboard.writeText(text);
      setCopied(which);
      setStatus(t(which === "all" ? "collect.copiedAll" : "collect.copiedOne"));
      clearTimeout(timer.current); // another copy may have started meanwhile
      timer.current = setTimeout(() => setCopied(null), COPIED_MS);
    } catch {
      const list = listRef.current;
      const node =
        which === "all" ? list : list?.querySelectorAll("[data-link]")[which];
      if (node) selectForManualCopy(node);
      setStatus(t("collect.copyManually"));
    }
  }

  return (
    <div className="mt-4 rounded-md border-2 border-warning bg-surface p-6">
      <h3 ref={headingRef} tabIndex={-1} className="text-title">
        {t(one ? "collect.copyNowOne" : "collect.copyNowMany")}
      </h3>
      <Notice tone="warning" className="mt-3">
        {t(one ? "collect.onceNoteOne" : "collect.onceNoteMany")}{" "}
        {t(shared ? "collect.shareShared" : "collect.sharePersonal")}
      </Notice>
      {links.length > 1 && (
        <Button
          type="button"
          variant="primary"
          className="mt-4"
          onClick={() => copy("all")}
        >
          {copied === "all" ? t("collect.copied") : t("collect.copyAll")}
        </Button>
      )}
      <ol ref={listRef} className="mt-4 flex flex-col divide-y divide-line">
        {links.map((link, i) => (
          <li
            key={link}
            className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-3"
          >
            <span
              data-link
              className="min-w-0 flex-1 basis-64 font-mono text-body-sm break-all"
            >
              {link}
            </span>
            <Button
              type="button"
              variant="secondary"
              className="select-none"
              onClick={() => copy(i)}
            >
              {copied === i ? t("collect.copied") : t("collect.copy")}
              <span className="sr-only">
                {" "}
                {t("collect.linkRef", { n: i + 1 })}
              </span>
            </Button>
          </li>
        ))}
      </ol>
      <p role="status" className="mt-2 min-h-5 text-body-sm">
        {status}
      </p>
      <Button
        type="button"
        variant="secondary"
        className="mt-4"
        onClick={onDone}
      >
        {t(one ? "collect.doneOne" : "collect.doneMany")}
      </Button>
    </div>
  );
}
