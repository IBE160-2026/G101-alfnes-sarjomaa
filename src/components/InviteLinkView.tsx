"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { openInviteLink } from "@/app/svar/[gameId]/actions";
import { AnswerForm } from "@/components/AnswerForm";
import { Button } from "@/components/Button";
import { LinkStatus } from "@/components/LinkStatus";
import { useT } from "@/components/LocaleProvider";
import { Notice } from "@/components/Notice";
import { focusHeading } from "@/components/RouteFocus";
import { useDocumentTitle } from "@/components/useDocumentTitle";
import { callAction } from "@/components/useFormAction";
import type { MessageKey } from "@/lib/i18n";
import { readLinkStore } from "@/lib/invite-link";

type Question = { id: string; text: string };
type View =
  | { kind: "loading" }
  | { kind: "closed" | "unknown" }
  | { kind: "failed"; message: MessageKey }
  | {
      kind: "open";
      token: string;
      title: string;
      questions: Question[];
      answers?: Record<string, string[]>;
    };

// The Token stays in the fragment, which the browser never sends; it leaves only in
// the action's POST body. The form submits with the Token it was opened with. The stored
// edit secret goes along, so only this device gets its saved set back (AD-8).
async function fetchView(gameId: string): Promise<View> {
  const token = location.hash.slice(1);
  const result = await callAction(() =>
    openInviteLink(gameId, token, readLinkStore(gameId, token)?.editSecret),
  );
  if (!result) return { kind: "failed", message: "common.network" };
  if (result.ok) return { kind: "open", token, ...result.data };
  if (result.code === "LINK_UNKNOWN") return { kind: "unknown" };
  if (result.code === "COLLECTION_CLOSED") return { kind: "closed" };
  // A key, not the server's text, so the message follows a language switch.
  return { kind: "failed", message: `error.${result.code}` };
}

export function InviteLinkView({ gameId }: { gameId: string }) {
  const t = useT();
  const [view, setView] = useState<View>({ kind: "loading" });
  const load = useCallback(() => fetchView(gameId).then(setView), [gameId]);
  const refocus = useRef(false);
  const retryRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    void load();
  }, [load]);

  // A pasted replacement link changes only the fragment, which loads nothing by itself.
  useEffect(() => {
    const reload = () => location.reload();
    window.addEventListener("hashchange", reload);
    return () => window.removeEventListener("hashchange", reload);
  }, []);

  // "Try again" and a submit that finds the link gone unmount themselves, so focus goes
  // to what replaced them once the view settles.
  useEffect(() => {
    if (!refocus.current || view.kind === "loading") return;
    refocus.current = false;
    if (view.kind === "failed") return retryRef.current?.focus();
    focusHeading();
  }, [view]);

  useDocumentTitle(
    view.kind === "open"
      ? `${view.title} – Toppsvar`
      : view.kind === "failed"
        ? `${t("common.serverErrorTitle")} – Toppsvar`
        : null,
  );

  switch (view.kind) {
    case "loading":
      return (
        <p role="status" className="animate-appear">
          {t("answer.loading")}
        </p>
      );
    case "closed":
    case "unknown":
      return <LinkStatus status={view.kind} />;
    case "failed":
      return (
        <>
          <Notice tone="danger">{t(view.message)}</Notice>
          <Button
            type="button"
            variant="secondary"
            className="mt-4"
            ref={retryRef}
            onClick={() => {
              refocus.current = true;
              setView({ kind: "loading" });
              void load();
            }}
          >
            {t("common.retry")}
          </Button>
        </>
      );
    case "open":
      return (
        <>
          <h1 className="text-display text-balance">{view.title}</h1>
          <AnswerForm
            gameId={gameId}
            token={view.token}
            questions={view.questions}
            saved={view.answers}
            onUnknown={() => {
              refocus.current = true;
              setView({ kind: "unknown" });
            }}
          />
        </>
      );
  }
}
