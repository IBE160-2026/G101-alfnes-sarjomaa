"use client";

import { useEffect } from "react";
import { useT } from "@/components/LocaleProvider";
import { useDocumentTitle } from "@/components/useDocumentTitle";
import { clearLinkStore } from "@/lib/invite-link";

const KEYS = {
  closed: {
    title: "answer.closedTitle",
    heading: "error.COLLECTION_CLOSED",
    body: "answer.closedBody",
  },
  unknown: {
    title: "answer.unknownTitle",
    heading: "error.LINK_UNKNOWN",
    body: "answer.unknownBody",
  },
} as const;

// A closed or unknown link has nothing left to keep, so its saved draft and secret go,
// but only when they belong to exactly this Token (a cut-short link shares the key).
export function LinkStatus({ status }: { status: keyof typeof KEYS }) {
  const t = useT();
  const keys = KEYS[status];
  useDocumentTitle(`${t(keys.title)} – Toppsvar`);

  useEffect(() => {
    clearLinkStore(
      location.pathname.split("/")[2] ?? "",
      location.hash.slice(1),
    );
  }, []);

  return (
    <>
      <h1 className="text-display text-balance">{t(keys.heading)}</h1>
      <p className="mt-4">{t(keys.body)}</p>
    </>
  );
}
