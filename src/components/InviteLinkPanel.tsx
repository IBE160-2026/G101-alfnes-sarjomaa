"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, useTransition } from "react";
import { createInviteLinks } from "@/app/spill/[id]/actions";
import { Button } from "@/components/Button";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { useT } from "@/components/LocaleProvider";
import { Notice } from "@/components/Notice";
import { OnceLinkList } from "@/components/OnceLinkList";
import { TextField } from "@/components/TextField";
import { callAction } from "@/components/useFormAction";
import { INVITE_LINKS_MAX } from "@/lib/limits";

type Kind = "shared" | "personal";

const REFRESH_ON = new Set([
  "WRONG_STATE",
  "NOT_FOUND",
  "LINK_CAP_REACHED",
  "QUESTIONS_REQUIRED",
]);

export function InviteLinkPanel({
  gameId,
  state,
  issued,
  questionCount,
}: {
  gameId: string;
  state: "draft" | "collecting";
  issued: number;
  questionCount: number;
}) {
  const t = useT();
  const router = useRouter();
  const reasonId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const noticeRef = useRef<HTMLDivElement>(null);
  const capRef = useRef<HTMLParagraphElement>(null);
  const [count, setCount] = useState("1");
  const [fieldError, setFieldError] = useState<string>();
  // Each failure belongs to the button that caused it, since both dialogs stay mounted.
  const [failure, setFailure] = useState<{ kind: Kind; message: string }>();
  const [links, setLinks] = useState<{
    links: string[];
    shared: boolean;
  } | null>(null);
  const [busy, setBusy] = useState<Kind>("shared");
  const [pending, startTransition] = useTransition();
  // Where focus goes once the DOM shows the change.
  const focusNext = useRef<"field" | "shared" | "notice" | null>(null);

  useEffect(() => {
    const target = focusNext.current;
    if (!target) return;
    focusNext.current = null;
    if (target === "notice") noticeRef.current?.focus();
    // Back to where the task began: the shared-link button is the panel's first button.
    // At the cap both controls are gone, so the cap sentence takes focus.
    else
      (
        rootRef.current?.querySelector(
          target === "shared" ? "button" : "input",
        ) ?? capRef.current
      )?.focus();
  });

  const remaining = INVITE_LINKS_MAX - issued;
  const blocked = state === "draft" && questionCount === 0;
  const confirmFirst = state === "draft" && !blocked;

  // Integer 1..remaining before anything is sent; the server checks again.
  function checkCount(): boolean {
    const n = Number(count);
    if (/^\d+$/.test(count.trim()) && n >= 1 && n <= remaining) return true;
    setFieldError(t("collect.countRange", { max: remaining }));
    focusNext.current = "field";
    return false;
  }

  function create(kind: Kind) {
    // Both buttons share one transition; a second call would replace links shown once.
    if (pending) return;
    const shared = kind === "shared";
    if (!shared && !checkCount()) return;
    setFailure(undefined);
    setBusy(kind);
    startTransition(async () => {
      const result = await callAction(() =>
        createInviteLinks({
          gameId,
          count: shared ? 1 : Number(count),
          shared,
        }),
      );
      if (result?.ok) {
        setFieldError(undefined);
        setLinks({ links: result.data.links, shared });
        return;
      }
      // A rejected call may still have committed on the server.
      if (!result || REFRESH_ON.has(result.code)) router.refresh();
      if (result?.fieldErrors?.count) {
        setFieldError(result.fieldErrors.count);
        focusNext.current = "field";
        // Inside the dialog the field is out of reach, so the notice says it too.
        if (!confirmFirst) return;
      }
      setFailure({
        kind,
        message: result ? result.message : t("common.network"),
      });
      focusNext.current = "notice";
    });
  }

  const noticeFor = (kind: Kind) =>
    failure?.kind === kind && (
      <Notice tone="danger" ref={noticeRef} tabIndex={-1}>
        {failure.message}
      </Notice>
    );

  // The shared link is the primary choice in draft: one link for the whole group chat
  // (Story 8.7). In collecting «Steng innsamlingen» is the one primary.
  function action(kind: Kind) {
    const shared = kind === "shared";
    const label = shared ? t("collect.createShared") : t("collect.createLinks");
    const variant = shared && state === "draft" ? "primary" : "secondary";
    if (blocked)
      return (
        <Button
          type="button"
          variant={variant}
          aria-disabled="true"
          aria-describedby={reasonId}
        >
          {label}
        </Button>
      );
    if (confirmFirst)
      return (
        <ConfirmDialog
          triggerLabel={label}
          triggerVariant={variant}
          title={t("collect.openTitle")}
          beforeOpen={() => {
            setFailure(undefined);
            return shared || checkCount();
          }}
          busy={pending}
          confirm={
            <Button
              type="button"
              variant="primary"
              pending={pending}
              pendingLabel={t("collect.opening")}
              onClick={() => create(kind)}
            >
              {t("collect.openButton")}
            </Button>
          }
        >
          <p>
            {questionCount === 1
              ? t("collect.savedQuestionsOne")
              : t("collect.savedQuestionsOther", { n: questionCount })}
          </p>
          <p>
            {t(shared ? "collect.lockNoteShared" : "collect.lockNotePersonal")}
          </p>
          {noticeFor(kind)}
        </ConfirmDialog>
      );
    return (
      <Button
        type="button"
        variant={variant}
        pending={pending && busy === kind}
        // The other button stays readable but refuses while one call is in flight.
        aria-disabled={(pending && busy !== kind) || undefined}
        pendingLabel={t(
          shared ? "collect.creatingShared" : "collect.creatingLinks",
        )}
        onClick={() => create(kind)}
      >
        {label}
      </Button>
    );
  }

  return (
    <div ref={rootRef}>
      {links ? (
        <OnceLinkList
          links={links.links}
          shared={links.shared}
          onDone={() => {
            setLinks(null);
            focusNext.current = links.shared ? "shared" : "field";
          }}
        />
      ) : remaining <= 0 ? (
        <p ref={capRef} tabIndex={-1} className="mt-4">
          {t("error.LINK_CAP_REACHED")}
        </p>
      ) : (
        <>
          <p className="mt-4 max-w-prose">{t("collect.sharedIntro")}</p>
          <div className="mt-4">{action("shared")}</div>
          {!confirmFirst && failure?.kind === "shared" && (
            <div className="mt-4">{noticeFor("shared")}</div>
          )}
          {/* Right above the controls it describes. */}
          <p className="mt-6 max-w-prose">{t("collect.personalIntro")}</p>
          <div className="mt-3 flex flex-wrap items-start gap-x-4">
            <TextField
              name="count"
              label={t("collect.countLabel")}
              type="number"
              inputMode="numeric"
              min={1}
              max={remaining}
              value={count}
              error={fieldError}
              onChange={(event) => {
                setCount(event.target.value);
                setFieldError(undefined);
              }}
              className="w-28"
            />
            {/* Below the label, centred on the 48 px field. */}
            <div className="mt-6 flex min-h-12 items-center">
              {action("personal")}
            </div>
          </div>
          {blocked && (
            <p id={reasonId} className="mt-2 text-body-sm">
              {t("error.QUESTIONS_REQUIRED")}
            </p>
          )}
          {!confirmFirst && failure?.kind === "personal" && (
            <div className="mt-4">{noticeFor("personal")}</div>
          )}
        </>
      )}
      <p className="mt-4 text-body-sm text-ink-muted">
        {t("collect.linksUsed", { issued, max: INVITE_LINKS_MAX })}
      </p>
    </div>
  );
}
